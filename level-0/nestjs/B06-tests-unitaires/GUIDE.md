# B06 — In-depth unit tests

<!-- parcours-nav:start -->
> **You are here: step 31 of 47 in the path.** Block: Project B « Equipment lending », chapter B06.
> **Difficulty: medium** — database or Docker.
<!-- parcours-nav:end -->

> **Duration**: 5 to 7 h · **Prerequisites**: B05 completed ·
> **Deliverable**: readable unit tests for services, guards, pipes and
> interceptors, coverage measured with a threshold, and a full suite that
> stays green.

## 1. Objective

By the end of this chapter, you know how to:

- [ ] explain the difference between a unit test, an integration test and an e2e
      test;
- [ ] choose a suitable test double: dummy, stub, spy, mock or fake;
- [ ] write a readable test in three stages: Arrange / Act / Assert;
- [ ] test a service without a database;
- [ ] test a guard, a pipe, an interceptor and an error filter;
- [ ] cover edge cases and errors, not only the happy path;
- [ ] read a coverage report and set a threshold that fails when coverage
      drops;
- [ ] state what a unit test must **not** test;
- [ ] re-run `npm run test:cov` and `npm test` without Docker.

**Why this chapter exists.** B05 delivered 69 unit tests and 28 e2e tests. They
prove the authentication path, but several rules are still only tested from a
distance: the controller that sets the cookie, the real `ValidationPipe`, the
error branches of the filter, the empty cookie, the account deleted between
opening and validating a session. B06 does not change the API: it deepens the
tests so that these rules are proven **in isolation**, quickly and without a
database.

```mermaid
flowchart LR
    B05["B05<br/>authentication<br/>session, guard, cookie"] --> B06["B06<br/>unit tests<br/>doubles, edge cases<br/>coverage"]
    B06 --> B07["B07<br/>integration tests<br/>real database"]
```

**What we do not do yet.** We do not add a route, we do not change the behavior
of the API and we do not add any dependency. We do not test migrations or SQL
queries: that is B07. We do not replace the e2e tests of B05: they remain the
proof of the full path. We do not test Argon2id, SHA-256, Express or the Nest
container in place of their authors.

**Decisions validated on December 6, 2026, kept unchanged.** B06 touches none of
these decisions:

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
`vitest.config.ts`, `auth.controller.spec.ts`, `garde-session.spec.ts`,
`validation.spec.ts` and `filtre-exceptions-http.spec.ts` deserve a
line-by-line reading.

## 2. Tree

