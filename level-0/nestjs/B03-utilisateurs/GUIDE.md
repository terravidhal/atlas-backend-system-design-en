# B03 — User accounts, validation and hashing

<!-- parcours-nav:start -->
> **You are here: step 28 of 47 in the path.** Block: Project B « Equipment lending », chapter B03.
> **Difficulty: medium** — database or Docker.
<!-- parcours-nav:end -->

> **Duration**: 4 to 6 h · **Prerequisites**: B02 completed ·
> **Deliverable**: a `POST /utilisateurs` route that creates an account, rejects
> an email that is already taken and never stores the password in plaintext.

## 1. Objective

At the end of this chapter, you know how to:

- [ ] explain why a password must never be stored in plaintext;
- [ ] create an account with `POST /utilisateurs`;
- [ ] validate a request body with a DTO and a `ValidationPipe`;
- [ ] return `409` with a clear message when the email already exists;
- [ ] hash a password with Argon2id and justify that choice;
- [ ] write unit tests and an e2e test against a real PostgreSQL.

**Why this chapter exists.** B02 can read a catalog, but nobody can create an
account yet. Without accounts there is no equipment owner, no borrower and no
moderator. B03 adds the project's first business write. It is also the moment
where you learn never to trust a request body and never to store a password as
is.

```mermaid
flowchart LR
    B02["B02<br/>PostgreSQL<br/>entities, migrations<br/>repository, seed"] --> B03["B03<br/>user accounts<br/>validation, Argon2id"]
    B03 --> B04["B04<br/>responses and<br/>serialization"]
    B03 --> B05["B05<br/>authentication<br/>session and guard"]
```

**What we do not do yet.** We do not log anyone in. There is no `POST /sessions`
route, no cookie and no guard. The password is hashed, but it is not yet verified
at login: that happens in B05. We also do not create TypeORM relations
(`ManyToOne`, `OneToMany`): they arrive in B09.

**How to read this chapter.** The folder is already complete: you can run it
immediately. First read the objectives and the file tree, then replay the steps.
The security files (`hacheur-argon2.ts`, `utilisateurs.service.ts`) deserve a
line-by-line reading.

## 2. File tree

```text
B03-utilisateurs/
  src/
    main.ts                             starts Nest and wires validation
    app.module.ts                       root module: database, health, catalog, users
    config/
      database.config.ts                reads and validates DATABASE_URL
      data-source.ts                    DataSource for the CLI and the seed
      validation.ts                     shared validation pipe
    base-de-donnees/
      base-de-donnees.module.ts         wires TypeORM into Nest
      entites/
        utilisateur.entity.ts           utilisateur table
        materiel.entity.ts              materiel table
        emprunt.entity.ts               emprunt table
    utilisateurs/
      utilisateurs.module.ts            wires the user domain
      utilisateurs.controller.ts        POST /utilisateurs
      utilisateurs.service.ts           use case, duplicate, hashing
      utilisateurs.service.spec.ts      unit tests of the service
      dto/
        creer-utilisateur.dto.ts        expected body and validation rules
        creer-utilisateur.dto.spec.ts   DTO tests
      domain/
        depot-utilisateur.ts            repository contract
        hacheur-mot-de-passe.ts         hashing contract
      infrastructure/
        depot-utilisateur.typeorm.ts    TypeORM adapter
        hacheur-argon2.ts               Argon2id implementation
        hacheur-argon2.spec.ts          hashing tests
    catalogue/                          catalog reading (B02)
    sante/                              GET /sante
    seed/
      donnees-demonstration.ts          idempotent seed with a real hash
      seed.ts                           npm run seed command
  migrations/
    1764850000000-CreerSchemaInitial.ts
    1764850100000-AjouterContraintesEtIndex.ts
    1764850200000-AjouterEmailNormaliseUtilisateur.ts
  test/
    base-de-donnees.e2e-spec.ts         B02 e2e, still green
    utilisateurs.e2e-spec.ts            B03 e2e on a real PostgreSQL
    support/base-de-test.ts             starts the disposable database
  docs/
    00-data-model.md             model and indexes
    01-local-postgresql.md              Docker or embedded-postgres
    02-migrations.md                    create, run, revert
    03-seed.md                          demo data
    04-passwords.md                 Argon2id, bcrypt and OWASP
    adr/0001-orm.md                     accepted TypeORM decision
  scripts/postgres-embedded.mjs         option B without Docker
  docker-compose.yml                    option A with Docker
  .env.example                          variable names, no secret values
  openapi.yaml                          API contract of project B
  package.json                          exact versions and scripts
  package-lock.json                     dependency lock
  vitest.config.ts                      unit tests
  vitest.config.e2e.ts                  e2e tests, run one at a time
  tsconfig.json                         TypeScript configuration
  tsconfig.build.json                   build configuration
  nest-cli.json                         Nest CLI configuration
  .oxlintrc.json                        lint rules
  README.md                             quick start
  GUIDE.md                              this course
  LICENSE                               MIT license
```

