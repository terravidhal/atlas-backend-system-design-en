# Baseline v0 — first measurement of `atlas-core`

> **For you.** This document does not say "the API handles X requests". It says:
> *here is what we observed, on this machine, on this date, with this load, and
> here is how to reproduce exactly the same measurement*. It is the baseline to
> beat. No optimization will be added until **another** measurement shows a
> specific bottleneck.

- **Measurement date**: December 8, 2026, 09:30–09:32 UTC.
- **Measured code**: local `atlas-core` branch, version `0.1.0`, image built
  from `npm run build` (no `--watch` mode).
- **Raw data**: kept locally, not published.

---

## 1. What was measured

| Item | Value |
|---|---|
| Endpoint | `GET /tasks?page=1&limit=20` |
| Data | 500 tasks inserted before the measurement, table with the real migration |
| Load profile | start at 5 req/s, ramp up to 20 req/s in 20 s, plateau at 20 req/s for 30 s, ramp down to 0 in 10 s |
| Duration | 60.0 s |
| Requests issued / completed | 949 / 949 |
| Requests in error | 0 |
| Requests abandoned by the client | 0 |
| Statuses observed | `200` × 949 |

## 2. Results

| Indicator | Measured value |
|---|---|
| Actual throughput (average over 60 s) | **15.81 req/s** |
| p50 latency | **11.70 ms** |
| p95 latency | **88.52 ms** |
| p99 latency | **253.38 ms** |
| Max latency | **483.62 ms** |
| Error rate | **0%** |
| API process CPU | **8.82 s** over 60 s, i.e. **14.7% of one core** |
| Maximum resident memory (RSS) | **168.0 MiB** |
| Maximum Node heap | **63.9 MiB** |

The average throughput is consistent with the profile: the mean of the scenario
targets is 15.8 req/s (the 20 req/s plateau lasts only 30 s out of 60 s). The
generator therefore held to the target, without losing a single request.

### 2.1 Reproducibility — second run, same day

The same command was run again on December 8, 2026 at 09:43 UTC, on the same
machine and the same code, to check that the measurement repeats. Raw data stays
local, not published.

| Indicator | 1st run (09:32) | 2nd run (09:43) | Difference |
|---|---:|---:|---:|
| Requests completed | 949 | 949 | 0 |
| Average throughput | 15.81 req/s | 15.81 req/s | 0 |
| p50 | 11.70 ms | 9.34 ms | −2.36 ms |
| p95 | 88.52 ms | 79.44 ms | −9.08 ms |
| p99 | 253.38 ms | 225.54 ms | −27.84 ms |
| Errors | 0% | 0% | 0 |
| API CPU | 14.7% of one core | 12.9% of one core | −1.8 point |
| Max RSS | 168.0 MiB | 168.6 MiB | +0.6 MiB |

The number of requests is **identical** because the scenario is deterministic
(load steps at 5, 20 then 0 req/s). Throughput does not move. Latencies vary
from −1% to −11%: this is the normal variance of a shared machine, not a change
in behavior. The conclusion does not change: at 20 req/s, the API is not
CPU-bound, and the p99 tail remains the first signal to explain. A second run
does not replace a stepped load campaign; it only proves that the baseline is
**reproducible**.

## 3. Machine and exact conditions

These figures are only valid in this context.

| Item | Value |
|---|---|
| Machine | shared lab machine, 8 processors, ~24 GiB of RAM |
| System | Linux, Node.js **24.22.1** |
| Database | PostgreSQL **18.7** via `embedded-postgres`, on `127.0.0.1:55435` |
| API | `node dist/main.js`, on `127.0.0.1:3921`, `NODE_ENV=production` |
| Generator | `node load/baseline-runner.mjs`, on the **same machine** |
| Containers | **none** during this campaign: the measurement was made directly on the host |
| CPU/RAM limits | **not applied** during this measurement (no container) |
| Priority | `nice -n 19`, time cap `timeout 150s` |
| `k6` | **not installed** on this machine; see § 5 |

An honest consequence: the generator, the API and PostgreSQL share the same 8
cores. The API CPU is therefore measured cleanly, but the generator also
consumes CPU and can add variance, especially in the latency tail.

## 4. Exact command to reproduce the measurement

