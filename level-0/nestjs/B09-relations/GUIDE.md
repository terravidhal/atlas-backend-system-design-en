# B09 — Relations between entities

<!-- parcours-nav:start -->
> **You are here: step 34 of 47 in the path.** Block: Project B « Equipment lending », chapter B09.
> **Difficulty: medium** — database or Docker.
<!-- parcours-nav:end -->

> **Duration**: 5 to 7 h · **Prerequisites**: B08 completed ·
> **Deliverable**: a catalogue that returns the owner and the categories of
> each item, with explicit loading and an N+1 problem measured then fixed.

## 1. Objective

At the end of this chapter, you know how to:

- [ ] explain the difference between one-to-many and many-to-many;
- [ ] say which side owns the foreign key and which side carries `@JoinTable`;
- [ ] add `@ManyToOne` and `@OneToMany` without changing the existing schema;
- [ ] add a `@ManyToMany` with a join table and a migration;
- [ ] load a relation explicitly, without `eager: true`;
- [ ] recognize an N+1 problem and fix it with a join;
- [ ] measure the number of queries with a TypeORM logger;
- [ ] filter the catalogue by category without losing the other categories;
- [ ] test the relations and N+1 against a real PostgreSQL;
- [ ] keep the B05 and B08 decisions unchanged.

**Why this chapter exists.** B08 knows how to configure the application, but the
catalogue still returns only `proprietaire_id` and no category. To display the
owner's name, a client would have to call `GET /utilisateurs/:id` for each item.
To classify the objects, a new table would be needed. B09 teaches how to describe
these links in TypeORM, how to load them at the right time and how to avoid the
per-row query.

```mermaid
flowchart LR
    B07["B07<br/>integration tests<br/>real database, isolation"] --> B08["B08<br/>configuration<br/>validation, secrets"]
    B08 --> B09["B09<br/>TypeORM relations<br/>explicit loading, N+1"]
    B09 --> B10["B10<br/>permissions<br/>admin and user"]
```

**What we do not do yet.** We do not implement `POST /materiels` or the loan
routes: they arrive in B10 with the permissions. We enable neither `eager` nor
`lazy`. We do not create a link entity with additional columns: the current need
is a simple classification. We do not add a cache: the N+1 fix is enough for this
chapter.

**Decisions validated on December 6, 2026, kept unchanged.**

| Topic | Decision |
|---|---|
| Hashing | Argon2id, OWASP parameters already written in B03 |
| Session | 8-hour server-side session |
| Cookie | `HttpOnly`, `SameSite=Lax`, `Secure` in production |
| Rate limiting | 5 attempts per 15-minute window |
| Errors | RFC 9457, `application/problem+json` |
| ORM | TypeORM 1.1.4 |
| Compiler | TypeScript 6.0.3 |
| Schema | `synchronize: false`, versioned migrations |

**How to read this chapter.** The folder is already complete and runs on its
own. Read the objective and the tree first, then replay the steps. The files
`src/base-de-donnees/entites/materiel.entity.ts`,
`src/catalogue/infrastructure/depot-materiel.typeorm.ts` and
`test/integration/relations.integration-spec.ts` deserve a line-by-line read.
The rest of the chapter explains how the catalogue consumes these relations.

## 2. Tree