Every important file is explained in section 4.

## 3. The steps — 1 commit = 1 step

### Preparation

The foundation accepts Node `^22.22.3`, `^24.15.0` or `>=26.0.0`. Node **26.14.0**
is recommended.

```bash
node --version
npm --version
```

We start from the **final code of B02**. If you do not have it, copy the
`B02-base-de-donnees-orm` folder under the name `B03-utilisateurs`, without
`node_modules`, `dist`, `coverage`, `.pgdata` or `.env`.

### Step table

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Start from B02 and add the dependencies | `package.json`, `package-lock.json`, configurations | `npm ci` | `chore(b3): initialize chapter from b2` |
| 2 | Make the email unique regardless of case | `migrations/1764850200000-AjouterEmailNormaliseUtilisateur.ts` | `npm run migration:run` | `feat(b3): add normalized email uniqueness migration` |
| 3 | Hash with Argon2id | `src/utilisateurs/domain/hacheur-mot-de-passe.ts`, `infrastructure/hacheur-argon2.ts` | `npm run typecheck` | `feat(b3): hash passwords with argon2id` |
| 4 | Isolate the database behind a repository | `src/utilisateurs/domain/depot-utilisateur.ts`, `infrastructure/depot-utilisateur.typeorm.ts` | `npm run typecheck` | `feat(b3): add user repository` |
| 5 | Validate the request body | `src/utilisateurs/dto/creer-utilisateur.dto.ts`, `src/config/validation.ts` | `npm test` | `feat(b3): validate user registration input` |
| 6 | Create the account and reject a duplicate | `src/utilisateurs/utilisateurs.service.ts` | `npm test` | `feat(b3): create users with unique email` |
| 7 | Expose `POST /utilisateurs` | `src/utilisateurs/utilisateurs.controller.ts`, `utilisateurs.module.ts`, `src/app.module.ts`, `src/main.ts` | `curl -X POST /utilisateurs` | `feat(b3): add user registration route` |
| 8 | Hash the seed accounts too | `src/seed/donnees-demonstration.ts` | `npm run seed` twice | `feat(b3): hash demo seed passwords` |
| 9 | Test the service, the DTO, the hash and the route | `src/**/*.spec.ts`, `test/utilisateurs.e2e-spec.ts`, `vitest.config.e2e.ts` | `npm test` | `test(b3): cover user registration` |
| 10 | Write the chapter documentation | `docs/`, `README.md`, `GUIDE.md` | `npm run lint && npm test && npm run build` | `docs(b3): add user chapter guide` |
| 11 | Link the chapter into the track | `../README.md`, `../docs/VERSIONS.md` | review | `docs: list b3 chapter and versions` |

Rules for the table:

- one step = one understandable change;
- one verification command = one observable result;
- one commit = one step, with an English message;
- if a step breaks the project, it is split in two.

### Detail of each step

#### Step 1 — Start from B02 and add the dependencies

**Goal.** Obtain a project that installs reproducibly, with validation and
hashing.

**Command.**

```bash
npm ci
```

**What changes.** The `package.json` adds:

- `argon2@0.45.2` for Argon2id;
- `class-validator@0.15.1` and `class-transformer@0.5.1` for the DTOs.

All other versions remain those of B02. The `package-lock.json` lock is
regenerated and committed.

**Verification.**

```bash
npm ci
node -e "import('argon2').then(async (m) => console.log(await m.hash('test-de-hachage-123')))"
```

The command must print a string that starts with `$argon2id$`. If it fails with
`Cannot find module ... argon2.node`, the native binary has not been installed;
run `npm rebuild argon2`, then try again.

**Commit.**

