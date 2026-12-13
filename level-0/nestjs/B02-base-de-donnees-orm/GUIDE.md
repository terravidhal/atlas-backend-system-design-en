# B02 — Database, ORM, and migrations

<!-- parcours-nav:start -->
> **You are here: step 27 of 47 in the path.** Block: Project B « Equipment lending », chapter B02.
> **Difficulty: medium** — database or Docker.
<!-- parcours-nav:end -->

<!-- parcours-warning -->
> **Careful — heavier part.** This chapter needs PostgreSQL 18, or Docker, or the embedded PostgreSQL provided. Allow 8 GB of memory to be comfortable. On a weak machine, use GitHub Codespaces (2 cores, 8 GB by default). Details and limits: [docs/BEFORE-YOU-START.md](../../../docs/BEFORE-YOU-START.md).
<!-- /parcours-warning -->

> **Duration**: 5 to 7 h · **Prerequisites**: B01 completed ·
> **Deliverable**: a NestJS API connected to PostgreSQL, with two migrations,
> a seed, and e2e tests against a real database.

## 1. Objective

By the end of this chapter, you can:

- [ ] explain the role of an ORM and why we keep `synchronize: false`;
- [ ] start PostgreSQL with Docker Compose or `embedded-postgres`;
- [ ] configure TypeORM with a `DATABASE_URL` validated at startup;
- [ ] write a TypeORM entity and map it to a table;
- [ ] create, run, and revert a migration;
- [ ] wire a repository behind an interface and implement it with TypeORM;
- [ ] insert demonstration data with an idempotent seed;
- [ ] test the repository and the constraints against a real PostgreSQL.

**Why this chapter exists.** An API that keeps its data in a JavaScript array
loses everything on restart. You need a database, a versioned schema, and a way
to check that the constraints really work. B02 turns the model designed in B01
into PostgreSQL tables, then wires a first repository to those tables.

```mermaid
flowchart LR
    B01["B01<br/>model and routes<br/>NestJS skeleton"] --> B02["B02<br/>PostgreSQL<br/>entities, migrations<br/>repository, seed"]
    B02 --> B03["B03<br/>account creation<br/>and registration"]
    B02 --> B09["B09<br/>relations between entities"]
```

**What we do not do yet.** We do not create an account, we do not authenticate
anyone, and we do not add TypeORM relations (`ManyToOne`, `OneToMany`). The
write routes arrive in B03 and B09. B02 focuses on persistence and reading a
catalog.

**How to read this chapter.** The folder is already complete: you can run it
immediately. Read the objectives and the directory tree first, then replay the
steps. The migrations and the seed are deliberately small: read every line of
SQL before taking it for granted.

## 2. Directory tree

```text
B02-base-de-donnees-orm/
  src/
    main.ts                             entry point: starts Nest
    app.module.ts                       root module: database, health, catalog
    config/
      database.config.ts                reads and validates DATABASE_URL
      data-source.ts                    DataSource for the CLI and the seed
    base-de-donnees/
      base-de-donnees.module.ts         wires TypeOrmModule into Nest
      entites/
        utilisateur.entity.ts           utilisateur table
        materiel.entity.ts              materiel table
        emprunt.entity.ts               emprunt table
    catalogue/
      catalogue.module.ts               read-side business module
      catalogue.controller.ts           GET /materiels and /materiels/:id
      catalogue.service.ts              use case, 404 if absent
      domain/depot-materiel.ts          repository contract
      infrastructure/
        depot-materiel.typeorm.ts       TypeORM implementation of the contract
    sante/
      sante.module.ts                   health module
      sante.controller.ts               GET /sante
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
    00-data-model.md             tables, constraints, indexes
    01-local-postgresql.md              Docker or embedded-postgres
    02-migrations.md                    create, run, revert
    03-seed.md                          demonstration data
    adr/0001-orm.md                     TypeORM decision, proposed status
  scripts/postgres-embedded.mjs         option B without Docker
  docker-compose.yml                    option A with Docker
  .env.example                          variable names, no secret values
  openapi.yaml                          API contract for project B
  package.json                          exact versions and scripts
  package-lock.json                     dependency lock
  vitest.config.ts                      unit tests
  vitest.config.e2e.ts                  e2e tests
  tsconfig.json                         TypeScript configuration
  tsconfig.build.json                   build configuration
  nest-cli.json                         Nest CLI configuration
  .oxlintrc.json                        lint rules
  README.md                             quick start
  GUIDE.md                              this course
  LICENSE                               MIT license
```

