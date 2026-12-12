# Design before coding — backend design dossier

> **Status**: proposed path, to be validated by you.
> **Goal**: learn to design a backend before writing the first line of code.
> **Audience**: beginner who has already seen the NestJS basics with project A "Notebook".
> **Deliverable of each module**: a course guide + an empty template to copy.

---

## 1. Why this dossier exists

A backend does not start with `nest new`. It starts with questions:

- Who needs what, and why?
- What already exists?
- What do others do, and what do we refuse to copy?
- Is it technically, financially and legally feasible?
- Which risks do we accept?
- Which data do we handle, with which rules?

If we skip these questions, we quickly code an answer to the wrong question. This dossier
teaches how to ask the questions **in the right order**, then how to write the answers in short,
reviewed and versioned documents.

This dossier is a **proposed path**, to be validated by you. It replaces neither
the official documentation nor a reference book: it shows a method and refers
to the sources.

---

## 2. Where this dossier fits

```mermaid
flowchart LR
    A["Project A<br/>Notebook<br/>(NestJS basics)"] --> C["Phase 1 bis<br/>Design before coding<br/>C-1 to C-10"]
    C --> B["Project B<br/>Tool lending<br/>B1 design, then B2 to B12"]
    B --> N0["Atlas N0<br/>measuring an API"]
    N0 --> N1["Atlas N1 and beyond<br/>architecture, load, reliability"]

    C -.->|"the method also serves"| CAP["Each capstone<br/>of the atlas"]
```

The complete method of the project is in `../../curriculum/METHOD.md`. This dossier develops its
**upstream phase**: steps 1 (requirements) and 4 (data model), plus the decisions
that precede them.

Chapter **B1** of project B immediately applies this dossier. Modules C-1 to C-10
are therefore written before B1, so that B1 has a method and an example to follow.

---

## 3. The complete path

The path is proposed, to be validated by you. Modules C-1 to C-10 are written,
in order, without skipping a step.

| Module | Topic | Deliverable | State |
|---|---|---|---|
| **C-1** | Preliminary study: need, current situation, competitors, feasibility, risks | `C-1-preliminary-study.md` + template | written |
| **C-2** | Specifications: functional, technical, constraints, acceptance criteria, user stories | `C-2-specifications.md` + template | written |
| **C-3** | Merise: CDM, LDM, PDM, business rules, data dictionary | `C-3-merise.md` + template | written |
| **C-4** | UML: use cases, classes, sequence, activity, states, deployment; and C4 for the architecture | `C-4-uml-c4.md` + template | written |
| **C-5** | Business modeling: DDD, event storming, contexts | `C-5-ddd-event-storming.md` + template | written |
| **C-6** | Choosing your database: relational, document, key-value, columns, graph, time series, vectors; decision grid | `C-6-choosing-your-database.md` + template | written |
| **C-7** | Security by design: threat model (STRIDE), OWASP Top 10 and ASVS, personal data, secrets | `C-7-security-by-design.md` + template | written |
| **C-8** | Choosing your architecture and hosting: monolith, modules, services; costs | `C-8-hosting-architecture.md` + template | written |
| **C-9** | Organization: agile, breakdown, estimation, test strategy, definition of "done" | `C-9-test-organization.md` + template | written |
| **C-10** | The complete design dossier, applied end to end to "Tool lending" | `C-10-complete-design-dossier.md` + template | written |

```mermaid
flowchart TD
    C1["C-1 Preliminary study"] --> C2["C-2 Specifications"]
    C2 --> C3["C-3 Merise"]
    C3 --> C4["C-4 UML and C4"]
    C4 --> C5["C-5 DDD and event storming"]
    C5 --> C6["C-6 Database choice"]
    C6 --> C7["C-7 Security by design"]
    C7 --> C8["C-8 Architecture and hosting"]
    C8 --> C9["C-9 Organization and tests"]
    C9 --> C10["C-10 Complete dossier"]
```

The order is not an absolute obligation, but it has a reason: we do not choose a
database (C-6) before having understood the data (C-3), and we do not choose an architecture
(C-8) before having understood the need and the risks (C-1, C-2, C-7).

---

## 4. How to use a module

Each module works the same way. Allow two to four hours per module.

1. **Read the guide** in full, without filling in the template. Spot the words you do not
   understand.
2. **Re-read the "vocabulary" section** and rephrase each word in your own words.
3. **Copy the template** into the project folder, for example
   `docs/design/C-1-preliminary-study.md`.
4. **Fill in the template** with the current project. Do not keep the brackets `[...]`.
5. **Have it reviewed** by a person who does not know the project. They must understand
   without you explaining.
6. **Commit** the document with a clear message. A module = one or more commits,
   never a catch-all commit.
7. **Pass the exit checklist** of the guide. If a box is not checked, the module
   is not finished.

```text
design/
  README.md                       this file: path and instructions
  SOURCES.md                      verified sources, with links and dates
  C-1-preliminary-study.md          guide of module C-1
  C-2-specifications.md       guide of module C-2
  C-3-merise.md                   guide of module C-3
  C-4-uml-c4.md                   guide of module C-4
  C-5-ddd-event-storming.md       guide of module C-5
  C-6-choosing-your-database.md          guide of module C-6
  C-7-security-by-design.md  guide of module C-7
  C-8-hosting-architecture.md    guide of module C-8
  C-9-test-organization.md          guide of module C-9
  C-10-complete-design-dossier.md  guide of module C-10 and filled example
  modeles/
    C-1-preliminary-study.md        empty template to copy
    C-2-specifications.md     empty template to copy
    C-3-merise.md                 empty template to copy
    C-4-uml-c4.md                 empty template to copy
    C-5-ddd-event-storming.md     empty template to copy
    C-6-choosing-your-database.md        empty template to copy
    C-7-security-by-design.md  empty template to copy
    C-8-hosting-architecture.md    empty template to copy
    C-9-test-organization.md          empty template to copy
    C-10-complete-design-dossier.md  empty template of the complete dossier
```

