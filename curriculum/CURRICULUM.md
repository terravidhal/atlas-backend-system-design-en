# Atlas — CURRICULUM: from the first NestJS API to very large architectures

> **Goal**: become a **senior software engineer** by building, measuring and documenting increasingly large backend systems. We do not collect isolated exercises. We grow **one same application**, then we build **capstone projects** inspired by real systems: e-commerce, geolocated ride-hailing, video streaming, video conferencing, chat, real-time ML, payments, search, ticketing, social network.
>
> **Mandated method**: start simple, **measure**, find the bottleneck, add **the smallest building block** that fixes it, measure again. Every building block must answer an observed problem. A building block without a measurement is debt, not architecture.
>
> **Place in the repository**: this curriculum uses `CATALOG.md` for the patterns, `REAL-WORLD-CASES.md` for the company cases, `LAB.md` for the simulation tools, `SOURCES.md` for the verified sources.
>
> **Evidence rule**: we always distinguish **measured** (a number observed on the lab machine, dated, with machine and load), **documented** (a fact read in a verified source) and **assumption** (an expectation not yet measured). The "target numbers" of this curriculum are **working assumptions**. They will be replaced by real measurements. No number is presented as an already obtained result.
>
> **Sources**: this document creates **no new external link**. It refers to the codes of `SOURCES.md`, whose links, dates, editions, stars and last commits were verified on **December 1, 2026**. The `atlas-*` repository names are **repositories to be created**: no star count or last commit applies to them.
>
> **Lab machine**: 8 cores, 23 GB of RAM, about 120 GB of free disk, **shared with other uses**. This document only writes: nothing is installed, no container is started, no load is generated. Any future execution goes through the security contract of `LAB.md`.
>
> **Reading order**: the official path is [`LEARNING-PATH.md`](../LEARNING-PATH.md). This curriculum describes the complete map of the levels, not the reading order.

---

## Table of contents

- 0. How to use
- 1. Overview
- 2. Level 0 — NestJS foundations and measurement
- 3. Level 1 — The `atlas-core` golden thread
- 4. Level 2 — The capstones
- 5. Level 3 — Very large-scale synthesis
- 6. Pattern × project matrix
- 7. Level 4 — The future learning site
- 8. Sources, verification and limits
- 9. Appendices: templates and checklists

---

## 0. How to use

### 0.1 Who this curriculum is for

For you, a junior developer who already knows how to program and wants to become senior in backend architecture. The curriculum assumes:

- a foundation in TypeScript and JavaScript;
- minimal knowledge of Git, the terminal and HTTP;
- the will to **measure** instead of guessing;
- acceptance of working on a shared lab machine, with strict limits.

The curriculum is designed for **project-based** learning, not theoretical courses. Every concept is followed by an implementation, a measurement, a simulated failure and a decision document.

### 0.2 What this curriculum is not

This curriculum **does not bring back** the old approach:

- a collection of isolated exercises, with no link to a project or a method;
- building blocks that fall from the sky ("we put Kafka", "we shard", "we move to microservices");
- architectures drawn before having measured;
- invented numbers or numbers copied without context.

The curriculum does not add a collection of isolated exercises. The ten level 0 design exercises live in `level-0/exercices/` and are linked to the method of `level-0/design/` and to project B.

It brings back the "System design 101" approach:

1. start from the simplest;
2. measure a baseline;
3. name the bottleneck with numbers;
4. add the smallest building block;
5. measure again;
6. document the trade-off and the removal condition.

### 0.3 The three levels of evidence

| Level | What we can claim | Example |
|---|---|---|
| **Measured** | A number observed on the lab machine, on a date, with machine, load and code version | "p95 = 180 ms at 50 req/s with PostgreSQL limited to 2 GB" |
| **Documented** | A fact read in a verified source of `SOURCES.md` | "Discord went from 177 Cassandra nodes to 72 ScyllaDB nodes" |
| **Assumption** | An expectation not yet measured | "The cache should reduce database load by 60 %" |

An architecture decision must cite at least one measurement or one documented source. An assumption becomes a measurement before becoming a rule.

### 0.4 Conventions

**Project codes**

| Code | Repository | Role |
|---|---|---|
| **FIL** | `atlas-core` | Golden thread: the same application that grows |
| **CAP-C** | `atlas-commerce` | Mini e-commerce |
| **CAP-R** | `atlas-ride` | Ride-hailing and real-time geolocation |
| **CAP-S** | `atlas-stream` | Video streaming |
| **CAP-V** | `atlas-visio` | Video conferencing |
| **CAP-H** | `atlas-chat` | Chat |
| **CAP-A** | `atlas-assistant` | Real-time conversational assistant |
| **CAP-P** | `atlas-pay` | Payments and ledger |
| **CAP-Q** | `atlas-search` | Search |
| **CAP-T** | `atlas-tickets` | High-demand ticketing |
| **CAP-D** | `atlas-feed` | Social network and activity feed |
| **CAP-O** | `atlas-platform` | Operations, observability and chaos foundation |
| **CAP-M** | `atlas-mega` | Final very large-scale synthesis |

**Pattern identifiers**: `§x.y` refers to `CATALOG.md`. Example: `§2.14` = geospatial.

**Durations**: durations are **planning estimates**, not measurements. They are given for one person at **full time** (35–40 h/week). At **12–15 h/week**, multiply by about 2.5 to 3.

**Measurement sheet**: each campaign uses the template of `CATALOG.md` §20.3 and the security contract of `LAB.md` §0.

### 0.5 Exit gates

| Level | You can move to the next level when… |
|---|---|
| **N0** | You build, test, containerize and deploy a NestJS API with PostgreSQL, auth, migrations, observability and a first reproducible load test. |
| **N1** | Your golden thread has passed the eleven steps (0 to 10), every building block is justified by a before/after measurement, and a game day has verified the main failures. |
| **N2** | You have finished at least three capstones, including one with real-time and one with strong consistency; the others are documented or planned. |
| **N3** | You have assembled `atlas-mega`, held an SLO, responded to a simulated incident and produced a cost and security analysis. |
| **N4** | Your repositories are clear enough to serve as models for a junior developer without oral explanation. |

---

## 1. Overview

### 1.1 Map of the levels

```mermaid
flowchart TD
    N0["N0 — Foundations<br/>NestJS, validation, ORM, auth,<br/>tests, config, deployment, measurement"] --> N1["N1 — Golden thread<br/>a single app that grows<br/>monolith → simulated multi-region"]
    N1 --> N2["N2 — Capstones<br/>e-commerce, ride-hailing, streaming,<br/>visio, chat, ML, payments,<br/>search, ticketing, feed"]
    N2 --> N3["N3 — Synthesis<br/>atlas-mega, SLO, cost,<br/>security, chaos game day"]
    N3 --> N4["N4 — Teaching<br/>learning site<br/>built on the repositories"]

    M["Permanent loop:<br/>measure → bottleneck →<br/>smallest building block → measure"] -.-> N0
    M -.-> N1
    M -.-> N2
    M -.-> N3
    M -.-> N4
```

### 1.2 Table of the levels

| Level | Objective | Full-time duration | Projects | Exit evidence |
|---|---|---:|---|---|
| **N0** | Know how to build and measure a clean API | 6 weeks | `atlas-core` v0 | k6 baseline + tests + deployment |
| **N1** | Grow the same app up to the simulated multi-region | 12 weeks | `atlas-core` | 11 measured steps (0 to 10) + game day |
| **N2** | Practice the real domains | 36–48 weeks | 10 capstones + `atlas-platform` | 3 capstones minimum, 10 for full coverage |
| **N3** | Assemble, operate, prove | 6–8 weeks | `atlas-mega` | SLO, incident, cost, security |
| **N4** | Teach | 4 weeks | `atlas-academy` (to be created) | Navigable site or documentation |

### 1.3 Minimum path and complete path

The complete curriculum covers **all** the patterns of `CATALOG.md`. Not everyone needs to build everything in the same year.

| Path | Content | Indicative duration (full time) |
|---|---|---|
| **Discovery** | N0 + golden thread up to step 5 (cache, replicas, object storage) | 3–4 months |
| **Confirmed** | N0 + complete golden thread + 3 chosen capstones | 8–12 months |
| **Complete senior** | The whole curriculum + `atlas-mega` + site | 18–24 months |

These durations assume one person at **full time**. At **12–15 h/week**, multiply them by about 2.5 to 3 (see §0.4).

The matrix in section 6 describes the **complete path**. It serves as a coverage contract: every pattern must be practiced at least once in at least one repository.

### 1.4 Typical schedule

| Period | Content | Deliverable |
|---|---|---|
| Weeks 1–6 | N0 | `atlas-core` v0, tests, Docker, first baseline |
| Weeks 7–18 | Golden thread, steps 0 to 10 | Final `atlas-core`, ADR, measurements, game day |
| Weeks 19–66 | Chosen capstones | `atlas-*` repositories, README, C4, OpenAPI, measurements |
| Weeks 67–74 | `atlas-mega` | Synthesis, SLO, incident, cost, security |
| Weeks 75–78 | Learning site | Navigable path and pattern index |

This schedule is an **order of magnitude**. A failure, a longer capstone or a cancelled measurement session shifts the rest. That is normal: we do not sacrifice the measurement to keep a schedule.

---

## 2. Level 0 — NestJS foundations and measurement

### 2.1 Objective of level 0

At the end of level 0, you know how to:

- structure a NestJS application into clear modules;
- validate inputs and expose an OpenAPI contract;
- model and migrate a PostgreSQL database;
- authenticate, authorize and isolate data;
- test the domain, the integration and the HTTP path;
- configure without secrets in the repository;
- observe logs, metrics and traces;
- containerize and deploy;
- measure a baseline with `k6`.

Level 0 is **not** an exhaustive NestJS course. It is the practical foundation that keeps the following levels from becoming framework exercises.

Level 0 does not end after the six visible chapters: the NestJS course, the design method, the exercises and projet 01 are part of the level.

### 2.2 The five real blocks of level 0

| Block | Path | `.md` volume | Role |
|---|---|---:|---|
| Golden thread | `level-0/golden-thread/` | about 10,000 words | six chapters that build `atlas-core` |
| NestJS course | `level-0/nestjs/` | about 275,000 words | progressive course A01 to C02 |
| Design | `level-0/design/` | about 81,000 words | ten sheets and ten templates |
| Exercises | `level-0/exercices/` | about 47,000 words | ten design exercises |
| Projet 01 | `level-0/projet-01/` | about 10,000 words | first complete project |

These volumes are orders of magnitude for the Markdown files, excluding `node_modules`. Level 0 is about **425,000 words**; the golden thread accounts for about 2.4 % of the level.

Level 0 is read in the single order of [`LEARNING-PATH.md`](../LEARNING-PATH.md): A01 to A05, design 01 to 10, exercises 01 to 10, B01 to B12, C01/C02, projet 01, then golden thread 01 to 06 with `atlas-core`. No block README proposes another order.

**Prerequisites by part**:

| Part | Node | Other prerequisites |
|---|---|---|
| `level-0/nestjs/` (A01 to C02) | 26.14.0 recommended; minimum 22.22.3 | npm |
| `level-0/design/` and `level-0/exercices/` | none | read-only |
| `level-0/projet-01/` | 24.22.1, aligned with `atlas-core` | npm; PGlite for the tests |
| `level-0/golden-thread/` and `atlas-core/` | 24.22.1; minimum 24.7 | PostgreSQL 18, optional Docker, optional k6 |

### 2.3 Level 0 objectives and where they are covered

Objectives O0.1 to O0.10 are **learning objectives**, not folders and not the golden-thread chapters (01 to 06). They are cross-cutting objectives, covered by the five real blocks of level 0. Each objective says where it is covered.

#### O0.1 — Runtime, TypeScript and network

**Where it is covered**: `level-0/nestjs/A01` to `A05`, `level-0/golden-thread/01`, `atlas-core/docs/architecture.md`.

**Content**: Node.js event loop, promises and cancellation, streams and backpressure, HTTP/1.1 and HTTP/2, TLS, DNS, timeouts, typed errors, strict TypeScript.

**Why**: a senior backend developer must understand what happens under NestJS. A misplaced `await`, an unconsumed stream or a missing timeout produce failures that the framework does not fix.

**Practice integrated into the golden thread**: `/health` endpoint, `/tasks` endpoint with measured latency, structured log, clean shutdown.

**Sources**: `S-NODE`, `S-TS`, `S-HPBN`, `S-SP2`.

**Deliverable**: a short `docs/runtime.md` that explains the event loop, the limits and the timeout choices.

#### O0.2 — NestJS architecture

**Where it is covered**: `level-0/nestjs/A05`, `level-0/nestjs/B01`, `level-0/golden-thread/01`.

**Content**: modules, providers, dependency injection, controllers, pipes, guards, interceptors, exception filters, lifecycle hooks, dynamic modules, configuration.

**Why**: without internal boundaries, a NestJS project becomes a set of controllers that call the database. We learn from the start the **modular monolith** (`§8.1`) and the hexagonal architecture (`§8.2`).

**Practice**: split `atlas-core` into `tasks`, `projects`, `workspaces`, `auth`, `notifications`, `files`, `common`, `infra`. A module does not read another module's tables: it goes through a service or a port.

