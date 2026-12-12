# Atlas of Sources — Backend Architecture, from the Small Server to the Very Large System

> **Purpose**: to give you, and later to young developers, a foundation of **professional and recent** sources for learning backend architecture through practice: start simple, **measure**, find the bottleneck, add **the smallest building block** that fixes it, then measure again.
>
> **Verification date**: December 1, 2026.
>
> **Rule of rigor**: no title, author, edition, link or figure is invented. Each source was opened or queried via an API. When a page blocked verification, it is stated plainly: **unverified**.
>
> **GitHub**: stars are either exact (GitHub API) or rounded by the badge (`≈ 76 000`). The last commit is an exact date when it could be read. These figures move fast: they serve to situate a repository, not to rank it.
>
> **Books**: metadata comes from Open Library (title, authors, year, publisher) or from the author/publisher's official page. A year may vary by a few months depending on the printing; this is noted when useful.

---

## How to Read This Dossier

The path has five levels. At each level, choose **one book**, **one repository** and **two or three articles**. Don't try to read everything.

```mermaid
flowchart LR
    N0["N0 — Foundations<br/>HTTP, networking, databases, NestJS"] --> N1["N1 — Build and Measure<br/>modular monolith, load tests"]
    N1 --> N2["N2 — Make Reliable<br/>SRE, resilience, distributed data"]
    N2 --> N3["N3 — Specialize<br/>e-commerce, ride-hailing, streaming, video calls, chat, ML, payments, search, ticketing"]
    N3 --> N4["N4 — Design at Very Large Scale<br/>system design, papers, company engineering reports"]
```

The dossier's method and the sources' method must stay linked:

```mermaid
flowchart TD
    M["1. Measure"] --> G["2. Find the bottleneck"]
    G --> P["3. Choose the smallest building block"]
    P --> I["4. Implement"]
    I --> M

    P -.-> L["A book for the pattern"]
    P -.-> A["A company article showing the real problem"]
    P -.-> R["A reference repository for the code"]
```

**Legend**:

- **Verified**: page opened, content read, HTTP status 200.
- **Verified (metadata)**: data read via an API (Open Library, GitHub, RFC Editor) without reading the whole page.
- **Indirectly verified**: the page blocks bots, but its metadata was read via a third-party service.
- **Unverified**: the page failed, was blocked or did not exist. Do not rely on it without re-verifying.

## Map by Level

| Level | Books | Blogs / articles | Repositories | Courses / platforms |
|---|---|---|---|---|
| N0 — Foundations | Fundamentals of Software Architecture ; Clean Architecture ; System Design Interview vol. 1 | Amazon Builders' Library ; Stripe rate limiters | system-design-primer ; system-design-101 | roadmap.sh ; Devmaxx (Intro) |
| N1 — Build and Measure | Learning DDD ; Monolith to Microservices ; Building Microservices 2nd ed. | Shopify ; Uber DOMA ; Discord « billions » | nestjs/nest ; nestjs/cqrs ; k6 ; prometheus | Devmaxx ; ByteByteGo |
| N2 — Make Reliable | DDIA ; Database Internals ; Understanding Distributed Systems ; SRE ; Release It! | Amazon Builders' Library ; Stripe online migrations ; Discord « trillions » | kafka ; etcd ; redis ; vitess ; toxiproxy ; opentelemetry-js | MIT 6.5840 ; SRE Book/Workbook |
| N3 — Specialize | System Design Interview vol. 1 and 2 ; Streaming Systems ; High Performance Browser Networking ; ML System Design Interview | Uber H3 ; Netflix ; WebRTC ; Discord ; vLLM ; Stripe ; Elastic ; Queue-it | uber/h3 ; pion/webrtc ; livekit ; vllm ; elasticsearch ; meilisearch | ByteByteGo ; Devmaxx (Advanced) |
| N4 — Very Large Scale | Software Architecture: The Hard Parts ; Microservices Patterns ; Security Engineering ; Building Secure and Reliable Systems | Netflix Tech Blog ; Uber Engineering ; Amazon Builders' Library | etcd ; cockroach ; vitess ; k3s ; chaos-mesh | MIT 6.5840 ; Cambridge ConcDisSys |

---

# 1. Recent Reference Books

Books from 2003 to 2020 remain useful for the **concepts**; books from 2021 to 2026 show the current state of practice. Chapter numbers can change from one edition to another: check the table of contents.

## 1.1 Software Architecture and Decomposition

### Fundamentals of Software Architecture

- **Authors**: Mark Richards, Neal Ford.
- **Edition**: O'Reilly Media, 2020. ISBN 978-1-4920-4345-4.
- **Link**: <https://openlibrary.org/isbn/9781492043454>
- **Level**: Getting started → Progressing.
- **What it offers**: the architect's vocabulary: quality attributes, modularity, coupling, architecture styles, trade-offs, diagrams, documentation. This is the book to read before choosing a style.
- **Read it for**:
  - *Splitting a monolith*: the chapters on modularity and coupling.
  - *Choosing a style*: the chapters on styles (layered, pipeline, microkernel, event-driven, service-based, microservices, serverless).
  - *Justifying a decision*: the chapters on quality attributes and trade-offs.
  - *Documenting*: the chapters on diagrams and architecture documents.
- **Limitation**: little code; complement it with a NestJS repository.

### Software Architecture: The Hard Parts

- **Authors**: Neal Ford, Mark Richards, Pramod Sadalage, Zhamak Dehghani.
- **Edition**: O'Reilly Media, 2021. ISBN 978-1-4920-8689-5.
- **Link**: <https://openlibrary.org/isbn/9781492086895>
- **Level**: Progressing → Going deeper.
- **What it offers**: the book of **trade-offs** in distributed architecture: when to split, how to split, who owns the data, how to manage contracts and workflows, which transactions to accept.
- **Read it for**:
  - *System decomposition*: the part on decomposition and splitting.
  - *Distributed data*: the part on data ownership, distributed joins and transactions.
  - *Sagas and workflows*: the part on contracts, workflows and sagas.
  - *Architecture decision*: the chapters on trade-off analysis.
- **Limitation**: it doesn't give a recipe; you need a concrete system to benefit from it.

### Software Architecture in Practice, 4th edition

- **Authors**: Len Bass, Paul Clements, Rick Kazman.
- **Edition**: Addison-Wesley, 4th edition, 2021. ISBN 978-0-13-688609-9.
- **Link**: <https://openlibrary.org/isbn/9780136886099>
- **Level**: Progressing → Going deeper.
- **What it offers**: **quality attributes** and the tactics to achieve them: performance, availability, modifiability, security, testability. Very useful for writing measurable non-functional requirements.
- **Read it for**:
  - *Measurable requirements*: quality attribute scenarios.
  - *Performance and availability*: the corresponding tactics.
  - *Architecture evaluation*: the ATAM method and the case studies.
- **Limitation**: academic and sometimes dry; read the parts that match the current project.

### Clean Architecture

- **Author**: Robert C. Martin.
- **Edition**: Prentice Hall / Pearson, 2017. ISBN 978-0-13-449416-6.
- **Link**: <https://openlibrary.org/isbn/9780134494166>
- **Level**: Getting started → Progressing.
- **What it offers**: the **dependency rule**, boundaries, SOLID, component principles, and independence from the framework, the database and the interface.
- **Read it for**:
  - *Hexagonal architecture / ports and adapters*: the chapters on boundaries and independence.
  - *Testing the domain without a database*: the chapters on boundaries.
  - *Organizing modules*: the component principles.
- **Limitation**: some of the book's criticisms are dated; keep the idea of boundaries, not the dogma.

### Learning Domain-Driven Design

- **Author**: Vlad Khononov.
- **Edition**: O'Reilly Media, 2021. ISBN 978-1-0981-0013-1.
- **Link**: <https://openlibrary.org/isbn/9781098100131>
- **Level**: Progressing.
- **What it offers**: the best modern entry point to DDD: ubiquitous language, subdomains, bounded contexts, aggregates, events, and above all **when not to do DDD**.
- **Read it for**:
  - *Finding boundaries*: the chapters on discovering domains and bounded contexts.
  - *Modeling invariants*: the chapters on business logic and aggregates.
  - *Linking domain and architecture*: the chapter on architecture.
  - *Event sourcing and event-driven*: the corresponding chapters.
  - *Scaling organizationally*: the last chapter on DDD in real life.
- **Limitation**: the examples are not in TypeScript; translate the concepts.

### Domain-Driven Design: Tackling Complexity in the Heart of Software

- **Author**: Eric Evans.
- **Edition**: Addison-Wesley, 2003. ISBN 978-0-321-12521-7.
- **Link**: <https://openlibrary.org/isbn/9780321125217>
- **Level**: Going deeper.
- **What it offers**: the founding book. Ubiquitous language, entities, value objects, aggregates, repositories, services, context mapping.
- **Read it for**:
  - *Building the model*: the part on building blocks.
  - *Boundaries between teams*: the part on strategic design and context mapping.
  - *Refining an existing model*: the part on refactoring toward deeper insight.
- **Limitation**: dense and old; read Evans after Khononov, not before.

### Monolith to Microservices

