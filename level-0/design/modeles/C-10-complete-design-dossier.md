# Complete design dossier — [Project name]

> **Status**: draft · **Author**: [name] · **Date**: [YYYY-MM-DD]
> **Project**: [short name] · **Version**: [0.1] · **Builds on**: [C-1 to C-9]
>
> This document is a proposal, for you to validate.
>
> This template gathers all the deliverables of the "design before coding" phase.
> It is filled in in order. If a section does not apply, write why
> instead of deleting it.

---

## 0. How to use

- Fill in in order: project, preliminary study, requirements, data, diagrams, DDD,
  database, security, architecture, organization, observability, scaling.
- Delete the brackets `[...]`: they must not remain in a finished dossier.
- Keep the identifiers stable: `F-xx`, `RG-xx`, `NF-xx`, `T-xx`, `C-xx`,
  `US-xx`, `AC-xx`, `E-xx`, `R-xx`, `H-xx`, `Q-xx`, `ADR-xxxx`.
- Always distinguish three statuses: **measured**, **assumption**, **to be decided**.
- Do not invent any figure. Write `[to be measured]` or `[to be defined]`.
- No city or country names in the examples.
- Never present a decision as made: write "proposed, for you to validate".
- No secret: no password, no token, no key.

---

## 1. Project sheet

| Element | Content |
|---|---|
| Name | [name] |
| Load step | [0 / 1 / 2 / 3] |
| Goal | [expected result in one sentence] |
| Planned duration | [range] |
| In-scope | [what the system does] |
| Out of scope | [what the system does not do] |
| Success criteria | [observable] |
| Steps to deepen | [1 to 10] |
| Known risks | [short list] |

---

## 2. Preliminary study

### 2.1 Framing

| Element | Content |
|---|---|
| Sponsor | [who owns the project] |
| Problem | [without naming the technology] |
| Expected result | [ ] |
| Success criterion | [ ] |
| Constraints | [time, budget, law, hosting] |

### 2.2 Actors and use cases

| Actor | Use case | Permissions | Prohibitions |
|---|---|---|---|
| [actor] | [ ] | [ ] | [ ] |
| [actor] | [ ] | [ ] | [ ] |
| [actor] | [ ] | [ ] | [ ] |

### 2.3 Existing situation

- Current situation: [ ]
- Main pain point: [ ]
- Anonymized evidence or example: [ ]

### 2.4 Alternatives

| Option | Strength | Weakness | Verdict |
|---|---|---|---|
| Do nothing | [ ] | [ ] | [ ] |
| [option] | [ ] | [ ] | [ ] |
| Build | [ ] | [ ] | [ ] |

### 2.5 Feasibility

| Family | Answer | Evidence or assumption |
|---|---|---|
| Technical | [ ] | [ ] |
| Economic | [ ] | [ ] |
| Legal | [ ] | [ ] |
| Operational | [ ] | [ ] |
| Schedule | [ ] | [ ] |

### 2.6 Risks

| ID | Risk | Cause | Effect | Probability | Impact | Treatment |
|---|---|---|---|---|---|---|
| R-01 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| R-02 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| R-03 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

### 2.7 Recommendation

[POC, conditional GO, or abandon. Write the conditions and what would make the
decision change. **Proposed, for you to validate.**]

---

## 3. Specifications

### 3.1 Context and scope

| Element | Content |
|---|---|
| Problem | [ ] |
| Objective | [ ] |
| Users | [ ] |
| In-scope | [ ] |
| Out of scope | [ ] |
| Major constraints | [ ] |

### 3.2 Actors and permissions

| Actor | Use case | Permissions | Prohibitions |
|---|---|---|---|
| [ ] | [ ] | [ ] | [ ] |
| [ ] | [ ] | [ ] | [ ] |
| [ ] | [ ] | [ ] | [ ] |

### 3.3 Functional requirements

| ID | Requirement | Actor | Rule | Priority | Criterion |
|---|---|---|---|---|---|
| F-01 | [ ] | [ ] | [ ] | [ ] | [AC-xx] |
| F-02 | [ ] | [ ] | [ ] | [ ] | [AC-xx] |
| F-03 | [ ] | [ ] | [ ] | [ ] | [AC-xx] |