**Sources**: `S-NEST`, `S-CA`, `S-FSA`, `S-LDDD`.

**Deliverable**: module diagram and first ADR "modular monolith rather than microservices".

#### O0.3 — Validation, contract and errors

**Where it is covered**: `level-0/nestjs/A03`, `B01`, `B04`, `level-0/golden-thread/01` and `05`.

**Content**: DTO, `class-validator` or equivalent, `whitelist`, `forbidNonWhitelisted`, transformation, OpenAPI 3.1, RFC 9457 (Problem Details), cursor pagination, versioning, idempotency header.

**Why**: an API without an explicit contract breaks its clients. An unstructured error makes debugging and support impossible.

**Practice**: all endpoints have a DTO, an OpenAPI schema, an RFC 9457 error and a contract test.

**Sources**: `S-AIP`, `S-ZALANDO-API`, `S-RFC9457`, `S-NEST`.

**Deliverable**: versioned `openapi.yaml`, contract tests, `/docs` page not exposed publicly in production.

#### O0.4 — PostgreSQL persistence and ORM

**Where it is covered**: `level-0/nestjs/B02`, `B09`, `B11`, `level-0/golden-thread/01`.

**Content**: PostgreSQL, ORM (TypeORM as reference, Prisma as a variant to be settled by ADR), entities, migrations, transactions, constraints, indexes, `EXPLAIN (ANALYZE, BUFFERS)`, N+1, connection pool, pagination, optimistic locking.

**Why**: most real bottlenecks are in the data. We learn to read a query plan before adding a cache.

**Practice**: `tasks` table with 100,000 rows, slow query, index, before/after measurement, write cost.

**Sources**: `S-POSTGRES`, `S-DDIA`, `S-DBI`, `S-SP2`.

**Deliverable**: schema, migrations, `docs/data.md`, first index measurement sheet.

#### O0.5 — Authentication and authorization

**Where it is covered**: `level-0/nestjs/B03`, `B05`, `B10`, `level-0/golden-thread/04`.

**Content**: password hashing (argon2 or bcrypt), short access JWT, refresh token with rotation, guards, roles and permissions, resource-level control, tenant isolation, login rate limiting, OWASP ASVS.

**Why**: authentication is not a module added afterwards. Authorization must be checked server-side, on every resource, not only in the interface.

**Practice**: two users, two workspaces; tests that try to read and modify the other's data; expected refusal.

**Sources**: `S-SE3`, `S-OWASP-ASVS`, `S-OWASP-CS`, `S-TM`, `S-BSRS`.

**Deliverable**: auth module, isolation tests, `docs/security.md`, initial threat model.

#### O0.6 — Tests

**Where it is covered**: `level-0/nestjs/B06`, `B07`, `level-0/golden-thread/01` and `05`.

**Content**: domain unit tests without a database, integration tests with real PostgreSQL (Testcontainers or dedicated instance), HTTP e2e tests, OpenAPI contract tests, `k6` load tests, simple failure tests with `Toxiproxy` or `WireMock`.

**Why**: a test that mocks everything proves nothing about the database, the migrations or the transactions. A load test that is not versioned does not reproduce.

**Practice**: test pyramid on `atlas-core`; a failing test must be added before each fix.

**Sources**: `S-BM2`, `S-TESTCONTAINERS`, `S-K6-DOC`, `S-TOXIPROXY`, `S-WIREMOCK`.

**Deliverable**: `npm test`, `npm run test:e2e`, `load/baseline.js`, a reasonable coverage report (not a percentage contest).

#### O0.7 — Configuration, secrets and twelve factors

**Where it is covered**: `level-0/nestjs/B08`, `level-0/golden-thread/01`.

**Content**: `@nestjs/config` or equivalent, environment schema validation, `.env.example` files, secrets outside the repository, rotation, per-environment configuration, twelve-factor principles.

**Why**: a secret in Git is an incident. An unvalidated configuration fails at startup or, worse, in production.

**Practice**: startup refused if a critical variable is missing; no secret in the logs; `.env` ignored.

**Sources**: `S-12FACTOR`, `S-BSRS`, `S-SE3`, `S-OWASP-ASVS`.

**Deliverable**: `docs/config.md`, environment schema, secret rotation procedure.

#### O0.8 — Basic observability

**Where it is covered**: `level-0/golden-thread/02` and `03`, `atlas-core/docs/observability.md`.

**Content**: JSON logs with a correlation identifier, Prometheus metrics (latency, throughput, errors, saturation), OpenTelemetry traces, simple SLI/SLO, actionable alerts.

**Why**: without observability, we do not know whether a building block improved or degraded the system. Logs do not replace metrics, and metrics do not replace traces.

**Practice**: instrument `atlas-core` from the first version; a local dashboard; an alert on the error rate and the p95 latency.

**Sources**: `S-SRE`, `S-SREW`, `S-PROM`, `S-PROM-DOC`, `S-OTEL`, `S-OTEL-DOC`, `S-JAEGER`.

**Deliverable**: `docs/observability.md`, JSON dashboard, first SLI/SLO definition.

#### O0.9 — Containers, CI/CD and deployment

**Where it is covered**: `level-0/nestjs/B12`, `level-0/golden-thread/05` and `06`.

**Content**: multi-stage Docker, non-privileged image, healthcheck, clean shutdown, `docker compose`, migration job, CI (lint, tests, build, image scan), image versioning, local blue/green deployment.

**Why**: an application that does not deploy reproducibly is not a system. Deployment is part of the product.

**Practice**: `docker compose` on the lab machine, CPU/memory limits, migration before startup, healthcheck, rollback.

**Sources**: `S-12FACTOR`, `S-K8S`, `S-K3S`, `S-BM2`, `S-ARGOCD`.

**Deliverable**: `Dockerfile`, `compose.yaml`, CI pipeline, `docs/deployment.md`, rollback procedure.

#### O0.10 — Measurement and performance

**Where it is covered**: `level-0/golden-thread/03` and `06`, `atlas-core/load/`, `atlas-core/mesures/`.

**Content**: `k6` scenarios, scaling, load steps, p50/p95/p99, throughput, error rate, CPU/RAM/disk/network saturation, reading `docker stats`, measurement sheet.

**Why**: this is the skill that distinguishes a senior: knowing how to say **where** the bottleneck is and **how** to prove it. An optimization without measurement is a belief.

**Practice**: `atlas-core` baseline at 1, 10, 50, 100 virtual users; identify the point where latency takes off.

**Sources**: `S-K6`, `S-K6-DOC`, `S-SP2`, `S-SRE`, `S-SREW`, `S-BPF`.

**Deliverable**: versioned `load/`, `mesures/baseline.md`, before/after graph or table.

### 2.4 Level 0 exit project: `atlas-core` v0

Level 0 contains two distinct projects:

- `level-0/projet-01/`: first complete project, a URL shortener with a design dossier and an API in direct SQL. It is there to live through the whole cycle once.
- `atlas-core/`: golden thread of level 0 and level 1, a measured task management API. This is the exit project described below.

**Product**: a multi-tenant task management SaaS. Workspaces, projects, tasks, comments, attachments, notifications, activity, simple search.

**v0 scope**:

- email/password authentication and JWT;
- CRUD workspaces, projects, tasks;
- comments and activity;
- upload of one attachment to local disk;
- simple search by title;
- in-app notifications (no queue yet);
- tests, OpenAPI, Docker, CI, metrics, traces.

**v0 architecture**:

```mermaid
flowchart LR
    U["Browser"] --> N["NestJS<br/>modular monolith"]
    N --> PG[("PostgreSQL")]
    N --> FS["Local disk<br/>(attachments)"]
    N --> LOG["JSON logs"]
    N --> MET["Prometheus metrics"]
    N --> TR["OpenTelemetry traces"]
    K6["k6"] --> N
```

**Baseline experiments**:

| Experiment | Load | Metric | Decision target |
|---|---|---|---|
| Task read | 100,000 tasks, 10→100 VU | p50/p95/p99, throughput, errors | Identify the latency knee |
| Task write | 10→50 VU | p95, DB CPU, connections | Know whether the database or the application saturates |
| `LIKE` search | 100,000 tasks | p95, rows read | Prove the need for an index or search |
| Upload | 10 MB × 20 in parallel | p95, disk, memory | Check the local disk limit |

**Exit criteria**:

- the application starts with a validated configuration;
- the migrations pass on an empty database;
- the unit, integration and e2e tests pass;
- a user cannot read another tenant's data;
- a reproducible `k6` test produces a results file;
- the v0 bottleneck is named with numbers.

---

## 3. Level 1 — The `atlas-core` golden thread

### 3.1 The product that grows

`atlas-core` is the **same application** from start to finish. We do not change project at every pattern. We add a building block, we measure, then we continue.

Features: workspaces, projects, tasks, comments, attachments, notifications, activity, search, dashboards, exports.

The golden thread goes through exactly the requested sequence:

```mermaid
flowchart LR
    A["0. One machine"] --> B["1. Load balancer"]
    B --> C["2. Cache"]
    C --> D["3. Replicas"]
    D --> E["4. Object storage<br/>+ CDN"]
    E --> F["5. Queues"]
    F --> G["6. Sharding"]
    G --> H["7. Microservices"]
    H --> I["8. Kubernetes"]
    I --> J["9. Multi-region<br/>simulated"]
    J --> K["10. Stabilization<br/>SLO, cost, chaos"]
```

> **Important**: the "before" and "after" columns of the tables below are **working targets**, not measurements. They serve to formulate an assumption and an abandonment criterion. Each real campaign replaces these values with the observed numbers.

### 3.2 Step 0 — A single machine

**Problem to measure**: we do not know the capacity of the simple version. Without a baseline, every building block is a belief.

**Smallest building block**: none. We measure first.

**Experiment**: PostgreSQL and NestJS on the same machine, Docker limits, 100,000 tasks, 10,000 users, `k6` ramp from 10 to 150 virtual users.

| Metric | Before | After | Decision criterion |
|---|---|---|---|
| p95 | unknown | to measure | Note the load step where p95 doubles |
| Throughput | unknown | to measure | Note the maximum stable throughput |
| Application CPU | unknown | to measure | Distinguish app CPU and DB CPU |
| DB connections | unknown | to measure | Check pool saturation |

**Failures to simulate**: none at the start. We only observe.

**Deliverables**: `mesures/000-baseline.md`, `k6` scenario, metrics capture, name of the first bottleneck.

**Exit**: we can say "at X req/s, the bottleneck is Y, with p95 = Z". Otherwise, we do not move to the next step.

### 3.3 Step 1 — Load balancer and stateless service

**Measured problem**: an instance saturates its CPU, a restart cuts the service, and local sessions prevent distributing the requests.

**Smallest building block**: two stateless NestJS instances behind Traefik, with health checks, draining and externalized sessions (`§1.2`, `§1.3`, `§1.4`).

**Experiment**: same load as step 0, one instance then two; kill an instance during the load; check that no in-flight request is lost during draining.

| Metric | Before (target) | After (target) | Criterion |
|---|---|---|---|
| Throughput | 1 instance | +70 % with 2 instances | The gain is real, not only CPU |
| p95 | reference | −30 % | The tail drops, not only the average |
| Errors during failure | 100 % of the instance's requests | 0 during draining | Health checks and drain work |
| Recovery | manual | < 10 s | An instance removed then put back serves again |

**Failures to simulate**: abrupt shutdown of an instance, health check too strict, health check too lax, forgotten local session, saturated proxy.

**Deliverables**: `compose.lb.yaml` with two instances, HAProxy configuration, ADR "stateless sessions" and "draining", cross and readiness tests.

**Exit**: the service survives the loss of an instance without visible error for the user.

### 3.4 Step 2 — Cache

**Measured problem**: the database receives the same task and project reads; its CPU rises while the data changes little.

**Smallest building block**: Redis cache-aside with TTL, explicit invalidation on write, singleflight-type lock against the stampede (`§3.1`, `§3.3`, `§3.4`, `§3.5`).

**Experiment**: load 80 % read / 20 % write; measure hit rate, DB QPS, p95; expire a hot key; cut Redis; cause a write then read again.

| Metric | Before (target) | After (target) | Criterion |
|---|---|---|---|
| Cache hit rate | 0 % | > 80 % | The cache really serves |
| DB read QPS | reference | −60 % | The database breathes |
| Read p95 | reference | −40 % | The gain is noticeable |
| Stale reads | 0 | < 1 s after invalidation | The business accepts this delay |
| DB peak on expiry | 1× | < 1.1× with lock/jitter | No stampede |

**Variant to measure**: compare cache-aside and write-through on a task read; measure the write latency, the stale reads and the behavior after the cache stops (`§3.2`).

**Failures to simulate**: Redis unavailable, lost invalidation, expired hot key, network latency to Redis, Redis restart.

**Deliverables**: cache module, hit metrics, cache and TTL ADR, stampede test.

**Exit**: we can remove the cache and see the difference; we also know under which conditions it serves wrong data.

### 3.5 Step 3 — Read replicas

**Measured problem**: even with the cache, the analytical reads and the dashboards saturate the primary; the writes start to wait.