- **Author**: Sam Newman.
- **Edition**: O'Reilly Media, 2019. ISBN 978-1-4920-4784-1.
- **Link**: <https://openlibrary.org/isbn/9781492047841>
- **Level**: Progressing.
- **What it offers**: how to **migrate** without a big bang: seams, strangler fig, incremental splitting, data migration, and signals that you shouldn't split.
- **Read it for**:
  - *Migrating a monolith*: the chapters on migration patterns.
  - *Splitting by domain*: the chapters on decomposition.
  - *Migrating data*: the chapters on data and transactions.
  - *Recognizing limits*: the chapter on "growing pains".
- **Limitation**: complementary to Building Microservices; don't read both in full at the same time.

### Building Microservices, 2nd edition

- **Author**: Sam Newman.
- **Edition**: O'Reilly Media, 2nd edition, 2020 (some listings say 2021). ISBN 978-1-4920-3402-5.
- **Link**: <https://samnewman.io/books/building_microservices_2nd_edition>
- **Level**: Progressing → Going deeper.
- **What it offers**: a complete, rewritten view: modeling, splitting, communication, workflows, build, deployment, testing, observability, security, resilience, scalability, organization.
- **Read it for** (the table of contents is published by the author):
  - *Boundaries*: ch. 2 « How to Model Microservices » and ch. 3 « Splitting the Monolith ».
  - *Communication*: ch. 4 « Microservice Communication Styles » and ch. 5 « Implementing Microservice Communication ».
  - *Sagas / workflows*: ch. 6 « Workflow ».
  - *Deployment*: ch. 8 « Deployment ».
  - *Testing*: ch. 9 « Testing ».
  - *Observability*: ch. 10 « From Monitoring to Observability ».
  - *Security*: ch. 11 « Security ».
  - *Resilience*: ch. 12 « Resiliency ».
  - *Scalability*: ch. 13 « Scaling ».
- **Limitation**: no NestJS code; the examples are conceptual.

### Microservices Patterns

- **Author**: Chris Richardson.
- **Edition**: Manning, 2018. ISBN 978-1-61729-454-9.
- **Link**: <https://openlibrary.org/isbn/9781617294549>
- **Level**: Going deeper.
- **What it offers**: the reference catalog of microservices patterns: decomposition, saga, API composition, CQRS, event sourcing, outbox, testing, deployment.
- **Read it for**:
  - *Splitting*: ch. 2 on decomposition.
  - *Communicating*: ch. 3 on IPC.
  - *Distributed transactions*: ch. 4 on sagas.
  - *CQRS and event sourcing*: ch. 5 to 7.
  - *External API*: ch. 8.
  - *Testing*: ch. 9 and 10.
  - *Production*: ch. 11 on production-ready microservices.
  - *Deploying*: ch. 12.
  - *Refactoring*: ch. 13.
- **Limitation**: examples in Java; translate the patterns, not the code.

## 1.2 Distributed Systems and Data

### Designing Data-Intensive Applications, 2nd edition

- **Authors**: Martin Kleppmann, Chris Riccomini.
- **Edition**: O'Reilly Media, March 2026. ISBN 978-1-0981-1906-5 (paperback), 978-1-0981-1902-7 (ebook).
- **Link**: <https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html>
- **Level**: Going deeper.
- **What it offers**: the reference on data systems: reliability, scalability, maintenance, replication, partitioning, transactions, consistency, consensus, batch and stream processing. The 2nd edition incorporates cloud services and recent developments.
- **Read it for**:
  - *Choosing a database*: the chapter on trade-offs and data models.
  - *Replication*: the chapter on replication.
  - *Sharding*: the chapter on partitioning.
  - *Transactions and isolation*: the chapter on transactions.
  - *Partial failures*: the chapter on distributed systems problems.
  - *Consistency and consensus*: the corresponding chapter.
  - *Batch and streaming*: the last two technical chapters.
- **Limitation**: the 2nd edition reorganizes some chapters; the themes are stable, check the numbering in the table of contents.

### Database Internals

- **Author**: Alex Petrov.
- **Edition**: O'Reilly Media, 2019. ISBN 978-1-4920-4034-7.
- **Link**: <https://openlibrary.org/isbn/9781492040347>
- **Level**: Going deeper.
- **What it offers**: what really happens inside a database: pages, B-tree indexes, LSM-tree, logs, compaction, replication, leader election, consensus.
- **Read it for**:
  - *Choosing an index*: the part on storage engines.
  - *Understanding expensive writes*: the chapters on B-trees and LSM-trees.
  - *Understanding Raft/Paxos*: the part on distributed systems.
- **Limitation**: very low level; read after DDIA or in parallel.

### Designing Distributed Systems

- **Author**: Brendan Burns.
- **Edition**: O'Reilly Media, 2018. ISBN 978-1-4919-8364-5.
- **Link**: <https://openlibrary.org/isbn/9781491983645>
- **Level**: Progressing → Going deeper.
- **What it offers**: reusable, concrete patterns: sidecar, ambassador, adapter, replicated load-balanced service, sharded service, scatter/gather, functions, ownership election, workflow, leader election.
- **Read it for**:
  - *Decoupling a component*: sidecar, ambassador, adapter.
  - *Scaling a service*: replicated and sharded.
  - *Aggregating responses*: scatter/gather.
  - *Electing a leader*: ownership election and leader election.
  - *Orchestrating a workflow*: the workflow pattern.
- **Limitation**: oriented toward Kubernetes/containers; the patterns carry over.

### Understanding Distributed Systems, 2nd edition

- **Author**: Roberto Vitillo.
- **Edition**: self-published, 2nd edition, 2022. ISBN 978-1-83843-021-4.
- **Link**: <https://openlibrary.org/isbn/9781838430214>
- **Level**: Progressing.
- **What it offers**: a compact, practical book on communication, coordination, scalability and fault tolerance. A good first distributed systems book before DDIA.
- **Read it for**:
  - *RPC, timeouts, retries*: the communication part.
  - *Replication and consensus*: the coordination part.
  - *Cache and sharding*: the scalability part.
  - *Failures and recovery*: the fault tolerance part.
- **Limitation**: less deep than DDIA; read it first if DDIA seems intimidating.

### Streaming Systems

- **Authors**: Tyler Akidau, Slava Chernyak, Reuven Lax.
- **Edition**: O'Reilly Media, 2018. ISBN 978-1-4919-8387-4.
- **Link**: <https://openlibrary.org/isbn/9781491983874>
- **Level**: Going deeper.
- **What it offers**: the mental model of streaming: event time vs processing time, watermarks, windows, triggers, exactly-once, state, joins.
- **Read it for**:
  - *Understanding time*: the chapters on watermarks and windows.
  - *Exactly once*: the chapter on exactly-once and side effects.
  - *State and joins*: the chapters on persistent state and stream joins.
- **Limitation**: oriented toward data processing; connect it to Kafka and feeds.

## 1.3 Reliability, SRE and Production

### Site Reliability Engineering

- **Authors**: Betsy Beyer, Chris Jones, Jennifer Petoff, Niall Richard Murphy.
- **Edition**: O'Reilly Media / Google, 2016. ISBN 978-1-4919-2912-4.
- **Link**: <https://sre.google/sre-book/table-of-contents/> (free)
- **Level**: Progressing → Going deeper.
- **What it offers**: SLI/SLO, error budget, toil, on-call, monitoring, release engineering, cascading failures, distributed scheduling.
- **Read it for**:
  - *Defining reliability*: ch. 3 (SLI/SLO) and ch. 4 (error budget).
  - *Observing*: ch. 6 (monitoring).
  - *Automating*: ch. 7 (automation).
  - *Testing reliability*: ch. 17.
  - *Cascading failures*: ch. 22.
  - *Critical state and consensus*: ch. 23.
  - *Distributed scheduling*: ch. 24.
  - *Data pipelines*: ch. 25.
- **Limitation**: Google context; adapt the thresholds to your lab machine.

### The Site Reliability Workbook

- **Authors**: Betsy Beyer, Niall Richard Murphy, David K. Rensin, Kent Kawahara, Stephen Thorne.
- **Edition**: O'Reilly Media / Google, 2018. ISBN 978-1-4920-2950-2.
- **Link**: <https://sre.google/workbook/table-of-contents/> (free)
- **Level**: Progressing → Going deeper.
- **What it offers**: putting the first book into practice: SLO, alerting, incident response, postmortems, release engineering, capacity planning.
- **Read it for**:
  - *Setting up SLOs*: ch. 2.
  - *Monitoring and alerting*: ch. 4 and 5.
  - *Release engineering*: ch. 8.
  - *Managing an incident*: ch. 9.
  - *Postmortem*: ch. 10.
  - *Testing reliability*: ch. 11.
  - *Capacity planning*: ch. 13.
- **Limitation**: many Google examples; take the methods, not the numbers.

### Building Secure and Reliable Systems