```bash
git add B03-utilisateurs/package.json B03-utilisateurs/package-lock.json B03-utilisateurs/tsconfig.json B03-utilisateurs/tsconfig.build.json B03-utilisateurs/nest-cli.json B03-utilisateurs/vitest.config.ts B03-utilisateurs/.oxlintrc.json B03-utilisateurs/.prettierrc B03-utilisateurs/.gitignore B03-utilisateurs/.editorconfig B03-utilisateurs/.gitattributes B03-utilisateurs/.node-version B03-utilisateurs/LICENSE B03-utilisateurs/.github B03-utilisateurs/src/config/database.config.ts B03-utilisateurs/src/config/data-source.ts B03-utilisateurs/src/base-de-donnees B03-utilisateurs/src/catalogue B03-utilisateurs/src/sante B03-utilisateurs/scripts B03-utilisateurs/docker-compose.yml B03-utilisateurs/.env.example
git commit -m "chore(b3): initialize chapter from b2"
```

#### Step 2 — Make the email unique regardless of case

**Goal.** Prevent two accounts that differ only in case.

**What changes.** Creation of
`migrations/1764850200000-AjouterEmailNormaliseUtilisateur.ts`. The migration
adds a unique index on `lower(email)`.

**Verification.** With a started database and a `.env`:

```bash
npm run migration:show
npm run migration:run
npm run migration:show
```

The third migration goes from `[ ]` to `[X]`.

**Commit.**

```bash
git add B03-utilisateurs/migrations/1764850200000-AjouterEmailNormaliseUtilisateur.ts
git commit -m "feat(b3): add normalized email uniqueness migration"
```

#### Step 3 — Hash with Argon2id

**Goal.** Turn the password into a digest before it reaches the database, with a
random salt on each call.

**What changes.** Creation of the `HacheurMotDePasse` contract and of the
`HacheurArgon2` implementation.

**Verification.**

```bash
npm run typecheck
```

**Commit.**

```bash
git add B03-utilisateurs/src/utilisateurs/domain/hacheur-mot-de-passe.ts B03-utilisateurs/src/utilisateurs/infrastructure/hacheur-argon2.ts
git commit -m "feat(b3): hash passwords with argon2id"
```

#### Step 4 — Isolate the database behind a repository

**Goal.** Give the service only two operations: find by email and create a user.

**What changes.** Creation of the `DepotUtilisateur` contract and of the TypeORM
adapter.

**Verification.**

```bash
npm run typecheck
```

**Commit.**

```bash
git add B03-utilisateurs/src/utilisateurs/domain/depot-utilisateur.ts B03-utilisateurs/src/utilisateurs/infrastructure/depot-utilisateur.typeorm.ts
git commit -m "feat(b3): add user repository"
```

#### Step 5 — Validate the request body

**Goal.** Reject invalid input with `400` before calling the service.

**What changes.** Creation of the `CreerUtilisateurDto` DTO and of the shared
pipe `src/config/validation.ts`.

**Verification.**

```bash
npm test
```

The DTO tests check the email, the password length and the empty name.

**Commit.**

```bash
git add B03-utilisateurs/src/utilisateurs/dto/creer-utilisateur.dto.ts B03-utilisateurs/src/config/validation.ts B03-utilisateurs/src/utilisateurs/dto/creer-utilisateur.dto.spec.ts
git commit -m "feat(b3): validate user registration input"
```

#### Step 6 — Create the account and reject a duplicate

**Goal.** Normalize the email, check for a duplicate, hash, save, and translate
an SQL violation into `409`.

**What changes.** Creation of `UtilisateursService` and of its unit test.

**Verification.**

```bash
npm run test:unit
```

**Commit.**

```bash
git add B03-utilisateurs/src/utilisateurs/utilisateurs.service.ts B03-utilisateurs/src/utilisateurs/utilisateurs.service.spec.ts
git commit -m "feat(b3): create users with unique email"
```

#### Step 7 — Expose `POST /utilisateurs`

**Goal.** Wire the controller, the module, the global pipe and the route.

**What changes.** Creation of the users controller and module; `AppModule`
imports `UtilisateursModule`; `main.ts` wires `creerPipeValidation()`.

**Verification.**

```bash
npm run migration:run
npm run start:dev
```

In a second terminal:

```bash
curl -s -X POST http://localhost:3000/utilisateurs \
  -H 'Content-Type: application/json' \
  -d '{"email":"voisin@exemple.test","nom":"Camille","mot_de_passe":"un-mot-de-passe-de-12-caracteres"}'
```

Expected: `201` and a JSON without `mot_de_passe` or `mot_de_passe_hash`.

**Commit.**

