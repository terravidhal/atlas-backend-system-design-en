# Step 1 — Load balancer and stateless service

> **Status**: in progress. This page publishes the **first measured result** of
> step 1, the **health check that is too strict** (E1), and the **attempt with a
> health check that is too lenient** (E2), measured but **not proven** and to be
> re-measured. The other failures, the runbook and the rollback will be added
> when they are measured.
>
> **You are here: step 1 of level 1** (level in preparation). The official
> reading order remains [LEARNING-PATH.md](../LEARNING-PATH.md).
>
> **Difficulty: heavy** — load measurements and containers on a dedicated
> machine.

> **Before you start — heavy part.** To replay this measurement, you need a
> machine with several processors and free memory, Docker and k6. On a weak
> machine, read the page without replaying the load; the prerequisites are
> detailed in [docs/BEFORE-YOU-START.md](../docs/BEFORE-YOU-START.md). The
> golden-thread code lives in [atlas-core/](../atlas-core/README.md); this
> chapter describes what the measurement proved, without copying the code.

## Why this building block

A stateless API can be duplicated behind a load balancer: sessions do not live
in the process, and the data lives in PostgreSQL. But a load balancer does more
than distribute: it **probes** each instance with `/health/ready` to decide
whether it can receive traffic.

The question of this campaign is simple: **what happens if the probe is too
strict?** A health probe must answer "can this instance serve?", not "is it
fast?". If it confuses the two, it removes a perfectly capable instance from
the pool, and all the load falls on the other one.

## The hypothesis written before the run

- Two identical instances (`api-1` and `api-2`), same image, same database.
- `api-2` gets a **bounded slowness** on its readiness: 350 ms before checking
  the database, then it answers `200`. A direct probe therefore sees it ready,
  and Docker sees it **Healthy**.
- The HAProxy **strict** profile checks `api-2` every **100 ms** with
  `fall 1`: one answer slower than about 100 ms is enough to remove it.
  `api-1` keeps the normal check (**500 ms**, `fall 2`) and serves as the
  witness.
- Expected: `api-2` leaves the pool even though it can serve; the lost
  capacity shows in throughput, p95 and session distribution.

## Protocol

| Item | Value |
|---|---|
| Date | 19 December 2026 |
| Machine | 8 processors, about 23 GiB, shared |
| Node | 24.22.1 |
| Database | PostgreSQL 18.7 |
| Proxy | HAProxy 3.0, at most one processor |
| Instances | 2 identical APIs, at most 2 processors and 2 GiB each |
| Load | k6, 500 virtual users, think time 450–650 ms, 60 s plateau (100 s total) |
| PostgreSQL pool | 20 connections per instance |
| Security | Argon2id `19 456 / 2 / 1` unchanged; no cache, no third instance, no retry |

The measurement window was checked **before and during** the run with a real
CPU criterion: actually idle cores, `iowait` and stolen CPU (`steal`). A guard
waits for a calm window before starting the stack, logs during the run and
aborts cleanly if the host loses its margin. A 120 s start-up grace covers the
stack starting itself. Here no abort happened: the run is **valid**.

## Results

### The removed instance could serve

| Proof | Observed value |
|---|---|
| Direct readiness of `api-2` | **200 in 416 ms** (Docker limit: 4,000 ms) |
| Docker healthcheck of `api-2` | **Healthy** |
| Image | same image as `api-1` |
| Direct readiness of `api-1` (witness) | 200 in 77 ms |

### Yet the strict check removed it

| Indicator | Observed value |
|---|---|
| Final state of `api-2` in HAProxy | **DOWN**, last check timed out at L7 after 102 ms |
| Sessions served by `api-2` | **0** |
| Sessions served by `api-1` | **52,886** (100 %) |
| Total requests | **52,886** |
| k6 failures | **30 (0.057 %)**, all `429` at login (login rate gate, unrelated to the proxy) |
| `5xx`, `502`, `503`, `504` | **0** |

### The cost of lost capacity

| Indicator | Two instances (reference) | E1 run (only one useful instance) |
|---|---:|---:|
| Plateau throughput over 60 s | ≈ 848 req/s | ≈ 645 req/s |
| `http_req_duration` p50 | 9.61 ms | 160.57 ms |
| **`http_req_duration` p95** | **75.58 ms** | **386.57 ms** |
| `http_req_duration` p99 | 149.64 ms | 578.18 ms |
| Max CPU of `api-1` (out of 2 cores) | 1.228 | **1.806 (90.3 %)** |
| Max CPU of the database (out of 2 cores) | 1.565 | 1.401 (70.1 %) |
| Max CPU of HAProxy (out of 1 core) | 0.447 | 0.438 (43.8 %) |
| Clients waiting on the `api-1` pool | max 19 | **max 291** |

The k6 program exits with **code 99**: it reports that its `p95 < 200 ms`
threshold is crossed. This is not a failed command; with only one useful
instance carrying all the load, this threshold is expected. The failure rate
stays very low (0.057 %) and no `5xx` is observed. The database and the proxy
are not saturated: the bottleneck is **the CPU of the instance that had to
carry all the traffic alone**.

## What the measurement proves

- a **capable instance** can be **removed from the pool** by a health probe
  that is too strict;
- the loss is quantified: the split falls to **100 % / 0 %**, the plateau
  throughput drops by about **24 %**, p95 is multiplied by **5.1**, and the
  remaining instance's pool queue grows to **291** waiting clients;
- the normal check (500 ms, `fall 2`) did not remove `api-1`.

**What the measurement does not prove**: the normal profile is not declared
"optimal" for all that, and this campaign tests neither a saturated proxy, nor a
saturated pool, nor the rollback. The attempt with a too-lenient probe (E2),
described below, has not yet proven that mechanism. Those building blocks are in
progress and are not presented here as proven.

