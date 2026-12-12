# Atlas — Real-world architecture cases: what large systems force you to understand

> **Goal**: connect each building block of `CATALOG.md` to a real system, with the **measured problem** that forced it. We are not trying to copy Amazon, Uber or Netflix. We are trying to understand **which bottleneck** made each building block necessary, **what it costs**, and **from when** it becomes a bad idea.
>
> **Method**: start simple, **measure**, find the bottleneck, add **the smallest building block** that solves it, measure again. Real cases serve as a map of the territory, not a recipe.
>
> **Link verification date**: December 1, 2026. Each cited link was opened with `webfetch`; the status is in the verification log at the end of the document. When a page blocked verification, it is written **unverified**.
>
> **Rigor rule**: no title, author, date, link or figure is invented. Public figures are copied with their source and context. When a figure could not be verified directly, it is marked **unverified** and is not used as main evidence.
>
> **Scope**: e-commerce, ride-hailing and geolocation, video streaming, video conferencing, chat, real-time ML, payments, search, ticketing, social network and activity feed.
>
> **Lab machine**: 8 cores, 23 GB of RAM, about 120 GB of free disk, **shared with production sites**. This document only writes: nothing is installed, no load test is run.
>
> **No GitHub link here**: the reference repositories, their stars and their last commit are already verified in `SOURCES.md` §3. This document only cites engineering blogs, official press releases or investor documents, RFCs and conference articles.

---

## 0. How to read these cases

### 0.1 One case sheet = seven blocks

| Block | Question it answers |
|---|---|
| **Requirements** | What must the system do, and which qualities must it hold? |
| **Public figures** | At what public scale does it run, and what do these figures really say? |
| **Architecture** | Which building blocks, which flow, which error path? |
| **Patterns** | Which sheets of `CATALOG.md` are really called upon? |
| **Hard choices** | Which trade-offs are unavoidable, and why? |
| **Reproduce on the lab machine** | Which smallest experiment lets you feel the problem without copying the company? |
| **Sources** | Which official sources, at which date, with which verification status? |

### 0.2 Three levels of evidence

We keep the grid of `CATALOG.md` §1.3:

| Level | What can be said | Example in this document |
|---|---|---|
| **Measured** | A figure observed on the lab machine, at a given date and under a given load | p95 goes from X to Y after this index |
| **Documented** | A fact read in a verified official source | Discord stored 177 Cassandra nodes in early 2022 |
| **Assumption** | An expectation not yet measured | H3 should reduce the candidates read |

A sentence like "Amazon does X, so you must do X" is neither a measurement nor evidence. It is at best an assumption. Real cases show **a problem and an answer in a context**; they do not prove that the answer is good for your context.

### 0.3 What each case really teaches us

```mermaid
flowchart LR
    P[Real pressure - peaks, reads, writes, latency, fan-out, consistency] --> G[Observed bottleneck - database, CPU, network, memory, lock, queue]
    G --> B[Smallest building block - index, cache, queue, shard, CDN, SFU]
    B --> M[Measurement after - p50, p95, p99, errors, saturation]
    M --> G
```

### 0.4 Map of the cases

```mermaid
flowchart LR
    E[E-commerce] --> V[Ride-hailing and geolocation]
    V --> S[Video streaming]
    S --> C[Video conferencing]
    C --> CH[Chat]
    CH --> ASSIST[Real-time ML]
    ASSIST --> P[Payments]
    P --> R[Search]
    R --> T[Ticketing]
    T --> SN[Social network and feed]
```

| Case | Dominant constraint | Typical bottleneck | First building block to measure |
|---|---|---|---|
| E-commerce | Peaks of reads and writes | Database, search index, checkout | Index + cache + queue |
| Ride-hailing | Geospatial writes and dispatch latency | Proximity search, matching, shards | Geospatial index + hot cache |
| Streaming | Bandwidth and distribution | Origin, edge cache | CDN or local cache |
| Video conferencing | Latency and packet loss | Media server, regional routing | SFU + UDP |
| Chat | Writes and fan-out | Partition, hot partitions, reads | Good partition key + coalescing |
| Real-time ML | GPU memory and throughput | KV cache, batching, GPU queue | Continuous batching + KV paging |
| Payments | Consistency and idempotency | Ledger, duplicates, webhooks | Transaction + idempotency key |
| Search | Index and relevance | Inverted index, freshness, ranking | Inverted index + CDC |
| Ticketing | Extreme peak and inventory | Lock, stock, bots | Waiting room + short lock |
| Social network | Fan-out and ranking | Feed, cache, predictors | Feed cache + hybrid fan-out |

---

## 1. E-commerce type Amazon / Shopify

### 1.1 Requirements

**Functional**

- Catalog: products, variants, prices, availability.
- Search and filters: full text, facets, sorting, autocomplete.
- Cart and checkout: tax, fee and promotion computation.
- Payment: authorization, capture, refund, webhooks.
- Stock: reservation, decrement, release after expiration.
- Orders: creation, tracking, delivery, return, refund.

**Non-functional**

- Absorb very short peaks: Black Friday, Prime Day, launch.
- Serve far more reads than writes.
- Never oversell an item or lose a payment.
- Stay available despite the failure of a zone or a service.
- Accept **eventual consistency** for the catalog and search, but **not** for stock and the ledger.
- Be able to replay a request without creating a duplicate.

**What breaks first**

1. The catalog database and the search index, because reads explode.
2. Checkout and stock, because writes become concurrent.
3. Calls to the payment provider, because latency and retries add up.

### 1.2 Public figures

| Figure | Value | Context | Source |
|---|---:|---|---|
| Shopify sales on Black Friday–Cyber Monday 2025 | USD 14.6 billion | full weekend, +27% over 2024 | [S3] |
| Shopify customers on that weekend | 81+ million | unique buyers | [S3] |
| Shopify sales peak | USD 5.1 million per minute | 12:01 p.m. EST on Friday | [S3] |
| Shopify edge requests 2025 | 2.2 trillion | over the BFCM weekend | [S3] |
| Shopify data served 2025 | 90 petabytes | over the BFCM weekend | [S3] |
| Shopify database requests 2025 | 14.8 trillion | over the BFCM weekend | [S3] |
| Shopify database writes 2025 | 1.75 trillion | over the BFCM weekend | [S3] |
| Shopify edge peak 2025 | 489 million requests per minute | over the weekend | [S3] |
| Shopify application server peak 2025 | 117 million requests per minute | over the weekend | [S3] |
| Shopify API peak 2025 | 31.8 million requests per minute | over the weekend | [S3] |
| Shopify edge requests 2024 | 1.19 trillion | over the weekend | [S2] |
| Shopify database requests 2024 | 10.5 trillion | over the weekend | [S2] |
| Shopify database writes 2024 | 1.17 trillion | over the weekend | [S2] |
| Shopify edge peak 2024 | 284 million requests per minute | over the weekend | [S2] |
| Shopify load test 2024 | 146 million requests per minute and 80,000+ checkouts per minute | ramp-up test | [S2] |
| Shopify p99 test 2024 | 200 million requests per minute | last test of the year | [S2] |
| Prime Day 2025 | 4 days, 35+ categories, millions of deals | biggest Prime Day to date | [S4] |
| Prime members | more than 200 million | worldwide | [S4] |
| Items eligible for Prime delivery | more than 300 million | in the main marketplace | [S4] |
| Same-day delivery zones | more than 140 metro areas | in the main marketplace | [S4] |

**What these figures do not say**

- Shopify talks about **edge** requests and **database** requests over a weekend, not requests per second on a single service. A peak of 489 million requests per minute at the edge does not mean 489 million SQL requests per minute.
- The 14.8 trillion database requests are aggregated over several days and several databases. It is not a constant throughput.
- Amazon mostly communicates commercial orders of magnitude; detailed infrastructure figures are not public.

### 1.3 Simplified architecture

Simplified view, inspired by public descriptions. This is not the exact internal diagram of Shopify or Amazon.

```mermaid
flowchart LR
    WEB[Web client] --> CDN[CDN and WAF]
    MOB[Mobile client] --> CDN
    CDN --> GW[API Gateway]
    GW --> CAT[Catalog]
    GW --> SEARCH[Search]
    GW --> CART[Cart]
    GW --> CHECKOUT[Checkout]
    CHECKOUT --> STOCK[Stock]
    CHECKOUT --> PAY[Payment]
    CHECKOUT --> ORDER[Orders]
    CAT --> CATDB[(PostgreSQL catalog)]
    STOCK --> STOCKDB[(PostgreSQL stock)]
    ORDER --> ORDERDB[(PostgreSQL orders)]
    CAT --> CACHE[(Redis cache)]
    SEARCH --> INDEX[(Search index)]
    ORDER --> OUTBOX[(Outbox)]
    OUTBOX --> BROKER[(Broker)]
    BROKER --> FULFILL[Delivery, email, analytics]
    PAY --> PSP[Payment provider]
    ORDER --> REPLICA[(Read replica)]
    CATDB --> REPLICA
```

**Reading the diagram**

- The edge absorbs static content, images and part of the catalog responses.
- The catalog is read massively; it supports a cache and replicas.
- Search has its own index, fed asynchronously. A product write is not immediately visible in search.
- Stock and payment are **not** served from a cache as the source of truth.
- The order writes into an outbox to publish an event without losing the link with the transaction.
- The payment provider is an external system: you need timeouts, idempotent retries and a webhook.

### 1.4 Patterns used

| Pattern | Where it appears | Sheet |
|---|---|---|
| Horizontal scaling | Stateless applications behind the load balancer | `CATALOG.md` §1.2 |
| Load balancing | API entry, request distribution | §1.3 |
| Stateless service | Externalized sessions and cart | §1.4 |
| Index | Catalog, orders, search | §2.1 |
| Read replicas | Catalog and analytical reads | §2.5 |
| Partitioning | Orders by date, catalog by category | §2.6 |
| CQRS | Order write vs tracking projections | §2.9 |
| Cache-aside | Product pages, categories | §3.1 |
| TTL and invalidation | Price, availability, content | §3.3, §3.4 |
| CDN | Images, assets, public responses | §3.6 |
| Message queues | Email, fulfillment, analytics | §4.1 |
| Outbox | Atomic order + event | §4.4 |
| Idempotency | Payment, order creation, webhook | §4.6 |
| Rate limiting and load shedding | Checkout protection | §6.5 |
| Multi-region | Continuity and latency | §6.8 |
| Modular monolith | Reasonable first version | §8.1 |
| Microservices | Extraction only if measured | §8.4 |
| Blue/green and canary | Checkout deployment | §13.3, §13.4 |
| Logs, metrics, traces | End-to-end tracking | §12.1 to §12.3 |

**Pattern sources**: [S1] notably covers timeouts and retries, idempotency, load shedding, queue backlogs and dependency isolation. The exact titles are shown on the Builders' Library index; the dates are not.

### 1.5 Hard choices and why

1. **Modular monolith or microservices?**

   The reflex "e-commerce = microservices" is wrong at the start. A modular monolith with clear domain boundaries is enough as long as the team is small and the single deployment does not block. Uber describes in [S7] the real cost of microservices: about 2,200 critical services, 70 domains, a service half-life of 1.5 years, and investigations that span 50 services and 12 teams. It is not a starting point; it is an answer to an organization and a scale. **Trade-off**: the monolith is simpler to measure and deploy; it becomes a bottleneck when one part must scale or be deployed separately. You then extract the measured part, not the whole architecture.

