# B08 — Configuration by environment

<!-- parcours-nav:start -->
> **You are here: step 33 of 47 in the path.** Block: Project B « Equipment lending », chapter B08.
> **Difficulty: medium** — database or Docker.
<!-- parcours-nav:end -->

> **Duration**: 4 to 6 h · **Prerequisites**: B07 completed ·
> **Deliverable**: an API that reads its settings from the environment, refuses to
> start if a required variable is missing, and stores no secret in
> Git.

## 1. Objective

By the end of this chapter, you can:

- [ ] explain why configuration must leave the code;
- [ ] distinguish the `development`, `test` and `production` environments;
- [ ] choose a `.env` file according to the environment, with a clear priority
      order;
- [ ] load the variables with `@nestjs/config`;
- [ ] write a validation schema that stops startup if a variable is missing or
      its value is invalid;
- [ ] apply safe default values;
- [ ] read the configuration by domain with `ConfigService`;
- [ ] keep secrets out of the code and out of Git;
- [ ] test the validation without a database;
- [ ] check that the unit, integration and e2e tests of B07 stay green.

**Why this chapter exists.** B07 proves the code against a real database. But
configuration is still scattered: `database.config.ts` reads
`process.env.DATABASE_URL`, `cookies.ts` reads `process.env.NODE_ENV`, and
`main.ts` reads `process.env.PORT`. If a variable is missing, the error arrives
late and does not always say what to fix. If a secret is written in the code, it
ends up in Git. B08 groups the configuration, validates it once at startup and
makes the default values explicit.

```mermaid
flowchart LR
    B06["B06<br/>unit tests<br/>doubles, coverage"] --> B07["B07<br/>integration tests<br/>real database, isolation"]
    B07 --> B08["B08<br/>configuration<br/>validation, secrets"]
    B08 --> B09["B09<br/>relations<br/>between entities"]
```

**What we do not do yet.** We add no route and we do not change the OpenAPI
contract of B05. We wire no external secret manager (Vault, Parameter Store,
Secret Manager): that will be the deployment work in B12. We do not make the
security thresholds of B05 configurable (8-hour session, 5 attempts per 15
minutes): a badly set variable must not be able to weaken authentication. We
touch neither the relations of B09 nor the permissions of B10.

**Decisions validated on 6 December 2026, kept unchanged.**

| Topic | Decision |
|---|---|
| Hashing | Argon2id, OWASP parameters already written in B03 |
| Session | server-side session of 8 hours |
| Cookie | `HttpOnly`, `SameSite=Lax`, `Secure` in production |
| Rate limiting | 5 attempts per 15-minute window |
| Errors | RFC 9457, `application/problem+json` |
| ORM | TypeORM 1.1.4 |
| Compiler | TypeScript 6.0.3 |
| Schema | `synchronize: false`, versioned migrations |

**How to read this chapter.** The folder is already complete and runs on its own.
Read the objective and the tree first, then replay the steps. The files
`src/config/environnement.ts`, `src/config/configuration.ts` and
`src/config/environnement.spec.ts` deserve a line-by-line read. The rest of the
chapter mainly explains how the existing code consumes the configuration.

## 2. Tree

