# Base observability

> **Welcome.** Three signals are enough for the first baseline: **logs** to
> know what happened, **metrics** to quantify throughput, latency and resources,
> and **traces** to link a request to its log lines. Everything is local, with
> no collector or external service: the goal is to measure, not to stand up an
> observability platform before needing one.

---

## 1. Logs

Format: **one JSON line per event, on stdout**.

Access log (one line per request):

| Field | Example | Role |
|---|---|---|
| `timestamp` | `2026-12-08T08:44:06.923Z` | UTC date |
| `level` | `info` / `error` | severity (5xx = error) |
| `type` | `access` | kind of line |
| `requestId` | `a878df8e-...` | correlation; also returned in `X-Request-Id` |
| `traceId` | `4bf92f35...` | trace identifier (128 bits) |
| `spanId` | `00f067aa...` | span identifier of this request |
| `method` | `POST` | HTTP method |
| `path` | `/tasks` | path without query string |
| `status` | `201` | final status |
| `durationMs` | `12.56` | measured duration |

Never logged: request bodies, authorization headers, cookies, passwords, tokens.

`500` errors additionally write a `type: "exception"` line with the server-side
stack, the `requestId` and the trace identifiers. The client never receives this
detail.

## 2. Probes

| Route | Checks | Usage |
|---|---|---|
| `GET /health` | the process is listening | liveness |
| `GET /health/ready` | `SELECT 1` on PostgreSQL | readiness |

`/health/ready` returns `503` (RFC 9457) if the database does not respond,
without exposing any address or driver message.

## 3. Prometheus metrics — `GET /metrics`

`GET /metrics` returns the **Prometheus text exposition format**
(`text/plain; version=0.0.4`). No collector is needed: a Prometheus server can
scrape the route directly.

| Metric | Type | Labels | What it answers |
|---|---|---|---|
| `http_requests_total` | counter | `method`, `route`, `status` | throughput and error rate per route |
| `http_request_duration_seconds` | histogram | `method`, `route` | p50/p95/p99 per route |
| `http_requests_in_flight` | gauge | — | instantaneous saturation |
| `process_cpu_seconds_total` | counter | — | CPU consumed by the process |
| `process_resident_memory_bytes` | gauge | — | resident memory (RSS) |
| `nodejs_heap_size_used_bytes` | gauge | — | used JavaScript heap |
| `nodejs_heap_size_total_bytes` | gauge | — | total JavaScript heap |
| `nodejs_external_memory_bytes` | gauge | — | memory of C++ objects |
| `process_start_time_seconds` | gauge | — | process start time |

Two deliberate choices:

- **the `route` label is the Express template** (`/tasks/:id`), never the raw
  URL. A client trying random paths does not make the number of series explode;
  the e2e tests verify it;
- **no Prometheus client library**. The format is small and stable; adding a
  dependency before having measured the need would be debt.

The latency buckets (seconds) are: `0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1,
2.5, 5, 10`. They cover an in-memory route (< 5 ms) up to a saturated SQL query
(> 5 s).

## 4. Simple traces — `traceparent`

Each request creates an **HTTP span** and writes a JSON line `type: "span"`:

```json
{"timestamp":"2026-12-08T09:32:11.309Z","level":"info","type":"span",
 "name":"GET /tasks","traceId":"0ce8b31693749f92c978f3e557f05b4c",
 "spanId":"c1ffe5e7e4f49894","parentSpanId":null,"durationMs":7.74,"status":200}
```

The middleware:

1. reads the W3C `traceparent` header; if it is valid, it **joins** the trace
   (same `traceId`, `parentSpanId` = calling span); otherwise it starts a new
   trace;
2. returns a `traceparent` to the client with the new `spanId`;
3. writes a `span` line and feeds the HTTP metrics.

This is not yet OpenTelemetry: no collector, no exporter, no global service. It
is the smallest object that answers the two baseline questions: **which request
is this?** and **how long did its HTTP span take?** An OpenTelemetry SDK can
replace this middleware later without touching the controllers.

## 5. How to look

```bash
# Raw metrics
curl -s http://127.0.0.1:3000/metrics

# A span and its access log, with the same traceId
curl -s http://127.0.0.1:3000/tasks?page=1\&limit=20 >/dev/null
```

The baseline runner (`load/baseline-runner.mjs`) already reads
`process_cpu_seconds_total` and `process_resident_memory_bytes` before and after
the load, then computes the CPU and memory of the measurement.

## 6. What is still deliberately missing

- OpenTelemetry export and trace collector;
- Grafana dashboards and alerting rules;
- PostgreSQL metrics (connections, slow queries) and connection pool metrics;
- business metrics (tasks created, by status).

These elements will only come when a measurement shows that they are missing.
The first baseline (`docs/BASELINE-V0.md`) already gives a lead: CPU is far from
saturated, but the latency tail (p99) is twenty times the p50. The next question
is therefore the **PostgreSQL connection pool** and the **latency of the list
query**, not adding a collector.