The command below is **the one that produced the figures above**. It assumes
neither Docker nor `k6`: the runner itself starts a disposable PostgreSQL
database, applies the migrations, inserts 500 tasks, starts the compiled API,
drives the load, reads `/metrics`, writes a JSON file into `mesures/`, then
stops and removes everything.

```bash
cd atlas-core
npm ci
npm run build
timeout --signal=INT --kill-after=30s 150s \
  nice -n 19 node load/baseline-runner.mjs
```

The runner listens only on `127.0.0.1` (ports 55435 for PostgreSQL, 3921 for the
API) and cleans up its temporary database in `finally`, even on error. To
measure an already-running instance, without starting a database:

```bash
timeout --signal=INT --kill-after=30s 150s \
  nice -n 19 node load/baseline-runner.mjs --base-url=http://127.0.0.1:3000
```

## 5. Rewrite with `k6` (curriculum reference)

The `load/baseline.js` script describes **the same scenario** and remains the
reference when `k6` is available. By default it rejects any host other than
`127.0.0.1` or `localhost`.

```bash
# k6 installed on the machine, API already running on 127.0.0.1:3000
timeout --signal=INT --kill-after=30s 120s \
  nice -n 19 k6 run load/baseline.js
```

To target another allowed local URL:

```bash
BASELINE_BASE_URL=http://127.0.0.1:3000 \
LABO_ALLOWED_HOSTS=127.0.0.1,localhost \
  timeout --signal=INT --kill-after=30s 120s \
  nice -n 19 k6 run load/baseline.js
```

The containerized path (reserve it for a machine where Docker is allowed):

```bash
docker compose -p atlas-core up -d --build
# wait until /health/ready responds 200
timeout --signal=INT --kill-after=30s 120s \
  nice -n 19 k6 run load/baseline.js
docker compose -p atlas-core down -v
```

Comparing the two tools is useful: `k6` measures client-side with its own
percentiles, while the Node runner additionally measures the process CPU and
memory via `/metrics`. Both should tell the same story to within ±10%.

## 6. Reading the figures

### What is solid

- **No errors** at a peak of 20 req/s: the HTTP → domain → SQL → HTTP chain is
  correct under this load.
- **p50 at 11.7 ms**: the median request is fast; the nominal path shows no
  visible problem.
- **CPU at 14.7% of one core**: at this load level, the application is **not**
  CPU-bound.
- **Stable memory**: 168 MiB RSS and 64 MiB heap after 60 s. A single
  measurement does not prove the absence of a leak, but nothing stands out.

### What raises questions (assumptions, not conclusions)

The p99 (253 ms) is about **21 times** the p50 (11.7 ms). This tail is the first
real signal. Assumptions to verify by measurement, in this order:

1. **Two SQL queries per list.** `findAndCount` runs a `COUNT(*)` then a
   `SELECT`: two round trips to PostgreSQL per request. A separate counter or an
   estimate could reduce the tail, but only if the measurement shows that SQL
   dominates.
2. **Connection pool.** TypeORM/`pg` has a default pool size. Under a burst, a
   request may wait for a free connection. You must measure the wait and the
   number of connections, not change the size at random.
3. **Noise from the shared machine and the generator.** The client runs on the
   same lab machine; a spike from the generator or from a production site can
   create latency that the API did not cause.
4. **GC and event loop.** A high `p99` with low CPU may come from a pause or a
   short stall; event-loop metrics are needed to decide.

### What this baseline does not prove

- this is **not** the maximum capacity of the API: only a 20 req/s plateau was
  tested;
- the `--cpus 2 --memory 2g` limits were **not** applied (no Docker);
- a single endpoint, read-only, over 500 rows;
- no TLS, no real network latency, no concurrent writes;
- a single run: the variance between two runs is not yet known.

## 7. Next step, dictated by the measurement

We **do not add** any cache, replica or message queue. The measurement says that
CPU is far from being the bottleneck and that the question is the **latency
tail** and the **SQL path**.

The smallest next piece of work is still measurement:

1. redo the baseline **in a container** with `--cpus 2 --memory 2g` to see the
   effect of the real lab-machine limits;
2. scale up by load steps (40, 80, 160 req/s) until the p95 breaks, and note the
   knee throughput;
3. instrument the **pool** and the **SQL query duration** (not yet exposed) to
   know whether the tail comes from the database or from Node.

The first optimization building block will only be written after these three
measurements. This is the rule of the curriculum: **measure, name the
bottleneck, smallest building block, measure again**.
