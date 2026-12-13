# 04 — UML and C4: drawing the system before coding it

<!-- parcours-nav:start -->
> **You are here: step 9 of 47 in the path.** Block: Design, sheet 04.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Duration**: 4 h · **Prerequisites**: 02 and 03 · **Deliverable**: a filled
> diagram dossier, copied from `modeles/04-uml-c4.md`.
>
> **Status**: this module is a proposal, to be validated by the decision-maker.

---

## 1. Objective

At the end of this module, you know how to:

- [ ] choose **the right diagram** for the question you are asking;
- [ ] draw **use cases** with actors and a clear scope;
- [ ] draw a **class diagram** with justified multiplicities;
- [ ] draw a **sequence** for a happy path **and** an error case;
- [ ] draw an **activity** for a chain of decisions;
- [ ] draw a **state diagram** for an object that changes status;
- [ ] draw a **deployment** with nodes, containers and protocols;
- [ ] explain the architecture with the **four levels of the C4 model**;
- [ ] recognize a wrong or useless diagram and correct it.

**Why this module exists.** 03 modeled the **data**. 04 models **behavior** and
**architecture**: who does what, in which order, with which objects, on which
machines. A well-made diagram replaces a long meeting. A badly made diagram
spreads an error throughout the whole project.

**What we do not do yet.** We do not write code. We do not yet choose the final
database (06) nor full security (07). We draw to understand and to discuss, not
to impress.

---

## 2. Vocabulary

| Word | Simple definition |
|---|---|
| **UML** | *Unified Modeling Language*: a standardized diagram language for describing software. It defines symbols and their meaning. |
| **Diagram** | A drawing that answers **one** precise question. If it answers everything, it answers nothing. |
| **Actor** | A person or an external system that interacts with the system under study. |
| **Use case** | A useful action seen from outside: "request a loan", "moderate a member". |
| **System scope** | The boundary between what we build and what already exists outside. |
| **Class** | A type of domain object, with attributes and operations. |
| **Object** | A concrete instance of a class. |
| **Association** | A lasting link between two classes. |
| **Multiplicity** | How many objects can take part in the link: `1`, `0..1`, `0..*`, `1..*`. |
| **Inheritance** | A child class takes over and specializes a parent class. |
| **Composition / aggregation** | Two forms of "a whole contains a part", with a more or less linked lifetime. |
| **Sequence** | The order of messages exchanged between objects or components over time. |
| **Message** | A call, a response, or an event sent from one participant to another. |
| **Activity** | A chain of actions with decisions and sometimes parallel branches. |
| **State** | A stable situation of an object: `en_cours`, `termine`, `annule`. |
| **Transition** | The move from one state to another, triggered by an event. |
| **Deployment** | The distribution of software onto machines or nodes, with the network protocols. |
| **Node** | A physical or virtual machine, an execution container. |
| **Artifact** | A file deployed on a node: a binary, a container, a script. |
| **C4** | A model of architecture diagrams in four levels: context, containers, components, code. |
| **External system** | A service we do not write but that we call. |
| **View** | A point of view on the system, suited to an audience. |
| **Stereotype** | A UML label that clarifies the role of an element, for example `«Value Object»`. |

---

## 3. Which question, which diagram?

We do not draw "a UML". We choose a diagram because we have a question. Here is
the map.

```mermaid
flowchart TD
    Q1{"Who uses the system<br/>and for what?"} --> UC["Use cases"]
    Q2{"Which business objects<br/>and which links between them?"} --> CL["Classes"]
    Q3{"In which order do<br/>the calls happen?"} --> SQ["Sequence"]
    Q4{"Which decisions and which<br/>steps in a process?"} --> AC["Activity"]
    Q5{"Which statuses and which<br/>allowed transitions?"} --> ST["States"]
    Q6{"On which machines, with<br/>which protocols?"} --> DP["Deployment"]
    Q7{"What is the overall<br/>architecture, at which level?"} --> C4["C4: context,<br/>containers, components"]
```

| Diagram | Question it answers | Audience |
|---|---|---|
| Use cases | who wants to do what? | business, project manager |
| Classes | which objects, which attributes, which links? | developers |
| Sequence | who calls whom, in which order, with which errors? | developers, architects |
| Activity | which steps and which decisions? | business and developers |
| States | which statuses and which transitions? | business and developers |
| Deployment | which machines, which containers, which protocols? | ops, architects |
| C4 context | who uses the system, which external systems? | everyone |
| C4 containers | which deployable building blocks? | architects, ops |
| C4 components | how is a container split up? | developers |

