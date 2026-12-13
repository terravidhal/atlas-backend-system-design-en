# B07 — Integration tests with a real database

<!-- parcours-nav:start -->
> **You are here: step 32 of 47 in the path.** Block: Project B « Equipment lending », chapter B07.
> **Difficulty: medium** — database or Docker.
<!-- parcours-nav:end -->

> **Duration**: 5 to 7 h · **Prerequisites**: B06 completed ·
> **Deliverable**: an integration test suite that starts a real
> PostgreSQL, applies the migrations, isolates each test and proves the
> registration, login, limiting and logout journeys, as well as the
> RFC 9457 errors.

## 1. Goal

At the end of this chapter, you know how to:

- [ ] explain the difference between a unit test, an integration test and
      an e2e test;
- [ ] start a disposable PostgreSQL without Docker;
- [ ] apply the migrations before the tests, with `synchronize: false`;
- [ ] isolate the data of each test with `TRUNCATE ... RESTART IDENTITY`;
- [ ] write a data factory that respects the real business rules;
- [ ] test an HTTP route against a real database, without a test double;
- [ ] verify an `application/problem+json` error compliant with RFC 9457;
- [ ] tell a test that passes alone from a test that passes in a suite;
- [ ] read a suite where the order of the tests no longer matters;
- [ ] replay `npm run test:integration` and `npm test` without Docker.

**Why this chapter exists.** B06 proved the rules in isolation: services,
guards, pipes, interceptors and filter, with test doubles and without a
database. But a fake repository does not prove that a migration creates the
right constraint, that a TypeORM adapter sends the right query or that an
`ON DELETE CASCADE` really deletes the sessions of an account. B07 wires the
real code to a real PostgreSQL and verifies what the test doubles cannot see.

```mermaid
flowchart LR
    B05["B05<br/>authentication<br/>session, guard, cookie"] --> B06["B06<br/>unit tests<br/>doubles, coverage"]
    B06 --> B07["B07<br/>integration tests<br/>real database, isolation"]
    B07 --> B08["B08<br/>configuration<br/>per environment"]
```

**What we do not do yet.** We add no route, change no API behavior and add no
dependency. We do not replace the B06 unit tests: they remain the fast loop. We
do not test Argon2id, SHA-256, Express or the Nest container in place of their
authors. We do not run a load test, and we do not yet prepare the B12
deployment.

**Decisions validated on December 6, 2026, kept unchanged.** B07 touches none of
these decisions:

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

**How to read this chapter.** The folder is already complete and runs on its
own. Read the goal and the tree first, then replay the steps. The files
`test/integration/support/contexte.ts`, `support/fabriques.ts`, and the five
`*.integration-spec.ts` files deserve a line-by-line read.

## 2. Tree

```text
B07-tests-integration/
  src/                                     B06 code, unchanged
    auth/
      auth.controller.ts                   session routes
      auth.service.ts                      login, logout, validation
      garde-session.ts                     guard for protected routes
    base-de-donnees/
      entites/                             user, equipment, loan,
                                           session, attempt
    catalogue/                             equipment routes and repository
    config/
      application.ts                       pipes, interceptors, filter
      database.config.ts                   DATABASE_URL, entities, migrations
      data-source.ts                       DataSource of the CLI and the seed
    utilisateurs/                          account creation and reading
  test/
    auth.e2e-spec.ts                       B05 e2e, unchanged
    base-de-donnees.e2e-spec.ts            B02 and B04 e2e, unchanged
    utilisateurs.e2e-spec.ts               B03 and B04 e2e, unchanged
    support/base-de-test.ts                starts PostgreSQL and applies
                                           the migrations
    integration/
      support/contexte.ts                  NEW: application + cleanup
      support/fabriques.ts                 NEW: users, equipment,
                                           loans
      support/http.ts                      NEW: cookie reading
      inscription.integration-spec.ts      NEW: registration, hash,
                                           uniqueness, RFC 9457
      connexion.integration-spec.ts        NEW: login, session,
                                           logout
      limite-essais.integration-spec.ts    NEW: 5 failures, 429, window
      erreurs-rfc9457.integration-spec.ts  NEW: 400, 401, 404, 409
      catalogue-et-schema.integration-spec.ts  NEW: migrations,
                                           pagination, constraints, cascade
  migrations/                              B02 to B05 migrations
  docs/
    06-authentication.md                 B05 notes
    07-unit-tests.md                  B06 notes
    08-integration-tests.md                NEW: scopes, isolation,
                                           factories
    adr/0002-server-sessions.md           B05 decision
  scripts/postgres-embedded.mjs            option without Docker
  docker-compose.yml                       option with Docker
  openapi.yaml                             project B API contract
  vitest.config.ts                         unit tests and coverage
  vitest.config.integration.ts             NEW: integration tests
  vitest.config.e2e.ts                     e2e tests, one file at a time
  package.json                             exact versions and scripts
  package-lock.json                        dependency lock
  tsconfig.json                            TypeScript configuration
  README.md                                quick start
  GUIDE.md                                 this course
  LICENSE                                  MIT license
```

