# METHOD — Designing a NestJS backend, from small to scalable system

> For you. We learn **backend system design** with NestJS.
> No front-end: we only test the APIs (curl, Postman, Bruno, e2e tests, load tests).
> The complete method is here. `README.md` gives the path, `SOURCES.md` gives the verified links.

---

## 1. Why a method

A backend does not start with `nest new`. It starts with questions:

- Who uses the system?
- What must it do, and what must it refuse?
- How many requests, how much data and how much time do we have?
- Which errors are normal?
- What happens if the database goes down, if a message arrives twice, if the traffic doubles?

The method always follows the same order. A step can be shortened for a small project, but we must know why we shorten it.

Three principles:

1. **Understand before coding.** The contract and the model come before the implementation.
2. **Measure before optimizing.** No cache, no queue, no microservice without a measurement that shows the problem.
3. **Decide and write it down.** A structuring decision that is not written down will be forgotten or contradicted.

---

## 2. The complete cycle

```mermaid
flowchart TD
    A["1. Requirements<br/>functional and non-functional"]
    B["2. Estimates<br/>load, storage, throughput"]
    C["3. API contract<br/>OpenAPI 3.1"]
    D["4. Data model<br/>ER diagram"]
    E["5. Diagrams<br/>C4 + sequences"]
    F["6. Decisions<br/>ADR"]
    G["7. Implementation<br/>NestJS, modules, layers"]
    H["8. Tests<br/>unit and e2e"]
    I["9. Observability<br/>logs, metrics, traces"]
    J["10. Scaling<br/>cache, queues, replicas, splitting"]

    A --> B --> C --> D --> E --> F --> G --> H --> I --> J
    J -.->|"measurements, incidents, new needs"| A
```

The cycle is not a perfect waterfall. In practice, a measurement or an incident sends us back to the requirements, then to a decision, then to the code. That is normal.

---

## 3. The three project sizes

The same method applies everywhere. Only the scale changes.

| Size | Example | Architecture | Steps to go deeper |
|---|---|---|---|
| **Small** | Task or notes API | 1 module, PostgreSQL, no cache or queue | 1 to 9; step 10 = a simple load test |
| **Medium** | Reservation, billing, catalog | Modular monolith, auth, outbox, cache | 1 to 10 |
| **Large** | Platform with orders and notifications | Several services, broker, sagas, distributed traces | 1 to 10, with more rigor on 5, 6, 9 and 10 |

```mermaid
flowchart LR
    P1["Small project<br/>CRUD API<br/>1 module, 1 database"]
    P2["Medium project<br/>Modular monolith<br/>3 to 5 modules, auth, outbox"]
    P3["Large project<br/>Services + events<br/>broker, sagas, traces"]

    P1 --> P2 --> P3
```

**Rule**: we do not jump from the small project to the large project. Splitting into services is justified by a measurement, a team or a deployment cycle, not by fashion.

---

## 4. The project sheet

Every project starts with a short sheet. It avoids mixing several topics.

**Empty template to copy into `docs/00-project.md`:**

```markdown
# Project — [Name]

- **Level step**: 0 | 1 | 2 | 3
- **Goal**:
- **Planned duration**:
- **In scope**:
- **Out of scope**:
- **Success criteria**:
- **Steps to go deeper**:
- **Known risks**:
```

---

## 5. The design dossier

For each project, we keep the deliverables in the same place:

```text
project/
  README.md
  docs/
    00-project.md
    01-requirements.md
    02-estimates.md
    04-data-model.md
    05-architecture.md
    07-implementation.md
    08-tests.md
    09-observability.md
    10-scaling.md
    adr/
      0001-[short-title].md
  openapi.yaml
  src/
  test/
  migrations/
  k6/
```

The API contract lives in `openapi.yaml`. The decisions live in `docs/adr/`. The rest is numbered like the steps.

---

## 6. The 10 design steps in one table

These ten steps are those of the **design method**. The level 1 golden thread has, for its part, **eleven architecture steps (0 to 10)**. Do not confuse the two families.