**Smallest building block**: a streaming PostgreSQL replica, read/write routing, lag monitoring, fallback to the primary (`§2.5`).

**Experiment**: heavy read load; measure the replication lag; read immediately after a write; kill the replica; measure the failover.

| Metric | Before (target) | After (target) | Criterion |
|---|---|---|---|
| Read throughput | primary alone | +100 % | The replica absorbs the reads |
| Primary CPU | reference | −40 % | The primary remains for the writes |
| Replication lag | 0 | < 100 ms in steady state | The business accepts this delay |
| Stale reads | 0 | < 1 % | Measured, not assumed |
| Recovery after replica loss | manual | < 30 s | Traffic continues on the primary |

**Variant to measure**: send the same read to two replicas after a delay (hedged request, `§A.10`) and compare p99 and total load.

**Failures to simulate**: replication lag, stopped replica, slow network, read after write, primary failover (later).

**Deliverables**: replication configuration, read router, lag dashboard, ADR "read consistency".

**Exit**: the system handles more reads without degrading the writes, and the stale-read rate is known.

### 3.6 Step 4 — Object storage and CDN

**Measured problem**: attachments on local disk are not shared between instances, the disk fills up, and downloads consume the application's bandwidth.

**Smallest building block**: S3-compatible object storage (SeaweedFS or MinIO), presigned URLs, metadata in the database, local cache or CDN in front of public files (`§3.6`, `§A.8`).

**Experiment**: upload/download of 10 MB files, 100 simultaneous downloads; measure p95, origin bandwidth, cache hit rate; purge an object.

| Metric | Before (target) | After (target) | Criterion |
|---|---|---|---|
| LAN download p95 | local disk reference | < 200 ms | Object storage does not add excessive latency |
| Origin bandwidth | 100 % | −80 % with cache | The cache/CDN absorbs the repetitions |
| Cache hit rate | 0 % | > 90 % | Public files are properly cacheable |
| Lost files | 0 | 0 | No loss on restart |
| Expired URL | — | clean refusal | Access security works |

**Failures to simulate**: object storage unavailable, expired presigned URL, purged cache, full local disk, deleted object while a reference exists.

**Deliverables**: storage adapter, lifecycle policy, object storage ADR, threat model of presigned URLs.

**Exit**: no instance depends on its local disk anymore to serve a file.

### 3.7 Step 5 — Queues, outbox and DLQ

**Measured problem**: sending emails, the exports and the notifications block the HTTP request; a peak fills the memory or makes the user fail.

**Smallest building block**: SQS queue emulated by LocalStack or NATS, transactional outbox, idempotent consumer, DLQ, backpressure (`§4.1`, `§4.4`, `§4.6`, `§4.8`, `§4.9`).

**Experiment**: burst of 10,000 jobs; measure the HTTP latency, the queue depth, the age of the oldest message, the consumption throughput; kill the worker; send an invalid message.

| Metric | Before (target) | After (target) | Criterion |
|---|---|---|---|
| HTTP request p95 | increases with the slow task | < 200 ms stable | The request no longer waits for the long work |
| Queue drain | — | < 60 s for 10,000 jobs | The consumer keeps up |
| Lost messages | — | 0 | The outbox covers the cut |
| Duplicate effects | — | 0 | The consumer is idempotent |
| DLQ | absent | alert + replay | A poison message does not block the queue |

**Variant to measure**: isolate the email and export workers in separate pools (bulkhead, `§6.4`) and check that a slow export does not block the emails.

**Failures to simulate**: broker unavailable, worker killed before publication, duplicated message, poison message, slow consumer, queue that grows without limit.

**Deliverables**: outbox, worker, DLQ, alert, replay runbook, ADR "asynchronous rather than synchronous".

**Exit**: we can lose the worker without losing an event, and an invalid message does not block the others.

### 3.8 Step 6 — Partitioning then sharding

**Measured problem**: the activity table and the tasks become too big; the primary saturates on writes; a large tenant concentrates the load.

**Smallest building block**: first partitioning (by date or by tenant) in a single database (`§2.6`); only if the measurement requires it, two PostgreSQL shards with a router and consistent hashing (`§2.7`, `§2.8`).

**Experiment**: two tenants, one of which generates 80 % of the load; measure CPU per shard, cross-shard queries, rebalancing time; move a tenant; kill the router.

| Metric | Before (target) | After (target) | Criterion |
|---|---|---|---|
| CPU of the hottest shard | > 90 % | < 70 % | The hot shard is no longer the ceiling |
| Imbalance | > 2× | < 1.5× | The placement is really balanced |
| Cross-shard queries | — | < 5 % | The shard key is good |
| Rebalancing | — | < 10 min, 0 loss | The move is safe |
| Router unavailable | — | controlled degradation | The router is not a silent single point |

**Failures to simulate**: hot shard, stopped router, cross-shard transaction, interrupted rebalancing, poorly chosen shard key.

**Deliverables**: shard map, router, migration procedure, ADR "shard key", rebalancing runbook.

**Exit**: sharding is justified by a measurement, not by fashion; we know which tenant would go where and how to move it.

### 3.9 Step 7 — Microservices

**Measured problem**: search and notifications have different load and deployment profiles; a search change slows down the whole build and deployment of the monolith.

**Smallest building block**: extract **search** and **notifications** with the strangler pattern (`§A.3`), with gRPC or HTTP contracts, events, API composition, saga for multi-service operations (`§8.4`, `§8.7`, `§4.5`, `§7.3`, `§A.2`).

**Experiment**: measure the build and deployment time before/after; the end-to-end p95; the partial-failure rate when a service goes down; the number of network calls per flow.

| Metric | Before (target) | After (target) | Criterion |
|---|---|---|---|
| Deployment time | monolith reference | −50 % | The extraction has a measured benefit |
| Search p95 | reference | < 100 ms | The extracted service keeps its promise |
| Partial failure | total failure | degradation | A search failure does not block the tasks |
| Stuck saga | — | 0 | Every saga has a compensation or an alert |
| Traces | monolithic | end-to-end | We know where the time went |

**Failures to simulate**: search service unavailable, network latency, incompatible contract version, duplicated event, saga compensation, service that responds slowly.

**Deliverables**: contracts, extracted services, saga, distributed traces, ADR "why extract now", plan to return to the monolith if necessary.

**Exit**: every extracted service has a measured reason and a clear owner. A microservice without a domain boundary is refused.

### 3.10 Step 8 — Kubernetes

**Measured problem**: several services, several instances, frequent deployments and pod failures are no longer manageable by hand.

**Smallest building block**: `k3d` or `k3s`, Deployments, Services, Ingress, HPA, probes, PodDisruptionBudget, resource limits, GitOps with Argo CD, blue/green and canary deployment, feature flag to switch search without redeploying, Envoy sidecar for the mesh (`§13.1` to `§13.6`, `§8.5`, `§A.4`, `§A.11`).

**Experiment**: scaling; measure the pod startup time, the HPA reaction, the deployment time, the errors during a node drain; kill a pod; cause an OOM.

| Metric | Before (target) | After (target) | Criterion |
|---|---|---|---|
| Pod startup | — | < 30 s | The deployment stays fast |
| HPA reaction | manual | < 60 s | Autoscaling absorbs the peak |
| Errors during deployment | depends on the procedure | 0 | Draining and probes work |
| Rollback | manual | < 2 min | The rollback is tested |
| Drained node | unavailable | 0 lost requests | The PDB and the drain protect |

**Failures to simulate**: killed pod, drained node, misconfigured probe, OOM kill, unavailable image, configuration drift, expired certificate.

**Deliverables**: manifests or chart, GitOps, HPA, PDB, dashboards, runbook, ADR "is Kubernetes justified?".

**Exit**: we can deploy, do a canary, roll back and lose a node without a major incident.

### 3.11 Step 9 — Simulated multi-region

**Measured problem**: distant users suffer the latency of a single region; a region failure makes the service unavailable.

**Smallest building block**: two "regions" simulated on the lab machine (two clusters or two isolated namespaces), asynchronous replication, global router, latency injected by Toxiproxy, conflict policy and failover (`§6.8`, `§6.7`, `§5.1`, `§5.4`).

**Experiment**: 80 ms of RTT between regions; measure local read, cross-region write, replication lag, region loss, network partition, write conflict.

| Metric | Before (target) | After (target) | Criterion |
|---|---|---|---|
| Local read p95 | reference | < 100 ms | The region brings the read closer |
| Cross-region write p95 | reference | < 300 ms | The trade-off is acceptable |
| Replication lag | — | < 5 s | The RPO is known |
| Region recovery | — | < 5 min | The RTO is tested |
| Write conflict | — | clear policy | No silent conflict |

**Failures to simulate**: loss of a region, network partition, replication lag, DNS that does not fail over, last-write conflict, return of the region after a partition.

**Deliverables**: topology, consistency policy, failover runbook, game day report, ADR "multi-region: why now?".

**Exit**: we know the RTO, the RPO and the behavior on partition. We can also say why we would **not** do active-active multi-region.

### 3.12 Step 10 — Stabilization

**Measured problem**: complexity has increased; we must prove that the system remains operable, not only fast.

**Smallest building block**: SLO and error budget, dashboards, actionable alerts, chaos game day, cost model, recovery documentation (`§12.4`, `§12.5`, `§6.9`, `§13.3`).

**Experiment**: inject a dependency failure, a node loss and a load peak; measure the detection, the MTTR, the error budget consumed and the cost per 1,000 requests.

| Metric | Before (target) | After (target) | Criterion |
|---|---|---|---|
| Detection | at the user complaint | < 1 min | The alert precedes the user |
| MTTR | unknown | < 10 min | The team knows what to do |
| SLO | absent | 99.9 % over 30 days | The SLO is measured, not hoped |
| Cost per 1,000 requests | unknown | known and tracked | The complexity is justified |
| Alerts | noisy | actionable | Every alert has an owner |

**Failures to simulate**: a complete game day with several simultaneous failures, but a limited blast radius.

**Deliverables**: SLO, dashboards, runbooks, incident report, cost model, final README.

**Exit**: the golden thread is finished. It can serve as a model, not only as code.

### 3.13 Final architecture of the golden thread

```mermaid
flowchart TB
    subgraph RegionA["Region A (simulated)"]
        CDN["CDN / edge cache"]
        GW["Traefik / API gateway"]
        APP["Stateless<br/>NestJS instances"]
        REDIS[("Redis")]
        PG[("PostgreSQL primary")]
        REP[("Read replica")]
        OBJ[("S3 object storage")]
        Q["Queue / broker"]
        W["Workers"]
        SRCH["Search service"]
        NOTIF["Notification service"]
        OBS["Prometheus / OTel / Jaeger"]
    end

    subgraph RegionB["Region B (simulated)"]
        GW2["Traefik / API gateway"]
        APP2["NestJS instances"]
        PG2[("PostgreSQL replica")]
        OBJ2[("Replicated object storage")]
    end

    U["Users"] --> CDN
    CDN --> GW
    GW --> APP
    APP --> REDIS
    APP --> PG
    PG --> REP
    APP --> OBJ
    APP --> Q
    Q --> W
    APP --> SRCH
    Q --> NOTIF
    APP --> OBS
    PG -.->|replication| PG2
    OBJ -.->|replication| OBJ2
    GW -.->|failover| GW2
    GW2 --> APP2
```

### 3.14 Expected ADRs for the golden thread

Each ADR follows the same format: context, measured problem, options, decision, consequences, removal condition.

1. `0001-modular-monolith.md`
2. `0002-postgresql-rather-than-nosql.md`
3. `0003-orm-and-sql.md`
4. `0004-externalized-sessions.md`
5. `0005-cache-aside-and-ttl.md`
6. `0006-replicas-and-read-consistency.md`
7. `0007-object-storage-and-presigned-urls.md`
8. `0008-outbox-rather-than-dual-write.md`
9. `0009-shard-key.md`
10. `0010-search-notifications-extraction.md`
11. `0011-kubernetes-and-gitops.md`
12. `0012-simulated-multi-region.md`
13. `0013-slo-and-error-budget.md`

### 3.15 Definition of Done of the golden thread

- [ ] Every step has a dated measurement sheet with machine, load, code version.
- [ ] Every building block has an ADR with measured problem, cost, removal condition.
- [ ] The main failures are simulated and documented.
- [ ] A reproducible load test exists for the final state.
- [ ] The dashboards and alerts are versioned.
- [ ] The README allows another developer to run the project.
- [ ] The rollback procedure is tested.
- [ ] The cost and the complexity are owned, not hidden.

---

## 4. Level 2 — The capstones

### 4.1 Common contract of all capstones

Every `atlas-*` repository must contain:

| Deliverable | Expected content |
|---|---|
| **README** | Problem, users, architecture, quick start, measurement results, limits |
| **C4** | Context, containers, components; Mermaid `C4Context`/`C4Container` or flowchart if the C4 rendering is not available |
| **ADR** | At least 5 structuring decisions, with measured problem and rejected alternative |
| **OpenAPI** | 3.1 contract, RFC 9457 errors, pagination, idempotency |
| **Tests** | Domain, integration, e2e, contract; failure tests |
| **Load scripts** | Versioned `k6`, profiles and load steps |
| **Results table** | Before/after, p50/p95/p99, throughput, errors, saturation |
| **Failures** | Toxiproxy, WireMock, LocalStack or Chaos Mesh scenarios |
| **Runbook** | Start, stop, incident, rollback |
| **Security** | Threat model, secrets, isolation, dependencies |
| **`docs/patterns.md`** | Mapping between the code and the sheets of `CATALOG.md` |
| **`mesures/`** | One sheet per campaign, never a number without context |