```text
B08-configuration/
  src/
    main.ts                             starts Nest, reads the validated port
    app.module.ts                       wires ConfigModule (global)
    config/
      environnement.ts                  NEW: environments, files,
                                         class-validator schema, validation
      environnement.spec.ts             NEW: schema and default tests
      configuration.ts                  NEW: typed configuration by domain
      application.ts                    shared pipes, interceptors and filter
      database.config.ts                TypeORM options from the config
      data-source.ts                    CLI DataSource + .env loading
      validation.ts                     DTO validation pipe
      validation.spec.ts                validation pipe tests
    base-de-donnees/
      base-de-donnees.module.ts         TypeOrmModule + ConfigService
      entites/                          user, equipment, loan,
                                         session, attempt
    auth/
      auth.controller.ts                session routes
      auth.service.ts                   login, logout, validation
      garde-session.ts                  guard for protected routes
      infrastructure/cookies.ts         Secure cookie depending on environment
    utilisateurs/                       account creation and reading
    catalogue/                          equipment routes and repository
    sante/                              GET /sante
    seed/                               demonstration data
  test/
    setup-environnement.ts              NEW: NODE_ENV=test + disposable URL
    support/base-de-test.ts             starts PostgreSQL and applies
                                         the migrations
    integration/                        B07 integration tests
    auth.e2e-spec.ts                    B05 e2e
    base-de-donnees.e2e-spec.ts         B02 and B04 e2e
    utilisateurs.e2e-spec.ts            B03 and B04 e2e
  migrations/                           migrations from B02 to B05
  docs/
    06-authentication.md              B05 notes
    07-unit-tests.md               B06 notes
    08-integration-tests.md             B07 notes
    09-configuration.md                 NEW: priority, validation, secrets
    adr/0003-configuration.md           NEW: B08 decision
  scripts/postgres-embedded.mjs         option without Docker
  docker-compose.yml                    option with Docker
  .env.example                          development names and values
  .gitignore                            ignores .env and .env.*
  openapi.yaml                          project B API contract, unchanged
  vitest.config.ts                      unit tests and coverage
  vitest.config.integration.ts          integration tests + setup
  vitest.config.e2e.ts                  e2e tests + setup
  package.json                          exact versions and scripts
  package-lock.json                     dependency lock
  tsconfig.json                         TypeScript configuration
  README.md                             quick start
  GUIDE.md                              this course
  LICENSE                               MIT license
```

The files marked `NEW` are the only additions compared with B07. The API behavior
does not change: B08 is a configuration chapter.

## 3. The steps — 1 commit = 1 step

### Preparation

The base accepts Node `^22.22.3`, `^24.15.0` or `>=26.0.0`. Node **26.14.0** is
recommended.

```bash
node --version
npm --version
```

We start from **the final B07 code**. If you do not have it, copy the
`B07-tests-integration` folder as `B08-configuration`, without `node_modules`,
`dist`, `coverage`, `.pgdata` or `.env`.

The delivered folder is already complete. The steps below show how to replay it
cleanly, with one commit per step. If you follow the folder as it is, go straight
to reading the files and to the exercise.

### Steps table

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Start again from B07 and add `@nestjs/config` | `package.json`, `package-lock.json` | `npm ci` | `chore(b8): initialize chapter from b7` |
| 2 | Describe the environments and the files | `config/environnement.ts` | `npm run test:unit` | `feat(b8): add environment selection and safe defaults` |
| 3 | Validate the variables at startup | `config/environnement.ts`, `config/environnement.spec.ts` | `npm run test:unit` | `feat(b8): validate environment variables at startup` |
| 4 | Load a typed configuration | `config/configuration.ts`, `app.module.ts`, `main.ts` | `npm run build` | `feat(b8): load typed configuration with config module` |
| 5 | Wire the database, the CLI and the cookies | `config/database.config.ts`, `config/data-source.ts`, `base-de-donnees.module.ts`, `cookies.ts` | `npm run test:integration` | `refactor(b8): read database and cookie settings from config` |
| 6 | Test the validation without a database | `config/database.config.spec.ts`, `test/setup-environnement.ts`, `vitest.config.*` | `npm test` | `test(b8): cover configuration validation and test setup` |
| 7 | Write the documentation | `docs/09-*`, `docs/adr/0003-*`, `README.md`, `GUIDE.md` | `npm run lint && npm test && npm run build` | `docs(b8): add configuration chapter guide` |
| 8 | Link the chapter to the curriculum | `../README.md`, `../docs/VERSIONS.md` | review | `docs: list b8 chapter and versions` |

Rules for the table:

- one step = one understandable change;
- one verification command = one observable result;
- one commit = one step, with a message in English;
- if a step breaks the project, split it in two.

### Detail of each step

#### Step 1 — Start again from B07 and add `@nestjs/config`

**Goal.** Obtain a project identical to the end of B07, with a single new
dependency for configuration.

**Command.**

```bash
npm ci
```

**What changes.** `package.json` goes from `b7-tests-integration` to
`b8-configuration` and adds `@nestjs/config@12.1.1`. The `package-lock.json` is
regenerated and committed.

**Verification.**

```bash
npm run test:unit
```

The B07 unit tests still pass. That is the starting point.

