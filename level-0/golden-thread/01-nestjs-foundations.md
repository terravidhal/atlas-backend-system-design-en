# 01 — Foundations: the skeleton of `atlas-core`

<!-- parcours-nav:start -->
> **You are here: step 41 of 47 in the path.** Block: Golden thread, chapter 01.
> **Difficulty: medium** — database or Docker.
<!-- parcours-nav:end -->

<!-- parcours-warning -->
> **Careful — heavier part.** This chapter needs PostgreSQL 18, or Docker, or the embedded PostgreSQL provided. Allow 8 GB of memory to be comfortable. On a weak machine, use GitHub Codespaces (2 cores, 8 GB by default). Details and limits: [docs/BEFORE-YOU-START.md](../../docs/BEFORE-YOU-START.md).
<!-- /parcours-warning -->

> **Weeks 1 and 2.** This chapter builds the foundation: a NestJS application
> split into modules, a validated configuration, a single error format,
> correlated logs, PostgreSQL and a first business domain. No load measurement
> here: the baseline comes in the next chapter.

## 1. The goal

Level 0 targets a single skill: **build and measure a clean API**. Weeks 1 and 2
lay the foundations:

- a modular NestJS application;
- a configuration validated at startup;
- input validation and a single error format;
- JSON logs with a correlation identifier;
- liveness and readiness probes;
- PostgreSQL, a schema versioned by migration;
- a first business domain: **tasks**;
- unit, integration and end-to-end tests.

What is **not** in this batch: authentication, multi-tenant, cache, message
queue, search. Each will arrive when a measurement shows it is missing.

## 2. The golden thread and the domain choice

The golden thread is a **multi-tenant task management SaaS**: workspaces,
projects, tasks, comments, notifications. To start, we take only **the task**.

Why the task?

- it is the smallest object with a real lifecycle (create, read, update,
  delete);
- it has simple but real invariants (non-empty title, bounded length, allowed
  status);
- it lets us prove the full chain **HTTP → domain → SQL → HTTP** without
  introducing authentication or tenant isolation;
- it will stay at the center of the following steps (index, cache, search,
  replicas, queues, sharding).

Multi-tenancy is not forgotten: it will be a **building block** added later,
with its own justification and its own isolation tests.

## 3. The building blocks, one by one

The rule: **start simple, measure, find the bottleneck, add the smallest
building block, measure again**. Here is each building block with the problem it
solves.

### 3.1 NestJS modules — `config`, `database`, `tasks`, `health`

**Problem.** A NestJS project that grows quickly becomes a set of controllers
calling the database directly. Boundaries disappear, and nobody knows anymore
who is allowed to read what.

**Smallest building block.** One module per responsibility:

- `config`: read and validate the environment, wire the pipe and the filter;
- `database`: the TypeORM connection and the persistence entity;
- `tasks`: domain, service, controller, SQL adapter;
- `health`: the probes.

The `tasks` module owns the `tasks` table. Any other module that needs a task
must go through its service, never read its table.

**Proof.** End-to-end tests call the real routes; integration uses the real
repository; the domain depends on neither Nest nor TypeORM and is tested on its
own.

### 3.2 Validated configuration — fail at startup

**Problem.** A missing or misspelled variable must not produce a half-configured
application that crashes on the first request.

**Smallest building block.** A `class-validator` schema in
`src/config/environment.ts`, wired to `ConfigModule.forRoot({ validate })`.
`DATABASE_URL` is mandatory, `PORT` is bounded, `NODE_ENV` only accepts
`development`, `test`, `production`. A `.env.example` documents everything; no
real `.env` is versioned.

**Proof.** `src/config/environment.spec.ts` checks the nominal case, the missing
value, the malformed URL, the wrong protocol, the out-of-range port and the
invalid boolean.

### 3.3 Input validation — reject at the edge

**Problem.** A typo in a request body must be rejected with a clear message, not
silently ignored.

**Smallest building block.** DTOs (`CreateTaskDto`, `UpdateTaskDto`,
`ListTasksDto`) and a global `ValidationPipe` with `whitelist` and
`forbidNonWhitelisted`. An unknown field produces a `400`, not a misleading
success.

**Proof.** End-to-end tests: empty title → `400`, unknown field → `400`,
out-of-range pagination → `400`, non-UUID identifier → `400`.

### 3.4 RFC 9457 errors — a single format

**Problem.** An API that sometimes returns `{ message }`, sometimes a string,
sometimes HTML makes debugging and support impossible.

**Smallest building block.** A global filter (`HttpExceptionFilter`) that always
produces `application/problem+json` with `type`, `title`, `status`, `detail`,
`instance`, and an `errors` extension for validation. An unknown error becomes a
neutral `500`; the technical detail stays in the server logs.

**Proof.** Unit tests on `buildProblem` and on `catch` (a `500` is logged with
`requestId`, a `4xx` is not), plus end-to-end tests on the responses.

### 3.5 JSON logs and correlation identifier

**Problem.** Without a request identifier, a user complaint cannot be linked to
a log line.

**Smallest building block.** A `JsonLogger` for application logs, and an access
middleware that:

- reuses a reasonable incoming `X-Request-Id`, otherwise generates one;
- returns it to the client in the header;
- writes one JSON line per request (`method`, `path`, `status`, `durationMs`,
  `requestId`).

