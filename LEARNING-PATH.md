# Where to start

This file is **the single source of reading order**. Each block README only says
which step it belongs to; it does not propose another path.

## How to use this repository

1. Read this page in full, once.
2. For a beginner, follow the "All files, in order" table: it is the complete
   list, line by line. The other tables show the same order, grouped by block.
3. In each folder, open **the file given** in the "File to open" column. Do not
   guess: the exact path is given.
4. Follow that file to the end. At the top you see "You are here: step X of 47".
   At the bottom you find "Next step" and "Previous step".
5. Sometimes the link first goes through a short block `GUIDE.md`. It is the
   entry door of the block, not an extra step: it carries the same number as
   the first sheet, then leads you there. Keep going, you are not lost.
6. Move to the next step only when the exit checklist is checked (or, for an
   exercise, when the self-assessment grid is filled in).
7. If you do not know what to install, or if you are lost, read
   [docs/BEFORE-YOU-START.md](docs/BEFORE-YOU-START.md).
8. Reading steps (design, exercises) need no installation. Code starts at step 1.

> **Simple rule.** A folder can contain many files. You do not have to open them
> all. Open the file given, then follow the links it provides.

The **difficulty** shown here is about the machine, not the intellectual level:
**light** = Node only or read-only; **medium** = database or Docker; **heavy** =
powerful machine or load measurement.

## Level 0 contains five blocks

| Block | Path | Entry point (file to open) | Difficulty | Role | `.md` volume |
|---|---|---|---|---|---|
| Golden thread | `level-0/golden-thread/` | [GUIDE.md](level-0/golden-thread/GUIDE.md) | heavy | six chapters that build and measure `atlas-core` | about 10,000 words |
| NestJS course | `level-0/nestjs/` | [README.md](level-0/nestjs/README.md) | light to medium | progressive course A01 to C02 | about 275,000 words |
| Design | `level-0/design/` | [GUIDE.md](level-0/design/GUIDE.md) | light | ten sheets and ten templates, from the preliminary study to the complete dossier | about 81,000 words |
| Exercises | `level-0/exercices/` | [GUIDE.md](level-0/exercices/GUIDE.md) | light | ten timed design exercises | about 47,000 words |
| Projet 01 | `level-0/projet-01/` | [GUIDE.md](level-0/projet-01/GUIDE.md) | medium | first complete project: design and API of a URL shortener | about 10,000 words |

Level 0 is about **425,000 words**: it is not a "minimum foundation" of 10,000
words, it is the largest block of text in the repository. The six golden-thread
chapters are the visible part, not the whole job.

**Numbering**: the NestJS chapters are `A01`…`A05`, `B01`…`B12`,
`C01`/`C02`. The design sheets are `01`…`10`, with no prefix: they therefore
do not collide with the `C01`/`C02` chapters.

## Beginner NestJS path

If you can program but are new to NestJS, follow this path in order.

| Step | Content | File to open | Difficulty | Prerequisites |
|---:|---|---|---|---|
| 1 | Project A « Notebook » | [A01 — First controller](level-0/nestjs/A01-premier-controleur/GUIDE.md) | light | Node 26.14 recommended, some TypeScript |
| 2 | Design before coding | [Design block guide](level-0/design/GUIDE.md) | light | A01 to A05 |
| 3 | Practice design | [Exercises block guide](level-0/exercices/GUIDE.md) | light | design 01 to 10 |
| 4 | Project B « Equipment lending » | [B01 — Designing the project](level-0/nestjs/B01-conception/GUIDE.md) | medium | A01 to A05, design |
| 5 | TypeScript and review | [C01 — TypeScript](level-0/nestjs/C01-typescript-pour-nestjs/GUIDE.md) | light then medium | B01 to B12; for C02, read the design of `projet-01` |
| 6 | First complete project | [Project 01 guide](level-0/projet-01/GUIDE.md) | medium | C02, or at least B01 to B12 |
| 7 | Golden thread and measurement | [Golden thread block guide](level-0/golden-thread/GUIDE.md) | heavy | Node 24.22.1, PostgreSQL 18 |

## Level 1, in preparation

Level 1 continues the `atlas-core/` golden thread. Until it is published, its
steps do not change the linear path of 47 steps below. The measured results are
in:

- [level-1/README.md](level-1/README.md) — goal, exit gate and table of steps;
- [01 — Load balancer and stateless service](level-1/01-load-balancer-and-stateless-service.md)
  — measured results of the health checks that are too strict (E1) and too
  lenient (E2, proven on 23 December 2026), and of the saturated proxy
  (E3, proven on 25 December 2026 on the second attempt);
- [Level 1 measurements](level-1/measurements.md) — summary of the campaigns.

## All files, in order

This table gives **every file to open**, in the official order. It is the
complete map of the path.