| # | Step | Main question | Deliverable | Exit criterion |
|---|---|---|---|---|
| 1 | Requirements | What must the system do, and within which limits? | `docs/01-requirements.md` | Every requirement has a target and a priority |
| 2 | Estimates | How much load, storage and throughput? | `docs/02-estimates.md` | Orders of magnitude are written down with their assumptions |
| 3 | API contract | Which routes, which inputs, which errors? | `openapi.yaml` | Every route has a happy case and an error case |
| 4 | Data model | Which entities, constraints and indexes? | `docs/04-data-model.md` | The ER diagram and the migrations are consistent |
| 5 | Diagrams | Who calls whom, and in what order? | `docs/05-architecture.md` | Context, containers, components and sequences exist |
| 6 | ADR | Which decisions, and why? | `docs/adr/` | Every structuring decision has an ADR |
| 7 | Implementation | Which NestJS modules and layers? | `src/` + `docs/07-implementation.md` | The controller is thin, the domain is testable |
| 8 | Tests | How do we prove that everything holds? | `test/` + `docs/08-tests.md` | Every route has a happy test and an error test |
| 9 | Observability | How do we see what happens in production? | `docs/09-observability.md` | Logs, metrics and traces are wired up |
| 10 | Scaling | What must be added when the load increases? | `docs/10-scaling.md` | Every lever has a before/after measurement |

---

## Step 1 — Functional and non-functional requirements

### Goal

State what the system does, for whom, and what it must support. A requirement without a measurable target is not a requirement: it is a wish.

### What to do

- List the actors and their use cases.
- Write down the business rules and the expected error cases.
- Separate the **functional** (what the system does) from the **non-functional** (latency, throughput, availability, security, cost).
- Give a measurable target to every non-functional requirement.
- Prioritize with a simple scale: `Must`, `Should`, `Could`, `Won't`.
- Note the assumptions and the open questions.

### Deliverable

`docs/01-requirements.md`

### Empty template to copy

```markdown
# Requirements — [Project name]

## 1. Context
- Problem:
- Users:
- In scope:
- Out of scope:
- Constraints (time, team, budget, hosting):

## 2. Actors
| Actor | What they want to do | Permissions |
|---|---|---|
| ... | ... | ... |

## 3. Functional requirements
| ID | Requirement | Actor | Business rule | Priority |
|---|---|---|---|---|
| F1 | ... | ... | ... | Must |
| F2 | ... | ... | ... | Should |

## 4. Expected error cases
| ID | Situation | Expected response |
|---|---|---|
| E1 | Invalid data | 400 + field detail |
| E2 | Missing resource | 404 |
| E3 | State conflict | 409 |
| E4 | Unauthorized action | 403 |

## 5. Non-functional requirements
| ID | Requirement | Target | How we measure | Priority |
|---|---|---|---|---|
| N1 | Latency | p95 < 200 ms | load test | Must |
| N2 | Throughput | 50 req/s at peak | load test | Must |
| N3 | Availability | 99.5 % | metrics | Should |
| N4 | Security | auth + validation | review + tests | Must |
| N5 | Cost | ... | bill | Could |

## 6. Assumptions
- ...

## 7. Open questions
- ...
```

### Passing criterion

Every non-functional requirement has a **target** and a **measurement**. We can say how we will verify that it is met.

---

## Step 2 — Estimates: load, storage, throughput

### Goal

Move from sentences to orders of magnitude. We are not looking for precision at the start: we want to know whether the system fits in a small database or whether we already need to think about several machines.

### Useful formulas

- **Requests per second (average)** = requests per day ÷ 86,400.
- **Peak** = average × peak factor (often 2 to 10).
- **Storage per year** = number of rows per year × average row size × index factor (often 1.5 to 2).
- **Bandwidth** = requests per second × average response size.
- **Database connections** = concurrent requests × processing time ÷ total time.

### Quick example

100,000 requests per day:

- average: 100,000 ÷ 86,400 ≈ **1.2 req/s**;
- peak × 10: ≈ **12 req/s**;
- response of 5 KB: 12 × 5 KB ≈ **60 KB/s**, which is very little.

This is a small system. It does not need microservices. It needs a correct database, indexes and tests.

### Deliverable

`docs/02-estimates.md`

### Empty template to copy

