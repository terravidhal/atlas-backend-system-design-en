<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/atlas-logo-blanc.svg">
    <img src="docs/assets/atlas-logo.svg" alt="Atlas" width="320">
  </picture>
</p>

# Atlas — backend system design

This is the English edition. The original course is written in French.

[![Language: English](https://img.shields.io/badge/language-English-0055A4)](README.md) [![French version](https://img.shields.io/badge/French%20version-available-lightgrey)](https://github.com/terravidhal/atlas-backend-system-design-fr) [![Code: MIT](https://img.shields.io/badge/code-MIT-green)](LICENSE) [![Docs: CC BY 4.0](https://img.shields.io/badge/docs-CC%20BY%204.0-blue)](LICENSE-docs) [![GitHub stars](https://img.shields.io/github/stars/terravidhal/atlas-backend-system-design-en?style=social)](https://github.com/terravidhal/atlas-backend-system-design-en/stargazers)

> 🇫🇷 *A French version is also available: [atlas-backend-system-design-fr](https://github.com/terravidhal/atlas-backend-system-design-fr).*

> ⭐ **If Atlas helps you, star the repository.** It is free, it keeps us going, and it helps other developers find it.


Atlas is a public repository for learning **backend system design** by building
and **measuring**. You start from a small NestJS + PostgreSQL API, make it grow,
and each building block only comes in if a measurement shows it is necessary.

> **The method**: measure → name the bottleneck → add the smallest building
> block → measure again. A building block without a measurement is debt, not
> architecture.

> **Just starting out and want to begin?** Open [LEARNING-PATH.md](LEARNING-PATH.md).
> It gives the first step and the exact file to open. If you do not know what to
> install, read [docs/BEFORE-YOU-START.md](docs/BEFORE-YOU-START.md) first.

The repository is written for junior developers who already know how to program
and want to become senior in backend architecture.

## The levels

| Level | Content | Status |
|---|---|---|
| **N0** | NestJS foundations, PostgreSQL, auth, tests, observability, deployment, first measurement | **published** |
| **N1** | The next leg of the `atlas-core` golden thread: the same application, eleven measured steps (0 to 10) | **in preparation** |
| **N2** | Capstones inspired by real systems (e-commerce, ride-hailing, streaming, chat, payments, search…) | **coming soon** |
| **N3** | Very large-scale synthesis: SLO, cost, security, game day | **coming soon** |
| **N4** | Teaching: a learning site built on the repositories | **coming soon** |

Each level is published when its evidence holds up: the code compiles, the tests
pass, and every numerical claim is dated and reproducible.

## Level 0 in five blocks

| Block | Path | File to open | Difficulty | `.md` volume | Role |
|---|---|---|---|---:|---|
| Golden thread | [level-0/golden-thread/](level-0/golden-thread) | [GUIDE.md](level-0/golden-thread/GUIDE.md) | heavy | about 10,000 words | six chapters that build and measure `atlas-core` |
| NestJS course | [level-0/nestjs/](level-0/nestjs/README.md) | [README.md](level-0/nestjs/README.md) | light to medium | about 275,000 words | progressive course A01 to C02 |
| Design | [level-0/design/](level-0/design/README.md) | [GUIDE.md](level-0/design/GUIDE.md) | light | about 81,000 words | ten sheets and ten templates |
| Exercises | [level-0/exercices/](level-0/exercices/README.md) | [GUIDE.md](level-0/exercices/GUIDE.md) | light | about 47,000 words | ten timed design exercises |
| Projet 01 | [level-0/projet-01/](level-0/projet-01/README.md) | [GUIDE.md](level-0/projet-01/GUIDE.md) | medium | about 10,000 words | first complete project |

The **difficulty** is about the machine, not the intellectual level: **light** =
Node only or read-only; **medium** = database or Docker; **heavy** = powerful
machine or load measurement.

Always open the **file to open**: it is the single entry point of the block, and
it tells you what to read next, in order. A heavy part needs more than Node
(PostgreSQL, Docker, or 4 cores and 8 GB); the alternative is GitHub Codespaces.
Details are in [LEARNING-PATH.md](LEARNING-PATH.md) and
[docs/BEFORE-YOU-START.md](docs/BEFORE-YOU-START.md).

Level 0 is about **425,000 words**: the six golden-thread chapters account for
about 2.4 % of the total. The NestJS course, the design method, the exercises and
projet 01 make up most of the work.

The same "Equipment lending" case serves first as a design model
([design/10](level-0/design/10-complete-design-dossier.md)) and then as an
implementation project (B01 to B12). The URL shortener comes back three times,
with three goals: [exercise 01](level-0/exercices/01-url-shortener.md) (timed
design), [projet-01](level-0/projet-01/README.md) (simple delivery in direct SQL)
and [C02](level-0/nestjs/C02-revision-raccourcisseur/README.md) (advanced review
with TypeORM, auth and Docker).

## Where to start

The official path is [LEARNING-PATH.md](LEARNING-PATH.md). It is **the single
reading order**; the block READMEs only say which step they belong to. Each step
gives the **exact file to open**. At the top of each file you see "You are here:
step X of 47"; at the bottom, the link to the next step.

Before you install anything, read
[docs/BEFORE-YOU-START.md](docs/BEFORE-YOU-START.md): it says what to install per
block, which machine to choose, and how to fetch only the folder you need.

It gives a linear path for a NestJS beginner — A01 to A05, then design 01 to 10,
exercises 01 to 10, B01 to B12, C01/C02, `projet-01`, and finally golden-thread
chapters 01 to 06 with `atlas-core` — and explicit shortcuts for more advanced
profiles. Each shortcut says what is skipped and what remains mandatory.

The complete curriculum describes the map of the levels and capstones:
[curriculum/CURRICULUM.md](curriculum/CURRICULUM.md). It does not replace the
reading order.

The curriculum also relies on:

- [curriculum/CATALOG.md](curriculum/CATALOG.md) — architecture patterns;
- [curriculum/REAL-WORLD-CASES.md](curriculum/REAL-WORLD-CASES.md) — real company cases;
- [curriculum/LAB.md](curriculum/LAB.md) — the toolbox to simulate and measure;
- [curriculum/SOURCES.md](curriculum/SOURCES.md) — verified sources;
- [curriculum/METHOD.md](curriculum/METHOD.md) — the learning method.

To understand how the following levels will be added, read
[docs/STRUCTURE.md](docs/STRUCTURE.md). For the publication procedure, with the
control commands, read [docs/PUBLISHING-A-LEVEL.md](docs/PUBLISHING-A-LEVEL.md).

## Prerequisites

Two Node versions coexist, one per part. Do not mix them.

| Part | Node | Other prerequisites |
|---|---|---|
| `level-0/nestjs/` (A01 to C02) | 26.14.0 recommended; minimum 22.22.3 | npm |
| `level-0/design/` and `level-0/exercices/` | none | read-only |
| `level-0/projet-01/` | 24.22.1, aligned with `atlas-core` | npm; PGlite for the tests |
| `level-0/golden-thread/` and `atlas-core/` | 24.22.1; minimum 24.7 | PostgreSQL 18, optional Docker, optional k6 |

The NestJS course and the golden thread do not share the same base: the A/B/C
chapters are tested with Node 26, while `atlas-core` and `projet-01` use Node 24.
The complete table is also in [LEARNING-PATH.md](LEARNING-PATH.md).

## Run the project

From the repository root:

```bash
cd atlas-core
cp .env.example .env
npm ci
npm run db:start          # disposable PostgreSQL, or your own database
npm run migration:run
npm run start:dev
```

Check that the API responds:

```bash
curl -s http://127.0.0.1:3000/health
curl -s http://127.0.0.1:3000/health/ready
```

Then run the tests:

```bash
npm test
```

Containerized variant (PostgreSQL + API):

```bash
cd atlas-core
cp .env.example .env
docker compose -p atlas-core up -d --build --wait
curl -s http://127.0.0.1:3000/health/ready
docker compose -p atlas-core down -v
```

All credentials in `.env.example` are **local test values**. The `.env` file is
ignored by Git; only `.env.example` is versioned. No real secret should ever
enter the repository.

## What the repository contains

```text
README.md              this page
LEARNING-PATH.md       the single reading order, beginner and advanced profiles
CHANGELOG.md           the history of published versions
CONTRIBUTING.md        how to propose a fix
LICENSE                MIT license for the code
LICENSE-docs           CC BY 4.0 license for the text
docs/STRUCTURE.md      how the following levels will be added
docs/PUBLISHING-A-LEVEL.md  the publication checklist for a level, FR then EN
docs/BEFORE-YOU-START.md  what to install, which machine, how to fetch the project
curriculum/            the curriculum, patterns, real-world cases, lab, sources
level-0/               level 0, in five blocks
  golden-thread/       six chapters that build and measure atlas-core
  nestjs/              the progressive NestJS course A01 to C02
  design/              ten design sheets (01 to 10) and their templates
  exercices/           ten timed design exercises
  projet-01/           the first complete project, a URL shortener
level-1/               level 1, in preparation
atlas-core/            the golden-thread code (NestJS + PostgreSQL)
scripts/               verification tools (Markdown links, chapter discovery)
.github/workflows/     CI (atlas-core, chapters, projet-01 and links)
```

Level 0 is the largest block of text in the repository: about 425,000 words. The
six visible golden-thread chapters account for about 2.4 % of those words; the
NestJS course, the design method, the exercises and the project complete the
level.

## Support Atlas

Atlas is free and will stay free. To help us keep going:

- ⭐ **star the repository** (the **Star** button at the top right);
- share it with a developer who wants to grow in backend architecture;
- report a mistake or suggest a reproducible measurement (see [Contributing](CONTRIBUTING.md)).

## Contributing

Fixes, questions and reproducible measurements are welcome. Read
[CONTRIBUTING.md](CONTRIBUTING.md) before opening a proposal.

## License

- The **code** is under the MIT license: see [LICENSE](LICENSE).
- The **text** is under the Creative Commons Attribution 4.0 International
  license (CC BY 4.0): see [LICENSE-docs](LICENSE-docs).
