# Level 0 — NestJS foundations and measurement

> **Goal**: build a clean API, test it, containerize it, deploy it, and
> **measure** it. At the end, you can say "at X requests per second, the
> bottleneck is Y, with p95 = Z" — with numbers, not an impression.

Level 0 is not an exhaustive NestJS course. It is the minimum foundation so that
the following levels are not framework exercises.

## The exit gate

You pass level 0 when you can show:

- a modular NestJS API that starts with a validated configuration;
- PostgreSQL, a schema versioned by `up` / `down` migrations;
- authentication and multi-tenant isolation proven by tests;
- unit, integration, end-to-end and contract tests;
- JSON logs, Prometheus metrics and correlation traces;
- a multi-stage Docker image and a compose deployment with rollback;
- a reproducible load test and a **named bottleneck with numbers**.

## What you will learn

| Chapter | Content |
|---|---|
| [01 — Foundations](golden-thread/01-nestjs-foundations.md) | NestJS modules, validated configuration, DTOs, RFC 9457 errors, JSON logs, health probes, PostgreSQL, migrations, `tasks` domain, tests |
| [02 — Observability and first baseline](golden-thread/02-observability-and-first-baseline.md) | `/metrics` metrics, `traceparent` traces, first load scenario, reproducibility |
| [03 — Measuring by load steps](golden-thread/03-measuring-by-load-steps.md) | 40/80/160 req/s load steps, client latency versus server latency, finding the knee |
| [04 — Authentication and isolation](golden-thread/04-auth-and-isolation.md) | Argon2id, short JWT, opaque refresh with rotation, workspaces, guards, `401`/`403`/`404` denials |
| [05 — Contract, CI and deployment](golden-thread/05-contract-ci-deployment.md) | OpenAPI 3.1, contract tests, CI, compose deployment, rollback, final measurement |
| [06 — Containerized measurement](golden-thread/06-containerized-measurement.md) | Measurement within real limits (`cpus: 2`, `mem_limit: 2g`) and what it confirmed |

The chapters above live in [golden-thread/](golden-thread/). Four blocks
accompany them:

- [design/](design/README.md) — the design method in ten sheets (01 to 10) and
  their fill-in templates: preliminary study, specifications, relational model,
  UML/C4, DDD, database choice, security, hosting, tests and the complete
  dossier;
- [nestjs/](nestjs/README.md) — the progressive NestJS course, from A01 to C02;
- [exercices/](exercices/README.md) — the ten system design exercises;
- [projet-01/](projet-01/README.md) — the capstone project: a URL shortener.

## The results in brief

All the campaigns below were run on a **shared lab machine** (8 processors,
about 24 GiB of RAM), on **December 8, 2026** with Node.js 24.22.1 and
PostgreSQL 18.7, unless otherwise noted. The load generator ran on the same
machine. Raw logs are not published; the chapters give the commands to redo each
campaign.

| Campaign | Load | Main result |
|---|---|---|
| Baseline v0 | 500 tasks, 20 req/s plateau for 60 s | 949 requests, 0 errors, throughput 15.81 req/s, p50 11.7 ms, p95 88.5 ms, p99 253 ms, API CPU 14.7% of one core |
| Knee (host) | 40 / 80 / 160 req/s, 20 s per load step | No knee between 40 and 160 req/s; at 160 req/s, API CPU 0.51 core, DB CPU 0.24, pool at 10 connections lightly used |
| Cost of auth | hash and login | Argon2id hash p50 35–41 ms, login p50 60–64 ms, 0 errors |
| Final knee (authenticated) | 40 / 80 / 160 req/s | Knee between 40 and 80 req/s; at 160 req/s, 10–11% of server requests beyond 500 ms |
| Containerized knee | 40 / 80 / 160 req/s, 500 tasks | 200 everywhere, 0 errors; p50 8.1 / 10.7 / 11.5 ms; API CPU 0.24 / 0.44 / 0.54 core |

The first publication of N0 did not include the containerized measurement; it
was redone later, during step 0 of level 1, with the real limits. Chapter 06
recounts this addition and what the follow-up confirmed at 150, 300 and 500
virtual users.

## How to read this level

You can read the chapters in order, then choose your entry point:

- you are starting with NestJS: begin with
  [nestjs/](nestjs/README.md);
- you want to learn design before coding: begin with
  [design/](design/README.md);
- you want to measure right away: read chapters 01 to 06 and run
  [atlas-core](../atlas-core/README.md).

Each chapter follows the same loop:

1. the **problem** observed or anticipated;
2. the **smallest building block** that fixes it;
3. the **proof**: a test, a measurement, an exact command;
4. what we do **not** do yet, and why.

The exercises are in the chapter, at the end. Answer with numbers.

## Run the code

The full code is in [../atlas-core/](../atlas-core/README.md). The shortest
path:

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