| No. | Step | File to open | Difficulty |
|---:|---:|---|---|
| 1 | 1 | [A01 — Install NestJS and write a first controller](level-0/nestjs/A01-premier-controleur/GUIDE.md) | light |
| 2 | 2 | [A02 — Routes, parameters and request body](level-0/nestjs/A02-routes-parametres-corps/GUIDE.md) | light |
| 3 | 3 | [A03 — Validation with DTOs and pipes](level-0/nestjs/A03-validation-dto-pipes/GUIDE.md) | light |
| 4 | 4 | [A04 — Services, repository and dependency injection](level-0/nestjs/A04-services-depot-injection/GUIDE.md) | light |
| 5 | 5 | [A05 — Modules: splitting notes and labels](level-0/nestjs/A05-modules-decoupage/GUIDE.md) | light |
| 6 | 6 | [01 — Preliminary study: need, current situation, competitors, feasibility, risks](level-0/design/01-preliminary-study.md) | light |
| 7 | 7 | [02 — Specifications: functional, technical, constraints, acceptance criteria, user stories](level-0/design/02-specifications.md) | light |
| 8 | 8 | [03 — Merise: CDM, LDM, PDM, business rules, data dictionary](level-0/design/03-merise.md) | light |
| 9 | 9 | [04 — UML and C4: drawing the system before coding it](level-0/design/04-uml-c4.md) | light |
| 10 | 10 | [05 — Business modeling: DDD, event storming, contexts](level-0/design/05-ddd-event-storming.md) | light |
| 11 | 11 | [06 — Choosing your database: relational, document, key-value, columns, graph, time series, vectors](level-0/design/06-choosing-your-database.md) | light |
| 12 | 12 | [07 — Security by design: STRIDE, OWASP Top 10, ASVS, personal data, secrets](level-0/design/07-security-by-design.md) | light |
| 13 | 13 | [08 — Choosing your architecture and hosting: monolith, modules, services, costs](level-0/design/08-hosting-architecture.md) | light |
| 14 | 14 | [09 — Organization: agile, splitting work, estimation, test strategy, definition of "done"](level-0/design/09-test-organization.md) | light |
| 15 | 15 | [10 — The complete design dossier (example "Equipment lending between neighbors")](level-0/design/10-complete-design-dossier.md) | light |
| 16 | 16 | [01 — URL shortener](level-0/exercices/01-url-shortener.md) | light |
| 17 | 17 | [02 — Rate limiter](level-0/exercices/02-rate-limiter.md) | light |
| 18 | 18 | [03 — Distributed cache](level-0/exercices/03-distributed-cache.md) | light |
| 19 | 19 | [04 — Login system](level-0/exercices/04-login-system.md) | light |
| 20 | 20 | [05 — Notification service](level-0/exercices/05-notification-service.md) | light |
| 21 | 21 | [06 — Scheduled job queue](level-0/exercices/06-scheduled-job-queue.md) | light |
| 22 | 22 | [07 — Payment](level-0/exercices/07-payment.md) | light |
| 23 | 23 | [08 — Search and autocomplete](level-0/exercices/08-search-autocomplete.md) | light |
| 24 | 24 | [09 — Activity feed](level-0/exercices/09-activity-feed.md) | light |
| 25 | 25 | [10 — Reservation and ticketing](level-0/exercices/10-ticketing-reservation.md) | light |
| 26 | 26 | [B01 — Designing the « Equipment lending between neighbours » project](level-0/nestjs/B01-conception/GUIDE.md) | light |
| 27 | 27 | [B02 — Database, ORM, and migrations](level-0/nestjs/B02-base-de-donnees-orm/GUIDE.md) | medium |
| 28 | 28 | [B03 — User accounts, validation and hashing](level-0/nestjs/B03-utilisateurs/GUIDE.md) | medium |
| 29 | 29 | [B04 — Responses, serialization and errors](level-0/nestjs/B04-reponses-serialisation/GUIDE.md) | medium |
| 30 | 30 | [B05 — Authentication from scratch](level-0/nestjs/B05-authentification/GUIDE.md) | medium |
| 31 | 31 | [B06 — In-depth unit tests](level-0/nestjs/B06-tests-unitaires/GUIDE.md) | medium |
| 32 | 32 | [B07 — Integration tests with a real database](level-0/nestjs/B07-tests-integration/GUIDE.md) | medium |
| 33 | 33 | [B08 — Configuration by environment](level-0/nestjs/B08-configuration/GUIDE.md) | medium |
| 34 | 34 | [B09 — Relations between entities](level-0/nestjs/B09-relations/GUIDE.md) | medium |
| 35 | 35 | [B10 — Permissions: admin and user](level-0/nestjs/B10-droits/GUIDE.md) | medium |
| 36 | 36 | [B11 — Advanced queries](level-0/nestjs/B11-requetes-avancees/GUIDE.md) | medium |
| 37 | 37 | [B12 — Going to production](level-0/nestjs/B12-mise-en-production/GUIDE.md) | medium |
| 38 | 38 | [C01 — TypeScript useful for NestJS](level-0/nestjs/C01-typescript-pour-nestjs/GUIDE.md) | light |
| 39 | 39 | [C02 — Final review: the URL shortener](level-0/nestjs/C02-revision-raccourcisseur/GUIDE.md) | medium |
| 40 | 40 | [Project 01 guide](level-0/projet-01/GUIDE.md) | medium |
| 41 | 41 | [01 — Foundations: the skeleton of `atlas-core`](level-0/golden-thread/01-nestjs-foundations.md) | medium |
| 42 | 42 | [02 — Observability and first baseline](level-0/golden-thread/02-observability-and-first-baseline.md) | heavy |
| 43 | 43 | [03 — Measuring by load steps and finding the knee](level-0/golden-thread/03-measuring-by-load-steps.md) | heavy |
| 44 | 44 | [04 — Authentication, sessions and multi-tenant isolation](level-0/golden-thread/04-auth-and-isolation.md) | heavy |
| 45 | 45 | [05 — Contract, CI and verified deployment](level-0/golden-thread/05-contract-ci-deployment.md) | heavy |
| 46 | 46 | [06 — Containerized measurement: closing the gap](level-0/golden-thread/06-containerized-measurement.md) | heavy |
| 47 | 47 | [atlas-core](atlas-core/README.md) | heavy |

