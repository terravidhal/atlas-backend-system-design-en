# Chapter B07 — Integration tests with a real database

This folder is a complete, self-contained NestJS project. It starts from the
final code of chapter B06: authentication, server-side session, guard, logout,
attempt limiting, unit tests and coverage. B07 does not change the behavior of
the API. It adds an **integration test** suite that talks to a real PostgreSQL,
applies the migrations at startup, isolates the data of each test and verifies
the complete journeys as well as RFC 9457 errors.

The step-by-step guide, the file explanations, the common errors and the worked
exercise are in [`GUIDE.md`](GUIDE.md). The concepts of scope, isolation and
factories are detailed in
[`docs/08-integration-tests.md`](docs/08-integration-tests.md).

## Goal

At the end of this chapter:

- you can tell a unit test, an integration test and an e2e test apart;
- you start a real disposable PostgreSQL without Docker;
- you apply the migrations before the tests, never `synchronize: true`;
- you isolate the data of each test with `TRUNCATE ... RESTART IDENTITY`;
- you build data with real business rules;
- you test the registration, login, limiting and logout journeys;
- you verify the `400`, `401`, `404`, `409` and `429` errors in RFC 9457 format;
- you test the real PostgreSQL constraints: unique email, no overlapping loans,
  `ON DELETE CASCADE`;
- the B06 unit tests stay green.

## Prerequisites

- Node.js **22.22.3 or newer** (Node 26.14.0 is recommended).
- npm, bundled with Node.js.
- Having completed chapters **B05** and **B06**.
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

B07 adds no dependency: `embedded-postgres`, `supertest`, `vitest` and `argon2`
are already present from the previous chapters.

### 2. Run the unit tests

```bash
npm run test:unit
```

They touch neither PostgreSQL nor the network. This is the fast loop inherited
from B06.

### 3. Run the integration tests

```bash
npm run test:integration
```

Each file starts PostgreSQL on port `55432`, applies the four migrations, opens
the Nest application, then empties the tables before each test.

### 4. Run the full suite

```bash
npm test
```

`npm test` runs, in order:

1. the unit tests (`vitest run`);
2. the integration tests (`vitest.config.integration.ts`);
3. the e2e tests inherited from B05 (`vitest.config.e2e.ts`).

### 5. Start the API, as in B05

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

The routes and the `curl` examples are those of B05. B07 adds none of them: it
proves the existing code against a real database.

## B07 and B06: the difference

| Topic | B06 | B07 |
|---|---|---|
| Goal | Prove each rule in isolation | Prove the real code against PostgreSQL |
| Database | None | Disposable PostgreSQL 18.7 |
| Migrations | Not run | Run at the startup of each file |
| Data | No persisted data | Data factories |
| Isolation | Each test instantiates its own test doubles | `TRUNCATE ... RESTART IDENTITY` before each test |
| SQL adapters | Excluded from unit tests | Actually tested |
| Errors | Shape produced by the filter | `application/problem+json` observed over HTTP |
| Speed | A few seconds | About 25 to 30 s for integration |

B06 keeps its B05 e2e tests, but those share data for the duration of a file. B07
adds a separate suite where **each test starts from an empty database**. Both
sets remain useful: B06 protects the rules, B07 protects the real wiring.

## Measured coverage

Configuration: `v8` provider, global threshold in
[`vitest.config.ts`](vitest.config.ts), inherited from B06.

| Measure | Threshold | Actual result |
|---|---|---|
| Statements | 95% | **100%** (223 / 223) |
| Branches | 90% | **93.8%** (106 / 113) |
| Functions | 95% | **100%** (64 / 64) |
| Lines | 95% | **100%** (223 / 223) |

Coverage measures the unit tests. The excluded files — startup, wiring,
entities, SQL adapters, seed and types — are precisely those that B07 verifies
against a real database.

## Useful commands

| Command | What it does |
|---|---|
| `npm run test:unit` | unit tests only, without a database |
| `npm run test:cov` | unit tests with coverage and threshold |
| `npm run test:integration` | integration tests with a disposable PostgreSQL |
| `npm run test:e2e` | e2e tests inherited from B05 |
| `npm test` | unit, then integration, then e2e |
| `npm run lint` | lints the code, tests and scripts |
| `npm run build` | compiles into `dist/` |
| `npm run typecheck` | type-checks |
| `npm run start:dev` | starts Nest with reload |
| `npm run migration:show` | shows migration status |
| `npm run seed` | inserts the seed data |

## Structure

