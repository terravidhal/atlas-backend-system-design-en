# UML and C4 Dossier — [Project name]

> **Status**: draft · **Author**: [name] · **Date**: [YYYY-MM-DD]
> **Project**: [short name] · **Version**: [0.1] · **Builds on**: [C-2 and C-3]
>
> This document is a proposal, for you to validate.

---

## 0. How to use

- Fill in the sections in order: use cases, classes, sequences,
  states, activity, deployment, C4.
- One diagram = one question = one audience. Write the question under each title.
- Delete the brackets `[...]` and the help lines.
- No city or country names in the examples.
- Architecture choices are marked "proposed, for you to validate".

---

## 1. Scope and conventions

| Element | Content |
|---|---|
| Modelled domain | [what the diagrams cover] |
| Out of scope | [what is not drawn] |
| Main audience | [business / developers / ops] |
| Rendering tool | [Mermaid / PlantUML / other] |
| Version | [0.1] |
| Date | [YYYY-MM-DD] |

### Legend

| Symbol | Meaning in this document |
|---|---|
| [actor] | [person or external system] |
| [rectangle] | [class, component or container] |
| [arrow] | [association, call or dependency] |

---

## 2. Use cases

**Question:** [who uses the system and to do what?]

### 2.1 Actors

| Actor | Type | What they want to do | Permissions |
|---|---|---|---|
| [Actor] | [human / system] | [goal] | [permissions] |
| [Actor] | [ ] | [ ] | [ ] |

### 2.2 Use cases

| ID | Use case | Actor(s) | Related requirement | Priority |
|---|---|---|---|---|
| UC-01 | [verb + object] | [actor] | [F-xx] | [Must] |
| UC-02 | [ ] | [ ] | [ ] | [ ] |
| UC-03 | [ ] | [ ] | [ ] | [ ] |

### 2.3 Diagram

```mermaid
flowchart LR
    A["[Actor A]"]
    B["[Actor B]"]
    subgraph SYS["[System name]"]
        U1([" [Use case 1] "])
        U2([" [Use case 2] "])
    end
    A --- U1
    B --- U1
    A --- U2
```

### 2.4 Relationships between cases

| Source case | Relationship | Target case | Justification |
|---|---|---|---|
| [UC-xx] | [include / extend] | [UC-yy] | [reason] |

---

## 3. Class diagram

**Question:** [which business objects and which links between them?]

### 3.1 Classes

| Class | Kind | Role | Main attributes | Operations |
|---|---|---|---|---|
| [Class] | [entity / value / aggregate] | [role] | [attributes] | [operations] |
| [Class] | [ ] | [ ] | [ ] | [ ] |

### 3.2 Associations