## Decision

A health check must measure the **ability to serve**, not speed. The normal
profile remains the reference; the strict profile is not kept in operation.
The rest of step 1 consists in measuring the other failures and writing the
runbook and rollback, then publishing the complete chapter when the Definition
of Done is complete.

## Second campaign — health check too lenient (E2)

> **Status of this campaign**: **measured but not proven**, to be redone. The
> run is valid, but another mechanism removed the killed instance before the
> lenient probe could do it. We publish the result as it is, without presenting
> it as one more proof. The fix is prepared and a new measurement is still to be
> done.

### Hypothesis and injection

If the probe is too lenient, a dead instance must stay in the pool and keep
receiving traffic. For the E2 attempt:

- `api-1` keeps the normal check (500 ms, `fall 2`) and serves as the witness;
- `api-2` uses a **lenient** profile: check every **30 s**, removed only after
  **10 consecutive failures** (`fall 10`), that is **300 s**, longer than the
  100 s run;
- `api-2` receives a **`SIGKILL`** in the middle of the plateau;
- expected: `api-2` stays `UP` in HAProxy, receives traffic and clients see
  errors (`502`/`503`/`504`) for the rest of the plateau.

### Protocol

| Item | Value |
|---|---|
| Date | 22 December 2026 |
| Machine | 8 processors, about 23 GiB, shared |
| Node / database / proxy | Node 24.22.1, PostgreSQL 18.7, HAProxy 3.0 |
| Instances | 2 identical APIs, 20 pool connections each |
| Load | k6, 500 VU, think time 450–650 ms, 60 s plateau (100 s total) |
| Security | Argon2id `19 456 / 2 / 1` unchanged; no cache, no third instance, no retry |

The CPU window was checked **before and during** the run (idle cores: 7.06 out
of 8 before, minimum 0.72 out of 8 during; `iowait` max 4.42 %; `steal` 0 %; no
abort). The host 1-minute load average rose to about **10.9** at the end of the
run: it includes the run itself and other work on the shared machine. The
written rule was about CPU; for the next measurement, a `load1 < 4` gate **before
starting** is added.

### Results

**The injection did happen.** `api-2` is killed with `SIGKILL` at **01:34:09
UTC**, with **33 requests in flight**. But at the end, `api-2` is not `UP`: it
is **`MAINT (resolution)`**, with **0 health-check failures** counted.

**What removed it: Docker's DNS resolver, not the probe.** HAProxy follows the
container name through `resolvers docker`. When the container is killed, Docker
stops resolving its name; after a **10 s** delay on the DNS error
(`hold other 10s`), HAProxy puts the instance in **`MAINT (resolution)`** with
the message `unspecified DNS error`. This happened about **12 s** after the
`SIGKILL` (last visible `503` at **01:34:21.430**). The lenient probe, which
would only have removed `api-2` after **300 s**, never had time to act.

**What happened during those ~12 s**:

| Indicator | Observed value |
|---|---|
| k6 requests | **45,243** |
| k6 failures | **428 (0.946 %)** |
| Failed k6 checks | **702** |
| Visible `5xx` errors | **805 `503` + 1 `502`**, all on `api-2` (first at 01:34:09.761, last `503` at 01:34:21.430) |
| HAProxy `5xx` counter | **835** (`econ` 830, `srv_abrt` 30) |
| Sessions on `api-1` / `api-2` | **31,896** / **14,640** |
| `http_req_duration` p95 / p99 | **409.68 ms** / **10,013.23 ms** (max 20,133.66 ms) |
| Max CPU `api-1` / `api-2` / database / HAProxy | 1.588 / 1.458 / 1.343 / 0.438 core |
| Max pool waiting (`api-1` / `api-2`) | 217 / 70 clients |

The **428 failures** exceed the reference floor of the earlier brutal-stop
measurement (100 failures, 0.284 %)
and `5xx` errors are indeed observed after the `SIGKILL`. But the E2 proof rule
required the dead instance to stay **`UP`** in the pool; that is not the case
here.

### What the measurement proves, and what it does not prove

- It shows that a killed instance left in the pool does produce errors:
  **805 `503`**, **1 `502`**, **428 failures** in about 12 s.
- It **does not prove** that the lenient probe alone keeps a dead instance in
  the pool: Docker's DNS resolver removed `api-2` before the 300 s. **E2 is
  therefore not proven** and will be measured again.
- It is a method lesson: several mechanisms can remove an instance from a pool;
  you must check **which one** acted before concluding about the probe.

### Fix prepared to re-measure E2

In the lenient profile only, DNS error holds move to **300 s** (`hold other`,
`hold nx`, `hold refused`, `hold timeout`, `hold obsolete` at 300 s; `hold
valid 10s` unchanged). The lenient probe stays `inter 30s`, `fall 10`, `rise 1`,
`timeout check 2s`. The normal profile, `api-1`, the pool of 20, Argon2id
`19 456 / 2 / 1`, the two instances, the absence of cache and the absence of
retry do not change. A new measurement will say whether `api-2` then stays
`UP` until the end of the run. Meanwhile, the fix is verified by the
repository tests, not by a load number.

## Where to read next

- The summary of this campaign: [measurements.md](measurements.md).
- The curriculum and the method: [curriculum/CURRICULUM.md](../curriculum/CURRICULUM.md).
- The code and proofs in the repository: [atlas-core/README.md](../atlas-core/README.md).

---

**Previous step:** [00 — A single machine](00-step-0-one-machine.md) · **Next step:** [curriculum — Step 1, load balancer and stateless service](../curriculum/CURRICULUM.md)
