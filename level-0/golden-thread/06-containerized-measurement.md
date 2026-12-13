# 06 — Containerized measurement: closing the gap

> **Addendum.** The first publication of level 0 did not include the
> containerized measurement: the build, the deployment and the measurement
> within the real limits (`cpus: 2`, `mem_limit: 2g`) were written but not yet
> executed. This chapter recounts the measurement that closed this gap, done
> later during step 0 of level 1. The numbers are dated summaries; raw logs are
> not published.

## 1. Why this measurement was missing

Chapter 05 shows a knee between 40 and 80 req/s on the host, without cgroup
limits. To say that this knee is indeed that of the limited container, we must
replay the same load **inside** the containerized stack:

- API and PostgreSQL in two containers;
- `cpus: 2`, `mem_limit: 2g`, `pids_limit: 512`;
- everything on `127.0.0.1`;
- load generator on the host.

As long as this measurement was not done, the level 0 gate remained proven on
the host but not within the announced limits.

## 2. The protocol

| Item | Value |
|---|---|
| Date | **December 9, 2026, 09:58 UTC** |
| Machine | 8 processors, about 24 GiB, shared |
| Node | 24.22.1 |
| Database | PostgreSQL 18.7 in a container |
| API | container limited to `cpus: 2`, `mem_limit: 2g`, `pids_limit: 512` |
| Data | 500 tasks |
| Route | `GET /workspaces/:workspaceId/tasks?page=1&limit=20` |
| Load | 40 / 80 / 160 req/s, 20 s per load step, after warmup |
| Generator | `k6` on the host |

## 3. Results in the limited container

| Load step | Requests | p50 | p95 | p99 | API CPU | Max connections | Max active |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 40 req/s | 800 | 8.10 ms | 18.98 ms | 36.94 ms | 0.241 core | 3 | 1 |
| 80 req/s | 1,601 | 10.65 ms | 96.54 ms | 173.09 ms | 0.439 core | 10 | 1 |
| 160 req/s | 3,204 | 11.45 ms | 67.83 ms | 139.77 ms | 0.542 core | 10 | 1 |

**Reading.**

- `200` everywhere, **0 errors**: the containerized measurement is fixed and
  valid.
- The API CPU rises to **0.542 core out of 2**, far from the ceiling.
- The pool opens up to 10 connections but has only **one active SQL query** at a
  time.
- The p95 at 80 req/s (96.5 ms) is higher than at 160 req/s (67.8 ms): this is
  shared-machine variance, not a monotonic curve.
- The server histogram shows **no request beyond 250 ms**.

This campaign covers **500 tasks**. It proves that the containerized measurement
works; it does not yet prove the behavior on a real dataset.

## 4. What the follow-up confirmed

The same step 0 of level 1 then loaded a real dataset: **10,000 users, 2,000
workspaces, 5,919 memberships and 100,000 tasks**, with a 70% read / 20% write /
10% login mix.

| Campaign | Load | Main result |
|---|---|---|
| Step 0 | 10 → 150 virtual users, 90 s | 7,416 requests, **0 errors**, p50 7.08 ms, p90 34.36 ms, p95 40.53 ms, max 190.24 ms, average throughput 75.8 req/s |
| Knee 150 VU | plateau at 150 VU | p95 42.2 ms, p99 82.7 ms, API CPU 1.125 core out of 2, pool at 7 active, 0 waiting |
| Knee 300 VU | plateau at 300 VU | p95 40.62 ms, p99 120.67 ms, pool 10/10 active with up to 33 waiting, API CPU 1.695 core out of 2 |
| 500 VU, pool 10 | plateau at 500 VU | throughput ≈ 467 req/s, p95 291 ms, p99 501 ms, up to 298 clients waiting on the pool |
| 500 VU, pool 20 | same load, pool 20 | throughput ≈ 492 req/s, p95 47 ms, p99 261 ms, reduced pool queue |

The "pool 20" comparison is a level 1 measurement experiment: it changed only
the pool size for the campaign. The level 0 code published here keeps the
default setting.

**What this says.**

- at 150 VU, nothing is saturated: the API stays at 56% of its cgroup, the pool
  has free slots;
- at 300 VU, the **PostgreSQL pool** is the first saturated ceiling: 10/10 active
  connections and up to 33 clients waiting;
- at 500 VU, the pool queue carries the p95; going from 10 to 20 connections
  drops the p95 from 291 to 47 ms, without saturating the CPU;
- on the plateau seconds covered by a full access log, the server-side p95 stays
  around **74 ms** and the p99 is carried by a one-to-two-second burst at the
  plateau entry, made of reads and writes waiting on the pool, not logins.

**Variance.** Two runs of the same configuration give different percentiles: p95
47 then 84 ms, p99 261 then 138 ms. The **throughput** (about 488–492 req/s at
the plateau) and the **queue size** are, however, stable. The method lesson: you
decide on the saturated resource and the throughput, not on an isolated
percentile.

## 5. What this addendum changes for level 0

- The level 0 gate is now proven **within the real limits**: build, startup,
  migrations, healthcheck, authenticated journey, rollback, auth and 40/80/160
  load steps.
- The level 0 bottleneck remains that of chapter 05: **the authorization cost per
  call and the connection pool**. The containerized measurement confirms it and
  shows that the pool size becomes decisive when the load rises.
- The follow-up — SQL instrumentation, reducing the authorization cost, then load
  balancer — belongs to **level 1**, which is in progress. None of this is
  presented here as published.

## 6. What this addendum does not prove

- The generator shares the machine: the client latency includes its pauses.
- The percentiles vary from one run to another; it is the throughputs and queues
  that serve as decision.
- A single type of read route during the capacity load steps.
- The root cause of the queue (SQL duration, locks, I/O, event loop) remains to
  be instrumented in level 1.

## 7. Commands

Replay the load steps in the limited container, with a `.env` created from
`.env.example`:

```bash
cd atlas-core
npm run build
sudo sh load/knee-container.sh
```

The script starts the stack, waits for health, seeds the data, measures, then
removes containers and volume in a `trap`.

## 8. Exercises

1. Why is a measurement on the host without cgroup not enough to prove the
   behavior of a container limited to 2 cores?
2. At 500 VU, the 10-connection pool carries the p95. Why not simply set the pool
   to 100?
3. Two identical runs give p95 47 and 84 ms. Which indicators do you decide on,
   and why?
4. Which level 1 measurement would tell whether the pool queue comes from SQL
   duration, locks or the event loop?

## 9. What's next

Level 0 is finished. Level 1 takes the same application and makes it grow: SQL
and pool instrumentation, reducing the authorization cost, then load balancer and
stateless service. Each step starts from a measurement.