**License**: MIT by default, unless a dependency or component imposes another license. The license is indicated in each repository, not only in the curriculum.

**Rule**: a capstone is not finished when "it works". It is finished when we can **prove** what was measured, what failed and what remains fragile.

### 4.2 Table of the capstones

| Code | Repository | Reference case | Full-time duration | Dominant patterns |
|---|---|---:|---|
| CAP-C | `atlas-commerce` | Amazon / Shopify type e-commerce | 6 weeks | Index, cache, stock, outbox, saga, search |
| CAP-R | `atlas-ride` | Uber / Yango type ride-hailing | 6 weeks | Geospatial, matching, sharding, WebSocket |
| CAP-S | `atlas-stream` | Netflix / YouTube type streaming | 5 weeks | Encoding, HLS/DASH, CDN, object storage |
| CAP-V | `atlas-visio` | Zoom type video conferencing | 5 weeks | WebRTC, SFU, TURN, signaling |
| CAP-H | `atlas-chat` | Discord / WhatsApp type chat | 6 weeks | Large-scale WebSocket, partitions, coalescing |
| CAP-A | `atlas-assistant` | Real-time conversational assistant | 5 weeks | GPU queues, batching, streaming, RAG |
| CAP-P | `atlas-pay` | Payments | 5 weeks | Idempotency, ledger, outbox, saga, webhooks |
| CAP-Q | `atlas-search` | Search | 4 weeks | Inverted index, CDC, relevance, cache |
| CAP-T | `atlas-tickets` | High-demand ticketing | 4 weeks | Lock, hold, queue, fair queuing |
| CAP-D | `atlas-feed` | Social network and feed | 5 weeks | Fan-out, feed cache, CQRS, CRDT |
| CAP-O | `atlas-platform` | Operations foundation | 3 weeks | Kubernetes, GitOps, observability, chaos |
| CAP-M | `atlas-mega` | Very large-scale synthesis | 6–8 weeks | Composition, SLO, multi-region, cost |

**Minimum path**: C + R + H (or C + P + T depending on the objective). **Complete path**: all the repositories, in the order that suits you.

---

### 4.3 `atlas-commerce` — mini e-commerce

**Real reference case**: Amazon / Shopify type e-commerce (`REAL-WORLD-CASES.md` §1). Sources: `S-AMZ`, `S-SHOP`, `S-EBAY`, `S-ZALANDO`, `S-BOOKING`, `S-SDI1`, `S-MP`, `S-STRIPE-IDEM`.

**Objectives**:

- catalog, variants, prices, availability;
- search and facets;
- cart and checkout;
- stock with reservation and expiration;
- simulated payment with idempotency and webhooks;
- asynchronous orders, emails and fulfillment;
- web/mobile BFF, with a GraphQL variant compared to REST;
- OAuth/OIDC connection to the back-office through a simulated provider;
- ubiquitous language and domain boundaries (catalog, cart, order, stock);
- minimal back-office.

**Target architecture**:

```mermaid
flowchart LR
    W["Web / mobile"] --> CDN["CDN"]
    CDN --> GW["API gateway / BFF"]
    GW --> CAT["Catalog"]
    GW --> SEARCH["Search"]
    GW --> CART["Cart"]
    GW --> CHECK["Checkout"]
    CHECK --> STOCK[("Stock")]
    CHECK --> PAY["Payment / simulated PSP"]
    CHECK --> ORD[("Orders")]
    CAT --> CACHE[("Cache")]
    CAT --> PG[("PostgreSQL")]
    ORD --> OUT["Outbox"]
    OUT --> Q["Queue"]
    Q --> EMAIL["Email / fulfillment"]
    SEARCH --> IDX[("Search index")]
    PG -.->|CDC / outbox| IDX
```

**Patterns covered**: `§1.1`–`§1.5`, `§2.1`–`§2.5`, `§2.6`, `§2.9`, `§2.12`, `§2.15`, `§2.16`, `§3.1`, `§3.3`–`§3.6`, `§4.1`, `§4.4`–`§4.8`, `§6.1`–`§6.5`, `§7.1`, `§7.2`, `§7.6`, `§7.7`, `§7.9`, `§7.10`, `§8.1`, `§8.3`, `§8.7`, `§11.1`, `§11.2`, `§11.3`, `§11.4`, `§12.1`–`§12.5`, `§13.3`–`§13.5`, `§A.2`, `§A.5`, `§A.6`, `§A.7`, `§A.10`.

**Measurement experiments**:

| Experiment | Before (target) | After (target) | Criterion |
|---|---|---|---|
| Catalog 100,000 products, read | p95 > 500 ms without index | p95 < 80 ms with index | The index serves the real query |
| Repeated product pages | DB at 100 % | cache hit > 85 %, DB QPS −70 % | The cache reduces the load |
| Checkout two buyers, last item | oversell risk | 0 oversell | The atomic constraint wins |
| Payment replayed 10 times | double-charge risk | 0 double effect | Idempotency is proven |
| Slow PSP / timeout | blocked request | p95 < 2 s, controlled error, idempotent retry | Checkout degrades cleanly |
| Email / fulfillment | in the request | stable checkout p95, queue drained < 60 s | Asynchrony protects checkout |
| Search after write | immediate index | lag < 5 s with CDC/outbox | The business accepts this delay |
| BFF GraphQL vs REST | 3 REST calls per screen | 1 GraphQL request | Calls and size measured, N+1 controlled |
| Simulated OAuth/OIDC | home-made login | validated token, bad audiences refused | Every refusal case is tested |
| CQRS tracking projection | read in the write tables | dedicated projection | Lag < 1 s, simpler read |
| Online schema migration | downtime | 0 downtime | Dual write + backfill measured |
| Simulated Black Friday peak | 100 req/s | p95 < 300 ms, errors < 0.1 % | The protection holds |

**Failures to simulate**: slow database, missing index, cold cache, stampede, Redis down, PSP timeout, duplicated webhook, saturated queue, dead consumer, negative stock, schema migration in progress.

**Specific deliverables**: stock schema with constraint, idempotency table, fake WireMock PSP, concurrent checkout scenario, oversell report, freight table.

**Duration**: 6 weeks full time. **Exit**: no oversell, no double payment, a measured search and a checkout that degrades cleanly.

---

### 4.4 `atlas-ride` — ride-hailing and real-time geolocation

**Real reference case**: Uber / Yango type ride-hailing (`REAL-WORLD-CASES.md` §2). Sources: `S-H3`, `S-H3-REPO`, `S-S2`, `S-POSTGIS`, `S-UBER`, `S-GRAB`, `S-SDI2`.

**Objectives**:

- ingestion of GPS positions;
- geospatial index and proximity queries;
- matching and assignment of a trip;
- real-time tracking of the driver and the passenger;
- ETA and simple dynamic pricing;
- history and billing;
- management of cities and shards;
- an ownership registry of the shards (etcd) with leader election.

**Target architecture**:

```mermaid
flowchart LR
    DRV["Driver app"] -->|positions| ING["Ingestion"]
    RID["Passenger app"] -->|request| DISP["Dispatch"]
    ING --> K["Stream / queue"]
    K --> GEO["H3 / PostGIS geospatial index"]
    K --> AGG["Supply / demand aggregates"]
    DISP --> GEO
    DISP --> MATCH["Matching and scoring"]
    MATCH --> LOCK["Lease / lock"]
    LOCK --> TRIP[("Trips")]
    TRIP --> WS["WebSocket tracking"]
    TRIP --> PAY["Payment"]
    GEO --> CACHE[("Hot cache")]
    AGG --> PRICE["Dynamic pricing"]
```

**Patterns covered**: `§1.2`–`§1.4`, `§2.7`, `§2.8`, `§2.13`, `§2.14`, `§3.1`, `§3.3`, `§4.1`–`§4.3`, `§5.2`, `§5.3`, `§6.1`, `§6.2`, `§6.5`, `§6.7`, `§6.8`, `§7.3`, `§7.4`, `§8.1`, `§8.7`, `§9.1`–`§9.3`, `§12.1`–`§12.3`, `§A.1`, `§A.9`.

**Measurement experiments**:

| Experiment | Before (target) | After (target) | Criterion |
|---|---|---|---|
| "All points" search | full scan | PostGIS/GiST or H3 | p95 < 50 ms over 100,000 points |
| Candidates read | all | < 500 per request | The radius is correct |
| Missed boundary results | unknown | < 1 % | Neighboring cells are enough |
| Ingestion 1,000 drivers / 1 s | 1 SQL write per point | batch + stream | 5,000 positions/s, p95 < 100 ms |
| Two passengers, same driver | double assignment possible | 0 double assignment | The lease/conditional write wins |
| City with 80 % of the drivers | hot shard | imbalance < 1.5× after moving | The placement is measured |
| WebSocket tracking | polling | latency < 200 ms | The real-time is noticeable |
| Failure of a shard | dispatch loss | failover < 60 s | The service continues |
| Leader election | — | etcd 3 nodes | Recovery < 10 s, zero double owner |

**Failures to simulate**: GPS latency, duplicate positions, packet loss, hot shard, expired lock, two simultaneous acceptances, geospatial index unavailable, WebSocket reconnecting en masse.

**Specific deliverables**: set of 100,000 points, PostGIS and H3 queries compared, driver simulator, double-assignment test, per-city dashboard.

**Duration**: 6 weeks. **Exit**: no trip assigned twice, a measured proximity search and a hot shard moved without loss.

---

### 4.5 `atlas-stream` — video streaming

**Real reference case**: Netflix / YouTube type streaming (`REAL-WORLD-CASES.md` §3). Sources: `S-NETFLIX-OC`, `S-NETFLIX`, `S-DASHIF`, `S-RFC8216`, `S-SPOTIFY`, `S-HPBN`.

**Objectives**:

- ingest a small test video;
- produce several qualities with `ffmpeg`;
- package HLS (and documented DASH variant);
- serve the segments through object storage and cache;
- measure startup, rebuffering and quality switching;
- catalog and metadata;
- playback telemetry.

**Target architecture**:

```mermaid
flowchart LR
    SRC["Source video"] --> ENC["ffmpeg encoding"]
    ENC --> LAD["Bitrate ladder"]
    LAD --> PACK["HLS / DASH packaging"]
    PACK --> OBJ[("Object storage")]
    OBJ --> ORIGIN["Origin"]
    ORIGIN --> CACHE["Cache / local CDN"]
    CACHE --> PLAYER["Player"]
    META[("Catalog")] --> PLAYER
    PLAYER --> TEL["Telemetry"]
    TEL --> OBS["Metrics"]
```

**Patterns covered**: `§2.11`, `§2.13`, `§3.1`, `§3.6`, `§4.1`, `§4.3`, `§6.6`, `§6.8`, `§8.6`, `§9.5`, `§12.1`–`§12.3`, `§13.1`.

**Measurement experiments**:

| Experiment | Before (target) | After (target) | Criterion |
|---|---|---|---|
| 3-quality encoding | a single quality | 360p / 720p / 1080p | Time and size are known |
| Startup | direct origin | local cache | < 2 s on LAN |
| Rebuffering under 2 Mbps | fixed bitrate | adapted variant | < 1 % of playback time |
| Origin bandwidth | 100 % | cache hit > 90 % | −80 % of origin bandwidth |
| Segment purge | — | measured propagation | The delay is acceptable |
| Network loss | continuous playback | quality switching | The player does not block |

**Failures to simulate**: missing segment, cold cache, slow origin, limited bandwidth, invalid playlist, object storage unavailable, purge not propagated.

**Specific deliverables**: `ffmpeg` scripts, playlists, small test player, bandwidth report, cost calculation for N simultaneous viewers.

**Duration**: 5 weeks. **Exit**: we know how to calculate the required bandwidth and prove that a cache reduces the origin load.

---

### 4.6 `atlas-visio` — video conferencing

**Real reference case**: Zoom type video conferencing (`REAL-WORLD-CASES.md` §4). Sources: `S-WEBRTC`, `S-RFC8825`, `S-RFC8826`, `S-RFC6455`, `S-LIVEKIT`, `S-JITSI`, `S-PION`, `S-MEDIASOUP`.

**Objectives**:

- signaling (create, join, leave);
- room with 2, then 4 participants;
- media through an open-source SFU;
- TURN when NAT requires it;
- chat and presence during the meeting;
- measurement of latency, loss, jitter and bandwidth;
- simple recording or quality trace.

**Target architecture**:

```mermaid
flowchart LR
    A["Client A"] <-->|SRTP media| SFU["SFU"]
    B["Client B"] <-->|SRTP media| SFU
    C["Client C"] <-->|SRTP media| SFU
    A -->|signaling| SIG["Signaling"]
    B -->|signaling| SIG
    C -->|signaling| SIG
    A -.->|difficult NAT| TURN["TURN"]
    B -.->|difficult NAT| TURN
    SFU --> OBS["Quality and metrics"]
    SIG --> OBS
```

