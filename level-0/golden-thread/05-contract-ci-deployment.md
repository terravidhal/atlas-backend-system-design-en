# 05 — Contract, CI and verified deployment

<!-- parcours-nav:start -->
> **You are here: step 45 of 47 in the path.** Block: Golden thread, chapter 05.
> **Difficulty: heavy** — powerful machine or load measurement.
<!-- parcours-nav:end -->

<!-- parcours-warning -->
> **Careful — heavy part.** This chapter runs load measurements. It needs Node 24.22.1, PostgreSQL 18, and headroom: 4 cores and 8 GB of memory are recommended. The free GitHub Codespaces machine (2 cores, 8 GB) is enough to read and code, not for reliable measurements. Details: [docs/BEFORE-YOU-START.md](../../docs/BEFORE-YOU-START.md).
<!-- /parcours-warning -->

> **Week 6.** The previous weeks built an API that works, is tested and is
> measured. Three things were missing to pass the level 0 gate: an **explicit
> contract** for clients, an **integration chain** that verifies everything
> automatically, and a **deployment replayed end to end** (migration,
> healthcheck, rollback).

## 1. What the week had to answer

| Question | Answer |
|---|---|
| Where is the contract a client reads? | `openapi.yaml`, OpenAPI **3.1.0**, 13 paths, versioned. |
| How do you know the contract does not lie? | **Contract tests** call the real routes and validate each response against the document. |
| Does a change break anything before production? | A **CI** in three jobs: verification, scanned image, deployed compose with rollback. |
| Has the deployment really been replayed? | The compose is written and scripted; the exact command is provided so you can run it yourself. |
| Does the baseline of chapter 03 hold on the final state? | **No, not as is.** At 160 req/s, the p50 goes from ~20 ms to 39–84 ms and the server sees 10–11% of requests beyond 500 ms. |
| Is the level 0 gate passed? | Yes, technically: built, tested, contracted, containerized, deployable, measured, bottleneck named. |

## 2. The building blocks, one by one

| Building block | Problem that forces it | Smallest solution |
|---|---|---|
| `openapi.yaml` 3.1 | without a contract, each client guesses the shapes and breaks at the first change | a versioned document, generated from `contract/openapi-document.ts` |
| Contract tests | a document can lie or age | the real HTTP responses are validated against the document's schemas |
| `npm run openapi:check` | a generated YAML can be forgotten after a change | CI compares the committed file with the source and fails if it has drifted |
| CI "verify" | a regression must be seen before review | lint, typecheck, unit/integration/end-to-end/contract tests, build |
| CI "image" | an image can embed a vulnerable library | build of the `production` image, Trivy scan `HIGH,CRITICAL` |
| CI "compose" | a compose that "looks good" is not a verified compose | start, migration at boot, healthcheck, authenticated journey, rollback |
| `scripts/compose-smoke.sh` | replaying the deployment by hand is fragile | a single script, dedicated ports, cleanup guaranteed in a `trap` |
| `load/knee-final-runner.mjs` | the chapter 03 scripts target the old public route | the same 40/80/160 req/s scenario, with authentication and workspace |

What is **not** added, deliberately: permission cache, rate limiting, larger
pool, application TLS. Each needs its own measurement; the bottleneck is named
for later, it is not fixed blindly.

## 3. The OpenAPI contract

### 3.1 Where it lives

- **Source of truth**: `contract/openapi-document.ts`.
- **Versioned file**: `openapi.yaml` (OpenAPI **3.1.0**).
- **Generation**: `npm run openapi:render` (script `scripts/render-openapi.ts`).
- **Freshness check**: `npm run openapi:check`.

Writing the contract once in TypeScript avoids adding a YAML parser to the
project. The same object is used to generate the file and to validate the
responses.

### 3.2 What it describes

13 paths, all request and response schemas, the error codes and the security
scheme:

