# 02 — Observability and first baseline

<!-- parcours-nav:start -->
> **You are here: step 42 of 47 in the path.** Block: Golden thread, chapter 02.
> **Difficulty: heavy** — powerful machine or load measurement.
<!-- parcours-nav:end -->

<!-- parcours-warning -->
> **Careful — heavy part.** This chapter runs load measurements. It needs Node 24.22.1, PostgreSQL 18, and headroom: 4 cores and 8 GB of memory are recommended. The free GitHub Codespaces machine (2 cores, 8 GB) is enough to read and code, not for reliable measurements. Details: [docs/BEFORE-YOU-START.md](../../docs/BEFORE-YOU-START.md).
<!-- /parcours-warning -->

> **Week 3.** This week adds no business rule. It answers a single question:
> *what is the API worth, and how do you prove it without guessing?* We
> containerize, expose metrics and traces, write a reproducible load scenario,
> then measure once.

## 1. The week's building blocks

| Building block | Problem that forces it | Smallest solution |
|---|---|---|
| Multi-stage `Dockerfile` | a deployment must be reproducible and must not ship TypeScript, the Nest CLI or test dependencies | a `build` stage that compiles, a `production` stage containing only Node and production dependencies, with a non-privileged user |
| Local `compose.yaml` | starting the API and PostgreSQL by hand is error-prone | an `api + postgres` compose, ports on `127.0.0.1`, `cpus: 2`, `mem_limit: 2g`, `restart: "no"`, API container read-only |
| `/metrics` metrics | you cannot name a bottleneck without throughput, latency, errors, CPU and memory | in-memory registry in Prometheus text format, without a collector or client dependency |
| `traceparent` traces | a single log line does not link a request to its span or to a caller | W3C middleware: join or create a trace, write a JSON span, return `traceparent` |
| `load/baseline.js` | without a fixed scenario, two measurements are not comparable | a short `k6` scenario (under 2 min), host allowlist, the same load steps every time |
| `load/baseline-runner.mjs` | `k6` is not always installed | the same scenario in Node, which additionally reads CPU and memory via `/metrics` |
| Baseline sheet | an architecture without a starting number cannot prove it improves | a dated sheet: p50/p95/p99, throughput, errors, CPU, memory, machine, exact command |

What is **not** added, deliberately: cache, replicas, message queue, full
OpenTelemetry export, dashboards. The baseline does not yet show a bottleneck
that would justify them.

## 2. The commands

Build the image and run the local demo (machine where Docker is allowed):

```bash
cd atlas-core
cp .env.example .env
docker compose -p atlas-core up -d --build
curl -s http://127.0.0.1:3000/health/ready
curl -s http://127.0.0.1:3000/metrics
docker compose -p atlas-core down -v
```

Measure the baseline without Docker or `k6`:

```bash
npm run build
timeout --signal=INT --kill-after=30s 150s \
  nice -n 19 node load/baseline-runner.mjs
```

With `k6`, same scenario:

```bash
timeout --signal=INT --kill-after=30s 120s \
  nice -n 19 k6 run load/baseline.js
```

## 3. What was executed

| Check | Result |
|---|---|
| `npm run lint` | OK |
| `npm run typecheck` | OK |
| `npm run test:unit` | 9 files / 54 tests |
| `npm run test:integration` | 1 file / 7 tests, real PostgreSQL database |
| `npm run test:e2e` | 3 files / 16 tests, real PostgreSQL database |
| `npm run build` | OK |
| `node load/baseline-runner.mjs` | 949 requests, 0 errors, 60 s |

Not executed at that time, and reported as such:

- `docker build` / `docker compose up`: the `Dockerfile` and the compose are
  provided, but their execution remains to be proven on a machine where Docker
  is allowed. Chapter 06 replays this measurement;
- `k6`: binary absent. The baseline was measured with the Node runner, which
  follows the same scenario and reads `/metrics`.

