# 03 — Measuring by load steps and finding the knee

<!-- parcours-nav:start -->
> **You are here: step 43 of 47 in the path.** Block: Golden thread, chapter 03.
> **Difficulty: heavy** — powerful machine or load measurement.
<!-- parcours-nav:end -->

<!-- parcours-warning -->
> **Careful — heavy part.** This chapter runs load measurements. It needs Node 24.22.1, PostgreSQL 18, and headroom: 4 cores and 8 GB of memory are recommended. The free GitHub Codespaces machine (2 cores, 8 GB) is enough to read and code, not for reliable measurements. Details: [docs/BEFORE-YOU-START.md](../../docs/BEFORE-YOU-START.md).
<!-- /parcours-warning -->

> **Week 4.** The baseline gave an honest starting number at 20 req/s. Three
> questions remained open: *at what throughput does the p95 break?*, *what is the
> bottleneck?* and *why is the p99 twenty times larger than the p50?* This
> chapter replays the same reading under three load steps and answers with
> measurements. No optimization is added here.

## 1. What the week had to answer

| Question | Answer |
|---|---|
| At what throughput does the p95 take off (the "knee")? | **No knee between 40 and 160 req/s.** The fraction of slow requests does not grow with throughput. |
| Is the bottleneck the API CPU, the PostgreSQL CPU, or the pool? | At 160 req/s, the API uses **0.51 core**, PostgreSQL **0.24 core**, and the pool stays lightly used. The first measured limiter is the **load generator** on the same machine. |
| Where does the p99 ≈ 24 × p50 tail come from? | It is **mostly a measurement artifact**: the client and the API share the machine; the latency seen by the client includes the generator's pauses. The real server-side tail exists but stays small and does not grow with load. |

## 2. The smallest building block: a stepped runner

`load/baseline-runner.mjs` only holds a single plateau at 20 req/s. The smallest
building block is a **second runner**, which does one more thing: several fixed
load steps, each measured separately.

| File | Problem that forces it | What it adds |
|---|---|---|
| `load/knee-runner.mjs` | a single plateau does not show where the p95 breaks | `--rates=40,80,160` load steps, warmup, and one JSON per load step |
| `load/knee.js` | the program reference is `k6` | the same scenario in `k6` (three `constant-arrival-rate`) |
| `compose.knee.yaml` | the real limits are not in baseline v0 | an isolated stack, ports `127.0.0.1:3001` and `55440`, same limits |
| `load/knee-container.sh` | replaying the load steps in the container requires several fragile commands | a single script: start, seed, measure, clean up in a `trap` |

The Node runner measures, for each load step:

- **client-side** latency (p50 / p95 / p99 / max) and the error rate;
- the **API CPU** and its memory, read from `/metrics`;
- the **PostgreSQL CPU**, obtained by summing the cluster processes;
- the **PostgreSQL connections**, grouped by `application_name`;
- **the same latency histogram as the API**, compared before/after each load
  step. This is what separates "the API was slow" from "the client waited".

## 3. Exact conditions

| Item | Value |
|---|---|
| Machine | 8 processors, about 24 GiB, shared with other services |
| System / Node | Linux, Node.js **24.22.1** |
| Database | PostgreSQL **18.7** via `embedded-postgres` |
| API | `node dist/main.js`, `NODE_ENV=production`, `127.0.0.1:3922` |
| Data | **500 tasks**, then `ANALYZE tasks` |
| Endpoint | `GET /tasks?page=1&limit=20` |
| Profile | 8 s warmup at 40 req/s, then **40 / 80 / 160 req/s**, 20 s per load step |
| Priority / ceiling | `nice 19`, `timeout 150 s` |
| cgroup limits | **not applied** during this campaign; chapter 06 replays the measurement in the container |
| `k6` | **not installed**: the numbers come from the Node runner |
| Generator | on the same machine as the API and the database |

Three complete campaigns were launched on the same day to see the variance. The
reference numbers below are those of the third campaign.

## 4. Results of the reference campaign