The files marked `NEW` are the only additions compared to B06. The production
code is identical: B07 is a testing chapter.

## 3. The steps — 1 commit = 1 step

### Preparation

The base accepts Node `^22.22.3`, `^24.15.0` or `>=26.0.0`. Node **26.14.0** is
recommended.

```bash
node --version
npm --version
```

We start from the **final code of B06**. If you do not have it, copy the
`B06-tests-unitaires` folder under the name `B07-tests-integration`, without
`node_modules`, `dist`, `coverage`, `.pgdata` or `.env`.

The delivered folder is already complete. The steps below show how to replay it
cleanly, with one commit per step. If you follow the folder as is, go directly to
reading the files and to the exercise.

### Steps table

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Start from B06 | the whole folder | `npm ci && npm run test:unit` | `chore(b7): initialize chapter from b6` |
| 2 | Set up the context and cleanup | `vitest.config.integration.ts`, `test/integration/support/contexte.ts`, `package.json` | `npm run test:integration` | `test(b7): add integration context and cleanup` |
| 3 | Add the factories and HTTP helpers | `support/fabriques.ts`, `support/http.ts` | `npm run typecheck` | `test(b7): add data factories and http helpers` |
| 4 | Cover registration and login | `inscription.integration-spec.ts`, `connexion.integration-spec.ts` | `npm run test:integration` | `test(b7): cover registration and login journeys` |
| 5 | Cover the limit and the errors | `limite-essais.integration-spec.ts`, `erreurs-rfc9457.integration-spec.ts` | `npm run test:integration` | `test(b7): cover attempt limit and rfc 9457 errors` |
| 6 | Cover the catalogue and the schema | `catalogue-et-schema.integration-spec.ts` | `npm run test:integration` | `test(b7): cover catalogue and schema constraints` |
| 7 | Write the documentation | `docs/08-*`, `README.md`, `GUIDE.md` | `npm run lint && npm test && npm run build` | `docs(b7): add integration testing chapter guide` |
| 8 | Link the chapter to the curriculum | `../README.md`, `../docs/VERSIONS.md` | review | `docs: list b7 chapter and versions` |

Rules for the table:

- one step = one understandable change;
- one verification command = one observable result;
- one commit = one step, with a message in English;
- if a step breaks the project, it is split in two.

### Detail of each step

#### Step 1 — Start from B06

**Goal.** Get a project identical to the end of B06, with its 126 unit tests,
its 28 e2e tests and its coverage.

**Command.**

```bash
npm ci
npm run test:unit
```

**What changes.** No new dependency. The `package.json` only changes its name
and description. The production code remains that of B06.

**Verification.** The 20 files and 126 B06 unit tests pass.

**Commit.**

```bash
git add B07-tests-integration
git commit -m "chore(b7): initialize chapter from b6"
```

#### Step 2 — Set up the context and cleanup

**Goal.** Start PostgreSQL and the Nest application once per file, then empty
the tables before each test.

**What changes.**

- `vitest.config.integration.ts`: includes `test/integration/**/*.integration-spec.ts`,
  runs one file at a time and leaves 120 seconds to the hooks;