```text
B09-relations/
  src/
    main.ts                             starts Nest and reads the configuration
    app.module.ts                       wires ConfigModule and the modules
    config/
      environnement.ts                  environments and validation
      configuration.ts                  configuration typed by domain
      database.config.ts                entities, migrations, synchronize: false
      data-source.ts                    DataSource for the CLI and the seed
      application.ts                    common pipes, interceptors and filter
      validation.ts                     DTO validation pipe
    common/
      serialisation/utilisateur-reponse.ts  never a hash in a response
      interception/                     envelope and response time
      filtres/filtre-exceptions-http.ts single RFC 9457 format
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
    utilisateurs/                       accounts, DTOs, Argon2id
    auth/                               login, session, guard, logout
    catalogue/
      catalogue.controller.ts           GET /materiels and /materiels/:id
      catalogue.service.ts              pagination and 404
      dto/
        pagination.dto.ts               validated page and size
        lister-materiels.dto.ts         NEW: filter by slug
      domain/
        depot-materiel.ts               contract + owner and category views
        resultat-pagine.ts              common shape of paginated lists
      infrastructure/
        depot-materiel.typeorm.ts       explicit loading, filter, fixed N+1
    sante/                              GET /sante
    seed/
      donnees-demonstration.ts          idempotent seed with categories
      seed.ts                           npm run seed command
  migrations/
    1764850000000-CreerSchemaInitial.ts
    1764850100000-AjouterContraintesEtIndex.ts
    1764850200000-AjouterEmailNormaliseUtilisateur.ts
    1764850300000-AjouterSessionsEtTentatives.ts
    1764850400000-AjouterCategoriesEtLiaisons.ts   NEW
  test/
    setup-environnement.ts              NODE_ENV=test + disposable URL
    support/base-de-test.ts             starts a disposable PostgreSQL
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
      support/
        contexte.ts                     startup and table cleanup
        fabriques.ts                    users, items, categories
        http.ts                         session cookie reading
        compteur-requetes.ts            NEW: TypeORM logger that counts
  docs/
    00-data-model.md             B09 model with categories
    02-migrations.md                    five migrations
    03-seed.md                          seed data
    10-relations.md                     NEW: relations and N+1
    adr/0004-relations.md               NEW: B09 decision
  scripts/postgres-embedded.mjs         option without Docker
  docker-compose.yml                    option with Docker
  .env.example                          names and development values
  openapi.yaml                          API contract, version 0.5.0
  vitest.config.ts                      unit tests and coverage
  vitest.config.integration.ts          integration tests + setup
  vitest.config.e2e.ts                  e2e tests + setup
  package.json                          exact versions
  package-lock.json                     dependency lock
  README.md                             quick start
  GUIDE.md                              this course
  LICENSE                               MIT license
```

The files marked `NEW` are the only additions compared with B08. The other files
were modified to use the relations.

## 3. The steps — 1 commit = 1 step

### Preparation

The base accepts Node `^22.22.3`, `^24.15.0` or `>=26.0.0`. Node **26.14.0** is
recommended.

```bash
node --version
npm --version
```

We start from the **final code of B08**. If you do not have it, copy the
`B08-configuration` folder under the name `B09-relations`, without `node_modules`,
`dist`, `coverage`, `.pgdata` or `.env`.

The delivered folder is already complete. The steps below show how to replay it
cleanly, with one commit per step if you wish. If you follow the folder as is, go
directly to reading the files and to the exercise.

### Step table

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Start from B08 | the whole folder | `npm ci` | `chore(b9): initialize chapter from b8` |
| 2 | Add the one-to-many relations | `entites/utilisateur.entity.ts`, `materiel.entity.ts`, `emprunt.entity.ts` | `npm run typecheck` | `feat(b9): add one-to-many relations` |
| 3 | Add categories and the join table | `categorie.entity.ts`, migration `0005`, `database.config.ts` | `npm run test:integration` | `feat(b9): add categories and join table` |
| 4 | Load explicitly in the catalogue | `catalogue/domain`, `dto`, `infrastructure`, `controller`, `service` | `npm run test:unit` | `feat(b9): load relations in the catalogue` |
| 5 | Measure and fix N+1 | `relations.integration-spec.ts`, `compteur-requetes.ts` | `npm run test:integration` | `perf(b9): measure and fix the n+1 query` |
| 6 | Update the seed and the tests | `seed/`, `fabriques.ts`, `contexte.ts`, e2e | `npm test` | `test(b9): cover relations, seed and e2e` |
| 7 | Write the documentation | `docs/10-*`, `docs/adr/0004-*`, `README.md`, `GUIDE.md`, `openapi.yaml` | `npm run lint && npm test && npm run build` | `docs(b9): add relations chapter guide` |
| 8 | Connect the chapter to the curriculum | `../README.md`, `../docs/VERSIONS.md` | proofreading | `docs: list b9 chapter and versions` |

Rules for the table:

- one step = one understandable change;
- one verification command = one observable result;
- one commit = one step, with an English message;
- if a step breaks the project, it is split in two.

### Detail of each step

#### Step 1 — Start from B08

**Goal.** Get a project identical to the end of B08, which installs on its own.

**Command.**

```bash
npm ci
```

**What changes.** No new dependency. B09 reuses NestJS 12, TypeORM 1.1.4,
`@nestjs/config` and the B08 test tools.