```bash
git add B03-utilisateurs/src/utilisateurs/utilisateurs.controller.ts B03-utilisateurs/src/utilisateurs/utilisateurs.module.ts B03-utilisateurs/src/base-de-donnees/entites/utilisateur.entity.ts B03-utilisateurs/src/app.module.ts B03-utilisateurs/src/main.ts
git commit -m "feat(b3): add user registration route"
```

#### Step 8 — Hash the seed accounts too

**Goal.** Remove the fake hash from B02 and insert a real Argon2id hash.

**What changes.** `donnees-demonstration.ts` hashes a demo password before
inserting the missing accounts.

**Verification.**

```bash
npm run seed
npm run seed
```

Both runs print the same number of rows. No duplicates.

**Commit.**

```bash
git add B03-utilisateurs/src/seed/donnees-demonstration.ts
git commit -m "feat(b3): hash demo seed passwords"
```

#### Step 9 — Test the service, the DTO, the hash and the route

**Goal.** Prove the behavior without a database for the unit tests, and with a
real PostgreSQL for the route.

**What changes.** Creation of the unit tests and of the e2e test, and adjustment
of `vitest.config.e2e.ts` to run the e2e files one after the other.

**Verification.**

```bash
npm test
```

```text
Test Files  5 passed (5)
     Tests  20 passed (20)      (unit tests)

Test Files  2 passed (2)
     Tests  16 passed (16)      (e2e tests)
```

**Commit.**

```bash
git add B03-utilisateurs/src/utilisateurs/infrastructure/hacheur-argon2.spec.ts B03-utilisateurs/test/utilisateurs.e2e-spec.ts B03-utilisateurs/vitest.config.e2e.ts
git commit -m "test(b3): cover user registration"
```

#### Step 10 — Write the chapter documentation

**Goal.** Make the chapter usable by someone who has never seen the project.

**What changes.** Creation of `docs/04-passwords.md`, update of `docs/00`,
`docs/02`, `docs/03`, of `README.md` and of `GUIDE.md`.

**Verification.**

```bash
npm run lint
npm test
npm run build
npm run typecheck
```

**Commit.**

```bash
git add B03-utilisateurs/docs B03-utilisateurs/README.md B03-utilisateurs/GUIDE.md B03-utilisateurs/openapi.yaml B03-utilisateurs/.env.example
git commit -m "docs(b3): add user chapter guide"
```

#### Step 11 — Link the chapter into the track

**Goal.** Update the training index and the versions table.

**What changes.** The root `README.md` marks B03 as available;
`docs/VERSIONS.md` records the new dependencies and the B03 verification.

**Commit.**

```bash
git add README.md docs/VERSIONS.md
git commit -m "docs: list b3 chapter and versions"
```

## 4. File-by-file explanation

### 4.1 The path of an account creation

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant V as ValidationPipe
    participant CT as UtilisateursController
    participant S as UtilisateursService
    participant H as HacheurArgon2
    participant D as DepotUtilisateurTypeOrm
    participant DB as PostgreSQL

    C->>V: POST /utilisateurs { email, nom, mot_de_passe }
    V->>V: transforms and validates the DTO
    V->>CT: dto.valide
    CT->>S: creer(dto)
    S->>S: normalizes the email
    S->>D: trouverParEmail(email)
    D->>DB: SELECT ... WHERE email = $1
    DB-->>D: no row
    D-->>S: null
    S->>H: hacher(mot_de_passe)
    H-->>S: $argon2id$...
    S->>D: creer({ email, nom, hash })
    D->>DB: INSERT INTO utilisateur ...
    DB-->>D: row created
    D-->>S: UtilisateurVue
    S-->>CT: UtilisateurVue
    CT-->>C: 201 JSON without hash
```

The controller knows neither TypeORM nor Argon2. The service knows neither SQL
nor the hashing algorithm. Each layer has a single responsibility.

### 4.2 The path of a password

```mermaid
flowchart TD
    A["mot_de_passe received in the DTO"] --> B["ValidationPipe<br/>length 12 to 200"]
    B --> C["UtilisateursService.creer"]
    C --> D["HacheurArgon2.hacher"]
    D --> E["Argon2id + random salt"]
    E --> F["Hash passed to the repository"]
    F --> G["mot_de_passe_hash column"]
    C -.-> H["The plaintext password<br/>is never passed to the repository"]