- **Authors**: Heather Adkins, Betsy Beyer, Paul Blankinship, Piotr Lewandowski, Ana Oprea, Adam Stubblefield.
- **Edition**: O'Reilly Media / Google, 2020. ISBN 978-1-4920-8312-2.
- **Link**: <https://openlibrary.org/isbn/9781492083122> (also free on the Google site)
- **Level**: Going deeper.
- **What it offers**: the security/reliability intersection: least privilege, design for recovery, tests, incident response, crisis management.
- **Read it for**:
  - *Designing for security*: ch. 1, 2 and 4.
  - *Limiting privileges*: ch. 5.
  - *Understanding the attacker*: ch. 6.
  - *Recovering after a failure or attack*: ch. 7, 11 and 13.
  - *Postmortem and incident*: ch. 8 and 10.
  - *Deciding to fail*: ch. 14.
- **Limitation**: long; read the chapters related to the project.

### Release It!, 2nd edition

- **Author**: Michael T. Nygard.
- **Edition**: Pragmatic Bookshelf, 2nd edition, 2018. ISBN 978-1-68050-239-8.
- **Link**: <https://openlibrary.org/isbn/9781680502398>
- **Level**: Going deeper.
- **What it offers**: stability patterns in production: circuit breaker, bulkhead, timeout, retry, backoff, handshaking, decoupling; and the antipatterns that kill a system.
- **Read it for**:
  - *Resisting failures*: the stability part (antipatterns and patterns).
  - *Protecting resources*: bulkhead and handshaking.
  - *Avoiding retry storms*: timeout, retry, backoff.
  - *Capacity*: the capacity part.
- **Limitation**: some examples are old; the patterns remain valid.

### Chaos Engineering

- **Authors**: Casey Rosenthal, Nora Jones.
- **Edition**: O'Reilly Media, 2020. ISBN 978-1-4920-4386-7.
- **Link**: <https://openlibrary.org/isbn/9781492043867>
- **Level**: Going deeper.
- **What it offers**: the principles of chaos engineering: hypothesis, controlled experiment, blast radius, game days, tools.
- **Read it for**:
  - *Starting without breaking things*: the chapters on principles and experiment design.
  - *Organizing a game day*: the chapters on practice.
  - *Connecting to SLOs*: the chapters on metrics and trust.
- **Limitation**: apply only when the system is observable and reversible.

## 1.4 Performance

### Systems Performance, 2nd edition

- **Author**: Brendan Gregg.
- **Edition**: Pearson, 2nd edition, 2020. ISBN 978-0-13-682015-4.
- **Link**: <https://openlibrary.org/isbn/9780136820154>
- **Level**: Going deeper.
- **What it offers**: the performance analysis method, observability, and the mental model for CPU, memory, disk, network, cloud, benchmarking.
- **Read it for**:
  - *Method*: ch. 2 (methodology).
  - *Observation tools*: ch. 4 (observability).
  - *CPU and memory*: ch. 6 and 7.
  - *I/O*: ch. 8 and 9.
  - *Network*: ch. 10.
  - *Cloud*: ch. 11.
  - *Benchmarking*: ch. 12.
- **Limitation**: Linux-oriented; that's exactly our case on the lab machine.

### BPF Performance Tools

- **Author**: Brendan Gregg.
- **Edition**: Addison-Wesley, 2019. ISBN 978-0-13-655482-0.
- **Link**: <https://openlibrary.org/isbn/9780136554820>
- **Level**: Going deeper.
- **What it offers**: deep analysis with eBPF and bpftrace: latencies, syscalls, CPU, memory, I/O, network, security.
- **Read it for**:
  - *Getting started with bpftrace*: ch. 5.
  - *Analyzing the CPU*: ch. 6.
  - *Analyzing memory*: ch. 7.
  - *Analyzing the network*: ch. 10.
- **Limitation**: requires permissions and a suitable kernel; don't install on the shared lab machine without agreement.

### High Performance Browser Networking

- **Author**: Ilya Grigorik.
- **Edition**: O'Reilly Media, 2013. ISBN 978-1-4493-4476-4.
- **Link**: <https://hpbn.co/> (free)
- **Level**: Progressing.
- **What it offers**: latency, TCP, UDP, TLS, mobile networks, HTTP/1.1, HTTP/2, WebSocket, WebRTC, SSE.
- **Read it for**:
  - *Understanding latency*: ch. 1.
  - *Securing exchanges*: ch. 4 on TLS.
  - *HTTP/2*: ch. 10.
  - *Real time*: ch. 11 (WebSocket) and ch. 12 (WebRTC).
  - *Server → client streaming*: ch. 15 (SSE).
- **Limitation**: 2013; HTTP/3 and QUIC must be complemented by RFC 9000.

## 1.5 Security

### Security Engineering, 3rd edition

- **Author**: Ross J. Anderson.
- **Edition**: Wiley, 3rd edition, 2020. ISBN 978-1-119-64278-7.
- **Link**: <https://openlibrary.org/isbn/9781119642787>
- **Level**: Going deeper.
- **What it offers**: a broad view of security: threat models, access control, cryptography, network and system security, the human factor, the economics of security.
- **Read it for**:
  - *Modeling the threat*: the first chapters.
  - *Access control and authentication*: the corresponding part.
  - *Applied cryptography*: the corresponding part.
  - *Network security*: the corresponding part.
- **Limitation**: very broad; read by theme.

### Threat Modeling: Designing for Security

- **Author**: Adam Shostack.
- **Edition**: Wiley, 2014. ISBN 978-1-118-80999-0.
- **Link**: <https://openlibrary.org/isbn/9781118809990>
- **Level**: Progressing → Going deeper.
- **What it offers**: a concrete threat modeling method: diagrams, STRIDE, attack trees, prioritization, remediation.
- **Read it for**:
  - *Starting a threat model*: the first chapters.
  - *Using STRIDE*: the corresponding chapter.
  - *Finding attacks*: the chapters on attack trees.
  - *Fixing*: the chapters on countermeasures.
- **Limitation**: the tools have changed; the method remains.

## 1.6 System Design Interviews and Concrete Cases

### System Design Interview — An Insider's Guide, volume 1

- **Author**: Alex Xu.
- **Edition**: Byte Code LLC, 2020.
- **Link**: <https://bytebytego.com/courses/system-design-interview>
- **Level**: Getting started → Progressing.
- **What it offers**: a four-step method and concrete cases: rate limiter, consistent hashing, key-value store, unique ID, URL shortener, crawler, notification, feed, chat, autocomplete, YouTube, Google Drive, proximity.
- **Read it for**:
  - *Method*: ch. 3 (framework) and ch. 2 (estimations).
  - *Rate limiting*: ch. 4.
  - *Sharding and consistency*: ch. 5 (consistent hashing) and ch. 6 (key-value store).
  - *Unique IDs*: ch. 7.
  - *URL shortener*: ch. 8.
  - *Notification and feed*: ch. 10 and 11.
  - *Chat*: ch. 12.
  - *Video streaming*: ch. 14 (YouTube).
  - *Object storage*: ch. 15 (Google Drive).
  - *Geolocation*: ch. 16 (proximity service).
- **Limitation**: interview-oriented; it doesn't replace a foundational book.

### System Design Interview — An Insider's Guide, volume 2

- **Authors**: Alex Xu, Sahn Lam.
- **Edition**: Byte Code LLC, 2022. ISBN 978-1-7360491-1-2.
- **Link**: <https://openlibrary.org/isbn/9781736049112>
- **Level**: Progressing.
- **What it offers**: more advanced cases: proximity, nearby friends, Google Maps, distributed message queue, metrics, ad click, hotel reservation, S3 object storage, payment, wallet, stock exchange, job scheduler.
- **Read it for**:
  - *Geolocation*: ch. 1 to 3.
  - *Message queue*: ch. 4.
  - *Metrics and analytics*: ch. 5 and 6.
  - *Reservation / ticketing*: ch. 7.
  - *Object storage*: ch. 8.
  - *Payment and wallet*: ch. 9 and 10.
  - *Stock exchange*: ch. 11.
  - *Job scheduler*: ch. 12.
- **Limitation**: the solutions are starting points, not truths.

### Machine Learning System Design Interview

- **Authors**: Ali Aminian, Alex Xu.
- **Edition**: 2023. ISBN 978-1-7360491-2-9.
- **Link**: <https://openlibrary.org/isbn/9781736049129>
- **Level**: Going deeper.
- **What it offers**: ML system design cases: visual search, recommendation, and other cases close to ML in production.
- **Read it for**:
  - *Recommending content*: the chapters on recommendation.
  - *Visual search*: the corresponding chapters.
  - *From model to system*: the chapters on architecture and evaluation.
- **Limitation**: interview-oriented; complement with the vLLM and Anyscale articles for real-time inference.

## 1.7 "Pattern → Sources" Matrix