2. **Must stock be strongly consistent?**

   Yes, to avoid overselling. A stock cache that answers "available" while the database no longer is, is a costly lie. The right building block is often an **atomic constraint in the database** (`UPDATE ... WHERE stock >= n`), a reservation with a time to live, then a release if the payment fails. **Trade-off**: you sometimes accept underselling (refusing a sale while stock remained) rather than overselling. It is a business choice, not a technical detail.

3. **Must search be fresh?**

   Not to the point of blocking checkout. You index asynchronously via an outbox or CDC. A product may take a few seconds to appear. **Trade-off**: an asynchronous index introduces a lag. You have to measure it and decide which lag is acceptable for the business: newness, out-of-stock, price.

4. **How do you absorb the peak?**

   Pre-warm capacity, queue what can wait, and **load-shed** what is less important. A waiting room can be the right answer for an extreme launch, but it changes the experience. **Trade-off**: autoscaling alone is not enough if startup is slow or the database saturates. Shopify describes load tests and game days from spring [S2]: preparation is a building block in its own right.

5. **Multi-region: active-active or local region?**

   The catalog and media replicate well. Stock and payment are much harder: the same unit of stock must not be sold in two regions without arbitration. **Trade-off**: active-active reduces latency and improves availability, but adds conflicts and resolution rules. Many systems start with a write region and read replicas.

6. **Do you need a cache for price?**

   A price can change; a poorly invalidated cache displays a wrong price. A product page can tolerate a few seconds of lag; a checkout cannot. **Trade-off**: short, versioned cache, with explicit invalidation. The cache is acceptable only if the expiration duration is an assumed business choice.

### 1.6 Reproduce on the lab machine

Without installing anything now, here are the experiments to do later, in order:

1. **Baseline**: a NestJS catalog module + PostgreSQL, 100,000 products. `k6` test on reads. Record p50, p95, p99, throughput, database CPU, connections.
2. **Index**: add the index that serves the slow query. Replay the same load. Has the bottleneck moved?
3. **Cache**: add Redis in front of the product pages. Measure the hit rate, the database load and stale reads after a write.
4. **Checkout**: simulate two buyers on the last item. Check the stock constraint and idempotency. Count oversells and duplicates.
5. **PSP failure**: add `toxiproxy` between the API and a fake provider. Measure timeouts, retries and blocked orders.
6. **Queue**: move email and fulfillment into a queue with an outbox. Measure the request latency and the age of the oldest message.

**Decision criterion**: the next building block is only added if the previous measurement shows that it handles the bottleneck. A cache added "for later" without invalidation is debt, not an optimization.

### 1.7 Sources

- **[S1]** Amazon Builders' Library, article index, consulted on 12/01/2026: <https://aws.amazon.com/builders-library/>. Publication dates are not shown on the index.
- **[S2]** Shopify Engineering, "How we prepare Shopify for BFCM", November 20, 2025: <https://shopify.engineering/bfcm-readiness-2025>.
- **[S3]** Shopify, press release "Shopify Merchants Achieve Record-Breaking $14.6 Billion in Black Friday-Cyber Monday Sales", December 2, 2025: <https://www.shopify.com/investors/press-releases/shopify-merchants-achieve-record-breaking-14-6-billion-in-black-friday-cyber-monday-sales>.
- **[S4]** Amazon, press release "Amazon Prime Day 2025 Delivers Record Sales and Savings in Expanded Four-Day Shopping Event", July 12, 2025: <https://press.aboutamazon.com/2025/7/amazon-prime-day-2025-delivers-record-sales-and-savings-in-expanded-four-day-shopping-event>.

---

## 2. Ride-hailing type Uber / Yango: geolocation and real-time dispatch

### 2.1 Requirements

**Functional**

- Receive driver positions continuously.
- Find the drivers near a point, with a radius and filters.
- Dispatch a request to a driver, with acceptance or refusal.
- Compute an ETA and a dynamic price.
- Track the trip state: requested, accepted, en route, in progress, completed, cancelled.
- Collect payment and manage receipts.

**Non-functional**

- Dispatch must be fast and **never assign the same trip twice**.
- Positions arrive in very large numbers; writing all of them to the primary database is often impossible.
- Cities are hotspots: a very dense cell can saturate a shard.
- The system must remain usable if a node, a shard or a zone fails.
- Location is personal data: it must be minimized and protected.

**What breaks first**

1. The "who is nearby?" search if it scans the whole table.
2. Matching if the locks are not atomic.
3. The hot shard of a large city.
4. Position ingestion if each point becomes a SQL write.

### 2.2 Public figures

| Figure | Value | Context | Source |
|---|---:|---|---|
| H3 base cells | 122 | world grid | [S5] |
| H3 resolutions | 16 | from coarsest to finest | [S5] |
| Area of a fine cell | about 1/7 of the parent cell | at each resolution | [S5] |
| H3 pentagons | 12 | at the vertices of the icosahedron | [S5] |
| H3 identifier | 64 bits | cell index | [S5] |
| CPU reduction of the hottest host with Shard Manager | 38% | first Cadence service | [S6] |
| Ratio of hot host / average host | about 2.3× before, 1.4× after | same service | [S6] |
| Reduction in number of hosts | about 40% | same service | [S6] |
| Shard Manager service traffic | billions of requests every day | at Uber | [S6] |
| Critical Uber microservices | about 2,200 | DOMA architecture | [S7] |
| Uber domains | 70 | service grouping | [S7] |
| Half-life of an Uber microservice | 1.5 years | 50% churn | [S7] |
| Uber trips in Q3 2025 | 3.5 billion | investor press release | [S8] — **not verified directly** (HTTP 403) |
| Uber monthly active consumers | 189 million | investor press release | [S8] — **not verified directly** (HTTP 403) |

**Important note**: Yango does not publish, in the sources verified here, an equivalent engineering blog. The case is therefore documented with Uber, and the title "type Uber/Yango" designates the product category, not a statement about Yango's internal architecture.

### 2.3 Simplified architecture

```mermaid
flowchart LR
    DRV[Driver app] -->|GPS positions| ING[Position ingestion]
    RID[Passenger app] -->|request| DISP[Dispatch]
    ING --> KAFKA[(Kafka)]
    KAFKA --> GEO[H3 geospatial index]
    KAFKA --> ETA[ETA and traffic]
    KAFKA --> AGG[Supply and demand aggregates]
    DISP --> GEO
    DISP --> MATCH[Matching and scoring]
    MATCH --> LEASE[Lock or lease]
    LEASE --> TRIP[(Trip state)]
    TRIP --> NOTIF[Notifications]
    TRIP --> PAY[Payment]
    GEO --> HOT[(Hot cache)]
    MATCH --> SHARD[Shard Manager and ownership]
    SHARD --> ETCD[(etcd)]
    AGG --> PRICING[Dynamic pricing]
    PRICING --> DISP
```

**Reading the diagram**

- Positions do not go directly into the trip database. They pass through a stream (Kafka) and a geospatial index.
- Matching reads the neighboring cells (`kRing`) and filters by real distance, availability, rating, etc.
- Assignment uses a **lease** or a conditional write so that only one driver wins.
- Shard Manager does not process requests; it decides **who owns which shard** and the clients route directly to the owner.
- etcd keeps the ownership state and leader election.

### 2.4 Patterns used

| Pattern | Where it appears | Sheet |
|---|---|---|
| Horizontal scaling | Stateless dispatch and ingestion | `CATALOG.md` §1.2 |
| Stateless service | Dispatch API | §1.4 |
| Sharding | Trips and matching by city or region | §2.7 |
| Consistent hashing | Old Ringpop distribution, shards | §2.8 |
| Geospatial | H3, cells, `kRing` | §2.14 |
| Cache-aside | Last position, hot drivers | §3.1 |
| Message queues | Position and event streams | §4.1 |
| Log streaming | Real-time aggregates | §4.3 |
| Consensus | etcd, leader election | §5.2 |
| Distributed locks | Assignment of a trip | §5.3 |
| Timeouts and retries | Dispatch calls, offers | §6.1, §6.2 |
| Rate limiting | Protection per city and per client | §6.5 |
| WebSocket | Real-time trip tracking | §7.4 |
| Real-time geolocation | Index and proximity queries | §9.3 |
| Leader election | Shard Manager, ownership | §A.1 |
| Request coalescing | Group reads of the same zone | §A.9 |

### 2.5 Hard choices and why

1. **Which geospatial index?**

   PostGIS with a GiST index is the simplest to start: you stay in PostgreSQL, you measure, and you see whether that is enough. H3 is a hierarchical hexagonal grid: each cell has the same type of neighbor, which simplifies radii and aggregates. Uber uses it for pricing and dispatch [S5]. S2 is the other main family, with cells on a sphere. **Trade-off**: PostGIS is more flexible for polygons and joins; H3 is simpler for aggregates and radii. You do not choose without measuring the number of candidates read and the rate of results missed at the boundary.

2. **How do you guarantee that a trip is assigned to only one driver?**

   You need an atomic operation: conditional write, lease with expiration, or short transaction. The network can delay a response; the client can retry. The offer must therefore be **idempotent** and the acceptance must be verified. **Trade-off**: a strong lock protects against double assignment but adds latency and a contention point. A weaker lease is more available but requires expiration management.

3. **Should shards be distributed at random or by load?**

   A hash ring distributes the **number** of shards, not their **load**. A dense city can have a very hot shard. Uber describes Shard Manager: applications report their load, the service decides placement, and ownership is explicit [S6]. Public result: 38% less CPU on the hottest host and about 40% fewer hosts. **Trade-off**: a ring is simple and without a central service; an explicit manager is more complex but lets you move load and exploit the cluster.

4. **Should every GPS position be written to the database?**

   No, in most cases. You keep the last position in a cache or a hot index, and you write the history in a stream, aggregated, for analysis and billing. **Trade-off**: you lose the ability to run an arbitrary SQL query on each point. You gain throughput and accept a delay on the history.

5. **How do you handle cell boundaries?**

   A proximity query reads the cell and its neighbors (`kRing`). A boundary cell may miss a point located just across the border. **Trade-off**: reading more neighbors increases the candidates; reading fewer risks missing a driver. You have to measure the rate of missed results.

6. **How do you compute the ETA?**

   The road graph and traffic change continuously. A precomputed calculation is fast but may be wrong; a dynamic calculation is more accurate but more costly. **Trade-off**: precompute the main roads, dynamically update dense areas, and measure the ETA error per city.

### 2.6 Reproduce on the lab machine

1. **Geospatial index**: insert 100,000 points. Compare an "all points" query with a PostGIS GiST query and a query by H3 cell. Measure p95, candidates read, missed results.
2. **Ingestion**: simulate 1,000 drivers sending a position every second. Measure the throughput, the latency and the cache size. Write the history in batches, not one query per point.
3. **Dispatch**: two passengers request at the same time. Test a conditional write and a lease. Count double assignments.
4. **Hot shard**: create a city with 80% of the drivers. Measure the imbalance. Move part of the shards and compare.
5. **Network latency**: add `toxiproxy` between dispatch and the index. Measure timeouts and retries.

**Decision criterion**: a shard or a shard manager is added only if the actual distribution is bad and the hottest host limits throughput. A theoretical sharding without measurement is debt.

### 2.7 Sources

