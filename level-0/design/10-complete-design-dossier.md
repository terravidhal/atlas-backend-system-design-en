# 10 — The complete design dossier (example "Equipment lending between neighbors")

<!-- parcours-nav:start -->
> **You are here: step 15 of 47 in the path.** Block: Design, sheet 10.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Duration**: 6 to 8 h · **Prerequisites**: 01 to 09 · **Deliverable**: a complete
> design dossier, copied from
> `modeles/10-complete-design-dossier.md`, then filled in.
>
> **Status**: this module is a proposal, to be validated by the decision-maker.
>
> **Goal of this module**: assemble everything you learned in 01 to 09 into **a
> single coherent dossier**, from the need up to the test and operations plan.
> This dossier will serve as the basis for chapter **B01** of project B
> "Equipment lending between neighbors".

---

## 1. Objective

At the end of this module, you know how to:

- [ ] arrange a project's deliverables in a single design dossier;
- [ ] connect each need to a requirement, a story, a test and a decision;
- [ ] spot an inconsistency between two documents (actor, rule, table, route);
- [ ] produce a complete dossier **readable without the code**;
- [ ] distinguish what is **measured**, what is an **assumption** and what remains
      **to decide**;
- [ ] present the structuring decisions as ADRs;
- [ ] verify the dossier with an exit checklist.

**Why this module exists.** Modules 01 to 09 each explain one facet. In reality,
these facets must hold together: an actor forgotten in the specifications becomes a
route without a test; a business rule that is not protected becomes a conflict in
production; a decision that is not written is contradicted six months later. 10
shows the **assembled result** on a complete project, so that you can copy the
method and not only the pieces.

**What we do not do yet.** We do not write the NestJS code, we do not create the
database, we do not deploy. We produce the documents that make the code possible.
Project B (B01 to B12) will take up this dossier and then implement it.

---

## 2. Vocabulary

| Word | Simple definition |
|---|---|
| **Design dossier** | The set of documents that describe the problem, the solution and the decisions before the code. |
| **Project sheet** | A page that summarizes the goal, the scope, the success criteria and the risks. |
| **Requirement** | An expected capability or quality, written in a verifiable way. |
| **Business rule** | A truth of the business that applies everywhere, independently of the screen. |
| **Traceability** | The explicit link between need, requirement, story, test and decision. |
| **ADR** | *Architecture Decision Record*: a short sheet that keeps a decision and its reasons. |
| **Assumption** | A statement not yet proven, written as such. |
| **Target** | The measurable value that a non-functional requirement must reach. |
| **Baseline** | The starting measurement, before any optimization. |
| **Definition of Done (DoD)** | The list of conditions for an increment to be truly finished. |
| **API contract** | The promise made to the clients: routes, inputs, outputs, errors. |
| **Data model** | The translation of the business into tables, constraints and indexes. |
| **Architecture** | The way the components are split, connected and deployed. |
| **Observability** | What allows a system to be understood in production: logs, metrics, traces. |
| **Scaling** | Adding the smallest building block that fixes a measured bottleneck. |

---

## 3. The complete dossier: tree and order

A design dossier is arranged in the same place for all projects. We take up the
tree of `../../curriculum/METHOD.md`, enriched with modules 01 to 09.

```text
project/
  README.md
  docs/
    00-project.md             project sheet (01)
    01-preliminary-study.md   need, current situation, alternatives, risks (01)
    02-specifications.md      requirements, rules, stories, criteria (02)
    03-merise.md              dictionary, CDM, LDM, PDM (03)
    04-uml-c4.md              use cases, classes, sequences, states, C4 (04)
    05-ddd.md                 subdomains, aggregates, events (05)
    06-database.md            choice and access profiles (06)
    07-security.md            threats, OWASP, ASVS, personal data (07)
    08-architecture.md        style, hosting, costs (08)
    09-test-organization.md   backlog, estimation, tests, DoD (09)
    10-observability.md       logs, metrics, traces, alerts
    11-scaling.md             measurements, bottlenecks, levers
    adr/
      README.md               index of decisions
      0001-....md
      0002-....md
  openapi.yaml                API contract (step 3 of METHOD.md)
  src/
  test/
  migrations/
  k6/
```

**Recommended reading order.** Project sheet → preliminary study → specifications
→ data model → diagrams → DDD → database → security → architecture → organization
and tests → observability → scaling.

This order follows the cycle of `METHOD.md`: we understand, we write the contract, we
model, we decide, then we implement.

```mermaid
flowchart TD
    P["00 Project sheet"] --> E["01 Preliminary study"]
    E --> C["02 Specifications"]
    C --> M["03 Merise"]
    M --> U["04 UML and C4"]
    U --> D["05 DDD"]
    D --> B["06 Database choice"]
    B --> S["07 Security"]
    S --> A["08 Architecture and hosting"]
    A --> O["09 Organization and tests"]
    O --> V["10 Observability"]
    V --> L["11 Scaling"]
    L -.->|"measurements, incidents"| C
```

**Rule.** One document does not contradict another. If the specifications say "only
the owner accepts", then the sequence diagram, the business rule, the database
constraint and the test must say the same thing.

---

## 4. How to assemble the documents

### 4.1 The guiding thread

Each document answers a question and feeds the next one:

| Question | Document | What it produces |
|---|---|---|
| Why does this project exist? | 00 and 01 | problem, actors, scope, risks |
| What must the system do? | 02 | requirements `F`, rules `RG`, stories `US`, criteria `AC` |
| Which data? | 03 | dictionary, CDM, LDM, PDM |
| Who talks to whom, and in which order? | 04 | use cases, sequences, states, C4 |
| Where are the business boundaries? | 05 | subdomains, aggregates, events |
| With which database? | 06 | access profiles, decision, refusals |
| How to protect? | 07 | threats, controls, personal data |
| Where and how to deploy? | 08 | style, hosting, costs |
| How to work and test? | 09 | backlog, DoD, test strategy |
| How to see what is happening? | 10 | logs, metrics, traces, alerts |
| What to do when the load increases? | 11 | measurements, bottlenecks, levers |

### 4.2 Stable identifiers

We keep the same prefixes throughout the dossier:

| Prefix | Meaning | Example |
|---|---|---|
| `F-xx` | functional requirement | `F-03` |
| `RG-xx` | business rule | `RG-03` |
| `NF-xx` | non-functional requirement | `NF-01` |
| `T-xx` | technical requirement | `T-01` |
| `C-xx` | constraint | `02` |
| `US-xx` | user story | `US-02` |
| `AC-xx` | acceptance criterion | `A02` |
| `E-xx` | error case | `E-03` |
| `R-xx` | risk | `R-01` |
| `H-xx` | assumption | `H-01` |
| `Q-xx` | open question | `Q-01` |
| `ADR-xxxx` | architecture decision | `ADR-0001` |

**Rule.** An identifier no longer changes once published. We add, we do not
renumber.

### 4.3 The three statuses of a statement

Throughout the dossier, we distinguish:

| Status | How to write it | Example |
|---|---|---|
| **Measured** | with the method and the date | "p95 = 42 ms measured on 4 December 2026 with k6" |
| **Assumption** | with the impact if it is false | "H-01: a few hundred members, to verify" |
| **To decide** | with the question and the deadline | "Q-01: retention period for loans?" |

**Forbidden.** Writing a figure without source or measurement. Writing a decision as
if you had already made it.

---

## 5. Consistency checks

Before considering the dossier finished, we run these checks.

### 5.1 Traceability chain

```mermaid
flowchart LR
    B["Need<br/>(00, 01)"] --> F["Requirement<br/>(02)"]
    F --> U["User story<br/>(02)"]
    U --> A["Criterion<br/>(02)"]
    A --> T["Test<br/>(09)"]
    F --> D["Data / rule<br/>(03)"]
    D --> S["Security control<br/>(07)"]
    S --> T
```

For each line, we must be able to fill in:

| Need | Requirement | Rule | Story | Criterion | Test | Decision |
|---|---|---|---|---|---|---|
| track loans | F-03 | RG-03 | US-02 | A02 | e2e `POST /emprunts` | ADR-0002 |
| avoid double lending | F-03 | RG-03 | US-02 | A02 | exclusion integration | ADR-0002 |
| keep control | F-04 | RG-02 | US-03 | A05 | acceptance e2e | ADR-0001 |

### 5.2 The questions to ask