| Indicator | 40 req/s | 80 req/s | 160 req/s |
|---|---:|---:|---:|
| Requests issued / completed | 800 / 800 | 1,601 / 1,601 | 3,202 / 3,202 |
| Throughput achieved | 39.3 req/s | 79.7 req/s | 159.6 req/s |
| Errors | 0 | 1 (network) | 0 |
| Client p50 | 14.8 ms | 14.6 ms | 19.9 ms |
| Client p95 | 219.1 ms | 396.3 ms | 353.5 ms |
| Client p99 | 349.0 ms | 902.3 ms | 546.5 ms |
| API CPU | 0.30 core | 0.29 core | **0.51 core** |
| PostgreSQL CPU | 0.18 core | 0.11 core | **0.24 core** |
| Generator CPU | 0.13 core | 0.09 core | **0.21 core** |
| API connections (max / average) | 10 / 8.5 | 10 / 9.2 | 10 / 10.0 |
| **Active** SQL queries (max) | 1 | 2 | 1 |
| `in_flight` seen by the API (max) | 8 | 51 | 48 |
| `in_flight` seen by the generator (max) | 17 | 64 | **171** |
| API max RSS | 175 MB | 190 MB | 263 MB |

The "errors" are only client-side `ECONNRESET` (a `keep-alive` connection closed
during reuse), **never `5xx`**.

## 5. Client latency versus server latency

The API exposes its own histogram (thresholds 5, 10, 25, 50, 100, 250, 500 ms,
1 s…). Comparing it before/after each load step gives the latency actually spent
in the API. At 160 req/s:

| Threshold | Client side | Server side |
|---|---:|---:|
| > 100 ms | 505 / 3,202 (15.8%) | 114 / 3,202 (3.6%) |
| > 250 ms | 274 / 3,202 (8.6%) | **15 / 3,202 (0.47%)** |
| > 500 ms | 54 / 3,202 (1.7%) | **0** |

The client sees **10 to 20 times more** slow requests than the server. The large
p99 tail therefore comes from the **generator** and the scheduling of the shared
machine, not from the API. Server-side, the p95 stays under 100 ms and the p99
between 100 and 250 ms.

## 6. Where is the knee?

**Between 40 and 160 req/s, there is no knee on the API.** Three proofs:

1. the **server-side** p95 does not take off, and the fraction beyond 250 ms does
   not grow with throughput;
2. the API CPU stays around **0.5 core** at 160 req/s, with a margin of about
   ×2 before 1 core;
3. the PostgreSQL pool uses only about **one third** of its 10 connections.

If we linearly extrapolate the measured cost (about **3.2 ms of CPU per
request**), the first real ceiling would be the API's **single Node thread**,
around **310 req/s before 1 core**. That is a hypothesis, not a measurement.

At 160 req/s, the real bottleneck is **the load generator**: it accumulates up
to 171 requests in flight, against 48 seen by the API. To find the API's knee,
you need higher load steps and, above all, a generator **outside** the limited
machine.

## 7. Why we add nothing

None of these building blocks is justified by the numbers above:

- **no cache**: the API CPU is at 0.5 core and the database at 0.24; there is no
  costly repeated read to absorb;
- **no replica**: a single database is more than enough at 160 req/s;
- **no pool increase**: 10 connections are used only about 36%, and 1 to 2 SQL
  queries are active at a time;
- **no message queue**: there is no slow write in the scenario.

The only next small building block is still **measurement**: SQL duration,
connection wait in the pool, event-loop latency, and higher load steps with a
separate generator.

## 8. Commands

Redo the measurement on the host (without Docker, which produced the numbers):

```bash
cd atlas-core
npm ci
npm run build
timeout --signal=INT --kill-after=30s 150s \
  node load/knee-runner.mjs --rates=40,80,160 --duration=20 --warmup=8
```

Redo the measurement in the limited container:

```bash
cd atlas-core
npm run build
sudo sh load/knee-container.sh
```

The script uses its own ports and its own Compose project, and cleans everything
up at the end. Chapter 06 gives the numbers obtained in the container.

## 9. Exercises

1. At 160 req/s, the client sees p99 ≈ 546 ms but the server sees only 0.47% of
   requests beyond 250 ms. Explain the gap and say which measurement separates
   "the API was slow" from "the client waited".
2. Why does the API CPU at 0.51 core rule out CPU saturation, without proving
   that the API will hold 1,000 req/s?
3. The pool opens 10 connections but uses only about one third of them. Why not
   reduce or increase it right away?
4. Which experiment would reveal the API's knee?

## 10. What's next

The API responds quickly, but it is public: anyone can read everyone's tasks.
Chapter 04 adds accounts, sessions and workspaces, and measures what they cost.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [02 — Observability and first baseline](02-observability-and-first-baseline.md) · **Next step:** [04 — Authentication, sessions and multi-tenant isolation](04-auth-and-isolation.md)
<!-- parcours-nav-footer:end -->