```text
B06-tests-unitaires/
  src/
    main.ts                             starts Nest, unchanged since B05
    app.module.ts                       root module, unchanged
    config/
      application.ts                    common pipes, interceptors, filter
      database.config.ts                reads DATABASE_URL, lists entities
      database.config.spec.ts           tests for reading configuration
      validation.ts                     common validation pipe
      validation.spec.ts                NEW: tests the real ValidationPipe
    common/
      serialisation/
        utilisateur-reponse.ts          @Exclude / @Expose, never a hash
        utilisateur-reponse.spec.ts     proves the hash does not leak
      interception/
        enveloppe-reponse.interceptor.ts wraps in { donnees, meta }
        enveloppe-reponse.interceptor.spec.ts  ENRICHED: original URL, primitives
        temps-reponse.interceptor.ts     X-Reponse-Temps header
        temps-reponse.interceptor.spec.ts ENRICHED: error from the downstream
      filtres/
        filtre-exceptions-http.ts        RFC 9457 format, including 429
        filtre-exceptions-http.spec.ts   ENRICHED: 429, 418, non-Error errors
    base-de-donnees/
      base-de-donnees.module.ts         TypeORM wiring, not unit-tested
      entites/                          TypeORM entities, checked by B07
    utilisateurs/
      utilisateurs.controller.ts        POST and GET /utilisateurs/:id
      utilisateurs.controller.spec.ts   NEW: public shape, hash removed
      utilisateurs.service.ts           creation, uniqueness, internal read
      utilisateurs.service.spec.ts      ENRICHED: non-SQL errors, missing profile
      dto/creer-utilisateur.dto.ts      expected body and validation
      dto/creer-utilisateur.dto.spec.ts ENRICHED: bounds, types, missing fields
      domain/                           contracts and types
      infrastructure/
        depot-utilisateur.typeorm.ts    SQL adapter, checked in B07
        hacheur-argon2.ts               Argon2id, verification, dummy hash
        hacheur-argon2.spec.ts          ENRICHED: dummy hash cache
    auth/
      auth.controller.ts                POST /sessions, GET /sessions/moi,
                                        DELETE /sessions
      auth.controller.spec.ts           NEW: cookie, body, current session
      auth.service.ts                   login, logout, validation
      auth.service.spec.ts              ENRICHED: threshold, missing account, empty token
      garde-session.ts                  NestJS guard for protected routes
      garde-session.spec.ts             ENRICHED: empty cookie, similar name, failure
      auth.module.ts                    assembles the module
      dto/connexion.dto.ts              expected body at login
      dto/connexion.dto.spec.ts         ENRICHED: types, bounds, absence
      domain/                           session and attempt contracts
      infrastructure/
        depot-session.typeorm.ts        SQL storage, checked in B07
        depot-tentative-connexion.typeorm.ts  SQL counting, checked in B07
        generateur-jeton.ts             256-bit token, SHA-256
        generateur-jeton.spec.ts        tokens and digests
        cookies.ts                      reading the cookie and its attributes
        cookies.spec.ts                 ENRICHED: malformed parts, clearing
    catalogue/
      catalogue.controller.ts           GET /materiels and /materiels/:id
      catalogue.controller.spec.ts      NEW: public mapping, pagination
      catalogue.service.ts              pagination and 404
      catalogue.service.spec.ts         pagination and 404
      dto/pagination.dto.ts             validated page and size
      dto/pagination.dto.spec.ts        defaults, conversion, bounds
      domain/                           contracts and types
      infrastructure/                   SQL adapter, checked in B07
    sante/
      sante.controller.ts               GET /sante
      sante.controller.spec.ts          NEW: trivial route
    seed/                               real script, excluded from coverage
  test/
    auth.e2e-spec.ts                    B05 e2e, unchanged
    base-de-donnees.e2e-spec.ts         B02 and B04 e2e, unchanged
    utilisateurs.e2e-spec.ts            B03 and B04 e2e, unchanged
    support/base-de-test.ts             starts the disposable database
  docs/
    06-authentication.md              B05 notes
    07-unit-tests.md               NEW: doubles, AAA, coverage
    adr/0002-server-sessions.md        B05 decision
  migrations/                           migrations from B02 to B05
  scripts/postgres-embedded.mjs         option without Docker
  docker-compose.yml                    option with Docker
  openapi.yaml                          API contract of project B
  vitest.config.ts                      unit tests and coverage
  vitest.config.e2e.ts                  e2e tests, run one at a time
  package.json                          exact versions and scripts
  package-lock.json                     dependency lock
  tsconfig.json                         TypeScript configuration
  README.md                             quick start
  GUIDE.md                              this course
  LICENSE                               MIT license
```

The files marked `NEW` or `ENRICHED` are the only changes compared with B05.
The production code is identical: B06 is a testing chapter.

## 3. The steps — 1 commit = 1 step

### Preparation

The baseline accepts Node `^22.22.3`, `^24.15.0` or `>=26.0.0`. Node **26.14.0**
is recommended.

```bash
node --version
npm --version
```

We start from the **final code of B05**. If you do not have it, copy the folder
`B05-authentification` under the name `B06-tests-unitaires`, without
`node_modules`, `dist`, `coverage`, `.pgdata` or `.env`.

The folder shipped is already complete. The steps below show how to replay it
cleanly, with one commit per step. If you follow the folder as it is, go
straight to reading the files and to the exercise.

### Steps table

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Start again from B05 | the whole folder | `npm ci && npm run test:unit` | `chore(b6): initialize chapter from b5` |
| 2 | Set up coverage and the threshold | `vitest.config.ts` | `npm run test:cov` | `test(b6): add coverage threshold` |
| 3 | Test services and controllers | `*.service`, `*.controller` specs | `npm run test:unit` | `test(b6): cover services and controllers` |
| 4 | Test guards, pipes, interceptors and the filter | `garde`, `validation`, `interception`, `filtres` specs | `npm run test:unit` | `test(b6): cover guards pipes and interceptors` |
| 5 | Cover edge cases and errors | `dto`, `cookies`, `auth.service` specs | `npm run test:cov` | `test(b6): cover edge cases and errors` |
| 6 | Write the documentation | `docs/07-*`, `README.md`, `GUIDE.md` | `npm run lint && npm test && npm run build` | `docs(b6): add unit testing chapter guide` |
| 7 | Link the chapter to the curriculum | `../README.md`, `../docs/VERSIONS.md` | review | `docs: list b6 chapter and versions` |