```

The plaintext password exists only for the duration of the hash computation. It
is never logged, never returned, never stored.

### `src/config/validation.ts`

**Role.** Define once the global validation used by the application and by the
tests.

**The important lines.**

1. `whitelist: true`: a property not declared in the DTO is stripped.
2. `forbidNonWhitelisted: true`: that stripping becomes a `400` error.
3. `transform: true`: the DTO transformations (`trim`, `toLowerCase`) are
   applied before validation.

**Keep in mind.** A validation option must be the same in production and in
tests, otherwise the test does not prove the real behavior.

**Trap.** Forgetting `useGlobalPipes` in `main.ts` lets invalid bodies through:
the DTO exists, but nobody runs it.

### `src/utilisateurs/dto/creer-utilisateur.dto.ts`

**Role.** Describe the body expected by `POST /utilisateurs`.

**The important lines.**

1. `@Transform` on `email`: removes spaces and lowercases.
2. `@IsEmail` and `@MaxLength(254)`: reject an impossible email.
3. `@Transform` on `nom`: removes surrounding spaces.
4. `@Length(1, 120)`: rejects an empty or too-long name.
5. `@MinLength(12)` and `@MaxLength(200)` on `mot_de_passe`.
6. The password has no `@Transform`: its spaces count.

**Keep in mind.** A DTO validates the shape; it does not decide business rules
(such as email uniqueness).

**Trap.** Normalizing the password (`trim`) changes the secret chosen by the
user. We do not do it.

### `src/utilisateurs/domain/depot-utilisateur.ts`

**Role.** Describe what the service needs, without TypeORM.

**The important lines.**

1. `UtilisateurVue` does not contain the hash: it is impossible to return it by
   mistake from this shape.
2. `NouvelUtilisateur` contains `motDePasseHash`, never a plaintext password.
3. `DEPOT_UTILISATEUR` is the injection token used by Nest.

**Keep in mind.** The public shape of an object is a security decision.

**Trap.** Adding `motDePasseHash` to `UtilisateurVue` would make a leak very
easy.

### `src/utilisateurs/domain/hacheur-mot-de-passe.ts`

**Role.** Describe the hashing operation without choosing the algorithm.

**The important lines.**

1. `hacher(motDePasse: string): Promise<string>`: a single method.
2. `HACHEUR_MOT_DE_PASSE` lets you swap the implementation in a test.

**Keep in mind.** The domain depends on a need, not on a library.

**Trap.** Injecting `argon2` directly into the service would make the unit tests
slow and tie the use case to a package.

### `src/utilisateurs/infrastructure/hacheur-argon2.ts`

**Role.** Implement hashing with Argon2id.

**The important lines.**

1. `type: argon2.argon2id`: the variant recommended by OWASP.
2. `memoryCost: 19456`: 19 MiB of memory per computation.
3. `timeCost: 2` and `parallelism: 1`: two passes, one thread.
4. `argon2.hash` generates a random salt on each call.
5. `hacherMotDePasse` is reusable by the seed, outside the Nest container.

**Keep in mind.** The security parameters are explicit and versioned in the
code.

**Trap.** Using `md5`, `sha1` or a hash without a salt does not protect a
password.

### `src/utilisateurs/infrastructure/depot-utilisateur.typeorm.ts`

**Role.** Translate the domain contract into TypeORM queries.

**The important lines.**

1. `@InjectRepository(Utilisateur)`: Nest provides the entity repository.
2. `trouverParEmail` is used for the fast duplicate check.
3. `creer` saves only the email, the name and the hash.
4. `versVue` converts the PostgreSQL `bigint` into a number.

**Keep in mind.** The adapter is the only place that knows the columns.

**Trap.** Returning the full entity to the controller would expose
`motDePasseHash`.

### `src/utilisateurs/utilisateurs.service.ts`

**Role.** Orchestrate account creation and handle the duplicate.

**The important lines.**

1. `normaliserEmail` removes spaces and lowercases.
2. A first lookup returns `409` without waiting for an SQL error.
3. The password is hashed only if the email is free.
4. `try/catch` also translates PostgreSQL code `23505` into `409`: that is the
   protection against two simultaneous requests.
5. Other errors propagate as is: we do not mask a database failure as a
   conflict.

**Keep in mind.** A database constraint and an application check are not
redundant: they cover different moments.

**Trap.** Relying only on the lookup before insertion leaves a race window
between two simultaneous creations.

### `src/utilisateurs/utilisateurs.controller.ts`

**Role.** Expose `POST /utilisateurs` and format the response.

**The important lines.**

1. `@Controller('utilisateurs')`: route prefix.
2. `@Post()`: creation, so `201` by default.
3. `versReponse` renames `creeLe` to `cree_le` to match the OpenAPI contract and
   converts the date to ISO 8601.
4. The response contains neither `mot_de_passe` nor `mot_de_passe_hash`.

**Keep in mind.** The controller is a boundary: it adapts the HTTP world to the
domain, then the domain to the contract.

**Trap.** Returning `UtilisateurVue` directly would give `creeLe` instead of
`cree_le`. B04 will generalize this formatting.

### `src/utilisateurs/utilisateurs.module.ts`

**Role.** Wire the controller, the service and the implementations.

**The important lines.**

1. `TypeOrmModule.forFeature([Utilisateur])` gives access to the entity
   repository.
2. `{ provide: DEPOT_UTILISATEUR, useClass: DepotUtilisateurTypeOrm }` chooses
   the contract implementation.
3. `{ provide: HACHEUR_MOT_DE_PASSE, useClass: HacheurArgon2 }` does the same
   for hashing.

**Keep in mind.** The module is the only place that knows the concrete classes.

**Trap.** Forgetting `TypeOrmModule.forFeature` gives the error
`Nest can't resolve dependencies of the DepotUtilisateurTypeOrm`.