Every important file is explained in section 4. If a file is not explained, it
has no business being in the chapter.

## 3. The steps — 1 commit = 1 step

### Preparation

The baseline accepts Node `^22.22.3`, `^24.15.0`, or `>=26.0.0`. Node **26.14.0**
is recommended.

```bash
node --version
npm --version
```

We start from the final B01 code: the NestJS skeleton, the `/sante` route, and
its tests. If you do not have it, copy the `B01-conception` folder under the name
`B02-base-de-donnees-orm`, then start again from its validated version.

### Step table

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Freeze dependencies and configuration | `package.json`, `package-lock.json`, `tsconfig*.json`, `vitest.config*.ts` | `npm ci` | `chore(b2): initialize chapter project` |
| 2 | Configure the PostgreSQL connection | `src/config/database.config.ts`, `src/config/data-source.ts` | `npm run typecheck` | `feat(b2): configure database connection` |
| 3 | Describe the three tables as entities | `src/base-de-donnees/entites/*.ts`, `base-de-donnees.module.ts` | `npm run typecheck` | `feat(b2): add database entities` |
| 4 | Create the initial schema | `migrations/1764850000000-CreerSchemaInitial.ts` | `npm run migration:run` | `feat(b2): create initial schema migration` |
| 5 | Add the exclusion constraint and indexes | `migrations/1764850100000-AjouterContraintesEtIndex.ts` | `npm run migration:run` | `feat(b2): add exclusion and indexes migration` |
| 6 | Wire the repository and read routes | `src/catalogue/`, `src/app.module.ts` | `curl /materiels` | `feat(b2): add catalogue repository on postgres` |
| 7 | Insert demonstration data | `src/seed/`, `scripts/postgres-embedded.mjs` | `npm run seed` twice | `feat(b2): seed demo data` |
| 8 | Test the repository against a real database | `src/**/*.spec.ts`, `test/`, `vitest.config*.ts` | `npm test` | `test(b2): cover repository against postgres` |
| 9 | Write the chapter documentation | `docs/`, `README.md`, `GUIDE.md`, `openapi.yaml`, `docker-compose.yml`, `.env.example` | `npm run lint && npm test && npm run build` | `docs(b2): add database chapter guide` |
| 10 | Link the chapter to the curriculum | `../README.md`, `../docs/VERSIONS.md` | review | `docs: list b2 chapter and versions` |

Rules for the table:

- one step = one understandable change;
- one verification command = one observable result;
- one commit = one step, with an English message;
- if a step breaks the project, split it in two.

### Details of each step

#### Step 1 — Freeze dependencies and configuration

**Goal.** Get a project that installs reproducibly, with TypeORM, the PostgreSQL
driver, and the migration tool.

**Command.**

```bash
npm ci
```

**What changes.** `package.json` adds:

- `typeorm@1.1.4` and `@nestjs/typeorm@12.0.3`;
- `pg@8.23.1` and `@types/pg@8.23.1`;
- `tsx@4.23.15` to run the TypeORM CLI in TypeScript;
- `dotenv@18.0.10` to load `.env`;
- `embedded-postgres@18.7.0-beta.19` as an optional local tool.

The `migration:*`, `seed`, `db:start`, and `db:stop` scripts are added.

**Verification.**

```bash
npm ci
```

The lockfile must be consistent with `package.json`. If `npm ci` fails with
`package.json and package-lock.json are in sync`, run `npm install`, then commit
both files.

**Commit.**

```bash
git add B02-base-de-donnees-orm/package.json B02-base-de-donnees-orm/package-lock.json B02-base-de-donnees-orm/tsconfig.json B02-base-de-donnees-orm/tsconfig.build.json B02-base-de-donnees-orm/nest-cli.json B02-base-de-donnees-orm/vitest.config.ts B02-base-de-donnees-orm/vitest.config.e2e.ts B02-base-de-donnees-orm/.oxlintrc.json B02-base-de-donnees-orm/.prettierrc B02-base-de-donnees-orm/.gitignore B02-base-de-donnees-orm/.editorconfig B02-base-de-donnees-orm/.gitattributes B02-base-de-donnees-orm/.node-version B02-base-de-donnees-orm/LICENSE B02-base-de-donnees-orm/.github
git commit -m "chore(b2): initialize chapter project"
```

