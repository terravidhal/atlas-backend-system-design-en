# Chapter B02 — Database, ORM, and migrations

This folder is a complete, self-contained NestJS project. It starts from the
skeleton of chapter B01 and adds a real PostgreSQL database, TypeORM entities, two
versioned migrations, a repository wired to the database, and a demonstration
seed.

The step-by-step guide, the file explanations, the frequent errors, and the
corrected exercise are in [`GUIDE.md`](GUIDE.md).

## Objective

By the end of this chapter:

- PostgreSQL runs locally with Docker Compose or `embedded-postgres`;
- the application refuses to start if `DATABASE_URL` is missing or invalid;
- three TypeORM entities describe the `utilisateur`, `materiel`, and `emprunt`
  tables;
- two migrations create, run, and revert the schema;
- `GET /materiels` and `GET /materiels/{id}` read the real database via a
  repository;
- an idempotent seed inserts demonstration data;
- the unit and e2e tests pass, including e2e tests against a real PostgreSQL.

## Prerequisites

- Node.js **22.22.3 or newer** (Node 26.14.0 is recommended).
- npm, bundled with Node.js.
- Having completed chapter **B01**.
- Docker **or** `embedded-postgres` for the local database.

Check your version:

```bash
node --version
npm --version
```

## Quick start

### 1. Install and configure

```bash
npm ci
cp .env.example .env
```

### 2. Start PostgreSQL

Option A, if Docker is available:

```bash
docker compose up -d
```

Option B, otherwise:

```bash
npm run db:start
```

Both options use port 5432. Do not start them at the same time.

### 3. Create the schema and the data

In a second terminal:

```bash
npm run migration:run
npm run seed
```

### 4. Start the API

```bash
npm run start:dev
```

Then:

```bash
curl http://localhost:3000/sante
curl http://localhost:3000/materiels
```

Expected result for health:

```json
{ "statut": "ok" }
```

Expected result for the list: three visible equipment items. The fondue set is
masked by the seed and does not appear.

## Routes

| Method | Route | Response | Purpose |
|---|---|---|---|
| `GET` | `/sante` | `{"statut":"ok"}` | check that the API responds |
| `GET` | `/materiels` | list of visible equipment | read the catalog |
| `GET` | `/materiels/{id}` | one equipment item or `404` | read a record |

The other routes in the contract (`openapi.yaml`) will be implemented in chapters
B03 to B10.

## Useful commands

| Command | What it does |
|---|---|
| `npm run start:dev` | starts Nest with reload |
| `npm run build` | compiles into `dist/` |
| `npm run lint` | analyzes the code |
| `npm test` | unit tests then e2e |
| `npm run test:unit` | unit tests only |
| `npm run test:e2e` | e2e tests with a disposable PostgreSQL |
| `npm run typecheck` | checks the types |
| `npm run migration:show` | shows the migration status |
| `npm run migration:run` | applies the migrations |
| `npm run migration:revert` | reverts the last migration |
| `npm run migration:create` | creates an empty migration file |
| `npm run seed` | inserts the demonstration data |
| `npm run db:start` | starts `embedded-postgres` |
| `npm run db:stop` | stops the database started by `db:start` |

## Structure

```text
B02-base-de-donnees-orm/
  src/
    main.ts                             entry point
    app.module.ts                       root module
    config/
      database.config.ts                reading and validation of DATABASE_URL
      data-source.ts                    DataSource for the CLI and the seed
    base-de-donnees/
      base-de-donnees.module.ts         wires TypeORM into Nest
      entites/
        utilisateur.entity.ts
        materiel.entity.ts
        emprunt.entity.ts
    catalogue/
      catalogue.module.ts               read-side business module
      catalogue.controller.ts           GET /materiels
      catalogue.service.ts              use case
      domain/depot-materiel.ts          repository contract
      infrastructure/depot-materiel.typeorm.ts  TypeORM adapter
    sante/
      sante.module.ts
      sante.controller.ts
    seed/
      donnees-demonstration.ts          reusable idempotent seed
      seed.ts                           npm run seed command
  migrations/
    1764850000000-CreerSchemaInitial.ts
    1764850100000-AjouterContraintesEtIndex.ts
  test/
    base-de-donnees.e2e-spec.ts         e2e against a real PostgreSQL
    support/base-de-test.ts             starts the disposable database
  docs/
    00-data-model.md
    01-local-postgresql.md
    02-migrations.md
    03-seed.md
    adr/0001-orm.md                     TypeORM decision, accepted status
  scripts/postgres-embedded.mjs         option B without Docker
  docker-compose.yml                    option A with Docker
  .env.example                          variable names, no secret values
  openapi.yaml                          API contract for project B
```

## Versions

The versions are pinned and verified on December 4, 2026, against the npm
registry (the same data as `npm view`):

| Tool or package | Version |
|---|---|
| Node.js recommended | `26.14.0` |
| npm used for the lockfile | `11.19.1` |
| `@nestjs/core` | `12.6.3` |
| `typeorm` | `1.1.4` |
| `@nestjs/typeorm` | `12.0.3` |
| `pg` | `8.23.1` |
| `tsx` | `4.23.15` |
| Vitest | `5.1.2` |
| PostgreSQL | `18.7` |
| `embedded-postgres` (local option) | `18.7.0-beta.19` |

The full list is in [`../docs/VERSIONS.md`](../docs/VERSIONS.md).

## Verification

```bash
npm ci
npm run lint
npm test
npm run build
npm run typecheck
```

Results measured on the writing machine (Node 24.22.1):

```text
Unit tests : 2 files, 8 tests passed
E2E tests  : 1 file, 8 tests passed (real PostgreSQL)
Lint       : OK
Build      : OK
Typecheck  : OK
```

The migrations were also verified with the CLI: `migration:run` applied the two
migrations, two `migration:revert`s reverted them, and then `migration:run`
reapplied them. The seed was run twice and kept the same number of rows.

## Decisions

The structural decisions:

- TypeORM 1.1.4 with versioned migrations and `synchronize: false`
  ([`ADR-0001`](docs/adr/0001-orm.md), accepted for this curriculum);
- modular monolith on one machine (decision from chapter B01);
- PostgreSQL 18.7 locally as in CI;
- repository behind an interface, TypeORM implementation in the infrastructure.

## Sources

- NestJS — Database: <https://docs.nestjs.com/techniques/database>
- NestJS — Testing: <https://docs.nestjs.com/fundamentals/testing>
- TypeORM — DataSource: <https://typeorm.io/docs/data-source/data-source>
- TypeORM — Migrations: <https://typeorm.io/docs/migrations/setup>
- TypeORM — Running migrations:
  <https://typeorm.io/docs/migrations/executing>
- PostgreSQL 18 — Constraints:
  <https://www.postgresql.org/docs/18/ddl-constraints.html>
- PostgreSQL 18 — Identity columns:
  <https://www.postgresql.org/docs/18/ddl-identity-columns.html>
- PostgreSQL 18 — `btree_gist`:
  <https://www.postgresql.org/docs/18/btree-gist.html>
- node-postgres — Data Types: <https://node-postgres.com/features/types>
- OWASP — SQL Injection Prevention Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html>
- The Twelve-Factor App — Config: <https://12factor.net/config>

No paid course is used. The explanations and the code are original.

## License

MIT. See [`LICENSE`](LICENSE).