The guide explains. The template is filled in. Do not confuse the two: a filled template
is not a course, and a guide is not a project document.

---

## 5. The writing rules

These rules are proposed, to be validated by you. They apply to all modules.

- **Plain English.** One idea per sentence. We define a word before using it.
- **Sources cited.** Each important statement refers to an official or
  recognized source, with a link. See `SOURCES.md`.
- **No text from a paid course.** We read the official documentation and the reference
  books, then explain in our own words. We do not copy.
- **No invented number.** An estimate is an assumption, written as such, with
  its measurement method. A number without source or measurement is forbidden.
- **No city or country name in the examples.** We talk about a neighborhood, an
  association, a workshop, a group of neighbors.
- **A decision is never presented as already made.** We write
  "proposed, to be validated by you".
- **A versioned document.** Each structuring decision leaves a trace: date,
  author, reason, alternatives.
- **No secret.** No password, token or key in a document.

---

## 6. The golden thread "Tool lending between neighbors"

The examples of modules C-1 to C-3 use the same golden-thread project: a small
application where neighbors lend and borrow tools (tools, DIY equipment, kitchen
equipment, etc.). This project is deliberately simple:

- it has clear actors (lender, borrower, moderator);
- it has business rules that are easy to understand (a tool has an owner, a
  loan has dates, a tool cannot be lent twice at the same time);
- it has realistic constraints (personal data, liability, availability);
- it does not require a city or country name.

Project B "Tool lending between neighbors" will take up this golden thread. Module C-10
gives a complete and filled design dossier, which serves as a basis for chapter B1.

---

## 7. What this dossier is not

- It is not a paid course, nor a summary of a paid course.
- It is not a replacement for the official documentation of NestJS, PostgreSQL,
  OWASP or ISO.
- It is not a single, mandatory method. It is a **proposed** method, to be
  adapted to the project, to be validated by you.
- It is not a place to code. The code comes after the contract and the model.

---

## 8. Validation gates

Each module ends with a review. The path proposes these gates, to be validated
by you:

1. after C-1: are the need and the scope clear?
2. after C-2: does each requirement have a target and an acceptance criterion?
3. after C-3: is each business rule protected by a constraint or a test?
4. after C-10: does the complete dossier stand on its own without the code?

A gate is not a formality. If a point does not fit, we fix the module
before moving to the next, because the following modules reuse the same
documents.

---

## 9. Sources

The complete sources, with links and verification dates, are in
[`SOURCES.md`](SOURCES.md). The main ones for this dossier:

- ISO/IEC/IEEE 29148:2018 — requirements engineering.
- IIBA BABOK Guide v3 — business analysis.
- ISO 31000:2018 — risk management.
- ISO/IEC 25010:2023 — product quality model.
- Wiegers and Beatty, *Software Requirements*, 3rd edition, 2013.
- Mike Cohn, *User Stories Applied*, 2004.
- Tardieu, Rochfeld and Colletti, *La méthode Merise*, 1983.
- Nanci and Espinasse, *Merise deuxième génération*, 4th edition, 2001.
- PostgreSQL documentation on constraints.
- OWASP ASVS 5.0.0 and OWASP Top 10:2025; OWASP API Security Top 10:2023.
- RFC 3339 (timestamps), RFC 9110 (HTTP semantics), RFC 9457 (API errors) and
  OpenAPI 3.1 (API contract).
- NIST SP 800-63B-4 and NIST SP 800-218 (SSDF).
- GDPR (regulation 2016/679) and the CNIL pages on principles and durations.
- OWASP Threat Modeling, Secrets Management and Password Storage Cheat Sheets.
- OMG UML 2.5.1 and Fowler, *UML Distilled*, 3rd edition, 2003.
- Simon Brown, *The C4 model for visualising software architecture*.
- Evans, *Domain-Driven Design*, 2003; Vernon, *Implementing Domain-Driven Design*,
  2013; Khononov, *Learning Domain-Driven Design*, 2021.
- Brandolini, *Introducing EventStorming*; Microsoft, domain analysis.
- PostgreSQL, MongoDB, Cassandra, Neo4j, TimescaleDB, pgvector and
  Milvus documentation; Gilbert and Lynch on CAP.
- Fowler, *Monolith First*, *Microservice Premium* and *Test Pyramid*; Microsoft,
  architecture styles and cost optimization; AWS Savings Plans.
- Agile Alliance, manifesto and principles; Scrum Guide 2020; ISO/IEC/IEEE 29119.

All the explanations of this dossier are original. The quotations are short,
attributed and linked to their source.

---

## 10. Next step

Read [`C-1-preliminary-study.md`](C-1-preliminary-study.md), then copy
[`modeles/C-1-preliminary-study.md`](modeles/C-1-preliminary-study.md) into your project
folder. When your sheet is filled in and reviewed, move on to C-2.

Modules C-1 to C-10 are written. Module C-10 shows the complete dossier assembled and
filled in for "Tool lending between neighbors". First read
[`C-10-complete-design-dossier.md`](C-10-complete-design-dossier.md), then
copy [`modeles/C-10-complete-design-dossier.md`](modeles/C-10-complete-design-dossier.md)
for your own project. This path remains a proposal, to be validated by you.