- Does each actor of 01 appear in the specifications **and** in the permissions?
- Does each `F-xx` have a story and an acceptance criterion?
- Is each `RG-xx` protected by a constraint **or** by a test?
- Does each entity of the ER diagram have a table in the PDM?
- Does each route of `openapi.yaml` have a happy case **and** an error case?
- Does each structuring decision have an ADR?
- Does each non-functional requirement have a target and a measurement?
- Is no personal data collected without justification?
- Does no secret appear in a document?

### 5.3 The classic inconsistencies

| Inconsistency | Where we see it | Correction |
|---|---|---|
| An actor in the use cases but absent from the permissions | 02 vs 04 | add the actor or remove the use case |
| A business rule without constraint or test | 02 vs 03/09 | add a protection |
| An ER relation without a foreign key | 03 | fix the LDM/PDM |
| A route without a planned error | openapi vs 02 | add `400`, `401`, `403`, `404`, `409` |
| A decision without an ADR | 08 | write the ADR |
| A non-functional target without measurement | 02 | add the method or mark "to define" |
| Personal data without a legal basis | 07 | justify or delete |

---

## 6. Filled-in example from end to end — "Equipment lending between neighbors"

This section is the **complete dossier**. It serves as a model for B01. All the
decisions are **proposed, to be validated by the decision-maker**. The load figures are
**assumptions** and will be replaced by measurements.

### 6.0 Project sheet

```markdown
# Project — Equipment lending between neighbors

- **Goal**: allow neighbors to publish, reserve and track the lending of
  equipment (tools, DIY, kitchen, garden equipment).
- **Load step**: 1 (modular monolith, one database, no cache at the start).
- **Included scope**: accounts, catalog, loan request, acceptance, return, basic
  moderation.
- **Out of scope**: payment, insurance, delivery, native mobile app, real-time
  messaging.
- **Success criteria**:
  - a member can publish an item of equipment and find it again;
  - a borrower can reserve dates without double reservation;
  - a lender can accept or refuse;
  - a return closes the loan and frees the equipment;
  - a moderator can suspend an account;
  - the error cases return a stable format.
- **Steps to deepen**: 1 to 9 complete; step 10 with a simple load test and a
  baseline.
- **Known risks**: double reservation, personal data, missing moderation,
  malicious photos.
```

### 6.1 Preliminary study (01)

| Section | Summary |
|---|---|
| Problem | loans between neighbors are done through messages and get lost |
| Actors | visitor, member (lender or borrower), moderator |
| Current situation | messaging, no shared catalog, no trace of the dates |
| Alternatives | do nothing, shared spreadsheet, existing platform, build |
| Technical feasibility | simple relational database, HTTP API, photo storage |
| Economic feasibility | to estimate with the project owner |
| Legal feasibility | personal data to minimize, durations to decide |
| Operational feasibility | volunteer moderation to organize |
| Main risks | double lending, exposed data, absence of moderation |
| Recommendation | catalog + dates POC, then conditional GO |

**Discarded alternative**: the existing platform does not cover the local lending
rules and moves the data outside the group. **Do nothing** is free but keeps the
problem. **Build** is retained only if the POC proves the usage. *Proposal, to be
validated by you.*

### 6.2 Specifications (02)

#### Actors and permissions

| Actor | Use case | Permissions | Forbidden |
|---|---|---|---|
| Visitor | discover | browse the public page, create an account | publish, borrow |
| Member | lend | publish, modify, withdraw one's equipment, accept/refuse | modify another's equipment |
| Member | borrow | request, cancel, declare the return | borrow one's own equipment |
| Moderator | arbitrate | suspend an account, hide a listing, consult the log | modify loans |
| Administrator | operate | manage roles and configuration | read data without a traced reason |

#### Functional requirements

| ID | Requirement | Actor | Rule | Priority |
|---|---|---|---|---|
| F-01 | create an account | visitor | unique email, strong password | Must |
| F-02 | log in and log out | member | session, attempt limiting | Must |
| F-03 | publish an item of equipment | lender | name, state, optional photo, single owner | Must |
| F-04 | browse and filter the equipment | everyone | only visible equipment appears | Must |
| F-05 | request a loan on dates | borrower | mandatory and coherent dates | Must |
| F-06 | accept or refuse a request | lender | only the owner decides | Must |
| F-07 | declare the return | borrower | only the current borrower | Must |
| F-08 | suspend an account | moderator | mandatory reason, logged action | Should |
| F-09 | report a listing or an account | member | mandatory reason | Should |
| F-10 | consult the history of one's loans | member | one's own loans only | Should |

#### Business rules

| ID | Rule | Why | Planned protection |
|---|---|---|---|
| RG-01 | an item of equipment belongs to a single member | avoid ownership conflicts | `NOT NULL` foreign key |
| RG-02 | a member cannot borrow their own equipment | the rule makes no business sense | application control + test |
| RG-03 | two active loans (pending, accepted or in progress) cannot overlap on an item of equipment | avoid double lending | PostgreSQL exclusion constraint |
| RG-04 | the planned return date is after the start date | avoid impossible dates | `CHECK` |
| RG-05 | a finished or cancelled loan does not reopen | keep a reliable history | state machine + test |
| RG-06 | a suspended account cannot borrow or publish | apply moderation | application control + test |
| RG-07 | only the owner accepts or refuses | keep control | authorization + test |
| RG-08 | a moderation action is logged | be able to explain a decision | write into `journal_audit` |

#### Non-functional requirements

| ID | Requirement | Target | Measurement | Priority |
|---|---|---|---|---|
| NF-01 | read latency | `[to define after baseline]` | k6, p95 | Must |
| NF-02 | throughput at the peak | `[to define after baseline]` | k6, req/s | Must |
| NF-03 | availability | `[to define with the owner]` | supervision | Should |
| NF-04 | security | ASVS level 2 targeted | review + tests | Must |
| NF-05 | confidentiality | minimization, object-by-object access | review + tests | Must |
| NF-06 | backup | daily, tested restore | restore test | Must |
| NF-07 | maintainability | modules with explicit boundaries | review | Should |
| NF-08 | cost | `[to estimate]` | monthly invoice | Could |

**No numerical target is invented.** The values will be set after the first
measurement (baseline) and validated by you.

#### Technical requirements and constraints

| ID | Element | Verification criterion |
|---|---|---|
| T-01 | HTTP API described in OpenAPI 3.1 | OpenAPI linter |
| T-02 | errors in RFC 9457 format | e2e tests |
| T-03 | validation of all inputs | `400` tests |
| T-04 | versioned migrations | review and replay |
| T-05 | JSON logs without sensitive data | review |
| 01 | PostgreSQL database | constraints and migrations |
| 02 | hosting on one machine at the start | documented in ADR-0001 |
| 03 | budget to validate | invoice and quote |
| 04 | volunteer moderation | written procedure |
| 05 | no city or country name in the examples | review |

#### User stories and acceptance criteria

| ID | Story | Priority |
|---|---|---|
| US-01 | As a visitor, I want to create an account, so that I can publish or borrow. | Must |
| US-02 | As a lender, I want to publish an item of equipment, so that the neighbors find it. | Must |
| US-03 | As a borrower, I want to request an item of equipment on dates, so that I can reserve it. | Must |
| US-04 | As a lender, I want to accept or refuse, so that I keep control. | Must |
| US-05 | As a borrower, I want to declare the return, so that I close the loan. | Must |
| US-06 | As a moderator, I want to suspend an account, so that I can handle a dispute. | Should |
| US-07 | As a member, I want to report a listing, so that I can warn about abuse. | Should |
| US-08 | As a member, I want to see my loans, so that I know where I stand. | Should |

```gherkin
Feature: Loan request
  Scenario: Request on available equipment
    Given an active member who is not the owner of the equipment
    And visible and free equipment on the requested dates
    When the member requests a loan on valid dates
    Then the request is created with status "en_attente"
    And the owner can see it

  Scenario: Equipment already reserved on these dates
    Given an item of equipment that has an active loan on the same dates
    When another member requests a loan
    Then the request is refused
    And the response is a 409 in problem+json format
```

