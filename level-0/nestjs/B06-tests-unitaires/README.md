# Chapter B06 — In-depth unit tests

This folder is a complete, self-contained NestJS project. It starts from the
final code of chapter B05: authentication, server-side session, guard, logout and
rate limiting of attempts. B06 does not change the behavior of the API. It adds
in-depth unit tests, test doubles, edge cases and coverage measured with a
threshold.

The step-by-step guide, the file explanations, the common errors and the worked
exercise are in [`GUIDE.md`](GUIDE.md). The notions of doubles, of the
Arrange/Act/Assert rhythm and of coverage are detailed in
[`docs/07-unit-tests.md`](docs/07-unit-tests.md).

## Objective

By the end of this chapter:

- you can tell a unit test apart from an integration test and an e2e test;
- you choose a suitable double: dummy, stub, spy, mock or fake;
- you write readable tests in three stages: Arrange / Act / Assert;
- you cover services, guards, pipes, interceptors and the error filter;
- you test edge cases and errors, not only the happy path;
- you measure coverage with `npm run test:cov` and a threshold that fails when
  coverage drops;
- you know what a unit test must **not** test;
- the unit and e2e tests of B05 stay green.

## Prerequisites

- Node.js **22.22.3 or newer** (Node 26.14.0 is recommended).
- npm, provided with Node.js.
- Having followed chapter **B05**.
- No database is needed for `npm run test:unit`. `npm test` also runs the e2e
  tests, which start a disposable PostgreSQL with `embedded-postgres`.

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

B06 adds no dependency: `@vitest/coverage-v8` is already present from the
baseline, and the tests use `vitest` and `@nestjs/testing`.

### 2. Run the unit tests

```bash
npm run test:unit
```

They touch neither PostgreSQL nor the network. This is the fast loop while
writing a test.

### 3. Measure coverage

```bash
npm run test:cov
```

The text report is displayed in the terminal and an HTML report is written to
`coverage/`. Open `coverage/index.html` in a browser to see the uncovered lines.

### 4. Run the full suite

```bash
npm test
```

`npm test` first runs the unit tests, then the e2e tests. The e2e tests start a
real PostgreSQL on port `55432`, apply the migrations, then call the HTTP routes.

### 5. Run the API, as in B05

```bash
cp .env.example .env
```

Option A, if Docker is accessible:

```bash
docker compose up -d
```

Option B, otherwise:

```bash
npm run db:start
```

Then, in a second terminal:

```bash
npm run migration:run
npm run seed
npm run start:dev
```

The routes and the `curl` examples are those of B05. B06 adds none: it proves the
existing code through tests.

## Measured coverage

Configuration: `v8` provider, global threshold in
[`vitest.config.ts`](vitest.config.ts).

| Measure | Threshold | Actual result |
|---|---|---|
| Statements | 95 % | **100 %** (223 / 223) |
| Branches | 90 % | **93.8 %** (106 / 113) |
| Functions | 95 % | **100 %** (64 / 64) |
| Lines | 95 % | **100 %** (223 / 223) |

The scope deliberately excludes startup (`main.ts`), module wiring, TypeORM
entities, SQL adapters, the seed and the type files. These files are checked by
the e2e tests of B05 and by the integration tests of B07. The exclusion is
explained in the guide; it is not meant to hide untested code.

## Useful commands

| Command | What it does |
|---|---|
| `npm run test:unit` | unit tests only, without a database |
| `npm run test:cov` | unit tests with coverage and threshold |
| `npm run test:watch` | re-runs the unit tests on each change |
| `npm test` | unit tests then e2e |
| `npm run test:e2e` | e2e tests with a disposable PostgreSQL |
| `npm run lint` | analyzes the code and the tests |
| `npm run build` | compiles into `dist/` |
| `npm run typecheck` | checks the types |
| `npm run start:dev` | starts Nest with reloading |
| `npm run migration:show` | shows the state of the migrations |
| `npm run seed` | inserts the seed data |

## Structure