Rules for the table:

- one step = one understandable change;
- one verification command = one observable result;
- one commit = one step, with a message in English;
- if a step breaks the project, it is split into two.

### Detail of each step

#### Step 1 — Start again from B05

**Goal.** Obtain a project identical to the end of B05, with its 69 unit tests
and its 28 e2e tests.

**Command.**

```bash
npm ci
npm run test:unit
```

**What changes.** No new dependency. The `package.json` changes only its name
and description. The production code remains that of B05.

**Verification.** The 15 files and 69 unit tests of B05 pass.

**Commit.**

```bash
git add B06-tests-unitaires
git commit -m "chore(b6): initialize chapter from b5"
```

#### Step 2 — Set up coverage and the threshold

**Goal.** Measure the code that carries a rule, not only the files imported by
chance, and refuse a silent drop.

**What changes.** `vitest.config.ts` receives a `coverage` block:

- provider `v8`;
- `include: ['src/**/*.ts']`;
- justified exclusions: startup, wiring, entities, SQL adapters, seed, types;
- thresholds `95 / 90 / 95 / 95` (statements / branches / functions / lines).

**Verification.**

```bash
npm run test:cov
```

The report is displayed. At this stage, the controllers and the pipe are not yet
tested: the threshold may fail. That is normal; the following steps add the
missing tests.

**Commit.**

```bash
git add B06-tests-unitaires/vitest.config.ts
git commit -m "test(b6): add coverage threshold"
```

#### Step 3 — Test services and controllers

**Goal.** Prove the service rules and the controller mapping without a
database.

**What changes.**

- `src/auth/auth.controller.spec.ts`: cookie, login body, current session,
  wiring error;
- `src/utilisateurs/utilisateurs.controller.spec.ts`: public shape and hash
  removed;
- `src/catalogue/catalogue.controller.spec.ts`: public mapping and pagination;
- `src/sante/sante.controller.spec.ts`: health route;
- enrichment of `auth.service.spec.ts` and `utilisateurs.service.spec.ts`.

**Verification.**

```bash
npm run test:unit
```

**Commit.**

```bash
git add B06-tests-unitaires/src
git commit -m "test(b6): cover services and controllers"
```

#### Step 4 — Test guards, pipes, interceptors and the filter

**Goal.** Cover the Nest building blocks that run around the controller.

**What changes.**

- `src/auth/garde-session.spec.ts`: missing, empty, malformed cookie, similar
  name, service failure;
- `src/config/validation.spec.ts`: the real `ValidationPipe`, unknown field,
  invalid email, password policy;
- specs of both interceptors: original URL, primitive value, error from the
  downstream;
- `src/common/filtres/filtre-exceptions-http.spec.ts`: `429`, unknown status,
  validation array, non-`Error` errors.

**Verification.**

```bash
npm run test:unit
```

**Commit.**

```bash
git add B06-tests-unitaires/src
git commit -m "test(b6): cover guards pipes and interceptors"
```

#### Step 5 — Cover edge cases and errors

**Goal.** Add the edges that cause real bugs: the fifth failure, the normalized
email, the empty token, the deleted account, the unreadable digest, the DTO
bounds.

**What changes.** Enrichment of `auth.service.spec.ts`,
`connexion.dto.spec.ts`, `creer-utilisateur.dto.spec.ts`,
`cookies.spec.ts` and `hacheur-argon2.spec.ts`.

**Verification.**

```bash
npm run test:cov
```

The thresholds must pass. The actual result of the shipped folder is detailed
in section 4.

**Commit.**

```bash
git add B06-tests-unitaires/src
git commit -m "test(b6): cover edge cases and errors"
```

#### Step 6 — Write the documentation

**Goal.** Make the chapter usable by someone who has never written a unit
test.