- `test/integration/support/contexte.ts`: `demarrerIntegration()` and
  `nettoyerBase()`;
- `package.json`: adds `test:integration` and wires `npm test` to the three
  suites.

**Verification.**

```bash
npm run test:integration
```

At this stage, the suite still contains no test: Vitest reports it without
failing. The real check comes at step 4.

**Commit.**

```bash
git add B07-tests-integration
git commit -m "test(b7): add integration context and cleanup"
```

#### Step 3 — Add the factories and the HTTP helpers

**Goal.** Create real data without going back through HTTP, and read a session
cookie without duplicating the code in five files.

**What changes.**

- `test/integration/support/fabriques.ts`: `creerUtilisateur`,
  `creerMateriel`, `creerEmprunt`;
- `test/integration/support/http.ts`: `valeurCookie` and `enteteSetCookie`.

**Verification.**

```bash
npm run typecheck
```

**Commit.**

```bash
git add B07-tests-integration
git commit -m "test(b7): add data factories and http helpers"
```

#### Step 4 — Cover registration and login

**Goal.** Prove the two journeys that manipulate the most code: registration
and login.

**What changes.**

- `test/integration/inscription.integration-spec.ts`: creation, normalization,
  Argon2id hash, email already used, invalid body, direct duplicate, public
  read;
- `test/integration/connexion.integration-spec.ts`: cookie, session in the
  database, `/sessions/moi`, logout, generic message, suspended account, expired
  session, reset of failures.

**Verification.**

```bash
npm run test:integration
```

**Commit.**

```bash
git add B07-tests-integration
git commit -m "test(b7): cover registration and login journeys"
```

#### Step 5 — Cover the limit and the errors

**Goal.** Prove the limit of five attempts and the single shape of the errors.

**What changes.**

- `test/integration/limite-essais.integration-spec.ts`: five failures, sixth
  `429`, `retry_after_secondes`, fifteen-minute window;
- `test/integration/erreurs-rfc9457.integration-spec.ts`: `400`, `401`, `404`,
  `409` and unknown route, with `application/problem+json`.

**Verification.**

```bash
npm run test:integration
```

**Commit.**

```bash
git add B07-tests-integration
git commit -m "test(b7): cover attempt limit and rfc 9457 errors"
```

#### Step 6 — Cover the catalogue and the schema

**Goal.** Prove the migrations, the SQL pagination, the hidden equipment, the
overlap constraint and the `ON DELETE CASCADE`.

**What changes.** Addition of
`test/integration/catalogue-et-schema.integration-spec.ts`.

**Verification.**

```bash
npm run test:integration
```

**Commit.**

```bash
git add B07-tests-integration
git commit -m "test(b7): cover catalogue and schema constraints"
```

#### Step 7 — Write the documentation

**Goal.** Make the chapter usable by someone who has never written an
integration test.

**What changes.** Creation of `docs/08-integration-tests.md`; update of
`README.md` and `GUIDE.md`.

**Verification.**

```bash
npm run lint
npm test
npm run build
npm run typecheck
```

**Commit.**

```bash
git add B07-tests-integration
git commit -m "docs(b7): add integration testing chapter guide"
```

#### Step 8 — Link the chapter to the curriculum

**Goal.** Update the training index and the versions table.

**What changes.** The root `README.md` marks B07 as available;
`docs/VERSIONS.md` records the B07 verification.

**Commit.**

```bash
git add README.md docs/VERSIONS.md
git commit -m "docs: list b7 chapter and versions"
```

## 4. File-by-file explanation

### 4.1 The path of an integration test

```mermaid
sequenceDiagram
    autonumber
    participant V as Vitest
    participant S as Support
    participant P as PostgreSQL
    participant A as Nest application
    participant C as Supertest client

    V->>S: beforeAll()
    S->>P: start + runMigrations()
    S->>A: compile AppModule + init()
    V->>S: beforeEach()
    S->>P: TRUNCATE ... RESTART IDENTITY
    V->>C: run the test
    C->>A: real HTTP request
    A->>P: real SQL queries
    A-->>C: HTTP response
    V->>S: afterAll()
    S->>A: close()
    S->>P: stop() + delete the folder
```

