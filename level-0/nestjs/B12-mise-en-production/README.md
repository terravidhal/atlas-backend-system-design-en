# Chapter B12 — Going to production

This folder is a complete, standalone NestJS project. It starts from the final
code of chapter B11: authentication, server session, validated configuration,
migrations, TypeORM relations, `utilisateur`/`admin` permissions, search,
statistics and indexes. B12 adds what is needed to build a reproducible image,
start PostgreSQL and the API together, apply migrations at deployment, expose
two health probes and log to standard output.

The step-by-step guide, file explanations, common errors and the corrected
exercise are in [`GUIDE.md`](GUIDE.md). The concepts of container, image,
migration at deployment and logs are detailed in
[`docs/13-going-to-production.md`](docs/13-going-to-production.md). The
deployment choice is recorded in
[`docs/adr/0007-deployment.md`](docs/adr/0007-deployment.md).

## Goal

By the end of this chapter:

- you build a two-stage Docker image, with no compiler in the final image;
- you use a non-privileged user and a read-only file system;
- you compile the migrations to JavaScript for the production image;
- you apply the migrations before starting the API;
- you distinguish `GET /sante` (liveness) from `GET /sante/pret` (readiness);
- you return `503` in RFC 9457 format when PostgreSQL does not respond;
- you start PostgreSQL and the API with `docker compose`, in the right order;
- you log method, path, status and duration, without cookie or body;
- you reuse the B08 variables and keep secrets out of the repository;
- the unit, integration and e2e tests pass;
- the decisions of 06/12 remain unchanged.

## Prerequisites

- Node.js **22.22.3 or later** (Node 26.14.0 is recommended).
- npm, shipped with Node.js.
- Having completed chapter **B11**.
- No database is needed for `npm run test:unit`. The commands
  `npm run test:integration`, `npm run test:e2e` and `npm test` start a
  disposable PostgreSQL with `embedded-postgres`; Docker remains optional.
- Docker is only needed to replay `docker build` and `docker compose up`.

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

B12 adds no npm dependency. It uses `node:fetch`, provided by Node, and the
tools already present.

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

### 4. Apply the migration and the seed

```bash
npm run migration:run
npm run seed
```

The seventh migration enables `pg_trgm` and creates the search and sort
indexes. The seed creates three categories and four items, one of them hidden.

### 5. Start the API

```bash
npm run start:dev
```

In a second terminal:

```bash
curl -s http://localhost:3000/sante
curl -s http://localhost:3000/sante/pret
```

`/sante` proves that the process responds. `/sante/pret` runs `SELECT 1` and
proves that PostgreSQL is reachable.

### 6. Run the tests

```bash
npm run test:unit
npm run test:integration
npm run test:e2e
npm test
```

`npm test` runs the unit tests, then the integration tests, then the e2e tests.
No Docker is required.

## Build and run the image

These commands were not run in this environment, which has no Docker. They are
provided so they can be replayed on a machine that has it.

```bash
docker compose build
docker compose up -d
docker compose ps
curl -s http://localhost:3000/sante
curl -s http://localhost:3000/sante/pret
docker compose logs --tail=20 api
docker compose down
```

Compose waits for `db` to be `healthy` (`pg_isready`), then the entrypoint
applies the compiled migrations and starts Node. The API becomes `healthy` when
`/sante/pret` returns `200`.

To build only the image:

```bash
docker build -t prets:local .
```

## Routes

| Method | Route | Access | Response | Role |
|---|---|---|---|---|
| `GET` | `/sante` | public | `{statut:"ok"}` envelope | check that the API responds (liveness) |
| `GET` | `/sante/pret` | public | `{statut:"ok",base:"ok"}` or `503` | check PostgreSQL (readiness) |
| `POST` | `/utilisateurs` | public | an account or `400`/`409` | create an account |
| `GET` | `/utilisateurs` | admin | a page of accounts or `401`/`403` | list the accounts |
| `GET` | `/utilisateurs/{id}` | public | an account or `400`/`404` | read an account |
| `POST` | `/sessions` | public | a session or `400`/`401`/`429` | sign in |
| `GET` | `/sessions/moi` | session | the current session or `401` | protected route |
| `DELETE` | `/sessions` | session | `204` or `401` | sign out |
| `GET` | `/materiels?page=&taille=&categorie=&q=&etat=&tri=` | public | filtered page | read the catalog |
| `GET` | `/materiels/{id}` | public | a sheet or `404` | read a sheet |
| `POST` | `/materiels` | session | the created item or `401` | publish an item |
| `PATCH` | `/materiels/{id}` | owner or admin | the updated item or `401`/`403`/`404` | edit |
| `DELETE` | `/materiels/{id}` | owner or admin | `204` or `401`/`403`/`404` | remove from the catalog |
| `GET` | `/statistiques/materiels` | public | aggregates of the visible catalog | read the figures |

## What B12 adds

### Multi-stage Docker image

The `Dockerfile` separates the build from the runtime. The final stage contains
neither TypeScript, nor the NestJS CLI, nor the test dependencies. It runs with
`USER node`, exposes `3000` and declares a `HEALTHCHECK`.