**Commit.**

```bash
git add B08-configuration
git commit -m "chore(b8): initialize chapter from b7"
```

#### Step 2 — Describe the environments and the files

**Goal.** Define the three accepted environments, the default value and the
order of the `.env` files.

**What changes.** Creation of `src/config/environnement.ts` with:

- `ENVIRONNEMENTS` and `Environnement`;
- `lireEnvironnement()`;
- `fichiersEnvironnement()`;
- `estEnProduction()`.

**Verification.**

```bash
npm run test:unit
```

At this step, the existing tests pass. The dedicated tests come in the next
step.

**Commit.**

```bash
git add B08-configuration
git commit -m "feat(b8): add environment selection and safe defaults"
```

#### Step 3 — Validate the variables at startup

**Goal.** Add the `class-validator` schema, the default values and the tests
that prove an invalid configuration is rejected.

**What changes.**

- `VariablesEnvironnement` describes `NODE_ENV`, `PORT`, `DATABASE_URL` and
  `DATABASE_LOGGING`;
- `validerEnvironnement()` applies the defaults, converts the strings and raises
  a readable error;
- `src/config/environnement.spec.ts` covers the happy paths and the error
  cases.

**Verification.**

```bash
npm run test:unit
```

The configuration tests pass without PostgreSQL and without a network.

**Commit.**

```bash
git add B08-configuration
git commit -m "feat(b8): validate environment variables at startup"
```

#### Step 4 — Load a typed configuration

**Goal.** Group the values by domain and wire `ConfigModule`.

**What changes.**

- `src/config/configuration.ts` exposes `Configuration`, `construireConfiguration()`
  and the `configuration` factory;
- `AppModule` imports `ConfigModule.forRoot({ isGlobal: true, validate, load })`;
- `main.ts` reads the port with `ConfigService`, without `process.env.PORT`.

**Verification.**

```bash
npm run build
npm run typecheck
```

You can also trigger the startup failure:

```bash
node dist/main.js
```

Without `DATABASE_URL`, the output contains:

```text
Configuration invalide : DATABASE_URL est obligatoire. Copie .env.example vers .env, puis adapte la valeur. DATABASE_URL doit être une chaîne.
```

**Commit.**

```bash
git add B08-configuration
git commit -m "feat(b8): load typed configuration with config module"
```

#### Step 5 — Wire the database, the CLI and the cookies

**Goal.** Remove the direct `process.env` reads in the rest of the code.

**What changes.**

- `database.config.ts` receives a `ConfigurationBaseDeDonnees` object;
- `data-source.ts` loads the environment's `.env` files and then builds the
  `DataSource`;
- `BaseDeDonneesModule` injects `ConfigService` into `TypeOrmModule.forRootAsync`;
- `cookies.ts` uses `estEnProduction()` instead of comparing `NODE_ENV` by
  hand;
- `test/support/base-de-test.ts` calls `construireOptionsBase({ url, logging })`.

**Verification.**

```bash
npm run test:integration
```

The B07 integration tests pass with the new configuration.

**Commit.**

```bash
git add B08-configuration
git commit -m "refactor(b8): read database and cookie settings from config"
```

#### Step 6 — Test the validation without a database

**Goal.** Prove that the configuration is checked before any startup and that
the suites that import `AppModule` prepare their environment.

**What changes.**

- `src/config/database.config.spec.ts` checks the TypeORM options;
- `test/setup-environnement.ts` sets `NODE_ENV=test` and the disposable database
  URL;
- `vitest.config.integration.ts` and `vitest.config.e2e.ts` declare
  `setupFiles`.

**Verification.**

```bash
npm test
```

The three suites pass in order: unit, integration, e2e.

**Commit.**

```bash
git add B08-configuration
git commit -m "test(b8): cover configuration validation and test setup"
```

#### Step 7 — Write the documentation

**Goal.** Make the chapter usable by someone who has never separated
configuration from code.

**What changes.** Creation of `docs/09-configuration.md` and
`docs/adr/0003-configuration.md`; update of `README.md` and `GUIDE.md`.

**Verification.**

```bash
npm run lint
npm test
npm run build
npm run typecheck
```

**Commit.**