### `migrations/1764850200000-AjouterEmailNormaliseUtilisateur.ts`

**Role.** Add the unique index on `lower(email)`.

**The important lines.**

1. `CREATE UNIQUE INDEX ... ON utilisateur (lower(email))`: the database
   compares emails in lowercase.
2. `down` drops the index, without touching the data.
3. The index complements `UNIQUE (email)` from B02, it does not replace it.

**Keep in mind.** A functional index can express a rule that a simple `UNIQUE`
cannot express.

**Trap.** Creating the index on a database that already contains two emails
identical except for case fails: the duplicates must be cleaned up first.

### `src/seed/donnees-demonstration.ts`

**Role.** Insert the demo data without duplicates.

**The important lines.**

1. The demo password is hashed with `hacherMotDePasse`.
2. The hash is computed before the insertions, once per run.
3. `assurerUtilisateur` looks up by email then inserts only if it is missing.
4. No `DELETE`: the seed does not destroy an existing database.

**Keep in mind.** A development seed must never contain a real production
secret.

**Trap.** A seed that empties the tables is dangerous on a database that
contains anything other than demo data.

### `test/utilisateurs.e2e-spec.ts`

**Role.** Prove the route, the validation, the uniqueness and the hashing on a
real PostgreSQL.

**The important lines.**

1. The test boots the real application with `AppModule` and the same validation
   pipe as `main.ts`.
2. It creates an account and checks that the response contains no secret.
3. It reads the row in the database and checks that the hash starts with
   `$argon2id$`.
4. It uses `argon2.verify` to prove that the hash matches the password.
5. It checks `409` on a duplicate, even when written with uppercase letters.
6. It checks that the database also rejects a direct duplicate, without going
   through the API.
7. It checks `400` on an invalid email, a short password, an empty name and an
   unknown property.

**Keep in mind.** An e2e test checks the HTTP contract **and** the real state of
the database.

**Trap.** Testing only the HTTP code would let a plaintext-stored password
through.

### `vitest.config.e2e.ts`

**Role.** Give the e2e tests more time and run them one after the other.

**The important lines.**

1. `include: ['test/**/*.e2e-spec.ts']`: only the e2e tests.
2. `fileParallelism: false`: one e2e file at a time. Both files start a database
   on the same port `55432`.
3. `testTimeout` and `hookTimeout` at `120000`.

**Keep in mind.** Two test databases cannot listen on the same port at the same
time.

**Trap.** Keeping the default 15 seconds can make the first startup fail on a
slow machine.

### `src/app.module.ts` and `src/main.ts`

**Role.** Wire the new module and the global validation.

**The important lines.**

1. `AppModule` imports `UtilisateursModule`.
2. `main.ts` calls `app.useGlobalPipes(creerPipeValidation())`.
3. `main.ts` still contains no business rule.

**Keep in mind.** A route that exists but whose module is not imported returns
`404`.

**Trap.** Adding the module without restarting `npm run start:dev` is not enough
if the reload failed: read the logs.

## 5. Common errors