**What changes.** Creation of `docs/07-unit-tests.md`; update of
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
git add B06-tests-unitaires
git commit -m "docs(b6): add unit testing chapter guide"
```

#### Step 7 — Link the chapter to the curriculum

**Goal.** Update the training index and the versions table.

**What changes.** The root `README.md` marks B06 as available;
`docs/VERSIONS.md` records the verification of B06.

**Commit.**

```bash
git add README.md docs/VERSIONS.md
git commit -m "docs: list b6 chapter and versions"
```

## 4. File-by-file explanation

### 4.1 The path of a unit test

```mermaid
flowchart LR
    A["Arrange<br/>data + doubles"] --> B["Act<br/>one call"] --> C["Assert<br/>observable result"]
    C --> D["Report<br/>coverage + threshold"]
```

A unit test does not start the application. It instantiates the class under
test, gives it doubles, calls a method, then checks a result or an interaction.

### `vitest.config.ts`

**Role.** Configure unit tests and coverage.

**The important lines.**

1. `include: ['src/**/*.spec.ts']` keeps the tests next to the code.
2. `coverage.provider: 'v8'` measures the code actually executed.
3. `coverage.include` forces measurement of all logical code, even if not imported.
4. `coverage.exclude` leaves out startup, wiring, entities, SQL adapters, the
   seed and types.
5. `thresholds` sets `95 / 90 / 95 / 95`.

**Remember.** An exclusion must be justified by another kind of test, not by
difficulty.

**Trap.** Setting `include: ['src/**/*.ts']` without excluding the startup files
makes coverage drop for code that has no unit rule.

### `src/auth/auth.controller.spec.ts`

**Role.** Prove that the controller sets the right cookie, returns the right
shape and never lets the hash leak.

**The important lines.**

1. `creerReponse()` builds a fake Express response with `cookie` and
   `clearCookie`.
2. `creerAuth()` builds a mock of `AuthService` with `vi.fn()`.
3. The login test checks `utilisateur_id` and `expire_le`, never the token in
   the body.
4. The current-session test deliberately adds a `motDePasseHash` to the object
   to prove that `UtilisateurReponse` removes it.
5. The logout test checks the call to the service and then the clearing of the
   cookie with the same path.
6. The test without `sessionActive` proves that the controller fails clearly if
   the guard is wired incorrectly.

**Remember.** A controller is tested through its observable effects: arguments
passed to the service, cookie set, body returned.

**Trap.** Checking only the HTTP code does not prove the cookie or the shape of
the body. Here, we check both without starting HTTP.

### `src/auth/auth.service.spec.ts`

**Role.** Prove the login, session and rate-limiting rules.

**The important lines.**

1. `DepotUtilisateurFake` is a **fake**: it stores users and implements the real
   contract.
2. `DepotSessionFake` and `DepotTentativeFake` keep state in memory.
3. `HacheurFactice` replaces Argon2id with a deterministic rule.
4. The fourth-failure test checks the **boundary**: 4 failures pass, the fifth
   blocks.
5. The normalized-email test proves that the counting key uses
   `camille@exemple.test`, not the case typed in.
6. The empty-token test covers the immediate return of `validerSession`.
7. The deleted-account test proves that the session is deleted along the way.
8. The unknown-logout test proves that the operation is idempotent.

**Remember.** An edge case is tested at the exact boundary, not only far from
the threshold.

**Trap.** Testing with a fake hasher that accepts everything does not prove
that a wrong password is rejected. The fake must keep a realistic rule.

### `src/auth/garde-session.spec.ts`

**Role.** Prove that a protected route is rejected before the controller when
the cookie is missing or the session is invalid.

**The important lines.**

1. `contexte()` builds a minimal `ExecutionContext`.
2. `authAvec()` is a **stub**: a single method, a prepared response.
3. The missing cookie must **not** call `validerSession`.
4. The empty cookie and the malformed cookie must not call it either.
5. A cookie whose name resembles `session_id` must not be confused.
6. A service failure propagates as is: the guard does not swallow it.
7. When everything is valid, the session is set on the request and the guard
   returns `true`.

**Remember.** A guard must reject early: less work and less attack surface.

**Trap.** A guard that only reads the presence of the cookie lets an invented
token through. The test checks that the real validation is called.

### `src/config/validation.spec.ts`

**Role.** Test the real `ValidationPipe` of the application, not a copy of its
configuration.

**The important lines.**

1. `ArgumentMetadata` describes a body with `metatype: ConnexionDto`.
2. A valid body comes out as a DTO instance, with the normalized email.
3. `forbidNonWhitelisted` turns an unknown field into a `400`.
4. An invalid email is rejected before the service.
5. The creation DTO requires 12 characters; the login DTO does not.
6. A body without a class metatype goes through the pipe without validation.

**Remember.** Testing the real pipe prevents a test from accepting input that
the application rejects.

**Trap.** Testing only `class-validator` does not prove the `whitelist`,
`forbidNonWhitelisted` and `transform` configuration.

### `src/common/interception/enveloppe-reponse.interceptor.spec.ts`

**Role.** Prove that every successful response is wrapped in `donnees` with the
metadata.

**The important lines.**

1. `suite()` builds a `CallHandler` with `of(valeur)`.
2. The content is placed in `donnees` without being modified.
3. `meta.chemin` prefers `originalUrl` when a prefix is mounted.
4. `meta.horodatage` follows the ISO 8601 format.
5. A primitive value is wrapped like the others.

**Remember.** An interceptor is tested with a minimal RxJS stream, without
HTTP.

**Trap.** Forgetting `originalUrl` gives a path without the prefix in the
metadata.

### `src/common/interception/temps-reponse.interceptor.spec.ts`

**Role.** Prove the `X-Reponse-Temps` header and the passing through of the
body.

**The important lines.**

1. The fake response captures `setHeader`.
2. The body goes through the interceptor unchanged.
3. The duration format is `number ms`.
4. If the downstream fails, no header is set and the error propagates.

**Remember.** An interceptor must not turn an error into a success.

**Trap.** Setting the header in the `map` means it is only set on the happy
path. That is the expected behavior here, and the test documents it.

### `src/common/filtres/filtre-exceptions-http.spec.ts`

**Role.** Prove that all errors come out in RFC 9457 format.

**The important lines.**

1. `creerHote()` captures `status`, `type` and `json`.
2. A `429` keeps `retry_after_secondes`.
3. A text message becomes `detail`.
4. A partial problem is completed, not overwritten.
5. A validation array goes into `erreurs`.
6. An unknown status receives the generic title `Erreur HTTP`.
7. A missing `originalUrl` falls back to `url`, then to an empty string.
8. An error that is not an `Error` object is logged without crashing.
9. An unknown error becomes a neutral `500`, without technical leakage.

**Remember.** The filter is the single point where the error shape is decided:
it deserves branch tests.

**Trap.** Testing only a `404` leaves the `429`, validation and `500` branches
without proof.

### `src/auth/infrastructure/cookies.spec.ts`

**Role.** Prove the reading of a cookie and the security attributes.

**The important lines.**

1. A cookie is found in the middle of several.
2. A missing or empty header returns `null`.
3. A part without `=` is ignored.
4. An encoded value is decoded.
5. An `=` in the value is kept.
6. Spaces around the name are tolerated.
7. The cookie is `HttpOnly`, `SameSite=Lax`, `Path=/`.
8. `Secure` follows `NODE_ENV`.
9. Clearing keeps the same path and adds no expiration.

**Remember.** The clearing path must be identical to the setting path.

**Trap.** Changing `NODE_ENV` in a test without restoring it skews the
following tests. The file saves and restores the value.

### `src/utilisateurs/utilisateurs.controller.spec.ts`

**Role.** Prove that the public response never contains the hash.

**The important lines.**

1. `creerService()` builds a mock of `UtilisateursService`.
2. `instanceToPlain` applies serialization as `ClassSerializerInterceptor`
   would.
3. Creation returns only the public fields, with `cree_le`.
4. The read receives an internal detail with a hash, but the JSON does not
   contain it.
5. The `404` from the service propagates without being transformed.

**Remember.** Serialization is a security barrier: it is tested even when the
service returns the hash.

**Trap.** Checking the raw object instead of the serialized JSON can let a leak
through.

### `src/utilisateurs/utilisateurs.service.spec.ts`

**Role.** Prove creation, uniqueness and internal reading.

**The important lines.**

1. The email and name are normalized before saving.
2. The plaintext password never leaves the service.
3. An existing email is rejected **before** the hash is computed.
4. A `23505` violation becomes a `409`.
5. A textual or `null` error is not turned into a conflict.
6. An unknown profile becomes a `404`.
7. The internal detail does contain the hash: it is serialization that removes
   it.

**Remember.** Database errors are translated at the service boundary, not in
the controller.

**Trap.** Catching all errors and returning `409` masks a real failure.

### `src/auth/dto/connexion.dto.spec.ts` and `creer-utilisateur.dto.spec.ts`

**Role.** Prove the bounds and the transformations of the DTOs.

**The important lines.**

1. The email is normalized, the password is not.
2. An invalid or too-long email is rejected.
3. An empty password is rejected.
4. A one-character password is accepted at login.
5. At creation, a minimum of 12 characters is required.
6. An empty or too-long name is rejected.
7. A non-textual field is rejected.
8. Missing required fields produce one error per field.

**Remember.** The login DTO checks presence, not the creation policy.

**Trap.** Requiring 12 characters at login would prevent accounts created
before a policy change from logging in.

### `src/auth/infrastructure/hacheur-argon2.spec.ts`

**Role.** Prove that the real Argon2id produces verifiable hashes.

**The important lines.**

1. The hash starts with `$argon2id$`.
2. Two hashes of the same password differ: the salt is random.
3. `argon2.verify` accepts the right password and rejects the other.
4. An unreadable digest is `false`, not a `500` failure.
5. The dummy hash is computed once and then reused.

**Remember.** We test our use of the library, not the algorithm itself.

**Trap.** Logging the password or the hash cancels the benefit of hashing.

### `docs/07-unit-tests.md`

**Role.** Go deeper into the notions: doubles, AAA, coverage, boundaries, what
a unit test must not test.

**The important lines.**

1. The doubles table gives an example from B06 for each role.
2. The selection rule favors fake and stub, then spy and mock.
3. The coverage section explains the four measures and the threshold.
4. The "must not test" section separates unit, integration and e2e.
5. The common-errors section gives a symptom, a cause and a fix.

**Remember.** A unit test proves a rule, not the entire application.

**Trap.** Believing that 100% coverage means 0 bugs. Coverage says what was
executed, not what was checked.

## 5. Common errors

| Symptom | Likely cause | Fix |
|---|---|---|
| `vi is not defined` | `globals` disabled and `vi` not imported | import `vi` from `vitest`, or enable `globals` |
| `Cannot find module '@vitest/coverage-v8'` | dependency missing after a partial install | re-run `npm ci` |
| `Coverage threshold ... not met` | a branch or a line is not covered | read `coverage/index.html`, add the missing case |
| The test passes alone but fails in the suite | `process.env` or a shared mock not restored | save then restore in `afterEach`, or create the double in the test |
| `toHaveBeenCalledWith` fails | the expected object is not the same reference | use `expect.objectContaining` or the same variable |
| The test depends on the time | `Date.now()` makes the result variable | fix the data dates or inject a clock |
| `Cannot read properties of undefined` on `getResponse` | the captured error is not an `HttpException` | check `toBeInstanceOf` first |
| `[vitest] No test files found` | the `include` pattern does not match | check the `*.spec.ts` name and the folder |
| Port `55432` is already in use | another e2e suite is running | stop the other run |
| Coverage drops after an addition | the new code has no test | add a test or justify an exclusion |
| `ERR_MODULE_NOT_FOUND` on a `.js` import | the extension is missing in an ESM import | write `./fichier.js` in the import |

### Reading a coverage threshold failure

The message looks like:

```text
ERROR: Coverage for branches (88.5%) does not meet global threshold (90%)
```

The fix is not to lower the threshold at random. Open
`coverage/index.html`, locate the file and the red line, then write the test
for the missing case. If the line belongs to a file that is not part of unit
testing, justify its exclusion in `vitest.config.ts` and in the guide.

### A mock that leaks from one test to another

```ts
const silence = vi.spyOn(Logger.prototype, 'error');
// ... test ...
silence.mockRestore();
```

Without `mockRestore`, the spy stays active and can hide a log in the next
test. The same trap exists with `process.env.NODE_ENV`: save the value before,
restore it after.

### `import type` and test values

A DTO imported with `import type` disappears at compile time. In a test that
uses `ConnexionDto` as the pipe `metatype`, import the class as a value:

```ts
import { ConnexionDto } from '../auth/dto/connexion.dto.js';
```

It is the same rule as in B05, applied this time to the pipe test.

## 6. Worked exercise

### Statement

Add two unit tests, without modifying the production code:

1. `EnveloppeReponseInterceptor` must let an error from the downstream pass
   **without wrapping it** in `donnees`.
2. `UtilisateursService.creer` must create no account if the password hashing
   fails: the error propagates and the repository is not called to create.

```text
src/common/interception/enveloppe-reponse.interceptor.spec.ts
src/utilisateurs/utilisateurs.service.spec.ts
```

### Constraints

- [ ] no new dependency;
- [ ] use an RxJS stream in error for the interceptor;
- [ ] use a hasher double that rejects for the service;
- [ ] write the tests in Arrange / Act / Assert;
- [ ] `npm run test:unit` and `npm run test:cov` pass.

### Hint

For the interceptor, `throwError(() => new Error('boum'))` builds an
`Observable` in error. For the service, replace the `hacher` method of
`HacheurFactice` with a function that rejects, then check that
`depot.creations` stayed empty.

### Solution

**1. The interceptor test.**

```ts
// src/common/interception/enveloppe-reponse.interceptor.spec.ts
import { firstValueFrom, of, throwError } from 'rxjs';