**Patterns covered**: `§1.4`, `§1.5`, `§4.2`, `§6.1`, `§6.8`, `§7.4`, `§9.1`, `§9.2`, `§9.4`, `§11.1`, `§11.3`, `§12.2`, `§12.3`.

**Measurement experiments**:

| Experiment | Before (target) | After (target) | Criterion |
|---|---|---|---|
| 2 participants P2P | — | latency < 100 ms LAN | P2P is enough for two |
| 4 participants SFU | P2P does not hold | latency < 150 ms | The SFU is justified |
| 5 % packet loss | cut audio | usable audio | Audio priority works |
| 20 % loss | unusable video | degraded video, session maintained | The degradation is controlled |
| Bandwidth per client | unknown | measured | The network cost is known |
| Forced TURN | blocked NAT | session established | The fallback works |
| Zone outage | lost session | new sessions routed | Zone routing works |

**Failures to simulate**: packet loss, jitter, restrictive NAT, TURN unavailable, overloaded SFU, zone outage, client reconnection.

**Specific deliverables**: SFU configuration, test page, network scenarios, quality report, TURN runbook.

**Duration**: 5 weeks. **Exit**: we know how to choose P2P, SFU or MCU with measurements, not by intuition.

---

### 4.7 `atlas-chat` — real-time chat

**Real reference case**: Discord / WhatsApp type chat (`REAL-WORLD-CASES.md` §5). Sources: `S-DISCORD-B`, `S-DISCORD-T`, `S-SLACK`, `S-SIGNAL`, `S-MATRIX`, `S-RFC6455`.

**Objectives**:

- direct and group messages;
- history and search;
- presence and "typing";
- attachments;
- synchronization after disconnection;
- fan-out to the clients;
- partition key and hot partitions;
- message storage in an emulated NoSQL database (DynamoDB LocalStack, or ScyllaDB if available).

**Target architecture**:

```mermaid
flowchart LR
    C1["Client 1"] <-->|WebSocket| GW["Real-time gateway"]
    C2["Client 2"] <-->|WebSocket| GW
    C3["Client 3"] <-->|WebSocket| GW
    GW --> MSG["Message service"]
    MSG --> DS["Data service / coalescing"]
    DS --> DB[("Partitioned messages")]
    DS --> CACHE[("Hot cache")]
    MSG --> FAN["Fan-out / pub-sub"]
    FAN --> GW
    MSG --> IDX[("Search index")]
    MSG --> OBJ[("Attachments")]
    PRES["Presence"] --> GW
```

**Patterns covered**: `§1.2`–`§1.4`, `§2.6`–`§2.8`, `§2.11`, `§3.1`, `§3.3`, `§3.5`, `§4.1`–`§4.3`, `§4.9`, `§5.1`, `§5.5`, `§6.5`, `§7.4`, `§7.7`, `§8.7`, `§9.1`, `§9.2`, `§11.4`, `§12.1`–`§12.3`, `§A.8`, `§A.9`, `§A.13`.

**Measurement experiments**:

| Experiment | Before (target) | After (target) | Criterion |
|---|---|---|---|
| 1 million messages, recent read | scan / bad key | p95 < 50 ms | The partition key is good |
| History read | p95 > 300 ms | p95 < 100 ms | The time bucket is correct |
| 10,000 WebSockets | one instance | several gateways | Memory per connection measured |
| Very active channel | a hot partition | coalescing | DB QPS −80 % for the same clients |
| Channel of 10,000 members | write fan-out | read fan-out or hybrid | Latency < 1 s, measured cost |
| Mass reconnection | storm | backoff/jitter | The registry does not saturate |
| Presence | polling | TTL lease | Detection < 30 s |
| NoSQL message storage | PostgreSQL | emulated DynamoDB/Scylla | Recent p95 < 50 ms, measured cost |

**Failures to simulate**: hot partition, killed gateway, mass reconnection, duplicated message, out-of-order message, wrong presence cache, orphaned attachment.

**Specific deliverables**: partition schema, WebSocket load test, hot channel simulator, fan-out report, presence policy.

**Duration**: 6 weeks. **Exit**: a hot partition no longer blocks the cluster, and the fan-out cost is quantified.

---

### 4.8 `atlas-assistant` — real-time conversational assistant

**Real reference case**: real-time conversational assistant (`REAL-WORLD-CASES.md` §6). Sources: `S-VLLM`, `S-PAGED`, `S-ANYSCALE`, `S-HF`, `S-MLS`, `S-RAY`.

**Objectives**:

- ML gateway with auth and quotas;
- fake model to measure without a heavy GPU;
- request queue and scheduler;
- token streaming in SSE;
- RAG on a small corpus;
- semantic cache with a measured threshold;
- cancellation and backpressure.

**Target architecture**:

```mermaid
flowchart LR
    U["User"] --> GW["Model gateway"]
    GW --> AUTH["Auth / quotas"]
    AUTH --> Q["Queue / scheduler"]
    Q --> W1["Inference worker 1"]
    Q --> W2["Inference worker 2"]
    W1 --> TOK["Token streaming"]
    W2 --> TOK
    TOK --> GW
    GW --> RAG["RAG"]
    RAG --> VDB[("Vector index")]
    RAG --> DOC[("Documents")]
    GW --> CACHE[("Semantic cache")]
    GW --> OBS["TTFT, tokens/s, cost"]
```

**Patterns covered**: `§4.1`, `§4.8`, `§4.9`, `§6.1`, `§6.2`, `§6.3`, `§6.4`, `§6.5`, `§6.6`, `§7.5`, `§7.9`, `§8.6`, `§10.1`–`§10.5`, `§12.1`–`§12.4`, `§A.12`.

**Measurement experiments**:

| Experiment | Before (target) | After (target) | Criterion |
|---|---|---|---|
| Fake model, 1 worker | simple FIFO | scheduler | TTFT < 300 ms under low load |
| Long request + short requests | short p99 explodes | priority / limit | Short p99 < 1 s |
| Saturated queue | unlimited memory | backpressure | Clear 429, bounded queue |
| SSE streaming | full wait | progressive tokens | First token < 300 ms |
| RAG | answer without context | recall@k > 80 % on a labeled set | The context is useful |
| Semantic cache | 0 % hit | hit > 30 %, 0 critical wrong answer | The threshold is measured |
| Cancellation | computation continues | effective stop | Resources are released |

**Failures to simulate**: slow worker, dead worker, saturated queue, client disconnecting, model returning an error mid-stream, wrong semantic cache, exceeded quota.

**Specific deliverables**: fake model with controlled latency, scheduler, SSE, RAG question set, TTFT/tokens/s report, cost analysis.

**Duration**: 5 weeks. **Exit**: the queue stays bounded, the first token is measured and the semantic cache is disabled if its error rate is unacceptable.

---

### 4.9 `atlas-pay` — payments and ledger

**Real reference case**: payments (`REAL-WORLD-CASES.md` §7). Sources: `S-STRIPE-IDEM`, `S-STRIPE-MIG`, `S-STRIPE-RL`, `S-PCI`, `S-MP`, `S-DDIA`.

**Objectives**:

- authorize, capture, refund, void;
- double-entry ledger;
- idempotency keys and replay;
- signed and deduplicated PSP webhooks;
- outbox and reconciliation;
- online schema migration;
- audit and merchant quotas;
- event-sourced ledger (immutable journal + snapshots);
- multi-step payment saga with compensation;
- PSP adapter/ambassador (timeouts, retries, signature).

**Target architecture**:

```mermaid
flowchart LR
    M["Merchant"] --> API["Payment API"]
    API --> IDEM[("Idempotency keys")]
    API --> PAY["Payment service"]
    PAY --> LEDGER[("Ledger")]
    PAY --> PSP["Simulated PSP"]
    PAY --> FRAUD["Simple anti-fraud"]
    PAY --> VAULT["Tokenization"]
    PSP -->|signed webhook| WH["Webhooks"]
    WH --> LEDGER
    PAY --> OUT["Outbox"]
    OUT --> Q["Broker"]
    Q --> RECON["Reconciliation"]
    Q --> NOTIF["Notifications"]
```

**Patterns covered**: `§2.10`, `§2.15`, `§4.1`, `§4.4`–`§4.8`, `§5.1`, `§5.3`, `§5.4`, `§6.1`–`§6.3`, `§6.5`, `§6.7`, `§7.1`, `§7.3`, `§7.6`, `§8.2`, `§8.3`, `§8.7`, `§11.1`, `§11.3`, `§11.4`, `§12.1`–`§12.5`, `§A.5`, `§A.11`, `§A.12`.

**Measurement experiments**:

| Experiment | Before (target) | After (target) | Criterion |
|---|---|---|---|
| Same request 10 times | possible double charge | 0 double effect | The idempotency key wins |
| Cut after write, before response | unknown state | replay returns the initial result | The client can retry |
| Duplicated webhook | double credit | 0 double credit | Deduplication by identifier |
| Outbox worker killed | lost event | 0 loss after recovery | The outbox covers the cut |
| Slow PSP | blocked checkout | timeout + idempotent retry | The system remains usable |
| Online migration | downtime | 0 downtime | Dual write + backfill |
| Inconsistent ledger | undetected | reconciliation alerts | The balance is verifiable |
| Event-sourced ledger | current state only | journal + snapshot | Rebuild < 5 s |
| Payment saga | step failure | compensation | No stuck saga |

**Failures to simulate**: PSP timeout, duplicated webhook, out-of-order webhook, dead worker, slow database, interrupted migration, double submission, idempotency key reused with other parameters.

**Specific deliverables**: ledger schema, idempotency table, fake WireMock PSP, migration scenario, reconciliation report, simplified PCI threat model.

**Duration**: 5 weeks. **Exit**: zero double charge, zero lost movement, migration without downtime and idempotent webhooks.

---

### 4.10 `atlas-search` — search

**Real reference case**: search (`REAL-WORLD-CASES.md` §8). Sources: `S-LUCENE`, `S-ELASTIC`, `S-ES`, `S-OS`, `S-MEILI`, `S-TYPESENSE`, `S-SDI1`, `S-SHOP`.

**Objectives**:

- full-text search with typo tolerance;
- synonyms, accents, languages;
- facets, filters, sorting;
- autocomplete;
- asynchronous indexing;
- relevance evaluation on a labeled set;
- multi-tenant isolation;
- federated search (scatter/gather) over two indexes, with score merging.

**Target architecture**:

```mermaid
flowchart LR
    U["Client"] --> QS["Search service"]
    QS --> CACHE[("Query cache")]
    QS --> ENGINE["Search engine"]
    ENGINE --> INV[("Inverted index")]
    ENGINE --> VEC[("Vector index (optional)")]
    DB[("Source database")] --> CDC["CDC / outbox"]
    CDC --> IDX["Indexer"]
    IDX --> ENGINE
    RANK["Ranking"] --> QS
    LOG["Clicks and queries"] --> RANK
    QS --> SUG["Autocomplete"]
```

**Patterns covered**: `§2.1`, `§2.2`, `§2.3`, `§2.5`, `§2.12`, `§2.16`, `§3.1`, `§3.4`, `§3.5`, `§4.1`, `§7.3`, `§7.7`, `§8.4`, `§10.4`, `§11.4`, `§12.2`, `§A.7`, `§A.9`, `§A.10`.

**Measurement experiments**:

| Experiment | Before (target) | After (target) | Criterion |
|---|---|---|---|
| `LIKE '%word%'` over 100,000 documents | p95 > 1 s | p95 < 50 ms with inverted index | The separate engine is justified |
| Index freshness | immediate search | lag < 2 s | The business accepts this delay |
| Very frequent query | database solicited | cache hit > 70 % | The cache reduces the load |
| Set of 50 labeled queries | not measured | recall@10 > 80 % | Relevance is evaluated |
| Two tenants | possible leak | 0 leak | The tenant filter is proven |
| Autocomplete | slow | p95 < 100 ms | Debounce and cache are enough |
| Engine failure | search unavailable | degradation or clear message | The rest of the site works |
| Federated search | one index | two indexes + merge | p95 < 150 ms, measured recall |

**Failures to simulate**: stopped indexer, stale index, unavailable engine, very hot query, deleted document, multi-tenant leak, engine migration.

**Specific deliverables**: document set, labeled query set, recall/precision report, indexing lag dashboard, tenant isolation test.

**Duration**: 4 weeks. **Exit**: we no longer confuse speed and relevance; the engine is added only if the database index is no longer enough.

---

### 4.11 `atlas-tickets` — high-demand ticketing

**Real reference case**: ticketing (`REAL-WORLD-CASES.md` §9). Sources: `S-QUEUEIT`, `S-SEATGEEK`, `S-BOOKING`, `S-STRIPE-RL`, `S-SDI2`.

**Objectives**:

- event catalog and seat map;
- seat inventory;
- temporary reservation with expiration;
- payment and ticket issuance;
- virtual waiting room;
- simple anti-bot;
- sales audit.

**Target architecture**:

```mermaid
flowchart LR
    U["Buyer"] --> EDGE["Edge / simple WAF"]
    EDGE --> WR["Virtual waiting room"]
    WR -->|admission token| TIX["Ticketing service"]
    TIX --> INV[("Stock and seats")]
    TIX --> LOCK["Lock / hold"]
    LOCK --> INV
    TIX --> PAY["Payment"]
    PAY --> ORD[("Orders")]
    TIX --> BOT["Simple anti-bot"]
    WR --> Q[("FIFO queue / lottery")]
    ADMIN["Event team"] --> WR
    ORD --> AUDIT[("Audit")]
```

**Patterns covered**: `§1.5`, `§2.6`, `§3.1`, `§4.1`, `§4.5`, `§4.6`, `§4.9`, `§5.3`, `§5.4`, `§6.5`, `§6.6`, `§6.9`, `§7.1`, `§7.4`, `§7.5`, `§7.6`, `§7.9`, `§8.3`, `§11.1`, `§11.4`, `§12.1`–`§12.5`, `§A.12`.

**Measurement experiments**:

| Experiment | Before (target) | After (target) | Criterion |
|---|---|---|---|
| 1,000 simultaneous reservations | double sale possible | 0 double sale | The constraint/lock wins |
| Expired hold | blocked stock | automatic release | The stock comes back |
| Opening peak | downstream system saturated | admission 100 req/s | The waiting room protects |
| Slow payment | blocked seat | extended or released hold | The trade-off is measured |
| Simple bot | exhausted stock | limit and verification | Bots do not take everything |
| Payment failure | lost seats | clear degraded mode | The experience remains explainable |
| Queue | massive arrival | admission token | Waiting perceived as fair |

**Failures to simulate**: double click, two buyers same seat, expired hold, unavailable payment, bypassed queue, bot, 10× peak, restart during the sale.

**Specific deliverables**: seat schema, double-sale test, peak simulator, waiting room, fairness report, sales audit.

**Duration**: 4 weeks. **Exit**: no seat sold twice, and the downstream system is never exposed to the full peak.

---

### 4.12 `atlas-feed` — social network and activity feed

**Real reference case**: social network and feed (`REAL-WORLD-CASES.md` §10). Sources: `S-SDI1`, `S-DDIA`, `S-DISCORD-T`, `S-SLACK`; the public numbers and detailed references of the case are in `REAL-WORLD-CASES.md` §10.

**Objectives**:

- profiles and social graph;
- posts, media, likes, comments;
- personalized feed;
- write and read fan-out;
- feed cache and invalidation;
- distributed counters and simple CRDT;
- per-audience confidentiality;
- read replicas for the graph and the posts;
- CQRS between post writes and feed projections.

**Target architecture**:

```mermaid
flowchart LR
    U["User"] --> API["Feed API"]
    API --> AGG["Feed aggregator"]
    AGG --> GRAPH[("Social graph")]
    AGG --> POST[("Posts")]
    AGG --> CAND["Candidates"]
    CAND --> PRED["Simple score"]
    PRED --> RANK["Ranking"]
    RANK --> CACHE[("Feed cache")]
    CACHE --> API
    POST --> MEDIA[("Media storage")]
    POST --> SEARCH[("Search index")]
    API --> NOTIF["Notifications"]
```

**Patterns covered**: `§2.5`, `§2.7`, `§2.11`, `§2.12`, `§3.1`, `§3.4`, `§3.6`, `§4.2`, `§4.3`, `§5.1`, `§5.5`, `§7.2`, `§7.4`, `§7.7`, `§8.4`, `§8.7`, `§9.1`, `§9.2`, `§11.4`, `§12.2`, `§A.2`, `§A.7`, `§A.9`, `§A.13`.

**Measurement experiments**:

| Experiment | Before (target) | After (target) | Criterion |
|---|---|---|---|
| Feed of a user following 1,000 people | heavy read fan-out | p95 < 100 ms | The fan-out model is chosen |
| High-audience account | write fan-out explodes | hybrid fan-out | The cost per follower is bounded |
| Feed cache | database solicited | hit > 80 % | The cache is profitable |
| New post | invalidation | lag < 1 s | The feed stays fresh |
| Concurrent likes | wrong counter | CRDT convergence | No negative counter |
| Confidentiality | possible leak | 0 unauthorized access | The test proves it |
| Media | overloaded database | CDN | The database no longer carries the media |
| Feed read on replica | primary | replica | Primary CPU −40 %, lag < 1 s |
| CQRS feed projection | read in the write tables | dedicated projection | Lag < 1 s, simpler read |

**Failures to simulate**: famous account, cold cache, lost invalidation, deleted post still in cache, diverging counter, network partition, confidentiality leak.

**Specific deliverables**: graph schema, fan-out simulator, feed cache, CRDT test, confidentiality test, cost-per-read report.

**Duration**: 5 weeks. **Exit**: the feed is fast for a normal account and does not collapse for a famous account.

---

### 4.13 `atlas-platform` — operations foundation

**Real reference case**: SRE and platform practices; `REAL-WORLD-CASES.md` §13 gives the measurement plan on the lab machine. Sources: `S-K8S`, `S-K3S`, `S-ARGOCD`, `S-CHAOS-MESH`, `S-LITMUS`, `S-PROM`, `S-OTEL`, `S-SRE`, `S-SREW`, `S-CE`.

**Objectives**:

- reproducible `k3d` or `k3s` cluster;
- GitOps with Argo CD;
- centralized observability;
- resource policies and quotas;
- blue/green and canary deployment;
- feature flags;
- controlled chaos engineering;
- secrets and network isolation;
- an emulated serverless function (Lambda LocalStack or Knative) for a simple job, with measured cold start;
- etcd for leader election and configuration state;
- two simulated cluster regions and a tested failover.

**Target architecture**:

```mermaid
flowchart LR
    GIT["Git"] --> ARGO["Argo CD"]
    ARGO --> K8S["k3s / k3d"]
    K8S --> APPS["atlas-* applications"]
    APPS --> OTEL["OpenTelemetry Collector"]
    OTEL --> PROM["Prometheus"]
    OTEL --> JAEGER["Jaeger / Tempo"]
    PROM --> GRAF["Grafana"]
    CHAOS["Chaos Mesh / Litmus"] --> K8S
    K8S --> SECRETS["Secrets"]
    K8S --> NET["NetworkPolicy"]
```

**Patterns covered**: `§1.5`, `§6.7`–`§6.9`, `§8.5`, `§8.6`, `§11.3`, `§12.1`–`§12.5`, `§13.1`–`§13.6`, `§A.1`, `§A.4`, `§A.11`.

**Measurement experiments**:

| Experiment | Before (target) | After (target) | Criterion |
|---|---|---|---|
| GitOps deployment | manual | < 5 min | The drift is corrected |
| Canary 1 % → 100 % | abrupt switch | errors per version compared | The canary is observable |
| Killed pod | unavailability | 0 lost requests | Probes and PDB work |
| Drained node | outage | 0 loss | The drain is tested |
| Chaos Mesh | untested failure | detection < 1 min | Alert and runbook exist |
| Expired certificate | silent failure | alert before expiry | Rotation is planned |
| Serverless cold start | service always on | emulated Lambda | Cold start measured, cost compared |
| etcd leader election | — | 3 nodes | Recovery < 10 s, zero double leader |
| Region failover | unavailability | two simulated regions | RTO < 5 min, RPO known |
| Cluster cost | unknown | measured | Quotas are justified |

**Failures to simulate**: pod kill, node drain, OOM, bad probe, image pull error, certificate expiry, too-strict network policy, missing secret, GitOps drift.

**Specific deliverables**: infrastructure repository, manifests, dashboards, policies, runbooks, game day report.

**Duration**: 3 weeks. **Exit**: the platform is reproducible, observable and tested by failure, not only installed.

---

## 5. Level 3 — Very large-scale synthesis

### 5.1 `atlas-mega` — the synthesis project

**Goal**: assemble several capstones into a coherent system, like a real-time marketplace: catalog and search, payment, support chat, event ticketing, seller feed, notifications.

**It is not** a new giant monolith. It is a **composition by contracts**: each service keeps its repository, its OpenAPI or proto, its data and its runbook. `atlas-mega` provides the router, the identity, the observability, the SLOs, the load scenarios and the game days.

**Target architecture**:

```mermaid
flowchart TB
    CDN["CDN / WAF"] --> GW["API gateway"]
    GW --> BFF["Web / mobile BFF"]
    BFF --> CAT["atlas-commerce"]
    BFF --> SEARCH["atlas-search"]
    BFF --> PAY["atlas-pay"]
    BFF --> TICK["atlas-tickets"]
    BFF --> CHAT["atlas-chat"]
    BFF --> FEED["atlas-feed"]
    BFF --> ASSIST["atlas-assistant"]
    CAT --> Q["Broker / events"]
    PAY --> Q
    TICK --> Q
    CHAT --> Q
    FEED --> Q
    Q --> NOTIF["Notifications"]
    Q --> OBS["Observability"]
    OBS --> SLO["SLO / alerts"]
    PLATFORM["atlas-platform"] --> GW
    PLATFORM --> BFF
    PLATFORM --> CAT
    PLATFORM --> SEARCH
    PLATFORM --> PAY
    PLATFORM --> TICK
    PLATFORM --> CHAT
    PLATFORM --> FEED
    PLATFORM --> ASSIST
```

**Patterns covered**: all those of the complete path, with priority on `§5.1`, `§5.2`, `§5.4`, `§6.7`–`§6.9`, `§8.4`, `§8.5`, `§8.7`, `§12.4`, `§12.5`, `§13.2`–`§13.6`, `§A.1`–`§A.13`.

**Measurement experiments**:

| Experiment | Before (target) | After (target) | Criterion |
|---|---|---|---|
| Complete purchase flow | separate services | p95 < 500 ms | The composition remains usable |
| `atlas-search` failure | blocked purchase | degraded purchase, missing search | Isolation works |
| `atlas-pay` failure | lost order | pending order, replay | The saga compensates |
| Ticketing peak | saturated services | waiting room protects | The blast radius is limited |
| Region loss | unavailability | RTO < 5 min | The failover is tested |
| Game day | unknown | MTTR < 15 min | The team knows how to react |
| Cost | unknown | cost per flow | The complexity is justified |

**Failures to simulate**: loss of a service, loss of a region, saturated broker, slow payment, stale search, unavailable chat, ticketing peak, expired certificate, configuration drift.

**Deliverables**: overall README, C4 context and containers, inter-service contracts, global SLO, dashboards, runbooks, game day report, cost model, security analysis.

**Duration**: 6–8 weeks. **Exit**: the composite system holds an SLO, degrades cleanly and does not depend on any undocumented single point.

---

## 6. Pattern × project matrix

### 6.1 How to read the matrix

- **●**: **main** pattern, implemented, measured and documented in this repository.
- **○**: **secondary** pattern, practiced or observed in this repository, without being the main subject.
- **—**: not targeted by this repository.

A pattern is considered **covered** as soon as it has at least one **●** in the complete path. The matrix is a coverage contract, not an obligation to code everything in each project. A **●** commits the repository to implement and measure the pattern; the experiment tables of the project sheets give the minimum, not an exhaustive list.

| Code | Project |
|---|---|
| **FIL** | `atlas-core` |
| **CAP-C** | `atlas-commerce` |
| **CAP-R** | `atlas-ride` |
| **CAP-S** | `atlas-stream` |
| **CAP-V** | `atlas-visio` |
| **CAP-H** | `atlas-chat` |
| **CAP-A** | `atlas-assistant` |
| **CAP-P** | `atlas-pay` |
| **CAP-Q** | `atlas-search` |
| **CAP-T** | `atlas-tickets` |
| **CAP-D** | `atlas-feed` |
| **CAP-O** | `atlas-platform` |
| **CAP-M** | `atlas-mega` |

To stay readable, the matrix tables use the short abbreviation
`F`, `C`, `R`, etc. These letters designate the projects above, never the NestJS
chapters or the design sheets.

**Distribution by family** (number of sheets of `CATALOG.md`; projects concerned, main or secondary):

| Family | Sheets | Projects concerned |
|---|---:|---|
| 1. Scaling | 5 | F, C, R, H, T, D, O, M |
| 2. Data | 16 | F, C, R, H, P, Q, T, D, M |
| 3. Cache | 6 | F, C, R, S, Q, D, M |
| 4. Messaging and asynchronous | 9 | F, C, R, S, H, A, P, Q, T, D, M |
| 5. Consistency | 5 | F, R, H, P, T, D, M |
| 6. Resilience | 9 | F, C, R, S, A, P, T, O, M |
| 7. API | 10 | F, C, R, V, H, A, P, Q, T, D, O, M |
| 8. Architecture | 7 | F, C, R, H, A, P, O, M |
| 9. Real-time | 5 | R, S, V, H, D, M |
| 10. ML | 5 | A, M |
| 11. Security | 4 | F, C, P, Q, T, D, O, M |
| 12. Observability | 5 | F, C, R, A, P, T, O, M |
| 13. Deployment | 6 | F, C, O, M |
| Appendix A | 13 | F, C, R, V, H, A, P, Q, T, D, O, M |
| **Total** | **105** | **Matrix of 105 rows, one per sheet of `CATALOG.md`** |