| Group | Paths |
|---|---|
| Health | `GET /health`, `GET /health/ready` |
| Observability | `GET /metrics` (Prometheus text) |
| Auth | `POST /auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `GET /auth/me` |
| Workspaces | `POST/GET /workspaces`, `GET/PATCH/DELETE /workspaces/{workspaceId}`, `GET/POST /workspaces/{workspaceId}/members` |
| Tasks | `POST/GET /workspaces/{workspaceId}/tasks`, `GET/PATCH/DELETE /workspaces/{workspaceId}/tasks/{id}` |

The security scheme is `bearerAuth` (short HS256 JWT). Errors use
`application/problem+json` (RFC 9457), as since chapter 01.

### 3.3 The contract tests

`test/contract/openapi.contract-spec.ts` starts the real application on a real
PostgreSQL database, then:

1. checks the document structure (version 3.1.0, 13 paths, `operationId`,
   declared responses, the YAML starts with `openapi: 3.1.0`);
2. calls the real routes (registration, login, `/auth/me`, refresh, logout,
   workspaces, members, tasks, `401` / `404` / `400` errors);
3. validates **each response body** against the schema read from the document.

Actual result: **5 green contract tests**, without adding a dependency.

```bash
npm run openapi:check
npm run test:contract
```

## 4. The CI

`.github/workflows/ci.yml` contains three verification jobs and one links job.

### 4.1 `verify` (Node 24 and 26 matrix)

1. `npm ci`
2. `npm run lint`
3. `npm run typecheck`
4. `npm run openapi:check`
5. `npm run test:unit`
6. `npm run test:integration` (real PostgreSQL service)
7. `npm run test:e2e`
8. `npm run test:contract`
9. `npm run build`

### 4.2 `image`

1. `docker build --target production -t atlas-core:ci .`
2. Trivy scan of the image, `HIGH,CRITICAL` severities, `ignore-unfixed`, fail if
   a fixable vulnerability is found.

### 4.3 `compose`

`sh scripts/compose-smoke.sh`: builds the image, starts PostgreSQL and the API,
waits for the healthcheck, checks that **two migrations** were applied at
startup, runs the authenticated HTTP journey, **reverts** the last migration,
checks that the `users` table has disappeared, then **re-applies** the
migrations and rechecks health.

### 4.4 `docs`

`node scripts/check-links.mjs` checks that all relative links in Markdown files
resolve, and that no link is a pure anchor.

No real secret is in the workflow: the PostgreSQL values are test values, and
`JWT_SECRET` keeps a development value.

## 5. The compose deployment, end to end

### 5.1 What is in place

- the compose starts PostgreSQL then the API (`depends_on: service_healthy`);
- `docker/entrypoint.sh` applies the compiled migrations when
  `MIGRATIONS_ON_START=true`, then `exec node dist/main.js`;
- the API container is read-only, with a non-privileged user, without privileges
  (`cap_drop: ALL`, `no-new-privileges`);
- the healthcheck calls `/health/ready`, which runs a real `SELECT 1`;
- the ports are bound to `127.0.0.1`, with `cpus: 2`, `mem_limit: 2g`,
  `restart: "no"`;
- `POSTGRES_PORT_LOCAL` avoids the development port on a shared machine.

### 5.2 Replay the deployment

From `atlas-core`, with a `.env` created from `.env.example`:

```bash
POSTGRES_PORT_LOCAL=55445 PORT_LOCAL=3100 \
  sudo sh scripts/compose-smoke.sh
```

The script:

- uses the Compose project `atlas-core-smoke` and dedicated ports
  (`127.0.0.1:3100` and `127.0.0.1:55445`);
- waits for health, checks the migrations, the authenticated journey and the
  rollback;
- removes containers and volume in a `trap`, even on failure.

For a simple demo start:

```bash
docker compose -p atlas-core up -d --build --wait
curl -s http://127.0.0.1:3000/health/ready
docker compose -p atlas-core down -v
```

### 5.3 Manual rollback

```bash
# One migration at a time, with the same image and the same configuration:
docker compose -p atlas-core run --rm --no-deps --entrypoint node api \
  ./node_modules/typeorm/cli.js migration:revert -d dist/config/data-source.js