**Verification.**

```bash
npm test
```

The B08 tests still pass. This is the starting point.

**Commit.**

```bash
git add B09-relations
git commit -m "chore(b9): initialize chapter from b8"
```

#### Step 2 — Add the one-to-many relations

**Goal.** Make the foreign keys already present since B02 navigable.

**What changes.**

- `src/base-de-donnees/entites/utilisateur.entity.ts` receives
  `@OneToMany` to `materiels` and `emprunts`;
- `src/base-de-donnees/entites/materiel.entity.ts` receives
  `@ManyToOne` to `proprietaire` and `@OneToMany` to `emprunts`;
- `src/base-de-donnees/entites/emprunt.entity.ts` receives `@ManyToOne` to
  `materiel` and `emprunteur`;
- the `proprietaire_id`, `materiel_id` and `emprunteur_id` columns remain
  present: `@JoinColumn` reuses the same name.

**Verification.**

```bash
npm run typecheck
```

No migration is necessary: the schema does not change. The one-to-many relations
read the foreign keys created in B02.

**Commit.**

```bash
git add B09-relations
git commit -m "feat(b9): add one-to-many relations"
```

#### Step 3 — Add categories and the join table

**Goal.** Add the catalogue many-to-many relation and its migration.

**What changes.**

- `src/base-de-donnees/entites/categorie.entity.ts`;
- `@ManyToMany` on `Materiel.categories`, with `@JoinTable`;
- inverse `@ManyToMany` on `Categorie.materiels`;
- `migrations/1764850400000-AjouterCategoriesEtLiaisons.ts`;
- `src/config/database.config.ts` adds `Categorie` to the list of entities.

**Verification.**

```bash
npm run test:integration
```

The tests apply the five migrations in a disposable database. You can also run,
with a local database:

```bash
npm run migration:run
npm run migration:show
```

The five migrations must be marked `[X]`.

**Commit.**

```bash
git add B09-relations
git commit -m "feat(b9): add categories and join table"
```

#### Step 4 — Load explicitly in the catalogue

**Goal.** Return the owner and the categories in `GET /materiels` and
`GET /materiels/:id`, without `eager`.

**What changes.**

- `src/catalogue/domain/depot-materiel.ts` adds `ProprietaireVue`,
  `CategorieVue` and the corresponding fields in `MaterielVue`;
- `src/catalogue/dto/lister-materiels.dto.ts` adds the `categorie` filter;
- `src/catalogue/infrastructure/depot-materiel.typeorm.ts` uses
  `leftJoinAndSelect`, `distinct(true)` and a separate filter join;
- `src/catalogue/catalogue.service.ts` passes the category through;
- `src/catalogue/catalogue.controller.ts` exposes the new fields.

**Verification.**

```bash
npm run test:unit
```

The catalogue unit tests pass with the new views. The complete integration tests
arrive in step 5.

**Commit.**

```bash
git add B09-relations
git commit -m "feat(b9): load relations in the catalogue"
```

#### Step 5 — Measure and fix N+1

**Goal.** Prove the cost of a naive load, then show that the fixed repository
keeps a constant number of queries.

**What changes.**

- `test/integration/support/compteur-requetes.ts`: TypeORM logger that counts
  the queries;
- `test/integration/relations.integration-spec.ts`: naive and fixed comparison
  on 3 then 6 items.

**Verification.**

```bash
npm run test:integration
```

Actual test results:

| Items | Naive loading | Fixed loading |
|---|---|---|
| 3 | 10 queries | 2 queries |
| 6 | 19 queries | 2 queries |

**Commit.**

```bash
git add B09-relations
git commit -m "perf(b9): measure and fix the n+1 query"
```

#### Step 6 — Update the seed and the tests

**Goal.** Give categories to the seed data and cover the e2e routes.

**What changes.**

- `src/seed/donnees-demonstration.ts` creates Tools, Kitchen, Garden and the
  links;
- `src/seed/seed.ts` displays the number of categories;
- `test/integration/support/fabriques.ts` adds `creerCategorie` and
  `categories` to `creerMateriel`;
- `test/integration/support/contexte.ts` empties `categorie` and
  `materiel_categorie`;
- `test/base-de-donnees.e2e-spec.ts` verifies the owner, the categories and the
  filter.