| Association | Class 1 | Multiplicity 1 | Class 2 | Multiplicity 2 | Justification |
|---|---|---|---|---|---|
| [verb] | [Class] | [1 / 0..1 / 0..* / 1..*] | [Class] | [ ] | [rule] |
| [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

### 3.3 Diagram

```mermaid
classDiagram
    class [ClassA] {
        +id: Identifier
        +[attribute]: [Type]
        +[operation]() [Type]
    }
    class [ClassB] {
        +id: Identifier
        +[attribute]: [Type]
    }
    class [ValueObject] {
        <<Value Object>>
        +[attribute]: [Type]
    }
    [ClassA] "1" --> "0..*" [ClassB] : [verb]
    [ClassB] *-- "1" [ValueObject] : [verb]
```

### 3.4 Invariants

| Invariant | Classes involved | Business rule | Planned protection |
|---|---|---|---|
| [invariant] | [classes] | [RG-xx] | [constraint / code / test] |
| [ ] | [ ] | [ ] | [ ] |

---

## 4. Sequence diagrams

**Question:** [in what order do the calls take place?]

### 4.1 Happy path — [scenario name]

```mermaid
sequenceDiagram
    autonumber
    actor U as [Actor]
    participant API as [API]
    participant S as [Service]
    participant D as [Database]
    U->>API: [request]
    API->>S: [call]
    S->>D: [request]
    D-->>S: [result]
    S-->>API: [result]
    API-->>U: [response]
```

| Step | Owner | Write? | Transaction? |
|---|---|---|---|
| [step] | [component] | [yes / no] | [yes / no] |

### 4.2 Error case — [scenario name]

```mermaid
sequenceDiagram
    autonumber
    actor U as [Actor]
    participant API as [API]
    participant S as [Service]
    participant D as [Database]
    U->>API: [request]
    API->>S: [call]
    S->>D: [request]
    D-->>S: [error or conflict]
    S-->>API: [application error]
    API-->>U: [HTTP code + problem+json]
```

### 4.3 Other critical scenarios

| Scenario | Type | File or diagram | Planned test |
|---|---|---|---|
| [scenario] | [happy / error] | [section] | [test] |

---

## 5. State diagram

**Question:** [which statuses and which allowed transitions?]

### 5.1 States

| State | Meaning | Entry event | Exit event |
|---|---|---|---|
| [State] | [meaning] | [event] | [event] |
| [State] | [ ] | [ ] | [ ] |

### 5.2 Diagram

```mermaid
stateDiagram-v2
    [*] --> [InitialState]
    [InitialState] --> [StateA]: [event]
    [StateA] --> [StateB]: [event]
    [StateA] --> [StateC]: [event]
    [StateB] --> [*]
    [StateC] --> [*]
```

### 5.3 Forbidden transitions

| Source state | Target state | Why it is forbidden | Planned test |
|---|---|---|---|
| [State] | [State] | [reason] | [test] |

---

## 6. Activity diagram

**Question:** [which steps and which decisions in a process?]

```mermaid
flowchart TD
    A([" [Start] "]) --> B{" [Decision 1] ?"}
    B -- yes --> C[" [Action 1] "]
    B -- no --> D[" [Action 2] "]
    C --> E{" [Decision 2] ?"}
    D --> E
    E -- yes --> F[" [Action 3] "]
    E -- no --> G[" [Refusal] "]
    F --> H([" [End] "])
    G --> H
```

| Decision | True condition | False condition | Related rule |
|---|---|---|---|
| [decision] | [outcome] | [outcome] | [RG-xx] |

---

## 7. Deployment diagram

**Question:** [on which machines, with which protocols?]

### 7.1 Nodes and artifacts

| Node | Type | Artifact | Role | Network zone |
|---|---|---|---|---|
| [node] | [physical / virtual / container] | [artifact] | [role] | [public / private / data] |
| [ ] | [ ] | [ ] | [ ] | [ ] |

### 7.2 Diagram

```mermaid
flowchart LR
    subgraph CLIENT["[Client zone]"]
        B["[Client]"]
    end
    subgraph SERVER["[Server zone]"]
        P["[Proxy]"]
        A["[Application]"]
    end
    subgraph DATA["[Data zone]"]
        DB[(" [Database] ")]
    end
    B -->|"[HTTPS]"| P
    P -->|"[internal HTTP]"| A
    A -->|"[SQL/TLS]"| DB
```

### 7.3 Failure points

| Simulated failure | Expected effect | Protection |
|---|---|---|
| [failure] | [effect] | [timeout / retry / cache / queue] |

---

## 8. C4 model

### 8.1 Level 1 — context

**Question:** [who uses the system, which external systems?]

```mermaid
C4Context
    title Context — [System name]
    Person(actor, "[Actor]", "[role]")
    System(sys, "[System name]", "[role]")
    System_Ext(ext, "[External system]", "[role]")
    Rel(actor, sys, "Uses", "[protocol]")
    Rel(sys, ext, "Calls", "[protocol]")
```

### 8.2 Level 2 — containers

**Question:** [which deployable building blocks?]

```mermaid
C4Container
    title Containers — [System name]
    Person(actor, "[Actor]", "[role]")
    Container(api, "[API]", "[technology]", "[role]")
    ContainerDb(db, "[Database]", "[technology]", "[role]")
    Rel(actor, api, "Calls", "[protocol]")
    Rel(api, db, "Reads and writes", "[protocol]")
```

### 8.3 Level 3 — components

**Question:** [how is the main container split up?]

```mermaid
C4Component
    title Components — [Container]
    Container_Boundary(api, "[Container]") {
        Component(ctrl, "[Controller]", "[technology]", "[role]")
        Component(svc, "[Service]", "[technology]", "[role]")
        Component(dom, "[Domain]", "[technology]", "[role]")
        Component(repo, "[Repository]", "[technology]", "[role]")
    }
    Rel(ctrl, svc, "Calls")
    Rel(svc, dom, "Uses")
    Rel(svc, repo, "Uses")
```

### 8.4 Level 4 — code (optional)

| Question | Diagram | Why it is useful (or not) |
|---|---|---|
| [question] | [yes / no] | [reason] |

---

## 9. Traceability

| Diagram | Requirement or rule | Planned test | Status |
|---|---|---|---|
| [diagram] | [F-xx / RG-xx] | [test] | [to do / done] |
| [diagram] | [ ] | [ ] | [ ] |

### What each diagram taught me

| Diagram | Sentence to remember |
|---|---|
| [diagram] | [one sentence] |

---

## 10. Decisions and open questions

| ID | Decision or question | Alternatives | Status |
|---|---|---|---|
| D-01 | [decision] | [alternatives] | proposed, for you to validate |
| Q-01 | [question] | [ ] | open |

---

## 11. Sources

| Source | Link | Used for |
|---|---|---|
| [title] | [URL] | [section] |
| [title] | [URL] | [section] |

Reminder: sources must be official or recognized, with a verified link. See `SOURCES.md`.

---

## 12. Exit checklist

- [ ] Each diagram answers a question written in one sentence.
- [ ] Each actor has at least one use case.
- [ ] Each class association has a name and two multiplicities.
- [ ] Value objects are marked.
- [ ] Each critical flow has a happy path and an error case.
- [ ] Each activity decision has all its outcomes.
- [ ] Each state transition is triggered by a named event.
- [ ] The deployment names the nodes, artifacts and protocols.
- [ ] C4 levels are not mixed.
- [ ] Each diagram is traced to a requirement or a test.
- [ ] The diagrams are versioned with the project.
- [ ] Architecture choices are marked "proposed, for you to validate".
- [ ] No city or country name appears.