| Pattern | Books to read first | Blogs / articles | Repositories |
|---|---|---|---|
| Cache | DDIA (trade-offs, replication); Systems Performance (memory); System Design Interview vol. 1 | Stripe rate limiters; Netflix articles on caching | redis, valkey |
| Sharding | DDIA (partitioning); Database Internals (distributed part); System Design Interview vol. 1 (consistent hashing) | Uber Schemaless; Vitess | vitess, tidb, cockroach |
| Replication and consensus | DDIA (replication, consensus); Database Internals; Understanding Distributed Systems | etcd / Raft | etcd |
| Transactions, idempotency, outbox | DDIA (transactions); Microservices Patterns (sagas); Building Microservices 2nd ed. (workflow) | Stripe idempotent requests; Amazon "Making retries safe with idempotent APIs" | nestjs/cqrs, bitloops, kyhsa93 |
| Rate limiting and load shedding | System Design Interview vol. 1 (rate limiter); Release It!; SRE (cascading failures) | Stripe rate limiters; Amazon "Using load shedding to avoid overload" | k6, toxiproxy |
| Real-time geolocation | DDIA (partitioning); System Design Interview vol. 2 (Maps, proximity) | Uber H3; Uber Schemaless; Grab | uber/h3, postgis |
| Video streaming | Streaming Systems; High Performance Browser Networking | Netflix Open Connect; DASH-IF; RFC 8216 (HLS) | (no single repository; see RFC and DASH-IF) |
| Video conferencing | High Performance Browser Networking (WebRTC); DDIA (latency, real time) | WebRTC RFC 8825/8826; LiveKit; Jitsi | pion/webrtc, livekit, jitsi, versatica/mediasoup |
| Chat | DDIA (streaming); Streaming Systems | Discord "billions" and "trillions"; Slack Flannel; Signal; Matrix | (see Discord/Slack) |
| Real-time ML | Machine Learning System Design Interview | vLLM; PagedAttention; Anyscale continuous batching | vllm, ray |
| Payments | DDIA (transactions); Microservices Patterns (sagas) | Stripe (rate limiters, online migrations, idempotency); PCI SSC | (see Stripe) |
| Search | System Design Interview vol. 1 (autocomplete); DDIA (index) | Elastic Blog; OpenSearch Blog; Algolia Engineering; Lucene | elasticsearch, meilisearch, typesense, OpenSearch |
| Ticketing / high concurrency | System Design Interview vol. 2 (hotel reservation); DDIA (transactions) | Queue-it; SeatGeek; Booking.com | k6, toxiproxy |
| Observability | SRE; SRE Workbook; Systems Performance | Amazon "Instrumenting distributed systems"; Slack engineering | prometheus, opentelemetry-js, jaeger |
| Resilience | Release It!; Building Secure and Reliable Systems; SRE (ch. 22) | Amazon Builders' Library | chaos-mesh, litmus, toxiproxy |

---

# 2. Engineering Blogs and Key Articles by Company

## 2.1 E-commerce and Marketplaces

### Amazon — Builders' Library

- **Link**: <https://aws.amazon.com/builders-library/>
- **Verification**: page opened on 01/12/2026; the library is presented as articles written by Amazon engineers.
- **Why**: the best public collection of very-large-scale production patterns, written by those who operate the systems.
- **Articles to read** (exact titles shown on the index):
  - « Timeouts, retries, and backoff with jitter » — <https://aws.amazon.com/builders-library/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter>
  - « Making retries safe with idempotent APIs » — <https://aws.amazon.com/builders-library/content/3Ev0BENTyBr0XxzRk5FDZzgNYos/making-retries-safe-with-idempotent-apis>
  - « Using load shedding to avoid overload » — <https://aws.amazon.com/builders-library/content/3Eun1EEyX6p2e3VYNyRLSJzLuMV/using-load-shedding-to-avoid-overload>
  - « Avoiding insurmountable queue backlogs » — <https://aws.amazon.com/builders-library/content/3EuRcgkTP1MI0c7zM8W6HL3WIqA/avoiding-insurmountable-queue-backlogs>
  - « Fairness in multi-tenant systems » — <https://aws.amazon.com/builders-library/content/3Eupj3d2bo4fEvlzYbICMZNhQ3B/fairness-in-multi-tenant-systems>
  - « Going faster with continuous delivery » — <https://aws.amazon.com/builders-library/content/3F08Mhh186qOa4VhG19egs06NJa/going-faster-with-continuous-delivery>
  - « Amazon's approach to building resilient services » — <https://aws.amazon.com/builders-library/content/3Ev4sNuZLsnpwl9CZAOOO8hkZyf/amazons-approach-to-building-resilient-services>
- **Note**: publication dates are not shown on the index; don't invent them.

### Shopify Engineering

- **Link**: <https://shopify.engineering/>
- **Verification**: page opened on 01/12/2026; latest visible article dated 18/11/2026.
- **Why**: very high-load e-commerce, checkout, multi-tenant, infrastructure, data. The Black Friday / Cyber Monday articles are particularly useful for load tests.
- **How to use it**: look for the articles on checkout, preparing for traffic spikes, infrastructure migration and the data platform. Don't cite a title without having opened it.

### eBay Tech Blog

- **Link**: <https://tech.ebayinc.com/>
- **Verification**: page opened on 01/12/2026; latest visible article dated 14/10/2026.
- **Why**: marketplace, search, payments, large-scale data.
- **How to use it**: read the articles on search and the data platform when you work on the e-commerce project.

### Zalando Engineering

- **Link**: <https://engineering.zalando.com/>
- **Verification**: page opened on 01/12/2026; latest visible article dated 30/11/2026.
- **Why**: European e-commerce, microservices, Kubernetes, data/ML. A good complement to AWS culture.
- **How to use it**: look for experience reports on microservices and data platforms.

### Booking.com Tech Blog

- **Link**: <https://blog.booking.com/>
- **Verification**: page opened on 01/12/2026; latest visible article dated 19/10/2026.
- **Why**: reservation, availability, high concurrency, large-scale experimentation. Very close to ticketing problems.
- **How to use it**: read the articles on availability, transactions and A/B tests.

### Queue-it Blog

- **Link**: <https://queue-it.com/blog/>
- **Verification**: page opened on 01/12/2026; recent articles visible (November 2026).
- **Why**: virtual waiting room, protection against spikes, fair queues. It's the classic building block of a ticketing system.
- **How to use it**: understand the virtual waiting room before designing a ticketing system.

### SeatGeek — ChairNerd

- **Link**: <https://chairnerd.seatgeek.com/>
- **Verification**: page opened on 01/12/2026; latest visible article dated 07/07/2026.
- **Why**: ticketing, pricing, inventory, data. One of the few public blogs specializing in this domain.
- **How to use it**: read the articles on inventory and seat search.

## 2.2 Ride-Hailing and Real-Time Geolocation

### Uber Engineering

- **Link**: <https://www.uber.com/blog/engineering/>
- **Verification**: page opened on 01/12/2026; 762 articles displayed.
- **Why**: the reference for geolocation, matching, very-large-scale microservices and real-time data.
- **Key verified articles**:
  - « H3: Uber's Hexagonal Hierarchical Spatial Index » — June 27, 2018 — <https://www.uber.com/blog/h3/>. A hierarchical hexagonal grid for indexing geolocation, pricing and dispatch.
  - « Designing Schemaless, Uber Engineering's Scalable Datastore Using MySQL » — January 12, 2016 — <https://www.uber.com/blog/schemaless-part-one-mysql-datastore/>. Append-only storage, triggers, secondary indexes, migration lessons.
  - « Introducing Domain-Oriented Microservice Architecture » — July 23, 2020 — <https://www.uber.com/blog/microservice-architecture/>. Domains, layers, gateways, extensions; how to tame 2,200 microservices.
  - « Introducing Shard Manager » — November 11, 2026 — <https://www.uber.com/blog/introducing-shard-manager/>. Shard management for stateful databases.
  - « Freight Search: Composing a Shared Search Index from Independently Owned Fragments » — October 27, 2026 — <https://www.uber.com/blog/high-performance-search-platform/>. Search composed from fragments owned by different teams.
- **Note**: the URLs `/fr/en/...` and `/blog/...` redirect to the same page; keep a single form.

### Grab Tech

- **Link**: <https://engineering.grab.com/>
- **Verification**: page opened on 01/12/2026; latest visible article dated 25/11/2026.
- **Why**: regional super-app: ride-hailing, delivery, payment, geolocation, high concurrency.
- **How to use it**: look for the articles on matching, maps and payment systems.

### S2 Geometry

- **Link**: <https://s2geometry.io/>
- **Verification**: page opened on 01/12/2026.
- **Why**: the other major family of geospatial indexing (cells on a sphere), used by Google. Compare with H3.
- **How to use it**: read the documentation on cells, regions and proximity queries.

### PostGIS

- **Link**: <https://postgis.net/docs/>
- **Verification**: page opened on 01/12/2026; PostGIS 3.7.1 development manual.
- **Why**: the simplest solution to start geolocation with PostgreSQL: geographic types, GiST indexes, distance queries.
- **How to use it**: before bringing out a specialized database, measure whether PostgreSQL + PostGIS is enough.

## 2.3 Video Streaming

### Netflix — Open Connect

- **Link**: <https://openconnect.netflix.com/en/>
- **Verification**: page opened on 01/12/2026.
- **Why**: Netflix's content delivery network: cache appliances, peering, distributing content as close as possible to users.
- **How to use it**: understand why video streaming is a problem of **distribution** and **caching**, not just encoding.

### Netflix Tech Blog