```markdown
# Estimates — [Project name]

## 1. Assumptions
| Data | Value | Source / assumption |
|---|---|---|
| Active users per day | ... | assumption |
| Requests per day | ... | ... |
| Peak factor | ... | ... |
| Average request size | ... | ... |
| Average response size | ... | ... |
| Data created per day | ... | ... |

## 2. Throughput
- Average req/s: ... ÷ 86,400 = ...
- Peak req/s: ... × ... = ...
- Bandwidth: ... × ... = ...

## 3. Storage
| Data | Size per row | Rows per year | Total per year |
|---|---|---|---|
| ... | ... | ... | ... |

## 4. Compute
- Estimated CPU:
- Estimated memory:
- Estimated database connections:

## 5. Conclusion
- The system must support: ... req/s, ... GB/year, ... ms at p95.
- Safety margin:
- What can wait:
```

### Passing criterion

The numbers are **orders of magnitude**, not promises. Every assumption has a source or a justification.

---

## Step 3 — API contract (OpenAPI)

### Goal

Define the routes, the inputs, the outputs and the errors **before** coding. The contract is the promise made to the API clients.

### What to do

- Write the API in **OpenAPI 3.1**.
- Use plural resource names: `/tasks`, `/orders`.
- Define a stable error format: **RFC 9457** (`application/problem+json`).
- Provide for pagination, filtering and sorting.
- Provide for **idempotency** (`Idempotency-Key`) on sensitive `POST` requests: payment, order creation, webhook.
- Define authentication and authorization.
- Give a request and response example for each important route.
- Validate the file with an OpenAPI linter.

### Deliverable

`openapi.yaml`

### Empty template to copy

```yaml
openapi: 3.1.0
info:
  title: "[API name]"
  version: "0.1.0"
  description: "[API goal]"

servers:
  - url: "http://localhost:3000"
    description: "Development"

paths:
  "/[resources]":
    get:
      summary: "List the [resources]"
      parameters:
        - name: "page"
          in: "query"
          schema:
            type: "integer"
            minimum: 1
            default: 1
        - name: "limit"
          in: "query"
          schema:
            type: "integer"
            minimum: 1
            maximum: 100
            default: 20
        - name: "sort"
          in: "query"
          schema:
            type: "string"
            example: "-created_at"
      responses:
        "200":
          description: "Paginated list"
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ResourcePage"
        "400":
          $ref: "#/components/responses/Problem"
        "401":
          $ref: "#/components/responses/Problem"

    post:
      summary: "Create a [resource]"
      parameters:
        - name: "Idempotency-Key"
          in: "header"
          required: false
          schema:
            type: "string"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/ResourceInput"
      responses:
        "201":
          description: "Created"
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Resource"
        "400":
          $ref: "#/components/responses/Problem"
        "409":
          $ref: "#/components/responses/Problem"

  "/[resources]/{id}":
    get:
      summary: "Read a [resource]"
      parameters:
        - name: "id"
          in: "path"
          required: true
          schema:
            type: "string"
            format: "uuid"
      responses:
        "200":
          description: "Found"
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Resource"
        "404":
          $ref: "#/components/responses/Problem"

components:
  securitySchemes:
    bearerAuth:
      type: "http"
      scheme: "bearer"
      bearerFormat: "JWT"

  schemas:
    Resource:
      type: "object"
      required: ["id", "created_at"]
      properties:
        id:
          type: "string"
          format: "uuid"
        created_at:
          type: "string"
          format: "date-time"

    ResourceInput:
      type: "object"
      required: ["name"]
      properties:
        name:
          type: "string"
          minLength: 1
          maxLength: 200

    ResourcePage:
      type: "object"
      required: ["items", "page", "limit", "total"]
      properties:
        items:
          type: "array"
          items:
            $ref: "#/components/schemas/Resource"
        page:
          type: "integer"
        limit:
          type: "integer"
        total:
          type: "integer"

    Problem:
      type: "object"
      required: ["type", "title", "status"]
      properties:
        type:
          type: "string"
          format: "uri-reference"
        title:
          type: "string"
        status:
          type: "integer"
        detail:
          type: "string"
        instance:
          type: "string"
          format: "uri-reference"

  responses:
    Problem:
      description: "Error in RFC 9457 format"
      content:
        application/problem+json:
          schema:
            $ref: "#/components/schemas/Problem"
```

