# Chapter B11 — Advanced queries

This folder is a complete, standalone NestJS project. It starts from the final code
of chapter B10: authentication, server-side session, validated configuration,
migrations, TypeORM relations, `utilisateur`/`admin` permissions, unit tests,
integration tests and e2e tests. B11 adds a search in the catalogue, combinable
filters, a sort, aggregated statistics and indexes whose use is proven by
`EXPLAIN`.

The step-by-step guide, the file explanations, the common errors and the corrected
exercise are in [`GUIDE.md`](GUIDE.md). The concepts of query, index and plan are
detailed in [`docs/12-advanced-queries.md`](docs/12-advanced-queries.md). The choice
of indexes and statistics is recorded in
[`docs/adr/0006-queries-and-indexes.md`](docs/adr/0006-queries-and-indexes.md).

## Goal

At the end of this chapter:

- we write a `SELECT` query with `QueryBuilder` instead of stacking `find` calls;
- we search for a word in the name and the description without being
  case-sensitive;
- we combine search, state, category, sort and pagination in a single query;
- we escape the `%` and `_` wildcards of a search entered by a user;
- we expose `GET /statistiques/materiels` with aggregates computed in SQL;
- we explain each added index with a real `EXPLAIN` plan;
- we keep `synchronize: false`: indexes arrive through migration;
- the unit, integration and e2e tests pass;
- the decisions of 06/12 remain unchanged.

## Prerequisites

- Node.js **22.22.3 or newer** (Node 26.14.0 is recommended).
- npm, provided with Node.js.
- Having followed chapter **B10**.
- No database is needed for `npm run test:unit`. The commands
  `npm run test:integration`, `npm run test:e2e` and `npm test` start a throwaway
  PostgreSQL with `embedded-postgres`; Docker remains optional.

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

B11 adds no npm dependency. It uses `pg_trgm`, an extension provided with
PostgreSQL, and the `QueryBuilder` already present in TypeORM 1.1.4.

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

### 4. Apply the migration and the seed

```bash
npm run migration:run
npm run seed
```

The seventh migration enables `pg_trgm` and creates the search and sort indexes.
The seed creates three categories and four items, one of which is hidden.

### 5. Start the API

```bash
npm run start:dev
```

In a second terminal, try the search, the filters and the statistics:

```bash
curl -s 'http://localhost:3000/materiels?q=perceuse'
curl -s 'http://localhost:3000/materiels?etat=bon&categorie=outillage'
curl -s 'http://localhost:3000/materiels?tri=nom&page=1&taille=2'
curl -s 'http://localhost:3000/statistiques/materiels'
```

With the seed, the `perceuse` search returns Camille's drill. The
`categorie=outillage` filter returns the objects classified in that category,
without losing their other categories in the response.

### 6. Run the tests

```bash
npm run test:unit
npm run test:integration
npm run test:e2e
npm test
```

`npm test` runs, in order, the unit tests, the integration tests and the e2e
tests. The `recherche-statistiques` integration test inserts 20,000 rows and reads
real `EXPLAIN` plans: it is the longest test.

## Routes

| Method | Route | Access | Response | Role |
|---|---|---|---|---|
| `GET` | `/sante` | public | `{statut:"ok"}` envelope | check that the API responds |
| `POST` | `/utilisateurs` | public | an account or `400`/`409` | create an account |
| `GET` | `/utilisateurs` | admin | page of accounts or `401`/`403` | list the accounts |
| `GET` | `/utilisateurs/{id}` | public | an account or `400`/`404` | read an account |
| `POST` | `/sessions` | public | a session or `400`/`401`/`429` | log in |
| `GET` | `/sessions/moi` | session | the current session or `401` | protected route |
| `DELETE` | `/sessions` | session | `204` or `401` | log out |
| `GET` | `/materiels?page=&taille=&categorie=&q=&etat=&tri=` | public | filtered page | read the catalogue |
| `GET` | `/materiels/{id}` | public | a record or `404` | read a record |
| `POST` | `/materiels` | session | the created item or `401` | publish an item |
| `PATCH` | `/materiels/{id}` | owner or admin | the modified item or `401`/`403`/`404` | modify |
| `DELETE` | `/materiels/{id}` | owner or admin | `204` or `401`/`403`/`404` | remove from the catalogue |
| `GET` | `/statistiques/materiels` | public | aggregates of the visible catalogue | read the figures |

### The catalogue parameters

| Parameter | Values | Effect |
|---|---|---|
| `page` | integer ≥ 1 | requested page, default `1` |
| `taille` | integer from 1 to 50 | items per page, default `10` |
| `categorie` | slug in lowercase, digits and hyphens | keeps the items of this category |
| `q` | 2 to 80 characters | searches in the name and the description |
| `etat` | `neuf`, `bon` or `use` | keeps one precise state |
| `tri` | `recent` or `nom` | sorts by descending date or by name |