**Verification.**

```bash
npm test
```

**Commit.**

```bash
git add B09-relations
git commit -m "test(b9): cover relations, seed and e2e"
```

#### Step 7 — Write the documentation

**Goal.** Make the chapter usable by someone who has never written a TypeORM
relation.

**What changes.** Creation of `docs/10-relations.md` and
`docs/adr/0004-relations.md`; update of `docs/00-data-model.md`,
`docs/02-migrations.md`, `docs/03-seed.md`, `README.md`, `GUIDE.md` and
`openapi.yaml`.

**Verification.**

```bash
npm run lint
npm test
npm run build
npm run typecheck
```

**Commit.**

```bash
git add B09-relations
git commit -m "docs(b9): add relations chapter guide"
```

#### Step 8 — Connect the chapter to the curriculum

**Goal.** Update the training index and the version table.

**What changes.** The root `README.md` marks B09 as available;
`docs/VERSIONS.md` notes the B09 verification.

**Commit.**

```bash
git add README.md docs/VERSIONS.md
git commit -m "docs: list b9 chapter and versions"
```

## 4. File-by-file explanation

### 4.1 The path of a catalogue request

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant CT as CatalogueController
    participant S as CatalogueService
    participant D as DepotMaterielTypeOrm
    participant P as PostgreSQL

    C->>CT: GET /materiels?categorie=outillage
    CT->>S: listerMateriels({ page, taille, categorie })
    S->>D: listerVisibles(page, taille, categorie)
    D->>P: SELECT item + owner + categories
    D->>P: SELECT count(DISTINCT item)
    P-->>D: rows + total
    D-->>S: MaterielVue[] with owner and categories
    S-->>CT: elements + pagination
    CT-->>C: envelope { donnees, meta }