- **[S5]** Uber Engineering, "H3: Uber's Hexagonal Hierarchical Spatial Index", June 27, 2018: <https://www.uber.com/blog/h3/>.
- **[S6]** Uber Engineering, "Introducing Shard Manager", November 11, 2026: <https://www.uber.com/blog/introducing-shard-manager/>.
- **[S7]** Uber Engineering, "Introducing Domain-Oriented Microservice Architecture", July 23, 2020: <https://www.uber.com/blog/microservice-architecture/>.
- **[S8]** Uber, "Uber Announces Results for Third Quarter 2025", November 4, 2025: <https://investor.uber.com/news-events/news/press-release-details/2025/Uber-Announces-Results-for-Third-Quarter-2025/>. **Not verified directly**: the page returned HTTP 403 to the bot. The trip and MAPC figures are therefore not used as main evidence.

---

## 3. Video streaming type Netflix / YouTube

### 3.1 Requirements

**Functional**

- Ingest a source file or a live stream.
- Produce several qualities (bitrate ladder) and several formats.
- Split into segments and publish playlists.
- Serve the content as close as possible to the user.
- Manage rights (DRM), subtitles, languages.
- Recommend and display a catalog.
- Measure playback quality: startup, rebuffering, quality change.

**Non-functional**

- The dominant cost is **bandwidth**, not compute.
- Startup must be fast and playback must not stutter.
- The player must adapt to the network: throughput, mobility.
- The catalog and metadata are read much more than videos are written.
- The system must handle a large number of simultaneous viewers and peaks: release of a series, live event.

**What breaks first**

1. The origin if everyone downloads from a single place.
2. Storage if all qualities are kept forever.
3. The player if the bitrate ladder is poorly chosen.
4. Live if the segment latency is too high.

### 3.2 Public figures

| Figure | Value | Context | Source |
|---|---:|---|---|
| Netflix paid subscriptions | more than 325 million | end of 2025 | [S10] |
| Netflix global audience | approaching one billion people | company estimate | [S10] |
| Hours viewed in the second half of 2025 | 96 billion | Netflix | [S10] |
| Netflix revenue 2025 | USD 45.2 billion | year 2025 | [S10] |
| Netflix data centers | 60+ | for Open Connect | [S9] |
| Partner access providers | more than 1,000 | Open Connect | [S9] |
| HLS version described | version 7 | RFC 8216 | [S11] |
| HLS RFC date | August 2017 | RFC 8216 | [S11] |

**What these figures do not say**

- The 325 million subscriptions are not 325 million simultaneous plays. The concurrency peak is much lower than the total.
- The 96 billion hours are an engagement measure, not a network throughput.
- Open Connect talks about 60+ **Netflix** data centers and more than 1,000 partner ISPs; that does not mean 60+ different CDNs.

### 3.3 Simplified architecture

```mermaid
flowchart LR
    SRC[Video source] --> ENC[Encoding and transcoding]
    ENC --> LADDER[Bitrate ladder]
    LADDER --> PACK[HLS and DASH packaging]
    PACK --> OBJ[(Object storage)]
    OBJ --> ORIGIN[Origin]
    ORIGIN --> OCA[CDN and edge appliances]
    OCA --> PLAYER[Player]
    META[(Metadata and catalog)] --> PLAYER
    DRM[DRM] --> PLAYER
    RECO[Recommendation] --> PLAYER
    PLAYER --> TEL[Playback telemetry]
    TEL --> OBS[Metrics and alerts]
```

**Reading the diagram**

- Encoding produces several versions: low, medium, high, sometimes per title or per scene.
- Packaging splits into segments and writes HLS or DASH playlists. The player chooses the variant according to its bitrate.
- Object storage keeps the segments; the origin serves them; the CDN or the appliances bring them closer to the user.
- Netflix Open Connect goes further: appliances are installed at ISPs, with peering and overnight filling [S9].
- Telemetry is essential: without it, you do not know whether the problem comes from encoding, the CDN or the user's network.

### 3.4 Patterns used

| Pattern | Where it appears | Sheet |
|---|---|---|
| CDN | Segment distribution | `CATALOG.md` §3.6 |
| Cache | Edge appliance, HTTP cache | §3.1 |
| Message queues | Asynchronous encoding | §4.1 |
| Log streaming | Playback event processing | §4.3 |
| Object storage | Segments and masters | §2.11 (concepts) |
| Time series | Quality metrics | §2.13 |
| Adaptive streaming | HLS and DASH, bitrate variants | §9.5 |
| Observability | Startup, rebuffering, errors | §12.1 to §12.3 |
| Containers | Encoders and services | §13.1 |

### 3.5 Hard choices and why

1. **CDN or single origin?**

   Video is a **distribution** problem. A central origin costs bandwidth and adds latency for distant users. Open Connect shows the extreme: appliances at ISPs, peering, and proactive filling [S9]. **Trade-off**: a CDN reduces latency and origin cost, but adds a cache to purge, security rules and a provider dependency. For a small project, a local cache in front of a file server is enough to understand the mechanism.

2. **How many qualities to encode?**

   More variants give better adaptation, but more storage, more compute and more packaging complexity. **Trade-off**: a simple ladder, for example 360p, 720p and 1080p, is enough to learn. Encoding per title or per scene is an optimization to measure, not a prerequisite.

3. **HLS or DASH?**

   HLS is very compatible: Apple, browsers, devices. DASH is an open standard, used by many players. **Trade-off**: supporting both multiplies packaging and testing. You choose according to target devices, not fashion.

4. **Live or VOD?**

   Live imposes short segments, a DVR window, controlled latency and outage management. VOD can afford longer segments and deferred encoding. **Trade-off**: a short segment reduces latency but increases the number of requests and sensitivity to loss. A long segment is more robust but slower to start.

5. **DRM or not?**

   A multi-platform DRM is complex and costly. For a learning project, simple encryption or no DRM is enough. **Trade-off**: content protection is a business need; it must not be added "just in case" without understanding keys, licenses and devices.

6. **Recommendation in the playback path?**

   No. The recommendation can be slow or unavailable; it must not prevent playback. It is loaded on the side. **Trade-off**: an asynchronous recommendation can be stale, but it does not break playback.

### 3.6 Reproduce on the lab machine

1. **Encoding**: with `ffmpeg`, produce three qualities and HLS segments of a few seconds. Measure the encoding time and the size.
2. **Playback**: serve the segments with a local server and a cache. Measure the startup time, the number of requests and rebuffering under bandwidth limitation.
3. **Cache**: purge a segment and measure the propagation delay. Compare a local cache and a direct origin.
4. **Quality**: degrade the network with `toxiproxy` and check that the player changes variant.
5. **Cost**: compute the bandwidth needed for N simultaneous viewers at a given bitrate. This is often the real bottleneck.

**Decision criterion**: a CDN or an appliance is added only if the origin or the bandwidth becomes the measured bottleneck. For a small catalog, a local cache and a good bitrate ladder are enough.

### 3.7 Sources

- **[S9]** Netflix Open Connect, official page, consulted on 12/01/2026: <https://openconnect.netflix.com/en/>.
- **[S10]** Netflix, fourth-quarter 2025 shareholder letter, January 20, 2026, PDF: <https://s22.q4cdn.com/959853165/files/doc_financials/2025/q4/FINAL-Q4-25-Shareholder-Letter.pdf>. **PDF accessible**; the text was not extracted locally by `webfetch`, the figures were cross-checked with the indexed text excerpt of the same PDF.
- **[S11]** RFC 8216, "HTTP Live Streaming", August 2017: <https://www.rfc-editor.org/rfc/rfc8216.html>.
- **[S12]** DASH Industry Forum, official page, consulted on 12/01/2026: <https://dashif.org/>.

---

## 4. Video conferencing type Zoom

### 4.1 Requirements

**Functional**

- Multi-participant audio and video.
- Screen sharing.
- Text chat during the meeting.
- Recording.
- Signaling: create, join, leave, invite.
- Disconnection and resumption management.

**Non-functional**

- The perceived latency must stay low, on the order of a hundred milliseconds for interaction.
- The system must tolerate packet loss and jitter.
- Media must go through the most direct path possible.
- Participants must be routed to the nearest data center.
- The service must remain available if a zone fails.
- Security, encryption, identity and authorization are part of the product.

**What breaks first**

1. The media server if all streams pass through an MCU that transcodes.
2. The network if you use TCP where UDP is possible.
3. Routing if a distant participant is sent to a faraway data center.
4. Signaling if the WebSocket connections are not distributed.

### 4.2 Public figures

| Figure | Value | Context | Source |
|---|---:|---|---|
| Zoom meeting availability | 99.9% | availability objective | [S15] |
| Zoom excess capacity | 50% | in all infrastructure layers | [S15] |
| Zoom RTO | objective under 5 minutes | disaster recovery | [S15] |
| Zoom RPO | objective with no data loss | multi-zone replication | [S15] |
| Supported packet loss | up to about 45% | sessions maintained, audio prioritized | [S15] |
| WebRTC version | RFC 8825, January 2021 | overview | [S14] |

**What these figures do not say**

- RTO and RPO are **objectives**, not contractual guarantees. Zoom specifies this in the document.
- "50% excess capacity" does not mean that each meeting uses 50% of margin; it is a global margin.
- Supported packet loss does not mean that quality is perfect at 45% loss; audio is prioritized and video degrades.

### 4.3 Simplified architecture

```mermaid
flowchart LR
    A[Client A] <-->|SRTP media| SFU[SFU or MMR]
    B[Client B] <-->|SRTP media| SFU
    C[Client C] <-->|SRTP media| SFU
    A -->|signaling| SIG[Signaling]
    B -->|signaling| SIG
    C -->|signaling| SIG
    SFU --> REC[Recording]
    SFU --> ZC[Zone controller]
    ZC --> GCC[Global controller]
    A -.->|hard NAT| TURN[TURN]
    B -.->|hard NAT| TURN
```

**Reading the diagram**

- Clients exchange signaling, offer/answer and ICE candidates, via HTTPS or WebSocket.
- Media goes through an SFU (Selective Forwarding Unit): the server does not mix, it **forwards** the streams. This is less costly than an MCU that decodes and re-encodes.
- If there are only two participants, Zoom can use a peer-to-peer connection [S15].
- TURN relays the media when NAT or the firewall prevents a direct connection.
- The zone controllers and the global controller balance resources and handle failures.

### 4.4 Patterns used

| Pattern | Where it appears | Sheet |
|---|---|---|
| Stateless service | Signaling and API | `CATALOG.md` §1.4 |
| Autoscaling | Meeting zones | §1.5 |
| Timeouts | Establishment and recovery | §6.1 |
| Multi-region | Geographic routing, active-active | §6.8 |
| WebSocket | Signaling and events | §7.4 |
| Presence | Participants, mute, raised hand | §9.2 |
| WebRTC SFU and MCU | Multi-participant media | §9.4 |
| Security | Encryption, identity, authorization | §11.1, §11.2 |
| Metrics | Quality, loss, jitter, MOS | §12.2 |
| Traces | Establishment path | §12.3 |

### 4.5 Hard choices and why

