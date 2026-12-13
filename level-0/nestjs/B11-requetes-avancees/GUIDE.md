# B11 — Advanced queries

<!-- parcours-nav:start -->
> **You are here: step 36 of 47 in the path.** Block: Project B « Equipment lending », chapter B11.
> **Difficulty: medium** — database or Docker.
<!-- parcours-nav:end -->

> **Duration**: 6 to 8 h · **Prerequisites**: B10 completed ·
> **Deliverable**: a catalogue that searches, filters, sorts, paginates and
> computes statistics in a single SQL query, with indexes proven by `EXPLAIN`.

## 1. Goal

By the end of this chapter, you know how to:

- [ ] write a `SELECT` query with `QueryBuilder`;
- [ ] pass a filter object instead of positional parameters;
- [ ] search for a word in the name and the description regardless of case;
- [ ] escape the `%`, `_` and `\` wildcards of a user search;
- [ ] combine search, state, category, sort and pagination;
- [ ] compute statistics with `GROUP BY` and `COUNT`;
- [ ] keep an empty category in the statistics with a total of zero;
- [ ] read an `EXPLAIN` plan and recognize an `Index Scan`, a
      `Bitmap Index Scan` and an `Index Only Scan`;
- [ ] tie each index to a precise query;
- [ ] add indexes by migration, without `synchronize: true`;
- [ ] test the search, the filters, the statistics and the plans;
- [ ] keep the decisions of 06/12 unchanged.

**Why this chapter exists.** B10 can protect a resource, but the catalogue still
only knows how to read a page sorted by date. A real catalogue must answer "find a
drill", "show the new objects", "sort by name" and "how many objects per
category?". These questions arrive together and must stay in the database, not in
the API's memory. B11 also shows how to add an index without guessing: we measure
with `EXPLAIN`.

```mermaid
flowchart LR
    B09["B09<br/>relations<br/>N+1 fixed"] --> B10["B10<br/>permissions<br/>roles, ownership"]
    B10 --> B11["B11<br/>advanced queries<br/>search, stats, indexes"]
    B11 --> B12["B12<br/>going to production"]
```

**What we do not do yet.** We do not do full-text search with a French dictionary.
We do not fold accents. We do not cache the statistics. We do not do cursor-based
pagination. We do not touch the loan routes. We do not change any decision of B05,
B08, B09 or B10.

**Decisions approved on December 6, 2026, kept unchanged.**

| Topic | Decision |
|---|---|
| Hashing | Argon2id, OWASP parameters already written in B03 |
| Session | 8-hour server-side session |
| Cookie | `HttpOnly`, `SameSite=Lax`, `Secure` in production |
| Limiting | 5 attempts per 15-minute window |
| Errors | RFC 9457, `application/problem+json` |
| ORM | TypeORM 1.1.4 |
| Compiler | TypeScript 6.0.3 |
| Schema | `synchronize: false`, versioned migrations |

**How to read this chapter.** The folder is already complete and runs on its own.
First read the goal and the tree, then replay the steps. The files
`src/catalogue/infrastructure/depot-materiel.typeorm.ts`,
`src/statistiques/infrastructure/depot-statistiques.typeorm.ts`,
`migrations/1764850600000-AjouterIndexRechercheEtStatistiques.ts` and
`test/integration/recherche-statistiques.integration-spec.ts` deserve a
line-by-line read.

## 2. Tree

```text
B11-requetes-avancees/
  src/
    main.ts                             starts Nest and reads the configuration
    app.module.ts                       also imports StatistiquesModule
    config/                             environments, database, validation
    common/                             errors, filters, interception, serialization
    base-de-donnees/
      entites/                          utilisateur, materiel, emprunt, categorie
    utilisateurs/                       accounts and roles
    auth/                               login, session, guards
    catalogue/
      catalogue.controller.ts           GET with filters, POST, PATCH, DELETE
      catalogue.service.ts              pagination and permissions
      dto/
        pagination.dto.ts               page and size
        lister-materiels.dto.ts         NEW: q, state, category, sort
      domain/
        depot-materiel.ts               NEW: FiltresMateriels, typed sort
      infrastructure/
        depot-materiel.typeorm.ts       NEW: complete QueryBuilder
      catalogue.module.ts               assembles the catalogue
    statistiques/                       NEW module
      statistiques.controller.ts        GET /statistiques/materiels
      statistiques.service.ts           exposes the repository contract
      domain/depot-statistiques.ts      types of the aggregates
      infrastructure/
        depot-statistiques.typeorm.ts   GROUP BY and COUNT
      statistiques.module.ts            wires TypeORM and the repository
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
    setup-environnement.ts              NODE_ENV=test + throwaway URL
    support/base-de-test.ts             starts a throwaway PostgreSQL
    base-de-donnees.e2e-spec.ts         catalogue and constraints
    utilisateurs.e2e-spec.ts            accounts and serialization
    auth.e2e-spec.ts                    authentication
    integration/
      recherche-statistiques.integration-spec.ts   NEW: q, stats, EXPLAIN
      ...                               other files from B07 to B10
  docs/
    12-advanced-queries.md             NEW: query builder, index, EXPLAIN
    adr/0006-queries-and-indexes.md       NEW: decision of B11
    ...                                 docs from B01 to B10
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

