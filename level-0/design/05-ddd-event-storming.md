# 05 — Business modeling: DDD, event storming, contexts

<!-- parcours-nav:start -->
> **You are here: step 10 of 47 in the path.** Block: Design, sheet 05.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Duration**: 4 h · **Prerequisites**: 02, 03, 04 · **Deliverable**: a filled
> business modeling dossier, copied from
> `modeles/05-ddd-event-storming.md`.
>
> **Status**: this module is a proposal, to be validated by the decision-maker.

---

## 1. Objective

At the end of this module, you know how to:

- [ ] build a **ubiquitous language** with the words of the business;
- [ ] distinguish the important, supporting and generic **subdomains**;
- [ ] find **bounded contexts**;
- [ ] draw a **context map** and name the relations between contexts;
- [ ] run a simple **event storming** and draw events, commands and aggregates
      from it;
- [ ] distinguish **entity**, **value object** and **aggregate**;
- [ ] place **invariants** in the right spot;
- [ ] connect a bounded context to a **NestJS module**, without splitting into
      microservices too early.

**Why this module exists.** 03 modeled the data, 04 modeled the behavior and the
architecture. Both can be correct and still miss the real business: if the word
"loan" does not mean the same thing for the lender, the borrower and the moderator,
the software will speak a language nobody understands. DDD connects the **business
language**, the **boundaries** and the **code**.

**What we do not do yet.** We do not code. We do not choose the database (06) nor
security (07). We do not split into services yet (08). We model the business and
its boundaries.

---

## 2. Vocabulary

| Word | Simple definition |
|---|---|
| **Domain** | The business we are trying to support: here, lending equipment between neighbors. |
| **Subdomain** | A part of the domain: catalog, loan, identity, moderation. |
| **Core subdomain** | What gives the product its value and deserves the most attention. |
| **Supporting subdomain** | Useful to the business but without competitive advantage: internal billing, for example. |
| **Generic subdomain** | A problem already solved elsewhere: authentication, sending email. |
| **Ubiquitous language** | A shared, precise vocabulary, used by the business **and** by the code. |
| **Bounded context** | A boundary inside which a model and a language apply. |
| **Context map** | The drawing of the contexts and their relations. |
| **Upstream / downstream** | The providing context is upstream; the depending one is downstream. |
| **Anti-corruption layer** | A translation layer that protects a model from the words of an external system. |
| **Open host service** | A stable API that a context exposes to others. |
| **Published language** | A documented and shared format for communicating between contexts. |
| **Entity** | An object whose identity matters, even if its attributes change. |
| **Value object** | An object defined by its values, without identity of its own. |
| **Aggregate** | A group of objects modified together, with a single root. |
| **Aggregate root** | The object through which the aggregate is accessed and that protects its invariants. |
| **Invariant** | A rule that must remain true after each operation. |
| **Domain event** | A past fact, expressed in the past tense: "EmpruntAccepté". |
| **Command** | An intention: "AccepterEmprunt". It can fail. |
| **Policy** | A rule of the type "when this happens, then do that". |
| **Read model** | A view prepared for a fast read. |
| **Hotspot** | A point of disagreement, uncertainty or pain to discuss. |
| **Event storming** | A collaborative workshop based on post-its to explore a domain. |
| **Repository** | An interface that gives access to aggregates as if to a collection. |
| **Domain service** | A business operation that does not naturally fit in any aggregate. |

---

## 3. Strategic DDD and tactical DDD

DDD has two tiers. We always start from the top.

```mermaid
flowchart TD
    S["Strategic DDD<br/>understand the business,<br/>find the boundaries"] --> T["Tactical DDD<br/>model the objects<br/>inside a context"]
    S --> S1["subdomains"]
    S --> S2["ubiquitous language"]
    S --> S3["bounded contexts"]
    S --> S4["context map"]
    T --> T1["entities and value objects"]
    T --> T2["aggregates and invariants"]
    T --> T3["domain events"]
    T --> T4["repositories"]
```

| Tier | Question | Output |
|---|---|---|
| Strategic | where are the boundaries, which words matter? | subdomains, contexts, context map |
| Tactical | how to model a context? | entities, values, aggregates, events |

**Classic mistake.** Starting with aggregates and classes before having understood
the boundaries. You get a technically clean model that mixes different businesses.

---

## 4. The ubiquitous language

### Purpose

Create a single vocabulary, understood by the business experts and used **as is**
in the code, the tests and the documentation. Martin Fowler reminds us that this
language must be rigorous, because software handles ambiguity poorly.

### How to build it

