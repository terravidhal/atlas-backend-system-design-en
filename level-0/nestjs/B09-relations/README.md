# Chapter B09 — Relations between entities

This folder is a complete, self-contained NestJS project. It starts from the
final code of chapter B08: authentication, server-side session, validated
configuration, migrations, unit tests, integration tests and e2e tests. B09 adds
the TypeORM one-to-many and many-to-many relations, a migration for the join
table, explicit loading (no `eager`) and the fix of a measured N+1 problem.

The step-by-step guide, the file explanations, the common errors and the worked
exercise are in [`GUIDE.md`](GUIDE.md). The concepts of relations, join table and
N+1 are detailed in [`docs/10-relations.md`](docs/10-relations.md). The choice of
explicit relations is recorded in
[`docs/adr/0004-relations.md`](docs/adr/0004-relations.md).

## Goal

At the end of this chapter:

- you can explain the difference between one-to-many and many-to-many;
- you know which side owns the foreign key and which side carries `@JoinTable`;
- the catalogue returns the summary of the owner and the categories of an item;
- the relations are loaded explicitly, without `eager: true`;
- a migration creates `categorie` and `materiel_categorie`;
- the N+1 problem is shown with a query counter, then fixed;
- the fixed loading keeps a constant number of queries as the number of items
  grows;
- the unit, integration and e2e tests pass with a real PostgreSQL.

## Prerequisites

- Node.js **22.22.3 or newer** (Node 26.14.0 is recommended).
- npm, bundled with Node.js.
- Having completed chapter **B08**.
- No database is required for `npm run test:unit`. The commands
  `npm run test:integration` and `npm test` start a disposable PostgreSQL with
  `embedded-postgres`; Docker remains optional.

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

B09 adds no dependency: it reuses NestJS 12, TypeORM 1.1.4, `@nestjs/config` and
the test tools already present since B08.

### 2. Prepare the local configuration

```bash
cp .env.example .env
```

The `.env` file is ignored by Git. Only `.env.example` is versioned, and it
contains only development values.

### 3. Start PostgreSQL

Option A, if Docker is accessible:

```bash
docker compose up -d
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

The seed creates three categories: Tools, Kitchen and Garden. It also associates
the demo items with their categories.

### 5. Start the API

```bash
npm run start:dev
```

In a second terminal:

```bash
curl -s 'http://localhost:3000/materiels?categorie=outillage'
```

Actual response observed (the dates depend on when the seed ran):

```json
{
  "donnees": {
    "elements": [
      {
        "id": 2,
        "proprietaire_id": 1,
        "proprietaire": { "id": 1, "nom": "Camille" },
        "nom": "Échelle",
        "etat": "bon",
        "description": "Échelle pliante de deux mètres.",
        "categories": [
          { "id": 1, "nom": "Outillage", "slug": "outillage" },
          { "id": 3, "nom": "Jardin", "slug": "jardin" }
        ],
        "cree_le": "2026-12-06T13:24:45.496Z"
      },
      {
        "id": 1,
        "proprietaire_id": 1,
        "proprietaire": { "id": 1, "nom": "Camille" },
        "nom": "Perceuse",
        "etat": "bon",
        "description": "Avec sa boîte et ses forets.",
        "categories": [
          { "id": 1, "nom": "Outillage", "slug": "outillage" }
        ],
        "cree_le": "2026-12-06T13:24:45.476Z"
      }
    ],
    "pagination": { "page": 1, "taille": 10, "total": 2, "nombre_pages": 1 }
  },
  "meta": {
    "chemin": "/materiels?categorie=outillage",
    "methode": "GET",
    "horodatage": "2026-12-06T13:24:46.066Z"
  }
}
```

The filter selects the items, but the response keeps **all** their categories.
That is the role of the separate filter join explained in the guide.

### 6. Run the tests

```bash
npm run test:unit
npm run test:integration
npm run test:e2e
npm test
```

`npm test` runs the unit tests, then the integration tests, then the e2e tests.

## Routes

| Method | Route | Response | Role |
|---|---|---|---|
| `GET` | `/sante` | envelope `{statut:"ok"}` | check that the API responds |
| `POST` | `/utilisateurs` | an account or `400`/`409` | create an account |
| `GET` | `/utilisateurs/{id}` | an account or `400`/`404` | read an account |
| `POST` | `/sessions` | a session or `400`/`401`/`429` | log in |
| `GET` | `/sessions/moi` | the current session or `401` | protected route |
| `DELETE` | `/sessions` | `204` or `401` | log out |
| `GET` | `/materiels?page=&taille=&categorie=` | page of items with owner and categories | read the catalogue |
| `GET` | `/materiels/{id}` | a record with owner and categories | read a record |

The other routes of the contract (`openapi.yaml`) will be implemented in the
following chapters. The permissions by role arrive in B10.

## N+1 in one table

Actual measurement in `test/integration/relations.integration-spec.ts`:

| Items | Naive loading | Fixed loading |
|---|---|---|
| 3 | 10 queries | 2 queries |
| 6 | 19 queries | 2 queries |

The fixed loading uses a page query with its joins and a count query. The number
does not depend on the number of items.

## Useful commands

| Command | What it does |
|---|---|
| `npm run start:dev` | starts Nest with reload |
| `npm run build` | compiles into `dist/` |
| `npm run lint` | analyzes the code |
| `npm test` | unit tests, then integration, then e2e |
| `npm run test:unit` | unit tests only |
| `npm run test:integration` | integration tests with a disposable PostgreSQL |
| `npm run test:e2e` | e2e tests with a disposable PostgreSQL |
| `npm run typecheck` | checks the types |
| `npm run migration:show` | shows the migration status |
| `npm run migration:run` | applies the migrations |
| `npm run migration:revert` | reverts the last migration |
| `npm run migration:create` | creates an empty migration file |
| `npm run seed` | inserts the seed data |
| `npm run db:start` | starts `embedded-postgres` |
| `npm run db:stop` | stops the database started by `db:start` |

## Structure

```text
B09-relations/
  src/
    main.ts                             starts Nest and wires the configuration
    app.module.ts                       root module
    config/                             environments, configuration, database, validation
    common/                             envelope, response time, RFC 9457 filter
    base-de-donnees/
      base-de-donnees.module.ts         TypeORM + ConfigService
      entites/
        utilisateur.entity.ts           OneToMany to items and loans
        materiel.entity.ts              ManyToOne owner, OneToMany loans,
                                        ManyToMany categories with @JoinTable
        emprunt.entity.ts               ManyToOne item and borrower
        categorie.entity.ts             NEW: inverse ManyToMany
        session-utilisateur.entity.ts   server sessions
        tentative-connexion.entity.ts   failure counting
    catalogue/
      catalogue.controller.ts           GET /materiels and /materiels/:id
      catalogue.service.ts              pagination and 404
      dto/
        pagination.dto.ts               validated page and size
        lister-materiels.dto.ts         NEW: filter by category slug
      domain/depot-materiel.ts          contract + owner and category views
      infrastructure/
        depot-materiel.typeorm.ts       explicit loading, filter join,
                                        fixed N+1
    utilisateurs/                       accounts and Argon2id hashing
    auth/                               login, session, guard, logout
    sante/                              GET /sante
    seed/                               seed data + categories
  migrations/
    1764850000000-CreerSchemaInitial.ts
    1764850100000-AjouterContraintesEtIndex.ts
    1764850200000-AjouterEmailNormaliseUtilisateur.ts
    1764850300000-AjouterSessionsEtTentatives.ts
    1764850400000-AjouterCategoriesEtLiaisons.ts   NEW
  test/
    base-de-donnees.e2e-spec.ts         e2e of the catalogue and the constraints
    utilisateurs.e2e-spec.ts            e2e of the accounts
    auth.e2e-spec.ts                    e2e of authentication
    integration/
      catalogue-et-schema.integration-spec.ts
      connexion.integration-spec.ts
      erreurs-rfc9457.integration-spec.ts
      inscription.integration-spec.ts
      limite-essais.integration-spec.ts
      relations.integration-spec.ts     NEW: relations and N+1
      support/                          database, factories, context, counter
    support/base-de-test.ts             starts a disposable PostgreSQL
    setup-environnement.ts              NODE_ENV=test + disposable URL
  docs/
    00-data-model.md             B09 model with categories
    10-relations.md                     NEW: relations and N+1
    adr/0004-relations.md               NEW: B09 decision
  scripts/postgres-embedded.mjs         option B without Docker
  docker-compose.yml                    option A with Docker
  .env.example                          variable names, no secret value
  openapi.yaml                          API contract, version 0.5.0
