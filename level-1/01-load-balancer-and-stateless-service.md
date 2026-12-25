# Step 1 — Load balancer and stateless service

> **Status**: in progress. This page publishes four **measured campaigns** of
> step 1: the **health check that is too strict** (E1), the **health check that
> is too lenient** (E2, proven on 23 December 2026) and the **saturated proxy**
> (E3, not proven by the first attempt on 24 December, **proven on
> 25 December 2026**). The other failures, the runbook and the rollback will be added when they are measured.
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

## Third campaign — saturated proxy, first attempt (E3, 24 December 2026, not proven)

> **Status of this campaign**: **measured but not proven** by the run of
> **24 December 2026**. The run is valid and the 0.20 core quota does saturate
> HAProxy: **17 of 28 samples** at 0.18 core or more, max **0.277**, p95
> **436.92 ms** and **0 failure** over **55,084 requests**. But plateau
> throughput stays at **≈ 725 req/s**, that is **−14.4 %** against **847 req/s**,
> above the pre-written threshold **< 678 req/s** (−20 %). The pool also waited
> (p95 **21 / 19** clients, max **77 / 86**).

### Hypothesis and injection

If HAProxy is the bottleneck, limiting its CPU must raise latency, cut
throughput by at least 20 % and leave both APIs and the database under 90 % of
their cgroup.

For the E3 campaign:

- the two instances, the **normal** health profile, the pool of 20, Argon2id
  `19 456 / 2 / 1`, 500 VU, think time 450–650 ms and the 60 s plateau do not
  change;
- only HAProxy's CPU quota changes from 1 core to **0.20 core**
  (`HAPROXY_CPUS=0.20`); no cache, no third instance, no retry;
- the throughput threshold is written before the run: **< 678 req/s** on the
  plateau, at least 20 % below the **847 req/s** `b-calm` reference (2 instances
  without a quota).

### Protocol

| Item | Value |
|---|---|
| Date | 24 December 2026 |
| Machine | 8 processors, about 23 GiB, shared |
| Node / database / proxy | Node 24.22.1, PostgreSQL 18.7, HAProxy 3.0 |
| Instances | 2 identical APIs, 20 pool connections each |
| Load | k6, 500 VU, think time 450–650 ms, 60 s plateau (100 s total) |
| HAProxy quota | 0.20 core (1 core by default) |
| Security | Argon2id `19 456 / 2 / 1` unchanged; no cache, no third instance, no retry |

The CPU window was checked **before and during** the run. Before starting:
`load1 = 2.94 < 4` and **7.01 / 8** idle cores, `iowait` 0.01 %, `steal` 0 %.
During the run: minimum **1.25 / 8** idle cores after the start-up grace,
`iowait` max **9.69 %** during the grace then **5.61 %** after, `steal` 0 %,
**0 abort** (130 unique samples). The run exits with **code 99** (k6 p95
threshold), not 97, and the `== restants:` probe is empty: the run is **valid**.

### Results

| Indicator | Observed value |
|---|---|
| k6 requests | **55,084** |
| k6 failures | **0** |
| HAProxy `4xx` / `5xx` | **0 / 0** |
| HAProxy split | **50 / 50** (27,542 sessions per instance) |
| `http_req_duration` p95 / p99 | **436.92 ms** / **825.33 ms** |
| `http_req_duration` median / average | **97.18 ms** / **143.72 ms** |
| `read` / `write` / `login` p99 | **838.77 ms** / **802.10 ms** / **832.44 ms** |
| HAProxy CPU ≥ 0.18 / 0.20 | **17 / 28** samples (max **0.277**, mean **0.155**) |
| Max CPU `api-1` / `api-2` / database (out of 2 cores) | **1.380** / **1.292** / **1.449** |
| Pool waiting p95 (`api-1` / `api-2`) | **21 / 19** clients (max **77 / 86**) |
| Plateau throughput (API logs) | **≈ 725 req/s** (724.0 over 33 full seconds) |
| Plateau throughput (incomplete HAProxy log) | 598.6 req/s on the present lines (**13.2 %** missing) |

**The detail that matters for throughput.** The HAProxy access log contains
only **47,810** request lines for **55,084** requests: **13.2 %** of the lines
are missing. Reading it alone would give **598.6 req/s**, under the threshold,
but that is only a biased minimum. The API logs, complete over the end of the
plateau, give **24,769 business requests** in **34.159 s**, that is
**725.1 req/s** (and **724.0 req/s** over 33 full seconds). That is the number
compared with the pre-written threshold.

**The pool is not innocent.** Unlike `b-calm` (waiting p95 0, max 19 / 18), the
pool waited during E3: p95 **21 / 19** clients, max **77 / 86**, open to 20
connections on 82 / 132 samples and fully occupied on **17 / 132** per
instance. API and database CPU nevertheless stay under their cgroup (max
1.380 / 1.292 / 1.449 out of 2), and server-side median duration is **32.47
ms** (p95 **138.51 ms**) while the k6 client sees p95 **436.92 ms**: most of the
added latency is before the API, in the limited proxy traversal. The run does
not separate the exact share of the proxy from that of the pool; we retain that
the proxy is the dominant factor but the pool may have contributed.

