# Atlas of patterns and techniques — backend architecture, from the small server to the very large system

> **Goal**: become senior by knowing **why** each building block exists, **which measured problem** it solves, **what it costs**, and **when it is a bad idea**.
>
> **Mandated method**: start simple, **measure**, find the bottleneck, add **the smallest building block** that solves it, measure again. No building block "falls from the sky".
>
> **Scope**: backend, from CRUD on a lab machine up to the architectures of Amazon, Uber, Netflix, Zoom, Discord, WhatsApp, a conversational assistant, a payment system, search, or ticketing.
>
> **Sources**: each sheet points to `SOURCES.md`, which contains the links, dates, editions, stars and last commits that were verified (verification of December 1, 2026). This catalog adds **no external link**: it only cites sources already present in `SOURCES.md`. No title, author, edition, link or figure is invented here. When a source is missing, it is written **unverified** or **not covered by SOURCES.md**.
>
> **Lab machine**: 8 cores, 23 GB of RAM, about 120 GB of free disk, **shared with production sites**. This document only writes: nothing is installed, no load test is run.

---

## 1. How to read this catalog

### 1.1 One sheet = six questions

Each pattern is described with the same grid:

1. **Problem**: which measured symptom justifies the building block.
2. **How it works**: the mechanism, in plain English.
3. **Trade-offs**: what is paid in complexity, latency, cost or consistency.
4. **When not to use it**: the cases where it degrades the system.
5. **Source**: a pointer to `SOURCES.md` (code `S-…`, section, entry).
6. **Simulate and measure**: the protocol on the lab machine, the metrics and the decision threshold.

A building block is only added if the previous measurement shows a bottleneck. The sheet helps choose the **smallest** building block that handles that bottleneck, not to stack everything.

### 1.2 The measurement loop

```mermaid
flowchart TD
    A["1. Define a realistic load<br/>users, requests, data size"] --> B["2. Measure a baseline<br/>p50/p95/p99 latency, throughput, errors, saturation"]
    B --> C{"3. Where is the bottleneck?<br/>CPU, memory, disk, network, database, queue, lock"}
    C -->|CPU| D["Add workers, cache or horizontal scaling"]
    C -->|Database| E["Index, plan, pool, replica, partition"]
    C -->|Queue| F["Decouple, backpressure, DLQ"]
    C -->|Network latency| G["Cache, CDN, timeout, retry"]
    C -->|None| H["Add nothing.<br/>Document the margin."]
    D --> I["4. Re-measure<br/>same load, same metrics"]
    E --> I
    F --> I
    G --> I
    H --> I
    I --> C
```

**Measurement rules**:

- Always record the **code version**, the **data size**, the **load**, the **machine** and the **moment**.
- A measurement without **p50, p95, p99**, **error rate** and **saturation** is incomplete.
- A load test that saturates the shared lab machine is an incident. Isolate with limits, choose an idle window, warn, and stop at the first sign of impact on neighboring sites.
- Compare **one variable at a time**. If you add index + cache + replica, you do not know what worked.

### 1.3 The three levels of evidence

| Level | What can be claimed | Example |
|---|---|---|
| **Measured** | A figure observed on this lab machine, at a given date and under a given load | "p95 goes from X to Y with this index" |
| **Documented** | A fact read in a verified source of `SOURCES.md` | "DDIA describes range partitioning" |
| **Assumption** | An expectation not yet measured | "The cache should reduce database load" |

An architecture decision must cite at least one measurement or one documented source. An assumption becomes a measurement before it becomes a rule.

### 1.4 Map of the families

```mermaid
flowchart LR
    F1["1. Scaling"] --> F2["2. Data"]
    F2 --> F3["3. Cache"]
    F3 --> F4["4. Messaging and asynchronous"]
    F4 --> F5["5. Consistency"]
    F5 --> F6["6. Resilience"]
    F6 --> F7["7. API"]
    F7 --> F8["8. Architecture"]
    F8 --> F9["9. Real time"]
    F9 --> F10["10. ML"]
    F10 --> F11["11. Security"]
    F11 --> F12["12. Observability"]
    F12 --> F13["13. Deployment"]

    F0["Golden thread:<br/>measure → bottleneck →<br/>smallest building block → measure"] -.-> F1
    F0 -.-> F8
    F0 -.-> F13
```

The families are not mandatory steps. A project can remain a **modular monolith** with a cache and good metrics. Complexity is only justified by an observed bottleneck.

### 1.5 Source codes

The sheets point to these codes. The detail (link, edition, date, verification) is in `SOURCES.md`.

| Code | Source | Where in `SOURCES.md` |
|---|---|---|
| `S-FSA` | *Fundamentals of Software Architecture* | §1.1 |
| `S-SAHP` | *Software Architecture: The Hard Parts* | §1.1 |
| `S-SAP4` | *Software Architecture in Practice*, 4th ed. | §1.1 |
| `S-CA` | *Clean Architecture* | §1.1 |
| `S-LDDD` | *Learning Domain-Driven Design* | §1.1 |
| `S-DDD` | *Domain-Driven Design* (Evans) | §1.1 |
| `S-M2M` | *Monolith to Microservices* | §1.1 |
| `S-BM2` | *Building Microservices*, 2nd ed. | §1.1 |
| `S-MP` | *Microservices Patterns* | §1.1 |
| `S-DDIA` | *Designing Data-Intensive Applications*, 2nd ed. | §1.2 |
| `S-DBI` | *Database Internals* | §1.2 |
| `S-DDS` | *Designing Distributed Systems* | §1.2 |
| `S-UDS` | *Understanding Distributed Systems*, 2nd ed. | §1.2 |
| `S-SS` | *Streaming Systems* | §1.2 |
| `S-SRE` | *Site Reliability Engineering* | §1.3 |
| `S-SREW` | *The Site Reliability Workbook* | §1.3 |
| `S-BSRS` | *Building Secure and Reliable Systems* | §1.3 |
| `S-RI2` | *Release It!*, 2nd ed. | §1.3 |
| `S-CE` | *Chaos Engineering* | §1.3 |
| `S-SP2` | *Systems Performance*, 2nd ed. | §1.4 |
| `S-BPF` | *BPF Performance Tools* | §1.4 |
| `S-HPBN` | *High Performance Browser Networking* | §1.4 |
| `S-SE3` | *Security Engineering*, 3rd ed. | §1.5 |
| `S-TM` | *Threat Modeling: Designing for Security* | §1.5 |
| `S-SDI1` | *System Design Interview*, vol. 1 | §1.6 |
| `S-SDI2` | *System Design Interview*, vol. 2 | §1.6 |
| `S-MLS` | *Machine Learning System Design Interview* | §1.6 |
| `S-AMZ` | Amazon Builders' Library | §2.1 |
| `S-SHOP` | Shopify Engineering | §2.1 |
| `S-EBAY` | eBay Tech Blog | §2.1 |
| `S-ZALANDO` | Zalando Engineering | §2.1 |
| `S-BOOKING` | Booking.com Tech Blog | §2.1 |
| `S-QUEUEIT` | Queue-it Blog | §2.1 |
| `S-SEATGEEK` | SeatGeek — ChairNerd | §2.1 |
| `S-UBER` | Uber Engineering | §2.2 |
| `S-H3` | Uber — H3 | §2.2 |
| `S-GRAB` | Grab Tech | §2.2 |
| `S-S2` | S2 Geometry | §2.2 |
| `S-POSTGIS` | PostGIS docs | §2.2 |
| `S-NETFLIX-OC` | Netflix Open Connect | §2.3 |
| `S-NETFLIX` | Netflix Tech Blog | §2.3 |
| `S-DASHIF` | DASH Industry Forum | §2.3 |
| `S-RFC8216` | RFC 8216 (HLS) | §2.3 |
| `S-SPOTIFY` | Spotify Engineering | §2.3 |
| `S-WEBRTC` | WebRTC | §2.4 |
| `S-RFC8825` | RFC 8825 (WebRTC overview) | §2.4 |
| `S-RFC8826` | RFC 8826 (WebRTC security) | §2.4 |
| `S-RFC6455` | RFC 6455 (WebSocket) | §2.4 |
| `S-RFC9000` | RFC 9000 (QUIC) | §2.4 |
| `S-LIVEKIT` | LiveKit | §2.4 |
| `S-JITSI` | Jitsi | §2.4 |
| `S-DISCORD-B` | Discord — billions of messages | §2.5 |
| `S-DISCORD-T` | Discord — trillions of messages | §2.5 |
| `S-SLACK` | Slack — Flannel | §2.5 |
| `S-SIGNAL` | Signal Blog | §2.5 |
| `S-MATRIX` | Matrix Blog | §2.5 |
| `S-VLLM` | vLLM Blog | §2.6 |
| `S-PAGED` | PagedAttention (arXiv) | §2.6 |
| `S-ANYSCALE` | Anyscale — continuous batching | §2.6 |
| `S-HF` | Hugging Face Blog | §2.6 |
| `S-STRIPE-RL` | Stripe — rate limiters | §2.7 |
| `S-STRIPE-MIG` | Stripe — online migrations | §2.7 |
| `S-STRIPE-IDEM` | Stripe — idempotent requests | §2.7 |
| `S-PCI` | PCI Security Standards Council | §2.7 |
| `S-ELASTIC` | Elastic Blog | §2.8 |
| `S-OPENSEARCH` | OpenSearch Blog | §2.8 |
| `S-ALGOLIA` | Algolia Engineering | §2.8 |
| `S-LUCENE` | Apache Lucene | §2.8 |
| `S-KAFKA` | repository `apache/kafka` | §3.6 |
| `S-NATS` | repository `nats-io/nats-server` | §3.6 |
| `S-ETCD` | repository `etcd-io/etcd` | §3.6 |
| `S-REDIS` | repository `redis/redis` | §3.6 |
| `S-VALKEY` | repository `valkey-io/valkey` | §3.6 |
| `S-VITESS` | repository `vitessio/vitess` | §3.6 |
| `S-COCKROACH` | repository `cockroachdb/cockroach` | §3.6 |
| `S-TIDB` | repository `pingcap/tidb` | §3.6 |
| `S-MINIO` | repository `minio/minio` | §3.6 |
| `S-LOCALSTACK` | repository `localstack/localstack` | §3.6 |
| `S-DEBEZIUM` | repository `debezium/debezium` | §3.6 |
| `S-REDPANDA` | repository `redpanda-data/redpanda` | §3.6 |
| `S-ES` | repository `elastic/elasticsearch` | §3.7 |
| `S-OS` | repository `opensearch-project/OpenSearch` | §3.7 |
| `S-MEILI` | repository `meilisearch/meilisearch` | §3.7 |
| `S-TYPESENSE` | repository `typesense/typesense` | §3.7 |
| `S-K6` | repository `grafana/k6` | §3.8 |
| `S-ARTILLERY` | repository `artilleryio/artillery` | §3.8 |
| `S-PROM` | repository `prometheus/prometheus` | §3.8 |
| `S-OTEL` | repository `open-telemetry/opentelemetry-js` | §3.8 |
| `S-JAEGER` | repository `jaegertracing/jaeger` | §3.8 |
| `S-CHAOS-MESH` | repository `chaos-mesh/chaos-mesh` | §3.8 |
| `S-LITMUS` | repository `litmuschaos/litmus` | §3.8 |
| `S-TOXIPROXY` | repository `Shopify/toxiproxy` | §3.8 |
| `S-TESTCONTAINERS` | repository `testcontainers/testcontainers-node` | §3.8 |
| `S-K3S` | repository `k3s-io/k3s` | §3.9 |
| `S-KIND` | repository `kubernetes-sigs/kind` | §3.9 |
| `S-ARGOCD` | repository `argoproj/argo-cd` | §3.9 |
| `S-KNATIVE` | repository `knative/serving` | §3.9 |
| `S-OPENFAAS` | repository `openfaas/faas` | §3.9 |
| `S-DAPR` | repository `dapr/dapr` | §3.9 |
| `S-TEMPORAL` | repository `temporalio/temporal` | §3.9 |
| `S-TRAEFIK` | repository `traefik/traefik` | §3.10 |
| `S-ENVOY` | repository `envoyproxy/envoy` | §3.10 |
| `S-KONG` | repository `Kong/kong` | §3.10 |
| `S-APISIX` | repository `apache/apisix` | §3.10 |
| `S-WIREMOCK` | repository `wiremock/wiremock` | §3.10 |
| `S-NEST` | repository `nestjs/nest` | §3.2 |
| `S-NEST-CQRS` | repository `nestjs/cqrs` | §3.2 |
| `S-BITLOOPS` | repository `bitloops/ddd-hexagonal-cqrs-es-eda` | §3.2 |
| `S-KYHSA93` | repository `kyhsa93/nestjs-rest-cqrs-example` | §3.2 |
| `S-H3-REPO` | repository `uber/h3` | §3.3 |
| `S-PION` | repository `pion/webrtc` | §3.4 |
| `S-LIVEKIT-REPO` | repository `livekit/livekit` | §3.4 |
| `S-JITSI-REPO` | repository `jitsi/jitsi-meet` | §3.4 |
| `S-MEDIASOUP` | repository `versatica/mediasoup` | §3.4 |
| `S-VLLM-REPO` | repository `vllm-project/vllm` | §3.5 |
| `S-RAY` | repository `ray-project/ray` | §3.5 |
| `S-MIT` | MIT 6.5840 — Distributed Systems | §4.2 |
| `S-CAMBRIDGE` | Cambridge — Concurrent and Distributed Systems | §4.2 |
| `S-12FACTOR` | The Twelve-Factor App | §4.3 |
| `S-FOWLER-MICRO` | Martin Fowler — Microservices | §4.3 |
| `S-FOWLER-BC` | Martin Fowler — Bounded Context | §4.3 |
| `S-MSIO` | microservices.io — Pattern language | §4.3 |
| `S-AIP` | Google API Improvement Proposals | §4.3 |
| `S-ZALANDO-API` | Zalando RESTful API and Event Guidelines | §4.3 |
| `S-RFC9457` | RFC 9457 (Problem Details) | §4.3 |
| `S-CHAOS-PRINCIPLES` | Principles of Chaos Engineering | §4.3 |
| `S-OWASP-ASVS` | OWASP ASVS | §4.4 |
| `S-OWASP-T10` | OWASP Top 10 | §4.4 |
| `S-OWASP-CS` | OWASP Cheat Sheet Series | §4.4 |
| `S-GRPC` | gRPC docs | §4.5 |
| `S-K8S` | Kubernetes docs | §4.5 |
| `S-POSTGRES` | PostgreSQL docs | §4.5 |
| `S-KAFKA-DOC` | Apache Kafka docs | §4.5 |
| `S-OTEL-DOC` | OpenTelemetry docs | §4.5 |
| `S-PROM-DOC` | Prometheus docs | §4.5 |
| `S-K6-DOC` | Grafana k6 docs | §4.5 |
| `S-CNCF` | CNCF Landscape | §4.5 |
| `S-TS` | TypeScript Handbook | §4.5 |
| `S-NODE` | Node.js Docs | §4.5 |
| `S-DEVMAXX` | Devmaxx | §4.1 |
| `S-ROADMAP` | roadmap.sh | §4.1 |
| `S-BYTEBYTEGO` | ByteByteGo | §4.1 |

**Reference rule**: a code alone means "the source covers the concept". A code followed by "partial coverage" means the source discusses the problem without detailing this pattern. If no verified source covers the pattern, the sheet says so and points to the closest source.

---

## 2. Family 1 — Scaling

**Family question**: when a single machine is no longer enough, what should be added first?

```mermaid
flowchart LR
    V["Load grows"] --> C{"Is the bottleneck<br/>on a single instance?"}
    C -->|CPU or memory of a process| V1["Vertical: more resources"]
    C -->|CPU of the whole machine| H["Horizontal: several instances"]
    H --> L["Load balancing"]
    H --> S["Stateless"]
    S --> A["Autoscaling"]
    V1 --> M["Re-measure"]
    L --> M
    A --> M
```

### 1.1 Vertical scaling

- **Problem**: an instance saturates its CPU, its RAM or its I/O, and splitting it into several instances is not yet possible.
- **How it works**: increase the resources of a single machine or a single process: more cores, more memory, additional workers, adjusted limits. This is often the first action on a database.
- **Trade-offs**: very simple, no code to change. But the cost is not linear, there is a physical ceiling, the machine remains a single point of failure, and increasing resources often requires a restart.
- **When not to use it**: when availability is required, when the load grows faster than the hardware, when the cost per unit explodes, or when the machine limit has already been reached.
- **Source**: `S-SAP4` (performance and availability tactics), `S-SP2` (CPU, memory, I/O analysis), `S-SDI1` (estimates and trade-offs).
- **Simulate and measure**: on the lab machine, first measure a NestJS instance with `k6` under a progressive ramp. Record CPU, memory, event-loop lag, p95/p99 and throughput. Only then compare with more workers (`node` in cluster mode or several processes) at identical load. The criterion is not "it goes faster" but "has the bottleneck moved?". Do not run this campaign during the production hours of neighboring sites.