The body, headers and cookies are **never** logged.

**Proof.** An end-to-end test sends `X-Request-Id: test-request-id` and checks
that it is returned.

### 3.6 Liveness and readiness probes

**Problem.** An orchestrator must know whether the process is listening, and
whether the instance can actually read the database before sending it traffic.

**Smallest building block.** `GET /health` touches nothing (liveness). `GET
/health/ready` runs `SELECT 1` (readiness) and returns an RFC 9457 `503` if the
database does not respond.

**Proof.** Unit tests of the service (success, failure, non-`Error` rejection)
and end-to-end tests of both routes against a real database.

### 3.7 PostgreSQL and migrations

**Problem.** The schema must be explicit, versioned and reproducible.
`synchronize: true` in production is an incident waiting to happen.

**Smallest building block.** TypeORM with `synchronize: false`, a persistence
entity separate from the domain, and a `1765000000000-CreateTasksTable`
migration that creates the `tasks` table, the `chk_tasks_status` constraint and
the `idx_tasks_created_at` index.

**Proof.** Integration tests apply the real migration, insert real rows, and
check that the constraint rejects an invalid status.

### 3.8 The `tasks` domain

**Problem.** Rules must not be scattered between the controller and SQL.

**Smallest building block.** A `Task` class with no dependency on Nest or
TypeORM:

- `Task.create` generates the UUID and dates, sets the status to `todo`;
- the title is trimmed and bounded (1 to 200 characters);
- the description is trimmed, empty becomes `null`, bounded to 5,000 characters;
- `update` modifies the fields and advances `updatedAt`.

A `TaskRepository` port separates the domain from the database. The
`TypeOrmTaskRepository` adapter is the only one that knows the table.

**Proof.** `task.spec.ts` covers the invariants; `tasks.service.spec.ts` covers
the use cases with a fake repository; integration covers the real SQL.

## 4. Data model and migration

```mermaid
erDiagram
    TASKS {
        uuid id PK
        varchar(200) title
        text description "null"
        varchar(20) status "todo | in_progress | done"
        timestamptz created_at
        timestamptz updated_at
    }
```

| Constraint | Role |
|---|---|
| `pk_tasks` | UUID identifier provided by the domain |
| `chk_tasks_status` | only `todo`, `in_progress`, `done` are accepted |
| `idx_tasks_created_at` | serves the list sorted from newest to oldest |

The migration is reversible (`down` drops the index then the table). The schema
is never modified by `synchronize`.

## 5. HTTP contract

| Method | Route | Success | Expected errors |
|---|---|---|---|
| `GET` | `/health` | `200` | — |
| `GET` | `/health/ready` | `200` | `503` if the database does not respond |
| `POST` | `/tasks` | `201` | `400` |
| `GET` | `/tasks?page=&limit=&status=` | `200` | `400` |
| `GET` | `/tasks/:id` | `200` | `400` (invalid UUID), `404` |
| `PATCH` | `/tasks/:id` | `200` | `400`, `404` |
| `DELETE` | `/tasks/:id` | `204` | `400`, `404` |

All errors have the form:

```json
{
  "type": "https://atlas-core.dev/problems/task-not-found",
  "title": "Task not found",
  "status": 404,
  "detail": "No task exists with id ....",
  "instance": "/tasks/...."
}
```

## 6. The tests

At the end of weeks 1 and 2, the pyramid counts **77 green tests**:

| Suite | Files | Tests | Proof |
|---|---:|---:|---|
| Unit | 9 | 54 | Domain invariants, service, configuration, errors, health |
| Integration | 1 | 7 | Real migration, real database, real SQL constraint |
| End-to-end | 3 | 16 | Real HTTP routes with supertest, real database |

Integration and end-to-end tests start a **real PostgreSQL database**. A test
that mocks the database proves nothing about migrations, transactions or
constraints.

## 7. Commands

```bash
cd atlas-core
npm ci
npm run lint
npm run typecheck
npm run build
npm test
```

To explore the API by hand:

```bash
npm run db:start
npm run migration:run
npm run start:dev

curl -s http://127.0.0.1:3000/health
curl -s http://127.0.0.1:3000/health/ready
curl -s -X POST http://127.0.0.1:3000/tasks \
  -H 'Content-Type: application/json' \
  -d '{"title":"Measure before optimizing"}'
```

## 8. Security on a shared lab machine

- ports on `127.0.0.1` only for databases and demos;
- no secret in the repository: only `.env.example` is versioned;
- the credentials in `.env.example` are local test values;
- tests clean up their database and write nothing outside the project.

## 9. Exercises

Answer with numbers or file names, not impressions.

1. Why does the `tasks` module own its table, and why must another module not
   read it directly?
2. What happens if `DATABASE_URL` is missing at startup? Where is this tested?
3. `findAndCount` runs two SQL queries. Which ones? How can you check this
   without modifying the code?
4. Why is a `500` logged while a `400` is not?
5. Which test proves that an unknown field is rejected?

## 10. What's next

The foundation responds quickly, but we do not know **how quickly**. Chapter 02
adds metrics, traces and the first baseline.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [Golden thread block guide](GUIDE.md) · **Next step:** [02 — Observability and first baseline](02-observability-and-first-baseline.md)
<!-- parcours-nav-footer:end -->