#### Step 2 — Configure the PostgreSQL connection

**Goal.** Read `DATABASE_URL`, reject a missing or invalid value, and provide
the same options to Nest, the CLI, and the seed.

**What changes.** Creation of `src/config/database.config.ts` and
`src/config/data-source.ts`.

**Verification.**

```bash
npm run typecheck
```

Then, without a running database:

```bash
DATABASE_URL= npm run migration:show
```

The command must fail with a clear message containing
`DATABASE_URL est obligatoire`. That is the intended behavior: a missing
configuration stops the program.

**Commit.**

```bash
git add B02-base-de-donnees-orm/src/config
git commit -m "feat(b2): configure database connection"
```

#### Step 3 — Describe the three tables as entities

**Goal.** Map each TypeScript class to a PostgreSQL table.

**What changes.** Creation of the three entities and of the module that wires
TypeORM into Nest.

**Verification.**

```bash
npm run typecheck
```

Check by eye that each column of the entity exists in the migration and vice
versa. An entity that describes a missing column does not break the build, but
it breaks the first query.

**Commit.**

```bash
git add B02-base-de-donnees-orm/src/base-de-donnees
git commit -m "feat(b2): add database entities"
```

#### Step 4 — Create the initial schema

**Goal.** Create the tables, the keys, the `CHECK`s, and the `UNIQUE`s with
versioned SQL.

**What changes.** Creation of
`migrations/1764850000000-CreerSchemaInitial.ts`.

**Verification.** With a running database and a `.env`:

```bash
npm run migration:show
npm run migration:run
npm run migration:show
```

Before: two `[ ]` lines. After: two `[X]` lines.

**Commit.**

```bash
git add B02-base-de-donnees-orm/migrations/1764850000000-CreerSchemaInitial.ts
git commit -m "feat(b2): create initial schema migration"
```

#### Step 5 — Add the exclusion constraint and indexes

**Goal.** Prevent two active loans from overlapping and add the indexes for the
planned queries.

**What changes.** Creation of
`migrations/1764850100000-AjouterContraintesEtIndex.ts`.

**Verification.**

```bash
npm run migration:run
psql "postgres://prets:<mot-de-passe>@localhost:5432/prets" -c "\d emprunt"
```

The `pas_de_chevauchement` constraint must appear. The e2e test will also check
it automatically.

**Commit.**

```bash
git add B02-base-de-donnees-orm/migrations/1764850100000-AjouterContraintesEtIndex.ts
git commit -m "feat(b2): add exclusion and indexes migration"
```

#### Step 6 — Wire the repository and read routes

**Goal.** Prove that an HTTP route can read the real database without the
controller knowing about TypeORM.

**What changes.** Creation of the `catalogue` module, the `DepotMateriel`
contract, the TypeORM implementation, the service, and the controller.
`AppModule` imports the database and the catalog.

**Verification.**

```bash
npm run migration:run
npm run seed
npm run start:dev
```

In a second terminal:

```bash
curl -s http://localhost:3000/materiels
```

You must get a JSON array of visible equipment.

**Commit.**

```bash
git add B02-base-de-donnees-orm/src/catalogue B02-base-de-donnees-orm/src/app.module.ts B02-base-de-donnees-orm/src/main.ts B02-base-de-donnees-orm/src/sante
git commit -m "feat(b2): add catalogue repository on postgres"
```

#### Step 7 — Insert demonstration data

**Goal.** Have stable data for trials and tests, without duplicates.

**What changes.** Creation of `src/seed/` and of the
`scripts/postgres-embedded.mjs` script.

**Verification.**

```bash
npm run seed
npm run seed
```

Both runs must display the same count:

```text
Seed terminé : 3 utilisateur(s), 4 matériel(s), 1 emprunt(s).
```

**Commit.**

```bash
git add B02-base-de-donnees-orm/src/seed B02-base-de-donnees-orm/scripts/postgres-embedded.mjs
git commit -m "feat(b2): seed demo data"
```