### Passing criterion

Every route has at least **one happy case** and **one error case**. The names are stable. An error never returns a different format depending on the route.

---

## Step 4 — Data model and ER diagram

### Goal

Translate the business into tables without losing the rules. The data model is an implementation detail, but a detail that costs a lot when it is wrong.

### What to do

- Start from the entities, the aggregates and the invariants.
- Define the primary keys, the foreign keys and the uniqueness constraints.
- Add indexes on the columns used to filter, sort and join.
- Version the migrations.
- Think about deletion (hard or soft delete) and history.
- Do not hide important business rules only in the code: a `UNIQUE`, `CHECK` or `FOREIGN KEY` constraint also protects the data.

### Deliverable

`docs/04-data-model.md` + `migrations/`

### Empty template to copy

````markdown
# Data model — [Name]

## 1. Entities
| Entity | Role | Aggregate | Invariants |
|---|---|---|---|
| ... | ... | ... | ... |

## 2. ER diagram
```mermaid
erDiagram
    USER ||--o{ PROJECT : "owns"
    PROJECT ||--o{ TASK : "contains"

    USER {
        uuid id PK
        string email UK
        timestamptz created_at
    }

    PROJECT {
        uuid id PK
        uuid user_id FK
        string name
        timestamptz created_at
    }

    TASK {
        uuid id PK
        uuid project_id FK
        string title
        string status
        timestamptz created_at
    }
```

## 3. Constraints
| Table | Constraint | Reason |
|---|---|---|
| ... | ... | ... |

## 4. Indexes
| Table | Columns | Type | Target query |
|---|---|---|---|
| ... | ... | ... | ... |

## 5. Migrations
| Number | Description | Reversible? |
|---|---|---|
| 0001 | ... | yes |

## 6. Deletion and history
- Hard or soft delete:
- Data to keep:
- Retention period:
````

Replace the example entities (`USER`, `PROJECT`, `TASK`) with your own. Check that every relation in the diagram matches a real foreign key.

### Passing criterion

Every important business rule is protected by a constraint **or** by a test. Every frequent query has an index that serves it.

---

## Step 5 — C4 diagrams and sequence diagrams

### Goal

Show the architecture at three levels, then the important flows over time. A good diagram answers a precise question. A diagram that shows everything shows nothing.

### The C4 levels

- **Context**: the system seen from the outside. Who uses it? Which external systems does it call?
- **Containers**: the big deployable building blocks. API, database, cache, message queue, worker.
- **Components**: the inside of a container. Controller, service, domain, repository.
- **Sequence**: the order of the calls for a critical flow, with the errors and the retries.

### What to do

- A context diagram.
- A container diagram.
- A component diagram for the most important container.
- Two or three sequences: creation, paginated read, payment or webhook.
- Name the technologies and the protocols.
- Show at least one error path.
- Keep the diagrams up to date: a wrong diagram is worse than a missing diagram.

### Deliverable

`docs/05-architecture.md`

### Empty template to copy

````markdown
# Architecture — [Name]

## 1. Context
```mermaid
C4Context
    title Context — [System name]
    Person(user, "[Actor]", "[What they do]")
    System(system, "[System name]", "[What it does]")
    System_Ext(external, "[External system]", "[What it provides]")
    Rel(user, system, "Uses", "HTTPS/JSON")
    Rel(system, external, "Calls", "[Protocol]")
```

## 2. Containers
```mermaid
C4Container
    title Containers — [System name]
    Person(user, "[Actor]", "[Role]")
    Container(api, "API", "NestJS", "Exposes the HTTP routes")
    ContainerDb(db, "Database", "PostgreSQL", "Stores the data")
    Container(cache, "Cache", "Redis", "Speeds up reads")
    Rel(user, api, "Calls", "HTTPS/JSON")
    Rel(api, db, "Reads and writes", "SQL")
    Rel(api, cache, "Reads and writes", "Redis")
```

## 3. Components
```mermaid
C4Component
    title Components — [Container]
    Container_Boundary(api, "NestJS API") {
        Component(controller, "Controller", "NestJS", "Validates and routes")
        Component(service, "Application service", "NestJS", "Orchestrates the use case")
        Component(domain, "Domain", "TypeScript", "Business rules")
        Component(repo, "Repository", "TypeORM", "Persistence")
    }
    Rel(controller, service, "Calls")
    Rel(service, domain, "Uses")
    Rel(service, repo, "Uses")
```