1. Listen to the experts and note their exact words.
2. Spot the synonyms and the false friends: "loan", "borrowing", "rental".
3. Choose one word per notion, and write it in a glossary.
4. Use that word in the code: `Emprunt`, `emprunteur`, `retourPrevuLe`.
5. Fix the glossary as soon as the business changes.

### Example for the golden thread

| Term | Definition | Context | Not to be confused with |
|---|---|---|---|
| Membre | registered person who can lend or borrow | Identity | Utilisateur (technical account) |
| Prêteur | member who makes an item of equipment available | Catalog | Propriétaire (legal notion) |
| Emprunteur | member who receives an item of equipment | Loan | Prêteur |
| Matériel | concrete object lent | Catalog | Article (catalog line) |
| Emprunt | period during which an item of equipment is lent | Loan | Réservation (not started yet) |
| Retour | act of returning the equipment | Loan | Annulation (the loan did not happen) |
| Modération | decision to suspend or reinstate a member | Moderation | Technical administration |

### Rules

- One word = one notion = one meaning per context.
- The same word can have **two meanings** in two contexts: that is normal.
- A business term is not translated into English in the code if the business is
  French-speaking: we keep `Emprunt`, not `Loan`.
- The technical names of the framework stay in English: `Controller`, `Service`,
  `Module`.

---

## 5. Event storming

### Purpose

Explore the domain **collectively**, with post-its, to reveal the events, the
commands, the actors, the rules and the pain points. Event storming was formalized
by Alberto Brandolini.

### The building blocks

| Color or role | Element | Example |
|---|---|---|
| orange | domain event (past tense) | `EmpruntAccepté` |
| blue | command (present tense, intention) | `AccepterEmprunt` |
| yellow | actor | `Prêteur` |
| yellow | aggregate | `Emprunt` |
| purple | policy ("when… then…") | `When EmpruntAccepté, then NotifierPrêteur` |
| green | read model | `ListeDesEmpruntsEnCours` |
| pink | external system | `ServiceDeCourriel` |
| red | hotspot | `What to do if the return is late?` |

The exact colors vary from one workshop to another. What matters is the **role** of
each building block, not the brand of the post-its.

### Running a "big picture" workshop

```mermaid
flowchart TD
    A["1. Chaotic exploration<br/>everyone posts events"] --> B["2. Timeline<br/>put the events back in order"]
    B --> C["3. Actors and systems<br/>who triggers what?"]
    C --> D["4. Commands and policies<br/>which intention, which rule?"]
    D --> E["5. Hotspots<br/>disagreements and uncertainties"]
    E --> F["6. Boundaries<br/>group into contexts"]
```

| Phase | Indicative duration | What we produce |
|---|---|---|
| exploration | 20–30 min | as many past-tense events as possible |
| timeline | 20 min | the real order, the duplicates, the gaps |
| actors and systems | 15 min | who triggers, who receives |
| commands and policies | 20 min | intentions and rules |
| hotspots | 15 min | questions to settle |
| boundaries | 20 min | first candidate contexts |

### Example timeline — the golden thread

```mermaid
flowchart LR
    C1["DemanderEmprunt"] --> E1["EmpruntDemande"]
    E1 --> P1{"MaterielDisponible ?"}
    P1 -- oui --> C2["AccepterEmprunt"]
    C2 --> E2["EmpruntAccepte"]
    E2 --> P2["NotifierPreteur"]
    P2 --> C3["RemettreMateriel"]
    C3 --> E3["EmpruntEnCours"]
    E3 --> C4["DeclarerRetour"]
    C4 --> E4["MaterielRetourne"]
    E4 --> E5["EmpruntTermine"]
```

### What event storming reveals

- words the business uses and the code ignores;
- hidden rules: "a suspended member cannot borrow";
- forgotten states: "late", "cancelled", "refused";
- disagreements: the lender and the moderator do not define "late" the same way;
- boundaries: the words "member" and "equipment" are not defined in the same place
  as "loan".

### Limits

- A workshop needs **business experts**: alone, you invent.
- A workshop is not a final document: it produces notes to be reworked.
- Not every company can gather everyone: you adapt, but you keep the conversation.

---

## 6. Bounded contexts

### Purpose

Find the **boundaries** inside which a model and a language are coherent. A
context is not a service nor a database: it is a boundary of **meaning**.

### How to find them

Look at the groups of events, commands and words:

- events that talk about the same object often go together;
- a word that changes meaning signals a boundary;
- two teams that coordinate poorly often signal two contexts;
- a rule that concerns only one part of the domain indicates a boundary.

### Example for the golden thread