```text
B07-tests-integration/
  src/                                 B06 code, unchanged
  test/
    auth.e2e-spec.ts                   B05 e2e, unchanged
    base-de-donnees.e2e-spec.ts        B02 and B04 e2e, unchanged
    utilisateurs.e2e-spec.ts           B03 and B04 e2e, unchanged
    support/base-de-test.ts            starts the disposable database and migrates
    integration/
      support/contexte.ts              Nest application + per-test cleanup
      support/fabriques.ts             users, equipment, loans
      support/http.ts                  reads the session cookie
      inscription.integration-spec.ts  registration, hash, uniqueness, RFC 9457
      connexion.integration-spec.ts    login, session, logout
      limite-essais.integration-spec.ts  five failures, 429, 15-minute window
      erreurs-rfc9457.integration-spec.ts  400, 401, 404, 409
      catalogue-et-schema.integration-spec.ts  migrations, pagination, constraints
  docs/
    06-authentication.md             B05 notes
    07-unit-tests.md                 B06 notes
    08-integration-tests.md          B07 concepts
    adr/0002-server-sessions.md      B05 decision
  migrations/                          B02 to B05 migrations
  openapi.yaml                         project B API contract
  vitest.config.ts                     unit tests and coverage
  vitest.config.integration.ts         integration tests, one file at a time
  vitest.config.e2e.ts                 e2e tests, one file at a time
  package.json                         exact versions and scripts
  package-lock.json                    dependency lock
  README.md                            this file
  GUIDE.md                             the complete course
```

## Verification

From a clean folder, with Node **24.22.1** on the writing machine:

```text
npm ci            : 334 packages, 2 low-severity vulnerabilities
npm run lint      : OK
npm run test:unit : 20 files, 126 tests passed
npm run test:cov  : 100% statements, 93.8% branches,
                    100% functions, 100% lines
npm run test:integration : 5 files, 23 tests passed
npm test          : 20 files / 126 unit tests,
                    5 files / 23 integration tests,
                    3 files / 28 e2e tests
npm run build     : OK
npm run typecheck : OK
```

Commands replayed:

```bash
npm ci
npm run lint
npm run test:unit
npm run test:cov
npm run test:integration
npm test
npm run build
npm run typecheck
```

## Decisions

- The integration tests use a real disposable PostgreSQL 18.7 with
  `embedded-postgres`, not Docker; this is the option already chosen since B02.
- The migrations are applied by `runMigrations()` at the startup of each file.
  `synchronize: false` remains the rule.
- Each test starts from an empty database with
  `TRUNCATE ... RESTART IDENTITY CASCADE`.
- The factories create real rows with a real Argon2id hash.
- The tested journeys go through the HTTP routes, not the factories: a
  registration created directly in the database would not prove the
  registration.
- Errors are verified on the HTTP code, the `application/problem+json` content
  and the RFC 9457 fields.
- The B05 decisions remain unchanged: Argon2id, 8-hour session,
  `HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15 minutes, RFC 9457,
  TypeORM 1.1.4, TypeScript 6.0.3 and `synchronize: false`.

## What B07 does not test

- the isolated rules already covered by the B06 unit tests;
- Argon2id and SHA-256 themselves, which belong to their libraries;
- the behavior of a real browser with a `Secure` cookie over HTTPS;
- load and performance;
- the Docker deployment and production, planned for B12.

## Known limitations

- the integration tests start PostgreSQL for each file; this is slower than a
  shared database, but simpler and safer;
- the `TRUNCATE` strategy takes an exclusive lock; it suits a suite that runs
  file by file, not a production database;
- coverage remains global and measures only the unit tests;
- roles and permissions arrive in B10.

## Sources

- NestJS — Testing: <https://docs.nestjs.com/fundamentals/testing>
- TypeORM — Migrations, Setup: <https://typeorm.io/docs/migrations/setup/>
- PostgreSQL 18 — Constraints:
  <https://www.postgresql.org/docs/18/ddl-constraints.html>
- PostgreSQL 18 — TRUNCATE:
  <https://www.postgresql.org/docs/18/sql-truncate.html>
- RFC 9457 — Problem Details for HTTP APIs:
  <https://www.rfc-editor.org/rfc/rfc9457.html>
- Vitest — Coverage: <https://vitest.dev/guide/coverage>
- supertest — HTTP assertions made easy via superagent:
  <https://github.com/forwardemail/supertest>

The explanations and code are original. No paid course is used.

## License

MIT. See [`LICENSE`](LICENSE).