**Rule.** One diagram = one question = one audience. If you cannot say in one
sentence which question it answers, do not draw it.

---

## 4. Use cases

### Purpose

Show **who** uses the system and **which useful actions** they can request. We
stay outside: no classes, no database, no code.

### The elements

- **Actor**: a person (lender, borrower, moderator) or a system.
- **Use case**: a useful action, in the infinitive.
- **Scope**: a frame that contains the system's use cases.
- **Relations**: `«include»` (mandatory), `«extend»` (optional).

### Example for the golden thread

```mermaid
flowchart LR
    P["Lender"]
    E["Borrower"]
    M["Moderator"]

    subgraph SYS["Equipment lending application"]
        UC1(["Request a loan"])
        UC2(["Accept or refuse a request"])
        UC3(["Declare a return"])
        UC4(["Browse the catalog"])
        UC5(["Moderate a member"])
    end

    P --- UC2
    P --- UC3
    P --- UC4
    P --- UC5
    E --- UC1
    E --- UC4
    M --- UC5
```

**Note on rendering.** Mermaid draws boxes and links, not the little stick figures
of the UML notation. The content is the same: actors outside, use cases inside the
scope. For the official notation, you can use PlantUML (see the tools section).

### Do and avoid

- A **human** actor and a **system** actor are not drawn the same way.
- A use case starts with a **verb**: "Request a loan".
- Do not put "log in" everywhere: it is often a prerequisite, not a goal.
- A use case does not describe **how** it is implemented.
- Each use case must point back to a requirement in the specifications.

### Verify

- [ ] Each actor has at least one use case.
- [ ] Each use case has at least one actor.
- [ ] The scope is clear: what is inside, what is outside.
- [ ] Each use case is traced to a requirement (`F1`, `F2`…).

---

## 5. The class diagram

### Purpose

Describe the business objects, their data, their operations and their links. It is
the bridge between the CDM of 03 and the code.

### The elements

- **Class**: name, attributes, operations.
- **Visibility**: `+` public, `-` private, `#` protected.
- **Association**: a link, with a name and multiplicities.
- **Inheritance**: `Child <|-- Parent`.
- **Composition**: `Whole *-- Part` (the part dies with the whole).
- **Aggregation**: `Whole o-- Part` (the part can live elsewhere).
- **Dependency**: `A ..> B` (A uses B without owning it).

### Example for the golden thread

```mermaid
classDiagram
    class Membre {
        +id: Identifiant
        +nom: Texte
        +email: Email
        +statut: StatutMembre
        +peutEmprunter() bool
    }

    class Materiel {
        +id: Identifiant
        +nom: Texte
        +etat: EtatMateriel
        +disponible() bool
    }

    class Emprunt {
        +id: Identifiant
        +debutLe: Date
        +retourPrevuLe: Date
        +retourneLe: Date
        +statut: StatutEmprunt
        +estEnCours() bool
    }

    class Periode {
        <<Value Object>>
        +debut: Date
        +fin: Date
        +contient(date: Date) bool
    }

    Membre "1" --> "0..*" Materiel : possede
    Membre "1" --> "0..*" Emprunt : emprunte
    Materiel "1" --> "0..*" Emprunt : concerne
    Emprunt *-- "1" Periode : duree
```

### Multiplicities: the pitfalls

| Notation | Meaning |
|---|---|
| `1` | exactly one |
| `0..1` | zero or one |
| `0..*` | zero or more |
| `1..*` | one or more |

A multiplicity is read **from both sides**. "A member owns zero or more items of
equipment" and "an item of equipment has exactly one owner" are not written the
same way.

### Class, value or aggregate?

- An **entity** has an identity that matters: `Membre`, `Materiel`, `Emprunt`.
- A **value object** has no identity of its own: `Periode`, `Email`, `Adresse`.
  Two identical periods are interchangeable.
- An **aggregate** is a group of objects modified together, with a root. 05
  goes deeper into this notion; here, remember that an `Emprunt` and its `Periode`
  form a coherent whole.

### Verify

- [ ] Each class has a clear role in one sentence.
- [ ] Each association has a name and two multiplicities.
- [ ] Each multiplicity is justified by a business rule.
- [ ] Value objects are marked `«Value Object»`.
- [ ] No class is added "to look pretty".