- **Link**: <https://netflixtechblog.com/>
- **Verification**: direct access denied to bots (HTTP 403); metadata read via a third-party service (title "Netflix TechBlog", status 200). So **indirectly verified**.
- **Why**: the reference for streaming, resilience, chaos engineering, microservices and data.
- **How to use it**: look for the articles on Open Connect, encoding, resilience and chaos. Don't cite an article without having opened it.

### DASH Industry Forum

- **Link**: <https://dashif.org/>
- **Verification**: page opened on 01/12/2026.
- **Why**: the MPEG-DASH portal, the adaptive streaming standard.
- **How to use it**: read the specifications and guides before implementing a player or a packager.

### RFC 8216 — HTTP Live Streaming (HLS)

- **Link**: <https://www.rfc-editor.org/rfc/rfc8216.html>
- **Verification**: page opened on 01/12/2026; RFC published in August 2017.
- **Why**: the HLS standard, used by Apple and a large part of the web. Segments, playlists, bitrate variants.
- **How to use it**: read it if you want to understand adaptive streaming without depending on a product.

### Spotify Engineering

- **Link**: <https://engineering.atspotify.com/>
- **Verification**: page opened on 01/12/2026; latest visible article dated 27/11/2026.
- **Why**: audio streaming, recommendation, data, microservices. A good complement for the "content and recommendation" part.
- **How to use it**: read the articles on the data platform and streaming.

### Twitch Blog — Engineering

- **Link**: <https://blog.twitch.tv/en/tags/engineering/>
- **Verification**: page accessible (HTTP 200) but the content is rendered in JavaScript; no title or date visible without a browser. So **verified for the URL only**.
- **Why**: very low-latency live streaming, chat, video ingestion.
- **How to use it**: open in a browser and look for the articles on ingestion and latency.

## 2.4 Real-Time Video Conferencing

### WebRTC

- **Link**: <https://webrtc.org/>
- **Verification**: page opened on 01/12/2026.
- **Why**: the standard for real time in the browser: ICE, DTLS, SRTP, media negotiation.
- **How to use it**: start with the concepts, then read the RFCs.

### RFC 8825 — Overview: Real-Time Protocols for Browser-Based Applications

- **Link**: <https://www.rfc-editor.org/rfc/rfc8825.html>
- **Verification**: page opened on 01/12/2026; RFC published in January 2021.
- **Why**: the overview of the WebRTC stack.
- **Read with**: RFC 8826 (security) and RFC 6455 (WebSocket).

### RFC 8826 — Security Considerations for WebRTC

- **Link**: <https://www.rfc-editor.org/rfc/rfc8826.html>
- **Verification**: page opened on 01/12/2026; RFC published in January 2021.
- **Why**: WebRTC's security considerations: identity, media, signaling.
- **Read with**: RFC 8825.

### RFC 6455 — The WebSocket Protocol

- **Link**: <https://www.rfc-editor.org/rfc/rfc6455.html>
- **Verification**: page opened on 01/12/2026; RFC published in December 2011.
- **Why**: the bidirectional transport used by chat, notifications and signaling.
- **Read it for**: understanding why WebSocket doesn't replace WebRTC for video.

### RFC 9000 — QUIC

- **Link**: <https://www.rfc-editor.org/rfc/rfc9000.html>
- **Verification**: page opened on 01/12/2026; RFC published in May 2021.
- **Why**: the modern transport under HTTP/3: multiplexing, connection resumption, latency reduction.
- **Read it for**: understanding the latency gains on mobile networks.

### LiveKit

- **Link**: <https://blog.livekit.io/>
- **Verification**: page opened on 01/12/2026; latest visible article dated 23/11/2026.
- **Why**: an open-source SFU server and a blog that explains real-time architecture.
- **Repository**: <https://github.com/livekit/livekit>

### Jitsi

- **Link**: <https://jitsi.org/>
- **Verification**: page opened on 01/12/2026; latest visible article dated 09/10/2026.
- **Why**: the reference open-source video conferencing solution, with SFU, TURN and recording.
- **Repository**: <https://github.com/jitsi/jitsi-meet>

### Pion WebRTC

- **Link**: <https://github.com/pion/webrtc>
- **Verification**: GitHub repository verified; ≈ 17 000 stars; last commit on 25/11/2026.
- **Why**: a WebRTC implementation in Go, very readable, to understand the stack without the browser.
- **Read it for**: ICE, DTLS, SRTP, data channels.

### mediasoup

- **Link**: <https://github.com/versatica/mediasoup>
- **Verification**: GitHub repository verified; ≈ 7 400 stars; last commit **unverified** (GitHub API blocked during verification).
- **Why**: a very widely used Node.js/C++ SFU for video calls at scale.
- **Note**: the `mediasoup/mediasoup` path doesn't exist; the canonical repository is `versatica/mediasoup`.

## 2.5 Chat and Messaging

### Discord — How Discord Stores Billions of Messages

- **Link**: <https://discord.com/blog/how-discord-stores-billions-of-messages>
- **Verification**: page opened on 01/12/2026; article dated January 13, 2017.
- **Why**: the move from MongoDB to Cassandra to store billions of messages. Explains partition choices, hot partitions and migrations.
- **Read it for**: message storage, sharding, database choice.

### Discord — How Discord Stores Trillions of Messages

- **Link**: <https://discord.com/blog/how-discord-stores-trillions-of-messages>
- **Verification**: page opened on 01/12/2026; article dated March 6, 2023.
- **Why**: the sequel: Cassandra → ScyllaDB, data services in Rust, request coalescing, migration of trillions of messages. One of the best public experience reports.
- **Read it for**: hot partitions, coalescing, migration without downtime, p99 latency.

### Slack — Flannel: An Application-Level Edge Cache to Make Slack Scale

- **Link**: <https://slack.engineering/flannel-an-application-level-edge-cache-to-make-slack-scale/>
- **Verification**: page opened on 01/12/2026; article dated May 31, 2017 (updated June 26, 2020).
- **Why**: an application-level edge cache to absorb chat load.
- **Read it for**: cache, invalidation, multi-tenant.

### Signal Blog

- **Link**: <https://signal.org/blog/>
- **Verification**: page opened on 01/12/2026; latest visible article dated 20/11/2026.
- **Why**: end-to-end encrypted messaging, protocols, privacy.
- **Read it for**: encryption, minimal storage, security.

### Matrix Blog

- **Link**: <https://matrix.org/blog/>
- **Verification**: page opened on 01/12/2026; latest visible article dated 27/11/2026.
- **Why**: federated chat protocol, encryption, synchronization. Useful for understanding the trade-offs of a federated architecture.
- **Read it for**: federation, events, distributed state.

## 2.6 Real-Time ML

### vLLM Blog

- **Link**: <https://blog.vllm.ai/>
- **Verification**: page opened on 01/12/2026; latest visible article dated 30/11/2026.
- **Why**: high-throughput LLM inference: PagedAttention, continuous batching, KV cache, serving.
- **Read it for**: latency and throughput of an LLM service, GPU memory management.

### PagedAttention — Efficient Memory Management for LLM Serving

- **Link**: <https://arxiv.org/abs/2309.06180>
- **Verification**: page opened on 01/12/2026; submitted September 12, 2023.
- **Why**: the paper behind vLLM. Explains why KV memory management is the bottleneck of inference.
- **Read it for**: understanding the memory/latency/throughput trade-off.

### Anyscale — Continuous batching for LLM inference

- **Link**: <https://www.anyscale.com/blog/continuous-batching-llm-inference>
- **Verification**: page opened on 01/12/2026; article dated June 22, 2023.
- **Why**: explains continuous batching and the throughput gains.
- **Read it for**: serving several LLM requests at once without blowing up latency.

### Hugging Face Blog

- **Link**: <https://huggingface.co/blog>
- **Verification**: page opened on 01/12/2026; latest visible article dated 01/12/2026.
- **Why**: practical articles on models, inference, datasets and deployment.
- **Read it for**: prototyping fast, then measuring.

## 2.7 Payments

### Stripe — Scaling your API with rate limiters

- **Link**: <https://stripe.com/blog/rate-limiters>
- **Verification**: page opened on 01/12/2026; article dated March 30, 2017, author Paul Tarjan.
- **Why**: token bucket, per-user and per-endpoint rate limiting, load shedding. A classic that's still valid.
- **Read it for**: protecting a payment API against spikes and abuse.

### Stripe — Online migrations at scale

- **Link**: <https://stripe.com/blog/online-migrations>
- **Verification**: page opened on 01/12/2026; article dated February 2, 2017.
- **Why**: four-phase data migration, dual writes, backfill, verification. Essential for changing a schema without downtime.
- **Read it for**: database migration, backward compatibility.

### Stripe — Idempotent requests

- **Link**: <https://stripe.com/docs/api/idempotent_requests>
- **Verification**: page opened on 01/12/2026; living documentation, date not visible.
- **Why**: the expected behavior of an idempotency key: replaying the response, expiration, error if the parameters change.
- **Read it for**: payments, webhooks, retries.

### PCI Security Standards Council

- **Link**: <https://www.pcisecuritystandards.org/>
- **Verification**: page opened on 01/12/2026.
- **Why**: the PCI DSS standards. A payment system can't be designed without understanding the card scope and compliance obligations.
- **Read it for**: framing the storage and transmission of card data.