An integration test does not replace the framework: it runs it. The Supertest
client sends a real request to the Nest server, the real pipes and guards run,
and the TypeORM adapters talk to the real PostgreSQL.

### `test/support/base-de-test.ts`

**Role.** Start PostgreSQL, create the test database and apply the migrations.

**Key lines.**

1. `rm(DOSSIER, ...)` leaves a clean database on each run.
2. `new EmbeddedPostgres(...)` sets the folder, the user, the development
   password and port `55432`.
3. `initialise()`, `start()` and `createDatabase()` prepare a real server.
4. `runMigrations()` applies the four versioned migrations.
5. `process.env.DATABASE_URL` is set before Nest compiles `AppModule`.

**Keep in mind.** The schema comes from the migrations, not from `synchronize`.
An integration test therefore verifies the same schema as a deployment.

**Pitfall.** If you forget `runMigrations()`, the tables do not exist and the
first test fails on `relation "utilisateur" does not exist`.

### `test/integration/support/contexte.ts`

**Role.** Open the Nest application and provide the per-test cleanup.

**Key lines.**

1. `demarrerIntegration()` reuses `demarrerBaseDeTest()`.
2. `Test.createTestingModule({ imports: [AppModule] })` loads the real root
   module, so the real services and the real adapters.
3. `configurerApplication(app)` wires the same pipes, interceptors and filter
   as `main.ts`.
4. `fermer()` closes Nest first, then the database, so as not to leave an open
   connection.
5. `nettoyerBase()` runs a `TRUNCATE` on the five business tables.
6. `RESTART IDENTITY` resets the identifiers to 1; `CASCADE` handles the foreign
   keys.

**Keep in mind.** An integration test must use the same configuration as the
application. A copy of the configuration in the test always ends up diverging.

**Pitfall.** `TRUNCATE` without `CASCADE` fails as soon as a table references
another table that is not listed. We list all the business tables and keep
`CASCADE` as a safety net.

### `test/integration/support/fabriques.ts`

**Role.** Create users, equipment and loans with real values.

**Key lines.**

1. `creerUtilisateur` normalizes the email the way registration does.
2. The password is hashed by `hacherMotDePasse`, so the accounts created by a
   factory can really log in.
3. `creerMateriel` converts the identifier to a string for the `bigint`.
4. `creerEmprunt` gives readable default dates and lets the test decide the
   status.
5. No factory assumes that another row exists, except when the test explicitly
   passes `proprietaireId`.

**Keep in mind.** A factory is for preparing the setting; the HTTP route is for
proving the journey. If registration goes through a factory, registration is no
longer tested.

**Pitfall.** A factory that uses a fake hash makes the login tests impossible.
Use the real hasher, even if it is a little slower.

### `test/integration/support/http.ts`

**Role.** Extract the session cookie from a Supertest response.

**Key lines.**

1. `set-cookie` can be a string or an array: we take the first
   element.
2. We keep only the `session=...` pair, which a browser would send back.
3. A response without a cookie raises a clear error instead of returning
   `undefined`.

**Keep in mind.** A test HTTP client must send the cookie back like a real
client, not like a complete header string.

**Pitfall.** Sending back the whole `Set-Cookie` header with its attributes does
not look like what a browser sends in `Cookie`.

### `test/integration/inscription.integration-spec.ts`

**Role.** Prove registration against PostgreSQL.

**Key lines.**

1. `beforeAll` starts the context, `beforeEach` empties the database.
2. The first test sends spaces and uppercase letters: the response and the
   database show the normalization.
3. The row in the database contains a verifiable `$argon2id$` hash, never the
   password.
4. An email already taken, written with a different case, returns `409`.
5. The invalid body returns `400` with `application/problem+json` and the
   `erreurs` list.
6. A direct `INSERT` with a different case proves the functional index
   `utilisateur_email_normalise_cle`.
7. The public read lets neither `motDePasseHash` nor `$argon2id$` out.

**Keep in mind.** An integration test verifies both the HTTP response and the
real state of the database. One without the other does not prove the journey.