## 4. Sequence — happy case
```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant API as NestJS API
    participant DB as PostgreSQL
    Client->>API: POST /[resources]
    API->>API: Validate and authorize
    API->>DB: INSERT ...
    DB-->>API: OK
    API-->>Client: 201 Created
```

## 5. Sequence — error case
```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant API as NestJS API
    participant DB as PostgreSQL
    Client->>API: POST /[resources]
    API->>DB: INSERT ...
    DB-->>API: Constraint error
    API-->>Client: 409 Conflict + problem+json
```

## 6. Notes
- Visible decisions:
- Points to watch:
````

Remove the containers you do not need (cache, broker) and add the ones that really exist. A diagram must stay true, even if it is less pretty.

### Passing criterion

We can answer "who calls whom, with which technology, and what happens on error?" without reading the code.

---

## Step 6 — Architecture decisions (ADR)

### Goal

Keep a record of the choices and their reasons. An ADR (Architecture Decision Record) is a short sheet: a decision, its context, the alternatives and the consequences.

### What to do

- Write one ADR per structuring decision: monolith or services, database choice, cache, message queue, authentication, API style.
- Stay short: one page is enough.
- Indicate the status: `proposed`, `accepted`, `superseded`, `abandoned`.
- List the alternatives **and** why they were not chosen.
- Write the positive and negative consequences.
- Do not delete an old ADR: replace it with a new one that references it.

### Deliverable

`docs/adr/0001-[short-title].md` + `docs/adr/README.md` (index)

### Empty template to copy

```markdown
# ADR-0001 — [Short title]

- **Status**: proposed | accepted | superseded | abandoned
- **Date**: YYYY-MM-DD
- **Deciders**: ...
- **Superseded by**: ADR-XXXX (if applicable)

## Context
[The problem, the constraints, the facts. No opinion here.]

## Decision
[What we chose, in one or two sentences.]

## Alternatives considered
1. [Alternative] — why it was not retained.
2. [Alternative] — why it was not retained.

## Consequences
- **Positive**:
- **Negative**:
- **Actions**:

## References
- ...
```

### Example decision

"We stay with a **modular monolith** for the first load tier: the team is small, the modules do not need to be deployed separately, and splitting into services would add network calls and distributed transactions with no measured benefit."

### Passing criterion

A newcomer understands why the system is the way it is, and what we **refused** to do.

---

## Step 7 — NestJS implementation: modules and layers

### Goal

Build in increments, with clear boundaries. The code must be able to grow without being rewritten for every new feature.

### What to do

- One **NestJS module per business context**: `tasks`, `projects`, `billing`, `identity`.
- A thin controller: it validates, routes, translates errors. No business rule.
- An application service: it orchestrates the use case and the transaction.
- A domain: entities, value objects, invariants. It depends on neither NestJS nor the ORM.
- A repository behind an interface: the infrastructure can change without touching the domain.
- DTOs validated at the input.
- A configuration validated at startup.
- Versioned migrations.
- An exception filter that produces `application/problem+json`.
- Health checks.
- A module does not read another module's tables.

### Deliverable

`src/` + `docs/07-implementation.md`

### Empty template to copy

````markdown
# Implementation — [Name]

## 1. File tree
```text
src/
  main.ts
  app.module.ts
  common/
    errors/
    auth/
    config/
  modules/
    [context]/
      [context].module.ts
      [context].controller.ts
      [context].service.ts
      dto/
      domain/
      infrastructure/
test/
  [context].e2e-spec.ts
migrations/
openapi.yaml
```

## 2. Modules
| Module | Responsibility | Depends on | Does not depend on |
|---|---|---|---|
| ... | ... | ... | ... |

## 3. Layers
| Layer | Role | Example |
|---|---|---|
| Controller | HTTP, validation, status | `[Context]Controller` |
| Application service | Use case, transaction | `[Context]Service` |
| Domain | Rules, invariants | entities, value objects |
| Infrastructure | Database, cache, messages | repository, client |