#### Step 8 — Test the repository against a real database

**Goal.** Prove the migrations, the constraints, and the routes against a real
PostgreSQL, not against a fake server.

**What changes.** Creation of the unit tests, the test database support, and the
e2e test. The e2e test starts `embedded-postgres` on port 55432, creates
`prets_test`, applies the migrations, and runs the seed.

**Verification.**

```bash
npm test
```

```text
Test Files  2 passed (2)
     Tests  8 passed (8)      (unit tests)

Test Files  1 passed (1)
     Tests  8 passed (8)      (e2e tests)
```

**Commit.**

```bash
git add B02-base-de-donnees-orm/src/catalogue/catalogue.service.spec.ts B02-base-de-donnees-orm/src/config/database.config.spec.ts B02-base-de-donnees-orm/test B02-base-de-donnees-orm/vitest.config.e2e.ts
git commit -m "test(b2): cover repository against postgres"
```

#### Step 9 — Write the chapter documentation

**Goal.** Make the chapter usable by someone who has never seen the project:
startup, migrations, seed, frequent errors, exercise.

**What changes.** Creation of `docs/`, `README.md`, `GUIDE.md`,
`docker-compose.yml`, `.env.example`, and an update of `openapi.yaml`.

**Verification.**

```bash
npm run lint
npm test
npm run build
npm run typecheck
```

**Commit.**

```bash
git add B02-base-de-donnees-orm/docs B02-base-de-donnees-orm/README.md B02-base-de-donnees-orm/GUIDE.md B02-base-de-donnees-orm/openapi.yaml B02-base-de-donnees-orm/docker-compose.yml B02-base-de-donnees-orm/.env.example
git commit -m "docs(b2): add database chapter guide"
```

#### Step 10 — Link the chapter to the curriculum

**Goal.** Update the course index and the versions table.

**What changes.** The root `README.md` marks B02 as available;
`docs/VERSIONS.md` records the B02 verification.

**Commit.**

```bash
git add README.md docs/VERSIONS.md
git commit -m "docs: list b2 chapter and versions"
```

## 4. File-by-file explanation

### 4.1 The path of a read

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant CT as CatalogueController
    participant S as CatalogueService
    participant D as DepotMaterielTypeOrm
    participant DB as PostgreSQL

    C->>CT: GET /materiels
    CT->>S: listerMateriels()
    S->>D: listerVisibles()
    D->>DB: SELECT ... WHERE masque_le IS NULL
    DB-->>D: rows
    D-->>S: MaterielVue[]
    S-->>CT: MaterielVue[]
    CT-->>C: 200 JSON
