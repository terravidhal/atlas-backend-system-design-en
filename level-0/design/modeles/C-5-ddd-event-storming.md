# Business modelling dossier — [Project name]

> **Status**: draft · **Author**: [name] · **Date**: [YYYY-MM-DD]
> **Project**: [short name] · **Version**: [0.1] · **Builds on**: [C-2, C-3, C-4]
>
> This document is a proposal, for you to validate.

---

## 0. How to use

- Fill in in order: glossary, subdomains, event storming, contexts,
  context map, tactical model, mapping to the code.
- One word = one notion = one meaning per context.
- Delete the brackets `[...]` and the help lines.
- No city or country names in the examples.
- Boundary choices are marked "proposed, for you to validate".

---

## 1. Scope and participants

| Element | Content |
|---|---|
| Domain studied | [what the model covers] |
| Out of scope | [what is not covered] |
| Business experts consulted | [roles, no real names if confidential] |
| Workshop date | [YYYY-MM-DD] |
| Duration | [duration] |
| Version | [0.1] |

---

## 2. Ubiquitous language

| Term | Definition | Context | Discarded synonyms | Not to be confused with |
|---|---|---|---|---|
| [term] | [simple definition] | [context] | [rejected words] | [neighbouring notion] |
| [term] | [ ] | [ ] | [ ] | [ ] |
| [term] | [ ] | [ ] | [ ] | [ ] |

### Vocabulary decisions

| ID | Chosen word | Discarded word | Reason | Status |
|---|---|---|---|---|
| V-01 | [term] | [other] | [reason] | proposed, for you to validate |

---

## 3. Subdomains

| Subdomain | Type | Responsibility | Why this classification |
|---|---|---|---|
| [name] | [core / supporting / generic] | [responsibility] | [reason] |
| [name] | [ ] | [ ] | [ ] |
| [name] | [ ] | [ ] | [ ] |

### Investment priority

| Subdomain | Modelling effort | Justification |
|---|---|---|
| [core] | [high] | [business value] |
| [supporting] | [medium] | [necessary but standard] |
| [generic] | [low] | [existing solution] |

---

## 4. Event storming

### 4.1 Timeline

| # | Command | Actor | Aggregate | Event | Policy | Read model | Hotspot |
|---|---|---|---|---|---|---|---|
| 1 | [Command] | [actor] | [aggregate] | [PastEvent] | [when… then…] | [view] | [question] |
| 2 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| 3 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

### 4.2 Timeline diagram

```mermaid
flowchart LR
    C1["[Command1]"] --> E1["[Event1]"]
    E1 --> P1{"[Policy or decision]"}
    P1 -- yes --> C2["[Command2]"]
    C2 --> E2["[Event2]"]
    E2 --> E3["[Event3]"]
```

### 4.3 Hotspots

| ID | Hotspot | Disagreement or uncertainty | Decision or next step | Status |
|---|---|---|---|---|
| H-01 | [topic] | [disagreement] | [action] | [open / settled] |
| H-02 | [ ] | [ ] | [ ] | [ ] |

### 4.4 External systems

| External system | Role | Event or call | Protocol |
|---|---|---|---|
| [system] | [role] | [exchange] | [protocol] |

---

## 5. Bounded contexts

| Context | Responsibility | Keywords | Events produced | Team or module |
|---|---|---|---|---|
| [Context] | [responsibility] | [words] | [events] | [module] |
| [Context] | [ ] | [ ] | [ ] | [ ] |
| [Context] | [ ] | [ ] | [ ] | [ ] |

### What is explicitly outside

| Context | Does not do | Reason |
|---|---|---|
| [Context] | [excluded task] | [boundary] |

---

## 6. Context map

### 6.1 Diagram

```mermaid
flowchart LR
    A["[Context A]"]
    B["[Context B]"]
    C["[Context C]"]
    A -->|"[contract]"| B
    C -->|"[contract]"| B
```

### 6.2 Relationships