---

## 6. The sequence diagram

### Purpose

Show the **order** of messages for a precise scenario: who calls whom, when, and
what happens in case of error.

### The elements

- **Participant**: an actor, a service, a database, an external system.
- **Lifeline**: the lifetime of the participant.
- **Synchronous message**: `->>` (we wait for the response).
- **Response**: `-->>`.
- **`alt` block**: several possible cases.
- **`opt` block**: an optional case.
- **Note**: a useful clarification.

### Happy path — request a loan

```mermaid
sequenceDiagram
    autonumber
    actor E as Borrower
    participant API as NestJS API
    participant S as Loan Service
    participant D as PostgreSQL Database

    E->>API: POST /emprunts
    API->>API: Validate the request (DTO)
    API->>S: demanderEmprunt(materielId, periode)
    S->>D: SELECT materiel + active loans
    D-->>S: equipment available
    S->>D: INSERT emprunt (statut = en_cours)
    D-->>S: OK
    S-->>API: loan created
    API-->>E: 201 Created
```

### Error case — equipment already lent

```mermaid
sequenceDiagram
    autonumber
    actor E as Borrower
    participant API as NestJS API
    participant S as Loan Service
    participant D as PostgreSQL Database

    E->>API: POST /emprunts
    API->>S: demanderEmprunt(...)
    S->>D: SELECT ... FOR UPDATE
    D-->>S: loan already active
    S-->>API: Conflict (rule RG-03)
    API-->>E: 409 Conflict + problem+json
```

### What a good sequence diagram shows

- The **happy path** and at least one **error case**.
- The **boundaries**: API, service, database, external system.
- The **transactions**: where the write starts and where it ends.
- The **retries** or timeouts if the system is distributed.

### Avoid

- A diagram with fifteen participants: split the scenario.
- A diagram without a message return: we do not know what happens.
- A diagram that shows code instead of calls.
- A missing error case: that is often where the bug hides.

---

## 7. The activity diagram

### Purpose

Describe a **chain of actions** with decisions, branches and parallel processing.
It is the diagram of "how it happens", not of "what state the object is in".

### Example — process a loan request

```mermaid
flowchart TD
    A(["Loan request"]) --> B{"Equipment available?"}
    B -- no --> R1["Refuse: 409"]
    B -- yes --> C{"Borrower authorized?"}
    C -- no --> R2["Refuse: 403"]
    C -- yes --> D["Create the loan (en_cours)"]
    D --> E["Notify the lender"]
    E --> F(["Loan in progress"])
    R1 --> G(["End"])
    R2 --> G
    F --> G
```

### Activity or sequence?

| Question | Diagram |
|---|---|
| who calls whom, in which technical order? | sequence |
| which business steps, which decisions? | activity |
| which statuses and which allowed transitions? | states |

The three complement each other. An activity can be carried out by several calls,
themselves described by a sequence.

---

## 8. The state diagram

### Purpose

Describe the **statuses** of an object and the **allowed transitions** between
them. It is essential as soon as an object has a state machine: order, loan,
account, reservation.

### Example — life cycle of a loan

```mermaid
stateDiagram-v2
    [*] --> Demande
    Demande --> Acceptee: accept
    Demande --> Refusee: refuse
    Demande --> Annulee: cancel
    Acceptee --> EnCours: hand over the equipment
    Acceptee --> Annulee: cancel
    EnCours --> Terminee: return the equipment
    EnCours --> EnRetard: return date passed
    EnRetard --> Terminee: late return
    Refusee --> [*]
    Annulee --> [*]
    Terminee --> [*]
```

### What the diagram protects

- A transition **not drawn** must be **refused** by the code.
- It directly gives the tests: each arrow is a test case.
- It reveals forgotten states: `EnRetard`, `Annulee`, `Refusee`.

### Avoid

- Confusing state and action: `EnvoyerEmail` is an action, not a state.
- Forgetting the initial state `[*]` and the final state.
- Drawing a "magic" transition that nothing triggers.
- Leaving two contradictory transitions from the same state.

---

## 9. The deployment diagram

### Purpose

Show **where** the software runs and **how** it communicates. It is the diagram
that connects the application to machines, networks and protocols.

### Example for the golden thread