```bash
git add B08-configuration
git commit -m "docs(b8): add configuration chapter guide"
```

#### Step 8 — Link the chapter to the curriculum

**Goal.** Update the course index and the versions table.

**What changes.** The root `README.md` marks B08 as available;
`docs/VERSIONS.md` records the B08 verification and the `@nestjs/config` version.

**Commit.**

```bash
git add README.md docs/VERSIONS.md
git commit -m "docs: list b8 chapter and versions"
```

## 4. File-by-file explanation

### 4.1 The path of a startup

```mermaid
sequenceDiagram
    autonumber
    participant N as NestFactory
    participant C as ConfigModule
    participant V as validerEnvironnement
    participant S as ConfigService
    participant D as TypeOrmModule
    participant A as Application

    N->>C: import of AppModule
    C->>C: reads .env.<environment>.local, .env.<environment>, .env.local, .env
    C->>V: validate(variables)
    alt missing or invalid variable
        V-->>C: Error
        C-->>N: startup refused
    else valid configuration
        V-->>C: values + defaults
        C->>S: exposes application.* and baseDeDonnees.*
        N->>S: getOrThrow('application.port')
        N->>D: forRootAsync injects ConfigService
        D->>S: getOrThrow('baseDeDonnees.url')
        D-->>A: PostgreSQL connection
        A-->>N: ready to listen
    end
```

Validation takes place **before** the database connection. That is the important
point: a missing URL must not produce an obscure SQL error, but an immediate
configuration message.

### `src/config/environnement.ts`

**Role.** This is the heart of the chapter: describing the environments, the file
order and the validation schema.

**The important lines.**

1. `ENVIRONNEMENTS` is an `as const` array: the allowed values and the TypeScript
   type come from the same source.
2. `estEnvironnementValide` checks that a value is indeed one of the three
   expected strings; it is a type guard.
3. `lireEnvironnement` normalizes spaces and case, then rejects an unknown
   value with a message that lists the accepted values.
4. `fichiersEnvironnement` returns the four paths in priority order.
5. `estEnProduction` avoids repeating the `=== 'production'` comparison in the
   cookie code.
6. `VariablesEnvironnement` carries the `class-validator` decorators:
   `@IsIn`, `@IsInt`, `@Min`, `@Max`, `@IsString`, `@IsNotEmpty`, `@IsBoolean`.
7. `@Transform` converts `'TRUE'` to `true` and `'false'` to `false`, but leaves
   an unknown value as is so that `@IsBoolean` rejects it.
8. `validerEnvironnement` applies the defaults **before** validation, then
   gathers the error messages.
9. The URL is checked twice: by `class-validator` for the type, then by
   `new URL` for the format and the protocol.
10. The return value is a plain object, not a class instance: it can be
    registered by `@nestjs/config` and read by `ConfigService`.

**Key takeaway.** A validation schema is not a form: it is a barrier at startup.
If the barrier is badly placed, the application runs with an incomplete
configuration.

**Pitfall.** Writing a default value for `DATABASE_URL` amounts to hiding an
error. A URL contains credentials: it must come from the environment, never from
the code.

### `src/config/configuration.ts`

**Role.** Turn the validated variables into a typed configuration, arranged by
domain.

**The important lines.**

1. `ConfigurationApplication` contains the stable name, the environment and the
   port.
2. `ConfigurationBaseDeDonnees` contains the URL and the logging boolean.
3. `construireConfiguration` receives an object of variables; it is pure and
   testable.
4. The function calls `validerEnvironnement`: it is impossible to build an
   unvalidated configuration.
5. The `configuration` factory only calls `construireConfiguration()` with
   `process.env`; it is what `ConfigModule` registers via `load`.

**Key takeaway.** The business code does not know the environment variable
names. It knows typed keys such as `baseDeDonnees.url`.

**Pitfall.** Putting the reading of the `.env` files in `construireConfiguration`
would make the function impure and the tests dependent on the disk. File loading
belongs to `ConfigModule` and `data-source.ts`.

### `src/app.module.ts`

**Role.** Wire the configuration for the whole application.

**The important lines.**