| Context | Responsibility | Keywords | Events |
|---|---|---|---|
| Identity | members, accounts, status | Membre, Email, Statut | MembreInscrit, MembreSuspendu |
| Catalog | equipment and availability | Matériel, État, Propriétaire | MaterielPublie, MaterielRetire |
| Loan | requests, loans, returns | Emprunt, Période, Retour | EmpruntDemande, EmpruntAccepte, MaterielRetourne |
| Moderation | reports and sanctions | Signalement, Sanction | MembreSuspendu |
| Notifications | sending messages | Message, Destinataire | NotificationEnvoyee |

### What a context is not

- It is not necessarily a microservice.
- It is not necessarily a database.
- It is not a folder per table.
- It is not a team: even though the two often look alike.

---

## 7. The context map

### Purpose

Show how the contexts **collaborate**: who provides, who depends, with which
contract, and where to place a translation.

### Example for the golden thread

```mermaid
flowchart LR
    ID["Identity"]
    CAT["Catalog"]
    EMP["Loan"]
    MOD["Moderation"]
    NOT["Notifications"]

    ID -->|"Membre (OHS)"| EMP
    CAT -->|"Disponibilité (OHS)"| EMP
    MOD -->|"Member status (OHS)"| ID
    EMP -->|"EmpruntAccepté (Published Language)"| NOT
    EMP -->|"Signalement"| MOD
```

### The classic relations

| Relation | Direction | When to use it |
|---|---|---|
| **Partnership** | two teams coordinate their changes | both contexts evolve together |
| **Customer / Supplier** | the downstream depends on the upstream, with a negotiated contract | strong but healthy dependency |
| **Open Host Service** | the upstream exposes a stable API to several clients | several contexts consume the same service |
| **Published Language** | a documented format circulates between contexts | shared API or events |
| **Anti-Corruption Layer** | the downstream translates the words of the upstream | the upstream is old or out of control |
| **Conformist** | the downstream accepts the upstream's model | the upstream imposes its model |
| **Separate Ways** | no link | the contexts evolve separately |

### Choosing a relation

```mermaid
flowchart TD
    A{"Do the two contexts<br/>depend on each other?"} -- no --> S["Separate Ways"]
    A -- yes --> B{"Is the upstream under<br/>our control?"}
    B -- yes --> C{"Do several clients<br/>consume the upstream?"}
    C -- yes --> OHS["Open Host Service<br/>+ Published Language"]
    C -- no --> CS["Customer / Supplier"]
    B -- no --> D{"Is the upstream model<br/>acceptable?"}
    D -- yes --> CONF["Conformist"]
    D -- no --> ACL["Anti-Corruption Layer"]
```

### Rules

- Each arrow has a **direction** and a **contract**.
- A context does not read another context's tables.
- If the upstream is old, you add a translation layer, not business logic in the
  adapter.
- A context map is updated: a wrong map is worse than a missing one.

---

## 8. Tactical DDD inside a context

### Entity or value object?

| Criterion | Entity | Value object |
|---|---|---|
| Identity | matters | does not matter |
| Change | attributes can change without changing identity | the whole object is replaced |
| Example | Membre, Matériel, Emprunt | Email, Période, Adresse |
| Equality | by identifier | by values |
| Storage | row with a key | columns or embedded object |

**Rule.** If two identical objects are interchangeable, it is a value object. If
their history matters, it is an entity.

### Aggregates and invariants

An **aggregate** is a boundary of consistency: everything that must remain true
together is modified in a single transaction, through a **root**.

Example: `Emprunt` is the root of an aggregate that contains its `Période` and its
status. The invariants of the loan are protected by the root.

| Aggregate | Root | Invariants | What is outside |
|---|---|---|---|
| Emprunt | Emprunt | coherent dates, valid status, no reopening | Membre, Matériel (referenced by identifier) |
| Materiel | Materiel | one owner, a valid state | Emprunts (referenced by identifier) |
| Membre | Membre | unique email, valid status | Emprunts |

**Rules.**

- An aggregate stays **small**: we do not load the whole system for one operation.
- Other aggregates are referenced by **identifier**, not by an embedded object.
- A transaction modifies only **one** aggregate at a time, if possible.
- If a rule crosses two aggregates, we use a **policy** or a **domain service**,
  not a big transaction.

### Domain events

- In the **past** tense: `EmpruntAccepté`, `MaterielRetourné`.
- They describe a fact that happened and can no longer fail.
- They are named with the ubiquitous language.
- They are used to trigger policies and to notify other contexts.
- An event is not a command: `AccepterEmprunt` can fail, `EmpruntAccepté` is a fact.

### Repository and domain service

