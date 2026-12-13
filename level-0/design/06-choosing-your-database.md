# 06 — Choosing your database: relational, document, key-value, columns, graph, time series, vectors

<!-- parcours-nav:start -->
> **You are here: step 11 of 47 in the path.** Block: Design, sheet 06.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Duration**: 4 h · **Prerequisites**: 03, 04, 05 · **Deliverable**: a filled
> decision grid, copied from `modeles/06-choosing-your-database.md`.
>
> **Status**: this module is a proposal, to be validated by the decision-maker.

---

## 1. Objective

At the end of this module, you know how to:

- [ ] describe the **seven database families** with their strengths and limits;
- [ ] explain what the **CAP** theorem says and does not say;
- [ ] start from the **access profiles** (read, write, queries) and not from
      fashion;
- [ ] fill in a **decision grid** with criteria and weights;
- [ ] justify the choice of **a single database** when it is enough;
- [ ] decide when to add a **second database** (polyglot persistence);
- [ ] plan for **operations**: backup, restore, monitoring, cost.

**Why this module exists.** Choosing a database is one of the most costly decisions
of a backend. A badly chosen database is paid for in migrations, in latency, in
consistency bugs and in hours of operations. This module teaches you to decide
with **measured or estimated access profiles**, not with a personal preference.

**What we do not do yet.** We do not code. We do not measure the real load yet (that
is the N0 atlas). We do not choose the hosting (08). We choose a **family** and
justify it, knowing that the choice may be revised after measurement.

---

## 2. Vocabulary

| Word | Simple definition |
|---|---|
| **DBMS** | Database management system: the software that stores and queries data. |
| **Data model** | The way data is organized: tables, documents, keys, columns, graph. |
| **Relational** | A table model, with rows, columns, keys and joins. |
| **Document** | A model of often-JSON documents, where related data is grouped together. |
| **Key-value** | A model where each value is accessible by a unique key. |
| **Columns / column family** | A model of wide and sparse rows, organized into column families. |
| **Graph** | A model of nodes and relations, optimized for following links. |
| **Time series** | A model optimized for timestamped values, often append-only. |
| **Vector** | A model that stores numeric representations and looks for the closest ones. |
| **Schema** | The expected structure of the data; it can be enforced on write or on read. |
| **ACID** | Atomicity, Consistency, Isolation, Durability: the guarantees of a strong transaction. |
| **BASE** | A set of looser guarantees, often opposed to ACID in distributed systems. |
| **CAP** | A theorem that says that in case of network partition, you cannot guarantee strong consistency and full availability at the same time. |
| **Consistency** | Whether or not all readers see the same value at the same moment. |
| **Latency** | The time of a response. |
| **Throughput** | The number of operations per second. |
| **Index** | A structure that speeds up some reads, at the cost of writes and space. |
| **Partition / shard** | Splitting data into pieces, often by key or by range. |
| **Embedding** | A vector of numbers that represents content (text, image). |
| **ANN** | *Approximate Nearest Neighbor*: approximate search for the closest vectors. |
| **Recall** | The proportion of true neighbors found by an approximate search. |
| **Hypertable** | A PostgreSQL table automatically partitioned by time, in TimescaleDB. |
| **Polyglot persistence** | Using several databases for different needs in the same application. |

---

## 3. The seven families in one table

| Family | Idea | Strengths | Limits | Typical uses |
|---|---|---|---|---|
| **Relational** | tables, keys, joins, ACID | strong constraints, transactions, joins, mature SQL | harder horizontal scaling, normalization costly for reads | orders, inventory, accounting, reservations |
| **Document** | nested documents, often JSON | flexible schema, natural aggregates, reading a whole object | limited joins, duplication, per-document consistency | catalogs, content, profiles |
| **Key-value** | one key, one value | very simple, very fast, scalable | few queries, no join | cache, sessions, flags, counters |
| **Columns** | wide and sparse rows | massive writes, large volumes | query-driven modeling, no join | telemetry, histories, personalization |
| **Graph** | nodes and relations | deep link traversal | massive scans less suited | social networks, fraud, dependencies |
| **Time series** | timestamped values | compression, window aggregates, retention | label cardinality, specialized queries | metrics, sensors, monitoring |
| **Vectors** | numeric representations | semantic search, similarity | costly index, recall/latency to tune | semantic search, recommendation |