```

Two queries are enough, whatever the number of items.

### `src/base-de-donnees/entites/materiel.entity.ts`

**Role.** Describe the item, its owner, its loans and its categories.

**Key lines.**

1. `@Column({ name: 'proprietaire_id' })` keeps the existing column.
2. `@ManyToOne(() => Utilisateur, ...)` describes the link to the owner.
3. `@JoinColumn({ name: 'proprietaire_id' })` reuses the same column.
4. `@OneToMany(() => Emprunt, ...)` describes the loans of the item.
5. `@ManyToMany(() => Categorie, ...)` describes the classification.
6. `@JoinTable({ name: 'materiel_categorie', ... })` owns the join table.
7. `Relation<...>` avoids reading the class at the type metadata time.

**Keep in mind.** The `@ManyToOne` side owns the foreign key. The `@JoinTable`
side owns the join table.

**Pitfall.** Putting `@JoinTable` on both sides creates two join tables and
inconsistent data.

### `src/base-de-donnees/entites/utilisateur.entity.ts`

**Role.** Describe the collections of a user.

**Key lines.**

1. `@OneToMany(() => Materiel, (materiel) => materiel.proprietaire)`;
2. `@OneToMany(() => Emprunt, (emprunt) => emprunt.emprunteur)`;
3. none of these relations is `eager`.

**Keep in mind.** A `@OneToMany` describes the return side of a relation whose
key is in the other table.

**Pitfall.** Forgetting the second argument `(materiel) => materiel.proprietaire`
lets TypeORM guess the link and produces a metadata error.

### `src/base-de-donnees/entites/emprunt.entity.ts`

**Role.** Link a loan to its item and to its borrower.

**Key lines.**

1. `@ManyToOne(() => Materiel, (materiel) => materiel.emprunts)`;
2. `@JoinColumn({ name: 'materiel_id' })`;
3. `@ManyToOne(() => Utilisateur, (utilisateur) => utilisateur.emprunts)`;
4. `@JoinColumn({ name: 'emprunteur_id' })`.

**Keep in mind.** A table can have several `@ManyToOne`; each one has its own
column.

**Pitfall.** Two relations that use the same column without saying so create an
ambiguity.

### `src/base-de-donnees/entites/categorie.entity.ts`

**Role.** Describe a category and its inverse side.

**Key lines.**

1. `nom` and `slug` are unique;
2. `@ManyToMany(() => Materiel, (materiel) => materiel.categories)`;
3. no `@JoinTable`: the owning side is `Materiel.categories`.

**Keep in mind.** The inverse side creates nothing; it reads the join table
created by the other side.

**Pitfall.** Adding `@JoinTable` here duplicates the join table.

### `migrations/1764850400000-AjouterCategoriesEtLiaisons.ts`

**Role.** Create `categorie` and `materiel_categorie`.

**Key lines.**

1. `categorie` has a primary key, a unique name and a unique slug;
2. `materiel_categorie` has a composite primary key;
3. the two foreign keys use `ON DELETE CASCADE`;
4. an index on `categorie_id` serves the reverse direction;
5. `down` drops the index, the join table then the `categorie` table.

**Keep in mind.** A many-to-many needs a join table; a one-to-many relation does
not.

**Pitfall.** Forgetting `ON DELETE CASCADE` leaves orphan link rows when a
category is deleted.

### `src/catalogue/infrastructure/depot-materiel.typeorm.ts`

**Role.** Translate the catalogue contract into a query that loads the relations
without N+1.

**Key lines.**

1. `leftJoinAndSelect` loads the owner and the categories;
2. `where('materiel.masqueLe IS NULL')` keeps the catalogue public;
3. `distinct(true)` avoids duplicates when an item has several categories;
4. `skip` and `take` paginate the query;
5. `innerJoin` with the `categorie_filtre` alias filters without hiding the
   other categories;
6. `getManyAndCount` runs the page and the count;
7. `trouverVisibleParId` uses `relations: { proprietaire: true, categories: true }`;
8. `versVue` converts the `bigint` values and sorts the categories by name.

**Keep in mind.** We filter with one join, we load with another. Both are in the
same query, but they do not have the same role.

**Pitfall.** Putting the category condition on the loading alias `categorie`
reduces the response to the filtered category.

### `src/catalogue/domain/depot-materiel.ts`

**Role.** Describe what the service expects from the repository.

**Key lines.**

1. `ProprietaireVue` contains only `id` and `nom`;
2. `CategorieVue` contains `id`, `nom` and `slug`;
3. `MaterielVue` contains `proprietaire` and `categories`;
4. `listerVisibles` receives an optional category slug.

**Keep in mind.** The domain knows neither TypeORM nor the join table.

**Pitfall.** Returning the owner's email in the public catalogue adds personal
data without a need.

### `src/catalogue/dto/lister-materiels.dto.ts`

**Role.** Validate the category filter.

**Key lines.**

1. the DTO extends `PaginationDto`;
2. `@IsOptional()` makes the filter optional;
3. `@Transform` trims the spaces and lowercases;
4. `@Matches(/^[a-z0-9-]+$/)` rejects invalid URL characters;
5. `@MaxLength(80)` bounds the length.

**Keep in mind.** A URL filter is an input like any other: it is validated.

**Pitfall.** Accepting any string lets costly or inconsistent queries through.

### `src/catalogue/catalogue.service.ts` and `catalogue.controller.ts`

**Role.** Paginate, compute the number of pages and put the response in the
public format.

**Key lines.**

1. the service passes `page`, `taille` and `categorie` to the repository;
2. it computes `nombre_pages` with `Math.ceil`;
3. the controller maps `MaterielVue` to `MaterielReponse`;
4. `proprietaire_id` remains present for compatibility;
5. `proprietaire` and `categories` are added.

**Keep in mind.** The response is not an entity: it is a chosen contract.

**Pitfall.** Returning the `Materiel` entity directly exposes relations loaded by
accident and breaks the contract.

### `src/seed/donnees-demonstration.ts`

**Role.** Create idempotent seed data, with categories.

**Key lines.**

1. three categories: Tools, Kitchen, Garden;
2. `assurerCategorie` looks up by `slug` before inserting;
3. `assurerMateriel` loads the existing categories with
   `relations: { categories: true }`;
4. it only fills in the missing categories;
5. the seed remains idempotent.

**Keep in mind.** A seed that adds a relation must look up what exists, not
reinsert it.

**Pitfall.** Reinserting a category on each run violates the `UNIQUE (slug)`
constraint.

### `test/integration/relations.integration-spec.ts`

**Role.** Prove explicit loading, both directions of the relations, the
many-to-many and N+1.

**Key lines.**

1. `demarrerIntegration()` starts a real PostgreSQL and applies the migrations;
2. a second `DataSource` points to the same database with a
   `CompteurRequetes`;
3. the test verifies that a relation not requested is `undefined`;
4. it loads a user with their items and loans;
5. it loads a category with its items;
6. it compares the naive load and the fixed load;
7. it verifies that 3 and 6 items give 2 queries with the fixed repository.

**Keep in mind.** An N+1 test must measure the number of queries, not only the
result.

**Pitfall.** Counting the queries by hand with `console.log` makes the test
fragile and unreadable.

### `test/integration/support/compteur-requetes.ts`

**Role.** Implement the TypeORM `Logger` contract and count the queries.

**Key lines.**

1. `logQuery` adds the query to the array;
2. `logQueryError` and `logQuerySlow` do the same;
3. `reinitialiser` empties the array;
4. `nombre` gives the current count.

**Keep in mind.** TypeORM accepts a custom logger in the `DataSource` options.

**Pitfall.** Forgetting `logging: ['query']`: the logger receives nothing.

### `test/integration/support/fabriques.ts`

**Role.** Create users, categories, items and loans for the tests.

**Key lines.**

1. `creerCategorie` creates a category with a name and a slug;
2. `creerMateriel` accepts `categories?: Categorie[]`;
3. `creerEmprunt` remains unchanged;
4. the factories use the real entities and the real database.

**Keep in mind.** A factory prepares a setting without going through the routes.

**Pitfall.** Creating the categories after the items forces a second `save`;
create them first.

### `docs/10-relations.md` and `docs/adr/0004-relations.md`

**Role.** Go deeper into the concepts and keep the decision.

**Key lines.**

1. the note explains the four types of relations;
2. it shows the join table and explicit loading;
3. it details N+1 and its measurement;
4. the ADR compares explicit relations, `eager` and manual joins;
5. the ADR recalls that the decisions of 06/12 do not change.

**Keep in mind.** A loading decision must be written once, then respected by the
following chapters.

**Pitfall.** Adding `eager: true` "to simplify" cancels the decision and makes
N+1 invisible.

## 5. Common errors

| Symptom | Probable cause | Fix |
|---|---|---|
| `materiel.proprietaire is undefined` | relation not requested | add `relations: { proprietaire: true }` or `leftJoinAndSelect` |
| The pagination total doubles | many-to-many join without `distinct` | add `distinct(true)` |
| The response contains only one category | condition placed on the loading alias | use a separate filter join |
| `Entity metadata for ... was not found` | entity missing from `database.config.ts` | add `Categorie` to `entities` |
| `relation "materiel_categorie" does not exist` | migration 0005 not applied | `npm run migration:run` |
| `Cannot access 'Utilisateur' before initialization` | circular import and metadata read too early | type the property with `Relation<Utilisateur>` |
| Duplicate `@JoinTable` | decorator on both sides | keep `@JoinTable` only on `Materiel.categories` |
| The seed fails on `categorie_slug_cle` | repeated insertion without lookup | look up by slug before inserting |
| N+1 does not appear in the logs | `logging` disabled | enable `logging: ['query']` in the measurement DataSource |
| The N+1 test is unstable | metadata queries counted | initialize the DataSource before resetting the counter to zero |
| The server does not start after adding a relation | `@JoinColumn` points to a nonexistent column | check the exact name in the migration |
| The categories are not sorted | insertion order dependent | sort in `versVue` |
| A deleted category leaves links | foreign key without `ON DELETE CASCADE` | add `ON DELETE CASCADE` in the migration |
| `Cannot read properties of undefined` in a test | `app` not initialized or database not started | check `beforeAll` and port 55432 |

### Why the filter on the loading alias hides the other categories

If you write:

```ts
.leftJoinAndSelect('materiel.categories', 'categorie')
.andWhere('categorie.slug = :categorie', { categorie })
```

the condition applies to the join that also fills `materiel.categories`. An item
classified both as "outillage" and "jardin" comes back with only one category:
"outillage".

The fix used in the repository separates the roles:

```ts
.leftJoinAndSelect('materiel.categories', 'categorie')
.innerJoin(
  'materiel.categories',
  'categorie_filtre',
  'categorie_filtre.slug = :categorie',
  { categorie },
)
```

The first join loads all the categories. The second selects the items. It is a
real error encountered while writing the chapter.

### See the real N+1 measurements

The `relations.integration-spec.ts` test displays assertions, not messages. To
find the numbers again, run:

```bash
npm run test:integration -- --reporter=verbose
```

The assertions test:

```text
3 matériels, chargement naïf : 10 requêtes
3 matériels, chargement corrigé : 2 requêtes
6 matériels, chargement naïf : 19 requêtes
6 matériels, chargement corrigé : 2 requêtes
```

## 6. Worked exercise

### Statement

Add a public route `GET /categories` that returns each category with the number
of **visible items** it contains.

```text
GET /categories
```

- response sorted by name;
- a category without a visible item returns `nombre_materiels: 0`;
- hidden items (`masque_le` not null) are not counted;
- the route does not trigger one query per category;
- an integration test covers the result.

### Constraints

- [ ] `Categorie` is already in the catalogue `TypeOrmModule.forFeature`;
- [ ] the repository uses a QueryBuilder with `leftJoin` and `COUNT`;
- [ ] the controller remains thin;
- [ ] no new dependency;
- [ ] `npm run lint`, `npm test` and `npm run build` pass.

### Hint

The inverse relation is called `Categorie.materiels`. You can join it with
`leftJoin('categorie.materiels', 'materiel', 'materiel.masqueLe IS NULL')`, then
group by category.

### Solution

**1. The domain view.**

```ts
// src/catalogue/domain/depot-materiel.ts
export interface CategorieAvecCompteVue {
  id: number;
  nom: string;
  slug: string;
  nombreMateriels: number;
}
```

**2. The repository contract.**

```ts
// src/catalogue/domain/depot-materiel.ts
export interface DepotMateriel {
  listerVisibles(
    page: number,
    taille: number,
    categorie?: string,
  ): Promise<PageMateriels>;
  trouverVisibleParId(id: number): Promise<MaterielVue | null>;
  listerCategories(): Promise<CategorieAvecCompteVue[]>;
}
```

**3. The TypeORM adapter.**

You also need to inject the `Categorie` repository:

```ts
// src/catalogue/infrastructure/depot-materiel.typeorm.ts
constructor(
  @InjectRepository(Materiel)
  private readonly depot: Repository<Materiel>,
  @InjectRepository(Categorie)
  private readonly categories: Repository<Categorie>,
) {}