## Before a heavy part

Some steps need more than Node. They are announced here, and also at the top of
the file concerned.

| Moment | What you need | Alternative on a weak machine |
|---|---|---|
| B02, first database | PostgreSQL 18, or Docker, or the embedded PostgreSQL of the chapter | GitHub Codespaces |
| B12 and C02, Docker | Docker and about 4 GB of free memory | GitHub Codespaces, or read without running Docker |
| Golden thread, chapters 02 to 06 | 4 cores and 8 GB recommended for measuring | GitHub Codespaces with 4 cores, or read without measuring |

Install details and Codespaces limits are in
[docs/BEFORE-YOU-START.md](docs/BEFORE-YOU-START.md).

### Watch out for C02 and `projet-01`

C02 is a review that starts from the design of `projet-01`. The official order
places it before the implementation of `projet-01`: you first read
`level-0/projet-01/README.md` and its design documents, then you do C02, then you
build the API. The C02 README and the `projet-01` README say "read the design",
not "have already coded the project".

Exercises 01 to 10 sometimes cite chapters B02, B04 and B05. These are **further
reading**, not prerequisites: you can do the exercises before project B.

## Explicit shortcuts for advanced profiles

| Profile | Shortcut | What you skip | What you do not skip |
|---|---|---|---|
| You already know NestJS | start at `design/01` | A01 to A05 | B01 to B12, golden thread |
| You already know design | start at `B01` | reading design 01 to 10 linearly | exercises 01 to 10, at least as a review |
| You want to measure right away | `golden-thread/01` to `06` + `atlas-core/` | A/B/C and design | read `design/10` as an example |
| You are weak in TypeScript | `C01` before `B01` | nothing else | C01 remains a workshop, not a prerequisite for A |
| You are preparing for an interview | `design/01` to `10` + `exercices/01` to `10` | the NestJS code | the method and the calculations |
| You are aiming for production | B01 to B12 + `golden-thread/05` and `06` + `atlas-core/` | "Notebook" if you know NestJS | tests, migrations, observability |

## Prerequisites by part

| Part | Node | Other prerequisites |
|---|---|---|
| `level-0/nestjs/` (A01 to C02) | 26.14.0 recommended; minimum 22.22.3 | npm; PostgreSQL 18 from B02 |
| `level-0/design/` and `level-0/exercices/` | none | read-only |
| `level-0/projet-01/` | 24.22.1, aligned with `atlas-core` | npm; PGlite for the tests |
| `level-0/golden-thread/` and `atlas-core/` | 24.22.1; minimum 24.7 | PostgreSQL 18, optional Docker, optional k6 |

## Three projects, three goals

| Project | Where | Goal |
|---|---|---|
| "Notebook" | `level-0/nestjs/A01` to `A05` | learn NestJS without a database |
| "Equipment lending" | `level-0/nestjs/B01` to `B12` | learn the complete backend: database, auth, permissions, tests |
| `atlas-core` | `level-0/golden-thread/01` to `06` + `atlas-core/` | measure a real API and name the bottlenecks |

The same "Equipment lending" case is also the complete design dossier of
`level-0/design/10`: it is a model before being an implementation.

The URL shortener comes back three times, with three distinct roles:
[exercise 01](level-0/exercices/01-url-shortener.md) is a timed design answer,
[projet-01](level-0/projet-01/README.md) is the simple delivery in direct SQL,
and [C02](level-0/nestjs/C02-revision-raccourcisseur/README.md) is the advanced
review with TypeORM, authentication, permissions and Docker.

## Reading rule

- The official path is **linear** for a beginner.
- Each file shows "You are here: step X of 47" and, at the bottom, a link to the
  next step and the previous step.
- The shortcuts are **explicit**: they say what is skipped and what remains
  mandatory.
- No block README proposes another order. It only says: "this block is step N of
  the path; see `LEARNING-PATH.md`".

For the complete map of levels and capstones, read
[curriculum/CURRICULUM.md](curriculum/CURRICULUM.md) next.