```text
B06-tests-unitaires/
  src/
    auth/
      auth.controller.spec.ts          new: cookie, body, current session
      auth.service.spec.ts             enriched: threshold, normalized email, missing account
      garde-session.spec.ts            enriched: empty cookie, similar name, failure
      dto/connexion.dto.spec.ts        enriched: types, bounds, missing password
      infrastructure/
        cookies.spec.ts                enriched: malformed parts, clearing
        generateur-jeton.spec.ts       tokens and SHA-256 digests
    utilisateurs/
      utilisateurs.controller.spec.ts  new: public shape, hash removed
      utilisateurs.service.spec.ts     enriched: non-SQL errors, missing profile
      dto/creer-utilisateur.dto.spec.ts enriched: bounds and types
      infrastructure/hacheur-argon2.spec.ts  verification, dummy hash
    catalogue/
      catalogue.controller.spec.ts     new: public mapping and pagination
      catalogue.service.spec.ts        pagination and 404
      dto/pagination.dto.spec.ts       defaults, conversion, bounds
    common/
      filtres/filtre-exceptions-http.spec.ts  enriched: 429, 418, non-Error errors
      interception/enveloppe-reponse.interceptor.spec.ts  enriched: original URL
      interception/temps-reponse.interceptor.spec.ts      enriched: error
      serialisation/utilisateur-reponse.spec.ts           hash never serialized
    config/
      validation.spec.ts               new: the real ValidationPipe
      database.config.spec.ts          reading DATABASE_URL
    sante/sante.controller.spec.ts     new: health route
    ...                                B05 code unchanged
  test/                                B05 e2e tests, unchanged
  docs/
    06-authentication.md             B05 notes
    07-unit-tests.md              B06 notions
    adr/0002-server-sessions.md       B05 decision
  migrations/                          migrations from B02 to B05
  openapi.yaml                         API contract of project B
  vitest.config.ts                     unit tests and coverage
  vitest.config.e2e.ts                 e2e tests, run one at a time
  package.json                         exact versions and scripts
  package-lock.json                    dependency lock
  README.md                            this file
  GUIDE.md                             the full course
```

## Verification

From a clean folder, with Node **24.22.1** on the writing machine:

```text
Unit tests : 20 files, 126 tests passed
E2E tests  : 3 files, 28 tests passed (real PostgreSQL)
Coverage   : 100 % statements, 93.8 % branches,
             100 % functions, 100 % lines
Lint       : OK
Build      : OK
Typecheck  : OK
```

Commands replayed:

```bash
npm ci
npm run lint
npm run test:unit
npm run test:cov
npm test
npm run build
npm run typecheck
```

## Decisions

- The unit tests do not use the database: in-memory doubles for the
  repositories and a dummy hasher for Argon2id.
- The dummy hasher remains a **fake** with a real contract, not a series of
  `vi.fn()` without logic.
- The controllers receive a mock of the service and a fake Express response:
  we check the cookie, the body and the calls, not the framework.
- The `ValidationPipe` is tested directly, with the same `creerPipeValidation`
  as the application.
- Coverage explicitly excludes startup, wiring, entities, SQL adapters, the
  seed and types. The scope is documented.
- No new dependency.

## What a unit test does not test here

- migrations and PostgreSQL constraints (B07);
- the full HTTP path and the real cookie (B05 e2e);
- Nest dependency injection and startup (`main.ts`);
- Argon2id and SHA-256 themselves (third-party libraries);
- private details that can change without modifying the public behavior;
- coverage as an end in itself.

## Known limitations

- the e2e tests use `embedded-postgres`, not Docker; this is the option already
  chosen since B02;
- coverage is global, not file by file; a very well covered file can make up for
  a less covered one, and the branch threshold limits this risk;
- the TypeORM adapters are not unit-tested: they will be tested in integration
  in B07;
- roles and permissions arrive in B10.

## Sources

- Vitest — Coverage: <https://vitest.dev/guide/coverage>
- Vitest — Mocking: <https://vitest.dev/guide/mocking>
- NestJS — Testing: <https://docs.nestjs.com/fundamentals/testing>
- Martin Fowler — Test Double (January 17, 2006):
  <https://martinfowler.com/bliki/TestDouble.html>

The explanations and the code are original. No paid course is used.

## License

MIT. See [`LICENSE`](LICENSE).