it('laisse passer une erreur sans l’envelopper', async () => {
  // Arrange
  const interceptor = new EnveloppeReponseInterceptor();
  const suiteEnErreur: CallHandler = {
    handle: () => throwError(() => new Error('boum')),
  };

  // Act
  const resultat = await firstValueFrom(
    interceptor.intercept(contexte('/materiels', 'GET'), suiteEnErreur),
  ).catch((e: unknown) => e);

  // Assert
  expect(resultat).toBeInstanceOf(Error);
  expect((resultat as Error).message).toBe('boum');
  expect(resultat).not.toHaveProperty('donnees');
});
```

**2. The service test.**

```ts
// src/utilisateurs/utilisateurs.service.spec.ts
it('ne crée aucun compte si le hachage échoue', async () => {
  // Arrange
  const depot = new DepotUtilisateurFake();
  const hacheur = new HacheurFactice();
  const panne = new Error('hachage indisponible');
  hacheur.hacher = async () => {
    throw panne;
  };
  const service = new UtilisateursService(depot, hacheur);

  // Act
  const resultat = await service.creer(dtoValide()).catch((e: unknown) => e);

  // Assert
  expect(resultat).toBe(panne);
  expect(depot.creations).toHaveLength(0);
});
```

### Verification

```bash
npm run test:unit
npm run test:cov
```

Expected result: both new tests pass, the coverage threshold is still met and
the API behavior has not changed.

### What the exercise teaches

An interceptor must propagate errors, not turn them into success. A service
must stop before writing when a mandatory step fails. Both tests check a
**behavior** and use simple doubles, without a database and without HTTP.

## 7. Going further

- **Vitest — Coverage** — <https://vitest.dev/guide/coverage> — the `v8`
  provider, thresholds, inclusions and exclusions.
- **Vitest — Mocking** — <https://vitest.dev/guide/mocking> — `vi.fn`,
  `vi.spyOn`, `vi.mock` and restoring doubles.
- **NestJS — Testing** — <https://docs.nestjs.com/fundamentals/testing> — the
  testing module, doubles and the difference from e2e tests.

## 8. Exit checklist

- [ ] The folder runs on its own with `npm ci && npm run start:dev`.
- [ ] `npm run test:unit` passes without a database.
- [ ] `npm run test:cov` passes and meets the thresholds `95 / 90 / 95 / 95`.
- [ ] `npm test` passes (unit and e2e tests).
- [ ] `npm run lint` passes.
- [ ] `npm run build` passes.
- [ ] `npm run typecheck` passes.
- [ ] Each step has its commit in English if you replay the chapter.
- [ ] Each important file is explained.
- [ ] The common errors have a symptom, a cause and a fix.
- [ ] The exercise has a statement, a hint, a solution and a verification.
- [ ] The versions are exact and the `package-lock.json` is committed.
- [ ] No secret, no real `.env` file.
- [ ] No city or country name in the examples.
- [ ] The sources are cited and free.
- [ ] The validated decisions of B05 are kept unchanged.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [B05 — Authentication from scratch](../B05-authentification/GUIDE.md) · **Next step:** [B07 — Integration tests with a real database](../B07-tests-integration/GUIDE.md)
<!-- parcours-nav-footer:end -->