The files marked `NEW` are the only additions compared to B10. The others are
modified to wire the filters and the statistics.

## 3. The steps — 1 commit = 1 step

### Preparation

The foundation accepts Node `^22.22.3`, `^24.15.0` or `>=26.0.0`. Node **26.14.0**
is recommended.

```bash
node --version
npm --version
```

We start from the **final code of B10**. If you do not have it, copy the folder
`B10-droits` under the name `B11-requetes-avancees`, without `node_modules`, `dist`,
`coverage`, `.pgdata` or `.env`.

The delivered folder is already complete. The steps below show how to replay it
cleanly, with one commit per step if you wish. If you follow the folder as is, go
directly to reading the files and to the exercise.

### Steps table

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Start from B10 | the whole folder | `npm ci` | `chore(b11): initialize chapter from b10` |
| 2 | Type the filters and the DTO | `depot-materiel.ts`, `lister-materiels.dto.ts`, tests | `npm run test:unit` | `feat(b11): add catalogue filters` |
| 3 | Extend the catalogue query | adapter, service, tests | `npm run test:unit` | `feat(b11): add search and sort query builder` |
| 4 | Add the statistics | `statistiques` module, `app.module.ts`, tests | `npm run test:unit` | `feat(b11): add catalogue statistics` |
| 5 | Add the migration and the indexes | migration `0007`, schema test | `npm run test:integration` | `feat(b11): add search indexes` |
| 6 | Test search, filters and EXPLAIN | integration test | `npm test` | `test(b11): cover search, statistics and indexes` |
| 7 | Write the documentation | `docs/12-*`, `docs/adr/0006-*`, `README.md`, `GUIDE.md`, `openapi.yaml` | `npm run lint && npm test && npm run build` | `docs(b11): add advanced queries chapter guide` |
| 8 | Link the chapter to the curriculum | `../README.md`, `../docs/VERSIONS.md` | review | `docs: list b11 chapter and versions` |

Rules for the table:

- one step = one understandable change;
- one verification command = one observable result;
- one commit = one step, with a message in English;
- if a step breaks the project, it is split into two.

### Detail of each step

#### Step 1 — Start from B10

**Goal.** Get a project identical to the end of B10, which installs on its own.

**Command.**

```bash
npm ci
```

**What changes.** No new dependency. B11 reuses NestJS 12, TypeORM 1.1.4,
`@nestjs/config`, `class-validator` and the test tools of B10. `pg_trgm` is a
PostgreSQL extension, not an npm package.

**Verification.**

```bash
npm test
```

The B10 tests still pass. This is the starting point.

**Commit.**

```bash
git add B11-requetes-avancees
git commit -m "chore(b11): initialize chapter from b10"
```

#### Step 2 — Type the filters and the DTO

**Goal.** Describe a catalogue page with a clear object, then validate the URL
parameters.

**What changes.**