### 3.4 Business rules

| ID | Rule | Justification | Planned protection | Planned test |
|---|---|---|---|---|
| RG-01 | [ ] | [ ] | [constraint / code / trigger] | [ ] |
| RG-02 | [ ] | [ ] | [ ] | [ ] |
| RG-03 | [ ] | [ ] | [ ] | [ ] |

### 3.5 Non-functional requirements

| ID | Requirement | Target | Measurement | Priority |
|---|---|---|---|---|
| NF-01 | [ ] | [to be defined / to be measured] | [ ] | [ ] |
| NF-02 | [ ] | [ ] | [ ] | [ ] |
| NF-03 | [ ] | [ ] | [ ] | [ ] |

### 3.6 Technical requirements and constraints

| ID | Element | Verification criterion |
|---|---|---|
| T-01 | [ ] | [ ] |
| T-02 | [ ] | [ ] |
| C-01 | [constraint] | [consequence] |
| C-02 | [constraint] | [consequence] |

### 3.7 User stories

| ID | Story | Actor | Priority |
|---|---|---|---|
| US-01 | As a [actor], I want [action], so that [value]. | [ ] | [ ] |
| US-02 | [ ] | [ ] | [ ] |
| US-03 | [ ] | [ ] | [ ] |

### 3.8 Acceptance criteria

```gherkin
Feature: [feature]
  Scenario: [happy path]
    Given [context]
    When [action]
    Then [observable result]

  Scenario: [error case]
    Given [context]
    When [invalid action]
    Then [expected denial]
```

| ID | Story | Scenario | Expected result | Level |
|---|---|---|---|---|
| AC-01 | [ ] | [ ] | [ ] | [ ] |
| AC-02 | [ ] | [ ] | [ ] | [ ] |

### 3.9 MoSCoW prioritization

| Level | Items |
|---|---|
| Must | [ ] |
| Should | [ ] |
| Could | [ ] |
| Won't this time | [ ] |

### 3.10 Assumptions and open questions

| ID | Assumption | Impact if wrong |
|---|---|---|
| H-01 | [ ] | [ ] |
| H-02 | [ ] | [ ] |

| ID | Question | To whom | Due date |
|---|---|---|---|
| Q-01 | [ ] | [ ] | [ ] |
| Q-02 | [ ] | [ ] | [ ] |

---

## 4. Merise

### 4.1 Data dictionary

| Data | Meaning | Type | Length | Mandatory | Constraint | Example |
|---|---|---|---|---|---|---|
| `[table.field]` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| `[table.field]` | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

### 4.2 Conceptual data model (MCD)

```mermaid
erDiagram
    ENTITY_A ||--o{ ENTITY_B : "relation"
    ENTITY_B ||--o{ ENTITY_C : "relation"

    ENTITY_A {
        bigint id PK
        text name
    }
    ENTITY_B {
        bigint id PK
        bigint entity_a_id FK
        text value
    }
```

### 4.3 Logical data model (MLD)

```mermaid
erDiagram
    ENTITY_A ||--o{ ENTITY_B : "owns"

    ENTITY_A {
        bigint id PK
        text name UK
    }
    ENTITY_B {
        bigint id PK
        bigint entity_a_id FK
        text value
    }
```

### 4.4 Normalization

- 1NF: [ ]
- 2NF: [ ]
- 3NF: [ ]

### 4.5 Physical data model (MPD, PostgreSQL)

```sql
CREATE TABLE [name] (
    id      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    [field] TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### 4.6 What the database protects

| Rule | Protection |
|---|---|
| [RG-xx] | [constraint] |
| [RG-xx] | [application control + test] |

### 4.7 Indexes

| Table | Columns | Type | Target query |
|---|---|---|---|
| [ ] | [ ] | [ ] | [ ] |

---

## 5. UML and C4

### 5.1 Use cases

```mermaid
flowchart LR
    A["Actor"] --> UC1["Use case 1"]
    A --> UC2["Use case 2"]
```

### 5.2 Class diagram

```mermaid
classDiagram
    class EntityA {
      +id
      +name
    }
    class EntityB {
      +id
      +value
    }
    EntityA "1" --> "0..*" EntityB : owns