1. **Peer-to-peer, SFU or MCU?**

   Peer-to-peer is excellent for two participants: no media server, minimal latency. The SFU is the right trade-off for groups: it forwards streams without decoding them. Zoom describes subscription-based switching, without transcoding or mixing on the server side [S15]. The MCU decodes and mixes: it produces a single stream per participant, but costs a lot of CPU and limits scale. **Trade-off**: the SFU consumes bandwidth, one stream per receiver; the MCU consumes CPU. You choose according to the number of participants and the hardware.

2. **UDP or TCP?**

   Real time prefers UDP: a packet loss does not block the following ones. TCP can create cascading delays. Zoom uses UDP when it is available, with a TCP/TLS fallback in restrictive networks [S15]. **Trade-off**: UDP can be blocked by some networks; you need a fallback plan and a TURN.

3. **How do you tolerate packet loss?**

   Adaptive codec, multiple streams, audio priority, adjustment of resolution and frame rate. **Trade-off**: you cannot guarantee video quality at 45% loss; you guarantee that the session remains usable and that audio gets through.

4. **Where do you place the media servers?**

   As close as possible to users, with geographic routing and active-active zones. **Trade-off**: multiplying zones reduces latency but increases cost and consistency complexity. A zone failure must be able to move new sessions, but ongoing sessions may require reconnection.

5. **Can an SFU be made stateless?**

   No at the media connection level. You can externalize presence, routing and authentication, but not the stream itself. **Trade-off**: you have to accept stateful servers and plan for drain, recovery and reserve capacity.

### 4.6 Reproduce on the lab machine

1. **Two clients**: an open-source SFU server, two browsers, one room. Measure the establishment time and the latency.
2. **Loss**: add `toxiproxy` or a loss check between a client and the SFU. Observe the audio and video degradation.
3. **Three clients**: compare peer-to-peer and SFU. Measure the bandwidth per client.
4. **Routing**: simulate two zones with different latencies. Check that the client is routed to the nearest zone.
5. **Recovery**: cut a zone and measure the recovery time.

**Decision criterion**: an SFU is added only if peer-to-peer cannot handle the number of participants. A second zone is added only if measured latency or availability requires it.

### 4.7 Sources

- **[S13]** WebRTC, official page, consulted on 12/01/2026: <https://webrtc.org/>.
- **[S14]** RFC 8825, "Overview: Real-Time Protocols for Browser-Based Applications", January 2021: <https://www.rfc-editor.org/rfc/rfc8825.html>.
- **[S15]** Zoom, "Business Continuity and Disaster Recovery Whitepaper", page consulted on 12/01/2026, publication date not shown: <https://library.zoom.com/admin-corner/architecture-and-design/bcdr-whitepaper>.
- **[S16]** RFC 6455, "The WebSocket Protocol", December 2011: <https://www.rfc-editor.org/rfc/rfc6455.html>.

---

## 5. Chat type Discord / WhatsApp

### 5.1 Requirements

**Functional**

- Direct and group messages.
- Persistent history and search.
- Presence: online, typing.
- Attachments.
- Notifications.
- Synchronization after a disconnection.
- End-to-end encryption for some products.

**Non-functional**

- Message writes are numerous and regular.
- Reads are highly random: a small server and a very large server do not have the same profile.
- The order of messages in a channel must be stable.
- Hot partitions must not bring down the whole cluster.
- Fan-out to clients must handle millions of connections.
- The read latency of a historical message must stay bounded.

**What breaks first**

1. The partition key if a channel becomes too large.
2. Reads if each message triggers a random query.
3. Fan-out if each message is copied for each subscriber.
4. The cache if an `@everyone` announcement creates a stampede.

### 5.2 Public figures

| Figure | Value | Context | Source |
|---|---:|---|---|
| Messages stored by Discord in 2017 | 100 million | before the Cassandra migration | [S18] |
| Messages per day on Discord in 2017 | 120+ million | at the article date | [S18] |
| Discord Cassandra nodes in 2017 | 12 | message cluster | [S18] |
| Compressed data per node | about 1 TB | Cassandra in 2017 | [S18] |
| Discord Cassandra nodes in early 2022 | 177 | message cluster | [S17] |
| ScyllaDB nodes after migration | 72 | message cluster | [S17] |
| Disk per ScyllaDB node | 9 TB | versus about 4 TB per Cassandra node | [S17] |
| Cassandra historical read p99 | 40 to 125 ms | before migration | [S17] |
| ScyllaDB historical read p99 | 15 ms | after migration | [S17] |
| Cassandra insert p99 | 5 to 70 ms | before migration | [S17] |
| ScyllaDB insert p99 | 5 ms | after migration | [S17] |
| Migration throughput | up to 3.2 million messages per second | migration to ScyllaDB | [S17] |
| Slack Flannel simultaneous connections | 4 million at peak | edge cache | [S19] |
| Slack Flannel client requests | 600,000 per second | edge cache | [S19] |
| Reduction of Slack startup payload | 7× for a team of 1,500 users | with Flannel | [S19] |
| Reduction of Slack startup payload | 44× for a team of 32,000 users | with Flannel | [S19] |

### 5.3 Simplified architecture

```mermaid
flowchart LR
    C1[Client 1] <-->|WebSocket| GW[Real-time gateway]
    C2[Client 2] <-->|WebSocket| GW
    C3[Client 3] <-->|WebSocket| GW
    GW --> MSG[Message service]
    MSG --> DS[Data service]
    DS --> DB[(Partitioned messages)]
    DS --> CACHE[(Hot cache)]
    MSG --> FAN[Fan-out and pub-sub]
    FAN --> GW
    MSG --> IDX[(Search index)]
    MSG --> OBJ[(Object storage)]
    PRES[Presence] --> GW
```

**Reading the diagram**

- The gateway keeps the WebSocket connections. It is the entry point of real time.
- The message service writes to a data service, which applies the partition key and possibly coalescing.
- The message table is partitioned by channel and by time window. The messages of a channel are contiguous on disk.
- Fan-out sends the message to subscribers. For large channels, you must avoid copying the message for each user.
- Search is a separate index, fed asynchronously.
- Attachments go into object storage, not into the message database.

### 5.4 Patterns used

| Pattern | Where it appears | Sheet |
|---|---|---|
| Partitioning | Messages by channel and window | `CATALOG.md` §2.6 |
| Consistent hashing | Routing of data services | §2.8 |
| NoSQL databases | Cassandra then ScyllaDB | §2.11 |
| Cache-aside | Recent messages, metadata | §3.1 |
| Stampede | `@everyone` announcement | §3.5 |
| Pub/sub | Fan-out to clients | §4.2 |
| Log streaming | Event stream | §4.3 |
| Backpressure | Gateway and data services | §4.9 |
| Rate limiting | Message sending | §6.5 |
| WebSocket | Persistent connections | §7.4 |
| WebSocket at large scale | Millions of connections | §9.1 |
| Presence | Online, typing | §9.2 |
| Request coalescing | A single read for several clients | §A.9 |
| Write and read fan-out | Delivery choice | §A.13 |

### 5.5 Hard choices and why

1. **Which partition key?**

   Discord partitions by `channel_id` and by **time bucket**. A bucket that is too large creates a heavy partition; too small, it multiplies the requests. The 2017 article explains that the cluster imported partitions larger than 100 MB; Discord chose about 10 days of messages per bucket to stay under that limit [S18]. **Trade-off**: the partition key is structural. Changing it later is a heavy migration.

2. **Cassandra, ScyllaDB or something else?**

   Cassandra is an AP choice, availability and partition tolerance, with fast writes and more costly reads. Discord migrated to ScyllaDB to eliminate garbage collector pauses and improve reverse reads [S17]. **Trade-off**: a Cassandra-compatible database reduces the migration, but performance and operations change. The choice depends on real reads, not the theoretical model.

3. **Fan-out at write or at read?**

   At write, each message is copied into each subscriber's inbox: fast read, costly write. At read, the feed is assembled at request time: simple write, heavier read. **Trade-off**: large channels and celebrities make write fan-out dangerous. A hybrid model is often necessary.

4. **How do you avoid hot partitions?**

   Discord describes very active channels that hit a single partition. It added data services in Rust with **request coalescing** and routing by consistent hash, so that a single database request serves several clients [S17]. **Trade-off**: coalescing adds a service and a wait latency. It does not remove the hot partition; it makes it tolerable.

5. **How do you guarantee order?**

   A sorted identifier, Snowflake, makes it possible to sort messages within a channel. The global order between channels generally has no meaning. **Trade-off**: a strictly ordered global identifier is a bottleneck; a per-channel identifier is simpler.

6. **End-to-end encryption or server search?**

   End-to-end encryption protects the content, but the server cannot index or moderate the plaintext text. **Trade-off**: you have to choose between some server features and confidentiality. It is not a neutral technical choice.

### 5.6 Reproduce on the lab machine

1. **Partition**: create a message table with `(channel_id, bucket, message_id)`. Load several channels, including a very active one. Measure recent and historical reads.
2. **Bucket**: compare 1-day, 10-day and 30-day buckets. Measure the partition size and the latency.
3. **Coalescing**: simulate 1,000 clients reading the same channel at the same time. Measure the number of database requests with and without coalescing.
4. **Fan-out**: simulate a channel with 10,000 members. Compare fan-out at write and at read.
5. **Cache**: add a cache for the latest messages. Measure the hit rate and stale reads.

**Decision criterion**: a data service or a cache is added only if the measurement shows a hot partition or excess reads. Sharding messages without a read profile is a gamble.

### 5.7 Sources

- **[S17]** Discord, "How Discord Stores Trillions of Messages", March 6, 2023: <https://discord.com/blog/how-discord-stores-trillions-of-messages>.
- **[S18]** Discord, "How Discord Stores Billions of Messages", January 13, 2017: <https://discord.com/blog/how-discord-stores-billions-of-messages>.
- **[S19]** Slack Engineering, "Flannel: An Application-Level Edge Cache to Make Slack Scale", May 31, 2017, updated June 26, 2020: <https://slack.engineering/flannel-an-application-level-edge-cache-to-make-slack-scale/>.
- **[S16]** RFC 6455, "The WebSocket Protocol", December 2011: <https://www.rfc-editor.org/rfc/rfc6455.html>.

---

## 6. Real-time ML type conversational assistant

### 6.1 Requirements

**Functional**

- Receive a conversation and produce a response.
- Stream tokens as they are produced.
- Use tools: search, computation, API.
- Retrieve context (RAG).
- Manage history and sessions.
- Apply safety filters.

**Non-functional**

- **Time to first token** must be low.
- Throughput must be high to amortize GPU cost.
- GPU memory is the most constrained resource.
- The service must be multi-tenant and fair.
- Requests must be cancellable.
- The system must remain observable: latency, tokens per second, errors, cost.

**What breaks first**

1. GPU memory if the KV cache is poorly managed.
2. Batching if the server waits for the end of one generation to start another.
3. The GPU queue if long requests monopolize the workers.
4. Streaming if the client cannot keep up with the token throughput.

### 6.2 Public figures

| Figure | Value | Context | Source |
|---|---:|---|---|
| vLLM throughput gain vs HuggingFace Transformers | up to 24× | PagedAttention, public benchmarks | [S20] |
| vLLM throughput gain vs TGI | up to 3.5× | same benchmarks | [S20] |
| Wasted memory in existing systems | 60 to 80% | fragmentation and over-reservation | [S20] |
| Wasted memory with PagedAttention | less than 4% | only in the last block | [S20] |
| KV cache size for an LLaMA-13B sequence | up to 1.7 GB | a single sequence | [S20] |
| GPU reduction | 50% | LMSYS with vLLM | [S20] |
| Daily Chatbot Arena requests | 30,000 on average, 60,000 at peak | with vLLM | [S20] |
| Throughput gain with continuous batching | up to 23× | Anyscale, benchmark | [S21] |
| Gain vs naive batching | 8× | continuous batching | [S21] |