```mermaid
flowchart LR
    subgraph CLIENT["User workstation"]
        B["Browser or HTTP client"]
    end

    subgraph SERVEUR["Application server"]
        P["Reverse proxy (HTTPS)"]
        A["NestJS API (container)"]
    end

    subgraph DONNEES["Data zone"]
        DB[("PostgreSQL")]
        R[("Redis (cache and sessions)")]
    end

    B -->|"HTTPS/JSON"| P
    P -->|"internal HTTP"| A
    A -->|"SQL/TLS"| DB
    A -->|"Redis/TLS"| R
```

### What the diagram must say

- The **nodes**: client workstation, server, database, cache.
- The **artifacts**: API container, database, cache.
- The **protocols**: HTTPS, SQL, Redis, message broker.
- The **zones**: public, private, data.
- The **failure points**: what happens if the database goes down?

### Link with C4

The C4 deployment diagram is a variant: it shows the same containers, but placed
on infrastructure nodes. You can draw it at the "containers" level rather than the
"classes" level.

---

## 10. The C4 model for architecture

### Purpose

Show the architecture at **four zoom levels**, each suited to an audience. C4
comes from Simon Brown; its official site is <https://c4model.com/>.

```mermaid
flowchart LR
    L1["Level 1<br/>Context"] --> L2["Level 2<br/>Containers"]
    L2 --> L3["Level 3<br/>Components"]
    L3 --> L4["Level 4<br/>Code"]
```

| Level | Question | Content | Audience |
|---|---|---|---|
| 1 — Context | who uses the system, which external systems? | people, system, external systems | everyone |
| 2 — Containers | which deployable building blocks? | API, database, cache, queue, worker | architects, ops |
| 3 — Components | how is a container split up? | controllers, services, domain, repositories | developers |
| 4 — Code | how is a class written? | classes, interfaces | developers |

**Careful.** Level 4 is rarely useful: the IDE generates it on demand. Most
projects stop at level 3.

### Level 1 — context

```mermaid
C4Context
    title Context — Equipment lending application
    Person(preteur, "Lender", "Lends equipment")
    Person(emprunteur, "Borrower", "Borrows equipment")
    System(app, "Lending application", "Manages the catalog and loans")
    System_Ext(mail, "Email service", "Sends notifications")
    Rel(preteur, app, "Uses", "HTTPS")
    Rel(emprunteur, app, "Uses", "HTTPS")
    Rel(app, mail, "Sends", "HTTPS")
```

### Level 2 — containers

```mermaid
C4Container
    title Containers — Equipment lending application
    Person(utilisateur, "User", "Lender or borrower")
    Container(api, "API", "NestJS", "Exposes the HTTP routes")
    ContainerDb(db, "Database", "PostgreSQL", "Stores the data")
    Container(cache, "Cache", "Redis", "Sessions and repeated reads")
    Rel(utilisateur, api, "Calls", "HTTPS/JSON")
    Rel(api, db, "Reads and writes", "SQL")
    Rel(api, cache, "Reads and writes", "Redis")
```

### Level 3 — components

```mermaid
C4Component
    title Components — NestJS API
    Container_Boundary(api, "NestJS API") {
        Component(ctrl, "Controller", "NestJS", "Validates and routes")
        Component(svc, "Application service", "NestJS", "Orchestrates the use case")
        Component(dom, "Domain", "TypeScript", "Business rules")
        Component(repo, "Repository", "TypeORM", "Persistence")
    }
    Rel(ctrl, svc, "Calls")
    Rel(svc, dom, "Uses")
    Rel(svc, repo, "Uses")
```

### What C4 is not

- It is not an official UML notation: it is a method of diagrams.
- It is not a tool: you can draw it with Mermaid, PlantUML, a whiteboard or a
  specialized tool.
- It is not an obligation to draw everything: you choose the useful levels.

### Verify a set of C4 diagrams

- [ ] The context names the people and the external systems.
- [ ] The containers carry a technology and a protocol.
- [ ] The components match real folders or modules of the code.
- [ ] Each arrow has a direction and a protocol.
- [ ] An error path is shown somewhere.
- [ ] The diagrams are dated and versioned with the code.

---

## 11. Tools: text first

We favor diagrams **written in text**, for three reasons:

1. they are versioned with Git and reviewed as a diff;
2. they do not depend on proprietary software;
3. they can be generated in the documentation.