1. `ConfigModule.forRoot` is imported first.
2. `isGlobal: true` avoids reimporting `ConfigModule` in each module.
3. `cache: true` keeps the read values in memory.
4. `envFilePath` receives `fichiersEnvironnement()`.
5. `validate: validerEnvironnement` is the startup barrier.
6. `load: [configuration]` exposes the keys `application` and `baseDeDonnees`.

**Key takeaway.** `forRoot` runs when `AppModule` is loaded, not on the first
HTTP call. That is why the integration and e2e tests need a `setupFiles` that
prepares `NODE_ENV` and `DATABASE_URL` before the import.

**Pitfall.** Forgetting `load` gives a `ConfigService` that knows the raw
variables, but not the nested keys `application.port` and
`baseDeDonnees.url`.

### `src/main.ts`

**Role.** Start Nest and listen on the validated port.

**The important lines.**

1. `import 'reflect-metadata'` is still required for the decorators.
2. `app.get(ConfigService)` retrieves the global service.
3. `getOrThrow<number>('application.port')` raises an error if the key is
   missing.
4. `app.listen(port)` no longer reads `process.env` directly.

**Key takeaway.** The entry point decides no value: it asks for the value that is
already validated.

**Pitfall.** Using `config.get('application.port')` without a fallback can pass
`undefined` to `listen` and produce a less clear error.

### `src/config/database.config.ts`

**Role.** Build the TypeORM options from an already validated configuration.

**The important lines.**

1. `construireOptionsBase` takes `ConfigurationBaseDeDonnees` as a parameter.
2. `synchronize: false` and `migrationsRun: false` remain unchanged.
3. The entities and the migrations folder do not depend on the environment.
4. `optionsDepuisEnvironnement` is used by the CLI and the seed, which do not go
   through Nest.

**Key takeaway.** The function no longer reads a global variable; it receives
what it needs. That is easier to test and impossible to call with an unvalidated
URL by mistake.

**Pitfall.** Keeping a `process.env.DATABASE_URL` in this function would recreate
a second source of truth, different from Nest's.

### `src/config/data-source.ts`

**Role.** Provide a `DataSource` to the TypeORM CLI and the seed script.

**The important lines.**

1. `dotenv` is loaded explicitly, because the CLI does not go through Nest.
2. `fichiersEnvironnement()` applies the same priority order as the
   application.
3. `quiet: true` avoids a message for each missing file.
4. `optionsDepuisEnvironnement()` validates then builds the options.

**Key takeaway.** A command-line tool must read the same configuration as the
application, otherwise the migrations may target another database.

**Pitfall.** Using `import 'dotenv/config'` alone reads only `.env` and ignores
`.env.production` or `.env.test`.

### `src/base-de-donnees/base-de-donnees.module.ts`

**Role.** Wire TypeORM into Nest with the validated configuration.

**The important lines.**

1. `ConfigModule` is imported to make `ConfigService` available.
2. `TypeOrmModule.forRootAsync` waits for the dependencies to be ready.
3. `inject: [ConfigService]` requests the global service.
4. `getOrThrow` reads `baseDeDonnees.url` and `baseDeDonnees.logging`.
5. `construireOptionsBase` receives a clean object, not `process.env`.

**Key takeaway.** `forRootAsync` is the right place to build a connection that
depends on a configuration loaded at startup.

**Pitfall.** Reading the configuration at module import freezes the values before
the tests have prepared their database.

### `src/auth/infrastructure/cookies.ts`

**Role.** Set and clear the session cookie with the right attributes.

**The important lines.**

1. `HttpOnly` and `SameSite=Lax` do not change.
2. `secure: estEnProduction()` replaces the direct comparison with
   `process.env.NODE_ENV`.
3. `Path=/` and the clearing attributes stay identical.
4. The function stays pure: it reads no file and does not depend on Nest.

**Key takeaway.** The validated environment is the only source for deciding
whether a cookie must be `Secure`.

**Pitfall.** Enabling `Secure` in development on `http://localhost` prevents some
browsers from sending the cookie back. The `development` default protects against
this error.

### `.env.example` and `.gitignore`

**Role.** Show the expected variables without versioning a secret.

**The important lines.**

1. `.env.example` contains `NODE_ENV`, `PORT`, `DATABASE_URL` and
   `DATABASE_LOGGING`.