| ID | Story | Scenario | Expected result | Level |
|---|---|---|---|---|
| A01 | US-01 | email already used | 409 `problem+json` | e2e |
| A02 | US-03 | valid dates and free equipment | 201 + status `en_attente` | e2e |
| A03 | US-03 | date overlap | 409 `problem+json` | integration |
| A04 | US-03 | return before start | 400 `problem+json` | e2e |
| A05 | US-04 | owner accepts | 200 + status `accepte` | e2e |
| A06 | US-04 | non-owner accepts | 403 `problem+json` | e2e |
| A07 | US-05 | borrower declares the return | 200 + status `termine` | e2e |
| A08 | US-06 | moderator suspends | 200 + audit log | e2e |
| A09 | US-03 | suspended account | 403 `problem+json` | e2e |
| A10 | US-02 | file too large | 413 or 400 | e2e |

#### MoSCoW prioritization

| Level | Elements |
|---|---|
| Must | accounts, catalog, request, acceptance, return, no double lending |
| Should | reporting, suspension, history, notifications |
| Could | advanced search, multiple photos, export |
| Won't this time | payment, insurance, delivery, real-time messaging |

**The prioritization is a proposal, to be validated by the decision-maker.**

#### Assumptions and open questions

| ID | Assumption | Impact if false |
|---|---|---|
| H-01 | a few dozen to a few hundred members | over- or under-sizing |
| H-02 | usage spikes on the weekend | misplaced load target |
| H-03 | moderate-size photos | underestimated storage cost |
| H-04 | volunteer moderation available | unhandled abuse |

| ID | Question | To whom | Deadline |
|---|---|---|---|
| Q-01 | retention period for loans? | owner + counsel | before going live |
| Q-02 | retention period for logs? | owner + counsel | before going live |
| Q-03 | which availability level? | owner | before hosting choice |
| Q-04 | must members' identity be verified? | owner | after POC |
| Q-05 | after how long does a pending request expire? | owner | before going live |
| Q-06 | is the move to "in progress" automatic on the start date or triggered by a route? | team | before B05 |

### 6.3 Merise (03)

#### Data dictionary (excerpt)

| Data | Meaning | Type | Length | Mandatory | Constraint | Example |
|---|---|---|---|---|---|---|
| `membre.email` | login identifier | text | 254 | yes | unique, email format | `neighbor@example.test` |
| `membre.nom` | display name | text | 120 | yes | not empty | `Camille` |
| `membre.statut` | account state | text | 20 | yes | `actif` or `suspendu` | `actif` |
| `materiel.nom` | equipment name | text | 120 | yes | not empty | `Perceuse` |
| `materiel.etat` | declared state | text | 20 | yes | `neuf`, `bon`, `use` | `bon` |
| `emprunt.debut_le` | start of the loan | date | — | yes | before the planned return | `2026-01-10` |
| `emprunt.retour_prevu_le` | planned return | date | — | yes | after the start | `2026-01-17` |
| `emprunt.statut` | loan state | text | 20 | yes | closed list | `en_attente` |
| `photo.cle_objet` | file reference | text | 255 | yes | not empty | `photos/abc123` |
| `signalement.motif` | reason for the report | text | 500 | yes | not empty | `misleading listing` |

#### CDM and ER diagram

The diagram below shows the entities, their main attributes and the cardinalities.
It is deliberately a view readable for a beginner, not a strict Merise notation:
the cardinalities are read in the relations.

```mermaid
erDiagram
    MEMBRE ||--o{ MATERIEL : "owns"
    MEMBRE ||--o{ EMPRUNT : "borrows"
    MATERIEL ||--o{ EMPRUNT : "concerns"
    MATERIEL ||--o{ PHOTO : "illustrates"
    MEMBRE ||--o{ SIGNALEMENT : "writes"
    MEMBRE ||--o{ JOURNAL_AUDIT : "is actor"

    MEMBRE {
        bigint id PK
        text email UK
        text nom
        text statut
        timestamptz cree_le
    }

    MATERIEL {
        bigint id PK
        bigint proprietaire_id FK
        text nom
        text etat
        timestamptz cree_le
    }

    EMPRUNT {
        bigint id PK
        bigint materiel_id FK
        bigint emprunteur_id FK
        date debut_le
        date retour_prevu_le
        date retourne_le
        text statut
    }

    PHOTO {
        bigint id PK
        bigint materiel_id FK
        text cle_objet
        timestamptz cree_le
    }

    SIGNALEMENT {
        bigint id PK
        bigint auteur_id FK
        text cible_type
        bigint cible_id
        text motif
        text statut
        timestamptz cree_le
    }

    JOURNAL_AUDIT {
        bigint id PK
        bigint acteur_id FK
        text action
        text cible_type
        bigint cible_id
        jsonb details
        timestamptz cree_le
    }
```

**Note.** `SIGNALEMENT.cible_id` and `JOURNAL_AUDIT.cible_id` are polymorphic
references: they cannot be a single foreign key. We protect them with an
application control and a test.

#### LDM and normalization

The model is in 3NF: the equipment name and the member's email are not repeated in
`emprunt`. We keep surrogate `id` keys, with uniqueness constraints on the natural
data (`email`). *Proposal, to be validated by the decision-maker.*

#### PostgreSQL PDM (excerpt)