### 1.2 Horizontal scaling

- **Problem**: a machine can no longer absorb the load, or a single instance is not enough for availability.
- **How it works**: run several identical instances of the service behind a dispatcher. Each request can go to any instance. This requires that state not be stuck to the process: sessions, files, locks and local caches must be externalized or accepted as expendable.
- **Trade-offs**: increases operational complexity, debugging, consistency and cost. Adds problems of local cache, sessions, idempotency and deployment. Does **not** solve a database bottleneck: ten applications behind a saturated database remain stuck.
- **When not to use it**: small load, service with local state that is not externalized, database already saturated, need for strong local transactions, or insufficient operating budget.
- **Source**: `S-SDI1`, `S-BM2` (chapter on scaling), `S-12FACTOR` (stateless processes).
- **Simulate and measure**: run two or three instances of the same service on different ports, put a proxy in front, then replay exactly the same `k6` load. Compare throughput, p95, error rate and database saturation. If the database saturates before the applications, application horizontal scaling is useless: the bottleneck is elsewhere.

### 1.3 Load balancing

- **Problem**: distribute requests across several instances, remove a sick instance, terminate TLS, expose a stable entry point.
- **How it works**: a dispatcher receives the connection and chooses a backend according to a policy: round-robin, least connections, URL or key hashing. It checks the health of the backends and stops sending traffic to a backend that fails. At layer 4, it distributes TCP connections; at layer 7, it understands HTTP and can route by path or by header.
- **Trade-offs**: the dispatcher becomes a critical point; it must be made redundant. Sticky sessions simplify some services but complicate failover. TLS terminated at the proxy moves the encryption load. Poorly tuned health checks can remove a slow but alive backend, or keep a dead backend.
- **When not to use it**: a single instance, a service that requires an unshared local session, or a system where the cost of the proxy exceeds the benefit.
- **Source**: `S-TRAEFIK`, `S-ENVOY`, `S-KONG`, `S-APISIX` (verified repositories), `S-SDI1`, `S-HPBN` (latency and connections).
- **Simulate and measure**: put `Traefik` or `Envoy` in front of two instances, then compare the distribution observed by each backend's logs. Test the failure of an instance during a `k6` load and measure the error rate and recovery time. Also measure the latency added by the proxy, idle then under load. Do not install the proxy on the lab machine without a window and without limits.

### 1.4 Stateless service

- **Problem**: with several instances, a request that arrives on another instance does not find the session, the temporary file or the local cache. A restart loses the state.
- **How it works**: move state out of the process. Sessions go into a shared store or into a signed token; files go into object storage; locks go into a dedicated service; local caches become optional and rebuildable. Long-running processing becomes idempotent tasks.
- **Trade-offs**: each access to externalized state adds latency and a network dependency. A signed token cannot be revoked instantly. A shared store can become a new bottleneck. Debugging requires correlating several instances.
- **When not to use it**: an intrinsically stateful service such as a WebSocket server or a video SFU cannot be "stateless" at the connection level. Routing and presence state is externalized, not the connection itself.
- **Source**: `S-12FACTOR`, `S-SDI1`, `S-BM2`, `S-DISCORD-T` (data services and coalescing).
- **Simulate and measure**: under `k6` load, kill an instance and check that no session or write is lost. Measure the error rate, the recovery time and the latency of accesses to the state store. Compare local session and shared session: is the local latency gain worth the cost of loss on restart?

### 1.5 Autoscaling

- **Problem**: the load varies; keeping a fixed capacity is expensive at rest and saturates at peaks.
- **How it works**: a controller observes a metric (CPU, requests per second, queue depth, latency) and adjusts the number of instances between a minimum and a maximum. It waits for a stabilization delay to avoid oscillations. In Kubernetes, the Horizontal Pod Autoscaler relies on metrics; on a bare lab machine, a script can do the equivalent.
- **Trade-offs**: metrics arrive late; a sudden spike can exceed the startup speed. Removing instances can cut ongoing processing. A bad threshold causes costly back-and-forth. Autoscaling does not create capacity if the database or the queue is the bottleneck.
- **When not to use it**: stable load, very long startup, stateful service without draining, single saturated database, or a budget where the orchestration cost exceeds the gain.
- **Source**: `S-K8S` (documentation), `S-K3S`, `S-CNCF`, `S-SRE` (capacity planning), `S-BM2`.
- **Simulate and measure**: later, on a local `k3s` cluster, apply a ramp `k6` load and observe the number of replicas, the scale-up time, the latency during scale-up and the time to return to rest. Compare with a fixed capacity. The right setting is the one that absorbs the peak without oscillating and without exceeding the budget.

---

## 3. Family 2 — Data

**Family question**: where does data go, how can it be read fast, and from when do you need several databases?

```mermaid
flowchart TD
    Q["Slow query"] --> P["Read the query plan"]
    P --> I{"Index missing or unused?"}
    I -->|Yes| IDX["Add or fix the index"]
    I -->|No| S{"Too many rows or too many columns?"}
    S -->|Yes| SQL["Rewrite the query, paginate, project"]
    S -->|No| C{"Connections or database CPU saturated?"}
    C -->|Connections| POOL["Connection pool"]
    C -->|Reads| REP["Read replica"]
    C -->|Writes or volume| PART["Partitioning"]
    PART --> SH["Sharding only if necessary"]
```

### 2.1 Index

- **Problem**: a query scans a whole table to find a few rows.
- **How it works**: an auxiliary structure (often a B-tree, sometimes an LSM-tree) maps a key to the location of the rows. A composite index follows the column order; a covering index already contains the requested columns. The optimizer chooses the index if it estimates that the scan will be less costly than a sequential read.
- **Trade-offs**: each index slows writes and takes space. An index on a low-selectivity column may never be used. A poorly ordered composite index does not serve queries that do not use its prefix. Indexes must be maintained during migrations.
- **When not to use it**: tiny tables, very low-selectivity columns, write-heavy tables where each index costs more than it brings, or queries that already read most of the table.
- **Source**: `S-DBI` (B-tree and LSM-tree), `S-DDIA` (index and trade-offs), `S-POSTGRES` (index and `EXPLAIN` documentation).
- **Simulate and measure**: load a test table with a realistic volume, run the slow query with `EXPLAIN (ANALYZE, BUFFERS)`, add an index, replay. Compare execution time, the number of pages read and the p95 latency under `k6`. Also measure the cost on writes: an index that speeds up reads can slow ingestion.

### 2.2 Query plans

- **Problem**: you do not know why a query is slow; you guess instead of reading what the database does.
- **How it works**: `EXPLAIN` shows the tree of operations; `EXPLAIN ANALYZE` runs it and gives the real times and the number of rows. You compare the optimizer's estimate with reality. A large gap signals stale statistics, an unmodeled correlation or a wrong prediction.
- **Trade-offs**: a plan depends on the data, the version, the statistics and the hardware. A plan that is good on a small table can be bad at large scale. Forcing a plan (hint) freezes a decision that will become wrong.
- **When not to use it**: do not spend hours on a plan if the bottleneck is the network or the cache. Do not force a plan without having measured the natural plan at several volumes.
- **Source**: `S-POSTGRES` (`EXPLAIN` documentation), `S-DBI`, `S-SP2` (analysis method).
- **Simulate and measure**: collect the slow queries, compare the plans before and after a change of statistics or index, and check that the gain observed in `EXPLAIN` is actually found in the end-to-end latency. A plan that is faster in the database but drowned in an N+1 changes nothing.

### 2.3 SQL optimization

- **Problem**: the database spends its time executing avoidable or malformed queries.
- **How it works**: reduce round trips (N+1), avoid `SELECT *`, project only the useful columns, paginate by key rather than by `OFFSET` on large volumes, do joins in the database when reasonable, batch writes, and denormalize only when reads justify it.
- **Trade-offs**: a more complex query may be less readable and more fragile. Denormalization duplicates data and creates inconsistencies. Key-based pagination is faster but does not allow jumping directly to an arbitrary page.
- **When not to use it**: do not micro-optimize a cold query. Do not denormalize before having measured that the join is the bottleneck.
- **Source**: `S-DDIA`, `S-POSTGRES`, `S-SP2`.
- **Simulate and measure**: instrument the database and the application, count the queries per HTTP request, measure the database time per endpoint, then fix a single cause. The right indicator is the total time spent in the database per user request, not just the time of an isolated query.

### 2.4 Connection pool

- **Problem**: opening a database connection per request is expensive; opening too many connections saturates the database.
- **How it works**: the application keeps a set of reusable connections. A request borrows a connection, uses it, returns it. The pool size bounds the concurrency sent to the database.
- **Trade-offs**: a pool that is too small creates an application queue; a pool that is too large saturates the database and causes context switches. The right size depends on the processing time, the number of instances and the database capacity. With several instances, the total pool is the sum of the pools.
- **When not to use it**: do not put a pool in front of a database that already accepts no more connections; in that case, the pool only moves the queue. Do not size it at random without measuring.
- **Source**: `S-POSTGRES` (connections and limits), `S-SP2`, `S-SREW` (capacity planning).
- **Simulate and measure**: under `k6` load, vary the pool size and record p95 latency, connection wait time, the number of active connections and the database CPU load. Look for the point where latency stops decreasing. Check that there is still margin for migrations and administration.

### 2.5 Read replicas

- **Problem**: the primary database is saturated by reads, or you want to isolate analytical reads.
- **How it works**: one or more copies receive the primary's writes and serve reads. Depending on the mode, replication is asynchronous (small delay possible) or synchronous (more guarantees, more latency).
- **Trade-offs**: replicas introduce a **replication lag**: a read right after a write may not see the new value. Failing over to a replica adds complexity. More replicas means more cost and replication load. Heavy analytical reads can still disturb the replica.
- **When not to use it**: when the application requires an immediate consistent read after a write; when the read volume does not justify the complexity; when the replication lag is not measured.
- **Source**: `S-DDIA` (replication), `S-DBI`, `S-UDS`, `S-POSTGRES`.
- **Simulate and measure**: later, set up local replication, measure the lag under sustained writes, then read immediately after a write to observe inconsistencies. Compare read throughput with and without a replica. The criterion is the rate of stale reads acceptable to the business, not just throughput.

### 2.6 Partitioning

- **Problem**: a table becomes too large to be indexed, backed up or purged efficiently.
- **How it works**: the table is split into partitions according to a key (date range, hash, list). The database reads only the relevant partitions (partition pruning). Purging old data becomes deleting a partition.
- **Trade-offs**: the choice of key is structural. A query without the partition key scans all partitions. Indexes and constraints must be designed per partition. Partitioning stays within the same database: it does not solve a write bottleneck on a single machine.
- **When not to use it**: small tables, queries that never filter by the key, need for transactions spanning all partitions, or a team that cannot maintain the purge logic.
- **Source**: `S-DDIA` (partitioning), `S-DBI`, `S-POSTGRES` (declarative partitioning).
- **Simulate and measure**: load a large table, measure a query by date range before and after partitioning, measure the size of the indexes, the backup time and the purge time. Check with `EXPLAIN` that pruning actually works.

### 2.7 Sharding

- **Problem**: a single database can no longer absorb the writes or the size, even with a good index and good hardware.
- **How it works**: data is distributed across several independent databases according to a shard key. Each shard manages a subset. The application or a router knows where to find each key. Sharding can be application-level, or delegated to a system such as Vitess or CockroachDB.
- **Trade-offs**: queries and transactions spanning several shards become difficult. Rebalancing is costly. A poorly chosen key creates hot shards. Backups, migrations and operations change scale. This is one of the most expensive building blocks to add and to remove.
- **When not to use it**: as long as an index, a replica, partitioning or better hardware is enough. Never shard "for later" without measurement. Do not shard a database whose queries need global joins.
- **Source**: `S-DDIA` (partitioning and rebalancing), `S-VITESS`, `S-COCKROACH`, `S-TIDB`, `S-UBER` (Shard Manager), `S-SDI1` (consistent hashing).
- **Simulate and measure**: later, with two PostgreSQL instances and an application router, distribute keys, then measure the load per shard, the cross-shard queries and the rebalancing time after adding a shard. The criterion is the actual distribution, not the theoretical distribution.

### 2.8 Consistent hashing

- **Problem**: with hashing modulo the number of nodes, adding or removing a node moves almost all keys.
- **How it works**: nodes and keys are projected onto a ring. Each key belongs to the first node encountered clockwise. Virtual nodes smooth the distribution. Adding a node moves only a fraction of the keys.
- **Trade-offs**: the distribution is not perfect, especially with few virtual nodes. Topology changes still move keys. Hashing does not solve hotspots caused by a very popular key. Understanding and debugging require tools.
- **When not to use it**: few nodes, data already well distributed by another key, or need for strong transactions between keys. Do not use it as a local cache without measuring the move rate.
- **Source**: `S-SDI1` (consistent hashing chapter), `S-DDIA`, `S-DISCORD-T` (partitioning and hotspots).
- **Simulate and measure**: write a small Node script that places keys on a ring, then add or remove a node and count the percentage of keys moved. Compare with modulo. The result is a reproducible figure, without installing any service.

### 2.9 CQRS

- **Problem**: the write model and the read model have incompatible needs; complex reads slow writes, or the reverse.
- **How it works**: separate commands (writes) from queries (reads). The write side enforces invariants; the read side builds projections suited to screens or APIs. Both sides are connected by events or synchronization.
- **Trade-offs**: consistency often becomes **eventual**: a projection may lag. You have to manage rebuilding, duplicates, event schemas and lag observability. Code and operations double.
- **When not to use it**: simple CRUD, symmetric reads and writes, small team, need for immediate consistency, or absence of a real read bottleneck.
- **Source**: `S-MP` (CQRS), `S-LDDD`, `S-BM2`, `S-NEST-CQRS`, `S-KYHSA93`.
- **Simulate and measure**: build a simple projection (for example a counter or a list), measure the projection lag under load, then compare read latency with the single model. The criterion is the maximum lag acceptable to the product, not the beauty of the schema.

### 2.10 Event sourcing

- **Problem**: you want the full history of changes, state rebuilding, audit, or multiple projections from the same truth.
- **How it works**: store a sequence of immutable events instead of (or in addition to) the current state. The state is rebuilt by replaying the events. Snapshots speed up rebuilding. Readers build their own projections.
- **Trade-offs**: the log grows, rebuilding is costly, event versioning is delicate, deleting personal data becomes a problem, and developers must think in events. This is not a simple `INSERT`/`UPDATE`.
- **When not to use it**: CRUD without audit needs, small domain, inexperienced team, requirement for immediate and simple deletion, or absence of projections to build.
- **Source**: `S-MP` (event sourcing), `S-LDDD`, `S-BITLOOPS`, `S-KAFKA-DOC`, `S-DDIA` (logs).
- **Simulate and measure**: store a few thousand events, measure the full rebuild time, then with a snapshot. Measure the log size and the lag of a projection. The criterion is the rebuild time acceptable after an incident, not the purity of the model.

### 2.11 NoSQL databases

- **Problem**: the relational model and strong transactions are too expensive for simple access at very large scale, or the schema must evolve quickly.
- **How it works**: four main families: key-value, document, wide-column, graph. You model **from the queries** and the access key, not from the entities. Distribution and replication are often built in.
- **Trade-offs**: no general joins, often eventual consistency, assumed duplication, limited ad hoc queries, and a model choice that is very hard to change. A poorly modeled NoSQL database is slower than a well-indexed relational database.
- **When not to use it**: need for multi-entity transactions, unforeseen joins, ad hoc reports, strong constraints, or small scale where PostgreSQL is enough.
- **Source**: `S-DDIA` (data models), `S-DISCORD-B` and `S-DISCORD-T` (Cassandra then ScyllaDB), `S-LOCALSTACK` (emulated DynamoDB), `S-REDIS`.
- **Simulate and measure**: model a simple case (messages, sessions, counters) in key-value or document, then compare with PostgreSQL on the same queries and the same volume. Measure p95 latency, throughput, storage cost and ease of unforeseen queries. The right choice is the one that serves the real accesses.

### 2.12 Full-text search

- **Problem**: `LIKE '%word%'` does not scale and does not rank by relevance.
- **How it works**: an inverted index maps each term to the documents that contain it. Analysis splits the text (language, accents, lowercase, roots), filters stop words, then computes a relevance score. Engines add typo tolerance, synonyms, facets and sorting.
- **Trade-offs**: a search index is one more system to operate. Indexing is asynchronous: a document may be missing or stale for a few moments. Relevance is tuned and measured. Storage doubles.
- **When not to use it**: exact search on a column, small volume, need for strict transactional consistency with the database, or no need for relevance.
- **Source**: `S-LUCENE`, `S-ELASTIC`, `S-ES`, `S-OS`, `S-MEILI`, `S-TYPESENSE`, `S-SDI1` (autocomplete), `S-ELASTIC` (analyzers).
- **Simulate and measure**: index a set of documents, measure indexing time, the lag between write and search, the p95 latency and the quality of the first results on a labeled query set. A fast but irrelevant engine is a failure.

