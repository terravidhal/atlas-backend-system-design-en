# Where to start

This file is **the single source of reading order**. Each block README only says
which step it belongs to; it does not propose another path.

Level 0 contains five blocks:

| Block | Path | Role | `.md` volume |
|---|---|---:|---:|
| Golden thread | `level-0/golden-thread/` | six chapters that build and measure `atlas-core` | about 10,000 words |
| NestJS course | `level-0/nestjs/` | progressive course A01 to C02 | about 275,000 words |
| Design | `level-0/design/` | ten sheets and ten templates, from the preliminary study to the complete dossier | about 81,000 words |
| Exercises | `level-0/exercices/` | ten timed design exercises | about 47,000 words |
| Projet 01 | `level-0/projet-01/` | first complete project: design and API of a URL shortener | about 10,000 words |

Level 0 is about **425,000 words**: it is not a "minimum foundation" of 10,000
words, it is the largest block of text in the repository. The six golden-thread
chapters are the visible part, not the whole job.

**Numbering**: the NestJS chapters are `A01`…`A05`, `B01`…`B12`, `C01`/`C02`. The
design sheets are `01`…`10`, with no prefix: they therefore do not collide with
the `C01`/`C02` chapters.

## Beginner NestJS path

If you can program but are new to NestJS, follow this path in order.

| Step | Content | Path | Prerequisites |
|---:|---|---|---|
| 1 | Project A "Notebook" | `level-0/nestjs/A01` to `A05` | Node 26.14 recommended, some TypeScript |
| 2 | Design before coding | `level-0/design/01` to `10` | A01 to A05 |
| 3 | Practice design | `level-0/exercices/01` to `10` | design 01 to 10 |
| 4 | Project B "Equipment lending" | `level-0/nestjs/B01` to `B12` | A01 to A05, design |
| 5 | TypeScript and review | `level-0/nestjs/C01`, then `C02` | B01 to B12; for C02, read the design of `projet-01` |
| 6 | First complete project | `level-0/projet-01/` | C02, or at least B01 to B12 |
| 7 | Golden thread and measurement | `level-0/golden-thread/01` to `06`, then `atlas-core/` | Node 24.22.1, PostgreSQL 18 |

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
| `level-0/nestjs/` (A01 to C02) | 26.14.0 recommended; minimum 22.22.3 | npm |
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
- The shortcuts are **explicit**: they say what is skipped and what remains
  mandatory.
- No block README proposes another order. It only says: "this block is step N of
  the path; see `LEARNING-PATH.md`".

For the complete map of levels and capstones, read
[curriculum/CURRICULUM.md](curriculum/CURRICULUM.md) next.
