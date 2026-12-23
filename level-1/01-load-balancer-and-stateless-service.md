# Step 1 — Load balancer and stateless service

> **Status**: in progress. This page publishes two **measured results** of
> step 1: the **health check that is too strict** (E1) and the **health check
> that is too lenient** (E2, proven on 23 December 2026). The other failures,
> the runbook and the rollback will be added when they are measured.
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
saturated pool, nor the rollback. The too-lenient health check (E2), described
below, is proven by a separate campaign; the other building blocks of step 1
remain in progress and are not presented here as proven.

## Decision

A health check must measure the **ability to serve**, not speed. The normal
profile remains the reference; the strict profile is not kept in operation.
The rest of step 1 consists in measuring the other failures and writing the
runbook and rollback, then publishing the complete chapter when the Definition
of Done is complete.

## Second campaign — health check too lenient (E2, proven on 23 December 2026)

> **Status of this campaign**: **proven** by the run of **23 December 2026**.
> The instance killed in the middle of the plateau stays `UP 9/10` in the pool
> until the end of the run and receives traffic: **840 failures (2.096 %)** over
> **40,082 requests**, **1,868 visible `5xx`**. A first attempt on **22 December**
> had been stopped by Docker's DNS resolver before the lenient probe could act;
> it is recalled below as a method lesson.

### Hypothesis and injection

If the probe is too lenient, a dead instance must stay in the pool and keep
receiving traffic. For the E2 campaign:

- `api-1` keeps the normal check (500 ms, `fall 2`) and serves as the witness;
- `api-2` uses a **lenient** profile: check every **30 s**, removed only after
  **10 consecutive failures** (`fall 10`), that is **300 s**, longer than the
  100 s run; in that lenient profile only, DNS error holds are raised to
  **300 s** so Docker's DNS resolver does not remove the killed instance's name
  during the run;
- `api-2` receives a **`SIGKILL`** in the middle of the plateau;
- expected: `api-2` stays `UP` in HAProxy, receives traffic and clients see
  errors (`502`/`503`/`504`) for the rest of the plateau.

### Protocol

| Item | Value |
|---|---|
| Date | 23 December 2026 |
| Machine | 8 processors, about 23 GiB, shared |
| Node / database / proxy | Node 24.22.1, PostgreSQL 18.7, HAProxy 3.0 |
| Instances | 2 identical APIs, 20 pool connections each |
| Load | k6, 500 VU, think time 450–650 ms, 60 s plateau (100 s total) |
| Security | Argon2id `19 456 / 2 / 1` unchanged; no cache, no third instance, no retry |

The CPU window was checked **before and during** the run. Before starting:
`load1 = 1.93 < 4` and **7.57 / 8** idle cores, `iowait` 0.01 %, `steal` 0 %.
During the run: minimum **1.00 / 8** idle cores after the start-up grace,
`iowait` max **0.45 %**, `steal` 0 %, **0 abort** (101 unique samples). The run
exits with **code 99** (k6 thresholds), not 97, and the `== restants:` probe is
empty: the run is **valid**.

### Results

**The injection did happen.** `api-2` is killed with `SIGKILL` at **01:33:07
UTC**, 80 s after k6 starts, with **1 request in flight**. At the end of the
run, `api-2` is still **`UP 9/10`** in the pool: `check_health = 9`,
`check_fall = 10`, `chkfail = 1`, `check_status = L4TOUT`,
`check_duration = 5000`. The lenient probe counted only **one** failure out of
the 10 needed for removal; the dead instance stayed in the pool for about
**45 s**, until the final sample at **01:33:52.438**.

**What the load saw**:

| Indicator | Observed value |
|---|---|
| k6 requests | **40,082** |
| k6 failures | **840 (2.096 %)** |
| Failed k6 checks | **1,414** |
| Visible `5xx` errors | **1,867 `503` + 1 `502`**, that is **1,868** lines, all on `api-2` (first at 01:33:07.395, last `503` at 01:33:44.281, about 37 s) |
| HAProxy `5xx` counter | **1,870** (`econ = 1,869`, `wretr = 1,900`, `eresp = 21`, `srv_abrt = 19` on `api-2`) |
| Sessions on `api-1` / `api-2` | **20,608** / **22,507** |
| `http_req_duration` p95 / p99 | **79.48 ms** / **20,005.35 ms** (max 20,035.59 ms) |
| `read_duration` / `write_duration` / `login_duration` p99 | **20,006.61 ms** / **10,003.93 ms** / **10,004.04 ms** |
| Max CPU `api-1` / `api-2` / database / HAProxy | 1.161 / 1.203 / 1.203 / 0.303 core |
| Max pool waiting (`api-1` / `api-2`) | 11 / 0 clients |

The `api-1` witness stays `UP`, with **0 `5xx`** and **0 probe failures**. The
k6 program exits with **code 99**: it reports crossed thresholds (p99 and
failure rate), not a failed command. Both views are published without
confusing them: **840 k6 failures (2.096 %)** and **1,868 visible `5xx` lines**
(1,870 in the HAProxy counter).

### The first attempt on 22 December: the DNS lesson

On 22 December, the same injection had been run without changing the DNS error
holds of the lenient profile. `api-2` was killed at 01:34:09 UTC with 33
requests in flight, but HAProxy removed it **about 12 s** later in
**`MAINT (resolution)`**, with the message `unspecified DNS error` and **0
health-check failures** counted: **Docker's DNS resolver** (`hold other 10s`)
acted, not the lenient probe. During those ~12 s, the dead instance still
produced **428 failures (0.946 %)** and **805 `503` + 1 `502`**, but it did not
stay `UP`: **E2 was not proven**.

The named bottleneck was therefore **removal by DNS**. Smallest fix: in the
lenient profile only, raise DNS error holds to **300 s** (`hold other`, `hold
nx`, `hold refused`, `hold timeout`, `hold obsolete` at 300 s; `hold valid 10s`
unchanged). The normal profile, `api-1`, the pool of 20, Argon2id
`19 456 / 2 / 1`, the two instances, the absence of cache and the absence of
retry did not change. The run of **23 December** above validates that fix:
`api-2` stays `UP 9/10` until the end and the errors are indeed observed.

### What the measurement proves, and what it does not prove

- It **proves** that a too-lenient health check keeps a dead instance in the
  pool: `api-2` killed stays **`UP 9/10`** until the end of the run (about
  45 s), serves **22,507 sessions**, and the load suffers **840 failures
  (2.096 %)** and **1,868 visible `5xx`**, against **100 failures (0.284 %)**
  for the normal reference check (`c2`).
- It **does not prove** that the lenient profile is a good operational
  setting: it is deliberately bad to show the cost of a probe that removes too
  late. The normal profile remains the reference.
- It **does not prove** the other failures of step 1 (saturated proxy,
  saturated pool), the forgotten local session, the runbook or the tested
  rollback.

## Where to read next
## Where to read next

- The summary of this campaign: [measurements.md](measurements.md).
- The curriculum and the method: [curriculum/CURRICULUM.md](../curriculum/CURRICULUM.md).
- The code and proofs in the repository: [atlas-core/README.md](../atlas-core/README.md).

---

**Previous step:** [00 — A single machine](00-step-0-one-machine.md) · **Next step:** [curriculum — Step 1, load balancer and stateless service](../curriculum/CURRICULUM.md)
