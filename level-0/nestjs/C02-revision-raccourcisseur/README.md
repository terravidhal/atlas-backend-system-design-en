# Chapter C02 — Final review: the URL shortener

This folder is a complete, self-contained NestJS project. It starts from the
design in the [`projet-01`](../../projet-01/README.md) folder and rewrites the URL
shortener API with everything learned in the course: modules, DTOs, TypeORM and
migrations, authentication from B05, permissions from B10, advanced queries from
B11, Docker from B12, and unit, integration, and e2e tests.

C02 is a review chapter. The folder is the **complete worked solution**: it runs
on its own. The step-by-step guide, the steps, the self-assessment grid, and the
file explanations are in [`GUIDE.md`](GUIDE.md). The brief, the data model, and
the API are detailed in [`docs/`](docs/00-brief.md).

> **Starting point.** C01 is a TypeScript workshop with no application. For C02,
> the starting point is therefore `projet-01` (design + API in raw SQL), not
> C01's final code. This is the only exception to "starting code = final code of
> the previous chapter", and it is imposed by the review brief.

## Objective

By the end of this chapter:

- you start from written specifications and derive the modules;
- you write entities, relations, and six TypeORM migrations;
- you implement Argon2id registration and the 8-hour server-side session;
- you protect a route by session and by role;
- you check link ownership and return `403` in RFC 9457;
- you write search, filters, sorting, pagination, and SQL statistics;
- you justify the indexes with an `EXPLAIN` plan;
- you build a multi-stage Docker image and a `docker compose`;
- you apply the compiled migrations at deployment;
- you expose `GET /sante` and `GET /sante/pret`;
- you write unit, integration, and e2e tests;
- the decisions from December 6 remain unchanged.

## Prerequisites

- Node.js **22.22.3 or newer** (Node 26.14.0 is recommended; the verification
  used 24.22.1).
- npm, provided with Node.js.
- Having followed B01 to B12 and read `projet-01`.
- No database is needed for `npm run test:unit`. The `npm run test:integration`,
  `npm run test:e2e`, and `npm test` commands start a disposable PostgreSQL with
  `embedded-postgres`; Docker remains optional.
- Docker is needed only to replay `docker build` and `docker compose up`.

Check your version:

```bash
node --version
npm --version
```

## Quick start

### 1. Install

```bash
npm ci
```

C02 adds no npm dependency compared with B12. It reuses NestJS 12, TypeORM 1.1.4,
`@nestjs/config`, `argon2`, `class-validator`, and the test tools.

### 2. Prepare the local configuration

```bash
cp .env.example .env
```

The `.env` file is ignored by Git and by Docker. Only `.env.example` is
versioned, and it contains only development values.

### 3. Start PostgreSQL

Option A, if Docker is available:

```bash
docker compose up -d db
```

Option B, otherwise:

```bash
npm run db:start
```

### 4. Apply the migrations and the seed

```bash
npm run migration:run
npm run seed
```

The seed creates three accounts (`camille@exemple.test`, `alex@exemple.test`,
`morgan@exemple.test` admin), three tags, four links, and three clicks. The demo
password is `demonstration-locale-2026`; it is not a real secret.

### 5. Start the API

```bash
npm run start:dev
```

In a second terminal:

```bash
curl -s http://localhost:3000/sante
curl -s http://localhost:3000/sante/pret
curl -s http://localhost:3000/liens
```

### 6. Run the tests

```bash
npm run test:unit
npm run test:integration
npm run test:e2e
npm test
```

`npm test` runs the unit tests, then the integration tests, then the e2e tests,
in that order. No Docker is required.

## Routes