# Then restart the API and check health:
docker compose -p atlas-core restart api
docker compose -p atlas-core exec api node docker/healthcheck.mjs
```

A migration is reverted one by one; an image is replaced by the previous tag,
then `/health/ready` is checked.

## 6. The chapter 03 baseline, replayed on the final state

### 6.1 Why a new runner

Chapter 03 measured `GET /tasks` **without authentication**. Since chapter 04,
that route no longer exists: tasks live under
`/workspaces/:workspaceId/tasks` and each call carries a token.
`load/knee-final-runner.mjs` does the same, with the authentication gate added:

- starts a disposable database, applies the **two** migrations;
- starts the compiled API, registers an account, logs in, creates a workspace;
- inserts **500 tasks** into that workspace, then `ANALYZE tasks`;
- holds **40 / 80 / 160 req/s for 20 s** each, after 8 s of warmup;
- measures the client, the API CPU, the PostgreSQL CPU, the connections and the
  **server** histogram.

### 6.2 Exact conditions

| Item | Value |
|---|---|
| Machine | 8 processors, about 24 GiB, shared |
| Node | **24.22.1** |
| Database | PostgreSQL **18.7** via `embedded-postgres` |
| API | `node dist/main.js`, `NODE_ENV=production` |
| Data | 500 tasks, one user, one workspace |
| Route | `GET /workspaces/:workspaceId/tasks?page=1&limit=20` |
| Authentication | Bearer access token on each request |
| Priority / ceiling | `nice 19`, `timeout 150 s` |
| cgroup limits | **not applied** during this campaign; chapter 06 replays the measurement in the container |
| Generator | on the same machine |

### 6.3 Results

`api`, `pg` and `gen` are fractions of a core.

| Campaign | Load step | Client p50 | Client p95 | Client p99 | Errors | API CPU | PG CPU |
|---|---:|---:|---:|---:|---:|---:|---:|
| A | 40 | 12.6 ms | 186.4 ms | 488.4 ms | 2 (network) | 0.47 | 0.19 |
| A | 80 | 55.0 ms | 889.4 ms | 1,251.7 ms | 19 (network) | 0.71 | 0.47 |
| A | 160 | 84.2 ms | 1,458.5 ms | 1,859.9 ms | 10 (network) | 0.79 | 0.65 |
| B | 40 | 13.1 ms | 210.9 ms | 357.7 ms | 0 | 0.47 | 0.26 |
| B | 80 | 21.7 ms | 1,171.9 ms | 1,756.9 ms | 0 | 0.66 | 0.33 |
| B | 160 | 39.3 ms | 1,660.5 ms | 2,099.0 ms | 0 | 0.80 | 0.60 |

The "errors" are client-side `ECONNRESET`, **never `5xx`**.

### 6.4 Server-side latency

This is the number that matters: it excludes the wait in the generator.

| Campaign | Load step | Requests | > 250 ms | > 500 ms |
|---|---:|---:|---:|---:|
| A | 40 | 798 | 1.8% | 0.5% |
| A | 80 | 1,582 | 14.9% | 4.9% |
| A | 160 | 3,302 | 23.8% | 11.1% |
| B | 40 | 800 | 1.4% | 0% |
| B | 80 | 1,600 | 5.7% | 1.5% |
| B | 160 | 3,204 | 15.9% | 10.4% |

### 6.5 Comparison with chapter 03

| Indicator at 160 req/s | Chapter 03 | Campaign A | Campaign B |
|---|---:|---:|---:|
| Client p50 | 19.9 ms | 84.2 ms | 39.3 ms |
| Client p95 | 353.5 ms | 1,458.5 ms | 1,660.5 ms |
| API CPU | 0.51 core | 0.79 | 0.80 |
| PostgreSQL CPU | 0.24 core | 0.65 | 0.60 |
| Server > 250 ms | 0.47% | 23.8% | 15.9% |
| Server > 500 ms | **0%** | **11.1%** | **10.4%** |
| API connections (max) | 10 | 10 | 10 |

At 40 req/s, the API stays fast (p50 ≈ 13 ms) and the server-side tail stays
small. Between 40 and 80 req/s, the knee appears: at 80 req/s, 1.5–4.9% of
requests take more than 500 ms **server-side**, and at 160 req/s it is 10–11%.
This is no longer a generator artifact: the server itself slows down, and the
API CPU rises to **0.8 core** while PostgreSQL rises to **0.6 core**.

## 7. The bottleneck, named

The path of an authenticated request runs **four SQL queries**:

1. `JwtAuthGuard` reloads the user by `id` (to reject a deleted account even with
   a valid token);
2. `WorkspaceAccessGuard` checks the membership (`workspace_members`);
3. `findAndCount` runs the list's `COUNT(*)`;
4. then the paginated `SELECT` of the list.

At 160 req/s, that is about **640 SQL queries per second** for a single read
route. The PostgreSQL pool stays at **10 connections** (its default size) and
**reaches this maximum** at every measured load step. Two causes compound:

- **the two authorization queries per call**, which did not exist in the chapter
  03 baseline;
- **the 10-connection pool**, which queues the four queries as soon as
  concurrency rises.

> On the final state, the knee is **between 40 and 80 req/s**. At 160 req/s, the
> API holds the throughput without `5xx`, but the server-side tail reaches
> 10–11% of requests beyond 500 ms; the first named bottleneck is the
> **authorization cost per call** amplified by the **10-connection pool**.

### 7.1 What this measurement does not prove

- it was **not** done in the limited container: the cgroup limits remain to be
  proven (chapter 06 replays them);
- the generator shares the machine: the client latency includes its pauses;
- a single endpoint, read-only, without concurrent writes;
- only two campaigns: the variance is visible, not a distribution.

### 7.2 Next smallest building block

No optimization is added in this chapter. The next building block is still
**measurement**: instrument the SQL duration and the connection wait in the
pool. Then only, the candidates are, in order:

1. remove the per-request user reload when the token is enough (with a
   measurement of the revocation risk);
2. load the membership and the list in **one** query, or cache the membership
   with a short duration and explicit invalidation;
3. size the pool **after** measuring the wait, not before.

## 8. Commands

```bash
cd atlas-core

# Checks
npm run lint
npm run typecheck
npm run build
npm run openapi:check
npm run test:contract

# Final authenticated baseline
timeout --signal=INT --kill-after=30s 170s \
  node load/knee-final-runner.mjs

# Verified containerized deployment
POSTGRES_PORT_LOCAL=55445 PORT_LOCAL=3100 \
  sudo sh scripts/compose-smoke.sh
```

## 9. Exercises

1. Why can an OpenAPI contract without contract tests lie?
2. Name the four SQL queries of an authenticated read. Why does the knee appear
   between 40 and 80 req/s while the API CPU is only at 0.8 core out of 8?
3. The pool is at 10 connections and reaches its maximum. Before increasing it,
   which measurement must you add?
4. Which level 0 claims are not proven without a containerized measurement?
5. Why is the rollback of a migration tested, and not only the migration itself?

## 10. What's next

The level 0 gate is passed on the code, the tests, the contract, the deployment
and the measurement on the host. The measurement within the container's real
limits remains. Chapter 06 recounts how this gap was closed.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [04 — Authentication, sessions and multi-tenant isolation](04-auth-and-isolation.md) · **Next step:** [06 — Containerized measurement: closing the gap](06-containerized-measurement.md)
<!-- parcours-nav-footer:end -->