## 4. The baseline v0

Scenario: `GET /tasks?page=1&limit=20`, 500 tasks, ramp from 5 to 20 req/s over
20 s, plateau at 20 req/s for 30 s, cooldown over 10 s, i.e. 60 s in total.
Machine: 8 processors, about 24 GiB, Node.js 24.22.1, PostgreSQL 18.7 via
`embedded-postgres`, generator on the same machine, `nice 19`.

| Indicator | 1st run | 2nd run |
|---|---:|---:|
| Requests completed | 949 | 949 |
| Average throughput | 15.81 req/s | 15.81 req/s |
| p50 | 11.70 ms | 9.34 ms |
| p95 | 88.52 ms | 79.44 ms |
| p99 | 253.38 ms | 225.54 ms |
| Max | 483.62 ms | 337.38 ms |
| Error rate | 0% | 0% |
| API CPU | 14.7% of one core | 12.9% of one core |
| Max RSS | 168.0 MiB | 168.6 MiB |
| Max Node heap | 63.9 MiB | 62.7 MiB |

**Reproducibility.** The number of requests is identical because the scenario is
deterministic. Throughput does not move. Latencies vary from −1% to −11%: this
is the normal variance of a shared machine, not a behavior change. The baseline
is therefore reproducible.

## 5. Reading the numbers

### What is solid

- **No errors** at a peak of 20 req/s: the chain HTTP → domain → SQL → HTTP is
  correct under this load.
- **p50 at 11.7 ms**: the median request is fast.
- **CPU at 14.7% of one core**: at this load level, the application is **not**
  CPU-bound.
- **Stable memory**: RSS 168 MiB and heap 64 MiB after 60 s.

### What raises questions

The p99 (253 ms) is about **21 times** the p50 (11.7 ms). This tail is the first
real signal. Hypotheses to check by measurement, in this order:

1. **Two SQL queries per list.** `findAndCount` runs a `COUNT(*)` then a
   `SELECT`: two round trips to PostgreSQL per request.
2. **Connection pool.** Under a burst, a request may wait for a free connection.
   You must measure the wait and the number of connections, not change the size
   at random.
3. **Shared-machine and generator noise.** The client runs on the same machine;
   a spike in the generator can create latency the API did not cause.
4. **GC and event loop.** A high p99 with low CPU can come from a pause or a
   short stall.

### What this baseline does not prove

- it is **not** the maximum capacity of the API: a single plateau at 20 req/s;
- the `cpus: 2` / `mem_limit: 2g` limits were **not** applied;
- a single endpoint, read-only, over 500 rows;
- no TLS, no real network latency, no concurrent writes;
- a single run does not give the variance: that is why it was replayed.

## 6. Security on a shared lab machine

- ports on `127.0.0.1` only;
- `cpus: 2`, `mem_limit: 2g`, `memswap_limit: 2g`, `pids_limit` on each service,
  `restart: "no"`;
- short load (under 2 min), under `nice`, with `timeout`;
- test database on `tmpfs`, removed with the container;
- no secret in the repository: only `.env.example` is versioned.

## 7. Exercises

1. Why do we get 949 requests in both runs while the latencies change?
2. p50 ≈ 9 ms but p99 ≈ 226 ms. Name two possible causes and, for each, the
   measurement that would confirm or rule it out.
3. Why not add Redis now? Which measurement is missing before deciding?
4. The API CPU is about 13% of one core. What does this number rule out, and
   what does it not prove?

## 8. What's next

A single plateau at 20 req/s does not show where the p95 breaks. Chapter 03 steps
up through 40 / 80 / 160 req/s and separates the latency seen by the client from
the latency seen by the server.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [01 — Foundations: the skeleton of `atlas-core`](01-nestjs-foundations.md) · **Next step:** [03 — Measuring by load steps and finding the knee](03-measuring-by-load-steps.md)
<!-- parcours-nav-footer:end -->