**What these figures do not say**

- The vLLM and Anyscale gains are **benchmarks** on given hardware and model. They do not necessarily reproduce on another GPU or another model.
- "50% fewer GPUs" for LMSYS does not mean 50% less cost for everyone.

### 6.3 Simplified architecture

```mermaid
flowchart LR
    U[Client] --> GW[API Gateway]
    GW --> AUTH[Auth and quotas]
    AUTH --> Q[Queue and scheduler]
    Q --> W1[Inference worker 1]
    Q --> W2[Inference worker 2]
    W1 --> GPU1[(GPU and KV cache)]
    W2 --> GPU2[(GPU and KV cache)]
    GW --> RAG[RAG and tools]
    RAG --> VDB[(Vector database)]
    RAG --> TOOLS[External tools]
    W1 -->|streaming tokens| GW
    W2 -->|streaming tokens| GW
    GW --> OBS[Metrics and traces]
```

**Reading the diagram**

- The gateway applies authentication, quotas and rate limits.
- The queue or the scheduler decides which worker takes the request. A simple FIFO queue is rarely enough: you need priorities, timeouts and sometimes preemption.
- Each worker keeps a KV cache in GPU memory. Cache paging avoids reserving the whole maximum length in advance.
- RAG and tools are separate calls; they must not block streaming.
- Tokens are returned as a stream, over SSE or WebSocket. The client can cancel.

### 6.4 Patterns used

| Pattern | Where it appears | Sheet |
|---|---|---|
| Message queues | Request scheduling | `CATALOG.md` §4.1 |
| Backpressure | Limit in-flight requests | §4.9 |
| Rate limiting | Quotas per tenant | §6.5 |
| Server-Sent Events | Token streaming | §7.5 |
| Inference | Model serving | §10.1 |
| Token streaming | Progressive response | §10.2 |
| GPU queues | Priorities and batches | §10.3 |
| RAG | Retrieved context | §10.4 |
| Semantic cache | Close responses | §10.5 |
| Observability | Latency, tokens per second, cost | §12.1 to §12.3 |

### 6.5 Hard choices and why

1. **Static or continuous batching?**

   Static batching waits until all sequences in the batch are finished: the GPU stays underused if lengths vary. Continuous batching inserts a new request as soon as a sequence finishes [S21]. It improves throughput and often the median latency. **Trade-off**: continuous batching complicates the scheduler and can increase queue latency if the batch is too aggressive.

2. **How do you manage the KV cache?**

   The KV cache is large, dynamic and unpredictable. A contiguous allocation of the maximum length wastes memory. PagedAttention splits the cache into non-contiguous blocks, like virtual memory [S20]. Waste drops below 4%. **Trade-off**: paging adds an indirection and complexity. It is essential when GPU memory is the bottleneck.

3. **Do you need a GPU queue or several models?**

   A small fast model for simple requests, a large model for complex requests: this is model routing. **Trade-off**: routing adds complexity and can degrade quality. It must be measured on real cases.

4. **How do you stream without blocking?**

   SSE is simple and enough for a server-to-client stream. WebSocket is useful if the client must also send events during generation. **Trade-off**: streaming keeps a connection open and consumes resources. You need timeouts, cancellation and a duration limit.

5. **RAG or fine-tuning?**

   RAG brings fresh context without retraining the model. Fine-tuning changes behavior, not instant knowledge. **Trade-off**: RAG adds an index, a search and a risk of stale context. Fine-tuning is expensive and updates slowly.

6. **How do you bill and limit?**

   By input and output tokens, by request, or by tenant. You must measure the real cost per request. **Trade-off**: a quota that is too strict protects the GPU but frustrates users; too laxist, it creates infinite queues.

### 6.6 Reproduce on the lab machine

Without a GPU, you can already measure scheduling and streaming with a fake model.

1. **Fake model**: a worker that sleeps a time proportional to the number of tokens. Measure the time to first token, the throughput and the queue latency.
2. **Queue**: compare FIFO, priority and concurrency limit. Measure the p99 of short requests when a long request arrives.
3. **Streaming**: serve tokens via SSE. Measure the first-token time and the perceived throughput.
4. **Backpressure**: saturate the queue and check that the gateway returns a clear error or slows down.
5. **If a small GPU is available later**: measure tokens per second, KV memory and latency with and without continuous batching.

**Decision criterion**: a scheduler or a semantic cache is added only if the measurement shows a queue or excessive compute cost. A poorly used GPU is not fixed with more GPUs.

### 6.7 Sources

- **[S20]** vLLM Blog, "vLLM: Easy, Fast, and Cheap LLM Serving with PagedAttention", June 20, 2023: <https://blog.vllm.ai/2023/06/20/vllm.html>.
- **[S21]** Anyscale, "How continuous batching enables 23x throughput in LLM inference while reducing p50 latency", June 22, 2023: <https://www.anyscale.com/blog/continuous-batching-llm-inference>.

---

## 7. Payments

### 7.1 Requirements

**Functional**

- Authorize, capture, refund, cancel.
- Keep a ledger of movements.
- Manage provider webhooks.
- Reconcile payments with statements.
- Detect fraud.
- Manage several currencies and payment methods.
- Provide an auditable history.

**Non-functional**

- Never charge the same order twice.
- Never lose a ledger movement.
- Stay available even if a provider is slow.
- Resist peaks and abuse.
- Minimize the PCI scope.
- Allow schema migration without interruption.

**What breaks first**

1. Payment duplicates if retries are not idempotent.
2. The ledger if a write is lost or applied twice.
3. The webhook if order or delivery is not guaranteed.
4. The migration if the schema changes under live load.

### 7.2 Public figures

| Figure | Value | Context | Source |
|---|---:|---|---|
| Total volume processed by businesses on Stripe in 2025 | USD 1,900 billion | +34% over 2024, about 1.6% of world GDP | [S27], [S28] |
| Businesses using Stripe | more than 5 million | directly or through platforms | [S28] |
| Link users | more than 200 million | payment method | [S28] |
| Subscriptions objects migrated by Stripe | hundreds of millions | online migration | [S25] |
| Types of rate limiters described by Stripe | 4 | request, concurrent, fleet, worker | [S24] |
| Idempotency key retention (API v1) | at least 24 hours | Stripe documentation | [S26] |
| Maximum length of an idempotency key | 255 characters | Stripe documentation | [S26] |

**What these figures do not say**

- USD 1,900 billion of volume does not mean 1,900 billion unit transactions nor a constant throughput.
- The four rate limiters are a Stripe choice at a given time, not a standard.
- The 24-hour retention of idempotency keys is a rule of API v1; API v2 has a different behavior.

### 7.3 Simplified architecture

```mermaid
flowchart LR
    M[Merchant] --> API[Payment API]
    API --> IDEM[(Idempotency keys)]
    API --> PAY[Payment service]
    PAY --> LEDGER[(Ledger)]
    PAY --> PSP[PSP or acquirer]
    PAY --> FRAUD[Anti-fraud]
    PAY --> VAULT[Vault and tokenization]
    PSP -->|webhook| WH[Webhooks]
    WH --> LEDGER
    PAY --> OUTBOX[(Outbox)]
    OUTBOX --> BROKER[(Broker)]
    BROKER --> RECON[Reconciliation]
    BROKER --> NOTIF[Notifications]
```

**Reading the diagram**

- The idempotency key is checked before any write. A request replayed with the same key returns the initial result.
- The ledger is the source of truth. You do not apply a balance cache as the main source.
- The PSP is external: you talk to it with timeouts, retries and a signed webhook.
- The outbox publishes the events after the commit. Reconciliation compares the ledger and the PSP statements.
- The vault or tokenization avoids storing the card number.

### 7.4 Patterns used

| Pattern | Where it appears | Sheet |
|---|---|---|
| Online schema migration | Stripe subscription migration | `CATALOG.md` §2.15 |
| Message queues | Webhooks, notifications | §4.1 |
| Outbox | Payment and event | §4.4 |
| Saga | Payment steps and compensation | §4.5 |
| Idempotency | Key on sensitive POSTs | §4.6 |
| Exactly-once, single effect | Ledger | §4.7 |
| Dead Letter Queue | Failed webhooks | §4.8 |
| Distributed transactions | Debit, credit, reconciliation | §5.4 |
| Retries with backoff | Unstable PSP | §6.2 |
| Rate limiting | API protection | §6.5 |
| Webhooks | PSP notifications | §7.6 |
| Secrets management | PSP keys, signatures | §11.3 |
| Multi-tenant | Merchant accounts | §11.4 |

### 7.5 Hard choices and why

1. **Exactly-once or idempotency?**

   End-to-end "exactly once" across several systems is a myth. You obtain a **single effect** with an idempotency key and a ledger that rejects duplicates. Stripe documents this behavior: a request replayed with the same key returns the initial response, and different parameters produce an error [S26]. **Trade-off**: you have to store the keys and the responses, define a retention duration, and manage parameter conflicts.

2. **Can the ledger be eventual?**

   No for the current balance. The ledger is the source of truth; it must be transactional and auditable. **Trade-off**: analytical views and notifications can be eventual, but not the accounting writes.

3. **Do you rate-limit requests or let them through?**

   A payment is critical: you do not want to lose a legitimate customer because of a rate limiter that is too strict. Stripe describes several limiters: requests per second, concurrent requests, fleet reservation, worker utilization [S24]. The goal is to protect the service, not to punish. **Trade-off**: a limiter that is too strict loses revenue; too laxist, it lets an incident saturate everyone.

4. **How do you migrate without downtime?**

   Stripe describes four phases: dual write, switch reads, switch writes, remove the old one [S25]. The backfill happens outside the critical path. **Trade-off**: several deployments, code that reads both formats, and continuous verification. The migration is longer but reversible.

5. **How do you reduce the PCI scope?**

   Do not store the card number. Use PSP-hosted fields, tokens and a vault. **Trade-off**: you depend on the PSP and its interface, but you greatly reduce risk and obligations.

6. **How do you manage webhooks?**

   Webhooks can arrive late, twice or out of order. You must verify the signature, deduplicate by event identifier, and reconcile. **Trade-off**: a lost webhook must be replayed; a duplicate webhook must not charge twice.

### 7.6 Reproduce on the lab machine

1. **Ledger**: two tables, debit and credit, with a transaction that refuses an inconsistent balance. Test a double debit.
2. **Idempotency**: an `idempotency_key` table with the response. Replay the same request and check that no second payment is created.
3. **Outbox**: write the payment and the event in the same transaction. A worker publishes the event. Cut the worker and check recovery.
4. **Webhook**: a fake PSP sends the same event twice. Check deduplication and the signature.
5. **Migration**: add a column, dual write, backfill, switch reads. Measure the time and the error rate.

**Decision criterion**: a saga or a broker is added only if the payment touches several services. A transactional monolith with an outbox is simpler and safer at the start.

### 7.7 Sources