The simplified PDM of 03 knew only three statuses. The complete dossier adds the
"pending → accepted/refused" cycle. It is a proposed evolution, to be validated by
you. A pending request **blocks the dates**; it must therefore expire after a
duration to be decided (Q-05), otherwise it gets in the way of the other neighbors.

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE membre (
    id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom        TEXT   NOT NULL CHECK (length(trim(nom)) > 0),
    email      TEXT   NOT NULL UNIQUE,
    statut     TEXT   NOT NULL DEFAULT 'actif'
                      CHECK (statut IN ('actif', 'suspendu')),
    cree_le    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE materiel (
    id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    proprietaire_id  BIGINT NOT NULL REFERENCES membre (id),
    nom              TEXT   NOT NULL CHECK (length(trim(nom)) > 0),
    etat             TEXT   NOT NULL CHECK (etat IN ('neuf', 'bon', 'use')),
    cree_le          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE emprunt (
    id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    materiel_id       BIGINT NOT NULL REFERENCES materiel (id),
    emprunteur_id     BIGINT NOT NULL REFERENCES membre (id),
    debut_le          DATE   NOT NULL,
    retour_prevu_le   DATE   NOT NULL,
    retourne_le       DATE,
    statut            TEXT   NOT NULL DEFAULT 'en_attente'
                       CHECK (statut IN (
                         'en_attente', 'accepte', 'refuse',
                         'annule', 'en_cours', 'termine', 'litige'
                       )),
    cree_le           TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (retour_prevu_le > debut_le)
);

-- Two active loans cannot overlap on the same item of equipment.
ALTER TABLE emprunt
    ADD CONSTRAINT pas_de_chevauchement
    EXCLUDE USING gist (
        materiel_id WITH =,
        daterange(debut_le, retour_prevu_le, '[]') WITH &&
    )
    WHERE (statut IN ('en_attente', 'accepte', 'en_cours'));

CREATE INDEX idx_emprunt_emprunteur ON emprunt (emprunteur_id);
CREATE INDEX idx_emprunt_materiel   ON emprunt (materiel_id);
CREATE INDEX idx_materiel_proprio   ON materiel (proprietaire_id);
```

The complete PDM adds the `photo`, `signalement` and `journal_audit` tables. The
excerpt focuses on the tables that carry the lending rules.

**Why this exclusion constraint?** A simple `UNIQUE` on `materiel_id` would forbid
any new loan, even a past one. Exclusion says: "for the same item of equipment, two
active periods cannot overlap". A pending request counts as active: it reserves the
dates while the lender answers. It is more correct for a lending calendar than the
simple partial index of 03. It requires the `btree_gist` extension. *Proposal, to
be validated by you.* See the PostgreSQL documentation on constraints and exclusion
constraints.

#### What the database protects (and what it does not protect)

| Rule | Protection |
|---|---|
| RG-01 single owner | `proprietaire_id NOT NULL REFERENCES membre` |
| RG-03 no overlap | `EXCLUDE` constraint |
| RG-04 coherent dates | `CHECK (retour_prevu_le > debut_le)` |
| RG-02 not one's own equipment | application control + test (a `CHECK` does not read another table) |
| RG-05 no reopening | application control (state machine) |
| RG-06 suspended account | application control + test |
| RG-07 only the owner decides | application authorization + test |
| RG-08 traced action | write into `journal_audit` in the same transaction |

### 6.4 UML and C4 (04)

#### Use cases

```mermaid
flowchart LR
    V["Visitor"] --> UC1["Create an account"]
    M["Member"] --> UC2["Publish an item of equipment"]
    M --> UC3["Request a loan"]
    M --> UC4["Accept or refuse"]
    M --> UC5["Declare the return"]
    M --> UC6["Report abuse"]
    MOD["Moderator"] --> UC7["Suspend an account"]
    MOD --> UC8["Hide a listing"]
    UC3 -.->|"include"| UC9["Check availability"]
    UC4 -.->|"include"| UC10["Check the owner"]
```

#### Class diagram (domain)

```mermaid
classDiagram
    class Membre {
      +id
      +email
      +nom
      +statut
      +peutEmprunter()
    }
    class Materiel {
      +id
      +nom
      +etat
      +proprietaireId
    }
    class Emprunt {
      +id
      +debutLe
      +retourPrevuLe
      +retourneLe
      +statut
      +accepter(membreId)
      +refuser(membreId)
      +declarerRetour(membreId)
      +chevauche(autre)
    }
    Membre "1" --> "0..*" Materiel : owns
    Membre "1" --> "0..*" Emprunt : borrows
    Materiel "1" --> "0..*" Emprunt : concerns
```

#### Sequence — happy path

```mermaid
sequenceDiagram
    autonumber
    actor E as Borrower
    participant API as NestJS API
    participant S as Loan Service
    participant DB as PostgreSQL
    E->>API: POST /emprunts {materiel_id, debut, retour}
    API->>API: validate the body and the token
    API->>S: demanderEmprunt(...)
    S->>DB: SELECT equipment + active loans
    DB-->>S: equipment free
    S->>DB: INSERT emprunt (en_attente)
    DB-->>S: ok
    S-->>API: loan created
    API-->>E: 201 Created
```

#### Sequence — error case (overlap)

```mermaid
sequenceDiagram
    autonumber
    actor E as Borrower
    participant API as NestJS API
    participant S as Loan Service
    participant DB as PostgreSQL
    E->>API: POST /emprunts {dates already taken}
    API->>S: demanderEmprunt(...)
    S->>DB: INSERT emprunt
    DB-->>S: violation pas_de_chevauchement
    S-->>API: date conflict
    API-->>E: 409 Conflict + problem+json
```

#### States of a loan

```mermaid
stateDiagram-v2
    [*] --> en_attente
    en_attente --> accepte: lender accepts
    en_attente --> refuse: lender refuses
    en_attente --> annule: borrower cancels
    accepte --> en_cours: start of the loan
    accepte --> annule: cancellation before start
    en_cours --> termine: return declared
    en_cours --> litige: report
    litige --> termine: resolution
    refuse --> [*]
    annule --> [*]
    termine --> [*]
```

**Rule.** A transition not drawn is forbidden. For example, `termine` never returns
to `en_cours`.

#### Activity — process a request

```mermaid
flowchart TD
    A["Request received"] --> B{"Valid body?"}
    B -->|no| E1["400"]
    B -->|yes| C{"Active account?"}
    C -->|no| E2["403"]
    C -->|yes| D{"Owner of the equipment?"}
    D -->|yes| E3["409: you do not borrow your own property"]
    D -->|no| F{"Dates free?"}
    F -->|no| E4["409: conflict"]
    F -->|yes| G["Create en_attente"]
    G --> H["201"]
```

#### C4 — context

```mermaid
C4Context
    title Context — Equipment lending between neighbors
    Person(visiteur, "Visitor", "Browses and creates an account")
    Person(membre, "Member", "Lends and borrows")
    Person(moderateur, "Moderator", "Handles abuse")
    System(app, "Equipment lending", "Catalog, requests, loans")
    System_Ext(mail, "Email service", "Sends notifications")
    System_Ext(obj, "Object storage", "Stores the photos")
    Rel(visiteur, app, "Uses", "HTTPS")
    Rel(membre, app, "Uses", "HTTPS")
    Rel(moderateur, app, "Administers", "HTTPS")
    Rel(app, mail, "Sends", "SMTP or API")
    Rel(app, obj, "Stores and reads", "HTTPS")
```

#### C4 — containers

```mermaid
C4Container
    title Containers — Equipment lending between neighbors
    Person(membre, "Member", "Lender or borrower")
    Container(proxy, "Reverse proxy", "TLS", "TLS termination")
    Container(api, "API", "NestJS", "Exposes the HTTP routes")
    ContainerDb(db, "Database", "PostgreSQL", "Business data")
    Container(obj, "Object storage", "S3 compatible", "Photos")
    Container(mail, "Email", "External service", "Notifications")
    Rel(membre, proxy, "Calls", "HTTPS")
    Rel(proxy, api, "Forwards", "HTTP")
    Rel(api, db, "Reads and writes", "SQL")
    Rel(api, obj, "Reads and writes", "HTTPS")
    Rel(api, mail, "Sends", "SMTP or API")
```

#### C4 — API components

```mermaid
C4Component
    title Components — NestJS API
    Container_Boundary(api, "NestJS API") {
        Component(ctrl, "Controllers", "NestJS", "HTTP, validation, status")
        Component(app, "Application services", "NestJS", "Use cases, transactions")
        Component(dom, "Domain", "TypeScript", "Rules and invariants")
        Component(repo, "Repositories", "TypeORM", "Persistence")
        Component(sec, "Auth and authorization", "NestJS", "Session, roles, objects")
        Component(obs, "Observability", "OpenTelemetry", "Logs, metrics, traces")
    }
    Rel(ctrl, app, "Calls")
    Rel(app, dom, "Uses")
    Rel(app, repo, "Uses")
    Rel(ctrl, sec, "Checks")
    Rel(app, obs, "Traces")
    Rel(repo, obs, "Measures")
```

#### Deployment

```mermaid
flowchart LR
    U["Clients"] -->|"HTTPS"| P["Reverse proxy<br/>TLS"]
    P --> API["NestJS API<br/>(container)"]
    API --> DB[("PostgreSQL")]
    API --> OBJ[("Object storage<br/>photos")]
    API --> MAIL["Email service"]
    DB -->|"backup"| BKP[("Backup<br/>off machine")]
```

### 6.5 DDD and event storming (05)

#### Ubiquitous language

| Term | Definition | Context |
|---|---|---|
| Membre | Registered person, owner or borrower | Identity |
| Matériel | Object published by a member | Catalog |
| Emprunt | Reservation of an item of equipment over a period | Loan |
| Demande | Loan with status `en_attente` | Loan |
| Retour | Declaration that closes a loan | Loan |
| Signalement | A member's complaint | Moderation |
| Suspension | Temporary blocking of an account | Moderation |
| Notification | Message sent to a member | Notifications |

#### Subdomains

| Subdomain | Type | Why |
|---|---|---|
| Loan | core | the product's value: lending without double reservation |
| Catalog | core | the quality of the catalog builds trust |
| Identity | supporting | necessary but standard |
| Moderation | supporting | necessary for trust |
| Notifications | generic | problem already solved by an email service |

#### Aggregates and invariants

| Aggregate | Invariants | Protection |
|---|---|---|
| Emprunt | coherent dates; no active overlap; valid transitions | `CHECK`, `EXCLUDE`, domain |
| Materiel | one owner; valid state; non-empty name | `NOT NULL`, `CHECK` |
| Membre | unique email; valid status | `UNIQUE`, `CHECK` |
| Signalement | non-empty reason; valid status | `CHECK` |

#### Commands and events

| Command | Actor | Aggregate | Event |
|---|---|---|---|
| `CreerCompte` | Visitor | Membre | `CompteCree` |
| `PublierMateriel` | Member | Materiel | `MaterielPublie` |
| `DemanderEmprunt` | Borrower | Emprunt | `EmpruntDemande` |
| `AccepterEmprunt` | Lender | Emprunt | `EmpruntAccepte` |
| `RefuserEmprunt` | Lender | Emprunt | `EmpruntRefuse` |
| `DeclarerRetour` | Borrower | Emprunt | `MaterielRetourne` |
| `Signaler` | Member | Signalement | `AbusSignale` |
| `SuspendreMembre` | Moderator | Membre | `MembreSuspendu` |

#### Context map

```mermaid
flowchart LR
    ID["Identity"] -->|"confirmed customer"| CAT["Catalog"]
    ID -->|"confirmed customer"| EMP["Loan"]
    CAT -->|"equipment and owner"| EMP
    EMP -->|"events"| NOT["Notifications"]
    MOD["Moderation"] -->|"suspension"| ID
    MOD -->|"hiding"| CAT
    EMP -.->|"report"| MOD
```

**Rule.** A context does not read another context's tables. It calls its interface
or reacts to an event. *Proposal, to be validated by the decision-maker.*

### 6.6 Database choice (06)

| Data | Read | Write | Transaction | Volume | Retention |
|---|---|---|---|---|---|
| Membre | by id, by email | creation, update | yes (uniqueness) | low | as long as the account exists |
| Matériel | by id, by owner, search | creation, update | yes | medium | as long as published |
| Emprunt | by id, by member, by equipment, by dates | creation, transition | yes (no overlap) | medium | `[to decide]` |
| Photo | by equipment | add, delete | no | medium | as long as the listing exists |
| Signalement | by status | creation, processing | yes | low | `[to decide]` |
| Audit log | by date, by target | append-only | no | high | `[to decide]` |

**Proposed decision.**

| Data | Family | Justification | Status |
|---|---|---|---|
| Membre, Matériel, Emprunt | relational (PostgreSQL) | strong constraints, transactions, joins | proposed, to be validated by the decision-maker |
| Photos | object storage | files, no relational query | proposed, to be validated by the decision-maker |
| Sessions / cache | key-value (Redis) later | only after measurement | proposed, to be validated by the decision-maker |
| Audit | relational first | low volume at the start | proposed, to be validated by the decision-maker |
| Semantic search | none at the start | the need is not proven | proposed, to be validated by the decision-maker |

**What we refuse at the start**: document database (connected and transactional
data), graph database (no deep traversal), column database (unmeasured volume),
vector database (no proven need). These refusals are revisable after measurement.

### 6.7 Security by design (07)

#### Assets

- accounts, hashed passwords, sessions;
- name, email, possible phone of the members;
- photos and descriptions of the equipment;
- loan history;
- reports and audit log;
- secrets (session key, database access, storage access, email access).

#### Trust boundaries

1. Internet → reverse proxy.
2. Reverse proxy → API.
3. API → PostgreSQL.
4. API → object storage.
5. API → email service.
6. Member area → moderator area.

#### STRIDE threats (excerpt)

| Element | Spoofing | Tampering | Repudiation | Disclosure | Denial | Elevation |
|---|---|---|---|---|---|---|
| Login | password theft | modified form | "it wasn't me" | overly talkative message | credential stuffing | member account used as moderator |
| Loan | fake member | modified dates | contested return | reading another's loans | abusive reservation | owner change |
| Photos | anonymous upload | image replaced | — | private photo exposed | giant file | execution via a file |
| Moderation | session theft | role changed | untraced action | massive export | saturation | access to all data |

#### Proposed responses

- passwords hashed with Argon2id, reviewed parameters;
- server-side session, `HttpOnly`, `Secure`, `SameSite` cookie;
- limiting of login attempts;
- **object-by-object** authorization: a member reads only their own loans;
- validation of file size and type, storage outside the code;
- file names not controlled by the user;
- time-stamped audit log for sensitive actions;
- generic error messages on the client side, detail in the internal logs;
- security headers and TLS;
- secrets outside the repository, in environment variables or a vault.

*Proposal, to be validated by the decision-maker.*

#### OWASP mapping

| Risk (Top 10:2025) | Response in this project |
|---|---|
| A01 Broken Access Control | object-by-object authorization, 403 tests |
| A02 Security Misconfiguration | secure default configuration, production review |
| A03 Software Supply Chain Failures | locked versions, dependency audit |
| A04 Cryptographic Failures | TLS, Argon2id, no home-made crypto |
| A05 Injection | parameterized queries, validation, no concatenated SQL |
| A06 Insecure Design | this dossier: threats, rules, abuse scenarios |
| A07 Authentication Failures | Argon2id, limiting, safe session |
| A08 Integrity Failures | verified dependencies and artifacts |
| A09 Logging and Alerting Failures | audit log, metrics, alerts |
| A10 Mishandling of Exceptional Conditions | clean errors, negative tests |

#### API Security Top 10:2023 (excerpt)

| Risk | Response |
|---|---|
| API1 Broken Object Level Authorization | check ownership on each `GET/PATCH/DELETE` |
| API2 Broken Authentication | session, limiting, no token in the URL |
| API3 Broken Object Property Level Authorization | explicit output DTOs, no raw object |
| API4 Unrestricted Resource Consumption | size limits, pagination, quotas |
| API5 Broken Function Level Authorization | role checked on the moderation routes |
| API6 Sensitive Business Flows | limit creations and requests |
| API9 Improper Inventory Management | up-to-date `openapi.yaml`, no hidden route |
| API10 Unsafe Consumption of APIs | validate the responses of the email service and the storage |

#### Personal data

| Data | Purpose | Basis | Retention | Access |
|---|---|---|---|---|
| email | account and contact | performance of the service | as long as the account exists | member, moderator on a traced reason |
| display name | identify the lender | performance of the service | as long as the account exists | members |
| phone (optional) | organize the loan | consent | `[to decide]` | owner and borrower |
| loan history | proof of the loan | performance of the service | `[to decide]` | concerned members |
| audit log | security | legitimate interest | `[to decide]` | moderator, administrator |
| technical logs | operations | legitimate interest | `[to decide]` | operations |

**Rules.** Minimize, limit the duration, allow export and deletion, do not log
sensitive data. The exact durations will be decided with the project owner and
the competent counsel. *Proposal, to be validated by the decision-maker.*

### 6.8 Architecture and hosting (08)

#### Dominant quality characteristics

| Characteristic | Why | Target |
|---|---|---|
| Security | personal data and trust | ASVS level 2 |
| Rule reliability | no double lending | constraint + tests |
| Operational simplicity | small team | one deployment |
| Controlled cost | limited budget | `[to estimate]` |
| Scalability | unknown growth | measure before adding |

#### Architecture decision

```mermaid
flowchart LR
    U["Clients"] -->|"HTTPS"| RP["TLS reverse proxy"]
    RP --> API["NestJS modular monolith"]
    API --> PG[("PostgreSQL")]
    API --> S3[("Object storage")]
    API --> MAIL["Email"]
    PG --> BK[("External backup")]
```

- **Modular monolith** in NestJS, modules `identite`, `catalogue`, `emprunt`,
  `moderation`, `notifications`.
- **PostgreSQL** on the same machine at the start, or a managed database if the
  budget allows it.
- **Object storage** for the photos, not the API's disk.
- **Daily backup** off machine, tested restore.
- **TLS** via a reverse proxy.
- **Simple monitoring**: availability, errors, latency, disk space.

**What we refuse for now**: microservices, Kubernetes, multi-region, graph or vector
database, long commitment. Each refusal has a reassessment condition.

#### Costs (method, not figures)

We do not copy an introductory price. We build a table:

| Item | Unit | Unit price | Quantity | Monthly total |
|---|---|---|---|---|
| machine | month | `[to fill in]` | 1 | `[to calculate]` |
| backup | GB/month | `[to fill in]` | `[to measure]` | `[to calculate]` |
| outbound traffic | GB | `[to fill in]` | `[to measure]` | `[to calculate]` |
| domain | year | `[to fill in]` | 1 | `[to calculate]` |
| email | month | `[to fill in]` | 1 | `[to calculate]` |

**Rule.** We use the renewal price, not the first-year price. We add the human cost
of operations.

#### Proposed ADRs

```markdown
# ADR-0001 — Modular monolith on one machine, external backup

- **Status**: proposed, to be validated by the decision-maker
- **Date**: [YYYY-MM-DD]

## Context
Small team, low load, several business modules, limited budget.

## Decision
A single NestJS deployment, modules with explicit boundaries, PostgreSQL,
photos in object storage, daily backup off machine.

## Alternatives considered
1. Microservices — operating cost and distributed transactions not justified.
2. Full PaaS — simpler but more expensive at the start.
3. Kubernetes — oversized for a single service.

## Consequences
- **Positive**: simplicity, local transactions, low cost.
- **Negative**: single point, manual scaling, one deployment for everything.
- **Actions**: test the restore, monitor the load, reassess after measurement.
```

```markdown
# ADR-0002 — PostgreSQL for the business data

- **Status**: proposed, to be validated by the decision-maker
- **Date**: [YYYY-MM-DD]

## Context
Connected data (member, equipment, loan), strong constraints, need for
transactions and joins.

## Decision
PostgreSQL, with foreign keys, `CHECK` and an exclusion constraint for the
overlap of loans.

## Alternatives considered
1. Document database — no strong relational constraints.
2. Key-value database — no relational queries.
3. Graph database — no deep traversal in the need.

## Consequences
- **Positive**: integrity, transactions, mature ecosystem.
- **Negative**: migrations to manage, schema to evolve.
- **Actions**: version the migrations, test the replay.
```

```markdown
# ADR-0003 — Server-side session and safe cookie

- **Status**: proposed, to be validated by the decision-maker
- **Date**: [YYYY-MM-DD]

## Context
HTTP API, need for simple authentication, no native mobile app at the
start.

## Decision
Server-side session, random identifier, `HttpOnly`, `Secure`, `SameSite`
cookie, expiration and rotation after login.

## Alternatives considered
1. Stateless JWT — convenient but revocation and rotation trickier.
2. Basic auth — unsuitable for a user session.
3. API key — not suited to members.

## Consequences
- **Positive**: simple revocation, no token readable on the client side.
- **Negative**: session storage to plan, scaling to handle later.
- **Actions**: limit the attempts, log the failed logins.
```

```markdown
# ADR-0004 — Photos in object storage

- **Status**: proposed, to be validated by the decision-maker
- **Date**: [YYYY-MM-DD]

## Context
Optional photos, variable size, need to serve files without blocking
the API.

## Decision
S3-compatible object storage, key generated on the server side, types and sizes
validated, deletion when the listing is deleted.

## Alternatives considered
1. API disk — backup and scaling more difficult.
2. Database — cost and poor use for files.
3. Proprietary third-party service — dependency and cost to assess.

## Consequences
- **Positive**: separation of files and data, dedicated backup.
- **Negative**: one more service to configure and monitor.
- **Actions**: retention policy, type control, deletion test.
```

#### ADR index

| ADR | Decision | Status |
|---|---|---|
| ADR-0001 | modular monolith on one machine, external backup | proposed, to be validated by the decision-maker |
| ADR-0002 | PostgreSQL for the business data | proposed, to be validated by the decision-maker |
| ADR-0003 | server-side session and safe cookie | proposed, to be validated by the decision-maker |
| ADR-0004 | photos in object storage | proposed, to be validated by the decision-maker |

**Rule.** A replaced ADR is never deleted: we write a new ADR that references the
old one.

### 6.9 Organization and tests (09)

#### Epics

| Epic | Value |
|---|---|
| Accounts | let a neighbor sign up and log in |
| Catalog | publish and browse the equipment |
| Loans | request, accept, return |
| Moderation | report and handle abuse |

#### Stories (excerpt)

| ID | Story | Estimate (range) |
|---|---|---|
| S-01 | Create an account | 3 to 5 |
| S-02 | Log in | 3 to 5 |
| S-03 | Publish an item of equipment | 5 to 8 |
| S-04 | Request a loan | 5 to 8 |
| S-05 | Accept a loan | 3 to 5 |
| S-06 | Declare the return | 2 to 3 |
| S-07 | Suspend an account | 2 to 3 |

**Note.** These are relative orders of magnitude, not promised hours. The real
velocity will be measured after the first iterations.

#### Vertical slices

| Story | Route | Service | Data | Test | Visible value |
|---|---|---|---|---|---|
| S-01 | `POST /membres` | Identity | `membre` | e2e | account created |
| S-03 | `POST /materiels` | Catalog | `materiel`, `photo` | e2e | listing published |
| S-04 | `POST /emprunts` | Loan | `emprunt` | e2e + integration | dates reserved |
| S-05 | `POST /emprunts/{id}/acceptation` | Loan | `emprunt` | e2e | loan accepted |
| S-06 | `POST /emprunts/{id}/retour` | Loan | `emprunt` | e2e | loan closed |
| S-07 | `POST /moderation/membres/{id}/suspension` | Moderation | `membre`, `journal_audit` | e2e | account suspended |

#### Test strategy

| Level | What we test | Tool | Command |
|---|---|---|---|
| Unit | loan invariants, transitions | Vitest | `npm test` |
| Integration | repositories, SQL constraints | test database | `npm run test:integration` |
| Contract | OpenAPI conformance | linter | `npm run lint:api` |
| E2E API | routes, validation, auth, errors | supertest | `npm run test:e2e` |
| Security | cross access, role, inputs | tests | `npm run test:security` |
| Load | read and write | k6 | `k6 run k6/...` |

#### Mandatory negative cases

| ID | Case | Expected |
|---|---|---|
| N-01 | without a session | 401 |
| N-02 | insufficient role | 403 |
| N-03 | another member's loan | 403 or 404 |
| N-04 | invalid body | 400 |
| N-05 | duplicate email | 409 |
| N-06 | date overlap | 409 |
| N-07 | file too large | 413 or 400 |
| N-08 | suspended account | 403 |
| N-09 | internal error | 500 without detail |
| N-10 | replay of a creation with the same key | same response, no duplicate |

#### Definition of Done

```markdown
# Definition of Done — Equipment lending

A story is finished when:

## Code
- [ ] The code is reviewed.
- [ ] No secret is added to the repository.
- [ ] No unnecessary dependency is added.

## Tests
- [ ] Unit tests cover the business rule.
- [ ] Integration tests cover the database if necessary.
- [ ] E2E tests cover the happy case and an error case.
- [ ] The tests pass locally and in CI.

## Contract and data
- [ ] `openapi.yaml` is up to date.
- [ ] The migration is versioned and reversible.
- [ ] The necessary indexes exist.

## Security
- [ ] Authorization is tested, including negatively.
- [ ] Inputs are validated.
- [ ] Errors do not reveal internal detail.
- [ ] No known critical vulnerability in the dependencies.

## Operations
- [ ] The useful logs are added, without sensitive data.
- [ ] The necessary metrics or alerts exist.
- [ ] The configuration is documented.
- [ ] Backup or recovery is verified if necessary.

## Product
- [ ] The acceptance criteria are demonstrated.
- [ ] The documentation is updated if necessary.
- [ ] The story is deployable without hidden manual work.
```

### 6.10 API contract (OpenAPI 3.1 excerpt)

The excerpt below shows the structuring routes. The complete contract adds the
session routes (`POST /sessions`, `DELETE /sessions`), reading an item of
equipment (`GET /materiels/{id}`), refusal, return, reporting and moderation. Each
route must have at least one happy case and one error case.

```yaml
openapi: 3.1.0
info:
  title: "Equipment lending between neighbors"
  version: "0.1.0"
  description: "API for the catalog and equipment lending between neighbors."
servers:
  - url: "http://localhost:3000"
    description: "Development"

paths:
  /sante:
    get:
      summary: "Check that the API responds"
      responses:
        "200":
          description: "OK"
          content:
            application/json:
              schema:
                type: object
                required: ["statut"]
                properties:
                  statut:
                    type: string
                    const: "ok"

  /membres:
    post:
      summary: "Create an account"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/MembreInput"
      responses:
        "201":
          description: "Account created"
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Membre"
        "400":
          $ref: "#/components/responses/Problem"
        "409":
          $ref: "#/components/responses/Problem"

  /materiels:
    get:
      summary: "List the equipment"
      parameters:
        - name: "page"
          in: "query"
          schema: { type: "integer", minimum: 1, default: 1 }
        - name: "limit"
          in: "query"
          schema: { type: "integer", minimum: 1, maximum: 100, default: 20 }
        - name: "disponible_de"
          in: "query"
          schema: { type: "string", format: "date" }
        - name: "disponible_jusqua"
          in: "query"
          schema: { type: "string", format: "date" }
      responses:
        "200":
          description: "Paginated list"
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/MaterielPage"
        "400":
          $ref: "#/components/responses/Problem"
    post:
      summary: "Publish an item of equipment"
      security:
        - sessionAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/MaterielInput"
      responses:
        "201":
          description: "Equipment published"
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Materiel"
        "400":
          $ref: "#/components/responses/Problem"
        "401":
          $ref: "#/components/responses/Problem"

  /emprunts:
    post:
      summary: "Request a loan"
      security:
        - sessionAuth: []
      parameters:
        - name: "Idempotency-Key"
          in: "header"
          required: false
          schema: { type: "string" }
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/EmpruntInput"
      responses:
        "201":
          description: "Request created"
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Emprunt"
        "400":
          $ref: "#/components/responses/Problem"
        "401":
          $ref: "#/components/responses/Problem"
        "403":
          $ref: "#/components/responses/Problem"
        "409":
          $ref: "#/components/responses/Problem"

  /emprunts/{id}/acceptation:
    post:
      summary: "Accept a request"
      security:
        - sessionAuth: []
      parameters:
        - name: "id"
          in: "path"
          required: true
          schema: { type: "integer" }
      responses:
        "200":
          description: "Request accepted"
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Emprunt"
        "401":
          $ref: "#/components/responses/Problem"
        "403":
          $ref: "#/components/responses/Problem"
        "404":
          $ref: "#/components/responses/Problem"
        "409":
          $ref: "#/components/responses/Problem"

components:
  securitySchemes:
    sessionAuth:
      type: "apiKey"
      in: "cookie"
      name: "session"

  schemas:
    Membre:
      type: object
      required: ["id", "email", "nom", "statut", "cree_le"]
      properties:
        id: { type: "integer" }
        email: { type: "string", format: "email" }
        nom: { type: "string" }
        statut: { type: "string", enum: ["actif", "suspendu"] }
        cree_le: { type: "string", format: "date-time" }

    MembreInput:
      type: object
      required: ["email", "nom", "mot_de_passe"]
      properties:
        email: { type: "string", format: "email", maxLength: 254 }
        nom: { type: "string", minLength: 1, maxLength: 120 }
        mot_de_passe: { type: "string", minLength: 12, maxLength: 200 }

    Materiel:
      type: object
      required: ["id", "nom", "etat", "proprietaire_id", "cree_le"]
      properties:
        id: { type: "integer" }
        nom: { type: "string" }
        etat: { type: "string", enum: ["neuf", "bon", "use"] }
        proprietaire_id: { type: "integer" }
        cree_le: { type: "string", format: "date-time" }

    MaterielInput:
      type: object
      required: ["nom", "etat"]
      properties:
        nom: { type: "string", minLength: 1, maxLength: 120 }
        etat: { type: "string", enum: ["neuf", "bon", "use"] }

    MaterielPage:
      type: object
      required: ["items", "page", "limit", "total"]
      properties:
        items:
          type: array
          items: { $ref: "#/components/schemas/Materiel" }
        page: { type: "integer" }
        limit: { type: "integer" }
        total: { type: "integer" }

    Emprunt:
      type: object
      required: ["id", "materiel_id", "emprunteur_id", "debut_le", "retour_prevu_le", "statut"]
      properties:
        id: { type: "integer" }
        materiel_id: { type: "integer" }
        emprunteur_id: { type: "integer" }
        debut_le: { type: "string", format: "date" }
        retour_prevu_le: { type: "string", format: "date" }
        retourne_le: { type: ["string", "null"], format: "date" }
        statut:
          type: "string"
          enum: ["en_attente", "accepte", "refuse", "annule", "en_cours", "termine", "litige"]

    EmpruntInput:
      type: object
      required: ["materiel_id", "debut_le", "retour_prevu_le"]
      properties:
        materiel_id: { type: "integer" }
        debut_le: { type: "string", format: "date" }
        retour_prevu_le: { type: "string", format: "date" }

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
      description: "Error in RFC 9457 format"
      content:
        application/problem+json:
          schema:
            $ref: "#/components/schemas/Problem"
```

**Rule.** Each route has at least one happy case and one error case. The errors
always use `application/problem+json`. The API dates follow the `date` format (day)
or `date-time` (RFC 3339) as needed.

### 6.11 Observability (step 9 of METHOD.md)

#### Logs

| Field | Example | Role |
|---|---|---|
| `timestamp` | `2026-01-10T09:15:00Z` | date and time |
| `level` | `info` | severity |
| `request_id` | `req_...` | correlation |
| `route` | `POST /emprunts` | called route |
| `status` | `201` | HTTP code |
| `duration_ms` | `[measured]` | duration |
| `acteur_id` | `[id]` | actor, if authorized |

**Forbidden in the logs**: password, session token, photo content, unnecessary
personal data.

#### Metrics

| Metric | Type | Labels | Alert |
|---|---|---|---|
| `http_requests_total` | counter | route, status | 5xx rate `[to define]` |
| `http_request_duration_seconds` | histogram | route | p95 `[to define]` |
| `db_pool_connections` | gauge | — | `[to define]` |
| `emprunts_crees_total` | counter | status | — |
| `journal_audit_retard_secondes` | gauge | — | `[to define]` |

**No threshold is invented.** We set the thresholds after the baseline, during
step 10.

#### Traces

- OpenTelemetry for the traces.
- A `trace_id` per request, propagated to the database and storage calls.
- Errors are marked in the span.
- We never put personal data in a span attribute.

#### Minimal alerts

| Alert | Condition | Action |
|---|---|---|
| High errors | 5xx rate above the threshold | logs + traces |
| High latency | p95 above the threshold | profile + slow queries |
| Failed backup | no recent backup | check and rerun |
| Disk space | low threshold | clean or grow |
| Audit queue late | blocked write | check the transaction |

### 6.12 Scaling (step 10 of METHOD.md)

#### Starting measurements

| Scenario | RPS | p50 | p95 | p99 | Errors | CPU | Memory | DB connections |
|---|---|---|---|---|---|---|---|---|
| catalog read | `[to measure]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| loan creation | `[to measure]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |

**Rule.** We do not fill this table with supposed figures. We fill it after the
first load test, with the real machine.

#### Order of the levers

1. measure;
2. fix queries and indexes;
3. add a cache only if a repeated read justifies it;
4. make the slow tasks asynchronous (email);
5. add replicas if the API is stateless;
6. partition or split only if the data or the load require it.

#### Current decision

- **We keep**: a single deployment, PostgreSQL, object storage.
- **We refuse**: microservices, Kubernetes, multi-region, cache at the start.
- **We monitor**: loan creation latency, photo size, backup cost.
- **We reassess**: after the baseline and after each incident.

### 6.13 Final traceability matrix

| Need | Requirement | Rule | Story | Criterion | Test | Decision |
|---|---|---|---|---|---|---|
| track loans | F-05 | RG-03, RG-04 | US-03 | A02, A03, A04 | e2e + integration | ADR-0002 |
| keep control | F-06 | RG-07 | US-04 | A05, A06 | e2e | ADR-0001 |
| close a loan | F-07 | RG-05 | US-05 | A07 | e2e | ADR-0002 |
| handle abuse | F-08, F-09 | RG-08 | US-06, US-07 | A08 | e2e | ADR-0001 |
| protect accounts | F-01, F-02 | RG-06 | US-01 | A01, A09 | e2e + security | ADR-0003 |
| protect photos | F-03 | — | US-02 | A10 | e2e + security | ADR-0004 |

**Gaps to monitor**: any line without a test or without a decision must be
justified.

### 6.14 Reading the dossier without the code

A person who has never seen the project must be able to answer these questions by
reading only the dossier:

1. Who uses the system, and what are they allowed to do?
2. What happens when two members want the same equipment on the same dates?
3. Where is the data stored, and which constraints protect it?
4. What are the routes, and what error format comes back?
5. Which decisions were made, and which were refused?
6. Which personal data is kept, and why?
7. How do we know that the system works in production?
8. What do we do if the load increases?

If an answer is missing, the dossier is not complete.

### 6.15 What chapter B01 reuses

Chapter **B01** does not have to reinvent the design: it takes up this dossier and
turns it into an implementation plan. It keeps in priority:

| Dossier element | Use in B01 |
|---|---|
| Project sheet and scope | announce what project B does and does not do |
| `F-xx`, `RG-xx`, `US-xx`, `AC-xx` | split the first vertical slices |
| CDM, LDM, PDM | write the migrations and the entities |
| Sequences and states | guide the services and the tests |
| ADR-0001 to ADR-0004 | justify the choices in the code |
| `openapi.yaml` | serve as a contract for the e2e tests |
| Test strategy and DoD | define what is "done" |
| `SOURCES.md` | find the references without inventing them |

**Rule.** If B01 must depart from a decision of this dossier, it writes a new ADR
that explains why. It does not silently modify the dossier.

---

## 7. Common mistakes in a design dossier

| Symptom | Likely cause | Correction |
|---|---|---|
| The dossier is a list of documents without links | no common identifiers | use `F`, `RG`, `US`, `AC` everywhere |
| Two documents contradict each other | no consistency check | run the traceability matrix |
| Figures appear without a source | we wanted to reassure | mark "assumption" or "to measure" |
| A decision is presented as settled | the status was forgotten | write "proposed, to be validated by the decision-maker" |
| The data model ignores a rule | the rule was coded only in the head | add a constraint or a test |
| The API has no error case | only the happy path was described | add `400`, `401`, `403`, `404`, `409` |
| Security comes at the end | it was treated as an appendix | apply STRIDE and ASVS from 07 |
| Personal data accumulates | no purpose nor duration | minimization and retention table |
| The architecture is chosen by fashion | no measurement nor constraint | go back to the monolith, measure |
| The tests are abstract | no Given/When/Then | write observable criteria |
| The dossier does not hold without the code | decisions are missing | complete the ADRs and the rules |
| No city or country name | rule not respected | anonymize the examples |

---

## 8. Exercise

### Statement

Take up the golden thread, but change one actor and one rule. For example:
add a **workshop manager** who can reserve equipment for a group, or require that a
loan last at most a duration to decide. Then produce a complete dossier that stays
coherent:

1. project sheet;
2. short preliminary study;
3. specifications with at least eight requirements, six rules and six stories;
4. data model with CDM, LDM and PDM;
5. use cases, two sequences (happy and error), states of a loan;
6. subdomains, aggregates and events;
7. justified database choice;
8. threat model and personal data table;
9. architecture and two ADRs;
10. backlog, DoD and test matrix;
11. OpenAPI contract with one error case per route;
12. observability and scaling plan.

### Constraints

- [ ] No city or country name.
- [ ] No invented figure: "assumption" or "to measure".
- [ ] Each decision is "proposed, to be validated by the decision-maker".
- [ ] Each rule has a protection (constraint or test).
- [ ] Each route has a happy case and an error case.
- [ ] Each need has a story and a test.

### Hint

Start with the new rule. If you add a maximum duration, you must modify: the
specifications (`RG-xx`), the `CHECK` or the test, the acceptance criterion, the
state diagram and the traceability matrix. It is this propagation work that makes a
dossier coherent.

### Correction — excerpt

```markdown
## Added rule
- RG-09: a loan cannot exceed the maximum duration set by the
  configuration. Protection: application control + test, because the value can
  change without migration.

## Impacts
- F-05: the request checks the duration.
- US-03: criterion A11 "duration too long → 400".
- Emprunt (domain): invariant `duree <= dureeMax`.
- Test: unit on the invariant, e2e on the route.
- Documentation: open question Q-05 "what maximum duration?".
```

### What the exercise teaches

A design dossier is not a collection of files: it is a **network of decisions that
answer each other**. Changing a rule forces you to touch several documents. The
traceability matrix is what makes these impacts visible before the code.

---

## 9. Exit checklist

- [ ] The project sheet fits on one page.
- [ ] The preliminary study cites at least three alternatives, including "do nothing".
- [ ] Each actor has permissions and forbidden actions.
- [ ] Each requirement has an identifier, a priority and a criterion.
- [ ] Each business rule has a protection or a test.
- [ ] Each non-functional requirement has a target and a measurement.
- [ ] The unmeasured targets are marked "to define".
- [ ] The data dictionary, the CDM, the LDM and the PDM are coherent.
- [ ] Each relation of the ER diagram has a real foreign key.
- [ ] The UML and C4 diagrams each answer a question.
- [ ] Each critical flow has an error case.
- [ ] The subdomains, aggregates and events are named.
- [ ] The database choice is justified by the access profiles.
- [ ] The threat model covers the assets and the boundaries.
- [ ] Personal data has a purpose and a duration (or "to decide").
- [ ] The architecture and hosting are justified, with written refusals.
- [ ] Each structuring decision has an ADR.
- [ ] The backlog contains vertical slices.
- [ ] The estimates are ranges.
- [ ] The test strategy covers several levels and the negative cases.
- [ ] The Definition of Done is short and verifiable.
- [ ] The OpenAPI contract has a happy case and an error case per route.
- [ ] The errors use `application/problem+json`.
- [ ] Logs, metrics and traces are planned, without sensitive data.
- [ ] Scaling starts with a measurement.
- [ ] The traceability matrix contains no unjustified gap.
- [ ] No decision is presented as already made.
- [ ] No city or country name appears.
- [ ] The sources are cited and listed in `SOURCES.md`.

---

## 10. Sources

The full links and the verification dates are in
[`SOURCES.md`](SOURCES.md). Main sources used by this module:

- **ISO/IEC/IEEE 29148:2018** — requirements engineering.
  <https://www.iso.org/standard/72089.html>. Structure and quality of requirements.
- **ISO/IEC 25010:2023** — product quality model.
  <https://www.iso.org/standard/78176.html>. Non-functional requirements.
- **ISO 31000:2018** — risk management.
  <https://www.iso.org/standard/31000>. Risk register and treatment.
- **ISO 8601-1:2019** — representation of dates and times.
  <https://www.iso.org/standard/70907.html>. Date format.
- **RFC 3339** — *Date and Time on the Internet: Timestamps*, July 2002.
  <https://www.rfc-editor.org/rfc/rfc3339.html>. `date-time` format of the APIs.
- **RFC 9110** — *HTTP Semantics*, June 2022.
  <https://www.rfc-editor.org/rfc/rfc9110.html>. HTTP methods and codes.
- **RFC 9457** — *Problem Details for HTTP APIs*, July 2023.
  <https://www.rfc-editor.org/rfc/rfc9457.html>. Stable error format.
- **OpenAPI Specification v3.1.0** — <https://spec.openapis.org/oas/v3.1.0.html>.
  API contract.
- **PostgreSQL 19 — Constraints** —
  <https://www.postgresql.org/docs/current/ddl-constraints.html>. `CHECK`,
  `UNIQUE`, foreign keys, exclusion constraints.
- **OWASP ASVS 5.0.0** — <https://asvs.owasp.org/>. Security verifications.
- **OWASP Top 10:2025** — <https://owasp.org/Top10/>. Web risks.
- **OWASP API Security Top 10:2023** —
  <https://owasp.org/API-Security/editions/2023/en/0x11-t10>. Risks specific to
  APIs.
- **OWASP Cheat Sheet Series** — <https://cheatsheetseries.owasp.org/>.
  Password storage, sessions, secret management.
- **NIST SP 800-63B-4** — authentication and authenticator management.
  <https://csrc.nist.gov/pubs/sp/800/63/B/4/final>. Password and authentication
  policy.
- **Regulation (EU) 2016/679 (GDPR)** —
  <https://eur-lex.europa.eu/eli/reg/2016/679/oj>. Personal data.
- **CNIL — principles and retention periods** —
  <https://www.cnil.fr/fr/comprendre-le-rgpd/les-six-grands-principes-du-rgpd> and
  <https://www.cnil.fr/fr/les-durees-de-conservation-des-donnees>. Minimization and
  retention method.
- **Eric Evans** — *Domain-Driven Design*, Addison-Wesley, 2003.
  <https://openlibrary.org/isbn/9780321125217>. Ubiquitous language, aggregates,
  contexts.
- **Vlad Khononov** — *Learning Domain-Driven Design*, O'Reilly, 2021.
  <https://openlibrary.org/isbn/9781098100131>. Subdomains and boundaries.
- **Alberto Brandolini** — *Introducing EventStorming*.
  <https://www.eventstorming.com/book/>. Workshop and timeline.
- **Simon Brown** — *The C4 model for visualising software architecture*.
  <https://c4model.com/>. Context, containers, components.
- **Martin Fowler** — *Monolith First*.
  <https://martinfowler.com/bliki/MonolithFirst.html>. Why start simple.
- **Martin Fowler** — *Test Pyramid*.
  <https://martinfowler.com/bliki/TestPyramid.html>. Test levels.
- **The Twelve-Factor App** — <https://12factor.net/>. Configuration, processes,
  logs, dev/prod parity.
- **Google SRE Book** — <https://sre.google/sre-book/table-of-contents/>.
  SLI/SLO, alerting, incidents.
- **Grafana k6** — <https://grafana.com/docs/k6/latest/>. Load tests.
- **OpenTelemetry** — <https://opentelemetry.io/docs/>. Traces, metrics, logs.

All the explanations in this module are original. The sources are used to verify
the notions, not to copy passages.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [09 — Organization: agile, splitting work, estimation, test strategy, definition of "done"](09-test-organization.md) · **Next step:** [Exercises block guide](../exercices/GUIDE.md)
<!-- parcours-nav-footer:end -->