## 2.8 Search

### Elastic Blog

- **Link**: <https://www.elastic.co/blog>
- **Verification**: page opened on 01/12/2026; latest visible release dated 23/11/2026.
- **Why**: search, indexing, analyzers, relevance, observability.
- **Read it for**: understanding a search engine before installing one.

### OpenSearch Project Blog

- **Link**: <https://opensearch.org/blog/>
- **Verification**: page opened on 01/12/2026; latest visible article dated 25/11/2026.
- **Why**: the Apache/Amazon alternative to Elasticsearch. Useful for comparing licensing and operations.
- **Read it for**: clusters, queries, vector search.

### Algolia Engineering

- **Link**: <https://www.algolia.com/blog/engineering/>
- **Verification**: page opened on 01/12/2026; date not visible on the index.
- **Why**: search as a service, relevance, real-time indexing.
- **Read it for**: the trade-offs of a managed search engine.

### Apache Lucene

- **Link**: <https://lucene.apache.org/>
- **Verification**: page opened on 01/12/2026.
- **Why**: the indexing library behind Elasticsearch and OpenSearch. Understand inverted indexes, segments and merges.
- **Read it for**: search fundamentals before talking about a product.

## 2.9 Ticketing and High Concurrency

### Queue-it

- **Link**: <https://queue-it.com/blog/>
- **Verification**: page opened on 01/12/2026.
- **Why**: virtual waiting room, fairness, protection against bots and spikes.
- **Read it for**: designing a ticketing system that doesn't collapse when sales open.

### SeatGeek — ChairNerd

- **Link**: <https://chairnerd.seatgeek.com/>
- **Verification**: page opened on 01/12/2026; latest visible article dated 07/07/2026.
- **Why**: seat inventory, pricing, search, data.
- **Read it for**: problems specific to ticketing.

### Booking.com Tech Blog

- **Link**: <https://blog.booking.com/>
- **Verification**: page opened on 01/12/2026; latest visible article dated 19/10/2026.
- **Why**: reservation, availability, concurrency, experimentation.
- **Read it for**: transactions and consistency in a reservation system.

---

# 3. Reference GitHub Repositories

All the repositories below have been verified. Stars are rounded by the badge, unless marked exact. The last commit is the date of the most recent commit on the default branch at the time of verification.

## 3.1 Learning and Reviewing System Design