**Pitfall.** Comparing only `reponse.status` lets a response that does not
respect the contract through. We also verify the body and the SQL row.

### `test/integration/connexion.integration-spec.ts`

**Role.** Prove the complete journey and the storage of the session.

**Key lines.**

1. The journey creates the account over HTTP, then logs in over HTTP.
2. The cookie contains `HttpOnly`, `SameSite=Lax` and `Path=/`.
3. The token never appears in the body.
4. The database contains a single session row, and `jeton_hash` equals exactly
   the SHA-256 of the token.
5. The expiration is greater than seven hours and less than eight hours and one
   minute: we verify the B05 decision without depending on the millisecond.
6. The logout deletes the row; the old cookie is rejected.
7. An unknown email and a wrong password return the same body.
8. Failures are stored by fingerprint, never with the plaintext email.
9. An expired session is deleted along the way.
10. A successful login clears the previous failures.

**Keep in mind.** We verify the state after each step: session created, session
deleted, failures counted, failures cleared.

**Pitfall.** Looking for the plaintext token in the database always fails: only
the SHA-256 fingerprint is stored.

### `test/integration/limite-essais.integration-spec.ts`

**Role.** Prove the limiting window with the real `tentative_connexion` table.

**Key lines.**

1. Five wrong passwords return five `401`.
2. The sixth attempt returns `429`, `Trop de tentatives` and
   `retry_after_secondes: 900`.
3. Even the correct password waits for the end of the window.
4. The sixth attempt is rejected **before** being recorded: five rows remain.
5. An old failure, inserted with `now() - interval '20 minutes'`, does not
   count.
6. The counting key is the SHA-256 fingerprint of the normalized email.

**Keep in mind.** A threshold is tested at the exact boundary: five failures
pass, the sixth blocks.

**Pitfall.** Counting all failures since forever would block an account for an
old mistake. The window is part of the rule.

### `test/integration/erreurs-rfc9457.integration-spec.ts`

**Role.** Prove that all errors come out with the same shape.

**Key lines.**

1. `attendreProbleme()` verifies the status, the content type and the five
   fields of RFC 9457.
2. An invalid pagination returns `400` and an `erreurs` array.
3. A protected route without a cookie returns `401` with a neutral message.
4. Missing equipment returns `404` with `instance`.
5. An unknown route also returns `404`, without leaking a stack trace.
6. An email already used returns `409` with a dedicated `type`.

**Keep in mind.** The error filter is a public contract: we verify it over
HTTP, not only as a unit test.

**Pitfall.** Comparing the whole response breaks at the first added field. We
verify the fields that carry the contract.

### `test/integration/catalogue-et-schema.integration-spec.ts`

**Role.** Prove the migrations, the SQL queries and the constraints.

**Key lines.**

1. `showMigrations()` returns `false`: all the migrations are applied.
2. The `migrations` table contains four rows; the `btree_gist` extension
   exists.
3. Three visible equipment items and one hidden give a pagination `total: 3`.
4. `page=2&taille=2` returns one element and `nombre_pages: 2`.
5. Hidden equipment returns `404`.
6. Two active overlapping loans are rejected by `pas_de_chevauchement`.
7. A cancelled loan does not block a new active loan.
8. Deleting a user deletes its sessions through `ON DELETE CASCADE`.

**Keep in mind.** Some rules live only in PostgreSQL. An integration test is the
only place where we can prove them.

**Pitfall.** Testing the constraint with two loans that do not overlap proves
nothing. You must choose dates that really overlap.

### `vitest.config.integration.ts`

**Role.** Configure the integration suite.

**Key lines.**

1. `include` keeps only `test/integration/**/*.integration-spec.ts`.
2. `fileParallelism: false` prevents two files from fighting over port
   `55432`.
3. `testTimeout` and `hookTimeout` are set to 120,000 ms, because PostgreSQL
   takes several seconds to start.

**Keep in mind.** An integration suite needs more time than a unit suite, but it
must not hide a real failure by waiting indefinitely.

**Pitfall.** Letting two files run in parallel on the same `.pgdata-test` folder
produces port or already-deleted-folder errors.

### `docs/08-integration-tests.md`