```

### 5.3 Sequence — happy path

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant API as API
    participant DB as Database
    C->>API: [request]
    API->>DB: [operation]
    DB-->>API: [result]
    API-->>C: [response]
```

### 5.4 Sequence — error case

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant API as API
    participant DB as Database
    C->>API: [request]
    API->>DB: [operation]
    DB-->>API: [error]
    API-->>C: [code + problem+json]
```

### 5.5 States

```mermaid
stateDiagram-v2
    [*] --> State1
    State1 --> State2: [transition]
    State2 --> [*]
```

### 5.6 Activity

```mermaid
flowchart TD
    A["Start"] --> B{"Decision"}
    B -->|yes| C["Action"]
    B -->|no| D["Error"]
```

### 5.7 C4 — context

```mermaid
C4Context
    title Context — [project]
    Person(actor, "[Actor]", "[role]")
    System(app, "[System]", "[goal]")
    System_Ext(ext, "[External]", "[service]")
    Rel(actor, app, "Uses", "HTTPS")
    Rel(app, ext, "Calls", "[protocol]")
```

### 5.8 C4 — containers

```mermaid
C4Container
    title Containers — [project]
    Person(actor, "[Actor]", "[role]")
    Container(api, "API", "[tech]", "[role]")
    ContainerDb(db, "Database", "[tech]", "[role]")
    Rel(actor, api, "Calls", "HTTPS")
    Rel(api, db, "Reads and writes", "SQL")
```

### 5.9 C4 — components

```mermaid
C4Component
    title Components — [container]
    Container_Boundary(api, "[container]") {
        Component(ctrl, "Controller", "[tech]", "[role]")
        Component(svc, "Service", "[tech]", "[role]")
        Component(repo, "Repository", "[tech]", "[role]")
    }
    Rel(ctrl, svc, "Calls")
    Rel(svc, repo, "Uses")
```

### 5.10 Deployment

```mermaid
flowchart LR
    U["Clients"] -->|"HTTPS"| P["Reverse proxy"]
    P --> API["API"]
    API --> DB[("Database")]
```

---

## 6. DDD and event storming

### 6.1 Ubiquitous language

| Term | Definition | Context |
|---|---|---|
| [ ] | [ ] | [ ] |
| [ ] | [ ] | [ ] |

### 6.2 Subdomains

| Subdomain | Type (core / supporting / generic) | Why |
|---|---|---|
| [ ] | [ ] | [ ] |
| [ ] | [ ] | [ ] |

### 6.3 Aggregates and invariants

| Aggregate | Invariants | Protection |
|---|---|---|
| [ ] | [ ] | [ ] |
| [ ] | [ ] | [ ] |

### 6.4 Commands and events

| Command | Actor | Aggregate | Event |
|---|---|---|---|
| [ ] | [ ] | [ ] | [ ] |
| [ ] | [ ] | [ ] | [ ] |

### 6.5 Context map

```mermaid
flowchart LR
    A["Context A"] -->|"relationship"| B["Context B"]
    B -->|"event"| C["Context C"]