**Careful.** This table gives trends, not verdicts. A modern relational database
also knows how to store JSON, do text search, geolocation and vectors. We choose
after looking at the **queries**.

---

## 4. CAP and consistency: what to remember

### The theorem

The result of Gilbert and Lynch (2002) says that a distributed system cannot
guarantee at the same time, **in case of network partition**:

- **consistency** (all nodes see the same value);
- **availability** (every request receives a response);
- **partition tolerance** (the system continues despite the cut).

In other words: when the network cuts, you choose between responding with a risk
of inconsistency and refusing or delaying to stay consistent.

### What CAP does not say

- It is not "choose 2 out of 3" permanently: the partition is a special case.
- It is not a definitive label for a product: the behavior depends on the
  configuration and the operation.
- It is not an excuse to ignore consistency: most management applications need
  strong transactions.

### ACID or BASE?

| Need | Rather ACID | Rather BASE |
|---|---|---|
| money, inventory, reservation | yes | no |
| view counter, cache | no | yes |
| catalog being consulted | often yes | sometimes yes |
| event log | yes for the write | tolerant for the read |

**Rule.** We choose the level of guarantee per **operation**, not per fashion. An
application can have ACID parts and tolerant parts.

---

## 5. Starting from access profiles

Before choosing a database, answer these questions for **each dataset**:

1. **How many reads and writes?** read/write ratio.
2. **What type of read?** by key, by range, by join, text, graph traversal,
   similarity.
3. **What type of write?** single, batch, append-only, frequent update.
4. **Which guarantees?** multi-row transaction, uniqueness, strong consistency.
5. **What volume and growth?** order of magnitude, not an invented figure.
6. **What retention?** how long we keep it, what we do with old data.
7. **Which unexpected queries?** a model that is too rigid blocks evolution.
8. **What operations?** backup, restore, supervision, cost.

### Profile table

