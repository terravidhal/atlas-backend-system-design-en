# 06 — Containerized measurement: closing the gap

<!-- parcours-nav:start -->
> **You are here: step 46 of 47 in the path.** Block: Golden thread, chapter 06.
> **Difficulty: heavy** — powerful machine or load measurement.
<!-- parcours-nav:end -->

<!-- parcours-warning -->
> **Careful — heavy part.** This chapter runs load measurements. It needs Node 24.22.1, PostgreSQL 18, and headroom: 4 cores and 8 GB of memory are recommended. The free GitHub Codespaces machine (2 cores, 8 GB) is enough to read and code, not for reliable measurements. Details: [docs/BEFORE-YOU-START.md](../../docs/BEFORE-YOU-START.md).
<!-- /parcours-warning -->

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

## 4. What belongs to level 1

The campaign with 100,000 tasks and 10,000 users, pushed up to 500 virtual users,
belongs to level 1. It is detailed in
[`level-1/00-step-0-one-machine.md`](../../level-1/00-step-0-one-machine.md).
This chapter does not repeat its numbers: they do not prove the level 0 gate.

## 5. What this addendum changes for level 0

- The level 0 gate is now proven **within the real limits**: build, startup,
  migrations, healthcheck, authenticated journey, rollback, auth and 40/80/160
  load steps.
- The level 0 bottleneck remains that of chapter 05: **the authorization cost per
  call and the connection pool**. The containerized measurement confirms it on
  the 40/80/160 load steps.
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
2. At 160 req/s, the API CPU stays below 0.6 core out of 2. Why is that not
   enough to conclude that the connection pool is not a bottleneck?
3. Two identical runs give p95 47 and 84 ms. Which indicators do you decide on,
   and why?
4. Which level 1 measurement would tell whether the pool queue comes from SQL
   duration, locks or the event loop?

## 9. What's next

Level 0 is finished. Level 1 takes the same application and makes it grow: SQL
and pool instrumentation, reducing the authorization cost, then load balancer and
stateless service. Each step starts from a measurement.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [05 — Contract, CI and verified deployment](05-contract-ci-deployment.md) · **Next step:** [atlas-core](../../atlas-core/README.md)
<!-- parcours-nav-footer:end -->