- **[S24]** Stripe, "Scaling your API with rate limiters", March 30, 2017: <https://stripe.com/blog/rate-limiters>.
- **[S25]** Stripe, "Online migrations at scale", February 2, 2017: <https://stripe.com/blog/online-migrations>.
- **[S26]** Stripe, "Idempotent requests", living documentation, consulted on 12/01/2026, date not shown: <https://stripe.com/docs/api/idempotent_requests>.
- **[S27]** Stripe, "Stripe's 2025 annual letter", consulted on 12/01/2026: <https://stripe.com/annual-updates/2025>.
- **[S28]** Stripe, press release "Stripe publishes 2025 annual letter and announces tender offer...", February 24, 2026: <https://stripe.com/newsroom/news/stripe-2025-update>.
- **[S29]** PCI Security Standards Council, official page, consulted on 12/01/2026: <https://www.pcisecuritystandards.org/>.

---

## 8. Search

### 8.1 Requirements

**Functional**

- Full-text search with typo tolerance.
- Synonyms, languages, accents.
- Facets and filters.
- Sorting by relevance, price, popularity.
- Autocomplete.
- Indexing of new documents.
- Possible personalization.

**Non-functional**

- Search latency must stay low, even at very high QPS.
- The index must be able to grow without reindexing the whole corpus.
- Relevance is measured on a labeled query set.
- Indexing is asynchronous: a document may be visible with a slight delay.
- The system must be multi-tenant without leaks between tenants.

**What breaks first**

1. `LIKE '%word%'` on a large table.
2. The single index if documents change often.
3. Ranking if you confuse speed and relevance.
4. Multi-tenant if one tenant can see another's index.

### 8.2 Public figures

| Figure | Value | Context | Source |
|---|---:|---|---|
| Algolia searches on Cyber Weekend 2025 | 33.5 billion | Black Friday to Cyber Monday | [S30] |
| Algolia searches in November 2025 | 184 billion | +61.1% year over year | [S30] |
| Algolia peak on Black Friday 2025 | 119,680 requests per second | +17% year over year | [S30] |
| Algolia peak one week earlier | 118,374 requests per second | almost the same level | [S30] |
| Algolia searches on Black Friday 2025 | 9.3 billion | +40% year over year | [S30] |
| Algolia searches per year | more than 1.75 trillion | over the year | [S30] |
| Businesses using Algolia | more than 18,000 | 2025 announcement | [S30] |
| Algolia availability during the peak | more than 99.999% | 2025 announcement | [S30] |
| Shopify searches during BFCM | billions of queries | product search infrastructure | [S33] |
| Shopify ranking compute gain | 48% | TurboDSL engine | [S33] |
| Lucene version | 10.6.0 | announced on October 29, year not shown | [S31] |
| Latest visible OpenSearch version | 3.10 | November 17, 2026 | [S32] |

**What these figures do not say**

- A QPS of 119,680 at Algolia is a **global peak** on a hosted platform, not the throughput of a single client index.
- The 33.5 billion searches over a weekend say nothing about p99 latency nor result quality.
- The 48% gain at Shopify concerns the computation of ranking features, not end-to-end latency.

### 8.3 Simplified architecture

```mermaid
flowchart LR
    U[Client] --> QS[Search service]
    QS --> CACHE[(Query cache)]
    QS --> ENGINE[Search engine]
    ENGINE --> INV[(Inverted index)]
    ENGINE --> VEC[(Vector index)]
    DB[(Source database)] --> CDC[CDC or outbox]
    CDC --> IDX[Indexer]
    IDX --> ENGINE
    RANK[Ranking and ML] --> QS
    LOG[Clicks and queries] --> RANK
    QS --> SUG[Autocomplete]
```

**Reading the diagram**

- The source database remains the truth; the index is a specialized copy.
- CDC or the outbox feeds the indexer. You do not do fragile dual writing from the business service.
- The engine combines an inverted index, for words, and sometimes a vector index, for meaning. Both can be merged.
- The search service applies the filters, pagination and ranking.
- The query cache reduces the load for very frequent queries, but it must be invalidated or have a short TTL.
- Clicks and queries feed the evaluation of relevance.

### 8.4 Patterns used

| Pattern | Where it appears | Sheet |
|---|---|---|
| Full-text search | Inverted index, analysis | `CATALOG.md` §2.12 |
| CDC | Index feeding | §2.16 |
| Cache-aside | Frequent queries | §3.1 |
| Stampede | Very popular query after expiration | §3.5 |
| Message queues | Asynchronous indexing | §4.1 |
| Pagination | Results and cursors | §7.7 |
| Microservices | Separate search service | §8.4 |
| RAG and vector | Semantic search | §10.4 |
| Observability | Latency, click rate, relevance | §12.2 |

### 8.5 Hard choices and why

1. **Inverted or vector index?**

   The inverted index is precise on words, fast and explainable. The vector index captures meaning but can be more costly and less predictable. **Trade-off**: hybrid search combines both, but adds a model, an index and score fusion. You start with the inverted one, then measure the lack of recall.

2. **Which freshness?**

   Indexing in real time costs a lot. Batch indexing is simpler but delays visibility. **Trade-off**: CDC reduces the lag without blocking writes. You have to measure the delay between the commit and the search.

3. **Relevance or latency?**

   A heavy ranking model improves relevance but adds latency. A cascade "retrieve few, rank, rerank" is often the right trade-off. **Trade-off**: you cannot optimize both without measuring. A fast but irrelevant engine is a failure.

4. **One index per tenant or a shared index?**

   One index per tenant isolates better but costs more and complicates operations. A shared index with a tenant filter is simpler but risks a leak. **Trade-off**: security and cost are the two criteria. You isolate large tenants, share small ones with strict filters.

5. **How do you manage autocomplete?**

   A prefix index, a cache and a debounce are often enough. Personalized suggestions add complexity. **Trade-off**: autocomplete is in high demand and can create a peak. You have to limit it and cache it.

6. **How do you migrate a search engine?**

   Double index, dual write, result comparison, progressive switch. **Trade-off**: the migration is long and costly, but it avoids an outage. You measure relevance before and after.

### 8.6 Reproduce on the lab machine

1. **Baseline**: PostgreSQL with `LIKE '%word%'` on 100,000 documents. Measure p95 and the number of rows read.
2. **Inverted index**: add a PostgreSQL full-text index or a small engine, Meilisearch or Typesense. Compare latency and relevance.
3. **Freshness**: write a document, measure the delay before it is searchable.
4. **Cache**: add a cache for frequent queries. Measure the hit rate and the load.
5. **Relevance**: build 50 queries with the expected results. Measure recall and precision, not just latency.

**Decision criterion**: a separate search engine is added only if the database index is no longer enough or if relevance requires it. A fast engine without an evaluation set is a placebo.

### 8.7 Sources

- **[S30]** Algolia, press release "Algolia, Powers 33.5 Billion Searches During Cyber Weekend 2025", December 3, 2025: <https://www.algolia.com/about/news/algolia-powers-33-5-billion-searches-during-cyber-weekend-2025>.
- **[S31]** Apache Lucene, official page, consulted on 12/01/2026: <https://lucene.apache.org/>.
- **[S32]** OpenSearch Project Blog, index, consulted on 12/01/2026; latest visible article dated November 25, 2026: <https://opensearch.org/blog/>.
- **[S33]** Shopify Engineering, "Building world-class product search at Shopify", November 12, 2025: <https://shopify.engineering/world-class-product-search>.
- **[S34]** Elastic Blog, index, consulted on 12/01/2026: <https://www.elastic.co/blog>.

---

## 9. High-demand ticketing

### 9.1 Requirements

**Functional**

- Event catalog and seat map.
- Inventory of seats and categories.
- Temporary reservation, hold, with expiration.
- Payment and ticket issuance.
- Anti-bot and identity verification.
- Waiting room and fair queue.
- Refund and cancellation.

**Non-functional**

- The peak is very short and very intense: you must hold the sales opening.
- Two buyers must not get the same seat.
- The queue must be perceived as fair.
- Bots must not take all the stock.
- The system must remain degraded but usable if a dependency fails.
- Every sale must be auditable.

**What breaks first**

1. Stock if the lock is not atomic.
2. The entry if the peak exceeds capacity and everyone arrives at the same time.
3. The queue if it is not fair or if it leaks.
4. The payment if seats are locked for too long.

### 9.2 Public figures

| Figure | Value | Context | Source |
|---|---:|---|---|
| Verified visitors in a sale | 138,000 | a sale by an international artist | [S35] |
| Unreliable attempts | 3.2 million | in 3 h 30 | [S35] |
| Share of unreliable traffic | more than 95% | on that sale | [S35] |
| Requests refused with invite-only | 8.3 million | over 50+ sales | [S35] |
| Announced load reduction | 95% | on that sale | [S35] |
| Openings of the same link by a scalper | 31,325 | a single seat in the queue | [S35] |
| Daily Queue-it visitors | more than 100 million | average | [S36] |
| Database scaling savings | 37%+ | 2026 survey, 148 responses | [S36] |
| Accepted average wait | 53 minutes | limited-stock product | [S36] |
| Preference for a queue with information | 84% | rather than a crash | [S36] |

**What these figures do not say**

- The 138,000 verified visitors are not 138,000 buyers; not everyone buys.
- The 3.2 million unreliable attempts include bots, scalpers and uninvited visitors; it is not a number of unique users.
- The 95% load reduction is a measure of the load avoided on the customer's system, not a universal guarantee.

### 9.3 Simplified architecture

```mermaid
flowchart LR
    U[Buyer] --> EDGE[Edge and WAF]
    EDGE --> WR[Virtual waiting room]
    WR -->|admission token| TIX[Ticketing service]
    TIX --> INV[(Stock and seats)]
    TIX --> LOCK[Lock and reservation]
    LOCK --> INV
    TIX --> PAY[Payment]
    PAY --> ORD[(Orders)]
    TIX --> BOT[Anti-bot]
    WR --> Q[(FIFO queue or lottery)]
    ADMIN[Event team] --> WR
    ORD --> AUDIT[(Audit)]
```

**Reading the diagram**

- The waiting room is an **admission control**. It protects the downstream system and makes the wait explicit.
- The ticketing service only sees admitted visitors. It can therefore size its throughput.
- The reservation lock is short: you reserve a seat, pay, then confirm or release.
- Payment is an external call; it must not hold the lock indefinitely.
- Anti-bot acts before and during the queue: datacenter IPs, CAPTCHA, unique links, identity verification.
- The queue can be FIFO or a lottery for scheduled sales. Both are defensible; you have to choose and explain it.

### 9.4 Patterns used

| Pattern | Where it appears | Sheet |
|---|---|---|
| Autoscaling | Purchase services | `CATALOG.md` §1.5 |
| Partitioning | Events, seats | §2.6 |
| Cache-aside | Catalog, seat map | §3.1 |
| Message queues | Waiting room, notifications | §4.1 |
| Idempotency | Payment, reservation | §4.6 |
| Distributed locks | Reservation of a seat | §5.3 |
| Rate limiting and load shedding | Admission | §6.5 |
| Degradation | Degraded mode if payment is slow | §6.6 |
| Chaos engineering | Failure tests before opening | §6.9 |
| WebSocket | Position in the queue | §7.4 |
| Multi-tenant | Several events | §11.4 |
| Quota and fairness | Fairness between buyers | §A.12 |

### 9.5 Hard choices and why