## 4. Internal contract
- Input:
- Output:
- Errors:

## 5. Configuration
| Variable | Role | Required | Default value |
|---|---|---|---|
| `DATABASE_URL` | PostgreSQL connection | yes | — |
| `PORT` | HTTP port | no | `3000` |

## 6. Build order
1. Module + minimal route.
2. Validation + error format.
3. Persistence + migration.
4. E2E tests.
5. Authentication.
6. Observability.
````

### Passing criterion

The controller contains no business rule. The domain is testable without NestJS and without a database. Every route has an e2e test.

---

## Step 8 — Unit and e2e tests for the APIs

### Goal

Prove that the contract and the rules hold. A test that only tests mocks does not prove that the database, the constraints and the routes work together.

### What to do

- **Unit tests** on the domain: invariants, calculations, state transitions.
- **Integration tests** on the repositories with a real database (Testcontainers or a dedicated test database).
- **E2E tests** on the routes: validation, HTTP codes, `problem+json` body, auth.
- **Contract tests**: check that the implementation respects `openapi.yaml`.
- **Load tests** with k6 or autocannon.
- **Security tests**: access without a token, expired token, insufficient role, injection.

### Deliverable

`test/` + `docs/08-tests.md`

### Empty template to copy

```markdown
# Tests — [Name]

## 1. Strategy
| Level | What we test | Tool | Command |
|---|---|---|---|
| Unit | domain rules | Jest or Vitest | `npm test` |
| Integration | repository + database | Testcontainers | `npm run test:integration` |
| E2E API | routes, validation, errors | supertest | `npm run test:e2e` |
| Contract | OpenAPI compliance | OpenAPI linter | `npm run lint:api` |
| Load | throughput and latency | k6 | `k6 run k6/[scenario].js` |

## 2. Test cases
| ID | Given | When | Then | Level |
|---|---|---|---|---|
| T1 | ... | ... | ... | unit |
| T2 | ... | ... | ... | e2e |

## 3. E2E API tests
| Route | Case | Expected code | Expected body |
|---|---|---|---|
| `POST /[resources]` | valid body | 201 | created resource |
| `POST /[resources]` | missing field | 400 | problem+json |
| `POST /[resources]` | duplicate | 409 | problem+json |
| `GET /[resources]/{id}` | unknown id | 404 | problem+json |
| `GET /[resources]` | without token | 401 | problem+json |

## 4. Load tests
| Scenario | Duration | Target RPS | Max p95 | Max error rate |
|---|---|---|---|---|
| read | 5 min | ... | ... | < 1 % |
| write | 5 min | ... | ... | < 1 % |

## 5. Exit criteria
- ...
```

### Passing criterion

Every route has at least **one happy test** and **one error test**. The tests pass locally and in CI. The e2e tests use a real database.

---

## Step 9 — Observability: logs, metrics, traces

### Goal

See what happens in production without guessing. An observable system answers quickly: "which route failed, for which client, at what time, with which request identifier?"

### The three pillars

- **Logs**: readable events, in JSON, with a request identifier. Never a password, a token or unnecessary personal data.
- **Metrics**: aggregated numbers over time. The four useful signals: latency, traffic, errors, saturation.
- **Traces**: the path of a request across the services, with spans and a `trace_id`.

### What to do

- A middleware that adds a `request_id`.
- Structured logs with route, status, duration.
- HTTP and database metrics.
- OpenTelemetry for the traces.
- Simple alerts: error rate, latency, growing queue.
- A minimal dashboard.

### Deliverable

`docs/09-observability.md`

### Empty template to copy

```markdown
# Observability — [Name]

## 1. Logs
| Field | Example | Role |
|---|---|---|
| `timestamp` | ... | date and time |
| `level` | info | severity |
| `request_id` | ... | correlation |
| `route` | ... | called route |
| `status` | 200 | HTTP code |
| `duration_ms` | 42 | duration |

- Format: JSON.
- Forbidden: password, token, card number, unnecessary personal data.
- Levels used:

## 2. Metrics
| Metric | Type | Labels | Alert threshold |
|---|---|---|---|
| `http_requests_total` | counter | route, status | — |
| `http_request_duration_seconds` | histogram | route | p95 > ... |
| `db_pool_connections` | gauge | — | > ... |
| `queue_messages_ready` | gauge | queue | > ... |

## 3. Traces
- Tool: OpenTelemetry.
- Every request has a `trace_id`.
- Database, cache and broker calls are spans.
- Errors are marked in the span.

## 4. Alerts
| Alert | Condition | Action |
|---|---|---|
| High errors | 5xx > 2 % for 5 min | logs + traces |
| High latency | p95 > ... for 10 min | ... |
| Growing queue | messages > ... | ... |

## 5. Dashboard
- ...
```