| Tool | Strengths | Limits |
|---|---|---|
| **Mermaid** | built into GitHub and many Markdown editors; simple | some UML diagrams are experimental (use cases, C4) |
| **PlantUML** | very broad UML coverage; official notation | needs a server or an extension for rendering |
| **draw.io / diagrams.net** | free, drag and drop, export | less convenient to version as text |
| **whiteboard** | fast for thinking | must be transcribed afterwards |

**Advice.** Use Mermaid for frequent diagrams (classes, sequence, states) and
PlantUML when you need the full UML notation, for example for a formal use case.

---

## 12. The working method

We draw in an order that goes from the **need** to the **technical**.

```mermaid
flowchart TD
    A["1. Use cases<br/>who wants what?"] --> B["2. Classes<br/>which objects?"]
    B --> C["3. Sequences<br/>which calls?"]
    C --> D["4. States<br/>which statuses?"]
    D --> E["5. Activity<br/>which steps?"]
    E --> F["6. Deployment<br/>which machines?"]
    F --> G["7. C4<br/>which architecture?"]
    G -.->|"doubt or oversight"| A
```

| Step | Deliverable | Exit criterion |
|---|---|---|
| 1 | use cases | each actor and each goal is covered |
| 2 | classes | multiplicities and invariants are readable |
| 3 | sequences | one happy path and one error case per critical flow |
| 4 | states | each transition is triggered and testable |
| 5 | activity | each decision has two outputs |
| 6 | deployment | nodes, protocols and zones are named |
| 7 | C4 | context, containers and at least one component |

**Golden rule.** If a diagram taught you nothing, delete it. If it taught you
something, write what it taught you in one sentence under the diagram.

---

## 13. Complete example — the golden thread

This table connects the diagrams of the golden thread to the project's questions.

| Question | Diagram | Short answer |
|---|---|---|
| who uses the application? | use cases | lender, borrower, moderator |
| which objects? | classes | Membre, Materiel, Emprunt, Periode |
| how does a request happen? | sequence | API → service → database → 201 or 409 |
| which statuses? | states | Demande → Acceptee → EnCours → Terminee |
| which decisions? | activity | availability, authorization, creation |
| where does it run? | deployment | client, API, PostgreSQL, Redis |
| which architecture? | C4 | context, containers, components |

### Traceability

| Diagram | Linked requirement | Planned test |
|---|---|---|
| use case "Request a loan" | F-01 | e2e `POST /emprunts` |
| class `Emprunt` | RG-03, RG-04 | unit and integration |
| sequence "equipment already lent" | E-03 | e2e `409` |
| states `EnCours → Terminee` | RG-05 | transition unit test |
| deployment | N-01 | operations review |

**To remember.** A diagram without a link to a requirement or a test is
decoration. We keep it only if it helps to understand or to decide.

---

## 14. Common mistakes

| Symptom | Likely cause | Correction |
|---|---|---|
| The diagram shows everything and nothing | the questions were mixed | split by question and by audience |
| No multiplicity on the associations | the rules were forgotten | reread 03 and justify each cardinality |
| A sequence without an error case | only the happy path was drawn | add an `alt` block or a second sequence |
| The state diagram contains actions | state and processing are confused | move the action into the activity |
| The activity has only one output per decision | incomplete decision | add the "no" case |
| The deployment names no protocol | diagram too abstract | add HTTPS, SQL, Redis, etc. |
| C4 mixes context and components | the level changed along the way | one diagram = one level |
| The diagram contradicts the code | nobody updates it | version it and reread it on each change |
| The symbols mean nothing | invented notation | use UML or a clear legend |

---

## 15. Exercise

### Statement

Take up the reading club from exercise 01/02 (members lend books). Produce:

1. a use case diagram with the actors and the scope;
2. a class diagram for `Membre`, `Livre` and `Pret`;
3. a sequence for the happy path "borrow a book";
4. a sequence for the error case "book already lent";
5. a state diagram for `Pret`;
6. a simple deployment diagram;
7. a C4 context diagram and a C4 container diagram.

### Constraints

- [ ] No city or country name.
- [ ] Each multiplicity is justified.
- [ ] Each critical flow has an error case.
- [ ] Each state transition can be triggered.
- [ ] Each diagram points back to a requirement or a rule.
- [ ] The architecture choices are marked "proposed, to be validated by the decision-maker".

### Hint

