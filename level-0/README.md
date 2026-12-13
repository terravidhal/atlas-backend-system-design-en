# Level 0 — NestJS foundations and measurement

> **Goal**: build a clean API, test it, containerize it, deploy it, and
> **measure** it. At the end, you can say "at X requests per second, the
> bottleneck is Y, with p95 = Z" — with numbers, not an impression.

Level 0 contains five blocks, about **425,000 words** in total. The six
golden-thread chapters are the visible part (about 2.4 % of the text); the NestJS
course, the design method, the exercises and projet 01 are the other blocks, and
they represent most of the work.

The reading order is unique: it is described in [LEARNING-PATH.md](../LEARNING-PATH.md).
This README does not propose another path; it only says which step each block is.

## The exit gate

You pass level 0 when you can show:

- a modular NestJS API that starts with a validated configuration;
- PostgreSQL, a schema versioned by `up` / `down` migrations;
- authentication and multi-tenant isolation proven by tests;
- unit, integration, end-to-end and contract tests;
- JSON logs, Prometheus metrics and correlation traces;
- a multi-stage Docker image and a compose deployment with rollback;
- a reproducible load test and a **named bottleneck with numbers**.

## The five blocks of level 0

| Block | Path | `.md` volume | Role |
|---|---|---:|---|
| Golden thread | [golden-thread/GUIDE.md](golden-thread/GUIDE.md) | about 10,000 words | six chapters that build `atlas-core` |
| NestJS course | [nestjs/](nestjs/README.md) | about 275,000 words | progressive course A01 to C02 |
| Design | [design/GUIDE.md](design/GUIDE.md) | about 81,000 words | ten sheets and ten templates |
| Exercises | [exercices/GUIDE.md](exercices/GUIDE.md) | about 47,000 words | ten design exercises |
| Projet 01 | [projet-01/GUIDE.md](projet-01/GUIDE.md) | about 10,000 words | first complete project |

These volumes are orders of magnitude for the Markdown files, excluding
`node_modules`. They show the real size of the level: the golden thread is not the
whole level.

## Prerequisites by block

| Part | Node | Other prerequisites |
|---|---|---|
| `level-0/nestjs/` (A01 to C02) | 26.14.0 recommended; minimum 22.22.3 | npm |
| `level-0/design/` and `level-0/exercices/` | none | read-only |
| `level-0/projet-01/` | 24.22.1, aligned with `atlas-core` | npm; PGlite for the tests |
| `level-0/golden-thread/` and `atlas-core/` | 24.22.1; minimum 24.7 | PostgreSQL 18, optional Docker, optional k6 |

Before installing anything, read [../docs/BEFORE-YOU-START.md](../docs/BEFORE-YOU-START.md).

## The golden thread, chapter by chapter

| Chapter | Content |
|---|---|
| [01 — Foundations](golden-thread/01-nestjs-foundations.md) | NestJS modules, validated configuration, DTOs, RFC 9457 errors, JSON logs, health probes, PostgreSQL, migrations, `tasks` domain, tests |
| [02 — Observability and first baseline](golden-thread/02-observability-and-first-baseline.md) | `/metrics` metrics, `traceparent` traces, first load scenario, reproducibility |
| [03 — Measuring by load steps](golden-thread/03-measuring-by-load-steps.md) | 40/80/160 req/s load steps, client latency versus server latency, finding the knee |
| [04 — Authentication and isolation](golden-thread/04-auth-and-isolation.md) | Argon2id, short JWT, opaque refresh with rotation, workspaces, guards, `401`/`403`/`404` denials |
| [05 — Contract, CI and deployment](golden-thread/05-contract-ci-deployment.md) | OpenAPI 3.1, contract tests, CI, compose deployment, rollback, final measurement |
| [06 — Containerized measurement](golden-thread/06-containerized-measurement.md) | Measurement within real limits (`cpus: 2`, `mem_limit: 2g`) and what it confirmed |

## The other blocks

- [design/](design/README.md) — the design method in ten sheets (01 to 10) and
  their fill-in templates: preliminary study, specifications, relational model,
  UML/C4, DDD, database choice, security, hosting, tests and the complete
  dossier.
- [nestjs/](nestjs/README.md) — the progressive NestJS course, in three series:
  A01 to A05, B01 to B12, C01 and C02.
- [exercices/](exercices/README.md) — ten timed design exercises, to do after the
  method.
- [projet-01/](projet-01/README.md) — the first complete project: design and API
  of a URL shortener.

## The results in brief

All the campaigns below were run on a **shared lab machine** (8 processors, about
24 GiB of RAM), on **December 8, 2026** with Node.js 24.22.1 and PostgreSQL 18.7,
unless otherwise noted. The load generator ran on the same machine. Raw logs are
not published; the chapters give the commands to redo each campaign.

| Campaign | Load | Main result |
|---|---|---|
| Baseline v0 | 500 tasks, 20 req/s plateau for 60 s | 949 requests, 0 errors, throughput 15.81 req/s, p50 11.7 ms, p95 88.5 ms, p99 253 ms, API CPU 14.7 % of one core |
| Knee (host) | 40 / 80 / 160 req/s, 20 s per load step | No knee between 40 and 160 req/s; at 160 req/s, API CPU 0.51 core, DB CPU 0.24, pool at 10 connections lightly used |
| Cost of auth | hash and login | Argon2id hash p50 35–41 ms, login p50 60–64 ms, 0 errors |
| Final knee (authenticated) | 40 / 80 / 160 req/s | Knee between 40 and 80 req/s; at 160 req/s, 10–11 % of server requests beyond 500 ms |
| Containerized knee | 40 / 80 / 160 req/s, 500 tasks | 200 everywhere, 0 errors; p50 8.1 / 10.7 / 11.5 ms; API CPU 0.24 / 0.44 / 0.54 core |

The first publication of N0 did not include the containerized measurement; it was
redone later, during step 0 of level 1, with the real limits. The results at 150,
300 and 500 virtual users belong to level 1 and are told in
[`level-1/00-step-0-one-machine.md`](../level-1/00-step-0-one-machine.md). Chapter
06 stops at the level 0 measurement and points to that extract for the follow-up.

## How to read this level

The official order is in [LEARNING-PATH.md](../LEARNING-PATH.md). This README
does not propose another entry point: it only says which step each block is.

Each golden-thread chapter follows the same loop:

1. the **problem** observed or anticipated;
2. the **smallest building block** that fixes it;
3. the **proof**: a test, a measurement, an exact command;
4. what we do **not** do yet, and why.

The design exercises are in [exercices/](exercices/README.md); each golden-thread
chapter keeps its own measurement questions at the end.

## Run the code

The full code is in [../atlas-core/](../atlas-core/README.md). The shortest path:

```bash
cd atlas-core
cp .env.example .env
npm ci
npm run db:start
npm run migration:run
npm run start:dev
```

Then, in another terminal:

```bash
curl -s http://127.0.0.1:3000/health/ready
npm test
```

The credentials in `.env.example` are local test values. Never publish a real
secret.

## What is not in level 0

Cache, read replica, message queue, search, sharding and microservices do not
appear here. No measurement in level 0 justifies them. They will come in level
1, each after a measurement that shows the bottleneck it fixes.