| Repository | Stars | Last commit | Why |
|---|---:|---|---|
| [donnemartin/system-design-primer](https://github.com/donnemartin/system-design-primer) | 379 924 (exact) | 2026-09-15 | Vocabulary, scalability, cache, databases, queues, estimations. The starting point. |
| [ByteByteGoHq/system-design-101](https://github.com/ByteByteGoHq/system-design-101) | 91 494 (exact) | 2025-04-04 | Visual diagrams and short explanations. Ideal for building mental images. |
| [karanpratapsingh/system-design](https://github.com/karanpratapsingh/system-design) | 47 189 (exact) | 2026-10-18 | A course structured in chapters, more linear than a list of links. |
| [binhnguyennus/awesome-scalability](https://github.com/binhnguyennus/awesome-scalability) | ≈ 76 000 | 2026-01-04 | Hundreds of experience reports on scalability, reliability and performance. |
| [ashishps1/awesome-system-design-resources](https://github.com/ashishps1/awesome-system-design-resources) | ≈ 44 000 | 2026-11-01 | A recent index of free resources: concepts, patterns, cases. |
| [InterviewReady/system-design-resources](https://github.com/InterviewReady/system-design-resources) | ≈ 19 000 | 2025-07-16 | Advanced resources: video, workflows, service mesh, rate limiting, distributed storage. |
| [mehdihadeli/awesome-software-architecture](https://github.com/mehdihadeli/awesome-software-architecture) | ≈ 12 000 | 2026-11-25 | A list dedicated to architecture: DDD, clean architecture, hexagonal, CQRS, event-driven. |
| [nilbuild/developer-roadmap](https://github.com/nilbuild/developer-roadmap) | ≈ 373 000 | 2026-12-01 | The roadmaps from roadmap.sh. The repository is also accessible via the old path `kamranahmedse/developer-roadmap`. |

## 3.2 NestJS and Architecture Examples

| Repository | Stars | Last commit | Why |
|---|---:|---|---|
| [nestjs/nest](https://github.com/nestjs/nest) | ≈ 77 000 | 2026-12-01 | The framework itself: releases, issues, documentation. |
| [nestjs/cqrs](https://github.com/nestjs/cqrs) | 948 | 2026-12-01 | The official CQRS module: CommandBus, QueryBus, EventBus, sagas. |
| [bitloops/ddd-hexagonal-cqrs-es-eda](https://github.com/bitloops/ddd-hexagonal-cqrs-es-eda) | ≈ 1 500 | 2026-10-22 | A complete NestJS example: DDD, hexagonal, CQRS, event sourcing, event-driven. |
| [kyhsa93/nestjs-rest-cqrs-example](https://github.com/kyhsa93/nestjs-rest-cqrs-example) | 878 | 2026-10-11 | A smaller example: domain/application/interface/infrastructure layers, outbox, SQS/LocalStack. |

## 3.3 Geolocation

| Repository | Stars | Last commit | Why |
|---|---:|---|---|
| [uber/h3](https://github.com/uber/h3) | ≈ 6 800 | 2026-11-25 | Hierarchical hexagonal grid. The code behind the H3 article. |

## 3.4 Real Time: Video Conferencing and Chat

| Repository | Stars | Last commit | Why |
|---|---:|---|---|
| [pion/webrtc](https://github.com/pion/webrtc) | ≈ 17 000 | 2026-11-25 | WebRTC in Go, readable, to understand ICE/DTLS/SRTP. |
| [livekit/livekit](https://github.com/livekit/livekit) | ≈ 22 000 | 2026-12-01 | Audio/video SFU server, simple API, suited to real time. |
| [jitsi/jitsi-meet](https://github.com/jitsi/jitsi-meet) | ≈ 30 000 | 2026-12-01 | Complete open-source video conferencing. |
| [versatica/mediasoup](https://github.com/versatica/mediasoup) | ≈ 7 400 | unverified | A very widely used Node.js/C++ SFU. |

## 3.5 ML and Inference

| Repository | Stars | Last commit | Why |
|---|---:|---|---|
| [vllm-project/vllm](https://github.com/vllm-project/vllm) | ≈ 98 000 | 2026-12-01 | High-throughput LLM inference: PagedAttention, continuous batching. |
| [ray-project/ray](https://github.com/ray-project/ray) | ≈ 44 000 | 2026-12-01 | Distributed computing for ML: training, serving, orchestration. |

## 3.6 Data, Messaging and Cache

| Repository | Stars | Last commit | Why |
|---|---:|---|---|
| [apache/kafka](https://github.com/apache/kafka) | ≈ 34 000 | 2026-12-01 | Distributed log, event streaming, source of truth for event-driven. |
| [nats-io/nats-server](https://github.com/nats-io/nats-server) | ≈ 21 000 | 2026-12-01 | Lightweight pub/sub messaging, very good for getting started. |
| [etcd-io/etcd](https://github.com/etcd-io/etcd) | ≈ 53 000 | 2026-12-01 | Distributed KV and Raft consensus. The reference for understanding leader election. |
| [redis/redis](https://github.com/redis/redis) | ≈ 78 000 | 2026-12-01 | Cache, data structures, streams, locks. |
| [valkey-io/valkey](https://github.com/valkey-io/valkey) | ≈ 28 000 | 2026-12-01 | Open-source fork of Redis under the Linux Foundation. |
| [vitessio/vitess](https://github.com/vitessio/vitess) | ≈ 21 000 | 2026-12-01 | MySQL sharding, born at YouTube. |
| [cockroachdb/cockroach](https://github.com/cockroachdb/cockroach) | ≈ 33 000 | 2026-09-23 | Geo-replicated distributed SQL. |
| [pingcap/tidb](https://github.com/pingcap/tidb) | ≈ 41 000 | 2026-12-01 | Distributed HTAP database, MySQL-compatible. |
| [minio/minio](https://github.com/minio/minio) | ≈ 61 000 | 2026-02-12 | S3-compatible object storage, for emulating S3 on the lab machine. |
| [localstack/localstack](https://github.com/localstack/localstack) | ≈ 65 000 | 2026-03-23 | Local emulation of AWS services (S3, SQS, DynamoDB, Lambda). |
| [debezium/debezium](https://github.com/debezium/debezium) | ≈ 13 000 | 2026-12-01 | Change Data Capture: turning DB writes into events. |
| [redpanda-data/redpanda](https://github.com/redpanda-data/redpanda) | ≈ 13 000 | 2026-11-12 | Kafka-compatible streaming in C++. |

## 3.7 Search

| Repository | Stars | Last commit | Why |
|---|---:|---|---|
| [elastic/elasticsearch](https://github.com/elastic/elasticsearch) | ≈ 79 000 | 2026-12-01 | Search engine and analytics. |
| [opensearch-project/OpenSearch](https://github.com/opensearch-project/OpenSearch) | ≈ 14 000 | 2026-12-01 | Apache fork of Elasticsearch. |
| [meilisearch/meilisearch](https://github.com/meilisearch/meilisearch) | ≈ 60 000 | 2026-11-30 | Fast search, simple to install. |
| [typesense/typesense](https://github.com/typesense/typesense) | ≈ 27 000 | 2026-11-27 | Typo-tolerant search, good for a first project. |

## 3.8 Reliability, Observability, Load and Chaos

| Repository | Stars | Last commit | Why |
|---|---:|---|---|
| [grafana/k6](https://github.com/grafana/k6) | ≈ 32 000 | 2026-11-30 | Load tests scriptable in JS. The simplest way to measure a NestJS API. |
| [artilleryio/artillery](https://github.com/artilleryio/artillery) | ≈ 9 100 | 2026-10-20 | Load tests and HTTP/WebSocket scenarios. |
| [prometheus/prometheus](https://github.com/prometheus/prometheus) | ≈ 68 000 | 2026-12-01 | Metrics and alerting. |
| [open-telemetry/opentelemetry-js](https://github.com/open-telemetry/opentelemetry-js) | ≈ 3 500 | 2026-12-01 | OpenTelemetry SDK for Node.js: traces, metrics, logs. |
| [jaegertracing/jaeger](https://github.com/jaegertracing/jaeger) | ≈ 23 000 | 2026-12-01 | Distributed traces. |
| [chaos-mesh/chaos-mesh](https://github.com/chaos-mesh/chaos-mesh) | ≈ 8 000 | 2026-12-01 | Chaos engineering on Kubernetes. |
| [litmuschaos/litmus](https://github.com/litmuschaos/litmus) | ≈ 5 800 | 2026-11-26 | Chaos engineering for Kubernetes. |
| [Shopify/toxiproxy](https://github.com/Shopify/toxiproxy) | ≈ 13 000 | 2026-10-14 | Proxy for simulating latency, outages, bandwidth. Ideal for failure tests. |
| [testcontainers/testcontainers-node](https://github.com/testcontainers/testcontainers-node) | ≈ 2 700 | unverified | Disposable databases and services in Node.js tests. |

## 3.9 Kubernetes, Serverless and Workflows

| Repository | Stars | Last commit | Why |
|---|---:|---|---|
| [k3s-io/k3s](https://github.com/k3s-io/k3s) | ≈ 35 000 | 2026-11-25 | Lightweight Kubernetes, suited to a lab machine. |
| [kubernetes-sigs/kind](https://github.com/kubernetes-sigs/kind) | ≈ 16 000 | 2026-12-01 | Kubernetes in Docker, for local tests. |
| [argoproj/argo-cd](https://github.com/argoproj/argo-cd) | ≈ 25 000 | 2026-12-01 | GitOps deployment. |
| [knative/serving](https://github.com/knative/serving) | ≈ 6 100 | 2026-12-01 | Serverless on Kubernetes. |
| [openfaas/faas](https://github.com/openfaas/faas) | ≈ 26 000 | unverified | Simple serverless on Kubernetes. |
| [dapr/dapr](https://github.com/dapr/dapr) | ≈ 26 000 | 2026-11-30 | Distributed runtime: pub/sub, state, service invocation. |
| [temporalio/temporal](https://github.com/temporalio/temporal) | ≈ 25 000 | 2026-12-01 | Orchestration of durable workflows. An alternative to homegrown sagas. |

## 3.10 Edge, Proxy and API Gateway

| Repository | Stars | Last commit | Why |
|---|---:|---|---|
| [traefik/traefik](https://github.com/traefik/traefik) | ≈ 66 000 | 2026-12-01 | Reverse proxy and edge router, very simple with Docker. |
| [envoyproxy/envoy](https://github.com/envoyproxy/envoy) | ≈ 29 000 | 2026-12-01 | High-performance L4/L7 proxy, a building block of many service meshes. |
| [Kong/kong](https://github.com/Kong/kong) | ≈ 44 000 | 2026-11-23 | API gateway. |
| [apache/apisix](https://github.com/apache/apisix) | ≈ 17 000 | 2026-12-01 | Cloud-native API gateway. |
| [wiremock/wiremock](https://github.com/wiremock/wiremock) | ≈ 7 400 | 2026-12-01 | Mock of HTTP services for testing failures and contracts. |

---

# 4. Courses and Platforms

## 4.1 Learning Platforms

### Devmaxx

- **Link**: <https://devmaxx.dev>
- **Verification**: page opened on 01/12/2026.
- **What it is**: a "one lesson per day" learning application on system design, DevOps, ML and cybersecurity. The site advertises eight tracks (Intro to System Design, Advanced System Design, System Design Interviews, etc.) and one design question per day.
- **Why use it**: a short, regular format with spaced repetition. Good for reviewing trade-offs, not for replacing a project.
- **How to use it**: choose the "Intro to System Design" track, then "System Design Interviews"; do one lesson per day alongside a project.

### roadmap.sh

- **Link**: <https://roadmap.sh>
- **Verification**: page opened on 01/12/2026; the page states 31 role roadmaps and 62 skill roadmaps, and about 373,000 GitHub stars.
- **What it is**: visual roadmaps for developer, backend, software architect, system design, DevOps, Kubernetes, TypeScript, Node.js.
- **Why use it**: to spot gaps in a learning path, not to follow a rigid order.
- **How to use it**: open the "Backend", "System Design", "Software Architect" and "Kubernetes" roadmaps; check off what you already know.

### ByteByteGo

- **Link**: <https://bytebytego.com>
- **Verification**: page opened on 01/12/2026.
- **What it is**: illustrated text courses (system design, ML system design, GenAI system design, coding patterns) and a YouTube channel. The *System Design Interview* books come from the same author.
- **Why use it**: the diagrams and concrete cases are excellent for preparing for an interview or structuring an answer.
- **How to use it**: take a course, then redo the case on your lab machine with real measurements.

## 4.2 University Courses

### MIT 6.5840 — Distributed Systems (Spring 2026)

- **Link**: <https://pdos.csail.mit.edu/6.5840/>
- **Verification**: page opened on 01/12/2026; home page "Spring 2026".
- **Why**: the reference course on distributed systems: fault tolerance, replication, consistency, consensus, labs in Go (MapReduce, Raft, sharding).
- **How to use it**: read the lectures and papers; do the labs only if you want the theory level.

### Cambridge — Concurrent and Distributed Systems (2023-2024)

- **Link**: <https://www.cl.cam.ac.uk/teaching/2324/ConcDisSys/>
- **Verification**: page opened on 01/12/2026.
- **Why**: a structured course on concurrency and distributed systems: threads, locks, transactions, RPC, logical time, replication, consensus, CRDT, Spanner.
- **How to use it**: choose the chapters that fill your gaps.

## 4.3 Free Books and Documents Online

### Google SRE Book and Workbook

- **Books**: <https://sre.google/sre-book/table-of-contents/> and <https://sre.google/workbook/table-of-contents/>
- **Verification**: pages opened on 01/12/2026.
- **Why**: both SRE books are free online and cover SLO, alerting, incidents, postmortems, capacity.
- **How to use it**: read chapter 3 of the SRE book, then chapter 2 of the workbook, and apply it to a project.

### The Twelve-Factor App

- **Link**: <https://12factor.net/>
- **Verification**: page opened on 01/12/2026; last updated 2017.
- **Why**: the 12 factors of a deployable application: configuration, dependencies, stateless processes, logs, portability, dev/prod parity, graceful shutdown.
- **How to use it**: a checklist before containerizing a service.

### Martin Fowler — Microservices

- **Link**: <https://martinfowler.com/articles/microservices.html>
- **Verification**: page opened on 01/12/2026; article dated March 25, 2014.
- **Why**: the founding article that defines the microservices style and its trade-offs.
- **How to use it**: read it critically; the principles remain, the context has changed.

### Martin Fowler — Bounded Context

- **Link**: <https://martinfowler.com/bliki/BoundedContext.html>
- **Verification**: page opened on 01/12/2026; article dated January 15, 2014.
- **Why**: the short explanation of the most important boundary in DDD.
- **How to use it**: connect it to Learning DDD and to NestJS module boundaries.

### microservices.io — Pattern Language

- **Link**: <https://microservices.io/patterns/>
- **Verification**: page opened on 01/12/2026.
- **Why**: Chris Richardson's pattern catalog: decomposition, data, communication, deployment, testing, UI, observability.
- **How to use it**: open a pattern when you need to justify a building block.

### Google API Improvement Proposals (AIP)

- **Link**: <https://google.aip.dev/>
- **Verification**: page opened on 01/12/2026.
- **Why**: Google's API design rules: resources, standard methods, pagination, errors, evolution.
- **How to use it**: as an API review checklist.

### Zalando RESTful API and Event Guidelines

- **Link**: <https://opensource.zalando.com/restful-api-guidelines/>
- **Verification**: page opened on 01/12/2026.
- **Why**: concrete, argued rules for REST and events: naming, URLs, HTTP codes, pagination, errors, compatibility, idempotency.
- **How to use it**: pick the rules that match the project, don't apply everything blindly.

### RFC 9457 — Problem Details for HTTP APIs

- **Link**: <https://www.rfc-editor.org/rfc/rfc9457.html>
- **Verification**: page opened on 01/12/2026; RFC published in July 2023.
- **Why**: the standard for API errors: `type`, `title`, `status`, `detail`, `instance`.
- **How to use it**: from the first project, to avoid a different error format per service.

### Principles of Chaos Engineering

- **Link**: <https://principlesofchaos.org/>
- **Verification**: page opened on 01/12/2026; last updated March 2019.
- **Why**: the principles that frame a chaos experiment: hypothesis, steady state, blast radius, production.
- **How to use it**: before launching anything on the shared lab machine, define the blast radius.

## 4.4 Security

### OWASP ASVS

- **Link**: <https://owasp.org/www-project-application-security-verification-standard/>
- **Verification**: page opened on 01/12/2026; ASVS 5.0.0 dated May 30, 2025.
- **Why**: an application security verification checklist, ranked by level.
- **How to use it**: choose the level suited to the project and check the items one by one.

### OWASP Top 10

- **Link**: <https://owasp.org/Top10/>
- **Verification**: page opened on 01/12/2026; redirects to the 2025 version.
- **Why**: the major categories of web risks.
- **How to use it**: as awareness, not as a full audit.

### OWASP Cheat Sheet Series

- **Link**: <https://cheatsheetseries.owasp.org/>
- **Verification**: page opened on 01/12/2026.
- **Why**: practical sheets by topic (auth, sessions, JWT, SSRF, etc.).
- **How to use it**: read the sheet matching the current feature.

## 4.5 Useful Technical Documentation

| Topic | Link | Verification |
|---|---|---|
| gRPC | <https://grpc.io/docs/> | page opened on 01/12/2026 |
| Kubernetes | <https://kubernetes.io/docs/home/> | page opened on 01/12/2026 |
| PostgreSQL | <https://www.postgresql.org/docs/> | page opened on 01/12/2026; PostgreSQL 19 current |
| Apache Kafka | <https://kafka.apache.org/documentation/> | page opened on 01/12/2026; redirect to the docs |
| OpenTelemetry | <https://opentelemetry.io/docs/> | page opened on 01/12/2026 |
| Prometheus | <https://prometheus.io/docs/introduction/overview/> | page opened on 01/12/2026 |
| Grafana k6 | <https://grafana.com/docs/k6/latest/> | page opened on 01/12/2026 |
| CNCF Landscape | <https://landscape.cncf.io/> | page opened on 01/12/2026 |
| TypeScript Handbook | <https://www.typescriptlang.org/docs/handbook/intro.html> | page opened on 01/12/2026 |
| Node.js Docs | <https://nodejs.org/en/docs> | page opened on 01/12/2026 |

---

# 5. Project → Sources Mapping

This table links the nine project families to the most useful sources. It doesn't replace the sections above; it's there to help you choose quickly.

| Project | Foundational books | Blogs / articles | Repositories and tools |
|---|---|---|---|
| Amazon-style e-commerce | DDIA; Building Microservices 2nd ed.; Microservices Patterns; System Design Interview vol. 2 (S3, storage) | Amazon Builders' Library; Shopify Engineering; eBay; Zalando; Booking | Kafka, Redis, PostgreSQL + PostGIS, OpenSearch, k6 |
| Uber-style ride-hailing / geolocation | DDIA (partitioning); System Design Interview vol. 2 (Maps, proximity); Designing Distributed Systems (sharded) | Uber H3; Uber Schemaless; Uber DOMA; Grab; S2 Geometry; PostGIS | uber/h3, etcd, Redis, Kafka |
| Netflix / YouTube-style video streaming | Streaming Systems; High Performance Browser Networking; System Design Interview vol. 1 (YouTube) | Netflix Open Connect; DASH-IF; RFC 8216; Spotify | Vitess (YouTube), caches, object storage |
| Zoom-style video conferencing | High Performance Browser Networking (WebRTC); DDIA (latency) | WebRTC; RFC 8825; RFC 8826; RFC 6455; RFC 9000; LiveKit; Jitsi | pion/webrtc, livekit, jitsi, versatica/mediasoup |
| Discord / WhatsApp-style chat | DDIA (streaming); Streaming Systems; System Design Interview vol. 1 (chat) | Discord billions; Discord trillions; Slack Flannel; Signal; Matrix | Kafka, ScyllaDB/Cassandra (concepts), Redis, WebSocket |
| Real-time ML | Machine Learning System Design Interview; Systems Performance | vLLM; PagedAttention; Anyscale | vllm, ray, Triton (unverified here) |
| Payments | DDIA (transactions); Microservices Patterns (sagas); Building Secure and Reliable Systems | Stripe rate limiters; Stripe online migrations; Stripe idempotency; PCI SSC | PostgreSQL, outbox, idempotency keys |
| Search | System Design Interview vol. 1 (autocomplete); DDIA (index) | Elastic Blog; OpenSearch Blog; Algolia Engineering; Lucene | elasticsearch, meilisearch, typesense, OpenSearch |
| Ticketing | System Design Interview vol. 2 (hotel reservation); DDIA (transactions) | Queue-it; SeatGeek; Booking | PostgreSQL, Redis, k6, toxiproxy |

---

# 6. Unverified Sources

These sources are cited for transparency. They must not be used as a primary reference until they have been re-verified.

| Source | Observed problem |
|---|---|
| Netflix Tech Blog — direct access <https://netflixtechblog.com/> | HTTP 403 for bots. Metadata read indirectly (title "Netflix TechBlog"), but the article content was not read directly. |
| Lyft Engineering — <https://eng.lyft.com/> | HTTP 403. Unverified. |
| Etsy Code as Craft — <https://codeascraft.com/> | HTTP 403. Unverified. |
| Airbnb Engineering — <https://medium.com/airbnb-engineering> | HTTP 403. Unverified. |
| WhatsApp — « 1 million is so 2011 » <https://blog.whatsapp.com/1-million-is-so-2011> | HTTP 400. Unverified. |
| Eventbrite Engineering — <https://www.eventbrite.com/engineering/> | HTTP 404. Unverified. |
| Stanford — « The Anatomy of a Large-Scale Hypertextual Web Search Engine » <http://infolab.stanford.edu/~backrub/google.html> | Transport error, no HTTP status. Unverified. |
| Stanford — « Introduction to Information Retrieval » <https://nlp.stanford.edu/IR-book/> | Transport error, no HTTP status. Unverified. |
| O'Reilly — Building Microservices 2nd ed. <https://www.oreilly.com/library/view/building-microservices-2nd/9781492034018/> | HTTP 403. The author's link was used instead. |
| *Implementing Service Level Objectives* | The Open Library search with the tested ISBN did not confirm the listing. Unverified; not included in the main list. |
| ISBN 978-1-0981-1906-5 — DDIA 2nd ed. | Absent from Open Library at the time of verification, but confirmed on Martin Kleppmann's official page (March 2026). |
| Redis docs — <https://redis.io/docs/latest/> | HTTP 404. Use the `redis/redis` repository or the documentation on the Redis website. |
| GitHub API for some repositories | Rate limit reached during the last pass. Stars remain verified by badge, but the last commit of `versatica/mediasoup`, `openfaas/faas` and `testcontainers/testcontainers-node` is marked "unverified". |
| Twitch Engineering | URL accessible (200), but content rendered in JavaScript: no readable title or date. Verified for the URL only. |

---

# 7. How to Re-Verify a Source

Verification must be redone before publishing a course or an article. Here are the entry points.

## GitHub

- Stars and metadata: <https://api.github.com/repos/OWNER/REPO>
- Last commit: <https://api.github.com/repos/OWNER/REPO/commits?per_page=1>
- Lightweight badge (rounded stars): <https://img.shields.io/github/stars/OWNER/REPO.json>
- Read `stargazers_count` and `pushed_at` for the exact values.

## Books

- Open Library: <https://openlibrary.org/search.json?isbn=ISBN&fields=title,subtitle,author_name,first_publish_year,publish_year,publisher,edition_count>
- Then check the publisher's or author's page for the exact edition.

## Articles and Blogs

- Open the page and read the title, date and author.
- If the page blocks bots, note "unverified" and look for an alternative official source (paper, documentation, repository).

## RFCs and Standards

- RFC Editor: <https://www.rfc-editor.org/>
- Check the number, title and publication date.

---

## Freshness Rules

1. **A book older than five years** remains useful for concepts, not for a tool's syntax.
2. **A blog article** must be dated and tied to a real problem. A 2015 article on Cassandra can still be excellent, but check what has changed since.
3. **A GitHub repository** must be read along with its issues, releases and last commit. A popular but abandoned repository is not a production reference.
4. **The figures** (stars, QPS, latency, number of nodes) are orders of magnitude, not promises. Don't copy them without context.
5. **An unverified source** must not become a primary source. It can remain a lead to explore.

---

## A Final Word

To become senior, the most important source remains **your own measured system**. Books give the vocabulary, blogs give the real problems, repositories give the code. But it's the loop "measure → bottleneck → smallest building block → measure" that turns these readings into skill.

Choose a project, a measurement, a building block. Then start again.