### Migrations at deployment

`npm run build` compiles `src/` then `migrations/` into `dist/`.
`docker/entrypoint.sh` runs `migration:run:prod` before `node dist/main.js`.
`MIGRATIONS_AU_DEMARRAGE=false` disables this step if migrations are delegated
to a separate job.

### Two health probes

- `GET /sante` touches no dependency: it is the liveness probe.
- `GET /sante/pret` runs `SELECT 1`: it is the readiness probe.
  A failure returns `503` in RFC 9457 format, with no technical detail.

### Logs

A `journaliserRequetes()` middleware writes to standard output:

```text
[Nest] ... LOG [HTTP] GET /sante 200 1.2 ms
```

It writes neither body, headers, nor cookie. `DATABASE_LOGGING` stays separate
and defaults to `false`.

### Variables and secrets

B12 reuses `NODE_ENV`, `PORT`, `DATABASE_URL` and `DATABASE_LOGGING` from B08.
Two local settings are added: `MIGRATIONS_AU_DEMARRAGE` and `PORT_LOCAL`.
No real secret is versioned.

### Compose hardening

The API runs read-only (`read_only: true`), with a writable `/tmp`,
`cap_drop: ALL` and `no-new-privileges:true`. PostgreSQL keeps a named volume.

## Useful commands

| Command | What it does |
|---|---|
| `npm run start:dev` | starts Nest with reload |
| `npm run start:prod` | starts the compiled JavaScript |
| `npm run build` | compiles `src/` and `migrations/` into `dist/` |
| `npm run lint` | analyzes the code |
| `npm test` | unit tests, then integration, then e2e |
| `npm run test:unit` | unit tests only |
| `npm run test:cov` | unit tests with coverage and thresholds |
| `npm run test:integration` | integration tests with a disposable PostgreSQL |
| `npm run test:e2e` | e2e tests with a disposable PostgreSQL |
| `npm run typecheck` | checks the types |
| `npm run migration:run` | applies the TypeScript migrations in development |
| `npm run migration:run:prod` | applies the compiled migrations (`dist/`) |
| `npm run migration:show` | shows the migration status |
| `npm run seed` | inserts the demonstration data |
| `npm run db:start` | starts `embedded-postgres` |
| `npm run db:stop` | stops the database started by `db:start` |
| `docker compose build` | builds the production image |
| `docker compose up -d` | starts `db` then `api` |
| `docker compose logs -f api` | follows the API logs |

## Structure

```text
B12-mise-en-production/
  Dockerfile                            image multi-étapes, non privilégié, healthcheck
  .dockerignore                         exclut node_modules, dist, .env, données
  docker-compose.yml                    db PostgreSQL + api, ordre et durcissement
  docker/
    entrypoint.sh                       migrations puis démarrage de Node
    healthcheck.mjs                     sonde /sante/pret avec fetch
  tsconfig.migrations.json              compile migrations/ dans dist/migrations
  src/
    main.ts                             arrêt propre et log de démarrage
    app.module.ts                       module racine
    config/                             environnements, base, validation
    common/
      journalisation/                   middleware de journal d'accès
      filtres/                          erreurs RFC 9457, dont 503
    base-de-donnees/entites/            utilisateur, matériel, emprunt, catégorie
    utilisateurs/                       comptes et rôles
    auth/                               connexion, session, gardes
    catalogue/                          recherche, filtres, tri, droits
    statistiques/                       agrégats SQL
    sante/                              vie et disponibilité
    seed/                               données de démonstration
  migrations/                           sept migrations versionnées
  test/
    base-de-donnees.e2e-spec.ts         catalogue, contraintes, /sante/pret
    utilisateurs.e2e-spec.ts            comptes et sérialisation
    auth.e2e-spec.ts                    authentification
    integration/                        parcours complets, recherche, EXPLAIN
  docs/
    13-going-to-production.md            NOUVEAU : image, migrations, sondes, logs
    adr/0007-deployment.md             NOUVEAU : décision de B12
    ...                                 docs de B01 à B11
  scripts/postgres-embedded.mjs         option sans Docker
  openapi.yaml                          contrat d'API, version 0.8.0
  vitest.config.ts                      tests unitaires et couverture
  vitest.config.integration.ts          tests d'intégration + setup
  vitest.config.e2e.ts                  tests e2e + setup
  package.json                          versions exactes
  package-lock.json                     verrou des dépendances
  README.md                             démarrage rapide
  GUIDE.md                              ce cours
  LICENSE                               licence MIT
```

## Versions

The versions are pinned and verified on December 6, 2026. B12 adds no npm
dependency.

| Tool or package | Version |
|---|---|
| Recommended Node.js | `26.14.0` |
| Node.js used for verification | `24.22.1` |
| Production Node image | `node:24.22.1-bookworm-slim` |
| `@nestjs/core` | `12.6.3` |
| `typeorm` | `1.1.4` |
| `@nestjs/typeorm` | `12.0.3` |
| `pg` | `8.23.1` |
| `@nestjs/config` | `12.1.1` |
| `argon2` | `0.45.2` |
| `class-validator` | `0.15.1` |
| `class-transformer` | `0.5.1` |
| `tsx` | `4.23.15` |
| Vitest | `5.1.2` |
| PostgreSQL | `18.7` |
| `embedded-postgres` (local option) | `18.7.0-beta.19` |
| `pg_trgm` | extension shipped with PostgreSQL 18.7 |