Start with the use cases. The class diagram follows: a `Pret` links a `Membre` and
a `Livre`, and carries a period. The rule "a book cannot have two active loans" is
visible in the error sequence and in the `EnCours` state.

### Correction — excerpt

````markdown
## Use cases

```mermaid
flowchart LR
    M["Membre"]
    subgraph SYS["Reading club"]
        U1(["Borrow a book"])
        U2(["Return a book"])
        U3(["Browse the catalog"])
    end
    M --- U1
    M --- U2
    M --- U3
```

## Classes

```mermaid
classDiagram
    class Membre {
        +id: Identifiant
        +nom: Texte
        +email: Email
    }
    class Livre {
        +id: Identifiant
        +titre: Texte
        +etat: EtatLivre
    }
    class Pret {
        +id: Identifiant
        +debutLe: Date
        +retourPrevuLe: Date
        +statut: StatutPret
    }
    Membre "1" --> "0..*" Pret : emprunte
    Livre "1" --> "0..*" Pret : concerne
```

## States of Pret

```mermaid
stateDiagram-v2
    [*] --> EnCours
    EnCours --> Termine: return
    EnCours --> EnRetard: date passed
    EnRetard --> Termine: return late
    Termine --> [*]
```

## Error sequence

```mermaid
sequenceDiagram
    actor M as Membre
    participant API as API
    participant B as Database
    M->>API: POST /prets
    API->>B: check active loans
    B-->>API: loan already active
    API-->>M: 409 Conflict
```
````

### What the exercise teaches

A single need is described with several views. The use cases say **who** and
**what**, the classes say **with which objects**, the sequence says **in which
order**, the states say **what is allowed**. If one view contradicts another, the
model is not ready.

---

## 16. Exit checklist

- [ ] Each diagram answers a question written in one sentence.
- [ ] The actors and the scope are explicit.
- [ ] Each use case is traced to a requirement.
- [ ] Each class association has a name and two multiplicities.
- [ ] Value objects are identified.
- [ ] Each critical flow has a happy sequence and an error sequence.
- [ ] Each activity decision has all its outputs.
- [ ] Each state transition is triggered by a named event.
- [ ] The deployment names the nodes, the artifacts and the protocols.
- [ ] The C4 levels are not mixed.
- [ ] The diagrams are versioned with the project.
- [ ] The architecture choices are marked "proposed, to be validated by the decision-maker".
- [ ] No city or country name appears.
- [ ] The sources are cited and listed in `SOURCES.md`.

---

## 17. Sources

- **Object Management Group** — *Unified Modeling Language (UML), version
  2.5.1*, December 2017. <https://www.omg.org/spec/UML/2.5.1/>. Official
  specification: diagram types, actors, classes, sequences, states, activities,
  deployment.
- **Martin Fowler** — *UML Distilled: A Brief Guide to the Standard Object
  Modeling Language*, 3rd edition, Addison-Wesley, 2003,
  ISBN 978-0-321-19368-1. Author's page:
  <https://martinfowler.com/books/uml.html>. A short and practical view of UML
  diagrams.
- **Simon Brown** — *The C4 model for visualising software architecture*.
  <https://c4model.com/>. Official site of the C4 model: context, containers,
  components, code, deployment and dynamic diagrams.
- **Simon Brown** — "The C4 Model for Software Architecture", InfoQ,
  25 June 2018. <https://www.infoq.com/articles/C4-architecture-model/>.
  Presentation of the four levels and the notation.
- **Mermaid** — *Diagram syntax*. <https://mermaid.js.org/syntax/classDiagram.html>
  and neighboring pages (sequence, states, flow, C4, ER). Official documentation
  of the diagrams rendered in this dossier.
- **PlantUML** — *PlantUML Language Reference Guide*. <https://plantuml.com/>.
  Reference for the full UML notation, notably use cases and deployment.
- **Microsoft Learn** — *Use Domain Analysis to Model Microservices*.
  <https://learn.microsoft.com/en-us/azure/architecture/microservices/model/domain-analysis>.
  Example of splitting by domain, useful for connecting C4 to business
  boundaries.

All the explanations in this module are original. The sources are used to verify
the notations and definitions, not to copy passages.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [03 — Merise: CDM, LDM, PDM, business rules, data dictionary](03-merise.md) · **Next step:** [05 — Business modeling: DDD, event storming, contexts](05-ddd-event-storming.md)
<!-- parcours-nav-footer:end -->
