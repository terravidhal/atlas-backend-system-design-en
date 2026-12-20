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

## Step 0

The detail of step 0 (a single machine, PostgreSQL pool) is in
[00 — A single machine](00-step-0-one-machine.md).