### 2.13 Time series

- **Problem**: timestamped metrics or events arrive in bulk, and queries bear on time windows.
- **How it works**: storage optimized for sequential appends, block compression, retention and downsampling. Queries read ranges and aggregate. Indexes are often temporal and by labels.
- **Trade-offs**: point updates and deletions are costly. Label cardinality can explode. Aggregation loses detail. Generic storage is often simpler for small volumes.
- **When not to use it**: transactional data, need for frequent updates, low volume, or need for complex joins.
- **Source**: `S-PROM` and `S-PROM-DOC`, `S-SP2`, `S-SRE` (monitoring), `S-DDIA` (stream processing).
- **Simulate and measure**: send points with a generator, measure the ingestion throughput, the size on disk, the query time on a window and the impact of cardinality. Compare with a simple PostgreSQL table to see from which volume it suffers.

### 2.14 Geospatial

- **Problem**: find the objects near a point (drivers, restaurants, places) without scanning the whole database.
- **How it works**: approximate the surface with cells (geohash, H3, S2) or use a spatial index (GiST with PostGIS). A proximity query reads the neighboring cells then filters by real distance. The choice of cell size sets the precision/volume trade-off.
- **Trade-offs**: boundary cells require reading several neighbors. Density varies: an urban cell can be very hot. Distances on a sphere are not Euclidean distances. A spatial index has a write cost.
- **When not to use it**: few objects, lookup by identifier only, or need for extreme precision on very small areas without measurement.
- **Source**: `S-H3` and `S-H3-REPO`, `S-S2`, `S-POSTGIS`, `S-SDI2` (proximity, Maps), `S-UBER` (dispatch).
- **Simulate and measure**: insert a set of points, compare an "all points" query with a query by cell or GiST index. Measure p95 latency, the number of candidates read and the rate of results missed at the boundary. Test several cell sizes.

### 2.15 Online schema migration

- **Problem**: change a schema or migrate data without stopping the service.
- **How it works**: proceed in compatible steps: add the new structure, write in both formats, backfill the history, verify, switch reads, then remove the old one. Each step is deployable and reversible.
- **Trade-offs**: several deployments, code that reads both formats, a period of dual writing, and a backfill that consumes resources. Verification is essential.
- **When not to use it**: accepted maintenance window, very small database, or trivial migration. Do not do dual writing without a reconciliation mechanism.
- **Source**: `S-STRIPE-MIG`, `S-DDIA` (evolution), `S-BM2` (deployment and migration).
- **Simulate and measure**: on a copy of the database, run the steps, measure the lock time, the load during the backfill, the error rate and the rollback time. The criterion is the absence of downtime and reversibility.

### 2.16 Change Data Capture (CDC)

- **Problem**: you want to react to database changes without modifying each application write or doing fragile dual writing.
- **How it works**: a connector reads the database log (for example the PostgreSQL WAL) and publishes the changes as events. Consumers build indexes, caches or projections.
- **Trade-offs**: depends on the log and the database version, adds a component to operate, and events may arrive late or twice. The event schema must be managed.
- **When not to use it**: database without a usable log, low volume, need for simplicity, or absence of a real consumer.
- **Source**: `S-DEBEZIUM`, `S-DDIA` (logs and streams), `S-KAFKA-DOC`.
- **Simulate and measure**: later, enable capture on a test database, measure the lag between the commit and the event, the throughput and the behavior after a consumer outage. Check recovery without loss or duplicate.

---

## 4. Family 3 — Cache

**Family question**: what can be avoided recomputing or rereading, and at what price in freshness?

```mermaid
flowchart LR
    R["Request"] --> C{"Value in cache?"}
    C -->|Yes| H["Serve from cache"]
    C -->|No| D["Read the database"]
    D --> P["Write into cache"]
    P --> S["Serve"]
    W["Write"] --> I["Invalidate or update"]
    I --> C
```

A cache is not free: it adds a copy, therefore a risk of stale value, and an additional dependency. It is only added after having measured that reads are the bottleneck.

### 3.1 Cache-aside

- **Problem**: the same reads come back often and are expensive in the database.
- **How it works**: the application reads the cache. On a miss, it reads the database, writes the value into the cache, then responds. It is the application that manages the cache, not the database.
- **Trade-offs**: a value may be stale if invalidation is forgotten. Two simultaneous requests can fill the same key. The cache becomes a dependency whose hit rate must be monitored. The first request after expiration pays the full cost.
- **When not to use it**: highly volatile data, infrequently repeated reads, need for strong consistency, or absence of an invalidation strategy.
- **Source**: `S-DDIA` (cache trade-offs), `S-SDI1`, `S-SLACK` (application cache at the edge), `S-REDIS`, `S-VALKEY`.
- **Simulate and measure**: instrument the cache hit rate, the cache/database latency, and the database load with and without cache at identical `k6` load. Then add a write that invalidates and measure stale reads. The cache is worth it only if the hit rate and the latency gain are real.

### 3.2 Write-through and write-behind

- **Problem**: the cache must not serve old values after a write, or the write must be faster.
- **How it works**: in **write-through**, the application writes into the cache and the database before responding; the cache stays consistent but the write pays twice. In **write-behind**, it writes into the cache then the database is updated later; the write is fast but a failure can lose data.
- **Trade-offs**: write-through adds latency and a point of failure; write-behind adds a risk of loss and recovery complexity. Both complicate invalidation and transactions.
- **When not to use it**: critical payment or inventory data, need for immediate durability, or a cache that is not the bottleneck.
- **Source**: `S-DDIA`, `S-SDI1`, `S-REDIS` (durability and persistence), `S-RI2`.
- **Simulate and measure**: compare write-through and write-behind on write latency, throughput, and behavior after a hard stop. Measure the possible loss window. For a payment system, the answer is generally: no write-behind without a durable log.

### 3.3 TTL (time to live)

- **Problem**: a cached value must expire so it does not stay false indefinitely, and to free memory.
- **How it works**: each entry has an expiration date. On expiration, it is deleted or considered absent. A random variation (jitter) is often added to prevent all keys from expiring at once.
- **Trade-offs**: a TTL that is too long keeps false values; too short increases cache misses and database load. The synchronized expiration of many keys creates a spike.
- **When not to use it**: immutable data (prefer a version), data whose freshness is critical (prefer explicit invalidation), or a cache with no measured miss cost.
- **Source**: `S-DDIA`, `S-REDIS` (expiration), `S-SDI1`, `S-SLACK`.
- **Simulate and measure**: choose several TTLs, measure the hit rate, database load, p95 latency and stale reads. Add jitter and compare the database load at expiration times. The right TTL is a business trade-off, not a copied constant.

### 3.4 Invalidation

- **Problem**: after a write, the cache may serve a false value.
- **How it works**: on write, delete the key, update it, or change its version. Event-based invalidation (pub/sub) lets other instances flush their local cache. Versioned keys avoid deletion: a new version is a new key.
- **Trade-offs**: deleting then rereading can recreate a race; updating can write a value computed before another write. Invalidation messages can be lost. Versioned keys accumulate garbage until cleaned up.
- **When not to use it**: immutable or naturally versioned data; otherwise, do not add a cache without an invalidation guarantee.
- **Source**: `S-DDIA`, `S-SLACK` (multi-tenant invalidation), `S-REDIS`, `S-SDI1`.
- **Simulate and measure**: under load, alternate reads and writes, count stale reads and invalidation lag. Test a lost invalidation message and check how long a false value keeps being served. That duration decides whether the cache is acceptable.

### 3.5 Stampede (cache stampede)

- **Problem**: a very popular key expires, and all requests hit the database at the same time.
- **How it works**: limit to a single computation per key (lock or singleflight), serve a slightly stale value during recomputation, or spread expirations with jitter. Hot keys can also be pre-warmed.
- **Trade-offs**: a lock adds latency and can block if the computation fails. Serving stale data requires a business that accepts it. Pre-warming costs memory and time.
- **When not to use it**: cold keys, database load already under control, or data where even one second of staleness is forbidden.
- **Source**: `S-DDIA`, `S-SLACK`, `S-SDI1`, `S-STRIPE-RL` (protection against spikes).
- **Simulate and measure**: create a hot key, make all instances expire at the same time, measure the database request spike and the latency. Compare without protection, with a lock, with jitter. The criterion is the avoided database load spike, not just the average latency.

### 3.6 CDN

- **Problem**: serving static content or videos from a central server costs bandwidth and adds latency for distant users.
- **How it works**: servers at the edge keep a copy of the content and serve it as close as possible to the user. Cache headers decide what is cacheable and for how long. Versioned content (a name containing a hash) updates without a purge.
- **Trade-offs**: purging is not instant everywhere. Private content must not be put in a shared cache. The cost depends on volume and regions. Configuration errors can serve content to the wrong person.
- **When not to use it**: personalized and sensitive content, very low volume, or need for immediate consistency.
- **Source**: `S-NETFLIX-OC` (distribution and cache), `S-HPBN` (latency, HTTP), `S-SDI1` (CDN), `S-NETFLIX`.
- **Simulate and measure**: on the lab machine, put a local cache proxy in front of a file server and measure the hit rate, the origin throughput avoided and the latency. Purge a key and measure the delay. The real CDN is not necessary to understand the mechanism; the local measurement is enough to show the gain.

---

## 5. Family 4 — Messaging and asynchronous

**Family question**: when work must not be done in the HTTP request, how do you transmit it without losing, duplicating or blocking?

```mermaid
flowchart LR
    API["API"] -->|"writes"| DB[("Database")]
    API -->|"event"| Q["Queue or log"]
    Q --> W1["Consumer 1"]
    Q --> W2["Consumer 2"]
    W1 --> DLQ["DLQ"]
    W2 --> DLQ
    DB -.->|"outbox"| Q
```

### 4.1 Message queues

- **Problem**: slow processing (email, image, payment, export) blocks the request or makes the user fail.
- **How it works**: the producer deposits a message in a queue; one or more consumers take it and process it. The queue absorbs peaks, allows retries and decouples services.
- **Trade-offs**: processing becomes asynchronous, so the response is no longer immediate. You have to manage duplicates, ordering, poison messages and queue-depth monitoring. A queue is not a database: you do not run arbitrary queries on it.
- **When not to use it**: fast processing that must respond within the request, need for an immediate result, or absence of idempotency on the consumer side.
- **Source**: `S-AMZ` (backlogs and load shedding), `S-SRE` (pipelines), `S-NATS`, `S-LOCALSTACK` (emulated SQS), `S-KAFKA-DOC`.
- **Simulate and measure**: with LocalStack SQS or NATS, send a spike of messages and measure the queue depth, the age of the oldest message, the consumption throughput and the failure rate. Deliberately slow a consumer to see whether the queue absorbs or the latency explodes.

### 4.2 Pub/sub

- **Problem**: an event must be received by several services without the producer knowing its consumers.
- **How it works**: the producer publishes to a topic; each subscriber receives a copy. Subscribers can be independent and evolve separately.
- **Trade-offs**: broadcasting increases the volume; each subscriber may have its own lag. Delivery guarantees vary. You have to manage dead subscribers and unconsumed messages.
- **When not to use it**: a single consumer (a queue is enough), need for a synchronous response, or an event that must be processed in a single transaction.
- **Source**: `S-NATS`, `S-KAFKA-DOC`, `S-DAPR`, `S-DISCORD-T` (data services), `S-MATRIX` (federated events).
- **Simulate and measure**: publish a stream, connect two subscribers one of which is slow, measure the lag per subscriber, the throughput and any loss. The criterion is the maximum lag acceptable to each consumer.

### 4.3 Log streaming

- **Problem**: you want to keep and replay a stream of events in order, with several independent readers.
- **How it works**: an append-only log is divided into partitions. Each message receives an offset. Consumers read at their own pace and can go back. Order is guaranteed **per partition**, not globally.
- **Trade-offs**: the number of partitions fixes the parallelism and complicates changes. A slow consumer holds back its partition. Storage grows with retention. Rebalancing consumers can suspend processing.
- **When not to use it**: a simple task queue without a replay need, very low volume, or need for strict global order.
- **Source**: `S-KAFKA`, `S-KAFKA-DOC`, `S-DDIA` (logs), `S-SS` (time and windows), `S-REDPANDA`.
- **Simulate and measure**: create a topic with several partitions, produce a stream, measure the consumption lag, the throughput and the impact of adding a consumer. Check ordering per key and recovery after a restart.

### 4.4 Outbox

- **Problem**: writing to the database and publishing an event cannot be atomic with two systems; a failure between the two loses the event or duplicates it.
- **How it works**: in the same transaction as the business change, write a row into an `outbox` table. A relay reads that table and publishes the events, then marks the rows as sent. The database is the source of truth.
- **Trade-offs**: the relay may publish twice; the consumer must be idempotent. The table must be purged. The lag depends on the relay. The outbox schema must be maintained.
- **When not to use it**: no event to publish, no local transaction, or a system where losing an event is acceptable and simplicity prevails.
- **Source**: `S-MP` (transactional outbox), `S-KYHSA93` (NestJS example with outbox), `S-BM2` (workflows), `S-DEBEZIUM` (CDC alternative).
- **Simulate and measure**: write a command that modifies the database and the outbox, kill the relay before publication, restart, check that no event is lost and that any duplicate is absorbed by idempotency. Measure the publication lag.

### 4.5 Saga

- **Problem**: a business operation spans several services and must remain consistent without a blocking distributed transaction.
- **How it works**: each service does its local transaction and publishes an event. On failure, compensating actions undo the previous steps. The saga can be orchestrated by a coordinator or choreographed by events.
- **Trade-offs**: consistency is eventual; compensations are not always possible (a sent email cannot be unsent). You have to design intermediate states, delays and recovery. Tracking a saga is a system in its own right.
- **When not to use it**: an operation contained in a single database, need for strict atomicity, or absence of a credible compensation.
- **Source**: `S-MP` (sagas chapter), `S-BM2` (workflow), `S-SAHP` (distributed transactions), `S-TEMPORAL`, `S-DAPR`.
- **Simulate and measure**: implement order → payment → stock with a failure injected at the stock step, measure the rate of completed, compensated and blocked sagas, as well as the completion time. The criterion is that no saga remains blocked without an alert.

### 4.6 Idempotency

- **Problem**: a client or a consumer retries, and the operation is applied twice (double payment, double stock).
- **How it works**: the client provides an idempotency key. The server records the result of the first execution and returns the same result for the same key. On the consumer side, you deduplicate by event identifier.
- **Trade-offs**: you have to store the keys and decide their lifetime. A key reused with different parameters must be rejected. The deduplication store becomes a critical component.
- **When not to use it**: naturally idempotent operations (`SET`, `DELETE` by identifier), or a system without possible retries. Otherwise, never expose a payment without idempotency.
- **Source**: `S-STRIPE-IDEM`, `S-AMZ` ("Making retries safe with idempotent APIs"), `S-MP`, `S-BM2`.
- **Simulate and measure**: send the same request several times with the same key, count the business effects and the responses. Inject a cut between the write and the response, then replay. The criterion is zero duplicate business effect.

### 4.7 Exactly-once (in practice, a single effect)

- **Problem**: losing a message or processing it twice breaks counters, payments or inventories.
- **How it works**: end-to-end "exactly once" delivery is a costly trade-off. In practice, you combine a replayable source, idempotent consumers and, sometimes, read-write transactions in the streaming system. The goal is a **single business effect**, not a magic transport guarantee.
- **Trade-offs**: storage cost of identifiers, transaction latency, recovery complexity. Guarantees change at the system boundary (a sent email remains sent).
- **When not to use it**: streams where a duplicate is harmless and where simplicity prevails. Do not promise "exactly-once" without defining the exact boundary.
- **Source**: `S-SS` (exactly-once and side effects), `S-KAFKA-DOC`, `S-DDIA`, `S-MP`.
- **Simulate and measure**: cause duplicates and cuts, count the business effects and check convergence. Measure the cost of deduplication. The criterion is a correct final state after replay, not the theoretical absence of a network duplicate.

### 4.8 Dead Letter Queue (DLQ)

- **Problem**: an invalid message or a failed consumer blocks the queue or spins in a loop.
- **How it works**: after a limited number of attempts, the message is moved to a failure queue. An alert is emitted. You inspect, fix, then replay.
- **Trade-offs**: a DLQ without monitoring is a silent trash can. Replay must be idempotent. The attempt threshold must distinguish a transient error from a definitive error.
- **When not to use it**: messages without consequence, or a system where every failure must stop immediately for investigation. Otherwise, a DLQ is almost always necessary.
- **Source**: `S-AMZ` (backlogs), `S-KAFKA-DOC`, `S-SRE` (alerting), `S-NATS`.
- **Simulate and measure**: send an invalid message, check that it ends up in the DLQ after the right number of attempts, measure the number of blocked messages and the replay time after a fix. An alert must fire.

### 4.9 Backpressure