| Dataset | Dominant read | Dominant write | Transaction? | Volume | Retention |
|---|---|---|---|---|---|
| [data] | [type] | [type] | [yes / no] | [order of magnitude] | [duration] |
| [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

**Rule.** A volume figure is an **assumption** as long as it is not measured. We
write "assumption" next to it.

---

## 6. The families in detail

### 6.1 Relational

**How it works.** Tables, rows, columns, primary and foreign keys, joins, ACID
transactions. PostgreSQL, MySQL and SQL Server are examples.

**Strengths.**

- declarative constraints: `NOT NULL`, `UNIQUE`, `CHECK`, foreign keys;
- multi-row transactions;
- rich joins and aggregations;
- standard SQL and mature tooling;
- extensions: JSONB, text search, geolocation (PostGIS), vectors (pgvector).

**Limits.**

- horizontal scaling requires partitioning or sharding;
- a heavily normalized schema can be costly for reads;
- distributed joins between several databases are difficult.

**When to choose it.**

- several entities must stay consistent together;
- the queries are not all known in advance;
- you need strong constraints and reports;
- you are starting out: it is the safest default choice.

**Example.** The golden thread: members, equipment, loans, uniqueness constraints,
transactions. **PostgreSQL is enough**, and it is **proposed, to be validated by
you**.

### 6.2 Document

**How it works.** We store documents (often JSON) in collections. Data accessed
together is stored together; you choose to **embed** or to **reference**.

**Strengths.**

- flexible schema: not all documents have the same fields;
- reading a whole aggregate in one query;
- gradual evolution of the model;
- schema validation possible if you want it.

**Limits.**

- joins between documents are limited or costly;
- duplication can create inconsistencies;
- a nested update can lock a lot of things;
- multi-document transactions exist but have a cost.

**When to choose it.**

- the model is naturally a document (content, catalog);
- you mostly read a complete object;
- the schema varies a lot from one element to another.

**Useful rule.** "Data accessed together is stored together." This is the principle
put forward by the MongoDB documentation.

### 6.3 Key-value

**How it works.** A unique key, an opaque value. You read or write a value by its
key.

**Strengths.**

- extreme simplicity;
- very low latency when the data fits in memory;
- horizontal scaling;
- ideal for a cache, a session, a flag.

**Limits.**

- few queries: no filter by value without designing a suitable key;
- no join;
- the value is often replaced entirely;
- persistence and durability depend on the configuration.

**When to choose it.**

- cache for repeated reads;
- sessions or tokens;
- counters and simple queues;
- not as a single source of truth without a persistence plan.

**Example.** Redis is a common example of an in-memory key-value database. It does
not replace the source-of-truth database for loans.

### 6.4 Columns (column family)

**How it works.** Very wide and sparse rows, organized into column families.
Modeling is done **from the queries**: you choose the partition key and the columns
to read together.

**Strengths.**

- massive and distributed writes;
- large volumes with fault tolerance;
- efficient reading of targeted columns;
- flexible schema inside the families.

**Limits.**

- no join;
- unexpected queries become costly;
- the partition key must be designed from the start;
- consistency is often configurable but not free.

**When to choose it.**

- telemetry, histories, logs at very high throughput;
- sparse and wide data;
- stable and known query model.

**Example.** Apache Cassandra is a column database; its documentation insists on
the fact that modeling starts from the queries, not from the entities.

### 6.5 Graph

**How it works.** Nodes, typed relations and properties. We traverse the links
instead of doing joins.

**Strengths.**

- deep and variable traversal;
- a model close to the relational business: "who knows whom", "who depends on
  what";
- readable path queries.

**Limits.**

- massive scans are less suited;
- relations must be modeled with care;
- operations and skills are specific;
- many relational needs do not need a graph.

**When to choose it.**

- the main question is "which path connects A to B?";
- relations matter as much as the objects;
- the traversal depth is variable.

**Example.** Neo4j uses a property graph model: nodes, typed directed relations,
properties.

### 6.6 Time series

**How it works.** Timestamped data, often append-only, with queries by time window
and aggregations.

**Strengths.**

- compression and retention;
- high-throughput ingestion;
- window aggregates (minute, hour, day);
- handling of disorder and late data.

**Limits.**

- label cardinality can explode;
- a retention and aggregation strategy is needed;
- the languages and tools are specialized;
- useless for classic transactional data.

**When to choose it.**

- metrics, sensors, monitoring, event logs;
- need to lower the resolution over time.

**Example.** TimescaleDB is a PostgreSQL extension that adds hypertables, continuous
aggregate views and compression, while keeping SQL.

### 6.7 Vectors

**How it works.** We store vectors (embeddings) and look for the closest ones
according to a distance (cosine, dot product, Euclidean distance). The search can
be exact or approximate (ANN).

**Strengths.**

- semantic search and similarity;
- combination with filters on metadata;
- hybrid search (text + vectors) in some engines.

**Limits.**

- the index is costly to build and takes memory;
- you must tune the **recall / latency** trade-off;
- the embedding model must be versioned;
- it is not a source of truth for business data.

**When to choose it.**

- search by content similarity;
- recommendation;
- no need for a dedicated engine if `pgvector` is enough on PostgreSQL.

**Example.** `pgvector` adds vector search to PostgreSQL, with HNSW or IVFFlat
indexes. Milvus is an engine dedicated to vector search at large scale.

---

## 7. Staying simple: one database is often enough

```mermaid
flowchart TD
    A{"Main need?"} -->|"transactions, constraints,<br/>joins"| R["Relational"]
    A -->|"documents, variable<br/>schema"| D["Document"]
    A -->|"cache, session,<br/>key-value"| K["Key-value"]
    A -->|"massive writes,<br/>sparse columns"| C["Columns"]
    A -->|"link traversal"| G["Graph"]
    A -->|"timestamped values"| T["Time series"]
    A -->|"content<br/>similarity"| V["Vectors"]
    R -.->|"often sufficient"| P["PostgreSQL<br/>+ JSONB + text<br/>+ vectors + geo"]
    D -.->|"if the model<br/>is truly<br/>a document"| M["MongoDB"]
```

**Main message.** A modern relational database covers many needs: structure, JSON,
text, geolocation, vectors. We add a second database only when an **access profile**
clearly justifies it.

### What can PostgreSQL do?

| Need | PostgreSQL answer | Source |
|---|---|---|
| structured data | tables, constraints, transactions | PostgreSQL documentation |
| flexible JSON | `json` and `jsonb` types, GIN index | PostgreSQL documentation |
| text search | `tsvector`, `tsquery` (native function) | PostgreSQL documentation |
| geolocation | PostGIS extension | PostGIS documentation |
| vectors | `pgvector` extension | pgvector repository |
| time series | TimescaleDB extension | TimescaleDB documentation |

**Nuance.** "PostgreSQL can do everything" does not mean "PostgreSQL is the best
everywhere". At very large scale, a specialized engine may be necessary. But you
only know that after having measured.

---

## 8. Polyglot persistence: when to add a database

The principle is simple: each database has a model and an operating cost. Adding
one means accepting:

- one more backup;
- a restore to test;
- one more monitoring;
- a consistency to manage between two systems;
- skills to maintain.

```mermaid
flowchart TD
    A["A new need"] --> B{"Does the current<br/>database hold?"}
    B -- yes --> C["Stay on one database"]
    B -- no --> D{"Is the problem<br/>measured?"}
    D -- no --> E["Measure first"]
    D -- yes --> F{"Does the gain justify<br/>the operations?"}
    F -- no --> C
    F -- yes --> G["Add a database<br/>for this precise need"]
    G --> H["Plan backup,<br/>consistency, migration"]
```

**Rules.**

- A single source of truth per datum. Copies are projections.
- If two databases contain the same datum, you need a synchronization and
  reconciliation strategy.
- The choice is documented in an ADR.
- The exit is planned: how to migrate if the chosen database no longer fits.

---

## 9. The decision grid

### Principle

We score each family against **weighted criteria**. The weights are the team's
assumptions, not universal truths.

```mermaid
flowchart LR
    A["1. List the access<br/>profiles"] --> B["2. Choose the criteria<br/>and the weights"]
    B --> C["3. Score each<br/>candidate family"]
    C --> D["4. Compute the<br/>weighted score"]
    D --> E["5. Check the<br/>eliminatory criteria"]
    E --> F["6. Decide and<br/>write an ADR"]
    F -.->|"measurement"| A
```

### Typical criteria

| Criterion | Question | Weight (assumption) |
|---|---|---|
| Fit to the model | does the family represent the data well? | [to set] |
| Queries | are the main queries native? | [to set] |
| Transactions | do we need multi-entity ACID? | [to set] |
| Scaling | do the planned volume and throughput fit? | [to set] |
| Latency | is the p95 target reachable? | [to set] |
| Operations | are backup, restore, monitoring simple? | [to set] |
| Skills | does the team know the tool? | [to set] |
| Cost | is the total cost acceptable? | [to set] |
| Ecosystem | do the drivers, ORM and tools exist? | [to set] |
| Exit | can we migrate without rewriting everything? | [to set] |

### Scoring example (to fill in)

| Criterion | Weight | Relational | Document | Key-value | Columns | Graph | Series | Vectors |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Fit to the model | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| Queries | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| Transactions | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| Scaling | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| Operations | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| Skills | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| **Total** | | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

### Eliminatory criteria

Some criteria cannot be compensated for:

- no multi-entity transaction when one is needed;
- no uniqueness constraint when it protects a rule;
- no proven backup/restore;
- no skill in the team and no time to learn.

A high score does not save a missed eliminatory criterion.

---

## 10. Complete example — the golden thread

### 10.1 Access profiles

| Data | Read | Write | Transaction | Volume | Retention |
|---|---|---|---|---|---|
| Membre | by id, by email | creation, update | yes (email uniqueness) | low | as long as the account exists |
| Matériel | by id, by owner, search | creation, update | yes | medium | as long as published |
| Emprunt | by id, by member, by equipment, active | creation, return | yes (no double loan) | medium | long history |
| Audit events | by date, by aggregate | append-only | no | high | [duration to decide] |
| Semantic search | similarity | indexing | no | [to measure] | [to decide] |

### 10.2 Proposed decision

| Data | Proposed family | Justification | Status |
|---|---|---|---|
| Membre, Matériel, Emprunt | relational (PostgreSQL) | strong constraints, transactions, joins | proposed, to be validated by the decision-maker |
| Sessions / cache | key-value (Redis) | fast read, ephemeral data | proposed, to be validated by the decision-maker |
| Audit | relational first | low volume at the start; time series only after measurement | proposed, to be validated by the decision-maker |
| Semantic search | `pgvector` first | avoids one more database; dedicated engine only if measured | proposed, to be validated by the decision-maker |

### 10.3 Target data architecture

```mermaid
flowchart LR
    API["NestJS API"] --> PG[("PostgreSQL<br/>business truth")]
    API --> RD[("Redis<br/>cache and sessions")]
    PG --> VEC["pgvector<br/>(extension)"]
    API -.->|"later, if measured"| TS[("Time series")]
```

### 10.4 What we refuse

- Adding a graph database: the queries of the golden thread are not deep
  traversals.
- Adding a document database: the data is strongly connected and transactional.
- Adding a column database: the estimated volume does not justify it yet.
- Choosing a database by fashion: the choice is based on access profiles.

**Rule.** These refusals are revisable after measurement. A written refusal is
better than an unspoken doubt.

---

## 11. Operations: what we often forget

| Topic | Question | Expected answer |
|---|---|---|
| Backup | how often, where, tested when? | procedure and restore test |
| Restore | how long to come back? | recovery objective |
| Monitoring | which metrics, which thresholds? | dashboard and alerts |
| Version upgrade | how to migrate without downtime? | plan and window |
| Encryption | at rest, in transit? | TLS, disk encryption |
| Access | who can read what? | roles and least privilege |
| Cost | storage, backup, network, licenses? | budget and tracking |
| Exit | how to migrate elsewhere? | export and tests |

**To remember.** A database with no tested restore has no backup: it has a hope.

---

## 12. Common mistakes

| Symptom | Likely cause | Correction |
|---|---|---|
| Database chosen by fashion | no access profiles | go back to the queries |
| Impossible joins | a database without joins was chosen without knowing it | model the accesses, or change family |
| Two databases for the same datum | no source of truth | choose one truth, the other becomes a projection |
| Cache used as the main database | speed and durability were confused | source-of-truth database + cache |
| Sharding from the start | optimizing without measurement | stay simple, measure, partition later |
| Graph database for everything | the concept is appealing | check that the queries are traversals |
| Vector database as the business database | search and truth are mixed | keep business data in the main database |
| No tested backup | replication was assumed to be enough | test a restore |
| Frozen schema without evolution | future queries were not anticipated | plan migrations and targeted JSON |
| Undocumented choice | no ADR | write the decision, the alternatives, the consequences |

---

## 13. Exercise

### Statement

Take up the reading club from exercise 01/02 (members lend books). Produce:

1. an access profile table for `Membre`, `Livre`, `Prêt`, `Avis` and `Recherche`;
2. a list of five criteria with justified weights;
3. a scoring of three candidate families;
4. a proposed decision per dataset;
5. a target data architecture in Mermaid;
6. a list of what you refuse to add and why;
7. a backup and restore plan.

### Constraints

- [ ] No city or country name.
- [ ] No volume figure presented as measured: they are assumptions.
- [ ] Each decision has a justification linked to an access profile.
- [ ] The eliminatory criteria are checked.
- [ ] The choices are marked "proposed, to be validated by the decision-maker".

### Hint

Reviews and semantic search are the two temptations. Ask yourself: "can the main
database do it without adding a system to operate?" If yes, start with it.

### Correction — excerpt

````markdown
## Access profiles

| Data | Dominant read | Write | Transaction | Volume (assumption) |
|---|---|---|---|---|
| Membre | by id, by email | creation, update | yes | low |
| Livre | by id, by title, search | creation, update | yes | medium |
| Prêt | by member, by book, active | creation, return | yes | medium |
| Avis | by book, by member | creation | no | medium |
| Recherche | text similarity | indexing | no | to measure |

## Criteria and weights (assumption)

| Criterion | Weight | Reason |
|---|---:|---|
| Transactions | 5 | no double loan |
| Queries | 4 | search and lists |
| Operations | 3 | small team |
| Skills | 3 | NestJS/SQL team |

## Proposed decision

| Data | Family | Status |
|---|---|---|
| Membre, Livre, Prêt, Avis | relational (PostgreSQL) | proposed, to be validated by the decision-maker |
| Semantic search | pgvector first | proposed, to be validated by the decision-maker |

## Architecture

```mermaid
flowchart LR
    API["API"] --> PG[("PostgreSQL")]
    API --> RD[("Redis (cache)")]
    PG --> VEC["pgvector"]
```

## Backup

- daily full backup;
- transaction log kept according to the recovery policy;
- restore test every [duration];
- recovery objective: [to define with the business].
````

### What the exercise teaches

The right choice is not "the most powerful database", it is "the database whose
model and guarantees match the queries, and that the team can operate". One more
database is one more system to back up, monitor and understand.

---

## 14. Exit checklist

- [ ] Each dataset has a written access profile.
- [ ] Volumes are marked as assumptions as long as they are not measured.
- [ ] The transaction and consistency needs are explicit.
- [ ] Each candidate family is evaluated with the same criteria.
- [ ] The weights are justified, not invented.
- [ ] The eliminatory criteria are checked.
- [ ] The decision per dataset is written and justified.
- [ ] A single source of truth is designated per datum.
- [ ] Adding a second database is justified by an access profile.
- [ ] Backup, restore and monitoring are planned.
- [ ] The exit (migration) is considered.
- [ ] The decision is marked "proposed, to be validated by the decision-maker".
- [ ] An ADR is planned for the structuring decision.
- [ ] No city or country name appears.
- [ ] The sources are cited and listed in `SOURCES.md`.

---

## 15. Sources

- **Microsoft Learn** — *Understand Data Models* (Azure Architecture Center).
  <https://learn.microsoft.com/en-us/azure/architecture/guide/technology-choices/data-store-overview>.
  Definitions and comparison of the relational, document, key-value, columns,
  graph, time series and vector models; choice heuristics.
- **PostgreSQL** — *Documentation: JSON Types*.
  <https://www.postgresql.org/docs/current/datatype-json.html>. `json` and
  `jsonb` types, GIN index, JSON document design.
- **PostgreSQL** — *Documentation: Constraints*.
  <https://www.postgresql.org/docs/current/ddl-constraints.html>. `CHECK`,
  `NOT NULL`, `UNIQUE` constraints, primary and foreign keys.
- **PostgreSQL** — *Documentation: Index Types*.
  <https://www.postgresql.org/docs/current/indexes-types.html>. B-tree, GIN and
  GiST indexes and their uses.
- **PostgreSQL** — *Documentation: Full Text Search*.
  <https://www.postgresql.org/docs/current/textsearch.html>. Native text search
  with `tsvector` and `tsquery`.
- **PostGIS** — *Documentation*. <https://postgis.net/docs/>. Geographic types,
  spatial indexes and distance queries in PostgreSQL.
- **Redis** — *redis/redis*. <https://github.com/redis/redis>. Example of an
  in-memory key-value database for cache and sessions.
- **MongoDB** — *Data Modeling in MongoDB*.
  <https://www.mongodb.com/docs/manual/data-modeling/>. Document model, embedding,
  referencing, the "data accessed together" principle.
- **Apache Cassandra** — *Cassandra Documentation*.
  <https://cassandra.apache.org/doc/latest/>. Column model, query-driven
  modeling, distributed architecture.
- **Neo4j** — *Graph database concepts*.
  <https://neo4j.com/docs/getting-started/appendix/graphdb-concepts/>. Nodes,
  relations, properties, traversal.
- **TimescaleDB** — *Documentation*.
  <https://docs.timescale.com/>. PostgreSQL extension for time series: hypertables,
  continuous aggregates, compression, retention.
- **pgvector** — *Open-source vector similarity search for Postgres*.
  <https://github.com/pgvector/pgvector>. Exact and approximate search, HNSW and
  IVFFlat indexes.
- **Milvus** — *What is Milvus*.
  <https://milvus.io/docs/overview.md>. Vector database, ANN search, filtering,
  hybrid search.
- **Seth Gilbert and Nancy Lynch** — "Brewer's conjecture and the feasibility of
  consistent, available, partition-tolerant web services", *ACM SIGACT News*,
  vol. 33, no. 2, June 2002, p. 51-59. DOI:
  <https://doi.org/10.1145/564585.564601>. Formal statement of the CAP theorem.
- **Pramod J. Sadalage and Martin Fowler** — *NoSQL Distilled: A Brief Guide to
  the Emerging World of Polyglot Persistence*, Addison-Wesley, 2012,
  ISBN 978-0-321-82662-6. NoSQL models, CAP, polyglot persistence.
- **Martin Kleppmann and Chris Riccomini** — *Designing Data-Intensive
  Applications*, 2nd edition, O'Reilly Media, 2026. Data models, replication,
  partitioning, transactions, consistency.
- **Alex Petrov** — *Database Internals*, O'Reilly Media, 2019,
  ISBN 978-1-4920-4034-7. Storage, indexes, logs, replication, consensus.

All the explanations in this module are original. The sources are used to verify
the notions, not to copy passages.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [05 — Business modeling: DDD, event storming, contexts](05-ddd-event-storming.md) · **Next step:** [07 — Security by design: STRIDE, OWASP Top 10, ASVS, personal data, secrets](07-security-by-design.md)
<!-- parcours-nav-footer:end -->