2. The `POSTGRES_*` variables are used only by `docker compose`.
3. `.gitignore` ignores `.env` and `.env.*`, then re-allows `.env.example`.
4. No real `.env` file is present in the delivered folder.

**Key takeaway.** A configuration example is a document: it must be complete, but
it must never contain a real value.

**Pitfall.** Committing a `.env` and then deleting it is not enough: the secret
stays in the Git history and must be revoked.

### `test/setup-environnement.ts` and the Vitest configurations

**Role.** Prepare the environment before the import of `AppModule` in the
integration and e2e tests.

**The important lines.**

1. `NODE_ENV=test` avoids loading a production file.
2. `DATABASE_URL` points to the disposable PostgreSQL on port `55432`.
3. `??=` does not replace a URL provided by CI.
4. `setupFiles` is declared in `vitest.config.integration.ts` and
   `vitest.config.e2e.ts`.
5. The unit tests do not use this file: they do not load `AppModule`.

**Key takeaway.** `ConfigModule.forRoot` validates when the module is loaded. A
test that imports `AppModule` must therefore have prepared its variables before
that import.

**Pitfall.** Believing that `beforeAll` is enough: it runs after the import of the
test file, therefore after `ConfigModule` validation.

### `src/config/environnement.spec.ts`

**Role.** Prove the validation schema without a database.

**The important lines.**

1. Each test saves and restores `process.env`.
2. The error cases check the message, not only the fact that an error is
   raised.
3. The default values are checked on an empty object (except `DATABASE_URL`).
4. `PORT` is tested as a string, as a number and out of range.
5. `DATABASE_LOGGING` accepts `true`, `false`, `'TRUE'` and `'false'`, and rejects
   the rest.
6. The URL is tested with a bad format, a bad protocol and the
   `postgresql://` protocol.
7. `construireConfiguration` is tested with an explicit object then with
   `process.env`.

**Key takeaway.** A validation test must cover the boundary: the right value
passes, the neighboring value fails.

**Pitfall.** Testing only `expect(() => ...).toThrow()` lets an incomprehensible
message through for the user.

### `docs/09-configuration.md` and `docs/adr/0003-configuration.md`

**Role.** Go deeper into the concepts and record the decision.

**The important lines.**

1. The note explains the file priority and the secret rule.
2. The ADR compares `@nestjs/config`, direct `process.env` and Joi.
3. The ADR recalls that the security thresholds are not configurable.
4. The sources are official or free.

**Key takeaway.** A configuration decision must be written once, then respected
by the following chapters.

**Pitfall.** Adding a variable without documenting its default or its validation
turns configuration into a shopping list.

## 5. Common errors

| Symptom | Likely cause | Fix |
|---|---|---|
| `Configuration invalide : DATABASE_URL est obligatoire` | no `.env` and no variable in the shell | `cp .env.example .env` |
| `NODE_ENV invalide : "dev"` | value not accepted | write `development` |
| `PORT doit être un entier` | empty, text or decimal value | write an integer between 1 and 65535 |
| `PORT doit être inférieur ou égal à 65535` | port out of range | choose a valid port |
| `DATABASE_LOGGING doit valoir true ou false` | value `oui`, `1` or empty | write `true` or `false` |
| `DATABASE_URL doit commencer par postgres://` | MySQL or `file:` URL | provide a PostgreSQL URL |
| `DATABASE_URL est mal formée` | missing characters or incomplete URL | copy the template from `.env.example` |
| The application listens on another port | `PORT` set in the shell | an environment variable wins over the file |
| The e2e tests fail on import | `setupFiles` missing | add `test/setup-environnement.ts` |
| `relation "utilisateur" does not exist` | migrations not applied | `npm run migration:run` |
| `Configuration key "baseDeDonnees.url" does not exist` | misspelled key or forgotten `load` | check `Configuration` and `load: [configuration]` |
| `Cannot find module '@nestjs/config'` | dependency not installed | `npm ci` |
| A `.env` file shows up in `git status` | incomplete `.gitignore` | check `.env` and `.env.*` |
| The cookie is not sent back in production | HTTPS missing or `NODE_ENV` badly set | serve the API over HTTPS |