- `src/catalogue/domain/depot-materiel.ts` adds `ETATS_MATERIEL`,
  `TRIS_MATERIEL`, `EtatMateriel`, `TriMateriel` and `FiltresMateriels`;
- `DepotMateriel.listerVisibles` receives a single `FiltresMateriels` object;
- `src/catalogue/dto/lister-materiels.dto.ts` adds `q`, `etat` and `tri`;
- `src/catalogue/dto/pagination.dto.spec.ts` covers the new values.

**Verification.**

```bash
npm run test:unit
```

The tests reject an unknown state, an unknown sort and a one-character search.

**Commit.**

```bash
git add B11-requetes-avancees
git commit -m "feat(b11): add catalogue filters"
```

#### Step 3 — Extend the catalogue query

**Goal.** Apply the search, the filters and the sort in the same query as the
pagination.

**What changes.**

- `src/catalogue/infrastructure/depot-materiel.typeorm.ts` builds the query with
  `QueryBuilder`;
- the search uses `LIKE` on `lower(nom)` and `lower(description)`;
- `echapperLike` protects the wildcards;
- the filter by state and the `nom` sort are added;
- `src/catalogue/catalogue.service.ts` passes the filter object;
- the doubles of `catalogue.service.spec.ts` follow the new contract.

**Verification.**

```bash
npm run test:unit
```

**Commit.**

```bash
git add B11-requetes-avancees
git commit -m "feat(b11): add search and sort query builder"
```

#### Step 4 — Add the statistics

**Goal.** Compute aggregates in SQL without loading the rows.

**What changes.**

- `src/statistiques/domain/depot-statistiques.ts` describes the exposed numbers;
- `src/statistiques/infrastructure/depot-statistiques.typeorm.ts` computes the
  totals with `GROUP BY`, `COUNT` and an outer join;
- `src/statistiques/statistiques.service.ts` and
  `src/statistiques/statistiques.controller.ts` expose
  `GET /statistiques/materiels`;
- `src/statistiques/statistiques.module.ts` wires TypeORM;
- `src/app.module.ts` imports the module;
- unit tests cover the service and the controller.

**Verification.**

```bash
npm run test:unit
```

**Commit.**

```bash
git add B11-requetes-avancees
git commit -m "feat(b11): add catalogue statistics"
```

#### Step 5 — Add the migration and the indexes

**Goal.** Create the indexes that serve the measured queries, without
`synchronize: true`.

**What changes.**

- `migrations/1764850600000-AjouterIndexRechercheEtStatistiques.ts` enables
  `pg_trgm`;
- it replaces `materiel_visible_idx` with `materiel_visible_cree_id_idx`;
- it adds `materiel_visible_etat_cree_idx` and the two GIN search indexes;
- `test/integration/catalogue-et-schema.integration-spec.ts` expects seven
  migrations.

**Verification.**

```bash
npm run test:integration
```

With a local database:

```bash
npm run migration:run
npm run migration:show
```

The seven migrations must be marked `[X]`.

**Commit.**

```bash
git add B11-requetes-avancees
git commit -m "feat(b11): add search indexes"
```

#### Step 6 — Test search, filters and EXPLAIN

**Goal.** Prove the behavior against a real PostgreSQL and verify each index with
a plan.

**What changes.** Addition of
`test/integration/recherche-statistiques.integration-spec.ts`. It covers:

1. search in the name, case-insensitive;
2. search in the description;
3. `%` treated as a literal character;
4. filter by state and exclusion of hidden records;
5. filter by category without losing the other categories;
6. combination of search + state + category;
7. sort by name;
8. pagination after filters;
9. `400` rejection of invalid parameters;
10. exact statistics;
11. empty category with a total of zero;
12. `EXPLAIN` plans of the four indexes.

**Verification.**

```bash
npm test
```

Real results of the folder:

```text
28 files / 209 unit tests
8 files / 50 integration tests
3 files / 30 e2e tests
```

**Commit.**

```bash
git add B11-requetes-avancees
git commit -m "test(b11): cover search, statistics and indexes"
```

#### Step 7 — Write the documentation

**Goal.** Make the chapter usable by someone who has never read an `EXPLAIN` plan.