async listerCategories(): Promise<CategorieAvecCompteVue[]> {
  const lignes = await this.categories
    .createQueryBuilder('categorie')
    .leftJoin(
      'categorie.materiels',
      'materiel',
      'materiel.masqueLe IS NULL',
    )
    .select('categorie.id', 'id')
    .addSelect('categorie.nom', 'nom')
    .addSelect('categorie.slug', 'slug')
    .addSelect('COUNT(materiel.id)', 'nombre_materiels')
    .groupBy('categorie.id')
    .addGroupBy('categorie.nom')
    .addGroupBy('categorie.slug')
    .orderBy('categorie.nom', 'ASC')
    .getRawMany<{
      id: string;
      nom: string;
      slug: string;
      nombre_materiels: string;
    }>();

  return lignes.map((ligne) => ({
    id: Number(ligne.id),
    nom: ligne.nom,
    slug: ligne.slug,
    nombreMateriels: Number(ligne.nombre_materiels),
  }));
}
```

**4. The service.**

```ts
// src/catalogue/catalogue.service.ts
async listerCategories(): Promise<CategorieAvecCompteVue[]> {
  return this.depot.listerCategories();
}
```

**5. The controller.**

```ts
// src/catalogue/categories.controller.ts
import { Controller, Get } from '@nestjs/common';
import { CatalogueService } from './catalogue.service.js';
import type { CategorieAvecCompteVue } from './domain/depot-materiel.js';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly catalogue: CatalogueService) {}

  @Get()
  lister(): Promise<CategorieAvecCompteVue[]> {
    return this.catalogue.listerCategories();
  }
}
```

**6. The module.**

```ts
// src/catalogue/catalogue.module.ts
imports: [TypeOrmModule.forFeature([Materiel, Categorie])],
controllers: [CatalogueController, CategoriesController],
```

**7. The integration test.**

```ts
// test/integration/relations.integration-spec.ts
it('liste les catégories avec le nombre de matériels visibles', async () => {
  const proprietaire = await creerUtilisateur(contexte.base.dataSource, {
    email: 'categories@exemple.test',
  });
  const outillage = await creerCategorie(contexte.base.dataSource, {
    nom: 'Outillage',
    slug: 'outillage',
  });
  const jardin = await creerCategorie(contexte.base.dataSource, {
    nom: 'Jardin',
    slug: 'jardin',
  });

  await creerMateriel(contexte.base.dataSource, {
    proprietaireId: proprietaire.id,
    nom: 'Perceuse',
    categories: [outillage],
  });
  await creerMateriel(contexte.base.dataSource, {
    proprietaireId: proprietaire.id,
    nom: 'Échelle',
    categories: [outillage, jardin],
  });
  await creerMateriel(contexte.base.dataSource, {
    proprietaireId: proprietaire.id,
    nom: 'Appareil masqué',
    categories: [jardin],
    masqueLe: new Date('2026-12-01T10:00:00Z'),
  });

  const reponse = await request(contexte.app.getHttpServer()).get(
    '/categories',
  );

  expect(reponse.status).toBe(200);
  expect(reponse.body.donnees).toEqual([
    { id: jardin.id, nom: 'Jardin', slug: 'jardin', nombre_materiels: 1 },
    { id: outillage.id, nom: 'Outillage', slug: 'outillage', nombre_materiels: 2 },
  ]);
});
```

### Verification

```bash
npm run lint
npm test
npm run build
```

Expected result: everything passes, and `GET /categories` returns two categories
with their counts. The hidden item is not counted.

### What the exercise teaches

An inverse relation can also be read with a QueryBuilder. `leftJoin` with a
condition on the item makes it possible to count only the visible rows, without
one query per category. It is the same idea as N+1: choose the right join in the
right place.

## 7. Going further

- **TypeORM — Relations** — <https://typeorm.io/docs/relations/relations> —
  the four types of relations and their options.
- **TypeORM — Many-to-many relations** —
  <https://typeorm.io/docs/relations/many-to-many-relations> — `@JoinTable`,
  owning side and loading.
- **TypeORM — Select using Query Builder** —
  <https://typeorm.io/docs/query-builder/select-query-builder> — joins,
  `getManyAndCount`, `skip` and `take`.

## 8. Exit checklist

- [ ] The folder runs on its own with `npm ci && npm run start:dev`.
- [ ] `cp .env.example .env` is enough to prepare a development machine.
- [ ] The five migrations are applied and `synchronize: false` remains true.
- [ ] `GET /materiels` returns `proprietaire` and `categories`.
- [ ] `GET /materiels/:id` also returns these relations.
- [ ] `GET /materiels?categorie=outillage` filters without losing the other
      categories of the item.
- [ ] A read without `relations` does not load the relation.
- [ ] No `eager: true` in the entities.
- [ ] N+1 is measured: 10 queries for 3 items, 19 for 6 in the naive version.
- [ ] The fixed repository stays at 2 queries for 3 and 6 items.
- [ ] The seed creates three categories and remains idempotent.
- [ ] `npm run lint` passes.
- [ ] `npm run test:unit` passes (21 files, 157 tests).
- [ ] `npm run test:integration` passes (6 files, 27 tests).
- [ ] `npm test` passes (157 unit, 27 integration, 30 e2e).
- [ ] `npm run test:cov` respects the `95 / 90 / 95 / 95` thresholds:
      statements 100%, branches 93.05%, functions 100%, lines 100%.
- [ ] `npm run build` passes.
- [ ] `npm run typecheck` passes.
- [ ] Each step has its English commit if you replay the chapter.
- [ ] Each important file is explained.
- [ ] The common errors have a symptom, a cause and a fix.
- [ ] The exercise has a statement, a hint, a solution and a verification.
- [ ] The versions are exact and `package-lock.json` is committed.
- [ ] No secret, no real `.env` file.
- [ ] No city or country name in the examples.
- [ ] The sources are cited and free.
- [ ] The validated B05 and B08 decisions are kept unchanged.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [B08 — Configuration by environment](../B08-configuration/GUIDE.md) · **Next step:** [B10 — Permissions: admin and user](../B10-droits/GUIDE.md)
<!-- parcours-nav-footer:end -->