### Passing criterion

For each incident, we can answer: which route, which client, which error, at what time, with which `trace_id`.

---

## Step 10 — Scaling

### Goal

Evolve the system **after** having measured. Every lever must solve an identified problem, not answer a fashion.

### The order of the levers

1. **Measure**: load test, profiling, slow logs.
2. **Fix the queries and the indexes**: N+1, missing index, query too broad.
3. **Add a cache**: Redis for repeated reads, with a clear invalidation strategy.
4. **Go asynchronous**: message queue for slow tasks (email, PDF, webhook).
5. **Add replicas**: stateless API, shared sessions and cache.
6. **Partition or split**: only if the data or the load no longer holds.
7. **Extract a service**: only if the team, the load or the deployment cycle justify it.

### What to do

- Measure before and after each change.
- Note the bottleneck, the proof, the lever and the gain.
- Provide a rollback plan.
- Update the ADRs when a decision changes.
- Do not add a cache without an invalidation strategy.
- Do not add a queue without an idempotent consumer.

### Deliverable

`docs/10-scaling.md`

### Empty template to copy

```markdown
# Scaling — [Name]

## 1. Starting measurements
| Scenario | RPS | p50 | p95 | p99 | Errors | CPU | Memory | DB connections |
|---|---|---|---|---|---|---|---|---|
| read | ... | ... | ... | ... | ... | ... | ... | ... |
| write | ... | ... | ... | ... | ... | ... | ... | ... |

## 2. Bottlenecks
| Bottleneck | Proof | Impact | Priority |
|---|---|---|---|
| ... | ... | ... | ... |

## 3. Applied levers
| Lever | Change | Measured gain | Cost / risk |
|---|---|---|---|
| Index | ... | ... | ... |
| Cache | ... | ... | ... |
| Queue | ... | ... | ... |
| Replicas | ... | ... | ... |

## 4. Decision
- We keep:
- We refuse:
- We monitor:

## 5. Rollback plan
- ...
```

### Passing criterion

Every optimization has a **before/after measurement**. We do not add a component without knowing which problem it solves.

---

## Final checklist

- [ ] Functional and non-functional requirements with measurable targets.
- [ ] Load, storage and throughput estimates with their assumptions.
- [ ] Valid OpenAPI 3.1 contract.
- [ ] RFC 9457 error format.
- [ ] ER diagram, constraints, indexes and migrations.
- [ ] C4 diagrams: context, containers, components.
- [ ] Sequence diagrams for the critical flows, with the errors.
- [ ] One ADR per structuring decision.
- [ ] NestJS modules and layers respected.
- [ ] Unit tests on the domain.
- [ ] E2E tests on all the routes.
- [ ] Logs, metrics and traces wired up.
- [ ] Load test and scaling decision.

---

## The classic mistakes

- Coding before writing the API contract.
- Putting the business logic in the controller.
- Adding a cache without measurement and without invalidation.
- Splitting into microservices too early.
- Forgetting idempotency on payments and webhooks.
- Using unstructured logs.
- Testing the routes with a mocked database.
- Not versioning the migrations.
- Letting the diagrams lie.
- Optimizing without measuring before and after.

---

## Suggested progression

| Project | Goal | Steps |
|---|---|---|
| **1. Task API** | CRUD, validation, errors, tests, OpenAPI | 1 to 9; a lighter step 10 |
| **2. Reservation** | Modules, auth, concurrency, outbox, cache | 1 to 10 |
| **3. Platform** | Broker, sagas, distributed traces, splitting | 1 to 10, with more rigor on 5, 6, 9 and 10 |

For each project, copy the templates into `docs/`, fill them in, then code. Do not keep the brackets `[...]`: replace them with your own names.