**Role.** Go deeper into the concepts: scopes, migrations, isolation,
factories, `TRUNCATE`, errors.

**Key lines.**

1. The table of the three types of tests clearly separates unit,
   integration and e2e.
2. Section 4 compares the per-test transaction and the `TRUNCATE`.
3. Section 5 gives the rules of the factories.
4. Section 8 lists the errors actually encountered.
5. The sources are all official or free.

**Keep in mind.** The choice of `TRUNCATE` comes from a technical constraint:
the connection pool of the application is not that of the test, so a transaction
opened by the test would not see the queries of the application.

**Pitfall.** Believing that a test `ROLLBACK` always isolates: it depends on who
owns the connection.

## 5. Common errors

| Symptom | Probable cause | Fix |
|---|---|---|
| `EADDRINUSE` on `55432` | another e2e suite is still running | stop the other run, then relaunch |
| `relation "utilisateur" does not exist` | migrations not applied | call `runMigrations()` in the support |
| A test passes alone but fails in a suite | data not cleaned | check `beforeEach` and the list of tables |
| The identifiers change from one test to another | `RESTART IDENTITY` missing | add it to the `TRUNCATE` |
| `TRUNCATE` fails on a foreign key | forgotten table or missing `CASCADE` | list all the business tables, keep `CASCADE` |
| The cookie is not found | `set-cookie` is an array | read the first element, then keep `session=...` |
| The plaintext token is not in the database | this is intentional | verify the SHA-256 fingerprint, not the token |
| A `429` arrives too early | the database was not emptied | check `beforeEach` and the `tentative_connexion` table |
| A `409` arrives instead of a `400` | the body is valid but the email exists | check that the test really emptied the database |
| `showMigrations()` returns `true` | a migration is missing | read the output of `runMigrations()` |
| The test stays blocked | PostgreSQL did not start | look at the logs, delete `.pgdata-test`, relaunch |
| The test fails on a date | dependency on the current time | compare a window, not an exact value |

### Empty the database in the right place

```ts
beforeEach(async () => {
  await nettoyerBase(contexte.base);
});
```

If you put the cleanup in `beforeAll`, the data of the first test remains for
the second. If you put it in `afterEach`, the first test of the suite can inherit
a state left by a previous run. `beforeEach` is the simplest and most robust
choice.

### An incomplete `TRUNCATE`

```sql
TRUNCATE TABLE utilisateur RESTART IDENTITY;
```

This command fails if `materiel` or `emprunt` references `utilisateur`.
`CASCADE` includes the dependent tables, but we prefer to list all the business
tables to make the cleanup explicit:

```sql
TRUNCATE TABLE
  emprunt,
  materiel,
  session_utilisateur,
  tentative_connexion,
  utilisateur
RESTART IDENTITY CASCADE;
```

### A test that depends on order

```ts
it('crée un compte', async () => {
  await request(app.getHttpServer()).post('/utilisateurs').send({ ... });
});

it('refuse le même email', async () => {
  // Assumes the previous test created the account: fragile.
});
```

With `beforeEach`, the second test does not see the first test's account. It
must create it itself. This is longer to write, but the test can be run alone
and in any order.

### A cookie compared in the wrong place

```ts
// Fragile: the full header contains the attributes.
expect(reponse.headers['set-cookie']).toBe('session=...');

// Robust: we keep the pair sent by a browser.
const cookie = valeurCookie(reponse);
expect(cookie.startsWith('session=')).toBe(true);
```

## 6. Worked exercise

### Statement

Add an integration test that proves that **two sessions of the same account are
independent**:

1. create an account through the factory;
2. open two sessions with `POST /sessions`;
3. log the first one out with `DELETE /sessions`;
4. check that the second one still works on `GET /sessions/moi`;
5. check that exactly one row remains in `session_utilisateur`.

```text
test/integration/connexion.integration-spec.ts
```

### Constraints

- [ ] no change to the production code;
- [ ] two really distinct logins, hence two different cookies;
- [ ] the first logout does not touch the second;
- [ ] the database contains a single session at the end;
- [ ] `npm run test:integration` passes.