The filters combine. `GET /materiels?q=raclette&etat=neuf&tri=nom` applies all
three in the same SQL query.

## What B11 adds

### Search

The search uses a parameterized pattern and `LIKE` on `lower(nom)` and
`lower(description)`. The `%`, `_` wildcards and the backslash entered by the user
are escaped: `q=100%` searches for the literal text `100%`, not "the whole
catalogue". A search of fewer than two characters is rejected with `400`.

### Statistics

`GET /statistiques/materiels` returns:

- the number of visible items;
- the total number of categories;
- the total per state;
- the total per category, including categories without visible items;
- the number of items without a category;
- the date of the last visible publication.

The aggregates are computed by `GROUP BY` and `COUNT` in the database. No row is
loaded into memory to count.

### Indexes

Migration `0007` adds four indexes and replaces the old partial index
`materiel_visible_idx`:

| Index | Target query |
|---|---|
| `materiel_visible_cree_id_idx` | catalogue sorted by date, stable total order |
| `materiel_visible_etat_cree_idx` | filter by state then sort by date |
| `materiel_nom_recherche_trgm_idx` | `%mot%` search in the name |
| `materiel_description_recherche_trgm_idx` | `%mot%` search in the description |

Each index is verified by a test that reads an `EXPLAIN (FORMAT JSON)` plan on a
database filled with 20,000 rows. The real plans are in `GUIDE.md`.

## Useful commands

| Command | What it does |
|---|---|
| `npm run start:dev` | starts Nest with reload |
| `npm run build` | compiles into `dist/` |
| `npm run lint` | analyzes the code |
| `npm test` | unit tests, then integration, then e2e |
| `npm run test:unit` | unit tests only |
| `npm run test:cov` | unit tests with coverage and thresholds |
| `npm run test:integration` | integration tests with a throwaway PostgreSQL |
| `npm run test:e2e` | e2e tests with a throwaway PostgreSQL |
| `npm run typecheck` | checks the types |
| `npm run migration:show` | shows the migration status |
| `npm run migration:run` | applies the migrations |
| `npm run migration:revert` | reverts the last migration |
| `npm run migration:create` | creates an empty migration file |
| `npm run seed` | inserts the demo data |
| `npm run db:start` | starts `embedded-postgres` |
| `npm run db:stop` | stops the database started by `db:start` |

## Structure

```text
B11-requetes-avancees/
  src/
    main.ts                             starts Nest and wires the configuration
    app.module.ts                       root module, imports StatistiquesModule
    config/                             environments, database, validation
    common/                             errors, filters, interception, serialization
    base-de-donnees/entites/            utilisateur, materiel, emprunt, categorie, sessions
    utilisateurs/                       accounts and roles
    auth/                               login, session, guards
    catalogue/
      catalogue.controller.ts           GET with filters, POST, PATCH, DELETE
      catalogue.service.ts              pagination and permissions
      dto/pagination.dto.ts             page and size
      dto/lister-materiels.dto.ts       q, state, category, sort
      domain/depot-materiel.ts          typed filters and repository contract
      infrastructure/depot-materiel.typeorm.ts  QueryBuilder, search, sort
    statistiques/
      statistiques.controller.ts        GET /statistiques/materiels
      statistiques.service.ts           exposes the repository contract
      domain/depot-statistiques.ts      types of the aggregates
      infrastructure/depot-statistiques.typeorm.ts  GROUP BY and COUNT
    seed/                               demo data
  migrations/
    1764850000000-CreerSchemaInitial.ts
    1764850100000-AjouterContraintesEtIndex.ts
    1764850200000-AjouterEmailNormaliseUtilisateur.ts
    1764850300000-AjouterSessionsEtTentatives.ts
    1764850400000-AjouterCategoriesEtLiaisons.ts
    1764850500000-AjouterRolesAdminEtUtilisateur.ts
    1764850600000-AjouterIndexRechercheEtStatistiques.ts   NEW
  test/
    base-de-donnees.e2e-spec.ts         catalogue, migrations, constraints
    utilisateurs.e2e-spec.ts            accounts and serialization
    auth.e2e-spec.ts                    authentication
    integration/
      recherche-statistiques.integration-spec.ts   NEW: q, filters, stats, EXPLAIN
      ...                               other files from B07 to B10
  docs/
    12-advanced-queries.md             NEW: query builder, index, EXPLAIN
    adr/0006-queries-and-indexes.md       NEW: decision of B11
  scripts/postgres-embedded.mjs         option without Docker
  docker-compose.yml                    option with Docker
  .env.example                          development names and values
  openapi.yaml                          API contract, version 0.7.0
  vitest.config.ts                      unit tests and coverage
  vitest.config.integration.ts          integration tests + setup
  vitest.config.e2e.ts                  e2e tests + setup
  package.json                          exact versions
  package-lock.json                     dependency lock
  README.md                             quick start
  GUIDE.md                              this course
  LICENSE                               MIT license
```