- A **repository** gives the impression of a collection of aggregates:
  `trouverParId`, `enregistrer`, `supprimer`.
- A **domain service** carries a business operation that fits in no aggregate: for
  example, checking the availability of an item of equipment over a period before
  creating a loan.
- The repository is an **interface**; the implementation (database, cache) is an
  infrastructure detail.

---

## 9. From context to NestJS module

A **bounded context** is often translated into **a NestJS module**. It is not an
obligation, but it is a good starting point.

```mermaid
flowchart LR
    BC1["Identity context"] --> M1["IdentiteModule"]
    BC2["Catalog context"] --> M2["CatalogueModule"]
    BC3["Loan context"] --> M3["EmpruntModule"]
    BC4["Moderation context"] --> M4["ModerationModule"]
    BC5["Notifications context"] --> M5["NotificationsModule"]
```

| Context | NestJS module | Depends on | Does not depend on |
|---|---|---|---|
| Identity | `IdentiteModule` | — | Emprunt |
| Catalog | `CatalogueModule` | Identity (via API) | Emprunt |
| Loan | `EmpruntModule` | Identity, Catalog | Moderation (directly) |
| Moderation | `ModerationModule` | Identity | Emprunt |
| Notifications | `NotificationsModule` | — | Emprunt (receives events) |

### Boundary rules

- A module does not read another module's tables.
- A module exposes a **contract** (service or API), not its internals.
- Asynchronous exchanges go through **events**, not hidden calls.
- A context can become a service later, **if a measurement justifies it**. This
  choice is **proposed, to be validated by the decision-maker**; it belongs to 08.

---

## 10. Complete example — the golden thread

### 10.1 Subdomains

| Subdomain | Type | Why |
|---|---|---|
| Loan | core | it is the product's value: lending without double reservation |
| Catalog | core | the quality of the catalog builds trust |
| Identity | supporting | necessary but standard |
| Moderation | supporting | necessary for trust, but secondary |
| Notifications | generic | problem already solved by an email service |

### 10.2 Main events and commands

| Command | Actor | Aggregate | Event produced | Policy |
|---|---|---|---|---|
| `DemanderEmprunt` | Emprunteur | Emprunt | `EmpruntDemandé` | notify the lender |
| `AccepterEmprunt` | Prêteur | Emprunt | `EmpruntAccepté` | reserve the equipment |
| `RefuserEmprunt` | Prêteur | Emprunt | `EmpruntRefusé` | notify the borrower |
| `DeclarerRetour` | Emprunteur | Emprunt | `MaterielRetourné` | free the equipment |
| `SuspendreMembre` | Modérateur | Membre | `MembreSuspendu` | block new loans |

### 10.3 Aggregates and invariants

| Aggregate | Invariants | Test |
|---|---|---|
| Emprunt | coherent dates; no two active loans for the same equipment; a finished loan does not reopen | unit + integration |
| Materiel | one owner; valid state | integration |
| Membre | unique email; valid status | integration |

### 10.4 Context map

See the diagram in section 7. The relations are **proposed, to be validated by
you**.

---

## 11. Common mistakes

| Symptom | Likely cause | Correction |
|---|---|---|
| A single model for the whole application | the boundaries were not sought | split into contexts |
| The same word has two meanings without anyone seeing it | no ubiquitous language | glossary and workshop |
| The aggregates are huge | everything is put in a single transaction | shrink the aggregate, reference by identifier |
| The events are called `CreateEmprunt` | commands were written in the past tense | name the facts: `EmpruntCréé` |
| One context = one microservice | we jumped to the technical | a context is a boundary of meaning |
| The event storming is done alone | no business experts | invite the right people |
| The context map has no arrow direction | "generic" links were drawn | indicate upstream, downstream and contract |
| DDD is done everywhere | a costly tool is applied to a simple problem | DDD mainly on the core |
| The anti-corruption layer contains business logic | translation and decision were mixed | the ACL translates, it does not decide |

---

## 12. Exercise

### Statement

Take up the reading club from exercise 01/02 (members lend books). Produce:

1. a glossary of eight terms with their definition and their context;
2. three subdomains classified core, supporting, generic;
3. an event storming timeline with at least six events;
4. two bounded contexts and their relations in a context map;
5. a `Pret` aggregate with its invariants;
6. two value objects;
7. three domain events and two commands;
8. the link between each context and a NestJS module.

### Constraints

- [ ] No city or country name.
- [ ] Each event is in the past tense.
- [ ] Each command is in the infinitive.
- [ ] Each aggregate has a root and testable invariants.
- [ ] Each relation of the context map has a direction and a contract.
- [ ] The splitting choices are marked "proposed, to be validated by the decision-maker".