1. **Increase capacity or add a waiting room?**

   A peak of a few minutes does not always justify an infrastructure sized for the annual peak. The waiting room is often cheaper and fairer. **Trade-off**: the waiting room adds a step, a risk of misconfiguration and a waiting experience. It must be tested and explained.

2. **FIFO or lottery?**

   FIFO is simple and predictable, but favors those who arrive early and fast bots. The lottery equalizes the chances for scheduled sales. Queue-it describes both: FIFO for peaks, randomization then FIFO for scheduled sales [S36]. **Trade-off**: the lottery is perceived as fairer by some, less predictable by others. The choice is also a communication choice.

3. **How long do you keep a seat reserved?**

   Too short: the payment fails and the buyer loses their seat. Too long: stock is blocked and others wait. **Trade-off**: a hold of a few minutes, with expiration and automatic release. You have to measure the conversion rate and the expiration rate.

4. **How do you block bots?**

   Multiply the layers: IP analysis, CAPTCHA, device fingerprint, unique links, identity verification, invitation. **Trade-off**: each layer adds friction and false positives. A blocked legitimate customer is a lost sale and a reputation problem.

5. **What do you do if payment is slow or unavailable?**

   Keep the seat a little, offer another method, or release and put it back in the queue. You need an explicit degraded mode. **Trade-off**: releasing too fast frustrates the buyer; keeping too long blocks the stock.

6. **How do you test?**

   Game days and load tests before opening, with failure scenarios. Shopify describes this preparation for BFCM [S2]; ticketing has the same requirement, more concentrated. **Trade-off**: testing at full scale costs a lot and can impact production. You test in steps, with a controlled blast radius.

### 9.6 Reproduce on the lab machine

1. **Stock**: a seat table with a uniqueness constraint. Two transactions reserve the same seat. Check that only one wins.
2. **Hold**: add an `expires_at` column. A worker releases expired holds. Measure the blocked stock.
3. **Peak**: `k6` sends 1,000 simultaneous reservations. Measure p95, errors and oversells.
4. **Queue**: add an admission token with a maximum throughput. Measure the wait time and the downstream throughput.
5. **Payment failure**: `toxiproxy` adds latency to the fake PSP. Measure expired holds and lost seats.

**Decision criterion**: a waiting room is added only if the downstream system cannot handle the peak or if fairness is a product objective. A correct lock and a short hold are the first building blocks.

### 9.7 Sources

- **[S35]** Queue-it, "Behind-the-scenes of an onsale: How Queue-it blocked 8.3 million ticket bots", published October 24, 2023, updated November 10, 2025: <https://queue-it.com/blog/behind-the-scenes-onsale/>.
- **[S36]** Queue-it, "Virtual waiting room", page consulted on 12/01/2026, publication date not shown: <https://queue-it.com/virtual-waiting-room/>.
- **[S37]** Booking.com Tech Blog, index, consulted on 12/01/2026; latest visible article dated October 19, 2026: <https://blog.booking.com/>. Used as an example of high-demand booking, not as a source of ticketing figures.

---

## 10. Social network and activity feed

### 10.1 Requirements

**Functional**

- Profiles and social graph: friends, subscriptions.
- Posts, photos, videos.
- Personalized activity feed.
- Likes, comments, shares.
- Notifications.
- Search for people and content.
- Confidentiality by audience.

**Non-functional**

- The social graph is read massively and written less often.
- The feed must be personalized for each user.
- Ranking must stay fast despite thousands of signals.
- Media is bulky and must be served by a CDN.
- Personal data and confidentiality are part of the product.
- The system must handle billions of users and news peaks.

**What breaks first**

1. The social graph if each read traverses several joins.
2. The feed if it is built entirely at read time for each user.
3. The cache if the personalized feed cannot be shared.
4. Ranking if the predictors are slow or unavailable.

### 10.2 Public figures

| Figure | Value | Context | Source |
|---|---:|---|---|
| Daily active people in the Meta family | 3.43 billion | March 2025 average | [S39] |
| People in the Facebook feed | more than 2 billion | 2021 article | [S40] |
| Candidate posts per user | more than 1,000 per day on average | 2021 article | [S40] |
| Candidates after the first pass | about 500 | 2021 article | [S40] |
| TAO reads | 1 billion per second | 2013 USENIX article | [S41] |
| TAO writes | millions per second | 2013 USENIX article | [S41] |
| TAO data | several petabytes | 2013 USENIX article | [S41] |
| TAO machines | thousands | 2013 USENIX article | [S41] |
| Memcache requests at Facebook | billions per second | 2013 USENIX article | [S42] |
| Cached objects | trillions | 2013 USENIX article | [S42] |
| Users served | more than a billion | 2013 USENIX article | [S42] |

**What these figures do not say**

- The TAO and Memcache figures date from 2013. They show an order of magnitude and principles, not Meta's current state.
- 3.43 billion daily active people does not mean 3.43 billion feeds generated per second. Reads are spread over time.
- "About 500 candidates" is a step of the algorithm described in 2021, not a universal constant.

### 10.3 Simplified architecture

```mermaid
flowchart LR
    U[User] --> API[Feed API]
    API --> AGG[Feed aggregator]
    AGG --> GRAPH[(Social graph)]
    AGG --> POST[(Posts and objects)]
    AGG --> CAND[Candidates]
    CAND --> PRED[ML predictors]
    PRED --> RANK[Ranking]
    RANK --> CACHE[(Feed cache)]
    CACHE --> API
    POST --> MEDIA[(Media storage)]
    POST --> SEARCH[(Search index)]
    API --> NOTIF[Notifications]
```

**Reading the diagram**

- The aggregator collects the candidates: posts from friends, pages, groups, unseen content.
- The social graph answers relationship and authorization questions.
- The predictors compute several probabilities: like, comment, share, time spent.
- Ranking combines these scores. It can be done in several passes to reduce cost.
- The feed cache is hard to share, because the feed is personalized. You cache fragments or candidates, not always the complete feed.
- Media goes through object storage and a CDN. The feed only carries references.

### 10.4 Patterns used

| Pattern | Where it appears | Sheet |
|---|---|---|
| Read replicas | Graph and posts | `CATALOG.md` §2.5 |
| Sharding | Graph and user data | §2.7 |
| NoSQL databases | Graph, objects, cache | §2.11 |
| Full-text search | People and content | §2.12 |
| Cache-aside | Feed fragments | §3.1 |
| Invalidation | New posts, deletions | §3.4 |
| Pub/sub | Fan-out and notifications | §4.2 |
| Log streaming | Events and analytics | §4.3 |
| Microservices | Graph, feed, ranking | §8.4 |
| WebSocket | Notifications and presence | §9.1 |
| Observability | Feed latency, click rate | §12.2 |
| Write and read fan-out | Post distribution | §A.13 |

### 10.5 Hard choices and why

1. **Fan-out at write or at read?**

   At write, the post is inserted into each subscriber's feed: very fast read, but a celebrity with millions of subscribers creates a write peak. At read, the posts of the followed people are assembled: simple write, but heavier read. **Trade-off**: a hybrid model is often used. Small accounts are pushed at write and large accounts are pulled at read.

2. **Specialized graph or relational database?**

   TAO is a specialized store for the social graph, with a fixed set of queries. It replaces memcache for many data types and serves a billion reads per second [S41]. A relational database is more flexible but more costly at this scale. **Trade-off**: a specialized store is very efficient for the planned queries, but less flexible for ad hoc queries.

3. **How do you keep the cache consistent?**

   A feed can contain deleted posts, modified profiles or changed authorizations. Too-late invalidation displays incorrect content. **Trade-off**: you accept a small lag on counters and public content, but not on authorizations. Confidentiality must be checked at read time.

4. **Why several ranking passes?**

   Scoring all posts with a heavy model is too costly. Meta describes a light first pass that keeps about 500 candidates, then a main pass and a contextual pass for diversity [S40]. **Trade-off**: several passes reduce cost but can miss relevant content excluded too early.

5. **How do you personalize without breaking privacy?**

   The feed depends on personal signals. You cannot cache the complete feed for everyone. **Trade-off**: you cache fragments and check authorizations at read time. The cost of personalization is the main reason why the feed is not a simple CDN.

6. **How do you serve media?**

   Photos and videos do not go into the post database. They go into object storage and a CDN. **Trade-off**: the CDN reduces latency and load, but adds a purge and version management.

### 10.6 Reproduce on the lab machine

1. **Graph**: PostgreSQL with a `follows` table. Simulate 1,000 users and 100 follows each. Measure the feed query.
2. **Read fan-out**: build the feed on demand. Measure the latency when a user follows 1,000 people.
3. **Cache**: cache the post identifiers per user. Measure the hit rate and the invalidation after a new post.
4. **Write fan-out**: push the posts of small accounts into a feed table. Compare read latency.
5. **Ranking**: a fake scoring model on 500 candidates. Measure the ranking time and the impact of a heavier model.

**Decision criterion**: a specialized graph or a fan-out system is added only if feed reads become the measured bottleneck. A chronological feed with an index can be enough for a very long time.

### 10.7 Sources

- **[S39]** Meta, press release "Meta Reports First Quarter 2025 Results", April 30, 2025: <https://investor.atmeta.com/investor-news/press-release-details/2025/Meta-Reports-First-Quarter-2025-Results/default.aspx>.
- **[S40]** Engineering at Meta, "News Feed ranking, powered by machine learning", January 26, 2021: <https://engineering.fb.com/2021/01/26/core-infra/news-feed-ranking/>.
- **[S41]** USENIX ATC 2013, "TAO: Facebook's Distributed Data Store for the Social Graph": <https://www.usenix.org/conference/atc13/technical-sessions/presentation/bronson>.
- **[S42]** USENIX NSDI 2013, "Scaling Memcache at Facebook": <https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala>.
- **[S43]** Engineering at Meta, index, consulted on 12/01/2026: <https://engineering.fb.com/>.

---

## 11. Synthesis: which bottleneck forces which building block

| Case | Measured bottleneck | Smallest building block | Next building block | Signal that you are going too far |
|---|---|---|---|---|
| E-commerce | Database and index reads | Index + cache | Replicas, partition, queue | The database is no longer the bottleneck, but checkout remains slow |
| Ride-hailing | Proximity search and matching | Geospatial index + cache | Shard by city, load-aware placement | The hottest host is no longer the limiting factor |
| Streaming | Origin bandwidth | Local cache or CDN | Appliances, multi-CDN | Distribution cost exceeds the budget without a quality gain |
| Video conferencing | Media server and loss | SFU + UDP | Multi-zone, TURN | Network latency dominates, not the server |
| Chat | Hot partition and reads | Good key + coalescing | Data services, ScyllaDB | The database is no longer hot, but complexity explodes |
| ML | GPU memory and queue | Continuous batching + paged KV | Model routing, semantic cache | The GPU is no longer saturated, but quality drops |
| Payments | Duplicates and consistency | Transaction + idempotency | Outbox, saga, reconciliation | The ledger remains the source of truth |
| Search | Index and relevance | Inverted index + CDC | Hybrid, vector, reranking | Recall no longer improves, latency does |
| Ticketing | Peak and inventory | Short lock + hold | Waiting room, anti-bot | The downstream system holds, the experience degrades |
| Social network | Fan-out and ranking | Feed cache + hybrid fan-out | Specialized graph, predictors | The feed is fast, but confidentiality or quality breaks |