```

---

## 7. Database choice

### 7.1 Access profiles

| Data | Read | Write | Transaction | Volume | Retention |
|---|---|---|---|---|---|
| [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

### 7.2 Proposed decision

| Data | Family | Justification | Status |
|---|---|---|---|
| [ ] | [ ] | [ ] | proposed, for you to validate |
| [ ] | [ ] | [ ] | proposed, for you to validate |

### 7.3 What we refuse

| Rejected option | Reason | When to re-evaluate it |
|---|---|---|
| [ ] | [ ] | [ ] |
| [ ] | [ ] | [ ] |

### 7.4 Operations

| Topic | Question | Answer |
|---|---|---|
| Backup | [ ] | [ ] |
| Restore | [ ] | [ ] |
| Monitoring | [ ] | [ ] |
| Migration | [ ] | [ ] |
| Encryption | [ ] | [ ] |

---

## 8. Security by design

### 8.1 Assets

- [ ] [asset]
- [ ] [asset]

### 8.2 Trust boundaries

1. [ ] → [ ]
2. [ ] → [ ]
3. [ ] → [ ]

### 8.3 STRIDE threats

| Element | Spoofing | Tampering | Repudiation | Information disclosure | Denial of service | Elevation of privilege |
|---|---|---|---|---|---|---|
| [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

### 8.4 Proposed responses

- [ ] authentication: [ ]
- [ ] session: [ ]
- [ ] authorization: [ ]
- [ ] input validation: [ ]
- [ ] files: [ ]
- [ ] audit log: [ ]
- [ ] errors: [ ]
- [ ] secrets: [ ]

### 8.5 OWASP mapping

| Risk | Response in the project |
|---|---|
| A01 | [ ] |
| A02 | [ ] |
| A03 | [ ] |
| A05 | [ ] |
| A07 | [ ] |

### 8.6 Personal data

| Data | Purpose | Basis | Retention | Access |
|---|---|---|---|---|
| [ ] | [ ] | [ ] | [to be decided] | [ ] |
| [ ] | [ ] | [ ] | [to be decided] | [ ] |

---

## 9. Architecture and hosting

### 9.1 Quality characteristics

| Characteristic | Why | Target |
|---|---|---|
| [ ] | [ ] | [to be measured / to be defined] |
| [ ] | [ ] | [ ] |

### 9.2 Proposed style

[Modular monolith, services, other. Justify. **Proposed, for you to validate.**]

```mermaid
flowchart LR
    U["Clients"] -->|"HTTPS"| RP["Reverse proxy"]
    RP --> API["API"]
    API --> DB[("Database")]
    API --> OBJ[("Object storage")]
```

### 9.3 What we refuse

| Rejected option | Reason | When to re-evaluate it |
|---|---|---|
| [ ] | [ ] | [ ] |
| [ ] | [ ] | [ ] |

### 9.4 Costs

| Item | Unit | Unit price | Quantity | Monthly total |
|---|---|---|---|---|
| [ ] | [ ] | [to be filled in] | [ ] | [to be calculated] |
| [ ] | [ ] | [ ] | [ ] | [ ] |

### 9.5 ADR

```markdown
# ADR-0001 — [Title]

- **Status**: proposed, for you to validate
- **Date**: [YYYY-MM-DD]

## Context
[ ]

## Decision
[ ]

## Alternatives considered
1. [ ] — [why rejected]
2. [ ] — [why rejected]

## Consequences
- **Positive**: [ ]
- **Negative**: [ ]
- **Actions**: [ ]
```

---

## 10. Organization and tests

### 10.1 Epics and stories

| ID | Epic | Value |
|---|---|---|
| E-01 | [ ] | [ ] |
| E-02 | [ ] | [ ] |

| ID | Story | Estimate (range) | Vertical slice? |
|---|---|---|---|
| S-01 | [ ] | [ ] | [yes/no] |
| S-02 | [ ] | [ ] | [ ] |

### 10.2 Test strategy

| Level | What we test | Tool | Command |
|---|---|---|---|
| Unit | [ ] | [ ] | `npm test` |
| Integration | [ ] | [ ] | [ ] |
| Contract | [ ] | [ ] | `npm run lint:api` |
| E2E | [ ] | [ ] | `npm run test:e2e` |
| Security | [ ] | [ ] | [ ] |
| Load | [ ] | k6 | `k6 run ...` |

### 10.3 Negative cases

| ID | Case | Expected |
|---|---|---|
| N-01 | [ ] | [401 / 403 / 400 / 404 / 409] |
| N-02 | [ ] | [ ] |

### 10.4 Definition of Done

- [ ] Code reviewed, style followed, no secret.
- [ ] Unit, integration and e2e tests green.
- [ ] Error case covered.
- [ ] OpenAPI contract up to date.
- [ ] Migration versioned and reversible.
- [ ] Authorization tested negatively.
- [ ] Logs without sensitive data.
- [ ] Story demonstrated.

---

## 11. API contract (OpenAPI 3.1)

```yaml
openapi: 3.1.0
info:
  title: "[API name]"
  version: "0.1.0"