| Method | Route | Access | Response | Purpose |
|---|---|---|---|---|
| `GET` | `/sante` | public | `{statut:"ok"}` | check that the API responds (liveness) |
| `GET` | `/sante/pret` | public | `{statut:"ok",base:"ok"}` or `503` | check PostgreSQL |
| `POST` | `/utilisateurs` | public | an account or `400`/`409` | create an account |
| `GET` | `/utilisateurs` | admin | page of accounts or `401`/`403` | list accounts |
| `GET` | `/utilisateurs/{id}` | public | an account or `400`/`404` | read an account |
| `POST` | `/sessions` | public | a session or `400`/`401`/`429` | log in |
| `GET` | `/sessions/moi` | session | the current session or `401` | protected route |
| `DELETE` | `/sessions` | session | `204` or `401` | log out |
| `GET` | `/liens?page=&taille=&q=&statut=&etiquette=&tri=` | public | filtered page | read the catalog |
| `GET` | `/liens/etiquettes` | public | `{elements}` | list tags |
| `GET` | `/liens/{id}` | public | a link and its statistics or `404` | read a record |
| `POST` | `/liens` | session | the created link or `401`/`409` | create a link |
| `PATCH` | `/liens/{id}` | owner or admin | the updated link or `401`/`403`/`404` | update |
| `DELETE` | `/liens/{id}` | owner or admin | `204` or `401`/`403`/`404` | soft delete |
| `GET` | `/{code}` | public | `302` + `Location` or `404`/`410` | redirect and count |
| `GET` | `/statistiques/liens` | public | SQL aggregates | read the numbers |

All errors are in `application/problem+json` (RFC 9457). The redirect returns
`Cache-Control: no-store` so that every click goes through the API.

## What C02 adds compared with `projet-01/api`

| Topic | `projet-01/api` | C02 |
|---|---|---|
| Persistence | Raw SQL (`pg` / PGlite) | TypeORM + six migrations |
| Accounts | none | Argon2id, server-side session, roles |
| Ownership | none | verified owner, admin |
| Search | exact code | `q`, `statut`, `etiquette`, sorting |
| Statistics | per link | per link and global |
| Deployment | `start:prod` | Docker, Compose, probes, logs |
| Tests | unit + e2e | unit + integration + e2e |

## Build and run the image

These commands were not run in this environment, which has no Docker. They are
provided to be replayed on a machine that has it.

```bash
docker compose build
docker compose up -d
docker compose ps
curl -s http://localhost:3000/sante/pret
docker compose logs --tail=20 api
docker compose down
```

Compose waits for `db` to be `healthy` (`pg_isready`), then the entrypoint
applies the compiled migrations and starts Node. The API becomes `healthy` when
`/sante/pret` returns `200`.

To build only the image:

```bash
docker build -t raccourcisseur:local .
```

## Useful commands

| Command | What it does |
|---|---|
| `npm run start:dev` | starts Nest with reload |
| `npm run start:prod` | starts the compiled JavaScript |
| `npm run build` | compiles `src/` and `migrations/` into `dist/` |
| `npm run lint` | lints the code |
| `npm test` | unit tests, then integration, then e2e |
| `npm run test:unit` | unit tests only |
| `npm run test:cov` | unit tests with coverage and thresholds |
| `npm run test:integration` | integration tests with a disposable PostgreSQL |
| `npm run test:e2e` | e2e tests with a disposable PostgreSQL |
| `npm run typecheck` | checks the types |
| `npm run migration:run` | applies the TypeScript migrations |
| `npm run migration:run:prod` | applies the compiled migrations |
| `npm run migration:show` | shows the migration status |
| `npm run seed` | inserts the demo data |
| `npm run db:start` | starts `embedded-postgres` |
| `npm run db:stop` | stops the database started by `db:start` |
| `docker compose build` | builds the production image |
| `docker compose up -d` | starts `db` then `api` |

## Structure