- **Problem**: the producer goes faster than the consumer; memory or the queue grows without bound.
- **How it works**: bound the queues, slow the producer (pull, credit, `429`), abandon the least important work (load shedding), or increase consumption capacity. The goal is to stay in a stable regime.
- **Trade-offs**: slowing the producer degrades perceived latency; abandoning work loses work. A buffer that is too large hides the problem until failure.
- **When not to use it**: streams where no loss is acceptable and where capacity can always keep up. Even then, you need a limit and an alert.
- **Source**: `S-AMZ` ("Using load shedding to avoid overload", "Avoiding insurmountable queue backlogs"), `S-RI2`, `S-SRE` (cascading failures), `S-STRIPE-RL`.
- **Simulate and measure**: slow a consumer, measure the queue depth, memory, message age and rejection rate. Compare an unbounded queue and a bounded queue with rejection. The criterion is the absence of unbounded growth and controlled degradation.

---

## 6. Family 5 — Consistency

**Family question**: when several machines hold a copy of the truth, what can be guaranteed, and what must be abandoned?

```mermaid
flowchart TD
    P["Network partition or latency"] --> C{"What does the business prefer?"}
    C -->|"Answer fast"| A["Availability / latency"]
    C -->|"Never lie"| K["Consistency"]
    A --> E["Eventual consistency,<br/>reconciliation, idempotency"]
    K --> Q["Quorum, consensus,<br/>transactions, refusal"]
    E --> R["CRDT, sagas, replicas"]
    Q --> S["Consensus, locks, 2PC"]
```

### 5.1 CAP and PACELC

- **Problem**: in the event of a network partition, you cannot guarantee both consistency and availability; and even without a partition, latency has a cost.
- **How it works**: CAP says that in the presence of a partition (P), you must choose between consistency (C) and availability (A). PACELC adds: otherwise (E, *else*), you must choose between latency (L) and consistency (C). These models serve to **ask a question**, not to label a database.
- **Trade-offs**: a system can be consistent and available on some operations, and not on others. The choice can vary per request (strong read or fast read). An "AP" database can offer strong reads if you ask for them.
- **When not to use it**: do not recite CAP to justify a choice without describing the actual behavior in the event of a partition. Do not believe that a system escapes the trade-off.
- **Source**: `S-DDIA` (consistency and trade-offs), `S-UDS`, `S-MIT` (distributed course), `S-CAMBRIDGE`.
- **Simulate and measure**: with `Toxiproxy`, cut the link between two nodes and observe whether the system refuses, responds with an old value, or blocks. Measure availability and the rate of stale reads during the outage. The result must be written in a decision sheet.

### 5.2 Consensus

- **Problem**: several nodes must agree on a value (leader, configuration) despite failures and delayed messages.
- **How it works**: protocols such as Raft or Paxos organize elections and replications with a quorum. A leader proposes, a majority validates, the others follow. A single node cannot decide in place of the majority.
- **Trade-offs**: consensus costs latency and round trips. A majority must be available to make progress. Partitions can block the service. The code is hard to write yourself: use a proven system.
- **When not to use it**: a choice that does not need strong consistency, per-user data without global coordination, or a team that cannot operate a cluster.
- **Source**: `S-DBI` (Raft/Paxos), `S-UDS`, `S-ETCD`, `S-MIT`, `S-SRE` (chapter on critical state and consensus), `S-COCKROACH`.
- **Simulate and measure**: later, with `etcd` on three nodes, kill the leader and measure the election time and availability during the election. Cut a node and check that the majority continues. Do not install on the shared lab machine without a window.

### 5.3 Distributed locks

- **Problem**: two workers must not run the same critical task at the same time.
- **How it works**: a client acquires a lock with a time to live (lease), executes, then releases. Redis offers `SET` with expiration and conditional release; etcd offers leases and revisions. A **fencing token** (increasing number) lets the storage reject a write from a client that has lost its lock.
- **Trade-offs**: a lock can expire while the client works (GC pause, slow network): two clients believe they hold it. Release can fail. A distributed lock does not replace a transaction on the data side. The fencing token is often the forgotten part.
- **When not to use it**: if a database constraint or an atomic operation is enough. Do not use a lock to protect a long critical section or to replace idempotency.
- **Source**: `S-REDIS` (expiration and scripts), `S-ETCD` (leases and revisions), `S-DDIA` (locks and failures), `S-DBI`.
- **Simulate and measure**: run two workers that attempt the same lock, inject a pause or latency with `Toxiproxy`, and count simultaneous executions. Test the fencing token: a slow client must see its write rejected. The criterion is zero critical double execution.

### 5.4 Distributed transactions

- **Problem**: several databases or services must commit or abort together.
- **How it works**: two-phase commit (2PC) prepares then commits on all participants; it guarantees atomicity but blocks if the coordinator fails. Sagas replace atomicity with compensations. Modern distributed databases use consensus protocols to offer multi-shard transactions.
- **Trade-offs**: 2PC adds latency, locks and a blocking point. Sagas abandon isolation. Distributed transactions are expensive and are only justified if the business requires them.
- **When not to use it**: an operation contained in a single database, need for high throughput, or absence of compensation. Do not add a distributed transaction to "do it cleanly".
- **Source**: `S-DDIA` (transactions), `S-MP` (sagas), `S-SAHP` (data trade-offs), `S-COCKROACH` (distributed transactions), `S-SDI2`.
- **Simulate and measure**: later, compare a local transaction and a saga on the same scenario, measure the completion time, the blocking rate and the compensation rate. Inject a coordinator failure to see the behavior. The result guides the choice, not the reverse.

### 5.5 CRDT

- **Problem**: several replicas modify the same data offline or with high latency, and you must converge without a central coordinator.
- **How it works**: a CRDT (conflict-free replicated data type) defines operations that converge regardless of arrival order. Counters, sets, registers and texts have variants. Merge is commutative, associative and idempotent.
- **Trade-offs**: not all data types can be expressed as CRDTs. Metadata storage can grow. Convergence does not mean the result matches the business intent. Deletions and cleanup are delicate.
- **When not to use it**: need for a single and immediate truth, financial data, or absence of an offline scenario. Do not use a CRDT to avoid designing consistency.
- **Source**: `S-CAMBRIDGE` (CRDT), `S-MATRIX` (federated events), `S-SIGNAL` (distributed state), `S-DDIA` (eventual consistency).
- **Simulate and measure**: implement a simple counter or a last-write-wins register, cut replication, modify on both sides, reconnect, check convergence. Measure the metadata size and the merge time. The criterion is deterministic convergence, not apparent simplicity.

---

## 7. Family 6 — Resilience

**Family question**: when a dependency slows down or fails, how does the system remain usable and recover?

```mermaid
flowchart LR
    R["Request"] --> T["Timeout"]
    T --> CB{"Circuit open?"}
    CB -->|No| D["Dependency"]
    CB -->|Yes| F["Fallback or degradation"]
    D -->|Error| RT["Retry with backoff"]
    RT --> D
    D -->|Too slow| BL["Bulkhead / limit"]
    BL --> F
    F --> M["Metric + alert"]
```

### 6.1 Timeouts

- **Problem**: a slow dependency blocks threads or connections indefinitely, and the failure spreads.
- **How it works**: each call has a maximum duration. Beyond that, you abandon and treat it as an error. The timeout must be shorter than the latency budget of the user request.
- **Trade-offs**: too short, you abandon calls that would have succeeded; too long, you keep resources busy and spread the slowness. A timeout without retry or fallback turns slowness into an error.
- **When not to use it**: operations whose abandonment leaves an unknown state without compensation. Even then, you need a bound and a reconciliation.
- **Source**: `S-RI2` (timeouts), `S-AMZ` ("Timeouts, retries, and backoff with jitter"), `S-SRE` (cascading failures), `S-BM2`.
- **Simulate and measure**: with `Toxiproxy`, add a latency greater than the timeout and measure the error rate, the end-to-end latency and the resources still busy. Check that no request exceeds the budget. Test several values.

### 6.2 Retries with backoff

- **Problem**: a transient error (network, overload) may succeed if you retry.
- **How it works**: retry a limited number of times, with an increasing delay (exponential backoff) and a random variation (jitter) to prevent all clients from retrying together. Only retry transient errors, and only if the operation is idempotent.
- **Trade-offs**: retries amplify the load on an already sick dependency. Without jitter, they create bursts. Without idempotency, they duplicate effects. A retry in each layer multiplies attempts.
- **When not to use it**: definitive errors (validation, authentication), non-idempotent operations, or an already saturated dependency. In the latter case, a circuit breaker is more useful.
- **Source**: `S-AMZ` ("Timeouts, retries, and backoff with jitter"), `S-RI2`, `S-STRIPE-IDEM`, `S-SRE`.
- **Simulate and measure**: with `Toxiproxy`, cause random errors and measure the success rate, the total number of attempts and the load sent to the dependency. Compare without jitter and with jitter. The criterion is improved success without runaway.

### 6.3 Circuit breaker

- **Problem**: when a dependency fails systematically, continuing to call it wastes resources and worsens the failure.
- **How it works**: a failure counter moves the circuit from closed to open. When it is open, calls fail fast or use a fallback. After a delay, a few test calls (half-open) decide whether to close or reopen.
- **Trade-offs**: the threshold and the window are hard to tune. A circuit that is too sensitive cuts a service that is recovering. A fallback can mask a failure or serve false data. The state is local to an instance.
- **When not to use it**: a critical dependency without a fallback where it is better to wait, or definitive errors. Do not add a circuit breaker without observability.
- **Source**: `S-RI2` (circuit breaker), `S-AMZ` (resilient approach), `S-BM2` (resiliency), `S-SRE`.
- **Simulate and measure**: with `WireMock`, make a dependency fail, check the opening of the circuit, measure the latency and the resources saved, then restore and measure the closing time. The criterion is to avoid runaway without blocking recovery.

### 6.4 Bulkhead

- **Problem**: a slow dependency consumes the whole thread or connection pool, and the other features also fail.
- **How it works**: isolate resources by call type or by client: separate pools, concurrency limits, dedicated queues. A failure stays confined to a compartment.
- **Trade-offs**: less pooling, so sometimes unused resources. Sizing is delicate. Too many compartments complicate operations.
- **When not to use it**: very little traffic, or resources already isolated per service. Do not isolate to the point of no longer being able to absorb a legitimate peak.
- **Source**: `S-RI2` (bulkhead), `S-BM2`, `S-SRE` (isolation and cascading failures), `S-AMZ`.
- **Simulate and measure**: under load, saturate a dependency and check that the other endpoints remain available. Measure the latency and the error rate per compartment. The criterion is containment: the failure must not become global.

### 6.5 Rate limiting and load shedding

- **Problem**: a client, a bot or a spike exceeds the capacity and degrades the service for everyone.
- **How it works**: rate limiting bounds the throughput per user, per key or per endpoint (token bucket, window). Load shedding refuses or abandons the least important requests when capacity is reached, to protect the rest.
- **Trade-offs**: limits that are too low reject legitimate users; too high, they protect nothing. The distributed counter adds latency and shared state. Shedding must choose what to sacrifice, which is a product choice.
- **When not to use it**: a system without risk of overload, or internal traffic already regulated. Do not use rate limiting as a substitute for correct sizing.
- **Source**: `S-STRIPE-RL` (token bucket and limits), `S-AMZ` (load shedding), `S-SDI1` (rate limiter), `S-RI2`, `S-SRE`.
- **Simulate and measure**: with `k6`, send traffic beyond the limit and measure the `429` rate, the latency of accepted requests and the database load. Check that an abusive client does not degrade the others. The criterion is the protection of the service, not the number of rejections.

### 6.6 Degradation

- **Problem**: a secondary feature failing must not make the whole product unusable.
- **How it works**: define service levels: critical features always available, secondary features that can be disabled, fallback responses (cache, default value, partial content). A switch allows deliberate degradation.
- **Trade-offs**: the product is no longer complete; you have to decide what to sacrifice and tell the users. Fallback paths must be tested, otherwise they are wrong.
- **When not to use it**: a single critical feature without a substitute, or a system where a partial response is dangerous (payment, health).
- **Source**: `S-RI2`, `S-SRE`, `S-BSRS` (designing for recovery), `S-BM2`.
- **Simulate and measure**: disable a dependency and measure the success rate of the critical journeys, the latency and the perceived quality. Check that the fallback is actually exercised. The criterion is that the main journey remains usable.

### 6.7 Failover

- **Problem**: an instance, a zone or a database fails; the service must continue.
- **How it works**: a backup copy takes over. Failover can be automatic (failure detection, election) or manual. You need a network path, replicated data and a tested procedure.
- **Trade-offs**: failover takes time and can lose data if replication is asynchronous. Split-brain is possible without a quorum. The cost of an idle copy is high.
- **When not to use it**: a service whose short unavailability is acceptable, or absence of a test procedure. An untested failover is false assurance.
- **Source**: `S-SRE`, `S-BSRS`, `S-DDIA` (replication and failover), `S-BM2`, `S-K8S`.
- **Simulate and measure**: kill the active instance or cut a zone, measure the detection time, the failover time, the data loss and the time to return to normal. Redo the exercise regularly. The criterion is a measured recovery objective, not an intention.

### 6.8 Multi-region

- **Problem**: users are spread around the world, and an entire region can fail.
- **How it works**: deploy in several regions, route users to the closest one, replicate data. Writes can be centralized, regional, or replicated with a consistency trade-off.
- **Trade-offs**: replication latency, consistency, cost and complexity explode. Write conflicts must be managed. Compliance can impose data localization.
- **When not to use it**: users in a single region, limited budget, or need for strong global consistency without measurement. Do not start multi-region.
- **Source**: `S-DDIA` (multi-region replication), `S-SRE`, `S-BSRS`, `S-SDI2` (Maps), `S-COCKROACH`.
- **Simulate and measure**: on the lab machine, simulate two "regions" with `Toxiproxy` and artificial latency. Measure write latency, replication lag and behavior in the event of a cut. Real multi-region is justified by user latency measurements, not by fashion.

### 6.9 Chaos engineering

- **Problem**: you do not know how the system behaves when a dependency fails, because you never test the failure.
- **How it works**: formulate a steady-state hypothesis, inject a controlled failure (latency, cut, stop), observe, compare with the hypothesis, then restore. The blast radius must be limited and known.
- **Trade-offs**: a poorly framed experiment can cause a real incident. You need observability, guardrails and a stop procedure. Chaos only makes sense if the system is reversible.
- **When not to use it**: no observability, no backup, no window, or a shared lab machine without isolation. On this lab machine, start with `Toxiproxy` on a test service, never on production.
- **Source**: `S-CE`, `S-CHAOS-PRINCIPLES`, `S-CHAOS-MESH`, `S-LITMUS`, `S-TOXIPROXY`, `S-SRE` (reliability tests).
- **Simulate and measure**: start with a single test dependency, a single instance, a blast radius of one request. Measure the error rate, the latency and the recovery. Stop as soon as the impact exceeds the scope. Document the hypothesis and the result.

---

## 8. Family 7 — API

**Family question**: how do you expose the system to clients without coupling their evolution to ours?

```mermaid
flowchart LR
    C1["Web"] --> BFF["Web BFF"]
    C2["Mobile"] --> BFF
    BFF --> G["API gateway"]
    G --> S1["REST service"]
    G --> S2["gRPC service"]
    G --> S3["GraphQL"]
    S1 --> DB[("Database")]
    S2 --> DB
    S3 --> DB
    S1 -.-> WH["Webhooks"]
    S1 -.-> WS["WebSocket / SSE"]
```

### 7.1 REST