**What changes.** Creation of `docs/12-advanced-queries.md` and
`docs/adr/0006-queries-and-indexes.md`; update of
`docs/00-data-model.md`, `docs/02-migrations.md`, `README.md`,
`GUIDE.md` and `openapi.yaml`.

**Verification.**

```bash
npm run lint
npm test
npm run build
npm run typecheck
```

**Commit.**

```bash
git add B11-requetes-avancees
git commit -m "docs(b11): add advanced queries chapter guide"
```

#### Step 8 — Link the chapter to the curriculum

**Goal.** Update the training index and the versions table.

**What changes.** The root `README.md` marks B11 as available;
`docs/VERSIONS.md` notes the verification of B11.

**Commit.**

```bash
git add README.md docs/VERSIONS.md
git commit -m "docs: list b11 chapter and versions"
```

## 4. File-by-file explanation

### 4.1 The path of a filtered page

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant CT as CatalogueController
    participant S as CatalogueService
    participant D as DepotMaterielTypeOrm
    participant P as PostgreSQL

    C->>CT: GET /materiels?q=perceuse&etat=bon&tri=nom
    CT->>CT: ListerMaterielsDto validates and cleans
    CT->>S: listerMateriels(filtres)
    S->>D: listerVisibles(filtres)
    D->>P: SELECT ... WHERE ... LIKE ... ORDER BY ... LIMIT
    P-->>D: page + total
    D-->>S: MaterielVue[]
    S-->>CT: { elements, pagination }
    CT-->>C: { donnees, meta } envelope
```

A single query carries the filters, the search, the sort and the pagination. The
service only computes `nombre_pages`.

### `src/catalogue/domain/depot-materiel.ts`

**Role.** Describe the filters and the accepted values, without depending on
TypeORM.

**The important lines.**

1. `ETATS_MATERIEL` and `TRIS_MATERIEL` are `as const` arrays;
2. `EtatMateriel` and `TriMateriel` are the corresponding unions;
3. `FiltresMateriels` groups `page`, `taille`, `categorie`, `q`, `etat` and
   `tri`;
4. `DepotMateriel.listerVisibles` receives this object.

**Keep in mind.** A filter object avoids positional parameters:
`listerVisibles(1, 10, undefined, 'perceuse')` is unreadable and fragile.

**Trap.** Leaving `etat: string` everywhere lets `casse` through to SQL, where the
`CHECK` constraint rejects the query with a barely readable error.

### `src/catalogue/dto/lister-materiels.dto.ts`

**Role.** Validate the URL parameters before the service.

**The important lines.**

1. `@Transform` removes spaces and lowercases;
2. `@MinLength(2)` and `@MaxLength(80)` bound `q`;
3. `@IsIn([...ETATS_MATERIEL])` rejects an unknown state;
4. `@IsIn([...TRIS_MATERIEL])` rejects an unknown sort;
5. `tri` is `recent` by default;
6. `categorie` keeps its slug validation.

**Keep in mind.** A DTO protects the database and the service: the repository can
assume that `etat` is already `neuf`, `bon` or `use`.

**Trap.** Not normalizing `q`: `LIKE` on `lower(nom)` compares a lowercase value
to an uppercase search and finds nothing.

### `src/catalogue/infrastructure/depot-materiel.typeorm.ts`

**Role.** Translate the filters into a complete SQL query.

**The important lines.**

1. `createQueryBuilder('materiel')` sets the main alias;
2. `leftJoinAndSelect` loads the owner and the categories;
3. `where('materiel.masqueLe IS NULL')` excludes withdrawn records;
4. `distinct(true)` avoids counting twice an item that has two categories;
5. the `categorie_filtre` join filters without replacing the loading join;
6. `etat` is added with a named parameter;
7. `q` becomes a `%mot%` pattern after `echapperLike`;
8. `ESCAPE '\'` makes the wildcards literal;
9. `tri` chooses the order and `id` breaks ties;
10. `skip` and `take` paginate, `getManyAndCount` returns the page and the total.

**Keep in mind.** The SQL is built with parameters (`:etat`, `:motif`), never by
concatenating values.