### See the real message for a missing variable

```bash
node dist/main.js
```

Without `DATABASE_URL`, the real output contains:

```text
Configuration invalide : DATABASE_URL est obligatoire. Copie .env.example vers .env, puis adapte la valeur. DATABASE_URL doit être une chaîne.
```

The message is deliberately long: it says which variable is missing, how to
create it and which type is expected.

### See the real message for an invalid `NODE_ENV`

```bash
NODE_ENV=dev node dist/main.js
```

```text
NODE_ENV invalide : "dev". Valeurs acceptées : development, test, production.
```

This message comes from `lireEnvironnement()`: the choice of the `.env` file
fails even before the schema validation. If you call `validerEnvironnement()`
directly, the message becomes
`Configuration invalide : NODE_ENV doit valoir development, test, production.`
Both reject the same value; they simply arrive at two different places in the
startup.

### Why a shell variable wins over the file

`dotenv` and `@nestjs/config` do not replace a variable already defined in
`process.env` by default. This is intentional: a container or a CI must be able
to provide `DATABASE_URL` without writing a file. If you want a file to win, you
must say so explicitly with `override`, but that is not the choice of this
chapter: the real environment stays the priority.

## 6. Worked exercise

### Statement

Add a `LOG_NIVEAU` variable that determines the logging level:

- accepted values: `debug`, `info`, `warn`, `error`;
- default value: `info`;
- case and spaces are normalized (` WARN ` becomes `warn`);
- an unknown value prevents startup;
- the value is exposed in the configuration under
  `application.niveauJournalisation`;
- three tests cover the default, the normalization and the rejection.

### Constraints

- [ ] `LOG_NIVEAU` is optional and defaults to `info`;
- [ ] the schema uses `@IsIn` and `@Transform`;
- [ ] `EnvironnementValide` and `ConfigurationApplication` are updated;
- [ ] the existing tests that compare the whole configuration are updated;
- [ ] no new dependency;
- [ ] `npm run lint`, `npm test` and `npm run build` pass.

### Hint

The case conversion is the same as for `NODE_ENV`. The
`NiveauJournalisation` type can be derived from an `as const` array, like
`Environnement`.

### Solution

**1. The type and the schema.**

```ts
// src/config/environnement.ts
export const NIVEAUX_JOURNALISATION = [
  'debug',
  'info',
  'warn',
  'error',
] as const;

export type NiveauJournalisation = (typeof NIVEAUX_JOURNALISATION)[number];

export class VariablesEnvironnement {
  // ... NODE_ENV, PORT, DATABASE_URL, DATABASE_LOGGING

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsIn(NIVEAUX_JOURNALISATION, {
    message: `LOG_NIVEAU doit valoir ${NIVEAUX_JOURNALISATION.join(', ')}.`,
  })
  LOG_NIVEAU: NiveauJournalisation = 'info';
}

export interface EnvironnementValide {
  NODE_ENV: Environnement;
  PORT: number;
  DATABASE_URL: string;
  DATABASE_LOGGING: boolean;
  LOG_NIVEAU: NiveauJournalisation;
}

export function validerEnvironnement(
  config: Record<string, unknown>,
): EnvironnementValide {
  const valeurs = {
    NODE_ENV: config.NODE_ENV ?? 'development',
    PORT: config.PORT ?? 3000,
    DATABASE_URL: config.DATABASE_URL,
    DATABASE_LOGGING: config.DATABASE_LOGGING ?? false,
    LOG_NIVEAU: config.LOG_NIVEAU ?? 'info',
  };

  // ... validation unchanged

  return {
    NODE_ENV: instance.NODE_ENV,
    PORT: instance.PORT,
    DATABASE_URL: url,
    DATABASE_LOGGING: instance.DATABASE_LOGGING,
    LOG_NIVEAU: instance.LOG_NIVEAU,
  };
}
```

**2. The typed configuration.**