**Reading the "signal that you are going too far" column**: a building block is not a trophy. If it no longer moves the bottleneck, it adds complexity without benefit. That is the moment to stop, document the margin and re-measure.

---

## 12. What these cases do not prove

- **Public descriptions are simplified.** They often omit failures, internal tools, costs, teams and political trade-offs. A blog diagram is not a production diagram.
- **Figures are company orders of magnitude.** A global peak says nothing about the latency of a user request. An annual volume says nothing about the throughput of a service.
- **Engineering blogs are also communication.** The technical details are useful; the conclusions "we solved the problem" must be read with perspective.
- **An architecture is not a benchmark.** Copying H3, Kafka or an SFU does not guarantee performance. Context, data and load matter more than the tool.
- **The shared lab machine is not a replica of Amazon.** Local measurements serve to understand the mechanisms, not to prove that you can hold a Prime Day.
- **No GitHub link is cited here.** The repositories, their stars and their last commit are in `SOURCES.md` §3. This document stays on blogs, conferences, RFCs and official documents.

---

## 13. Measurement plan on the lab machine

This plan is not executed now. It describes what should be done later, in an idle window, with limits and without impacting neighboring sites.

| Step | Project | Main measurement | Building block tested | Stop criterion |
|---|---|---|---|---|
| 1 | CRUD API + PostgreSQL | p50, p95, p99, throughput, CPU, connections | Baseline | The bottleneck is identified |
| 2 | Catalog or search | Query time, pages read | Index | Latency drops without writing faster |
| 3 | Product pages | Cache hit rate, database load | Cache + TTL | The cache reduces load without false reads |
| 4 | Order or reservation | Duplicates, oversells, latency | Transaction + idempotency | No duplicate, no oversell |
| 5 | Email or fulfillment | Age of the oldest message | Queue + outbox | The request no longer waits for the slow task |
| 6 | Geolocation | Candidates read, missed results | PostGIS or H3 | The radius is correct and latency holds |
| 7 | Search | Recall, precision, p95 | Inverted index + CDC | Relevance is measured, not guessed |
| 8 | Chat | Hot partition, database requests | Partition key + coalescing | The hot partition no longer blocks the cluster |
| 9 | Video conferencing | Latency, loss, bandwidth | SFU + UDP | The target number of participants holds |
| 10 | ML | Time to first token, tokens/s, queue | Scheduler + fake model | The queue stays bounded |

**Rules**:

- One variable at a time. If you add index + cache + replica, you do not know what worked.
- Always record the code version, the data size, the load, the machine and the time.
- Monitor the impact on neighboring sites. A load test that saturates the shared lab machine is an incident.
- Stop at the first sign of degradation. The goal is to learn, not to beat a record.

---

## 14. Link verification log

All the links below were opened with `webfetch` on December 1, 2026. `200` means that the page responded. `403` and `429` mean that the page blocked verification; in that case, the figure is not used as main evidence.

| Code | Source | URL | Type | Status | Note |
|---|---|---|---|---|---|
| S1 | Amazon Builders' Library | <https://aws.amazon.com/builders-library/> | Engineering blog | 200 | Publication dates not shown |
| S2 | Shopify Engineering, BFCM 2025 | <https://shopify.engineering/bfcm-readiness-2025> | Engineering blog | 200 | November 20, 2025 |
| S3 | Shopify, BFCM 2025 results | <https://www.shopify.com/investors/press-releases/shopify-merchants-achieve-record-breaking-14-6-billion-in-black-friday-cyber-monday-sales> | Official press release | 200 | December 2, 2025 |
| S4 | Amazon, Prime Day 2025 | <https://press.aboutamazon.com/2025/7/amazon-prime-day-2025-delivers-record-sales-and-savings-in-expanded-four-day-shopping-event> | Official press release | 200 | July 12, 2025 |
| S5 | Uber, H3 | <https://www.uber.com/blog/h3/> | Engineering blog | 200 | June 27, 2018 |
| S6 | Uber, Shard Manager | <https://www.uber.com/blog/introducing-shard-manager/> | Engineering blog | 200 | November 11, 2026 |
| S7 | Uber, DOMA | <https://www.uber.com/blog/microservice-architecture/> | Engineering blog | 200 | July 23, 2020 |
| S8 | Uber, Q3 2025 results | <https://investor.uber.com/news-events/news/press-release-details/2025/Uber-Announces-Results-for-Third-Quarter-2025/> | Investor document | 403 | **Not verified directly**; figures not used as main evidence |
| S9 | Netflix Open Connect | <https://openconnect.netflix.com/en/> | Official page | 200 | Publication date not shown |
| S10 | Netflix, Q4 2025 letter | <https://s22.q4cdn.com/959853165/files/doc_financials/2025/q4/FINAL-Q4-25-Shareholder-Letter.pdf> | Investor PDF | PDF 200 | Text not extracted locally; figures cross-checked with the indexed excerpt |
| S11 | RFC 8216, HLS | <https://www.rfc-editor.org/rfc/rfc8216.html> | RFC | 200 | August 2017 |
| S12 | DASH Industry Forum | <https://dashif.org/> | Official page | 200 | Copyright 2012-2024 |
| S13 | WebRTC | <https://webrtc.org/> | Official page | 200 | Publication date not shown |
| S14 | RFC 8825, WebRTC overview | <https://www.rfc-editor.org/rfc/rfc8825.html> | RFC | 200 | January 2021 |
| S15 | Zoom, BCDR whitepaper | <https://library.zoom.com/admin-corner/architecture-and-design/bcdr-whitepaper> | Official documentation | 200 | Publication date not shown |
| S16 | RFC 6455, WebSocket | <https://www.rfc-editor.org/rfc/rfc6455.html> | RFC | 200 | December 2011 |
| S17 | Discord, trillions of messages | <https://discord.com/blog/how-discord-stores-trillions-of-messages> | Engineering blog | 200 | March 6, 2023 |
| S18 | Discord, billions of messages | <https://discord.com/blog/how-discord-stores-billions-of-messages> | Engineering blog | 200 | January 13, 2017 |
| S19 | Slack, Flannel | <https://slack.engineering/flannel-an-application-level-edge-cache-to-make-slack-scale/> | Engineering blog | 200 | May 31, 2017, updated June 26, 2020 |
| S20 | vLLM, PagedAttention | <https://blog.vllm.ai/2023/06/20/vllm.html> | Engineering blog | 200 | June 20, 2023 |
| S21 | Anyscale, continuous batching | <https://www.anyscale.com/blog/continuous-batching-llm-inference> | Engineering blog | 200 | June 22, 2023 |
| S24 | Stripe, rate limiters | <https://stripe.com/blog/rate-limiters> | Engineering blog | 200 | March 30, 2017 |
| S25 | Stripe, online migrations | <https://stripe.com/blog/online-migrations> | Engineering blog | 200 | February 2, 2017 |
| S26 | Stripe, idempotent requests | <https://stripe.com/docs/api/idempotent_requests> | Official documentation | 200 | Living documentation, date not shown |
| S27 | Stripe, 2025 annual letter | <https://stripe.com/annual-updates/2025> | Official document | 200 | Content truncated by the tool; figures cross-checked with S28 |
| S28 | Stripe, 2025 press release | <https://stripe.com/newsroom/news/stripe-2025-update> | Official press release | 200 | February 24, 2026 |
| S29 | PCI Security Standards Council | <https://www.pcisecuritystandards.org/> | Official organization | 200 | Current page |
| S30 | Algolia, Cyber Weekend 2025 | <https://www.algolia.com/about/news/algolia-powers-33-5-billion-searches-during-cyber-weekend-2025> | Official press release | 200 | December 3, 2025 |
| S31 | Apache Lucene | <https://lucene.apache.org/> | Official page | 200 | Version 10.6.0 announced on October 29, year not shown |
| S32 | OpenSearch Blog | <https://opensearch.org/blog/> | Engineering blog | 200 | Latest visible article on November 25, 2026 |
| S33 | Shopify, product search | <https://shopify.engineering/world-class-product-search> | Engineering blog | 200 | November 12, 2025 |
| S34 | Elastic Blog | <https://www.elastic.co/blog> | Engineering blog | 200 | 2026 page |
| S35 | Queue-it, onsale data | <https://queue-it.com/blog/behind-the-scenes-onsale/> | Company blog | 200 | Published October 24, 2023, updated November 10, 2025 |
| S36 | Queue-it, virtual waiting room | <https://queue-it.com/virtual-waiting-room/> | Official page | 200 | Publication date not shown |
| S37 | Booking.com Tech Blog | <https://blog.booking.com/> | Engineering blog | 200 | Latest visible article on October 19, 2026 |
| S39 | Meta, Q1 2025 results | <https://investor.atmeta.com/investor-news/press-release-details/2025/Meta-Reports-First-Quarter-2025-Results/default.aspx> | Investor document | 200 | April 30, 2025 |
| S40 | Meta, News Feed ranking | <https://engineering.fb.com/2021/01/26/core-infra/news-feed-ranking/> | Engineering blog | 200 | January 26, 2021 |
| S41 | USENIX ATC 2013, TAO | <https://www.usenix.org/conference/atc13/technical-sessions/presentation/bronson> | Conference | 200 | 2013 |
| S42 | USENIX NSDI 2013, Memcache | <https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala> | Conference | 200 | 2013 |
| S43 | Engineering at Meta | <https://engineering.fb.com/> | Engineering blog | 200 | 2026 page |

**Links not retained**: the Uber investor page (S8) returned 403; the Meta Q3 2025 page returned 429 on one attempt, but the Q1 2025 page (S39) responded 200 and provides the figure used. No figure from a blocked link is used as main evidence. Codes S22, S23 and S38 are not used; the numbering follows the writing order.

---

## 15. Unverified sources and limits

- **Uber Q3 2025 (S8)**: HTTP 403. The 3.5 billion trips and 189 million MAPC are therefore marked **unverified** and do not serve as main evidence. The verified engineering figures (H3, Shard Manager, DOMA) are enough to understand the patterns.
- **Netflix Q4 2025 (S10)**: the PDF is accessible, but `webfetch` did not extract its text. The figures were cross-checked with the indexed text excerpt of the same PDF. If you must publish these figures, reopen the PDF and verify the exact page.
- **Stripe 2025 (S27)**: the page responded 200 but its content was truncated by the tool. The figures were cross-checked with press release S28, which is shorter and dated.
- **Dates not shown**: Amazon Builders' Library, Netflix Open Connect, WebRTC, Zoom BCDR, DASH-IF, Stripe idempotent requests, Queue-it virtual waiting room. This is not an invention: the page does not show the date.
- **Yango**: no equivalent official engineering blog was verified. The case is documented with Uber and the title indicates a product category.
- **No GitHub link**: the reference repositories are in `SOURCES.md` §3, with stars and last commit verified. This document does not duplicate them.
- **Public figures are not SLOs**: a request peak or an annual volume does not guarantee a latency. Performance targets must be measured on your system, with your load and your data.

---

## 16. Closing words

Large systems are not catalogs of building blocks. They are answers to pressures: a peak, a random read, a fan-out, a GPU memory, a lock, a failure. The right question is never "which building block does Amazon use?", but "what problem are we measuring, and what is the smallest building block that solves it?".

Choose a case. Take a requirement. Measure the simple version. Find the bottleneck. Add a building block. Measure again. Then, and only then, you will have learned something the diagram could not teach you.