**Trap.** `orderBy('lower(materiel.nom)', 'ASC')` fails with
`"lower(materiel" alias was not found`. TypeORM expects an alias and a property.
We sort on `materiel.nom`.

### `src/catalogue/catalogue.service.ts`

**Role.** Pass the filters and compute the pagination.

**The important lines.**

1. `listerMateriels(pagination)` calls `depot.listerVisibles(pagination)`;
2. `total` comes from the repository after the filters;
3. `nombre_pages` uses `Math.ceil(total / taille)`;
4. the ownership rules of B10 stay unchanged.

**Keep in mind.** The service does not redo the filtering: it never loads the
table. It only decides the shape of the page.

**Trap.** Computing `total` before the filters would give a wrong page count.

### `src/statistiques/domain/depot-statistiques.ts`

**Role.** Describe the exposed aggregates.

**The important lines.**

1. `TotalParEtat` contains `etat` and `total`;
2. `TotalParCategorie` contains `id`, `nom`, `slug` and `total`;
3. `StatistiquesMateriels` groups the six numbers of the response;
4. `DEPOT_STATISTIQUES` is the injection token.

**Keep in mind.** The domain does not say how to count; it only says what the API
promises.

**Trap.** Exposing a TypeORM entity directly would leak internal columns and tie
the contract to the database.

### `src/statistiques/infrastructure/depot-statistiques.typeorm.ts`

**Role.** Compute the aggregates in SQL.

**The important lines.**

1. `Promise.all` runs the six computations in parallel;
2. `count({ where: { masqueLe: IsNull() } })` counts the visible records;
3. `compterParEtat` does `GROUP BY etat` and `COUNT(*)::int`;
4. `compterParCategorie` uses `leftJoin` with the condition
   `masqueLe IS NULL` in the `ON`;
5. `COUNT(materiel.id)` counts zero for a category without items;
6. `compterSansCategorie` does `leftJoin` then `categorie.id IS NULL`;
7. `trouverDernierePublication` uses `MAX(creeLe)` and returns `null` if the
   catalogue is empty;
8. the `bigint`s are converted to numbers at the boundary.

**Keep in mind.** To keep the zeros, the exclusion condition goes in the `ON` of
the outer join, not in the `WHERE`.

**Trap.** Putting `WHERE materiel.masque_le IS NULL` after a `leftJoin` turns the
outer join into an inner join and makes the empty categories disappear.

### `src/statistiques/statistiques.service.ts` and `statistiques.controller.ts`

**Role.** Expose `GET /statistiques/materiels`.

**The important lines.**

1. the service injects `DEPOT_STATISTIQUES` and delegates;
2. the controller contains no computation rule;
3. the route is public: the aggregates contain no personal data;
4. the `donnees`/`meta` envelope applies automatically.

**Keep in mind.** A thin controller stays easy to test and to read.

**Trap.** Counting in the controller would make the computation impossible to
reuse from a script or a future cache.

### `migrations/1764850600000-AjouterIndexRechercheEtStatistiques.ts`

**Role.** Create the indexes of B11 and enable `pg_trgm`.

**The important lines.**

1. `CREATE EXTENSION IF NOT EXISTS pg_trgm` enables trigrams;
2. `DROP INDEX IF EXISTS materiel_visible_idx` replaces the old index;
3. `materiel_visible_cree_id_idx` covers the recent sort;
4. `materiel_visible_etat_cree_idx` covers the state filter then the sort;
5. the two GIN indexes cover `lower(nom)` and `lower(description)`;
6. all the indexes are partial (`WHERE masque_le IS NULL`);
7. `down` recreates the old index and removes the extension.

**Keep in mind.** An index must answer a query. The guide shows the plan that uses
it.

**Trap.** Creating an index on `nom` without `lower` does not serve the query that
compares `lower(nom)`.

### `test/integration/recherche-statistiques.integration-spec.ts`

**Role.** Prove the search, the filters, the statistics and the indexes against a
real PostgreSQL.

**The important lines.**

1. `preparerCatalogue` creates two owners, three categories and eight items, one
   of which is hidden;