| Symptom | Likely cause | Fix |
|---|---|---|
| `Cannot find module ... argon2.node` | native binary not installed | `npm rebuild argon2` |
| `Nest can't resolve dependencies of the DepotUtilisateurTypeOrm` | `TypeOrmModule.forFeature([Utilisateur])` missing | add it in the module's `imports` |
| `POST /utilisateurs` returns `404` | `UtilisateursModule` missing from `AppModule` | import the module |
| An invalid body is accepted | `useGlobalPipes` missing in `main.ts` | wire `creerPipeValidation()` |
| `property role should not exist` | `forbidNonWhitelisted: true` | send only the DTO fields |
| `409` on a free email | normalization is not the same everywhere | compare `trim().toLowerCase()` |
| `duplicate key value violates unique constraint` not translated | PostgreSQL code `23505` not intercepted | check `estDoublonEmail` |
| The password appears in the logs | body logging | never log `dto` |
| `relation "utilisateur" does not exist` | migrations not run | `npm run migration:run` |
| `CREATE UNIQUE INDEX` fails | two emails identical except for case already exist | clean up duplicates before the migration |
| The e2e test hangs | port `55432` already in use | stop the other run |
| `Error: listen EADDRINUSE ... :3000` | another process listens on 3000 | `PORT=3001 npm run start:dev` |

### Seeing the real error message of a duplicate

If you bypass the service and insert directly into the database, PostgreSQL
replies:

```text
error: duplicate key value violates unique constraint "utilisateur_email_cle"
```

or, for the functional index:

```text
error: duplicate key value violates unique constraint "utilisateur_email_normalise_cle"
```

That is a **good** error: the database did its job. The API translates it into
`409` with a readable message.

### A `bigint` that arrives as text

If you see `"id": "1"` instead of `"id": 1`, it is the `pg` driver returning
`bigint` as text. The conversion happens in
`depot-utilisateur.typeorm.ts`, not in the controller.

## 6. Worked exercise

### Statement

Add a `GET /utilisateurs/:id` route that returns the **public profile** of an
account:

```json
{
  "id": 4,
  "nom": "Camille",
  "role": "membre",
  "statut": "actif",
  "cree_le": "2026-12-05T10:00:00.000Z"
}
```

The email does not appear in this public profile. An unknown identifier returns
`404`. A non-integer identifier returns `400`.

### Constraints

- [ ] `trouverParId` is added to the `DepotUtilisateur` contract;
- [ ] the TypeORM implementation does the lookup in SQL;
- [ ] the service throws `NotFoundException` if the account does not exist;
- [ ] the controller uses `ParseIntPipe`;
- [ ] no hash or email in the response;
- [ ] a unit test and an e2e test cover the route;
- [ ] `npm run lint`, `npm test` and `npm run build` pass.

### Hint

Reuse `UtilisateurVue` in the domain, then create a small formatting function
`versProfilPublic` in the controller.

### Solution

**1. The domain contract.**

```ts
// src/utilisateurs/domain/depot-utilisateur.ts
export interface DepotUtilisateur {
  trouverParEmail(email: string): Promise<UtilisateurVue | null>;
  trouverParId(id: number): Promise<UtilisateurVue | null>;
  creer(donnees: NouvelUtilisateur): Promise<UtilisateurVue>;
}
```

**2. The TypeORM adapter.**

```ts
// src/utilisateurs/infrastructure/depot-utilisateur.typeorm.ts
async trouverParId(id: number): Promise<UtilisateurVue | null> {
  const ligne = await this.depot.findOne({ where: { id: String(id) } });

  return ligne ? versVue(ligne) : null;
}
```

**3. The service.**

```ts
// src/utilisateurs/utilisateurs.service.ts
async trouverProfil(id: number): Promise<UtilisateurVue> {
  const utilisateur = await this.depot.trouverParId(id);

  if (!utilisateur) {
    throw new NotFoundException(
      `Aucun utilisateur avec l'identifiant ${id}.`,
    );
  }

  return utilisateur;
}
```

Do not forget the import:

```ts
import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
```

**4. The controller.**

```ts
// src/utilisateurs/utilisateurs.controller.ts
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';

interface ProfilPublic {
  id: number;
  nom: string;
  role: string;
  statut: string;
  cree_le: string;
}