### 6.2 Family 1 — Scaling

| Pattern | F | C | R | S | V | H | A | P | Q | T | D | O | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1.1 Vertical | ● | ○ | — | — | — | — | — | — | — | — | — | — | ○ |
| 1.2 Horizontal | ● | ● | ● | ○ | — | ● | ○ | ○ | — | ● | ● | — | ● |
| 1.3 Load balancing | ● | ● | ○ | — | — | ○ | — | — | — | ○ | — | ○ | ● |
| 1.4 Stateless | ● | ● | ● | — | ○ | ○ | ○ | ● | — | ○ | — | — | ● |
| 1.5 Autoscaling | ● | — | — | — | — | — | ○ | — | — | ● | — | ● | ● |

### 6.3 Family 2 — Data

| Pattern | F | C | R | S | V | H | A | P | Q | T | D | O | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2.1 Index | ● | ● | ○ | — | — | ○ | — | ○ | ● | ○ | ● | — | ○ |
| 2.2 Query plans | ● | ● | — | — | — | — | — | — | ○ | — | ○ | — | — |
| 2.3 SQL optimization | ● | ● | — | — | — | — | — | ○ | ● | — | ○ | — | — |
| 2.4 Connection pool | ● | ● | — | — | — | — | — | ○ | — | — | — | — | ○ |
| 2.5 Read replicas | ● | ● | — | — | — | — | — | — | ○ | — | ● | — | ● |
| 2.6 Partitioning | ○ | ● | — | — | — | ● | — | — | — | ● | ○ | — | ● |
| 2.7 Sharding | ● | — | ● | — | — | ● | — | — | — | — | ○ | — | ● |
| 2.8 Consistent hashing | ○ | — | ● | — | — | ● | — | — | — | — | — | — | ○ |
| 2.9 CQRS | ○ | ● | — | — | — | — | — | ○ | — | — | ● | — | ○ |
| 2.10 Event sourcing | ○ | — | — | — | — | — | — | ● | — | — | — | — | ○ |
| 2.11 NoSQL databases | — | — | ○ | — | — | ● | — | — | — | — | ○ | — | ○ |
| 2.12 Full-text search | — | ● | — | — | — | — | — | — | ● | — | ○ | — | ○ |
| 2.13 Time series | — | — | ○ | — | — | — | ○ | — | — | — | — | ● | ○ |
| 2.14 Geospatial | — | — | ● | — | — | — | — | — | — | — | — | — | ○ |
| 2.15 Online schema migration | — | ● | — | — | — | — | — | ● | — | — | — | — | ○ |
| 2.16 CDC | — | ○ | — | — | — | — | — | — | ● | — | ○ | — | ○ |

### 6.4 Family 3 — Cache

| Pattern | F | C | R | S | V | H | A | P | Q | T | D | O | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 3.1 Cache-aside | ● | ● | ● | — | — | — | — | — | ● | — | ● | — | ● |
| 3.2 Write-through / write-behind | ● | ○ | — | — | — | — | — | ○ | — | — | ○ | — | — |
| 3.3 TTL | ● | ○ | ● | — | — | ○ | — | — | ○ | — | ○ | — | ○ |
| 3.4 Invalidation | ● | ● | — | — | — | — | — | — | ○ | — | ● | — | ○ |
| 3.5 Stampede | ● | ○ | — | — | — | — | — | — | ○ | — | ● | — | ○ |
| 3.6 CDN | ○ | ● | — | ● | — | — | — | — | — | — | ● | — | ● |

### 6.5 Family 4 — Messaging and asynchronous

| Pattern | F | C | R | S | V | H | A | P | Q | T | D | O | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 4.1 Message queues | ● | ● | — | ● | — | — | ● | ● | ○ | ● | ○ | — | ● |
| 4.2 Pub/sub | ● | — | ● | — | — | ● | — | — | — | — | ● | — | ● |
| 4.3 Log streaming | — | — | ● | — | — | ○ | — | — | — | — | ● | ○ | ● |
| 4.4 Outbox | ● | ● | — | — | — | — | — | ● | ○ | — | — | — | ● |
| 4.5 Saga | ○ | ● | — | — | — | — | — | ● | — | ● | — | — | ● |
| 4.6 Idempotency | ○ | ● | — | — | — | — | — | ● | — | ● | — | — | ● |
| 4.7 Exactly-once / single effect | — | ○ | — | — | — | — | — | ● | — | — | — | — | ○ |
| 4.8 DLQ | ● | ● | — | — | — | — | ○ | ● | — | — | — | — | ● |
| 4.9 Backpressure | ● | ○ | — | — | — | ○ | ● | — | — | ● | — | — | ● |

### 6.6 Family 5 — Consistency

| Pattern | F | C | R | S | V | H | A | P | Q | T | D | O | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5.1 CAP / PACELC | ○ | — | ○ | — | — | ● | — | ● | — | — | ● | — | ● |
| 5.2 Consensus | ○ | — | ● | — | — | — | — | — | — | — | — | ● | ● |
| 5.3 Distributed locks | ○ | — | ● | — | — | — | — | ○ | — | ● | — | — | ○ |
| 5.4 Distributed transactions | — | ○ | — | — | — | — | — | ● | — | ○ | — | — | ○ |
| 5.5 CRDT | — | — | — | — | — | ○ | — | — | — | — | ● | — | ○ |

### 6.7 Family 6 — Resilience

| Pattern | F | C | R | S | V | H | A | P | Q | T | D | O | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 6.1 Timeouts | ● | ● | ● | — | — | — | ● | ● | — | — | — | — | ● |
| 6.2 Retries with backoff | ● | ● | ● | — | — | — | ○ | ● | — | — | — | — | ● |
| 6.3 Circuit breaker | ● | ● | — | — | — | — | ○ | ● | — | — | — | — | ● |
| 6.4 Bulkhead | ● | ○ | — | — | — | — | ● | — | — | — | — | — | ● |
| 6.5 Rate limiting / load shedding | ● | ● | ○ | — | — | — | ● | ● | — | ● | — | — | ● |
| 6.6 Degradation | ● | ● | — | ○ | — | — | ● | ○ | — | ● | — | — | ● |
| 6.7 Failover | ● | ○ | ● | — | — | — | — | ● | — | — | — | ● | ● |
| 6.8 Multi-region | ● | ○ | ○ | ● | — | — | — | ○ | — | — | — | ● | ● |
| 6.9 Chaos engineering | ○ | ○ | — | — | — | — | — | ○ | — | — | — | ● | ● |

### 6.8 Family 7 — API

| Pattern | F | C | R | S | V | H | A | P | Q | T | D | O | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 7.1 REST | ● | ● | — | — | — | — | — | ● | ● | ● | — | — | ○ |
| 7.2 GraphQL | ○ | ● | — | — | — | — | — | — | — | — | ○ | — | ○ |
| 7.3 gRPC | ● | — | ○ | — | — | — | — | ○ | ○ | — | — | — | ● |
| 7.4 WebSocket | ○ | — | ● | — | ● | ● | — | — | — | — | ● | — | ○ |
| 7.5 SSE | ○ | — | — | — | — | — | ● | — | — | ○ | — | — | ○ |
| 7.6 Webhooks | — | ● | — | — | — | — | — | ● | — | ○ | — | — | ○ |
| 7.7 Pagination | ● | ● | — | — | — | ○ | — | — | ○ | — | ● | — | ○ |
| 7.8 Versioning | ● | ● | — | — | — | — | — | ○ | — | — | — | — | ○ |
| 7.9 API gateway | ● | ● | ○ | — | — | — | ○ | — | — | ○ | — | ○ | ● |
| 7.10 BFF | ○ | ● | — | — | — | — | — | — | — | — | ○ | — | ○ |

### 6.9 Family 8 — Architecture

| Pattern | F | C | R | S | V | H | A | P | Q | T | D | O | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 8.1 Modular monolith | ● | ● | ○ | — | — | — | — | ○ | — | — | — | — | ○ |
| 8.2 Hexagonal | ● | ○ | — | — | — | — | — | ● | — | — | — | — | ○ |
| 8.3 DDD | ○ | ● | — | — | — | — | — | ● | — | ○ | — | — | ○ |
| 8.4 Microservices | ● | — | ○ | — | — | ○ | ○ | ○ | — | — | — | — | ● |
| 8.5 Service mesh | — | — | — | — | — | — | — | — | — | — | — | ● | ● |
| 8.6 Serverless | ○ | ○ | — | ○ | — | — | ○ | — | — | — | — | ● | — |
| 8.7 Event-driven | ● | ● | ● | — | — | ● | — | ● | — | — | ● | — | ● |

### 6.10 Family 9 — Real-time

| Pattern | F | C | R | S | V | H | A | P | Q | T | D | O | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 9.1 Large-scale WebSocket | — | — | — | — | ○ | ● | — | — | — | — | ● | — | ○ |
| 9.2 Presence | — | — | — | — | ○ | ● | — | — | — | — | ● | — | ○ |
| 9.3 Real-time geolocation | — | — | ● | — | — | — | — | — | — | — | — | — | ○ |
| 9.4 WebRTC SFU / MCU | — | — | — | — | ● | — | — | — | — | — | — | — | ○ |
| 9.5 Adaptive streaming HLS / DASH | — | — | — | ● | — | — | — | — | — | — | — | — | ○ |

### 6.11 Family 10 — ML

| Pattern | F | C | R | S | V | H | A | P | Q | T | D | O | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 10.1 Inference | — | — | — | — | — | — | ● | — | — | — | — | — | ○ |
| 10.2 Token streaming | — | — | — | — | — | — | ● | — | — | — | — | — | ○ |
| 10.3 GPU queues | — | — | — | — | — | — | ● | — | — | — | — | — | ○ |
| 10.4 RAG | — | — | — | — | — | — | ● | — | ○ | — | — | — | ○ |
| 10.5 Semantic cache | — | — | — | — | — | — | ● | — | — | — | — | — | ○ |

### 6.12 Family 11 — Security

| Pattern | F | C | R | S | V | H | A | P | Q | T | D | O | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 11.1 Authentication / authorization | ● | ● | — | — | — | — | — | ● | — | ○ | — | — | ● |
| 11.2 OAuth / OpenID Connect | ○ | ● | — | — | — | — | — | ○ | — | — | — | — | ○ |
| 11.3 Secrets management | ● | ● | — | — | — | — | — | ● | — | — | — | ● | ● |
| 11.4 Multi-tenant | ● | ○ | — | — | — | — | — | — | ● | ● | ○ | — | ● |

### 6.13 Family 12 — Observability

| Pattern | F | C | R | S | V | H | A | P | Q | T | D | O | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 12.1 Logs | ● | ● | ● | — | — | — | — | ● | — | — | — | ● | ● |
| 12.2 Metrics | ● | ● | ● | — | — | — | ● | — | — | — | — | ● | ● |
| 12.3 Traces | ● | ● | ○ | — | — | — | ○ | — | — | — | — | ● | ● |
| 12.4 SLI / SLO | ● | ● | — | — | — | — | — | ● | — | ● | — | ● | ● |
| 12.5 Alerts | ● | ● | — | — | — | — | — | ● | — | — | — | ● | ● |

### 6.14 Family 13 — Deployment

| Pattern | F | C | R | S | V | H | A | P | Q | T | D | O | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 13.1 Containers | ● | ● | — | — | — | — | — | — | — | — | — | ● | ● |
| 13.2 Kubernetes | ● | — | — | — | — | — | — | — | — | — | — | ● | ● |
| 13.3 Blue/green | ● | ○ | — | — | — | — | — | — | — | — | — | ● | ● |
| 13.4 Canary | ● | ○ | — | — | — | — | — | — | — | — | — | ● | ● |
| 13.5 Feature flags | ● | ○ | — | — | — | — | — | ○ | — | — | — | ● | ● |
| 13.6 Infrastructure as Code | ○ | — | — | — | — | — | — | — | — | — | — | ● | ● |

### 6.15 Appendix A — Cross-cutting patterns

| Pattern | F | C | R | S | V | H | A | P | Q | T | D | O | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A.1 Leader election | ○ | — | ● | — | — | — | — | — | — | — | — | ● | ○ |
| A.2 API composition | ○ | ● | — | — | — | — | — | — | — | — | ○ | — | ● |
| A.3 Strangler fig | ● | ○ | — | — | — | — | — | — | — | — | — | — | ○ |
| A.4 Sidecar | — | — | — | — | — | — | — | — | — | — | — | ● | ○ |
| A.5 Ambassador | — | ○ | — | — | — | — | — | ● | — | — | — | — | ○ |
| A.6 Adapter | ● | ○ | — | — | — | — | — | ○ | — | — | — | — | ○ |
| A.7 Scatter / gather | — | ○ | — | — | — | — | — | — | ● | — | ○ | — | ○ |
| A.8 Claim check | ● | ○ | — | — | — | ○ | — | — | — | — | — | — | ○ |
| A.9 Request coalescing | — | — | — | — | — | ● | — | — | ○ | — | ● | — | ○ |
| A.10 Hedged requests | ● | — | — | — | — | — | — | — | ○ | — | — | — | ○ |
| A.11 Health check / draining | ● | — | — | — | — | — | — | — | — | — | — | ● | ● |
| A.12 Quota and fairness | — | ○ | — | — | — | — | ● | ○ | — | ● | — | — | ● |
| A.13 Write / read fan-out | — | — | — | — | — | ○ | — | — | — | — | ● | — | ○ |

