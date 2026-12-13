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

The repository is written for junior developers who already know how to program
and want to become senior in backend architecture.

## The levels

| Level | Content | Status |
|---|---|---|
| **N0** | NestJS foundations, PostgreSQL, auth, tests, observability, deployment, first measurement | **published** |
| **N1** | The `atlas-core` golden thread: the same application, ten measured steps | **in progress** |
| **N2** | Capstones inspired by real systems (e-commerce, ride-hailing, streaming, chat, payments, search…) | **coming soon** |
| **N3** | Very large-scale synthesis: SLO, cost, security, game day | **coming soon** |
| **N4** | Teaching: a learning site built on the repositories | **coming soon** |

Each level is published when its evidence holds up: the code compiles, the tests
pass, and every numerical claim is dated and reproducible.

## How to read

1. Start with [level-0/README.md](level-0/README.md).
2. Read the full curriculum in [curriculum/CURRICULUM.md](curriculum/CURRICULUM.md).
3. For the code and how to get started, go to [atlas-core/README.md](atlas-core/README.md).
4. To understand how future levels will be added, read
   [docs/STRUCTURE.md](docs/STRUCTURE.md).

The curriculum also relies on:

- [curriculum/CATALOG.md](curriculum/CATALOG.md) — architecture patterns;
- [curriculum/REAL-WORLD-CASES.md](curriculum/REAL-WORLD-CASES.md) — real company cases;
- [curriculum/LAB.md](curriculum/LAB.md) — the toolbox to simulate and measure;
- [curriculum/SOURCES.md](curriculum/SOURCES.md) — verified sources;
- [curriculum/METHOD.md](curriculum/METHOD.md) — the learning method.

## Prerequisites

- **Node.js 24.7 or newer** (the project uses `node:crypto` for Argon2id).
- **npm** (the repository provides a `package-lock.json`).
- **PostgreSQL 18**: either through the local package, through the bundled
  disposable server (`npm run db:start`), or through Docker.
- **Docker**: optional, for the containerized demo and local deployment.
- **k6**: optional. The `load/*.mjs` scripts provide a Node runner that follows
  the same scenario when `k6` is not installed.
- **Git** and a terminal.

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
README.md            this page
CHANGELOG.md         the history of published versions
CONTRIBUTING.md      how to propose a fix
LICENSE              MIT license for the code
LICENSE-docs         CC BY 4.0 license for the text
docs/STRUCTURE.md    how future levels will be added
curriculum/          the curriculum, patterns, real-world cases, lab, sources
level-0/             the level 0 course, chapter by chapter
  golden-thread/     the six chapters that follow atlas-core
  design/            the design method (01 to 10) and its templates
  nestjs/            the NestJS course, chapters A01 to C02
  exercices/         the ten system design exercises
  projet-01/         the capstone project (URL shortener)
atlas-core/          the golden thread code (NestJS + PostgreSQL)
scripts/             verification tools (Markdown links)
.github/workflows/   CI (lint, typecheck, tests, build, image, compose, links)
```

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