## Versions

The versions are frozen and verified on December 6, 2026. B11 adds no npm
dependency. `pg_trgm` is an extension of PostgreSQL 18.7, not a Node package.

| Tool or package | Version |
|---|---|
| Recommended Node.js | `26.14.0` |
| Node.js used for verification | `24.22.1` |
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
| `pg_trgm` | extension provided with PostgreSQL 18.7 |

The complete list is in [`../docs/VERSIONS.md`](../docs/VERSIONS.md).

## Verification

Commands replayed in this folder, with Node **24.22.1**:

```text
npm ci              : 339 packages, 2 low-severity vulnerabilities
npm run lint        : OK
npm run test:unit   : 28 files, 209 tests passed
npm run test:cov    : 100% statements (328/328), 91.87% branches (181/197),
                      100% functions (101/101), 100% lines (326/326)
npm run test:integration : 8 files, 50 tests passed
npm run test:e2e    : 3 files, 30 tests passed
npm test            : 28 files / 209 unit tests,
                      8 files / 50 integration tests,
                      3 files / 30 e2e tests
npm run build       : OK
npm run typecheck   : OK
```

The integration and e2e tests use a throwaway PostgreSQL 18.7 started by
`embedded-postgres` on port `55432`. Docker is not necessary.

The B11 tests cover:

- case-insensitive search in the name and the description;
- escaping of the `%` wildcard;
- the `etat` and `categorie` filters;
- the combination of search + state + category;
- sorting by name and pagination after filters;
- the `400` rejections of an invalid state, sort or search;
- the exact statistics of the visible catalogue;
- an empty category displayed with a total of zero;
- the `EXPLAIN` plans of the four added indexes.

## Decisions

- The catalogue uses a single repository method `listerVisibles(filtres)`: a
  filter object avoids fragile positional parameters.
- The search is a parameterized `LIKE` on `lower(nom)` and
  `lower(description)`, with `ESCAPE` for the wildcards.
- `pg_trgm` and two GIN indexes serve the `%mot%` searches.
- Two partial B-tree indexes serve the recent sort and the state filter.
- The statistics are computed in SQL with `GROUP BY`, never in memory.
- Categories without visible items stay in the statistics with zero.
- Migration `0007` replaces `materiel_visible_idx` with a composite index.
- The decisions of 06/12 remain unchanged: Argon2id, 8-hour session,
  `HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15 minutes, RFC 9457,
  TypeORM 1.1.4, TypeScript 6.0.3 and `synchronize: false`.

## What B11 does not do

- No full-text search with a French dictionary (`to_tsvector`): B11 stays on
  `LIKE` and `pg_trgm`.
- No accent-insensitive search: `echelle` does not find `Échelle`.
- No statistics cache: the aggregates are recomputed on each call.
- No relevance sort: `tri` is only `recent` or `nom`.
- No filter by owner or by date range.
- No cursor-based pagination: we keep `page` and `taille` from B04.
- No loan route: it remains to come.
- No change to the security thresholds of B05.

## Sources

Consulted on December 6, 2026.

- TypeORM — Select using Query Builder:
  <https://typeorm.io/docs/query-builder/select-query-builder>
- TypeORM — Indexes: <https://typeorm.io/docs/indexes>
- PostgreSQL 18 — 14.1. Using EXPLAIN:
  <https://www.postgresql.org/docs/18/using-explain.html>
- PostgreSQL 18 — Chapter 11. Indexes:
  <https://www.postgresql.org/docs/18/indexes.html>
- PostgreSQL 18 — 11.3. Multicolumn Indexes:
  <https://www.postgresql.org/docs/18/indexes-multicolumn.html>
- PostgreSQL 18 — 11.8. Partial Indexes:
  <https://www.postgresql.org/docs/18/indexes-partial.html>
- PostgreSQL 18 — F.35. pg_trgm — support for similarity of text using
  trigram matching: <https://www.postgresql.org/docs/18/pgtrgm.html>
- PostgreSQL 18 — 9.7. Pattern Matching:
  <https://www.postgresql.org/docs/18/functions-matching.html>
- PostgreSQL 18 — 9.21. Aggregate Functions:
  <https://www.postgresql.org/docs/18/functions-aggregate.html>

The explanations and the code are original. No paid course is used.

## License

MIT. See [`LICENSE`](LICENSE).