### 6.16 Minimum evidence for the easy-to-"tick" patterns

| Pattern | Minimum expected evidence | Where |
|---|---|---|
| Consensus | 3-node `etcd`, kill the leader, measure the election and the unavailability | R, O, M |
| CRDT | Two offline clients, modify, reconnect, check convergence and metadata size | D, H |
| Service mesh | Envoy sidecar, mTLS, certificate rotation, measured added latency | O, M |
| Serverless | Lambda LocalStack, measured cold start, comparison with an always-on service | F, C, S, A |
| Hedged requests | Toxiproxy slows a replica, compare p95/p99 and total load | F, Q |
| Exactly-once | Replay after a cut, count business effects, not network messages | P |
| Multi-region | Two simulated regions, 80 ms of RTT, region loss, measured RTO/RPO | F, S, O, M |
| Feature flags | Activation at 1 %, errors per group, deactivation within seconds | F, O, M |

**Reading rule**: if a row of the matrix has no mark, the curriculum is incomplete. If a row has only a `○`, the pattern is observed but not yet mastered: it must be promoted to `●` in a project before considering the coverage finished.

---

## 7. Level 4 — The future learning site

### 7.1 The idea

The `atlas-*` repositories are not only for learning. They can become the raw material of a **learning site**: `atlas-academy` (working name). The site does not rewrite the courses by hand. It reads the repositories, extracts their metadata and builds paths.

Each repository publishes an `atlas.yaml` manifest:

```yaml
repo: atlas-ride
title: Ride-hailing and real-time geolocation
level: N2
duration_weeks: 6
patterns:
  - 2.14
  - 2.7
  - 2.8
  - 5.3
  - 9.3
measurements:
  - id: proximity-100k
    before: "p95 > 500 ms (target)"
    after: "p95 < 50 ms (target)"
    metric: "p95, candidates read"
failures:
  - hot-shard
  - double-assignment
sources:
  - S-H3
  - S-POSTGRES
  - S-UBER
```

The site aggregates these manifests. It can display "this repository practices these patterns", "this measurement was made with this load", "this failure was simulated with this tool".

### 7.2 Site features

| Feature | What it brings | Reused pattern |
|---|---|---|
| **Guided paths** | N0 → N1 → N2 → N3, with prerequisites | Static content, CDN |
| **Pattern index** | Each sheet of `CATALOG.md` refers to the repositories and the measurements | Full-text search, index |
| **Replayable measurements** | A button starts an isolated lab and replays a `k6` scenario | Queues, workers, quotas, isolation |
| **Before/after tables** | Charts generated from the measurement sheets | Time series, cache |
| **Dependency map** | Shows which pattern depends on another | Graph, search |
| **Personal path** | Progress, exercises, code reviews | Auth, multi-tenant |
| **Portfolio** | Each learner publishes their repositories and results | Object storage, CDN |
| **Contribution** | Add a pattern, a failure, a measurement | Git, review, CI |

### 7.3 Target architecture of the site

```mermaid
flowchart LR
    L["Learner"] --> CDN["CDN / static site"]
    CDN --> API["atlas-academy API"]
    API --> SEARCH["Content search"]
    API --> PG[("PostgreSQL<br/>content and progress")]
    API --> OBJ[("Object storage<br/>videos, diagrams")]
    API --> Q["Lab queue"]
    Q --> RUNNER["Lab runner<br/>ephemeral containers"]
    RUNNER --> RES[("Results and metrics")]
    RES --> PG
    API --> AUTH["OAuth / OIDC"]
    API --> OBS["Observability"]
    OBS --> SLO["SLO and cost per lab"]
```

**Dogfooding**: the site must itself practice what it teaches: CDN for the content, cache for the sheets, search for the index, queue for the labs, quotas per learner, container isolation, secrets, SLO, cost per lab, observability, backup.

### 7.4 Site roadmap

| Version | Content | Complexity |
|---|---|---|
| **v0** | Static site generated from the READMEs and manifests | Low |
| **v1** | Pattern index, search, paths, measurement tables | Medium |
| **v2** | Replayable labs, isolated runner, quotas, results | High |
| **v3** | Cohorts, reviews, portfolio, contributions, internal certification | Very high |

**Rule**: do not build v2 before three repositories have reproducible measurements and stable manifests. A site that teaches measurement must first have reliable measurements.

### 7.5 What the site must not become

- a collection of videos without executable code;
- a catalog of definitions without measurements;
- a platform that launches loads without isolation;
- a site that promises "10,000 req/s" without machine, date and load;
- a substitute for reading the sources and for practice.

---

## 8. Sources, verification and limits

### 8.1 Source rule of this curriculum

This document **adds no external link**. All references point to `SOURCES.md`, verified on **December 1, 2026**. This avoids three problems:

1. copying a link that dies or changes;
2. inventing a title, an author or an edition;
3. giving the illusion of a fresh source without having reopened it.

When `CATALOG.md` signals a **not covered** or **not verified** source, this curriculum keeps the mention. It does not turn an assumption into proof.

### 8.2 Main sources by need

| Need | Codes of `SOURCES.md` |
|---|---|
| NestJS, TypeScript, Node foundations | `S-NEST`, `S-TS`, `S-NODE` |
| Architecture and splitting | `S-FSA`, `S-SAHP`, `S-SAP4`, `S-CA`, `S-LDDD`, `S-DDD`, `S-M2M`, `S-BM2`, `S-MP` |
| Data and distributed systems | `S-DDIA`, `S-DBI`, `S-DDS`, `S-UDS`, `S-SS`, `S-POSTGRES` |
| Reliability, SRE, resilience | `S-SRE`, `S-SREW`, `S-BSRS`, `S-RI2`, `S-CE`, `S-AMZ` |
| Performance and network | `S-SP2`, `S-BPF`, `S-HPBN` |
| Security | `S-SE3`, `S-TM`, `S-OWASP-ASVS`, `S-OWASP-T10`, `S-OWASP-CS` |
| System design and cases | `S-SDI1`, `S-SDI2`, `S-MLS`, `S-UBER`, `S-H3`, `S-NETFLIX-OC`, `S-DISCORD-T`, `S-VLLM`, `S-STRIPE-IDEM`, `S-STRIPE-MIG`, `S-STRIPE-RL`, `S-QUEUEIT`, `S-ALGOLIA` |
| Measurement and failure tools | `S-K6`, `S-K6-DOC`, `S-ARTILLERY`, `S-TOXIPROXY`, `S-WIREMOCK`, `S-LOCALSTACK`, `S-MINIO` |
| Observability | `S-PROM`, `S-PROM-DOC`, `S-OTEL`, `S-OTEL-DOC`, `S-JAEGER` |
| Kubernetes, GitOps, chaos | `S-K8S`, `S-K3S`, `S-KIND`, `S-ARGOCD`, `S-CHAOS-MESH`, `S-LITMUS`, `S-CNCF` |
| Real-time | `S-WEBRTC`, `S-RFC8825`, `S-RFC8826`, `S-RFC6455`, `S-RFC9000`, `S-LIVEKIT`, `S-JITSI`, `S-PION`, `S-MEDIASOUP`, `S-RFC8216`, `S-DASHIF` |

### 8.3 Topics not covered or partially covered

`CATALOG.md` §21.2 already says it. This curriculum repeats it to avoid publishing a course with a fragile source:

| Topic | State | Action before publication |
|---|---|---|
| GraphQL | Not covered by a dedicated entry of `SOURCES.md` | Add a verified source |
| Feature flags | Not covered by a dedicated entry | Add a verified source |
| Semantic cache | Not covered by a dedicated entry | Add a verified source |
| OAuth / OIDC (RFC) | RFCs not listed in `SOURCES.md` | Verify the RFCs before citing a number |
| PACELC | Not covered by a dedicated entry | Use CAP/PACELC as a grid, without citing an unverified paper |
| CRDT | Covered by the Cambridge course | Complete with a verified specialized source |
| Service mesh | Covered indirectly | Verify a company article before a public course |
| Multi-region | Covered indirectly | Measure before promising |
| Application security | Well covered | Complete with a code review |

### 8.4 `atlas-*` repositories: what is true and what is not

- The names `atlas-core`, `atlas-commerce`, `atlas-ride`, etc. are **proposed repository names**.
- They are not yet created at the time of writing.
- No star, fork or last-commit number is associated with them.
- Once created, each repository must publish its real metadata: license, creation date, last commit, version, measurement results.
- The external sources cited are those of `SOURCES.md`, verified on December 1, 2026. This curriculum does not claim to have re-verified them on another date.

### 8.5 Limits of the curriculum

- A shared lab machine is not Amazon, Uber or Netflix. The local measurements serve to understand the mechanisms, not to prove that you can hold a Prime Day.
- The target numbers are **assumptions**. They must never be published as results.
- A 5-week capstone does not reproduce a production system. It reproduces **a problem** and **a measured answer**.
- The coverage of 105 patterns is a map, not a guarantee of mastery. Mastery comes from repetition, failures and reviews.
- Company blogs are also communication. A public diagram is not a production diagram.

---

## 9. Appendices: templates and checklists

### 9.1 Measurement sheet template

To copy into `mesures/YYYY-MM-DD-project.md`:

```markdown
## Campaign: <name>

- Date:
- Author:
- Code version (commit):
- Machine / limits (CPU, RAM, disk):
- Data (volume, distribution):
- Load tool and scenario:
- Duration and load steps:

### Before result

| Metric | Value |
|---|---|
| Throughput (req/s) | |
| p50 / p95 / p99 | |
| Error rate | |
| CPU / RAM / disk | |
| Identified bottleneck | |

### Added building block

- Building block:
- Why (measured problem):
- Expected cost:

### After result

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

### 9.2 Typical file tree of a repository

```text
atlas-<project>/
  README.md
  LICENSE
  CONTRIBUTING.md
  docs/
    c4/
    adr/
    patterns.md
    security.md
    procedure-exploitation.md
    observability.md
  openapi/
    openapi.yaml
  src/
    modules/
    common/
    infra/
  test/
    unit/
    integration/
    e2e/
    contract/
  load/
    baseline.js
    peak.js
    soak.js
  failures/
    toxiproxy/
    wiremock/
    chaos/
  mesures/
    000-baseline.md
    ...
  infra/
    compose.yaml
    k8s/
    gitops/
  .github/
    workflows/
```

### 9.3 ADR template

```markdown
# ADR 000X — <decision>

## Context

Which problem are we measuring? Which numbers? Which date? Which machine?

## Options

1. Option A — cost, benefit, risk.
2. Option B — cost, benefit, risk.
3. Option C — do nothing.

## Decision

Chosen option, and why.

## Consequences

- Positive:
- Negative:
- Measurements to redo:
- Removal condition:
- Source(s):
```

### 9.4 Definition of Done checklist of a capstone

- [ ] The README explains the problem, not only the installation.
- [ ] The C4 context and containers is present.
- [ ] At least 5 ADRs are written.
- [ ] The OpenAPI is versioned and tested.
- [ ] The unit, integration and e2e tests pass.
- [ ] A `k6` scenario reproduces the main measurement.
- [ ] The before/after results are in `mesures/`.
- [ ] At least three failures are simulated.
- [ ] A runbook allows starting, stopping and rolling back.
- [ ] The threat model and the secret management are documented.
- [ ] The mapping to `CATALOG.md` is in `docs/patterns.md`.
- [ ] The limits and the "when not to" cases are written.
- [ ] No secret is in the repository.
- [ ] No measurement is published without machine, load and date.

### 9.5 Checklist before launching a campaign on the lab machine

- [ ] Quiet window validated.
- [ ] Sufficient free RAM (`LAB.md` §0.2).
- [ ] Sufficient free disk.
- [ ] Containers limited in CPU, memory, PID and logs.
- [ ] Network and ports isolated.
- [ ] No production target.
- [ ] Stop command ready.
- [ ] Monitoring of neighboring sites.
- [ ] Explicit agreement if the load exceeds the safety profile.
- [ ] Measurement sheet opened before starting.

### 9.6 What a senior must be able to say

At the end of the curriculum, you must not only know how to cite Kafka, Redis or Kubernetes. You must be able to say:

- "This is not measured, so it is not proof."
- "The bottleneck is here, not there; here is the number."
- "This building block solves this problem, but it costs this."
- "Here is when I would not use it."
- "Here is how I remove it if it is no longer useful."
- "Here is the SLO, the RTO, the RPO and the cost."
- "Here is what I could not verify."

### 9.7 A final word

The curriculum does not train people who know all the patterns by heart. It trains people who know how to:

1. **start simple**;
2. **measure**;
3. **find the bottleneck**;
4. **add the smallest building block**;
5. **measure again**;
6. **document the trade-off**;
7. **teach** what they have learned.

The `atlas-*` repositories are the models. The measurements are the proof. The learning site is the transmission.

---

*The detailed sources, dates and verification statuses are in `SOURCES.md`. No load test was launched and no installation was made on the lab machine.*