paths:
  /[resources]:
    get:
      summary: "[List]"
      responses:
        "200":
          description: "List"
        "400":
          $ref: "#/components/responses/Problem"
    post:
      summary: "[Create]"
      responses:
        "201":
          description: "Created"
        "400":
          $ref: "#/components/responses/Problem"
        "409":
          $ref: "#/components/responses/Problem"
components:
  schemas:
    Problem:
      type: object
      required: ["type", "title", "status"]
      properties:
        type: { type: "string", format: "uri-reference" }
        title: { type: "string" }
        status: { type: "integer" }
        detail: { type: "string" }
        instance: { type: "string", format: "uri-reference" }
  responses:
    Problem:
      description: "RFC 9457 error"
      content:
        application/problem+json:
          schema:
            $ref: "#/components/schemas/Problem"
```

---

## 12. Observability

### 12.1 Logs

| Field | Example | Role |
|---|---|---|
| timestamp | [ ] | date and time |
| level | [ ] | severity |
| request_id | [ ] | correlation |
| route | [ ] | route |
| status | [ ] | HTTP code |
| duration_ms | [ ] | duration |

### 12.2 Metrics

| Metric | Type | Labels | Alert |
|---|---|---|---|
| [ ] | [ ] | [ ] | [to be defined] |
| [ ] | [ ] | [ ] | [ ] |

### 12.3 Traces

- Tool: [OpenTelemetry]
- One `trace_id` per request: [yes/no]
- Personal data forbidden in spans: [yes]

### 12.4 Alerts

| Alert | Condition | Action |
|---|---|---|
| [ ] | [to be defined] | [ ] |
| [ ] | [ ] | [ ] |

---

## 13. Scaling

### 13.1 Baseline measurements

| Scenario | RPS | p50 | p95 | p99 | Errors | CPU | Memory | DB connections |
|---|---|---|---|---|---|---|---|---|
| [ ] | [to be measured] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

### 13.2 Bottlenecks

| Bottleneck | Evidence | Impact | Priority |
|---|---|---|---|
| [ ] | [ ] | [ ] | [ ] |

### 13.3 Levers

| Lever | Change | Measured gain | Cost / risk |
|---|---|---|---|
| [ ] | [ ] | [ ] | [ ] |

### 13.4 Decision

- We keep: [ ]
- We refuse: [ ]
- We monitor: [ ]
- Rollback plan: [ ]

---

## 14. Traceability matrix

| Need | Requirement | Rule | Story | Criterion | Test | Decision |
|---|---|---|---|---|---|---|
| [ ] | [F-xx] | [RG-xx] | [US-xx] | [AC-xx] | [test] | [ADR-xxxx] |
| [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

**Check for gaps**: need without requirement, requirement without test, test without
need, rule without protection.

---

## 15. Sources

| Source | Link | Used for |
|---|---|---|
| [ ] | [URL] | [section] |
| [ ] | [URL] | [section] |

Reminder: official or recognized sources, with a verified link. See
`SOURCES.md`.

---

## 16. Exit checklist

- [ ] The project sheet fits on one page.
- [ ] Each actor has permissions and prohibitions.
- [ ] Each requirement has an identifier, a priority and a criterion.
- [ ] Each rule has a protection or a test.
- [ ] Each unmeasured target is marked "to be defined".
- [ ] The dictionary, the MCD, the MLD and the MPD are consistent.
- [ ] Each ER relationship has a real foreign key.
- [ ] Each diagram answers a question.
- [ ] Each critical flow has an error case.
- [ ] The subdomains, aggregates and events are named.
- [ ] The database choice is justified by the access profiles.
- [ ] The threat model covers the assets and the boundaries.
- [ ] Personal data has a purpose and a duration (or "to be decided").
- [ ] Each structuring decision has an ADR.
- [ ] The backlog contains vertical slices.
- [ ] The test strategy covers the negative cases.
- [ ] The Definition of Done is short and verifiable.
- [ ] Each route has a happy path and an error case.
- [ ] Errors use `application/problem+json`.
- [ ] Logs, metrics and traces are planned.
- [ ] Scaling starts with a measurement.
- [ ] The traceability matrix contains no unjustified gap.
- [ ] No decision is presented as already made.
- [ ] No city or country name appears.
- [ ] No secret appears.
- [ ] The sources are cited and present in `SOURCES.md`.