```text
C02-revision-raccourcisseur/
  Dockerfile                            multi-stage image, non-privileged
  docker-compose.yml                    PostgreSQL + API, ordering and hardening
  docker/                               entrypoint and healthcheck
  migrations/                           six versioned migrations
  src/
    config/                             environments, database, validation
    common/                             errors, envelope, log, serialization
    base-de-donnees/entites/            utilisateur, lien, clic, etiquette,
                                        session, attempt
    utilisateurs/                       accounts and Argon2id
    auth/                               login, session, guards, cookies
    liens/                              creation, redirect, search, permissions
    statistiques/                       SQL aggregates
    sante/                              liveness and readiness
    seed/                               demo data
  test/
    liens.e2e-spec.ts                   full HTTP journey
    auth.e2e-spec.ts                    session and rate limiting
    utilisateurs.e2e-spec.ts            accounts and serialization
    integration/                        journeys, permissions, search, index
  docs/                                 brief, model, API, ADR
  package.json                          exact versions
  package-lock.json                     dependency lock
  README.md                             this file
  GUIDE.md                              the step-by-step guide
  LICENSE                               MIT license
```

## Verification

Commands replayed in this folder, with Node **24.22.1** on December 7, 2026:

```text
npm ci              : 339 paquets, 2 vulnérabilités de sévérité basse
npm run lint        : OK, aucun avertissement
npm run build       : OK (application et migrations compilées)
npm run typecheck   : OK
npm test            : 37 fichiers / 250 tests unitaires,
                      3 fichiers / 23 tests d'intégration,
                      3 fichiers / 34 tests e2e
npm run test:cov    : 100 % statements (401/401),
                      92,47 % branches (209/226),
                      100 % functions (118/118),
                      100 % lines (398/398)
npm run migration:run:prod : 6 migrations trouvées, 6 appliquées
                              (PostgreSQL 18.7 jetable)
```

The integration and e2e tests use a disposable PostgreSQL 18.7 started by
`embedded-postgres` on port `55432`. Docker is not necessary.

**Docker was not run in this environment.** `docker build` and
`docker compose up` remain to be replayed on a machine that has it; no Docker
output is invented.

The tests cover in particular:

- registration, the Argon2id hash, and email uniqueness;
- login, the `HttpOnly`/`SameSite=Lax` cookie, logout, and the five-attempt
  limit;
- link creation, alias collision, and code generation;
- the `302` redirect, `Cache-Control: no-store`, and counting;
- the `410` of an expired or deleted link;
- the `403` of another user and the authorization of an admin;
- case-insensitive search, `%` escaping, filters, sorting, and pagination;
- exact statistics, the empty tag at zero, and the `EXPLAIN` plans of the
  indexes;
- the `GET /sante` and `GET /sante/pret` probes.

## Decisions

- TypeORM `1.1.4`, TypeScript `6.0.3`, `synchronize: false`.
- Argon2id, 8-hour server-side session, `HttpOnly`/`SameSite=Lax` cookie,
  `Secure` in production.
- 5 attempts per 15-minute window.
- RFC 9457 errors.
- No new npm dependency compared with B12.
- The `projet-01` folder remains the design reference; C02 does not modify it.

## What C02 does not do

- No front-end.
- No cache, no message queue, no broker.
- No Kubernetes or multi-machine deployment.
- No TLS termination: in production, the `Secure` cookie requires HTTPS.
- No secrets manager.
- No PostgreSQL backup or restore.
- No per-account quota.
- No change to the decisions from December 6.

## Sources

Consulted on December 7, 2026.

- NestJS — Authentication:
  <https://docs.nestjs.com/security/authentication>
- NestJS — TypeORM: <https://docs.nestjs.com/data/typeorm>
- TypeORM — Relations: <https://typeorm.io/docs/relations/relations>
- TypeORM — Migrations setup: <https://typeorm.io/docs/migrations/setup/>
- PostgreSQL 18 — Chapter 11. Indexes:
  <https://www.postgresql.org/docs/18/indexes.html>
- Docker — Multi-stage builds:
  <https://docs.docker.com/build/building/multi-stage/>
- RFC 9457 — Problem Details for HTTP APIs:
  <https://www.rfc-editor.org/rfc/rfc9457.html>
- OWASP — Authorization Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html>

The explanations and the code are original. No paid course is used.

## License

MIT. See [`LICENSE`](LICENSE).