```ts
// src/config/configuration.ts
import type {
  Environnement,
  NiveauJournalisation,
} from './environnement.js';

export interface ConfigurationApplication {
  nom: string;
  environnement: Environnement;
  port: number;
  niveauJournalisation: NiveauJournalisation;
}

export function construireConfiguration(
  variables: Record<string, unknown> = process.env,
): Configuration {
  const valide = validerEnvironnement(variables);

  return {
    application: {
      nom: NOM_APPLICATION,
      environnement: valide.NODE_ENV,
      port: valide.PORT,
      niveauJournalisation: valide.LOG_NIVEAU,
    },
    baseDeDonnees: {
      url: valide.DATABASE_URL,
      logging: valide.DATABASE_LOGGING,
    },
  };
}
```

**3. The tests.**

```ts
// src/config/environnement.spec.ts
it('applique info comme niveau de journalisation par défaut', () => {
  const resultat = validerEnvironnement({ DATABASE_URL: URL_VALIDE });

  expect(resultat.LOG_NIVEAU).toBe('info');
});

it('normalise la casse et les espaces du niveau', () => {
  const resultat = validerEnvironnement({
    DATABASE_URL: URL_VALIDE,
    LOG_NIVEAU: ' WARN ',
  });

  expect(resultat.LOG_NIVEAU).toBe('warn');
});

it('refuse un niveau de journalisation inconnu', () => {
  expect(() =>
    validerEnvironnement({
      DATABASE_URL: URL_VALIDE,
      LOG_NIVEAU: 'verbeux',
    }),
  ).toThrow(/LOG_NIVEAU/);
});
```

You must also complete the expected objects in the tests
`regroupe les valeurs par domaine` and `la fabrique lue par Nest lit process.env`
with `niveauJournalisation: 'info'`.

### Verification

```bash
npm run lint
npm run test:unit
npm run build
```

Expected result: everything passes, and the three new tests in
`environnement.spec.ts` are green.

### What the exercise teaches

Adding a variable is not limited to reading `process.env`: it must be given a
type, a default value, a rejection message and a test. An unvalidated variable is
an unfulfilled promise.

## 7. Going further

- **NestJS — Configuration** — <https://docs.nestjs.com/techniques/configuration>
  — the official documentation of `ConfigModule`, `.env` files and validation
  schemas.
- **The Twelve-Factor App — III. Config** — <https://12factor.net/config> — the
  rule "store configuration in the environment" and the test that consists of
  making the repository public without exposing any secret.
- **OWASP — Secrets Management Cheat Sheet** —
  <https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html>
  — lifecycle, rotation and storage of secrets in production.

## 8. Exit checklist

- [ ] The folder runs on its own with `npm ci && npm run start:dev`.
- [ ] `cp .env.example .env` is enough to prepare a development machine.
- [ ] No real `.env` file is present or committed.
- [ ] `NODE_ENV` accepts `development`, `test` and `production`, and nothing else.
- [ ] Without `DATABASE_URL`, startup fails with a clear message.
- [ ] `PORT` is `3000` by default and rejects an out-of-range value.
- [ ] `DATABASE_LOGGING` is `false` by default and rejects an unknown value.
- [ ] `ConfigService` provides `application.port` and `baseDeDonnees.url`.
- [ ] The database, the CLI and the seed read the same configuration.
- [ ] The cookie remains `HttpOnly`, `SameSite=Lax` and `Secure` in production.
- [ ] `npm run lint` passes.
- [ ] `npm run test:unit` passes without a database.
- [ ] `npm run test:integration` passes with a real PostgreSQL.
- [ ] `npm test` passes (unit, integration and e2e).
- [ ] `npm run test:cov` meets the `95 / 90 / 95 / 95` thresholds.
- [ ] `npm run build` passes.
- [ ] `npm run typecheck` passes.
- [ ] Each step has its commit in English if you replay the chapter.
- [ ] Each important file is explained.
- [ ] The common errors have a symptom, a cause and a fix.
- [ ] The exercise has a statement, a hint, a solution and a verification.
- [ ] The versions are exact and `package-lock.json` is committed.
- [ ] No secret, no real `.env` file.
- [ ] No city or country name in the examples.
- [ ] The sources are cited and free.
- [ ] The validated B05 decisions are kept unchanged.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [B07 — Integration tests with a real database](../B07-tests-integration/GUIDE.md) · **Next step:** [B09 — Relations between entities](../B09-relations/GUIDE.md)
<!-- parcours-nav-footer:end -->