2. the tests call the HTTP routes like a client;
3. `q=100%25` verifies the wildcard escaping;
4. the expected statistics are exact: 7 visible, 5 `bon`, 1 `neuf`,
   1 `use`, 3 without a category;
5. the empty category test creates a category without items and expects a total
   of zero;
6. the `EXPLAIN` test inserts 20,000 rows, runs `VACUUM (ANALYZE)`, opens a
   transaction, forces `enable_seqscan = off` and reads the JSON plans;
7. each plan must contain the name of the expected index.

**Keep in mind.** An index test does not only check that the query works: it
checks that the planner can use the index.

**Trap.** Testing `EXPLAIN` on three rows proves nothing: PostgreSQL prefers a
sequential scan on a small table.

### `docs/12-advanced-queries.md` and `docs/adr/0006-queries-and-indexes.md`

**Role.** Go deeper into the concepts and keep the decision.

**The important lines.**

1. the note explains `QueryBuilder`, escaping, indexes and `EXPLAIN`;
2. it shows the real plans of the four indexes;
3. the ADR compares `LIKE`, full-text search and indexes;
4. the ADR recalls that the decisions of 06/12 do not change.

**Keep in mind.** An index decision must be reread with the query and the plan,
not only with the index name.

**Trap.** Adding an index "to go faster" without a plan or a measurement creates a
hidden debt.

## 5. Common errors

