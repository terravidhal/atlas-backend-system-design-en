# Level 1 measurements

> **Status**: public summary of measured campaigns. Raw logs stay out of the
> repository; every number is dated and comes with its machine, load and
> versions.
>
> **You are here: level 1** (in preparation). The official reading order
> remains [LEARNING-PATH.md](../LEARNING-PATH.md).
>
> **Difficulty: light** for reading; replaying a campaign is **heavy**.

## Step 1 — health check too strict (E1)

| Item | Value |
|---|---|
| Date | 19 December 2026 |
| Machine | 8 processors, about 23 GiB, shared |
| Versions | Node 24.22.1, PostgreSQL 18.7, HAProxy 3.0 |
| Load | k6, 500 VU, think time 450–650 ms, 60 s plateau (100 s total) |
| Instances | 2 identical APIs, 20 pool connections each, HAProxy round-robin |
| Security | Argon2id `19 456 / 2 / 1` unchanged; no cache, no retry |

**Injection**: `api-2` has a readiness delayed by 350 ms (it answers `200`);
the strict HAProxy profile probes it every 100 ms with `fall 1`, while `api-1`
keeps the normal check (500 ms, `fall 2`). The CPU window was checked calm
before and during the run (idle cores: 7.66 out of 8 before, minimum 1.59 out
of 8 during; `iowait` max 6.32 % outside start-up; `steal` 0 %; no abort).

**Results**:

- `api-2` answers **200 in 416 ms** directly and Docker sees it **Healthy**,
  but HAProxy keeps it **DOWN** (`L7TOUT` after 102 ms): **0 sessions** served.
- `api-1` serves **52,886 requests** (100 %); **30 failures (0.057 %)**, all
  `429` at login; **0 `5xx`**, **0 `502`/`503`/`504`**; p95 **386.57 ms**,
  p99 **578.18 ms**; `k6` exits with code 99 on the p95 threshold alone.
- Plateau throughput: **≈ 645 req/s** against **≈ 848 req/s** with both
  instances in the reference (**−24 %**); p95 **386.57 ms** against
  **75.58 ms**.
- Resources: `api-1` peaks at **1.806 / 2 cores (90.3 %)** and its pool queue
  grows to **291** waiting clients; database **1.401 / 2 (70.1 %)**; HAProxy
  **0.438 / 1 (43.8 %)**; `api-2` almost idle (0.165 core max).

**Decision**: the strict check removes a capable instance; the normal check
remains the reference. The campaign is valid and this result is published in
[01 — Load balancer and stateless service](01-load-balancer-and-stateless-service.md).
The other failures of step 1 are still in progress.

## Step 1 — health check too lenient (E2, proven)

| Item | Value |
|---|---|
| Date | 23 December 2026 |
| Machine | 8 processors, about 23 GiB, shared |
| Versions | Node 24.22.1, PostgreSQL 18.7, HAProxy 3.0 |
| Load | k6, 500 VU, think time 450–650 ms, 60 s plateau (100 s total) |
| Instances | 2 identical APIs, 20 pool connections each, HAProxy round-robin |
| Security | Argon2id `19 456 / 2 / 1` unchanged; no cache, no third instance, no retry |

**Injection**: `api-1` keeps the normal check (500 ms, `fall 2`) and serves as
the witness. `api-2` uses a lenient profile (`inter 30s`, `fall 10`, `rise 1`,
`timeout check 2s`: removal after 10 failures spaced 30 s apart, that is
300 s), with the lenient profile's DNS error holds raised to 300 s so Docker
does not remove the killed instance's name during the run. `api-2` receives a
`SIGKILL` in the middle of the plateau, at **01:33:07 UTC**, 80 s after k6
starts (**1 request in flight**). The CPU window was checked calm **before and
during**: before, `load1 = 1.93 < 4` and **7.57 / 8** idle cores; during,
minimum **1.00 / 8** after the start-up grace, `iowait` max **0.45 %**,
`steal` 0 %, **0 abort** (101 unique samples). The run exits with code **99**
(k6 thresholds), not 97, and the `== restants:` probe is empty: the run is
**valid**.

**Results**:

- the injection happened and `api-2` stayed **`UP 9/10`** in the pool until the
  end of the run, about **45 s** after the `SIGKILL` (final sample at
  01:33:52.438); `chkfail = 1`, `check_status = L4TOUT`,
  `check_duration = 5000`: the lenient probe counted only one failure out of
  the 10 needed;
- `api-2` served **22,507 sessions**; `api-1` (witness) stayed `UP`, with
  **20,608 sessions** and **0 `5xx`**;
- **840 k6 failures over 40,082 requests (2.096 %)**, **1,414 checks** failed;
  **1,867 `503` + 1 `502`** visible, that is **1,868 `5xx` lines**, all on
  `api-2`, from **01:33:07.395** to **01:33:44.281** (about 37 s); HAProxy
  counter **1,870 `5xx`** (`econ = 1,869`, `wretr = 1,900`, `eresp = 21`,
  `srv_abrt = 19` on `api-2`);
- k6 latencies: p95 **79.48 ms**, p99 **20,005.35 ms** (max 20,035.59 ms);
  `read_duration` p99 **20,006.61 ms**, `write_duration` p99
  **10,003.93 ms**, `login_duration` p99 **10,004.04 ms**;
- max CPU: `api-1` **1.161 / 2**, `api-2` **1.203 / 2**, database
  **1.203 / 2**, HAProxy **0.303 / 1**; max pool waiting **11** / **0**
  clients.

**Decision**: **E2 is proven**. Killed in the middle of the plateau, `api-2`
stayed **`UP 9/10`** in the pool, received traffic and produced **840 failures
(2.096 %)** and **1,868 visible `5xx`**, above the reference floor (`c2`: 100
failures, 0.284 %). The `exit 99` is k6's expected result (latency and failure
rate thresholds crossed), not an invalid run. A first attempt on **22 December**
had been removed in about 12 s by Docker's DNS resolver (`MAINT (resolution)`),
not by the probe: the fix raised DNS error holds to 300 s in the lenient
profile only. The normal profile, `api-1`, the pool of 20, Argon2id and the two
instances did not change. The other failures of step 1 (saturated proxy,
saturated pool), the forgotten local session, the runbook and the rollback
remain in progress. The detail is in
[01 — Load balancer and stateless service](01-load-balancer-and-stateless-service.md).

## Step 0

The detail of step 0 (a single machine, PostgreSQL pool) is in
[00 — A single machine](00-step-0-one-machine.md).