### Hint

The word "book" can have two meanings: the physical copy and the work. If both
matter, you may have two contexts or two aggregates. Start with the glossary: it
often reveals the boundary.

### Correction — excerpt

````markdown
## Glossary

| Term | Definition | Context |
|---|---|---|
| Membre | person registered with the club | Identity |
| Exemplaire | physical book lent | Catalog |
| Œuvre | title and author, independent of the copy | Catalog |
| Prêt | period during which a copy is entrusted to a member | Loan |

## Subdomains

| Subdomain | Type |
|---|---|
| Loan | core |
| Catalog | core |
| Identity | supporting |
| Notifications | generic |

## Timeline

```mermaid
flowchart LR
    C1["DemanderPret"] --> E1["PretDemande"]
    E1 --> C2["AccepterPret"]
    C2 --> E2["PretAccepte"]
    E2 --> C3["DeclarerRetour"]
    C3 --> E3["ExemplaireRetourne"]
    E3 --> E4["PretTermine"]
```

## Pret aggregate

| Element | Value |
|---|---|
| Root | Pret |
| Internal entities | none |
| Value objects | Periode, IdentifiantExemplaire |
| Invariants | coherent dates; a copy has only one active loan; a finished loan does not reopen |
| External references | membreId, exemplaireId |
````

### What the exercise teaches

DDD does not start with the classes: it starts with the **words** and the
**boundaries**. A well-chosen aggregate makes the rules easy to protect. An
aggregate that is too big makes everything slow and fragile.

---

## 13. Exit checklist

- [ ] The glossary covers the words of the scope, with one meaning per context.
- [ ] The subdomains are classified core, supporting, generic.
- [ ] The event storming timeline is ordered and readable.
- [ ] Each event is in the past tense and each command in the infinitive.
- [ ] The bounded contexts are named and justified.
- [ ] The context map indicates the direction of the relations and the contract.
- [ ] Each aggregate has a root, invariants and a planned test.
- [ ] Value objects are identified.
- [ ] Domain events are named in the ubiquitous language.
- [ ] Each context is connected to a NestJS module or to an ADR decision.
- [ ] The split into services is not decided without measurement.
- [ ] The choices are marked "proposed, to be validated by the decision-maker".
- [ ] No city or country name appears.
- [ ] The sources are cited and listed in `SOURCES.md`.

---

## 14. Sources

- **Eric Evans** — *Domain-Driven Design: Tackling Complexity in the Heart of
  Software*, Addison-Wesley, 2003, ISBN 978-0-321-12521-7. The founding work:
  ubiquitous language, entities, value objects, aggregates, contexts, context map.
- **Vaughn Vernon** — *Implementing Domain-Driven Design*, Addison-Wesley, 2013,
  ISBN 978-0-321-83457-7. Putting it into practice: subdomains, contexts,
  aggregates, events, hexagonal architectures.
- **Vlad Khononov** — *Learning Domain-Driven Design*, O'Reilly Media, 2021,
  ISBN 978-1-0981-0013-1. A modern entry point, with the cases where you must
  **not** do DDD.
- **Martin Fowler** — "Ubiquitous Language", 31 October 2006.
  <https://martinfowler.com/bliki/UbiquitousLanguage.html>. A short definition of
  the ubiquitous language.
- **Martin Fowler** — "Bounded Context", 15 January 2014.
  <https://martinfowler.com/bliki/BoundedContext.html>. Definition of the most
  important boundary in DDD.
- **Alberto Brandolini** — *Introducing EventStorming: An act of Deliberate
  Collective Learning*, Leanpub, version of 26 August 2021.
  <https://leanpub.com/introducing_eventstorming>. The book by the inventor of
  event storming; the official site is <https://www.eventstorming.com/>.
- **Microsoft Learn** — *Use Domain Analysis to Model Microservices*.
  <https://learn.microsoft.com/en-us/azure/architecture/microservices/model/domain-analysis>.
  Core, supporting and generic subdomains; contexts; context map; relations
  between contexts.
- **Microsoft Learn** — *Tactical Domain-Driven Design*.
  <https://learn.microsoft.com/en-us/azure/architecture/microservices/model/tactical-domain-driven-design>.
  Entities, aggregates, domain services.

All the explanations in this module are original. The sources are used to verify
the concepts, not to copy passages.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [04 — UML and C4: drawing the system before coding it](04-uml-c4.md) · **Next step:** [06 — Choosing your database: relational, document, key-value, columns, graph, time series, vectors](06-choosing-your-database.md)
<!-- parcours-nav-footer:end -->