```

## Versions

The versions are frozen and verified on December 6, 2026. B09 adds no dependency.

| Tool or package | Version |
|---|---|
| Recommended Node.js | `26.14.0` |
| Node.js used for the verification | `24.22.1` |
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

The complete list is in [`../docs/VERSIONS.md`](../docs/VERSIONS.md).

## Verification

Commands replayed in this folder, with Node **24.22.1**:

```text
npm ci              : 339 packages, 2 low-severity vulnerabilities
npm run lint        : OK
npm run test:unit   : 21 files, 157 tests passed
npm run test:cov    : 100% statements (262/262), 93.05% branches (134/144),
                      100% functions (76/76), 100% lines (261/261)
npm run test:integration : 6 files, 27 tests passed
npm run test:e2e    : 3 files, 30 tests passed
npm test            : 21 files / 157 unit tests,
                      6 files / 27 integration tests,
                      3 files / 30 e2e tests
npm run build       : OK
npm run typecheck   : OK
```

The integration and e2e tests use a disposable PostgreSQL 18.7 started by
`embedded-postgres` on port `55432`. Docker is not necessary.

## Decisions

- `@ManyToOne` / `@OneToMany` relations for owner, item and borrower; these
  relations reuse the columns created in B02.
- `@ManyToMany` between `Materiel` and `Categorie`, with `@JoinTable` on
  `Materiel.categories` and a `materiel_categorie` table.
- Explicit loading: no `eager: true`. A read without `relations` does not load
  the relation.
- Category filter in the same query as the page, with a separate filter join to
  keep all the categories of the response.
- `distinct(true)` and `skip`/`take` to paginate with joins.
- N+1 measured and fixed: 10 queries for 3 items and 19 for 6 in the naive
  version, versus 2 queries in both cases with the fixed repository.
- The decisions of 06/12 remain unchanged: Argon2id, 8-hour session,
  `HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15 minutes, RFC 9457,
  TypeORM 1.1.4, TypeScript 6.0.3 and `synchronize: false`.

## What B09 does not do

- No write route: `POST /materiels` and the loan routes remain to come.
- No permission by role: B10 handles that.
- No `eager` or `lazy`: loading remains explicit.
- No link entity with additional columns (order, date added): a simple
  `@ManyToMany` is enough for the current need.
- No cache or optimization beyond the N+1 fix.
- No change to the B05 security thresholds.

## Sources

Consulted on December 6, 2026.

- TypeORM — Relations: <https://typeorm.io/docs/relations/relations>
- TypeORM — Many-to-one / one-to-many relations:
  <https://typeorm.io/docs/relations/many-to-one-one-to-many-relations>
- TypeORM — Many-to-many relations:
  <https://typeorm.io/docs/relations/many-to-many-relations>
- TypeORM — Eager and Lazy Relations:
  <https://typeorm.io/docs/relations/eager-and-lazy-relations>
- TypeORM — Select using Query Builder:
  <https://typeorm.io/docs/query-builder/select-query-builder>
- TypeORM — Logging: <https://typeorm.io/docs/logging>
- TypeORM — Migrations, Setup: <https://typeorm.io/docs/migrations/setup/>
- PostgreSQL 18 — Constraints:
  <https://www.postgresql.org/docs/18/ddl-constraints.html>
- NestJS — Database: <https://docs.nestjs.com/techniques/database>

The explanations and code are original. No paid course is used.

## License

MIT. See [`LICENSE`](LICENSE).
