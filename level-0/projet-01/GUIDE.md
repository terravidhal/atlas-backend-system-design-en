# Project 01 guide

<!-- parcours-nav:start -->
> **You are here: step 40 of 47 in the path.** Block: Project 01, entry guide.
> **Difficulty: medium** — PostgreSQL to run the API.
<!-- parcours-nav:end -->

This block is **step 6** of the path: the first complete project. It is a URL
shortener. You design first, then you code the API.

## Before you start

> **Careful — medium part.** The tests run without Docker and without
> PostgreSQL: they use PGlite. To run the API for real, you need PostgreSQL 18.
> Node 24.22.1 is the version of the project. On a weak machine, use GitHub
> Codespaces. Details: [docs/BEFORE-YOU-START.md](../../docs/BEFORE-YOU-START.md).

## What you read, in this order

1. [README.md](README.md) — the project frame, routes and key figures.
2. [docs/00-project.md](docs/00-project.md) — goal and scope.
3. [docs/01-requirements.md](docs/01-requirements.md) — requirements.
4. [docs/02-estimates.md](docs/02-estimates.md) — estimates.
5. [openapi.yaml](openapi.yaml) — the API contract.
6. [docs/04-data-model.md](docs/04-data-model.md) — the data model.
7. [docs/05-architecture.md](docs/05-architecture.md) — architecture and flows.
8. [docs/adr/README.md](docs/adr/README.md) — the structural decisions.
9. [docs/07-implementation.md](docs/07-implementation.md) — implementation.
10. [docs/08-tests.md](docs/08-tests.md) — tests.
11. [api/README.md](api/README.md) — how to run the API.

Steps 9 and 10 of the project (observability, scaling) remain to be done. The
project README says so.

## Quick start

```bash
cd api
npm ci
npm run build
npm test
```

The tests need neither Docker nor PostgreSQL. To run the API with a real
database, read [api/README.md](api/README.md).

## After this block

Go to step 7, the [Golden thread block](../golden-thread/GUIDE.md).

<!-- parcours-nav-footer:start -->
---

**Previous step:** [C02 — Final review: the URL shortener](../nestjs/C02-revision-raccourcisseur/GUIDE.md) · **Next step:** [01 — Foundations: the skeleton of `atlas-core`](../golden-thread/01-nestjs-foundations.md)
<!-- parcours-nav-footer:end -->