- **Problem**: expose resources in a simple, cacheable way that varied clients can understand.
- **How it works**: resources identified by URLs, manipulated by HTTP methods (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`). Status codes carry the result; errors follow a common format. Pagination, filtering and sorting are explicit.
- **Trade-offs**: the specific needs of a screen may require several calls (over-fetch or under-fetch). Versioning and evolution must be managed. Multi-resource transactions are not natural.
- **When not to use it**: need for bidirectional streaming, compact binary messages, or an aggregation very specific to a client (a BFF can answer).
- **Source**: `S-AIP`, `S-ZALANDO-API`, `S-RFC9457`, `S-SDI1`, `S-BM2`.
- **Simulate and measure**: measure the number of round trips per screen, the response size, the p95 latency and the error rate. A "fast" endpoint that requires five calls is not fast for the user.

### 7.2 GraphQL

- **Problem**: clients have different data needs and suffer the over-fetch or under-fetch of REST.
- **How it works**: the client sends a query describing exactly the desired fields. A server resolves each field, sometimes by calling several services. A typed schema describes the contract.
- **Trade-offs**: flexibility makes HTTP caching harder, encourages costly queries and an N+1 problem on the resolvers. You must limit depth and complexity. Federation adds governance.
- **When not to use it**: simple API, homogeneous needs, critical HTTP cache, or a team that cannot operate a GraphQL server and its security.
- **Source**: **not covered by a dedicated entry in `SOURCES.md`**. Closest sources: `S-AIP`, `S-ZALANDO-API`, `S-BM2` (communication), `S-HPBN` (HTTP). Treat as **unverified** until a dedicated source is added.
- **Simulate and measure**: measure the response size and the number of database calls per GraphQL query, then compare with equivalent REST endpoints. Add a complexity limit and measure the effect. The criterion is the server cost per client request, not frontend satisfaction alone.

### 7.3 gRPC

- **Problem**: internal services need fast, typed and binary calls, with streaming.
- **How it works**: the contract is defined in a protocol file; the client and server code is generated. The transport is HTTP/2, with binary messages and several streaming modes.
- **Trade-offs**: less convenient in a browser without a gateway, different tooling ecosystem, schema compatibility to manage. The binary is less readable when debugging. Errors and deadlines must be standardized.
- **When not to use it**: a public API intended for varied clients, a small team without tooling, or need for simplicity of debugging. REST may be enough.
- **Source**: `S-GRPC`, `S-BM2`, `S-DDIA` (RPC), `S-HPBN` (HTTP/2).
- **Simulate and measure**: compare the same call in REST/JSON and in gRPC on latency, message size and CPU. Measure the behavior under streaming. The gain must be real for the use case, not theoretical.

### 7.4 WebSocket

- **Problem**: the server must push messages to the client in real time, without the client polling in a loop.
- **How it works**: after an HTTP handshake, the connection becomes bidirectional and stays open. The server and the client exchange frames. The connection state is carried by the server, so routing and presence become distributed problems.
- **Trade-offs**: each connection consumes memory and a file descriptor; scaling requires routing between instances. Proxies and timeouts can cut connections. Reconnection and message resumption must be designed.
- **When not to use it**: infrequent updates (SSE or polling is enough), need for HTTP caching, or a network constraint that blocks long connections.
- **Source**: `S-RFC6455`, `S-HPBN` (WebSocket chapter), `S-DISCORD-T`, `S-SLACK`, `S-SDI1` (chat).
- **Simulate and measure**: with `k6` or `Artillery`, open a large number of test connections, measure memory per connection, broadcast latency, reconnection time and the rate of lost messages. Do not exceed the limits of the shared lab machine.

### 7.5 Server-Sent Events (SSE)

- **Problem**: the server must push a unidirectional stream of events (notifications, progress, model tokens) without the complexity of a WebSocket.
- **How it works**: an HTTP response stays open and sends text events. The browser receives them and can reconnect automatically with a resumption identifier.
- **Trade-offs**: unidirectional only, text, and one connection per client. Proxies must be configured not to buffer. The number of connections remains a cost.
- **When not to use it**: need for frequent client → server messages (WebSocket), or binary streams.
- **Source**: `S-HPBN` (SSE chapter), `S-RFC6455` (comparison), `S-VLLM`.
- **Simulate and measure**: measure the time to the first event, the event throughput, memory per connection and the behavior on reconnection. Check that a proxy does not hold back events.

### 7.6 Webhooks

- **Problem**: an external system must be notified of an event without polling the API in a loop.
- **How it works**: the system sends an HTTP request to a URL provided by the subscriber. The request is signed to prove its origin. The subscriber responds quickly and processes asynchronously. Failures are retried.
- **Trade-offs**: the subscriber may be unavailable, slow, or receive twice. Security relies on the signature and verification. Webhooks are hard to debug and observe.
- **When not to use it**: need for guaranteed delivery without idempotency on the subscriber side, or an internal system where a direct call is enough.
- **Source**: `S-STRIPE-IDEM` (replay and keys), `S-AMZ` (retries), `S-ZALANDO-API` (events), `S-BM2`.
- **Simulate and measure**: with `WireMock`, simulate a slow or failing subscriber, measure the number of attempts, duplicates, delivery time and load. Check the signature and idempotency. The criterion is zero loss and zero double effect.

### 7.7 Pagination

- **Problem**: returning an entire collection exhausts memory and bandwidth.
- **How it works**: two families: by offset (`LIMIT`/`OFFSET`) or by cursor (key of the last item). The cursor is more stable when data changes and faster on large volumes. The response contains a means to get the next page.
- **Trade-offs**: offset is simple but slows down and can skip or repeat items. The cursor is more complex, does not allow jumping to an arbitrary page, and requires a stable sort key.
- **When not to use it**: very small collections, or need for direct access to a numbered page. Even then, bound the size.
- **Source**: `S-AIP` (pagination), `S-ZALANDO-API`, `S-POSTGRES`, `S-SDI1`.
- **Simulate and measure**: on a large dataset, compare `OFFSET` and cursor on latency and stability during inserts. Measure the time of the distant page. The criterion is the latency of the last page and the absence of duplicates.

### 7.8 Versioning

- **Problem**: the API must evolve without breaking existing clients.
- **How it works**: several strategies: version in the URL, in a header, or compatible evolution without a version (adding fields, progressive deprecation). The right strategy is the one clients can follow.
- **Trade-offs**: several versions to maintain and test. A version in the URL is visible but duplicates routes. Compatible evolution is cleaner but requires discipline.
- **When not to use it**: disposable internal API, or a single client updated at the same time. Do not version for the pleasure of it.
- **Source**: `S-AIP` (evolution), `S-ZALANDO-API` (compatibility), `S-BM2` (contracts), `S-FOWLER-MICRO`.
- **Simulate and measure**: run an old client version against the new API and measure the errors. Measure the maintenance cost of two versions. The criterion is zero unannounced break.

### 7.9 API gateway

- **Problem**: clients call many services; an entry point is needed for authentication, rate limiting, routing and observability.
- **How it works**: a gateway receives requests, checks tokens, applies quotas, routes to the right service, and collects metrics. It can also aggregate or transform.
- **Trade-offs**: a point of failure and a potential bottleneck; business logic that accumulates there makes it hard to maintain. Latency is added. Routing rules become a language of their own.
- **When not to use it**: few services, no need for centralized authentication, or a team that cannot operate it. A reverse proxy is often enough.
- **Source**: `S-KONG`, `S-APISIX`, `S-ENVOY`, `S-TRAEFIK`, `S-BM2`, `S-FOWLER-MICRO`.
- **Simulate and measure**: put a gateway in front of two services, measure the added latency, the throughput, the behavior when a service fails and the readability of the metrics. The criterion is a real operational gain.

### 7.10 BFF (Backend for Frontend)

- **Problem**: each client (web, mobile, watch) has different needs, and a single generic API ends up poorly satisfying everyone.
- **How it works**: a backend dedicated to a type of client aggregates, adapts and caches the responses of the services. The client talks to its BFF, not directly to ten services.
- **Trade-offs**: one BFF per client, so more code to maintain. It can become a hidden monolith. Logic duplication between BFFs must be limited.
- **When not to use it**: a single client, simple API, or a team too small to maintain several backends.
- **Source**: `S-BM2`, `S-FOWLER-MICRO`, `S-SAHP`, `S-SDI1`.
- **Simulate and measure**: measure the number of calls and the latency per screen with and without a BFF, as well as the load on the services. The criterion is the reduction of client round trips without duplicating business logic.

---

## 9. Family 8 — Architecture

**Family question**: how do you split code and teams without creating more problems than the monolith?

```mermaid
flowchart TD
    M["Simple monolith"] --> MM["Modular monolith"]
    MM --> H["Hexagonal / ports and adapters"]
    MM --> D["DDD / bounded contexts"]
    D --> MS["Microservices"]
    MS --> SM["Service mesh"]
    M --> SL["Serverless"]
    MM --> ED["Event-driven"]
    MS --> ED
```

**Rule**: you do not move from one style to another because it is fashionable. You do it when a measured problem (deployment coupling, team boundary, need for independent scaling, failure that spreads) justifies it.

### 8.1 Modular monolith

- **Problem**: a layered monolith mixes domains, and splitting it into microservices would be premature.
- **How it works**: a single deployable application, but with explicit internal modules with boundaries and contracts. A module does not talk to another's tables; it goes through an interface. Modules can be extracted later.
- **Trade-offs**: boundaries are logical, so easy to bypass. A single deployment slows down as the team grows. Coupling can return without discipline.
- **When not to use it**: several teams that must deploy independently, or need for very different scaling per domain. Even then, starting modular helps split things.
- **Source**: `S-FSA`, `S-SAHP`, `S-M2M` (strangler fig), `S-LDDD`, `S-NEST`.
- **Simulate and measure**: measure the build time, the deployment time, the number of modules modified per change, and the blast radius of a failure. A well-measured modular monolith is often faster than a poorly split microservice.

### 8.2 Hexagonal architecture (ports and adapters)

- **Problem**: the business domain depends on the framework, the database and the transport, so it is hard to test and evolve.
- **How it works**: the domain exposes ports (interfaces); adapters implement these ports for HTTP, database, queue, etc. Dependencies point toward the domain, not the reverse.
- **Trade-offs**: more files and indirections. A poor understanding produces empty layers. Mapping between domain and database costs code.
- **When not to use it**: disposable script, trivial CRUD, or a team that does not apply the discipline. Do not turn hexagonal into ceremony.
- **Source**: `S-CA`, `S-LDDD`, `S-BITLOOPS`, `S-NEST`.
- **Simulate and measure**: measure the time to write domain tests without a database, the time to change an adapter, and the number of domain dependencies toward the outside. The criterion is testability and isolation, not the number of folders.

### 8.3 DDD (Domain-Driven Design)

- **Problem**: the software no longer matches the business; the models are confused and the boundaries arbitrary.
- **How it works**: ubiquitous language, subdomains, bounded contexts, aggregates, domain events. The split follows the business and the teams, not the tables.
- **Trade-offs**: requires time with business experts, modeling and discipline. Poorly chosen aggregates create locks. DDD is not necessary for everything.
- **When not to use it**: simple domain, CRUD, absence of an available business expert, or a team that just wants to ship fast. `S-LDDD` insists on "when not to".
- **Source**: `S-LDDD`, `S-DDD`, `S-FOWLER-BC`, `S-SAHP`, `S-M2M`.
- **Simulate and measure**: measure the size of the aggregates, the frequency of write conflicts, the duration of transactions and the number of contexts. An aggregate that is too large is measured by locks and timeouts.

### 8.4 Microservices

- **Problem**: teams and domains need to deploy, scale and fail independently.
- **How it works**: autonomous services, deployed separately, communicating by API or events. Each service owns its data. The infrastructure must follow: discovery, gateway, observability, CI/CD, environments.
- **Trade-offs**: network latency, eventual consistency, distributed debugging, duplication, operating cost. A bad split creates a "distributed monolith". The migration takes years.
- **When not to use it**: small team, poorly understood domain, absence of observability and CI/CD, or a modular monolith that is enough. Do not start with microservices.
- **Source**: `S-BM2`, `S-M2M`, `S-MP`, `S-SAHP`, `S-FOWLER-MICRO`, `S-UBER` (DOMA).
- **Simulate and measure**: measure the number of network calls per journey, the end-to-end p95 latency, the partial failure rate and the blast radius of a failure. Compare with a modular monolith on the same journey. The criterion is the gain in autonomy, not the number of services.

### 8.5 Service mesh

- **Problem**: with many services, you need to manage mTLS, retries, timeouts, routing and telemetry without rewriting each service.
- **How it works**: a sidecar proxy (or a sidecar-less mode) sits in the communications. The control plane distributes the configuration; the data plane applies the rules.
- **Trade-offs**: operational complexity, latency and resources per proxy, learning curve. A misconfigured mesh can break traffic. It is not a solution to a bad split.
- **When not to use it**: few services, no need for mTLS everywhere, or a team without Kubernetes capacity. `Envoy` alone may be enough.
- **Source**: `S-ENVOY`, `S-K8S`, `S-CNCF`, `S-BM2`, `S-SRE`.
- **Simulate and measure**: later, on `k3s`, measure the latency added by the proxy, the memory consumption, the behavior during a certificate rotation and the propagation time of a rule. The criterion is a security and observability gain that justifies the cost.

### 8.6 Serverless

- **Problem**: the load is irregular or mostly at rest, and you do not want to pay for idle servers or manage infrastructure.
- **How it works**: the provider runs a function on demand, scales it and bills by usage. State is externalized (object storage, database, queue). Duration and memory limits are imposed.
- **Trade-offs**: cold start, execution limits, vendor lock-in, harder debugging, unpredictable cost at very high continuous load. Database connections must be managed carefully.
- **When not to use it**: high continuous load, long processing, need for low-level control, or strong network constraints. On the lab machine, `LocalStack` and `Knative` serve to **emulate**, not to produce.
- **Source**: `S-KNATIVE`, `S-OPENFAAS`, `S-LOCALSTACK`, `S-SDI1` (object storage), `S-BM2`.
- **Simulate and measure**: with `LocalStack` (emulated Lambda/SQS/S3) or `Knative`, measure the cold start time, the p95 latency at low load and the cost per request. Compare with an always-on service. The criterion is the balance point between idleness and load.

### 8.7 Event-driven

- **Problem**: services must react to changes without direct coupling and without waiting for a synchronous response.
- **How it works**: producers publish events; consumers subscribe. Events can be facts (`OrderPlaced`) or commands. The schema and the semantics of the events become the contract.
- **Trade-offs**: consistency is eventual, duplicates and ordering must be managed, debugging spans several services, and the schema evolves. Observability is essential.
- **When not to use it**: need for a simple synchronous response, absence of idempotency, or events with no real consumer. A direct call is sometimes simpler.
- **Source**: `S-BM2`, `S-MP`, `S-KAFKA-DOC`, `S-DAPR`, `S-TEMPORAL`, `S-NATS`.
- **Simulate and measure**: measure the end-to-end lag between the action and the reaction, the duplicate rate, the failure rate and the queue depth. The criterion is an acceptable business lag and a correct final state.

---

## 10. Family 9 — Real time

**Family question**: how do you send an event or media to thousands of clients with low latency, without losing order or saturating the server?

```mermaid
flowchart TD
    A["Client"] -->|"signaling"| S["Signaling server"]
    S -->|"WebRTC"| SFU["SFU / MCU"]
    A -->|"WebSocket"| W["Real-time gateway"]
    W --> P["Presence / pub-sub"]
    A -->|"HLS / DASH"| CDN["CDN and segments"]
    SFU --> A2["Other clients"]
    CDN --> A2
```

### 9.1 WebSocket at large scale

- **Problem**: tens of thousands of persistent connections must be distributed, routed and monitored.
- **How it works**: connections are distributed across several gateways. A registry (Redis, NATS, etcd) maps a user to the instance that holds their connection. A message destined for a user is routed to the right instance, or broadcast via a pub/sub channel. Connections are monitored by heartbeat.
- **Trade-offs**: memory per connection, file descriptors, mass reconnection, routing and presence become distributed problems. Deployments must drain connections. A restart can cause a reconnection storm.
- **When not to use it**: infrequent updates, or need for media broadcasting (WebRTC is more suitable). Do not open WebSockets for simple polling.
- **Source**: `S-RFC6455`, `S-HPBN`, `S-DISCORD-T`, `S-SLACK`, `S-SDI1` (chat), `S-NATS`, `S-REDIS`.
- **Simulate and measure**: with `k6` or `Artillery`, open connections in steps, measure memory per connection, broadcast latency, reconnection rate and registry load. Test an instance restart and measure the storm. Do not exceed the limits of the shared lab machine.

### 9.2 Presence

- **Problem**: know who is online, in which room, and from which device, without asking everyone.
- **How it works**: each connection updates a presence key with a lease (TTL). A heartbeat renews the lease. Changes are broadcast to subscribers. The state can be rebuilt from active connections.
- **Trade-offs**: false positives (undetected dead connection) and false negatives (temporarily disconnected user) are inevitable. The volume of updates can be huge. Multi-device presence complicates the model.
- **When not to use it**: no need for real-time social presence, or presence computed on demand on small volumes.
- **Source**: `S-REDIS` (TTL), `S-ETCD` (leases), `S-DISCORD-T`, `S-MATRIX`, `S-SIGNAL`, `S-SDI1`.
- **Simulate and measure**: simulate connections and disconnections, measure the detection delay, the false presence rate and the cost of heartbeats. The criterion is a detection delay acceptable to the product.

### 9.3 Real-time geolocation

- **Problem**: thousands of positions change every second, and you must find nearby vehicles, update maps and compute ETAs.
- **How it works**: positions arrive by stream, are indexed by cell (H3, S2, geohash) or by spatial index, and stored in a fast store. Proximity queries read the neighboring cells. A matching service combines proximity, availability and business rules.
- **Trade-offs**: freshness and volume are huge; you have to decide what to keep in memory and what to persist. Urban hotspots create hot cells. Cell boundaries require several reads. GPS accuracy is imperfect.
- **When not to use it**: positions updated rarely, or need for simple distance searches on a small dataset (PostGIS is enough).
- **Source**: `S-H3`, `S-H3-REPO`, `S-S2`, `S-POSTGIS`, `S-UBER` (dispatch and H3), `S-GRAB`, `S-SDI2` (proximity, Maps).
- **Simulate and measure**: generate a stream of positions, measure the ingestion throughput, the index update latency, the proximity query time and the imbalance between cells. Test several cell sizes and measure the results missed at the boundaries.

### 9.4 WebRTC: SFU and MCU

- **Problem**: several participants must exchange audio and video live with low latency.
- **How it works**: in peer-to-peer, each participant sends to all the others, which does not scale. An **SFU** (Selective Forwarding Unit) receives the streams and selectively forwards them to the participants, without mixing. An **MCU** mixes the streams and sends a single composite stream, at the price of CPU. Signaling, NAT traversal (ICE/STUN/TURN) and encryption complete the stack.
- **Trade-offs**: the SFU consumes bandwidth and must choose which layers to send; the MCU consumes CPU and degrades flexibility. TURN costs bandwidth. Quality depends on the network and adaptation.
- **When not to use it**: two participants on a good network (peer-to-peer is enough), one-way broadcast (HLS/DASH or WebRTC broadcast), or need for simple recording without interaction.
- **Source**: `S-WEBRTC`, `S-RFC8825`, `S-RFC8826`, `S-HPBN` (WebRTC), `S-LIVEKIT`, `S-JITSI`, `S-PION`, `S-MEDIASOUP`.
- **Simulate and measure**: later, with `LiveKit`, `Jitsi` or `mediasoup` locally, measure the connection time, the end-to-end latency, the packet loss and the quality under `Toxiproxy`. Measure the CPU and bandwidth per participant. The criterion is an acceptable experience under loss and latency.

### 9.5 Adaptive streaming HLS/DASH

- **Problem**: users' networks vary; a fixed bitrate causes stalls or wastes bandwidth.
- **How it works**: the video is split into segments of a few seconds, encoded at several qualities. A playlist describes the variants. The player measures its bitrate and chooses the next variant. HLS and DASH are the two main families of standards.
- **Trade-offs**: latency is higher than with WebRTC; splitting and encoding cost CPU and storage. Quality changes can be visible. Distribution goes through a CDN.
- **When not to use it**: interactive video conferencing (WebRTC), very low latency, or a single small video.
- **Source**: `S-RFC8216` (HLS), `S-DASHIF` (DASH), `S-NETFLIX-OC` (distribution), `S-NETFLIX`, `S-HPBN`, `S-SPOTIFY` (audio streaming).
- **Simulate and measure**: with `ffmpeg`, produce segments and variants from a small video, serve with a local cache, then measure the startup time, the number of quality changes and the bandwidth. `ffmpeg` is a test tool, not a production load.

---

## 11. Family 10 — ML

**Family question**: how do you serve a machine learning model with acceptable latency, controlled cost and useful answers?

```mermaid
flowchart LR
    U["User"] --> G["Model gateway"]
    G --> C{"Semantic cache<br/>or close response?"}
    C -->|Yes| R["Fast response"]
    C -->|No| Q["GPU queue"]
    Q --> M["Model"]
    M --> S["Token streaming"]
    S --> U
    M --> K[("KV cache")]
    RAG["RAG"] --> G
    DB[("Documents")] --> RAG
```

### 10.1 Inference

- **Problem**: running a model is expensive in compute and memory, and latency depends on the model size and the response length.
- **How it works**: the model processes a prompt and generates tokens one by one. Serving batches requests, manages the attention cache memory (KV cache), and chooses parallelism strategies. Time to first token and token throughput are the two key metrics.
- **Trade-offs**: more batching increases throughput but can increase latency. GPU memory limits the batch size and the context length. A larger model is more capable but slower and more expensive.
- **When not to use it**: a deterministic task that does not need a model, or an answer that can already be computed. Do not put an LLM where a rule is enough.
- **Source**: `S-VLLM`, `S-VLLM-REPO`, `S-PAGED`, `S-ANYSCALE`, `S-MLS`, `S-RAY`.
- **Simulate and measure**: use a test inference server or a mock with controlled latency, measure the time to first token, tokens per second, p95 latency and memory. Do not launch a heavy model on the shared lab machine without agreement.

### 10.2 Token streaming

- **Problem**: waiting for the end of a long response makes the system feel blocked.
- **How it works**: the server sends tokens as they are produced, often via SSE or WebSocket. The client displays them progressively. Generation can be cancelled by the client.
- **Trade-offs**: you have to manage reconnection, cancellation, errors during the stream and proxy buffering. The perceived throughput depends on the first token. An interrupted stream can leave a partial response.
- **When not to use it**: short response or batch processing where the user does not wait live.
- **Source**: `S-VLLM`, `S-HPBN` (SSE), `S-HF`.
- **Simulate and measure**: measure the time to first token, the interval between tokens, the total time and the cancellation rate. Check that a proxy does not hold back the stream. The criterion is the perception of responsiveness, not just the overall throughput.

### 10.3 GPU queues

- **Problem**: requests arrive faster than the GPU capacity, and you must arbitrate between priority, latency and throughput.
- **How it works**: a queue (per model, per priority, per tenant) feeds the GPU workers. Batching groups compatible requests. Per-tenant limits prevent one client from starving the others. Requests can expire or be cancelled.
- **Trade-offs**: waiting in the queue adds to latency. A batch that is too large delays small requests. Priority can starve the low ones. GPU capacity is expensive and not very elastic.
- **When not to use it**: very low load without contention, or offline processing where latency matters little. Even then, a limit prevents runaway.
- **Source**: `S-VLLM`, `S-ANYSCALE`, `S-PAGED`, `S-RAY`, `S-AMZ` (backlogs and fairness).
- **Simulate and measure**: simulate workers with limited capacity, measure the wait time, the throughput, the expiration rate and fairness between tenants. Test several batch sizes and priority policies. The criterion is the p95 latency per class of service.

### 10.4 RAG (retrieval-augmented generation)

- **Problem**: the model does not know private or recent documents, and it hallucinates when asked facts it does not have.
- **How it works**: split the documents into chunks, compute vectors, index them. At question time, find the closest chunks, add them to the prompt, then the model generates a grounded answer. A reranker can improve the selection.
- **Trade-offs**: quality depends on the chunking, the index and the search. The context costs tokens and latency. Documents change, so you must reindex. Vector search alone does not replace lexical search.
- **When not to use it**: an answer contained in the prompt, a creative task without a need for facts, or absence of reliable documents. Do not add RAG to mask a bad model.
- **Source**: `S-MLS`, `S-HF`, `S-VLLM`, `S-ELASTIC` (vector search), `S-OS`.
- **Simulate and measure**: index a small corpus, measure the search time, the number of relevant documents retrieved, the context size and the end-to-end latency. Compare with and without a reranker. The criterion is answer quality measured on a question set, not speed alone.

### 10.5 Semantic cache

- **Problem**: different but close questions trigger the same costly computation.
- **How it works**: compute the embedding of the question, find a close question already answered, and return the answer if the similarity exceeds a threshold. Otherwise call the model and store the pair.
- **Trade-offs**: a threshold that is too low returns a false answer; too high, the cache almost never hits. Answers depend on context and freshness. Invalidation is difficult. Vector similarity is not a guarantee of equivalence.
- **When not to use it**: personalized answers, fresh data, or questions where an approximate answer is dangerous. Do not enable it without measuring the error rate.
- **Source**: **not covered by a dedicated entry in `SOURCES.md`**. Closest sources: `S-VLLM`, `S-HF`, `S-MLS`. Treat as **unverified** for the details of the semantic cache.
- **Simulate and measure**: build a small set of questions and reference answers, measure the hit rate, the false-answer rate and the latency gain. The criterion is zero false answers on the critical cases; otherwise, disable it.

---

## 12. Family 11 — Security

**Family question**: who is calling, do they have the right, and what do they see of other people's data?

```mermaid
flowchart LR
    U["User"] --> IdP["Identity provider"]
    IdP -->|"token"| A["API"]
    A --> Z["Authorization"]
    Z --> T{"Tenant?"}
    T --> D1["Tenant A data"]
    T --> D2["Tenant B data"]
    A --> K["Secrets vault"]
    A --> L["Audit logs"]
```

### 11.1 Authentication and authorization

- **Problem**: you must prove the caller's identity, then decide what they can do.
- **How it works**: authentication verifies a proof (password, key, token, certificate, factor). Authorization checks permissions, often carried by roles or attributes. The check must be done server-side, on each resource, not only in the interface.
- **Trade-offs**: roles multiply and end up no longer representing the business. Tokens must be short-lived, revocable and verified. Fine-grained control adds latency and complexity.
- **When not to use it**: never "do not authenticate" an exposed system. Do not build your own cryptographic protocol; use proven standards.
- **Source**: `S-SE3`, `S-OWASP-ASVS`, `S-OWASP-CS`, `S-TM`, `S-BSRS`, `S-RFC8826`.
- **Simulate and measure**: with automated tests, check that a user cannot read or modify another user's data, including by changing an identifier. Measure authentication latency and the failure rate. The criterion is zero unauthorized access, not just a working login.

### 11.2 OAuth and OpenID Connect

- **Problem**: delegate authentication to an identity provider without sharing the password, and obtain a token accepted by the services.
- **How it works**: OAuth delegates an authorization; OpenID Connect adds an identity layer. The client obtains an access token, sometimes an identity token and a refresh token. Scopes limit the rights. Validation checks the signature, the issuer, the audience and the expiration.
- **Trade-offs**: configuration is delicate (redirects, PKCE, scopes, rotation). A stolen token grants access until expiration. Validation errors open vulnerabilities. The user experience depends on the provider.
- **When not to use it**: a fully internal system with simple authentication, or constraints that forbid an external provider. Do not implement OAuth "by hand" without necessity.
- **Source**: `S-OWASP-CS` (OAuth/JWT sheets), `S-SE3`, `S-OWASP-ASVS`, `S-BSRS`. **The OAuth/OIDC RFCs are not listed in `SOURCES.md`**: verify before citing a number or a title.
- **Simulate and measure**: with `WireMock`, simulate an identity provider and test the cases: expired token, wrong audience, wrong signature, insufficient scope, invalid redirect. Measure the validation latency. The criterion is the correct refusal of each case.

### 11.3 Secrets management

- **Problem**: keys, passwords and certificates linger in code, variables or logs.
- **How it works**: store secrets in a vault, inject them at runtime, rotate them, and limit access by identity. Never write them in the repository or in the logs. Short-lived secrets are preferable.
- **Trade-offs**: a vault is a critical component to secure and back up. Rotation can break poorly configured services. Injection adds a deployment step.
- **When not to use it**: never a secret in plain text. For a small project, well-protected environment variables may be enough at first, but not in the repository.
- **Source**: `S-BSRS`, `S-SE3`, `S-OWASP-ASVS`, `S-OWASP-CS`, `S-12FACTOR` (configuration).
- **Simulate and measure**: audit the repository and the logs for secrets, test the rotation of a key without downtime, and check that a revoked secret is correctly refused. The criterion is zero secrets in the repository and a tested rotation.

### 11.4 Multi-tenant

- **Problem**: several clients share the same infrastructure, and you must guarantee data isolation and load fairness.
- **How it works**: three classic models: separate database per tenant, separate schema, or shared rows with a tenant identifier. Isolation can also be reinforced by per-tenant encryption keys. The code must filter by tenant on each request, and the tests must verify the absence of leaks.
- **Trade-offs**: one database per tenant is expensive and complicates migrations; shared rows are economical but risk a leak if a filter is forgotten. A very large tenant can starve the others. Billing and quotas add complexity.
- **When not to use it**: a single client, or data that must be physically separated for regulatory reasons. In the latter case, the "database per tenant" model may be imposed.
- **Source**: `S-AMZ` ("Fairness in multi-tenant systems"), `S-SLACK` (multi-tenant cache), `S-SAHP` (data ownership), `S-OWASP-ASVS`.
- **Simulate and measure**: create two tenants, try to access the other's data by identifier, by search and by export. Under load, measure the latency and throughput per tenant, and check that a heavy tenant does not block the others. The criterion is isolation proven by tests, not assumed by the code.

---

## 13. Family 12 — Observability

**Family question**: how do you know what is happening without reproducing the bug locally?

```mermaid
flowchart LR
    A["Application"] --> L["Logs"]
    A --> M["Metrics"]
    A --> T["Traces"]
    L --> S["Storage"]
    M --> S
    T --> S
    S --> D["Dashboards"]
    S --> AL["Alerts"]
    AL --> H["Human"]
    D --> H
```

### 12.1 Logs

- **Problem**: you need to understand a precise event, with its context, after the fact.
- **How it works**: write structured events (JSON) with a correlation identifier, a level, a timestamp and the useful fields. Centralize collection, index, and define a retention.
- **Trade-offs**: too many logs cost a lot and drown the information; too few do not allow diagnosis. Personal data must not be logged. The volume can saturate the disk.
- **When not to use it**: do not log every inner loop. Do not use logs as a database.
- **Source**: `S-SRE` (monitoring), `S-SREW`, `S-OTEL-DOC`, `S-SP2`, `S-12FACTOR` (logs).
- **Simulate and measure**: measure the volume per request, the storage cost, the time to search for an incident and the rate of logs without a correlation identifier. The criterion is to be able to reconstruct a journey in a few minutes.

### 12.2 Metrics

- **Problem**: you need aggregated, inexpensive figures to see trends and alert.
- **How it works**: counters, gauges and histograms are exposed then collected periodically. Labels allow filtering. Histograms give percentiles.
- **Trade-offs**: label cardinality can explode memory and storage. Averages hide the tails. A poorly named metric becomes unusable. Aggregation loses detail.
- **When not to use it**: need for per-event detail (logs or traces), or very low volume where a simple log is enough.
- **Source**: `S-PROM`, `S-PROM-DOC`, `S-SRE`, `S-SREW`, `S-OTEL-DOC`.
- **Simulate and measure**: expose latency, throughput, error and saturation metrics, measure the collection cost and the cardinality. Check that an alert fires on a real problem and not on noise. The criterion is an actionable signal.

### 12.3 Traces

- **Problem**: a request spans several services; you do not know where it spent its time.
- **How it works**: a trace identifier and spans connect the calls. Each span carries a name, a duration, attributes and the parent-child link. Sampling limits the volume.
- **Trade-offs**: sampling can miss the rare incident. The context must be propagated everywhere, otherwise the trace is cut. Storage and instrumentation have a cost.
- **When not to use it**: a simple monolithic system, or a problem already localized by the metrics. Do not trace without a correlation identifier.
- **Source**: `S-OTEL`, `S-OTEL-DOC`, `S-JAEGER`, `S-SREW`, `S-SP2`.
- **Simulate and measure**: instrument two services, measure the time per span, the rate of complete traces and the overhead of instrumentation. The criterion is to identify the slow service without guessing.

### 12.4 SLI and SLO

- **Problem**: "the system is slow" is not a measurable requirement; you must define what a good service is and an error budget.
- **How it works**: an SLI is a measured indicator (latency, availability, error rate). An SLO is a target (for example, a percentile over a window). The error budget is the margin between the target and 100%. Alerts fire on the consumption of the budget.
- **Trade-offs**: an SLO that is too strict costs a lot; too laxist does not protect the user. The windows and percentiles change the conclusion. An SLO without reliable data is fiction.
- **When not to use it**: disposable prototype. Even for a small service, a simple SLI avoids steering blind.
- **Source**: `S-SRE` (SLI/SLO and error budget chapters), `S-SREW` (putting into practice), `S-AMZ`, `S-BSRS`.
- **Simulate and measure**: define a latency SLI and an SLO, collect the data under load, compute the consumed budget and check that an injected failure lowers it. The criterion is that the alert arrives before the user complains.

### 12.5 Alerts

- **Problem**: a failure must be reported to a human without drowning them in noise.
- **How it works**: an alert links a measured condition to an action. It must be actionable, have an owner, a threshold, a window and a procedure. Symptom alerts (latency, errors) are preferred to cause alerts.
- **Trade-offs**: too many alerts cause fatigue and ignored alerts; too few let failures through. A static threshold misses variations. Alerts must evolve with the system.
- **When not to use it**: do not alert on what does not require human action. Do not alert on each individual error.
- **Source**: `S-SRE`, `S-SREW`, `S-PROM-DOC`, `S-CHAOS-PRINCIPLES` (steady state).
- **Simulate and measure**: inject a failure and measure the detection time, the number of alerts and the false-positive rate. Redo the exercise after each threshold change. The criterion is a useful alert, not one more alert.

---

## 14. Family 13 — Deployment

**Family question**: how do you ship a new version without breaking production and without making rollback impossible?

```mermaid
flowchart LR
    C["Code"] --> CI["Continuous integration"]
    CI --> I["Image / artifact"]
    I --> K["Kubernetes or containers"]
    K --> BG["Blue/green"]
    K --> CA["Canary"]
    K --> FF["Feature flag"]
    BG --> M["Metrics"]
    CA --> M
    FF --> M
    M -->|"rollback"| K
```

### 13.1 Containers

- **Problem**: the application depends on the machine, the versions and the libraries; it works locally but not in production.
- **How it works**: an image contains the application and its dependencies. A container runs it in isolation. The image is versioned and deployed reproducibly.
- **Trade-offs**: the image can be large and contain vulnerabilities. Storage and networking have their own pitfalls. A misconfigured container is no safer than a bare process. Logs and graceful shutdown must be managed.
- **When not to use it**: a local script, or an environment where the container adds complexity without benefit. It is not an obligation.
- **Source**: `S-12FACTOR`, `S-K8S`, `S-K3S`, `S-CNCF`, `S-BM2` (deployment).
- **Simulate and measure**: measure the build time, the image size, the startup time and the memory footprint. Compare with a bare process. The criterion is reproducibility, not fashion.

### 13.2 Kubernetes

- **Problem**: several services, several instances, restarts and frequent deployments require orchestration.
- **How it works**: objects describe the desired state (Deployment, Service, Ingress, ConfigMap). The controller observes and corrects the gap. Probes decide traffic and restarts. Resources and quotas limit the impact.
- **Trade-offs**: learning curve, network and storage complexity, control cost. A poorly sized or poorly monitored cluster becomes a source of failure. Not all services need Kubernetes.
- **When not to use it**: a single service, a single machine, or a team without time to operate it. `k3s` on the lab machine is a lab, not a production obligation.
- **Source**: `S-K8S`, `S-K3S`, `S-KIND`, `S-CNCF`, `S-BM2`.
- **Simulate and measure**: later, on `k3s`, measure the startup time of a pod, the deployment time, the behavior of a poorly tuned probe and the impact of a memory limit that is too low. The criterion is stability, not the number of objects.

### 13.3 Blue/green

- **Problem**: a new version must be tested under real conditions without risking production.
- **How it works**: two identical environments, blue and green. The new version is deployed on the idle environment, tested, then traffic switches. In case of a problem, you switch back.
- **Trade-offs**: cost of the double environment, often shared database (so a compatible migration is necessary), and not-instant switch. Rollback is not free if the schema has changed.
- **When not to use it**: insufficient resources, a database impossible to make compatible, or a deployment without real risk.
- **Source**: `S-BM2` (deployment), `S-SREW` (release engineering), `S-K8S`, `S-ARGOCD`.
- **Simulate and measure**: on `k3s` or with two local ports, switch traffic and measure the switch time, the error rate and the rollback time. The criterion is a tested rollback, not just a successful switch.

### 13.4 Canary

- **Problem**: a new version may have a rare defect; you want to test it on a small fraction of traffic.
- **How it works**: a small part of the users or requests receives the new version. You compare the metrics (errors, latency, conversions). If all is well, you increase progressively; otherwise, you stop.
- **Trade-offs**: you have to route by percentage or by attribute, and compare with a reliable baseline. A small sample may not detect a rare defect. The coexistence of two versions complicates contracts.
- **When not to use it**: a risk-free change, very low traffic where the sample is not significant, or impossibility to route.
- **Source**: `S-BM2`, `S-SREW`, `S-K8S`, `S-ENVOY`, `S-ARGOCD`, `S-SRE` (release).
- **Simulate and measure**: route 1%, then 10%, then 100% to the new version, measure the metrics per version and stop at the first significant gap. The criterion is a reversible and observed deployment.

### 13.5 Feature flags

- **Problem**: you want to enable or disable a feature without redeploying, and test on a subset of users.
- **How it works**: the code reads a flag (variable, database, service) and chooses a path. The rules can depend on the user, the tenant or the percentage. A flag can be cleaned up after generalization.
- **Trade-offs**: flags accumulate and create combinations impossible to test. A poorly named flag becomes debt. The read latency and the consistency of the flag matter. A poorly tested kill switch kills nothing.
- **When not to use it**: a permanent feature that does not need to be toggled at runtime, or a team that never cleans up the flags.
- **Source**: **not covered by a dedicated entry in `SOURCES.md`**. Closest sources: `S-SREW` (release engineering), `S-BM2` (deployment), `S-SAHP` (trade-offs). Treat as **unverified** for implementation details.
- **Simulate and measure**: enable a flag for 1% of users, measure the error and latency per group, then disable it. Check that an unknown flag has a safe behavior. The criterion is to be able to disable in a few seconds.

### 13.6 Infrastructure as Code (IaC)

- **Problem**: manually configured infrastructure is neither reproducible nor auditable.
- **How it works**: the infrastructure is described in versioned files, applied by a tool. Git becomes the source of truth; changes go through a review and a pipeline.
- **Trade-offs**: you have to learn the tool and manage state. A bad plan can destroy resources. Secrets must not end up in the repository. Drift between code and reality must be detected.
- **When not to use it**: a single disposable machine, or local experimentation. Even then, a versioned script is better than a series of forgotten commands.
- **Source**: `S-ARGOCD`, `S-K8S`, `S-CNCF`, `S-12FACTOR`, `S-BSRS` (review and automation).
- **Simulate and measure**: on `k3s`, apply a configuration, modify it, measure the convergence time and check that a drift is detected. The criterion is reproducibility and reversibility, not the amount of YAML.

---

## 15. Appendix A — Complementary cross-cutting patterns

These patterns overlap several families. They are classified here with their main family, to avoid overloading the previous sections.

```mermaid
flowchart LR
    C["Client"] --> A["Ambassador<br/>(outbound proxy)"]
    A --> S["Service"]
    S --> SC["Sidecar<br/>(inbound proxy)"]
    S --> AD["Adapter<br/>(translation)"]
    S --> LE["Leader election"]
    S --> SG["Scatter / gather"]
```

### A.1 Leader election (family 5 — Consistency)

- **Problem**: a single instance must run a task (scheduler, migration, cleanup), but several instances are running.
- **How it works**: the instances attempt to acquire a lease in a consensus service. The one that obtains it becomes leader and renews the lease. If it fails, the lease expires and another takes over. A fencing token prevents the former leader from acting after the loss.
- **Trade-offs**: you need an available consensus service. Lease renewal can fail under latency. Two temporary leaders are possible if fencing is not applied on the resource side.
- **When not to use it**: an idempotent task that can run anywhere, or a system without a coordinator. Do not elect a leader for simple short mutual exclusion.
- **Source**: `S-DDS` (leader election, ownership election), `S-ETCD` (leases), `S-DBI`, `S-SRE`.
- **Simulate and measure**: later, with `etcd` on three nodes, kill the leader and measure the recovery time, the number of simultaneous leaders and the actions refused by fencing. The criterion is zero double execution.

### A.2 API composition (families 2 and 7)

- **Problem**: a client needs a view that combines the data of several services each owning its database.
- **How it works**: a composer calls the services and assembles the response. It can be in a gateway, a BFF or a dedicated service. The calls can be parallel, with timeout and fallback.
- **Trade-offs**: latency is that of the slowest; a part can fail. The composer knows the contracts of several services and becomes a coupling point. Consistency between sources is not guaranteed.
- **When not to use it**: massive join or need for strong consistency. In that case, review the boundaries or use a projection.
- **Source**: `S-MP` (API composition), `S-BM2`, `S-SAHP`, `S-SDI1`.
- **Simulate and measure**: measure the p95 latency of the composer, the partial failure rate and the effect of a slow service. Test a parallel call with timeout. The criterion is a useful partial response rather than a global failure.

### A.3 Strangler fig (family 8 — Architecture)

- **Problem**: you must replace a monolith without a big bang.
- **How it works**: put a facade in front of the old system, extract one feature at a time, route progressively to the new one, then remove the old piece. Each step is deployable and reversible.
- **Trade-offs**: coexistence of two systems, double maintenance, data synchronization, and a long period. The facade can become a point of complexity.
- **When not to use it**: a system too small to justify the migration, or absence of a clear boundary. A modular monolith may be enough.
- **Source**: `S-M2M` (strangler fig), `S-BM2`, `S-SAHP`, `S-FOWLER-MICRO`.
- **Simulate and measure**: measure the percentage of migrated traffic, the error rate per path, the latency, and the rollback time. The criterion is a reversible migration, not a total rewrite.

### A.4 Sidecar (family 8 — Architecture)

- **Problem**: you want to add cross-cutting functions (proxy, TLS, logs, metrics) without modifying each service.
- **How it works**: a container or process accompanies the service and intercepts its traffic or its calls. It shares the service lifecycle.
- **Trade-offs**: additional resources per instance, latency, configuration and debugging complexity. The sidecar must be updated and monitored.
- **When not to use it**: few services, or a feature that can be centralized without a sidecar. `Envoy` alone or a shared proxy is sometimes enough.
- **Source**: `S-DDS` (sidecar), `S-ENVOY`, `S-K8S`, `S-CNCF`.
- **Simulate and measure**: measure the added latency, the memory per sidecar and the behavior when the sidecar fails. The criterion is an operational gain that exceeds the cost.

### A.5 Ambassador (family 8 — Architecture)

- **Problem**: a service must talk to an external system with common rules (retry, TLS, authentication, routing), but you do not want to code them in each service.
- **How it works**: an outbound proxy (ambassador) accompanies the service and manages calls to the outside. The service talks to a local point; the ambassador applies the rules.
- **Trade-offs**: one more component, latency, a configuration to maintain, and a local point of failure.
- **When not to use it**: a single simple external client, or a client library that is already satisfactory.
- **Source**: `S-DDS` (ambassador), `S-ENVOY`, `S-BM2`.
- **Simulate and measure**: measure the latency, the retry success rate and the behavior when the external system fails. The criterion is a common policy without duplication.

### A.6 Adapter (family 8 — Architecture)

- **Problem**: a service must expose a standard interface while its implementation or protocol is different.
- **How it works**: an adapter translates calls and formats. The rest of the system depends on the stable interface, not the implementation.
- **Trade-offs**: translation code, possible loss of information, and maintenance during protocol changes.
- **When not to use it**: two systems that already speak the same contract, or disposable adaptation.
- **Source**: `S-DDS` (adapter), `S-CA` (ports and adapters), `S-BM2`.
- **Simulate and measure**: measure the translation cost, the mapping error rate and the time to change the implementation. The criterion is the isolation of the domain.

### A.7 Scatter/gather (families 6 and 7)

- **Problem**: a request must query several sources in parallel and combine the results, with tolerance to slowness.
- **How it works**: send the request to N sources in parallel, wait for a sufficient number of responses or a deadline, then aggregate. A slow source can be ignored.
- **Trade-offs**: the response can be partial; the latency is that of the slowest unless you cut. Aggregation must handle duplicates and errors. The network cost increases.
- **When not to use it**: need for a complete and consistent response, or a single source is enough.
- **Source**: `S-DDS` (scatter/gather), `S-BM2`, `S-SDI1`.
- **Simulate and measure**: measure the p95 latency, the partial response rate and the effect of a slow source with and without a deadline. The criterion is controlled degradation.

### A.8 Claim check (family 4 — Messaging)

- **Problem**: a message is too large for the queue, or contains an attachment that must not be duplicated.
- **How it works**: the message contains a reference (key) to external storage; the consumer retrieves the content on demand. The queue stays small.
- **Trade-offs**: one more step, storage to manage, and a risk of an orphaned reference or deleted content. Access security to the storage must be careful.
- **When not to use it**: small messages, or need for content atomic with the message. Do not add external storage without a lifecycle.
- **Source**: **not covered by a dedicated entry in `SOURCES.md`**. Closest sources: `S-BM2` (communication), `S-MP`, `S-MINIO`. Treat as **unverified** for the name and details of the pattern.
- **Simulate and measure**: measure the message size, the retrieval time, the missing-reference rate and the storage cost. The criterion is a light queue without content loss.

### A.9 Request coalescing (families 2 and 3)

- **Problem**: several simultaneous requests ask for the same computation or the same key, and the database receives the same work N times.
- **How it works**: the first request triggers the computation; the following ones wait for the same result. You deduplicate by key. This is a form of singleflight.
- **Trade-offs**: waiting requests share the failure; a slow computation blocks everyone. The key must be correct, otherwise you serve the wrong result. The gain depends on the simultaneity rate.
- **When not to use it**: requests that are all different, very fast computation, or need for strict isolation between users.
- **Source**: `S-DISCORD-T` (request coalescing), `S-SLACK`, `S-DDIA`.
- **Simulate and measure**: create a spike of requests on the same key, measure the number of database calls with and without coalescing, the latency of the followers and the shared failure rate. The criterion is the reduction of calls without degrading latency.

### A.10 Hedged requests (family 6 — Resilience)

- **Problem**: a request may be slow because of a queue or a node, while another node would answer fast.
- **How it works**: after a delay, send the same request to another replica and keep the first response. Cancel the other if possible. This reduces the tail of the high percentiles.
- **Trade-offs**: double load on the dependencies, risk of duplicates if the operation is not idempotent, and cancellation complexity. On an already saturated dependency, it worsens the load.
- **When not to use it**: non-idempotent operations, saturated dependency, or tight load budget. Do not hedge a payment write without idempotency.
- **Source**: **not covered by a dedicated entry in `SOURCES.md`**. Closest sources: `S-AMZ` (retries and timeouts), `S-RI2`, `S-SRE`. Treat as **unverified** for the details.
- **Simulate and measure**: with `Toxiproxy`, slow a replica and compare p95/p99 with and without hedging, as well as the total load. The criterion is a tail gain that does not saturate the dependency.

### A.11 Health check and connection draining (families 1 and 13)

- **Problem**: a dispatcher sends traffic to an instance that is starting, that is sick, or that is stopping.
- **How it works**: a liveness probe checks that the process responds; a readiness probe checks that it can serve. Before a stop, remove the instance from traffic and let the requests in progress finish (draining), with a maximum delay.
- **Trade-offs**: a probe that is too strict restarts an instance that is recovering; too laxist keeps a dead instance. Draining lengthens deployments. Probes must test the dependencies with caution.
- **When not to use it**: a single process without a dispatcher. Even then, a graceful shutdown is useful.
- **Source**: `S-K8S` (probes), `S-SREW` (release), `S-BM2`, `S-TRAEFIK`.
- **Simulate and measure**: deploy a new version under load, measure the errors during draining and the removal time. Test an instance that fails its probe. The criterion is zero requests lost during deployment.

### A.12 Quota and fairness (families 6 and 11)

- **Problem**: a tenant or a client consumes all the capacity and starves the others.
- **How it works**: quotas per client or per tenant limit the throughput, the concurrency or the storage. A fair scheduler (fair queuing) shares the capacity between the active requesters. The limits can be weighted by contract.
- **Trade-offs**: quotas must be tuned and explained; too strict, they block a legitimate use. Fairness adds state and complexity. A client can bypass with several accounts.
- **When not to use it**: a single client, or capacity always sufficient. As soon as there are several tenants, a limit is a protection.
- **Source**: `S-AMZ` ("Fairness in multi-tenant systems"), `S-STRIPE-RL`, `S-SRE`, `S-SAHP`.
- **Simulate and measure**: with two clients one of which is very heavy, measure the throughput and latency of each with and without a quota. Check that none is starved. The criterion is measured fairness, not the displayed limit.

### A.13 Write and read fan-out (families 2 and 9)

- **Problem**: a user must see the content of several people or sources, and the cost of aggregation must be placed somewhere.
- **How it works**: in write fan-out, the event is copied into each subscriber's feed at publication time (fast read, costly write). In read fan-out, the feed is assembled on demand (light write, costly read). A hybrid handles high-audience accounts separately.
- **Trade-offs**: write fan-out explodes for highly followed accounts; read fan-out adds latency and load. The hybrid is more complex.
- **When not to use it**: no aggregated feed, or low volume where a simple query is enough.
- **Source**: `S-SDI1` (feed), `S-DDIA`, `S-DISCORD-T`, `S-SLACK`.
- **Simulate and measure**: measure the write and read cost for a normal account and for a high-audience account. Test both strategies. The criterion is the read latency and the write cost per subscriber.

---

## 16. Choosing the smallest building block: table by symptom

This table does not replace measurement. It serves to formulate an **assumption** to test.

| Measured symptom | First hypothesis | Candidate building block | Decision metric | Guardrail |
|---|---|---|---|---|
| CPU of an instance at 100%, database calm | Compute is the bottleneck | Vertical then horizontal | Throughput and p95 at equal load | Do not saturate the shared lab machine |
| Database at 100%, application calm | Queries or connections | Index, plan, pool | Database time per request | Also measure writes |
| Repeated reads, hot database | Redundant reads | Cache-aside + TTL | Hit rate, database load | Measured invalidation |
| Spikes after expiration | Stampede | Lock/singleflight, jitter | Database QPS spike | Acceptable stale value? |
| Slow queries on large tables | Missing index or volume | Index, partition | p95, pages read | Write cost |
| Write database saturated | One machine is no longer enough | Partition then sharding | Load per shard, hotspots | Cross-shard transactions |
| Long processing in the request | Synchronous coupling | Queue + consumer | Depth, age, throughput | Idempotency and DLQ |
| Event lost between database and queue | Dual write | Outbox + relay | Loss, duplicates, lag | Idempotent consumer |
| Multi-service operation blocked | Distributed transaction | Saga or Temporal | Completion, compensation | No blocked saga |
| Slow dependency that blocks everything | No bound | Timeout, circuit breaker, bulkhead | Errors, resources, p95 | Tested fallback |
| Abusive traffic or spike | Overload | Rate limiting, load shedding | 429, latency of accepted | Do not punish legitimate users |
| A zone fails | Single point | Replica, failover | RTO, RPO, loss | Tested procedure |
| Real-time clients | Inefficient polling | WebSocket or SSE | Connections, latency, memory | Reconnection and routing |
| Multi-participant video | P2P no longer holds | SFU (or MCU) | Latency, CPU, bandwidth | TURN and network loss |
| Video that buffers | Fixed bitrate | HLS/DASH + CDN | Startup, rebuffering | Encoding and storage |
| Model responses slow to start | Full wait | Token streaming | TTFT, tokens/s | Cancellation and proxy |
| High model cost | Repeated computations | Semantic cache or RAG | Hit rate, errors | Measured similarity threshold |
| Data leak between clients | Missing filter | Multi-tenant + tests | Zero cross-access | Automated tests |
| Invisible incident | No observability | Logs, metrics, traces, SLO | Detection, budget | Actionable alerts |
| Risky deployment | No traffic control | Blue/green, canary, flags | Errors per version | Tested rollback |

---

## 17. Correspondence with the large systems

This section links each type of product to the most likely families and patterns. It is a **reading map**, not a recipe: the real bottleneck decides.

| System | Dominant families | Patterns to measure first | Main sources |
|---|---|---|---|
| E-commerce type Amazon | Data, cache, messaging, resilience, API | Index and plans, product cache, outbox, order/payment saga, rate limiting, replicas | `S-DDIA`, `S-BM2`, `S-MP`, `S-AMZ`, `S-SHOP`, `S-EBAY`, `S-ZALANDO`, `S-BOOKING` |
| Ride-hailing type Uber/Yango | Data, real time, cache, resilience | Geospatial index (H3/S2/PostGIS), position ingestion, hot cells, matching, timeouts | `S-H3`, `S-H3-REPO`, `S-S2`, `S-POSTGIS`, `S-UBER`, `S-GRAB`, `S-SDI2` |
| Video streaming type Netflix/YouTube | Cache, data, real time, deployment | CDN, segment cache, HLS/DASH, object storage, encoding, replicas | `S-NETFLIX-OC`, `S-NETFLIX`, `S-DASHIF`, `S-RFC8216`, `S-HPBN`, `S-SPOTIFY` |
| Video conferencing type Zoom | Real time, resilience, API | SFU/MCU, signaling, TURN, network loss, waiting room | `S-WEBRTC`, `S-RFC8825`, `S-RFC8826`, `S-LIVEKIT`, `S-JITSI`, `S-PION`, `S-MEDIASOUP` |
| Chat type Discord/WhatsApp | Messaging, data, real time, cache | WebSocket at large scale, message storage, hot partitions, presence, cache | `S-DISCORD-B`, `S-DISCORD-T`, `S-SLACK`, `S-SIGNAL`, `S-MATRIX`, `S-RFC6455` |
| Real-time conversational assistant | ML, API, cache, observability | Token streaming, GPU queues, RAG, semantic cache, TTFT, cost per request | `S-VLLM`, `S-PAGED`, `S-ANYSCALE`, `S-MLS`, `S-HF` |
| Payments | Consistency, messaging, security, resilience | Idempotency, outbox, saga, transactions, rate limiting, audit, secrets | `S-STRIPE-IDEM`, `S-STRIPE-MIG`, `S-STRIPE-RL`, `S-MP`, `S-SE3`, `S-PCI` |
| Search | Data, cache, API | Inverted index, analyzers, relevance, asynchronous indexing, autocomplete | `S-LUCENE`, `S-ELASTIC`, `S-ES`, `S-OS`, `S-MEILI`, `S-TYPESENSE`, `S-SDI1` |
| Ticketing / high concurrency | Consistency, data, resilience, cache | Transactions, locking, virtual queue, inventory, rate limiting | `S-SDI2`, `S-QUEUEIT`, `S-SEATGEEK`, `S-BOOKING`, `S-STRIPE-RL` |
| Social network / feed | Data, cache, messaging, real time | Fan-out, feed cache, pagination, CQRS, message storage | `S-SDI1`, `S-DDIA`, `S-DISCORD-T`, `S-SLACK` |
| Multi-tenant SaaS | Security, data, observability, deployment | Tenant isolation, quotas, authorization, SLO, feature flags | `S-AMZ`, `S-OWASP-ASVS`, `S-SLACK`, `S-SRE`, `S-SAHP` |

---

## 18. What not to do

### 18.1 Building blocks fallen from the sky

A building block "fallen from the sky" is added because it is popular, without measurement or a named problem. Typical signs:

- "We put Kafka in, just in case."
- "We shard because it scales."
- "We move to microservices because the monolith is bad."
- "We put Redis in front of everything."
- "We add multi-region for availability."
- "We add a service mesh for security."

Each of these sentences can be true **after** a measurement. Without measurement, it is free complexity, and each building block adds a possible failure.

### 18.2 Reasoning errors

| Error | Why it is wrong | Correction |
|---|---|---|
| Confusing average latency and tail | The average hides the p99 | Always look at p95/p99 |
| Optimizing without measurement | You move the bottleneck at random | Measure before and after |
| Adding cache and index together | You do not know what worked | One variable at a time |
| Believing horizontal scaling solves the database | The database remains the bottleneck | Measure the database separately |
| Promising exactly-once without a boundary | Transport and side effects differ | Define the boundary and make it idempotent |
| Retry everywhere | Amplifies the failure | Retry only if idempotent + backoff + jitter |
| Cache without invalidation | Serves false data | Measured invalidation or versioning |
| Early sharding | Huge cost, hypothetical benefit | Exhaust index, pool, replica, partition |
| Early multi-region | Complexity and consistency explode | Measure user latency first |
| Confusing logs and metrics | Different cost and use | Logs for detail, metrics for trends |
| SLO without data | Invented target | Measure, then set a realistic SLO |
| Deploying without rollback | An incident becomes irreversible | Blue/green, canary, compatible migration |

### 18.3 The rule of three questions

Before adding a building block:

1. **Which measured problem** does it solve? If the answer is "none", do not add it.
2. **What is its cost** in latency, complexity, money and possible failures? If the cost exceeds the measured gain, do not add it.
3. **How to remove it** if it is not useful? If removal is impossible, the decision is too heavy to be made without proof.

---

## 19. Recommended path: from the small server to the very large system

This path is not a list of isolated exercises. Each step takes the **same system**, measures, adds a building block, then measures again.

```mermaid
flowchart TD
    P0["0. CRUD + PostgreSQL<br/>measure a simple API"] --> P1["1. URL shortener<br/>index, cache, redirect"]
    P1 --> P2["2. Multi-tenant SaaS<br/>auth, isolation, quotas, SLO"]
    P2 --> P3["3. E-commerce<br/>catalog, cart, order, payment"]
    P3 --> P4["4. Messaging<br/>WebSocket, storage, presence"]
    P4 --> P5["5. Ride-hailing<br/>geolocation, matching, real time"]
    P5 --> P6["6. Streaming<br/>segments, CDN, adaptive"]
    P6 --> P7["7. Video conferencing<br/>WebRTC, SFU, TURN"]
    P7 --> P8["8. ML<br/>inference, streaming, RAG, cache"]
    P8 --> P9["9. Search and ticketing<br/>index, concurrency, queues"]
    P9 --> P10["10. Very large scale<br/>sharding, multi-region, chaos"]
```

**At each step**:

1. Write the use case and the **measurable** non-functional requirements.
2. Build the simplest version.
3. Measure a baseline with `k6` or `Artillery`.
4. Name the bottleneck with figures.
5. Choose **one** building block from this catalog.
6. Implement it, then re-measure.
7. Document the decision: problem, building block, cost, result, removal condition.

### 19.1 What each project must produce

| Deliverable | Why |
|---|---|
| A `README` with the problem and the Mermaid diagram | A model must be understandable without reading the code |
| A versioned `k6` load scenario | The measurement must be reproducible |
| A before/after table | Prove that the building block was useful |
| A "trade-offs" section | Show that you know how to say no |
| A "when not to" section | Avoid dogma |
| Failure tests with `Toxiproxy` or `WireMock` | Resilience is proven |
| Traces and metrics | Observability is not optional |
| A rollback procedure | A deployment without a rollback is a bet |

### 19.2 Reading order of the sources

- **Before coding**: `S-12FACTOR`, `S-FSA`, `S-LDDD`, `S-SDI1`.
- **For measuring**: `S-SP2`, `S-SRE`, `S-SREW`, `S-K6-DOC`, `S-PROM-DOC`.
- **For data**: `S-DDIA`, `S-DBI`, `S-POSTGRES`.
- **For reliability**: `S-RI2`, `S-BSRS`, `S-CE`, `S-CHAOS-PRINCIPLES`.
- **For distributed systems**: `S-UDS`, `S-MIT`, `S-CAMBRIDGE`, `S-ETCD`.
- **For domains**: the company blogs (`S-UBER`, `S-DISCORD-T`, `S-NETFLIX`, `S-STRIPE-RL`, `S-STRIPE-MIG`, `S-STRIPE-IDEM`, `S-VLLM`).

---

## 20. Simulation protocol on the shared lab machine

### 20.1 Safety rules

1. **Nothing is launched while this catalog is being written.** The protocols below are to be run later, with agreement and a window.
2. Check the disk space and RAM before any campaign.
3. Isolate containers and processes with CPU/memory limits.
4. Never point a load at production sites.
5. Use dedicated ports and networks.
6. Provide an immediate stop command.
7. Start with a tiny load and increase by load steps.
8. Monitor the impact on neighboring sites (latency, CPU, disk, network) and stop at the first sign.

### 20.2 Tools and usage

| Tool | Usage | Source | Status |
|---|---|---|---|
| `k6` | HTTP and WebSocket load, JS scenarios | `S-K6`, `S-K6-DOC` | verified |
| `Artillery` | HTTP/WebSocket scenarios | `S-ARTILLERY` | verified |
| `Toxiproxy` | Latency, cut, bandwidth, reset | `S-TOXIPROXY` | verified |
| `WireMock` | Fake services, errors, contracts | `S-WIREMOCK` | verified |
| `LocalStack` | Emulated SQS, S3, DynamoDB, Lambda | `S-LOCALSTACK` | verified |
| `MinIO` | Emulated S3 | `S-MINIO` | verified |
| `Prometheus` | Metrics | `S-PROM`, `S-PROM-DOC` | verified |
| `OpenTelemetry` | Traces, metrics, Node.js logs | `S-OTEL`, `S-OTEL-DOC` | verified |
| `Jaeger` | Traces | `S-JAEGER` | verified |
| `Chaos Mesh` / `Litmus` | Chaos on Kubernetes | `S-CHAOS-MESH`, `S-LITMUS` | verified |
| `k3s` / `kind` | Local Kubernetes | `S-K3S`, `S-KIND` | verified |
| `PostgreSQL` | Database, index, plans, replication | `S-POSTGRES` | verified |
| `Redis` / `Valkey` | Cache, TTL, locks, streams | `S-REDIS`, `S-VALKEY` | verified |
| `Kafka` / `NATS` / `Redpanda` | Queues, pub/sub, logs | `S-KAFKA`, `S-NATS`, `S-REDPANDA` | verified |
| `etcd` | Consensus, leases, locks | `S-ETCD` | verified |
| `Vitess` / `CockroachDB` / `TiDB` | Sharding and distributed SQL | `S-VITESS`, `S-COCKROACH`, `S-TIDB` | verified |
| `Elasticsearch` / `OpenSearch` / `Meilisearch` / `Typesense` | Search | `S-ES`, `S-OS`, `S-MEILI`, `S-TYPESENSE` | verified |
| `LiveKit` / `Jitsi` / `mediasoup` / `Pion` | Real time | `S-LIVEKIT`, `S-JITSI`, `S-MEDIASOUP`, `S-PION` | verified (`mediasoup` last commit unverified) |
| `vLLM` / `Ray` | Inference and distributed compute | `S-VLLM`, `S-RAY` | verified |
| `Traefik` / `Envoy` / `Kong` / `APISIX` | Proxy and gateway | `S-TRAEFIK`, `S-ENVOY`, `S-KONG`, `S-APISIX` | verified |
| `Argo CD` | GitOps | `S-ARGOCD` | verified |
| `ffmpeg` | Generate test HLS/DASH segments | local tool | not covered by `SOURCES.md` |

### 20.3 Measurement sheet template

Copy for each campaign:

```markdown
## Campaign: <name>

- Date:
- Author:
- Code version (commit):
- Machine / limits (CPU, RAM, disk):
- Data (volume, distribution):
- Load tool and scenario:
- Duration and load steps:

### Result before

| Metric | Value |
|---|---|
| Throughput (req/s) | |
| p50 / p95 / p99 | |
| Error rate | |
| CPU / RAM / disk | |
| Identified bottleneck | |

### Building block added

- Building block:
- Why (measured problem):
- Expected cost:

### Result after

| Metric | Value |
|---|---|
| Throughput | |
| p50 / p95 / p99 | |
| Error rate | |
| CPU / RAM / disk | |
| New bottleneck | |

### Decision

- Keep / remove:
- Removal condition:
- Source consulted:
```

---

## 21. Source coverage and limits of this catalog

### 21.1 What is well covered

- Data and distribution trade-offs: `S-DDIA`, `S-DBI`, `S-UDS`, `S-MIT`, `S-CAMBRIDGE`.
- Reliability and production: `S-SRE`, `S-SREW`, `S-BSRS`, `S-RI2`, `S-CE`, `S-AMZ`.
- Microservices patterns: `S-MP`, `S-BM2`, `S-M2M`, `S-SAHP`.
- Concrete cases: `S-SDI1`, `S-SDI2`, `S-UBER`, `S-DISCORD-T`, `S-NETFLIX`, `S-STRIPE-RL`, `S-STRIPE-MIG`, `S-STRIPE-IDEM`, `S-VLLM`.
- The tools needed for simulation: the repositories listed in section 20.

### 21.2 What is partially covered or not covered

| Topic | State | Closest source | Action |
|---|---|---|---|
| GraphQL | Not covered by a dedicated entry | `S-AIP`, `S-ZALANDO-API`, `S-BM2` | Add a verified source before publishing a course |
| Feature flags | Not covered by a dedicated entry | `S-SREW`, `S-BM2` | Idem |
| Semantic cache | Not covered by a dedicated entry | `S-VLLM`, `S-HF` | Idem |
| OAuth/OIDC (RFC) | Not listed in `SOURCES.md` | `S-OWASP-CS`, `S-SE3` | Verify the RFCs before citing a number |
| PACELC | Not covered by a dedicated entry | `S-DDIA`, `S-UDS` | Use CAP/PACELC as a grid, without citing an unverified paper |
| CRDT | Covered by the Cambridge course | `S-CAMBRIDGE` | Supplement with a verified specialized source |
| Service mesh | Covered indirectly | `S-ENVOY`, `S-K8S`, `S-CNCF` | Verify a company article before publishing |
| Multi-region | Covered indirectly | `S-DDIA`, `S-SRE`, `S-COCKROACH` | Measure before promising |
| Application security | Well covered | `S-SE3`, `S-OWASP-ASVS`, `S-OWASP-T10`, `S-OWASP-CS`, `S-TM`, `S-BSRS` | Supplement with a code review |

### 21.3 Publication rule

Before turning this catalog into a public course:

1. Re-verify each link in `SOURCES.md` (the world changes).
2. Add a verified source for each topic marked "not covered".
3. Never publish a figure without a date, machine and load.
4. Never publish a title, an author or an edition from memory.
5. Mark "unverified" anything that has not been opened.

---

## 22. Final checklist before adding a building block

- [ ] The problem is described with a metric, not an intuition.
- [ ] The baseline measurement is reproducible and dated.
- [ ] The bottleneck is localized (CPU, memory, disk, network, database, queue, lock).
- [ ] The chosen building block is the smallest that handles this bottleneck.
- [ ] The trade-off is written (latency, cost, consistency, operations).
- [ ] The "when not to use it" case is written.
- [ ] The source is verified in `SOURCES.md`.
- [ ] The simulation protocol is written and respects the shared lab machine.
- [ ] A success metric and an abandonment threshold are defined.
- [ ] The removal condition is defined.
- [ ] Rollback is possible.
- [ ] Observability makes it possible to see the effect of the building block.

---

## 23. Closing words

A senior does not know all the patterns by heart. They know how to:

- **ask the question**: what is the measured problem?
- **choose the smallest building block** that solves it;
- **say what it costs** and **when it is a bad idea**;
- **measure before and after**, and accept removing what is not useful.

The catalog gives the maps. Measurement gives the direction.

---

*The detailed sources, dates and verification statuses are in `SOURCES.md`. No load test was run and no installation was made on the lab machine.*