| Symptom | Likely cause | Fix |
|---|---|---|
| `"lower(materiel" alias was not found` | expression passed to `orderBy` | sort on `materiel.nom` or go through `addSelect` |
| `q=100%` returns the whole catalogue | wildcards not escaped | escape `\`, `%`, `_` and add `ESCAPE` |
| The search finds nothing in uppercase | `q` not normalized | lowercase `q` in the DTO |
| The trigram index does not appear in the plan | table too small | fill the table and `VACUUM (ANALYZE)` |
| `extension "pg_trgm" is not available` | extension missing | install `postgresql-contrib` or use `embedded-postgres` |
| The category filter loses the other categories | condition on the loading alias | keep a separate filter join |
| An empty category disappears from the stats | `WHERE` on the joined table | put the condition in the `ON` |
| `COUNT` comes back as a string | PostgreSQL `bigint` | cast to `::int` |
| The pagination total is wrong | counting before the filters | count after the `WHERE`s |
| The pages change order | no tie-breaker | add `id` to the sort |
| `operator does not exist: text ~~ ...` | index expression different from the query | align `lower(...)` on both sides |
| The `EXPLAIN` test fails on a small set | legitimate sequential plan | insert many rows and force `enable_seqscan = off` |
| `migrations` still expects 6 rows | B10 test not updated | expect 7 migrations |
| The integration test stays blocked | port `55432` already in use | stop the other run |

### Why `orderBy('lower(...)')` fails

TypeORM reads the string `lower(materiel.nom)` as an alias followed by a property.
It looks for an alias named `lower(materiel`, does not find it and raises:

```text
TypeORMError: "lower(materiel" alias was not found. Maybe you forgot to join it?
```

The fix is to sort on the column:

```ts
requete.orderBy('materiel.nom', 'ASC').addOrderBy('materiel.id', 'ASC');
```

This is a real error encountered while writing this chapter.

### Seeing a real plan

With a local database that contains the demo data:

```bash
psql "$DATABASE_URL" -c "EXPLAIN (COSTS OFF)
SELECT id FROM materiel
 WHERE masque_le IS NULL
 ORDER BY cree_le DESC, id DESC
 LIMIT 10;"
```

On a small table, the answer can be a `Seq Scan`. This is normal. The integration
test fills the table with 20,000 rows and forces `enable_seqscan = off` to prove
that the index exists.

### Why `pg_trgm` and not a B-tree index

A B-tree index on `nom` can search for `LIKE 'perce%'` (prefix). It cannot search
for `LIKE '%percussion%'` (anywhere). `pg_trgm` splits the text into groups of
three characters and a GIN index finds the rows that contain these groups. That is
what makes the non-anchored search usable.

## 6. Corrected exercise

### Statement

Add a public route `GET /statistiques/proprietaires` that returns the **five
owners** with the most visible items.

```text
GET /statistiques/proprietaires
```

- the route only counts the items whose `masque_le` is null;
- it returns `proprietaire_id`, `nom` and `total`;
- it sorts by descending total, then by ascending name;
- it limits to five rows;
- a unit test and an integration test cover the result.

### Constraints

- [ ] `TotalParProprietaire` is added to the statistics domain;
- [ ] `DepotStatistiques` receives `listerProprietaires(limite)`;
- [ ] the TypeORM adapter uses `innerJoin`, `groupBy` and `orderBy`;
- [ ] `StatistiquesService` and `StatistiquesController` expose the route;
- [ ] no new dependency;
- [ ] `npm run lint`, `npm test` and `npm run build` pass.

### Hint

The `materiel.proprietaire` join has existed since B09. Use
`COUNT(materiel.id)::int`, `groupBy('proprietaire.id')`,
`addGroupBy('proprietaire.nom')` and `limit(limite)`. The index
`materiel_proprietaire_id_idx` has already existed since B02.

### Correction

**1. The domain.**

```ts
// src/statistiques/domain/depot-statistiques.ts
export interface TotalParProprietaire {
  proprietaire_id: number;
  nom: string;
  total: number;
}

export interface DepotStatistiques {
  calculerMateriels(): Promise<StatistiquesMateriels>;
  listerProprietaires(limite: number): Promise<TotalParProprietaire[]>;
}
```

**2. The TypeORM adapter.**

```ts
// src/statistiques/infrastructure/depot-statistiques.typeorm.ts
async listerProprietaires(
  limite: number,
): Promise<TotalParProprietaire[]> {
  const lignes = await this.materiels
    .createQueryBuilder('materiel')
    .innerJoin('materiel.proprietaire', 'proprietaire')
    .select('proprietaire.id', 'proprietaire_id')
    .addSelect('proprietaire.nom', 'nom')
    .addSelect('COUNT(materiel.id)::int', 'total')
    .where('materiel.masqueLe IS NULL')
    .groupBy('proprietaire.id')
    .addGroupBy('proprietaire.nom')
    .orderBy('COUNT(materiel.id)', 'DESC')
    .addOrderBy('proprietaire.nom', 'ASC')
    .limit(limite)
    .getRawMany<{
      proprietaire_id: string;
      nom: string;
      total: number;
    }>();

  return lignes.map((ligne) => ({
    proprietaire_id: Number(ligne.proprietaire_id),
    nom: ligne.nom,
    total: Number(ligne.total),
  }));
}
```

**3. The service.**

```ts
// src/statistiques/statistiques.service.ts
listerProprietaires(): Promise<TotalParProprietaire[]> {
  return this.depot.listerProprietaires(5);
}
```

**4. The controller.**

```ts
// src/statistiques/statistiques.controller.ts
@Get('proprietaires')
async proprietaires(): Promise<TotalParProprietaire[]> {
  return this.statistiques.listerProprietaires();
}
```

**5. The unit test.**

```ts
// src/statistiques/statistiques.service.spec.ts
it('demande les cinq premiers propriétaires', async () => {
  const listerProprietaires = vi
    .fn()
    .mockResolvedValue([
      { proprietaire_id: 1, nom: 'Camille', total: 3 },
    ]);
  const service = new StatistiquesService({
    calculerMateriels: vi.fn(),
    listerProprietaires,
  });

  await expect(service.listerProprietaires()).resolves.toHaveLength(1);
  expect(listerProprietaires).toHaveBeenCalledWith(5);
});
```

**6. The integration test.**

```ts
// test/integration/recherche-statistiques.integration-spec.ts
it('classe les propriétaires par nombre de matériels visibles', async () => {
  const camille = await creerUtilisateur(contexte.base.dataSource, {
    email: 'camille@exemple.test',
    nom: 'Camille',
  });
  const alex = await creerUtilisateur(contexte.base.dataSource, {
    email: 'alex@exemple.test',
    nom: 'Alex',
  });

  await creerMateriel(contexte.base.dataSource, {
    proprietaireId: camille.id,
    nom: 'Perceuse',
  });
  await creerMateriel(contexte.base.dataSource, {
    proprietaireId: camille.id,
    nom: 'Scie',
  });
  await creerMateriel(contexte.base.dataSource, {
    proprietaireId: alex.id,
    nom: 'Raclette',
  });
  await creerMateriel(contexte.base.dataSource, {
    proprietaireId: alex.id,
    nom: 'Fondue',
    masqueLe: new Date('2026-12-01T10:00:00Z'),
  });

  const reponse = await request(contexte.app.getHttpServer()).get(
    '/statistiques/proprietaires',
  );

  expect(reponse.status).toBe(200);
  expect(reponse.body.donnees).toEqual([
    { proprietaire_id: Number(camille.id), nom: 'Camille', total: 2 },
    { proprietaire_id: Number(alex.id), nom: 'Alex', total: 1 },
  ]);
});
```

### Verification

```bash
npm run lint
npm test
npm run build
```

Expected result: everything passes, and the owner whose items are all hidden does
not appear.

### What the exercise teaches

A statistic is an aggregation query, not a JavaScript loop. The join to
`proprietaire` already exists: we can group on it without adding a table. The
`materiel_proprietaire_id_idx` index from B02 already serves this kind of query.

## 7. Going further

- **TypeORM — Select using Query Builder** —
  <https://typeorm.io/docs/query-builder/select-query-builder> — aliases,
  parameters, `skip`/`take`, `groupBy` and raw results.
- **PostgreSQL 18 — 14.1. Using EXPLAIN** —
  <https://www.postgresql.org/docs/18/using-explain.html> — reading a plan, the
  scan nodes and the `ANALYZE`/`BUFFERS` options.
- **PostgreSQL 18 — F.35. pg_trgm** —
  <https://www.postgresql.org/docs/18/pgtrgm.html> — trigrams, operators and the
  GiST/GIN indexes for `LIKE` and `ILIKE`.

## 8. Exit checklist

- [ ] The folder runs on its own with `npm ci && npm run start:dev`.
- [ ] `cp .env.example .env` is enough to prepare a development machine.
- [ ] The seven migrations are applied and `synchronize: false` stays true.
- [ ] `GET /materiels?q=perceuse` searches in the name and the description.
- [ ] `q=100%` treats the percent sign as a literal character.
- [ ] `GET /materiels?etat=bon` filters without showing the hidden records.
- [ ] `GET /materiels?categorie=jardin` keeps the record's other categories.
- [ ] `GET /materiels?tri=nom` sorts by name with `id` as a tie-breaker.
- [ ] The pagination counts the total after the filters.
- [ ] `GET /statistiques/materiels` returns the six aggregates.
- [ ] An empty category appears with a total of zero.
- [ ] The four indexes are used in the `EXPLAIN` plans of the test.
- [ ] `npm run lint` passes.
- [ ] `npm run test:unit` passes (28 files, 209 tests).
- [ ] `npm run test:cov` respects the thresholds `95 / 90 / 95 / 95`:
      statements 100%, branches 91.87%, functions 100%, lines 100%.
- [ ] `npm run test:integration` passes (8 files, 50 tests).
- [ ] `npm run test:e2e` passes (3 files, 30 tests).
- [ ] `npm test` passes (209 unit, 50 integration, 30 e2e).
- [ ] `npm run build` passes.
- [ ] `npm run typecheck` passes.
- [ ] Each step has its commit in English if you replay the chapter.
- [ ] Each important file is explained.
- [ ] The common errors have a symptom, a cause and a fix.
- [ ] The exercise has a statement, a hint, a correction and a verification.
- [ ] The versions are exact and `package-lock.json` is committed.
- [ ] No secret, no real `.env` file.
- [ ] No city or country name in the examples.
- [ ] The sources are cited and free.
- [ ] The approved decisions of B05, B08, B09 and B10 are kept unchanged.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [B10 — Permissions: admin and user](../B10-droits/GUIDE.md) · **Next step:** [B12 — Going to production](../B12-mise-en-production/GUIDE.md)
<!-- parcours-nav-footer:end -->