### Hint

Two calls to `POST /sessions` create two rows and two different tokens.
`DELETE /sessions` deletes only the fingerprint of the token sent in the cookie.

### Solution

```ts
// test/integration/connexion.integration-spec.ts
it('garde la seconde session quand la première se déconnecte', async () => {
  // Arrange
  await creerUtilisateur(contexte.base.dataSource, {
    email: 'deux-sessions@exemple.test',
  });

  const premiere = await request(contexte.app.getHttpServer())
    .post('/sessions')
    .send({
      email: 'deux-sessions@exemple.test',
      mot_de_passe: MOT_DE_PASSE_FABRIQUE,
    });
  const seconde = await request(contexte.app.getHttpServer())
    .post('/sessions')
    .send({
      email: 'deux-sessions@exemple.test',
      mot_de_passe: MOT_DE_PASSE_FABRIQUE,
    });

  expect(premiere.status).toBe(201);
  expect(seconde.status).toBe(201);

  const cookiePremiere = valeurCookie(premiere);
  const cookieSeconde = valeurCookie(seconde);
  expect(cookiePremiere).not.toBe(cookieSeconde);

  // Act
  const deconnexion = await request(contexte.app.getHttpServer())
    .delete('/sessions')
    .set('Cookie', cookiePremiere);

  // Assert
  expect(deconnexion.status).toBe(204);

  const encoreLa = await request(contexte.app.getHttpServer())
    .get('/sessions/moi')
    .set('Cookie', cookieSeconde);
  expect(encoreLa.status).toBe(200);

  const sessions = contexte.base.dataSource.getRepository(SessionUtilisateur);
  await expect(sessions.count()).resolves.toBe(1);
});
```

### Verification

```bash
npm run test:integration
```

Expected result: the 23 existing tests pass, plus the new test, for 24 tests.
The second session remains valid and the database contains only one row.

### What the exercise teaches

A session is not attached to the account: it is an independent row with its own
token. Closing one session does not close the others. This rule is impossible to
prove with a fake repository that stores only a single token in memory per user.

## 7. Going further

- **NestJS — Testing** — <https://docs.nestjs.com/fundamentals/testing> — the
  test module, `createNestApplication()`, Supertest and the difference with the
  unit tests.
- **TypeORM — Migrations, Setup** — <https://typeorm.io/docs/migrations/setup/>
  — `synchronize: false`, the migrations folder and `migrationsRun`.
- **PostgreSQL 18 — TRUNCATE** —
  <https://www.postgresql.org/docs/18/sql-truncate.html> — `RESTART IDENTITY`,
  `CASCADE` and the lock taken by the cleanup.

## 8. Exit checklist

- [ ] The folder runs on its own with `npm ci && npm run start:dev`.
- [ ] `npm run test:unit` passes without a database.
- [ ] `npm run test:cov` passes and respects the `95 / 90 / 95 / 95` thresholds.
- [ ] `npm run test:integration` passes with a real PostgreSQL.
- [ ] `npm test` passes (unit, integration and e2e).
- [ ] `npm run lint` passes.
- [ ] `npm run build` passes.
- [ ] `npm run typecheck` passes.
- [ ] Each test file starts from an empty database.
- [ ] The migrations are applied by `runMigrations()`.
- [ ] The registration, login, limiting and logout journeys are
      covered.
- [ ] The `400`, `401`, `404`, `409` and `429` errors are verified in RFC 9457
      format.
- [ ] Each step has its commit in English if you replay the chapter.
- [ ] Each important file is explained.
- [ ] The common errors have a symptom, a cause and a fix.
- [ ] The exercise has a statement, a hint, a solution and a verification.
- [ ] The versions are exact and the `package-lock.json` is committed.
- [ ] No secret, no real `.env` file.
- [ ] No city or country name in the examples.
- [ ] The sources are cited and free.
- [ ] The validated B05 decisions are kept unchanged.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [B06 — In-depth unit tests](../B06-tests-unitaires/GUIDE.md) · **Next step:** [B08 — Configuration by environment](../B08-configuration/GUIDE.md)
<!-- parcours-nav-footer:end -->