The full list is in [`../docs/VERSIONS.md`](../docs/VERSIONS.md).

## Verification

Commands replayed in this folder, with Node **24.22.1**:

```text
npm ci              : 339 paquets, 2 vulnérabilités de sévérité basse
npm run lint        : OK
npm run test:unit   : 30 fichiers, 217 tests passés
npm run test:cov    : 100 % statements (348/348), 91,17 % branches (186/204),
                      100 % functions (108/108), 100 % lines (346/346)
npm run test:integration : 8 fichiers, 50 tests passés
npm run test:e2e    : 3 fichiers, 31 tests passés
npm test            : 30 fichiers / 217 tests unitaires,
                      8 fichiers / 50 tests d'intégration,
                      3 fichiers / 31 tests e2e
npm run build       : OK (application et migrations compilées)
npm run typecheck   : OK
```

The integration and e2e tests use a disposable PostgreSQL 18.7 started by
`embedded-postgres` on port `55432`. Docker is not required.

The compiled production migration was also verified on a disposable
PostgreSQL 18.7:

```text
npm run migration:run:prod : 7 migrations trouvées, 7 appliquées
```

The compiled JavaScript was also started locally under `NODE_ENV=production`
on a disposable PostgreSQL: `GET /sante/pret` returned `200` with
`{"donnees":{"statut":"ok","base":"ok"}}`, and the log wrote
`GET /sante/pret 200`.

**Docker was not started in this environment.** `docker build` and
`docker compose up` remain to be replayed on a machine that has it; no Docker
output is invented.

The B12 tests cover:

- the liveness probe `GET /sante`;
- the readiness probe `GET /sante/pret` with a real database;
- the RFC 9457 `503` when `SELECT 1` fails;
- the `Service indisponible` title of the exception filter;
- the access log (method, path, status, duration);
- the choice of TypeScript migrations in development and compiled migrations in
  production;
- the B03 to B11 paths, unchanged.

## Decisions

- The image is built in two stages to separate compilation and runtime.
- The image base is `node:24.22.1-bookworm-slim`, the Node version verified in
  this chapter.
- The final image installs only the production dependencies.
- The migrations are compiled into `dist/migrations/` and applied by the
  entrypoint, unless `MIGRATIONS_AU_DEMARRAGE=false`.
- `GET /sante` touches nothing; `GET /sante/pret` checks PostgreSQL.
- A readiness failure returns an RFC 9457 `503`.
- The logs go to stdout and contain no sensitive data.
- Compose waits for `service_healthy` before starting the API.
- The API runs read-only, without Linux capabilities and without new
  privileges.
- The decisions of 06/12 remain unchanged: Argon2id, 8-hour session,
  `HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15 minutes, RFC 9457,
  TypeORM 1.1.4, TypeScript 6.0.3 and `synchronize: false`.

## What B12 does not do

- No image registry, no image signing.
- No real deployment, no push to a server.
- No Kubernetes or multi-machine deployment.
- No TLS termination: in production, the `Secure` cookie requires HTTPS.
- No secrets manager (Vault, the host's secret manager).
- No PostgreSQL backup or restore.
- No reverse proxy, per-IP rate limiter or extra security header.
- No image rotation or rollback strategy.
- No change to the B05 security thresholds or the B08 to B11 decisions.

## Sources

Consulted on December 6, 2026.

- Docker — Multi-stage builds:
  <https://docs.docker.com/build/building/multi-stage/>
- Docker — Dockerfile reference:
  <https://docs.docker.com/reference/dockerfile/>
- Docker — Build context and `.dockerignore`:
  <https://docs.docker.com/build/building/context/>
- Docker — Control startup and shutdown order in Compose:
  <https://docs.docker.com/compose/how-tos/startup-order/>
- Docker — Compose file reference:
  <https://docs.docker.com/reference/compose-file/>
- Docker Hub — official `node:24.22.1-bookworm-slim` image:
  <https://hub.docker.com/_/node>
- PostgreSQL 18 — `pg_isready`:
  <https://www.postgresql.org/docs/18/app-pg-isready.html>
- TypeORM — Migrations setup: <https://typeorm.io/docs/migrations/setup/>
- NestJS — Logger: <https://docs.nestjs.com/techniques/logger>
- NestJS — Configuration:
  <https://docs.nestjs.com/techniques/configuration>
- The Twelve-Factor App — XI. Logs: <https://12factor.net/logs>
- OWASP — Docker Security Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html>
- Node.js — Global objects, `fetch`: <https://nodejs.org/api/globals.html>
- MDN — 503 Service Unavailable:
  <https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/503>
- RFC 9457 — Problem Details for HTTP APIs:
  <https://www.rfc-editor.org/rfc/rfc9457.html>

The explanations and the code are original. No paid course is used.

## License

MIT. See [`LICENSE`](LICENSE).