```

The controller does not know TypeORM. The service does not know SQL. Only the
infrastructure adapter talks to the database.

### `src/config/database.config.ts`

**Role.** Read `DATABASE_URL`, validate it, and build the common options.

**The important lines.**

1. `import 'dotenv/config'`: loads `.env` if it exists. Variables already present
   in the environment are not overwritten.
2. `lireUrlBase()`: rejects a missing variable, a string that is not a URL, and
   a protocol other than `postgres:` or `postgresql:`.
3. `synchronize: false`: TypeORM never modifies the schema on its own.
4. `migrationsRun: false`: migrations are run explicitly.
5. `migrations: ['migrations/*.ts']`: the CLI and the tests find the files.

**Key takeaway.** A missing configuration must stop the program with a clear
message, not produce an obscure error later.

**Pitfall.** Never hardcode a password in this file. It comes from
`DATABASE_URL`, hence from the environment.

### `src/config/data-source.ts`

**Role.** Export a `DataSource` for the TypeORM CLI and the seed.

**The important lines.**

1. `import 'reflect-metadata'`: the TypeORM decorators need it.
2. `new DataSource(construireOptionsBase())`: a single configuration source.
3. The Nest application does not import this file: it uses
   `TypeOrmModule.forRootAsync`.

**Key takeaway.** The CLI and the application must read the same configuration,
otherwise you migrate one database and query another.

**Pitfall.** If `DATABASE_URL` is missing when this module is imported, the CLI
fails immediately. That is intentional.

### `src/base-de-donnees/entites/utilisateur.entity.ts`

**Role.** Describe the `utilisateur` table.

**The important lines.**

1. `@Entity({ name: 'utilisateur' })`: the SQL name is explicit.
2. `@PrimaryGeneratedColumn('identity', ...)`: PostgreSQL generates the
   identifier.
3. `@Column({ type: 'text', unique: true })` on `email`: uniqueness is also in
   the migration; the entity documents the intent.
4. `@CreateDateColumn`: `cree_le` is filled in on insert.

**Key takeaway.** An entity is a description, not the source of truth for the
schema. The migration remains the source of truth.

**Pitfall.** If you add a column to the entity without a migration, TypeORM does
not create it (`synchronize: false`) and the query fails.

### `src/base-de-donnees/entites/materiel.entity.ts`

**Role.** Describe the `materiel` table.

**The important lines.**

1. `proprietaire_id` is a plain `bigint` column, not yet a relation.
2. `masque_le` is nullable: `NULL` means "visible".
3. `@CreateDateColumn` gives the catalog a stable order.

**Key takeaway.** In B02, foreign keys are columns. TypeORM relations arrive in
B09.

**Pitfall.** `Number(ligne.id)` is necessary: the `pg` driver often returns a
`bigint` as text.

### `src/base-de-donnees/entites/emprunt.entity.ts`

**Role.** Describe the `emprunt` table.

**The important lines.**

1. `debut_le` and `retour_prevu_le` are of PostgreSQL type `date`, hence
   `YYYY-MM-DD` strings on the TypeScript side.
2. `retourne_le` is nullable: it is filled in only on return.
3. `statut` has a default value of `en_attente`.

**Key takeaway.** A calendar date is not a timestamp. `date` avoids needless time
zones.

**Pitfall.** Using `timestamp` for a loan date adds an hour and a time zone that
make no business sense.

### `src/base-de-donnees/base-de-donnees.module.ts`

**Role.** Wire TypeORM into Nest.

**The important lines.**

1. `TypeOrmModule.forRootAsync({ useFactory: () => ... })`: the configuration is
   read at Nest startup, not at file import.
2. The tests can therefore prepare `DATABASE_URL` before compiling the module.

**Key takeaway.** `forRootAsync` avoids an initialization-order pitfall in ESM.

**Pitfall.** `forRoot(construireOptionsBase())` would read the variable too early
in some tests.

### `migrations/1764850000000-CreerSchemaInitial.ts`

**Role.** Create the extension, the tables, the keys, and the base constraints.

**The important lines.**

1. `CREATE EXTENSION IF NOT EXISTS btree_gist`: needed by migration 2.
2. `BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY`: identifier generated by
   PostgreSQL.
3. `REFERENCES utilisateur (id)`: a real foreign key.
4. `CHECK (retour_prevu_le > debut_le)`: the database rejects impossible dates.
5. `down` drops the tables in reverse dependency order.

**Key takeaway.** A migration must have a `down` that puts the database back into
its previous state.

**Pitfall.** Dropping `utilisateur` before `emprunt` fails because of the foreign
keys.

### `migrations/1764850100000-AjouterContraintesEtIndex.ts`

**Role.** Add the anti-overlap rule and the indexes.

**The important lines.**

1. `EXCLUDE USING gist (materiel_id WITH =, daterange(...) WITH &&)`: two
   conditions in a single constraint.
2. `WHERE (statut IN (...))`: only active loans are concerned.
3. The indexes cover the queries announced in the data model.

**Key takeaway.** An exclusion constraint can express a business rule that
`UNIQUE` cannot express.

**Pitfall.** Forgetting `btree_gist` gives the error
`data type bigint has no default operator class for access method "gist"`.

### `src/catalogue/domain/depot-materiel.ts`

**Role.** Define what the service needs, without TypeORM.

**The important lines.**

1. `MaterielVue`: the shape of the data returned to the service.
2. `DepotMateriel`: two methods, `listerVisibles` and `trouverVisibleParId`.
3. `DEPOT_MATERIEL`: the injection token used by Nest.

**Key takeaway.** The domain depends on an interface; the infrastructure chooses
the implementation.

**Pitfall.** Putting `Repository<Materiel>` in the service ties the use case to
TypeORM and makes the unit test heavier.

### `src/catalogue/infrastructure/depot-materiel.typeorm.ts`

**Role.** Implement the contract with TypeORM.

**The important lines.**

1. `@InjectRepository(Materiel)`: Nest provides the entity repository.
2. `where: { masqueLe: IsNull() }`: the public catalog excludes masked records.
3. `versVue()`: converts `bigint` to numbers at the boundary.

**Key takeaway.** The adapter translates database details into plain objects.

**Pitfall.** Forgetting `IsNull()` would make masked records appear.

### `src/catalogue/catalogue.service.ts`

**Role.** Orchestrate the read and raise `404` when the record does not exist.

**The important lines.**

1. `@Inject(DEPOT_MATERIEL)`: injection by token.
2. `trouverMateriel` raises `NotFoundException` if the repository returns `null`.
3. No SQL query in this file.

**Key takeaway.** The service decides the business behavior; it does not decide
storage.

**Pitfall.** Returning `null` to the controller would produce a `200` with an
empty body instead of a `404`.

### `src/catalogue/catalogue.controller.ts`

**Role.** Expose `GET /materiels` and `GET /materiels/:id`.

**The important lines.**

1. `@Controller('materiels')`: common prefix.
2. `@Get()`: list.
3. `@Get(':id')` + `ParseIntPipe`: rejects a non-integer identifier with `400`.

**Key takeaway.** A thin controller validates the input and delegates to the
service.

**Pitfall.** Declaring `@Get(':id')` before a more specific route would mask it.
Here there is no conflict, but order matters as soon as you add
`/materiels/statistiques`.

### `src/seed/donnees-demonstration.ts`

**Role.** Insert the demonstration data idempotently.

**The important lines.**

1. `assurerUtilisateur` looks up by email before inserting.
2. `assurerMateriel` looks up by owner and name.
3. `assurerEmprunt` looks up by item, borrower, and start date.
4. No `DELETE`: the seed does not destroy an existing database.

**Key takeaway.** An idempotent seed can be run several times without duplicates.

**Pitfall.** A seed that empties the tables is dangerous as soon as it runs on a
database that contains anything other than demonstration data.

### `src/seed/seed.ts`

**Role.** Provide the `npm run seed` command.

**The important lines.**

1. `AppDataSource.initialize()` opens the connection.
2. `try/finally` closes the connection even if the insert fails.
3. The printed count lets you check what was done.

**Key takeaway.** A development script must always close its connections.

**Pitfall.** Leaving a connection open can block a test or a shutdown.

### `scripts/postgres-embedded.mjs`

**Role.** Start PostgreSQL without Docker.

**The important lines.**

1. `databaseDir: './.pgdata'`: the data stays out of the code.
2. `autoRehydrateSymlinks: true`: repairs the binary's symbolic links.
3. `npm run db:stop` reads the PID in `.pgdata/postmaster.pid` and sends a clean
   shutdown to PostgreSQL.

**Key takeaway.** This is a development option, not a production dependency.

**Pitfall.** Running Docker Compose and `embedded-postgres` at the same time on
port 5432 gives `address already in use`.

### `test/support/base-de-test.ts`

**Role.** Start and stop a disposable PostgreSQL database for the e2e tests.

**The important lines.**

1. `rm(DOSSIER, ...)` starts again from a clean folder.
2. Port 55432: the tests do not touch the development database.
3. `dataSource.runMigrations()` applies the migrations before the test.

**Key takeaway.** An e2e test that uses a fake PostgreSQL does not prove the
constraints.

**Pitfall.** If port 55432 is already in use, two test runs collide.

### `test/base-de-donnees.e2e-spec.ts`

**Role.** Prove the migrations, the repository, the routes, and the exclusion
constraint.

**The important lines.**

1. The test mounts the real Nest application with `AppModule`.
2. It calls the routes with `supertest`.
3. It inserts a loan that overlaps the seed and expects the
   `pas_de_chevauchement` rejection.
4. It runs the seed again to prove idempotency.

**Key takeaway.** A good e2e test checks the HTTP contract **and** the database
state.

**Pitfall.** A test that checks only the HTTP status can pass while the wrong row
was read.

### `package.json`

**Role.** Describe the scripts and the exact versions.

The important scripts:

| Script | What it does |
|---|---|
| `npm run start:dev` | starts Nest in development |
| `npm run migration:show` | shows the migration status |
| `npm run migration:run` | applies the migrations |
| `npm run migration:revert` | reverts the last migration |
| `npm run seed` | inserts the demonstration data |
| `npm test` | unit tests then e2e |
| `npm run lint` | analyzes the code |
| `npm run build` | compiles into `dist/` |

**Key takeaway.** The versions are written without `^` or `latest`.

**Pitfall.** Changing a script without regenerating the lockfile can break CI.

### `vitest.config.e2e.ts`

**Role.** Give the e2e tests more time.

**The important lines.**

1. `include: ['test/**/*.e2e-spec.ts']`: only the e2e tests.
2. `testTimeout` and `hookTimeout` at `120000`: starting PostgreSQL and running
   the migrations take time.

**Key takeaway.** A slow test is not a wrong test; you have to give it time to
start a real database.

**Pitfall.** Keeping the default 15 seconds can make the first startup fail on a
slow machine.

## 5. Frequent errors

| Symptom | Probable cause | Correction |
|---|---|---|
| `DATABASE_URL est obligatoire` | `.env` missing or empty variable | `cp .env.example .env` |
| `password authentication failed for user "prets"` | password different from the database | align `.env` and Docker/embedded |
| `relation "utilisateur" does not exist` | migrations not run | `npm run migration:run` |
| `duplicate key value violates unique constraint "utilisateur_email_cle"` | inserting an email that is already present | check the lookup before inserting |
| `conflicting key value violates exclusion constraint "pas_de_chevauchement"` | two active loans overlap | choose other dates or another item |
| `data type bigint has no default operator class for access method "gist"` | `btree_gist` extension missing | add `CREATE EXTENSION btree_gist` |
| `Error: listen EADDRINUSE: address already in use :::3000` | another process is listening on 3000 | `PORT=3001 npm run start:dev` |
| `Cannot connect to the Docker daemon` | Docker stopped or insufficient permissions | start Docker or use `npm run db:start` |
| `bind: address already in use` on `5432` | another PostgreSQL is already listening | stop the other service |
| `ERR_MODULE_NOT_FOUND` | a relative import lacks `.js` | write `./fichier.js` |
| `No migrations are found` | wrong migrations glob | check `migrations: ['migrations/*.ts']` |
| The e2e test stays blocked | port 55432 already in use | stop the other run |

### The exact overlap message

When the constraint does its job, PostgreSQL returns an error close to:

```text
error: conflicting key value violates exclusion constraint "pas_de_chevauchement"
```

This is a **good** error: the database refused two incompatible reservations.
The e2e test checks that this error really occurs.

### A `bigint` that arrives as text

If you see `"id": "1"` instead of `"id": 1`, that is the behavior of the `pg`
driver for `bigint`. The conversion happens in `depot-materiel.typeorm.ts`. Do not
convert in the controller: the infrastructure boundary is the right place.

## 6. Corrected exercise

### Problem statement

Add an optional filter to the catalog:

```http
GET /materiels?etat=bon
```

The filter accepts `neuf`, `bon`, or `use`. An unknown value returns `400`.
Without a filter, the route still returns all visible equipment.

### Constraints

- [ ] the `DepotMateriel` contract changes and stays in the domain;
- [ ] the TypeORM implementation does the filtering in SQL, not in JavaScript;
- [ ] the service does not know TypeORM;
- [ ] the controller validates the value;
- [ ] a unit test and an e2e test cover the filter;
- [ ] `npm run lint`, `npm test`, and `npm run build` pass.

### Hint

The filter goes into the TypeORM `where` clause. For an optional value, you can
build the `where` object progressively.

### Solution

**1. The domain contract.**

```ts
// src/catalogue/domain/depot-materiel.ts
export interface DepotMateriel {
  listerVisibles(etat?: string): Promise<MaterielVue[]>;
  trouverVisibleParId(id: number): Promise<MaterielVue | null>;
}
```

**2. The TypeORM implementation.**

```ts
// src/catalogue/infrastructure/depot-materiel.typeorm.ts
async listerVisibles(etat?: string): Promise<MaterielVue[]> {
  const lignes = await this.depot.find({
    where: {
      masqueLe: IsNull(),
      ...(etat ? { etat } : {}),
    },
    order: { creeLe: 'DESC', id: 'DESC' },
  });

  return lignes.map(versVue);
}
```

**3. The service.**

```ts
// src/catalogue/catalogue.service.ts
listerMateriels(etat?: string): Promise<MaterielVue[]> {
  return this.depot.listerVisibles(etat);
}
```

**4. The controller.**

```ts
// src/catalogue/catalogue.controller.ts
import {
  BadRequestException,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';

const ETATS = new Set(['neuf', 'bon', 'use']);

@Get()
lister(@Query('etat') etat?: string): Promise<MaterielVue[]> {
  if (etat !== undefined && !ETATS.has(etat)) {
    throw new BadRequestException('etat doit être neuf, bon ou use');
  }

  return this.catalogue.listerMateriels(etat);
}
```

**5. The unit test.** The test double must accept the parameter:

```ts
// src/catalogue/catalogue.service.spec.ts
async listerVisibles(etat?: string): Promise<MaterielVue[]> {
  if (!etat) {
    return this.donnees;
  }

  return this.donnees.filter((materiel) => materiel.etat === etat);
}
```

Then:

```ts
it('transmet le filtre au dépôt', async () => {
  const service = new CatalogueService(new DepotMaterielFake([perceuse]));

  await expect(service.listerMateriels('bon')).resolves.toEqual([perceuse]);
});
```

**6. The e2e test.**

```ts
it('GET /materiels?etat=bon filtre par état', async () => {
  const reponse = await request(app.getHttpServer()).get(
    '/materiels?etat=bon',
  );

  expect(reponse.status).toBe(200);
  expect(reponse.body).toHaveLength(2);
  expect(
    reponse.body.every((materiel: { etat: string }) => materiel.etat === 'bon'),
  ).toBe(true);
});

it('GET /materiels?etat=inconnu renvoie 400', async () => {
  const reponse = await request(app.getHttpServer()).get(
    '/materiels?etat=inconnu',
  );

  expect(reponse.status).toBe(400);
});
```

### Verification

```bash
npm run lint
npm test
npm run build
```

Expected result: lint, unit tests, e2e tests, and build pass.

### What the exercise teaches

A filter added to the controller must travel through every layer: domain
contract, implementation, service, HTTP validation, and tests. If a layer is
forgotten, the filter does not work or lets an invalid value through.

## 7. Going further

- **TypeORM — Migrations, setup** —
  <https://typeorm.io/docs/migrations/setup> — the reference for `synchronize`,
  `migrations`, and `migrationsRun`.
- **PostgreSQL 18 — Constraints** —
  <https://www.postgresql.org/docs/18/ddl-constraints.html> — `CHECK`, `UNIQUE`,
  foreign keys, and exclusion constraints.
- **NestJS — Database** — <https://docs.nestjs.com/techniques/database> — the
  official recipe for integrating TypeORM into NestJS.

## 8. Exit checklist

- [ ] The folder runs on its own with `npm ci && npm run start:dev`.
- [ ] PostgreSQL starts with Docker Compose or `npm run db:start`.
- [ ] `npm run migration:show` displays both migrations.
- [ ] `npm run migration:run` applies both migrations.
- [ ] `npm run migration:revert` reverts the last migration.
- [ ] `npm run seed` is idempotent.
- [ ] `GET /materiels` reads the real database.
- [ ] `npm run lint` passes.
- [ ] `npm test` passes (unit and e2e tests).
- [ ] `npm run build` passes.
- [ ] `npm run typecheck` passes.
- [ ] Each step has its commit in English.
- [ ] Each important file is explained.
- [ ] Frequent errors have a symptom, a cause, and a correction.
- [ ] The exercise has a statement, a hint, a solution, and a verification.
- [ ] The versions are exact and `package-lock.json` is committed.
- [ ] No secrets, no real `.env` file.
- [ ] No city or country name in the examples.
- [ ] All decisions are "proposed, to be validated by the decision-maker".
- [ ] The sources are cited and free.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [B01 — Designing the « Equipment lending between neighbours » project](../B01-conception/GUIDE.md) · **Next step:** [B03 — User accounts, validation and hashing](../B03-utilisateurs/GUIDE.md)
<!-- parcours-nav-footer:end -->