| Upstream | Downstream | Relationship | Contract | Direction | Justification |
|---|---|---|---|---|---|
| [Context] | [Context] | [OHS / Customer-Supplier / ACL / Conformist / Partnership / Separate Ways] | [API / event / format] | [upstream → downstream] | [reason] |
| [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

### 6.3 Translations (anti-corruption layer)

| Upstream | Upstream model | Downstream model | Translation | Where |
|---|---|---|---|---|
| [system] | [upstream term] | [downstream term] | [rule] | [adapter] |

---

## 7. Tactical model per context

### 7.1 [Context name]

#### Entities and value objects

| Element | Kind | Identity | Main attributes | Role |
|---|---|---|---|---|
| [Element] | [entity] | [identifier] | [attributes] | [role] |
| [Element] | [value object] | [none] | [attributes] | [role] |

#### Aggregates

| Aggregate | Root | Invariants | External references | Transaction |
|---|---|---|---|---|
| [Aggregate] | [Root] | [invariants] | [ids] | [one transaction per operation] |
| [ ] | [ ] | [ ] | [ ] | [ ] |

#### Domain events

| Event | Triggered by | Data | Consumers | Associated policy |
|---|---|---|---|---|
| [PastEvent] | [command] | [fields] | [context] | [policy] |
| [ ] | [ ] | [ ] | [ ] | [ ] |

#### Repositories

| Repository | Aggregate | Operations | Planned implementation |
|---|---|---|---|
| [Repository] | [Aggregate] | [findById, save, delete] | [database / memory] |

#### Domain services

| Service | Operation | Aggregates involved | Why not in an aggregate |
|---|---|---|---|
| [Service] | [operation] | [aggregates] | [reason] |

### 7.2 [Next context name]

[Repeat the same tables for each context.]

---

## 8. Mapping to NestJS modules

| Context | NestJS module | Depends on | Does not depend on | Exposed contract |
|---|---|---|---|---|
| [Context] | [XModule] | [modules] | [modules] | [service / API / event] |
| [ ] | [ ] | [ ] | [ ] | [ ] |

### Boundary decisions

| ID | Decision | Alternatives | Status |
|---|---|---|---|
| D-01 | [context → module] | [alternative] | proposed, for you to validate |
| D-02 | [context → service later] | [modular monolith] | proposed, for you to validate |

**Reminder.** A context is not a microservice. Splitting into services is
decided in C-8, based on a measurement, not on fashion.

---

## 9. Traceability

| Business element | Requirement | C-4 diagram | Planned test |
|---|---|---|---|
| [aggregate / event] | [F-xx / RG-xx] | [diagram] | [test] |
| [ ] | [ ] | [ ] | [ ] |

---

## 10. Open questions

| ID | Question | Impact | Who decides | Status |
|---|---|---|---|---|
| Q-01 | [question] | [impact] | [role] | open |
| Q-02 | [ ] | [ ] | [ ] | [ ] |

---

## 11. Sources

| Source | Link | Used for |
|---|---|---|
| [title] | [URL] | [section] |
| [title] | [URL] | [section] |

Reminder: sources must be official or recognized, with a verified link.
See `SOURCES.md`.

---

## 12. Exit checklist

- [ ] The glossary covers the words within scope, with one meaning per context.
- [ ] The subdomains are classified as core, supporting, generic.
- [ ] The timeline is ordered and readable.
- [ ] Each event is in the past tense.
- [ ] Each command is in the infinitive.
- [ ] Hotspots have a decision or a next step.
- [ ] The contexts are named and justified.
- [ ] The context map states the direction and contract of each relationship.
- [ ] Each aggregate has a root, invariants and a planned test.
- [ ] Value objects are identified.
- [ ] Each context is linked to a NestJS module or an ADR.
- [ ] Splitting into services is not decided without measurement.
- [ ] The choices are marked "proposed, for you to validate".
- [ ] No city or country name appears.