### What the measurement proves, and what it does not prove

- It **proves** that the 0.20 core quota is applied and that HAProxy saturates:
  proxy CPU stays pinned at the ceiling (17 / 28 samples ≥ 0.18, max 0.277),
  client latency rises (p95 **436.92 ms** against **75.58 ms**) with no failure
  and without saturating the APIs or the database.
- It **does not prove** that the proxy is the only bottleneck: the pool waited,
  and the run does not measure the exact causality.
- It **does not prove E3**: plateau throughput (**≈ 725 req/s**) has not dropped
  by at least 20 % below **847 req/s**; the pre-written threshold **< 678 req/s**
  is not reached.

### Decision

**E3 is not proven by this first attempt.** The missing piece is named: the **0.20 core** quota is
still too high to make throughput fall below **678 req/s**. The next smallest
building block is the same run with **`HAPROXY_CPUS=0.10`** (half the quota) and
logs raised to **50 MiB** to measure the plateau without truncation. The rules
of that second attempt are written **before** the run; the normal profile, the
two instances, the pool of 20, Argon2id and the absence of cache and retry do
not change. The numeric detail is summarized in [measurements.md](measurements.md).

## Fourth campaign — saturated proxy, second attempt (E3, proven on 25 December 2026)

> **In short, for beginners.** The proxy is the front door: every request goes
> through it. If the door is too narrow, the counters behind it wait for work
> while the queue grows outside. Here we narrow the door on purpose and check
> that the door is really what blocks.

### What changes from the first attempt

A single fault setting: HAProxy's CPU quota goes from 0.20 to **0.10 core**
(`HAPROXY_CPUS=0.10`). The maximum log size is also raised, to read the plateau
better. Machine, versions, load, instances, pool and security are those of the
first attempt. The thresholds were written the day before the run and did not
move.

The run is **valid**: calm machine before the start (`load1` 3.48 and 7.27 / 8
idle cores), at least 1.29 / 8 idle cores after the start-up grace, no abort, no
container left. During the grace, before the load, the machine went down to
0.20 / 8 idle cores: this is noted, and allowed by the rule. The run exits with
code 99 because the k6 p95 threshold is crossed.

### Results against the thresholds

| Condition written before the run | Measurement | Verdict |
|---|---|---|
| Proxy CPU ≥ 0.09 on at least 10 samples | **20 of 31**, max **0.109** | met |
| p95 > 200 ms | **1,077.77 ms** (p99 1,648.49 ms) | met |
| Plateau throughput < 678 req/s | **494.8 req/s** (−41.6 %) | met |
| API and database CPU < 1.8 / 2 | **1.017** / **1.161** / **1.165** | met |

Over **40,765 requests**: **0 failures**, 0 `4xx`, 0 `5xx`, 50 / 50 split.

| Proxy quota | Plateau throughput | p95 | Failures |
|---|---:|---:|---:|
| 1 core (`b-calm`) | 847 req/s | 75.58 ms | 0 |
| 0.20 core | ≈ 725 req/s | 436.92 ms | 0 |
| 0.10 core | **≈ 495 req/s** | **1,077.77 ms** | 0 |

**How throughput is counted.** The proxy log is still incomplete (83.2 % of the
lines), so we do not use it. The API logs contain 100 % of the requests and
cover the 60 seconds of the plateau: they are the source, as the rule planned.
The missing lines are scattered during the load: the CPU-starved proxy seems to
lose part of its own traces. The exact cause is not proven.

**What about the pool?** It still waited in bursts (p95 **8 / 5** clients, max
**37 / 25**), but less than in the first attempt (p95 21 / 19), while latency
more than doubled. So it does not explain the rise. Its exact share is not
measured.

### The lesson

1. **A proxy has a ceiling, like an API or a database.** Adding instances behind
   a saturated proxy does not help.
2. **Zero errors does not mean all is well.** Every answer is a success, but one
   request in twenty takes more than a second. Watch latency and proxy CPU, not
   only errors.
3. **Measure on both sides.** On the plateau, the API answers in 34 ms on average
   (p95 68 ms). The client sees a p95 of 1,078 ms over the run. The wait is
   therefore outside the API.
4. **A failure can damage its own evidence.** Check that a log is complete before
   counting anything in it.

### What the measurement does not prove

One run per quota, on a shared machine and on different days: this is neither a
law between CPU and throughput nor the capacity of a production system. The run
does not say that the proxy is the only latency factor either.

### Decision

**E3 is proven.** In normal service the proxy keeps 1 core: at this load it used
0.447 at most. The next failure is the **saturated pool** (E4): 2 connections per
instance instead of 20. Its rules are already written; it is not measured yet.

## Where to read next

- The summary of the campaigns: [measurements.md](measurements.md).
- The curriculum and the method: [curriculum/CURRICULUM.md](../curriculum/CURRICULUM.md).
- The code and proofs in the repository: [atlas-core/README.md](../atlas-core/README.md).

---

**Previous step:** [00 — A single machine](00-step-0-one-machine.md) · **Next step:** [curriculum — Step 1, load balancer and stateless service](../curriculum/CURRICULUM.md)