@Get(':id')
async profil(
  @Param('id', ParseIntPipe) id: number,
): Promise<ProfilPublic> {
  const vue = await this.utilisateurs.trouverProfil(id);

  return {
    id: vue.id,
    nom: vue.nom,
    role: vue.role,
    statut: vue.statut,
    cree_le: vue.creeLe.toISOString(),
  };
}
```

**5. The unit-test doubles.**

```ts
// src/utilisateurs/utilisateurs.service.spec.ts
async trouverParId(id: number): Promise<UtilisateurVue | null> {
  return this.utilisateurs.find((u) => u.id === id) ?? null;
}
```

Then:

```ts
it('renvoie le profil demandé', async () => {
  const depot = new DepotUtilisateurFake();
  const hacheur = new HacheurFactice();
  const service = new UtilisateursService(depot, hacheur);

  await service.creer(dtoValide());

  await expect(service.trouverProfil(1)).resolves.toMatchObject({
    email: 'camille@exemple.test',
  });
});

it('lève NotFoundException pour un identifiant inconnu', async () => {
  const depot = new DepotUtilisateurFake();
  const hacheur = new HacheurFactice();
  const service = new UtilisateursService(depot, hacheur);

  await expect(service.trouverProfil(999)).rejects.toBeInstanceOf(
    NotFoundException,
  );
});
```

**6. The e2e test.**

```ts
it('GET /utilisateurs/:id renvoie un profil public sans email', async () => {
  const creation = await request(app.getHttpServer())
    .post('/utilisateurs')
    .send({
      email: 'profil@exemple.test',
      nom: 'Profil',
      mot_de_passe: 'un-mot-de-passe-de-12-caracteres',
    });

  const reponse = await request(app.getHttpServer()).get(
    `/utilisateurs/${creation.body.id}`,
  );

  expect(reponse.status).toBe(200);
  expect(reponse.body).toMatchObject({
    nom: 'Profil',
    role: 'membre',
    statut: 'actif',
  });
  expect(reponse.body.email).toBeUndefined();
  expect(reponse.body.mot_de_passe_hash).toBeUndefined();
});

it('GET /utilisateurs/:id renvoie 404 pour un identifiant inconnu', async () => {
  const reponse = await request(app.getHttpServer()).get('/utilisateurs/999999');

  expect(reponse.status).toBe(404);
});

it('GET /utilisateurs/:id refuse un identifiant non entier', async () => {
  const reponse = await request(app.getHttpServer()).get('/utilisateurs/abc');

  expect(reponse.status).toBe(400);
});
```

### Verification

```bash
npm run lint
npm test
npm run build
```

Expected result: everything passes. The profile response contains neither email
nor hash.

### What the exercise teaches

A public response is not an entity. We explicitly choose the fields we expose,
and we test the absence of sensitive fields. That habit avoids data leaks as the
code evolves.

## 7. Going further

- **NestJS — Validation** — <https://docs.nestjs.com/techniques/validation> —
  the `ValidationPipe`, the DTOs and the `whitelist` and `transform` options.
- **OWASP — Password Storage Cheat Sheet** —
  <https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html>
  — the recommended parameters for Argon2id, scrypt, bcrypt and PBKDF2.
- **OWASP ASVS 5.0.0** — <https://asvs.owasp.org/> — the security verification
  requirements, including authentication and secret storage.

## 8. Exit checklist

- [ ] The folder runs on its own with `npm ci && npm run start:dev`.
- [ ] PostgreSQL starts with Docker Compose or `npm run db:start`.
- [ ] `npm run migration:show` shows the three migrations.
- [ ] `npm run migration:run` applies the third migration.
- [ ] `npm run migration:revert` reverts the third migration.
- [ ] `npm run seed` is idempotent and stores a real Argon2id hash.
- [ ] `POST /utilisateurs` creates an account and returns `201`.
- [ ] An already-used email returns `409` with a clear message.
- [ ] The password is never stored in plaintext.
- [ ] No response contains `mot_de_passe` or `mot_de_passe_hash`.
- [ ] `npm run lint` passes.
- [ ] `npm test` passes (unit and e2e tests).
- [ ] `npm run build` passes.
- [ ] `npm run typecheck` passes.
- [ ] Each step has its commit in English.
- [ ] Each important file is explained.
- [ ] The common errors have a symptom, a cause and a fix.
- [ ] The exercise has a statement, a hint, a solution and a verification.
- [ ] The versions are exact and the `package-lock.json` is committed.
- [ ] No secret, no real `.env` file.
- [ ] No city or country name in the examples.
- [ ] The sources are cited and open.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [B02 — Database, ORM, and migrations](../B02-base-de-donnees-orm/GUIDE.md) · **Next step:** [B04 — Responses, serialization and errors](../B04-reponses-serialisation/GUIDE.md)
<!-- parcours-nav-footer:end -->
