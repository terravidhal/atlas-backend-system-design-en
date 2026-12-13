# Base versions

> Verified on **December 6, 2026**. The npm numbers come from `npm view`.
> The Node.js and PostgreSQL numbers come from the official pages cited at the
> bottom of the page. We do not put `latest` in a chapter: we write an exact
> version, and we commit the `package-lock.json`.

## 1. How we verify a version

```bash
npm view @nestjs/core version
npm view typeorm version
npm view vitest version
```

For a specific package:

```bash
npm view @nestjs/core@12.6.3 version
```

To see a package's tags, useful when the latest published version is not
stable:

```bash
npm view prisma dist-tags
```

This is the case for Prisma on December 4, 2026: the `latest` tag points to an
**8.0.0-rc** version, while the latest tracked stable version is **7.10.1**.
This is one more reason never to install `latest` in a chapter.

### Practical verification of the template

On December 4, 2026, `modele-depot` was copied into a temporary folder, installed
with npm 11.19.1 on Node 24.22.1, then these commands succeeded:

- `npm run lint`
- `npm test` (two e2e tests)
- `npm run build`

The three Node lines of the CI (22.23.5, 24.23.0, 26.14.0) will be confirmed by
the first GitHub Actions run. The recommended version remains Node 26.14.0.

On December 4, 2026, chapters **A01** to **A05** were copied into a clean folder
(without `node_modules` or `dist`), installed with `npm ci` on Node 24.22.1, then
verified with `npm run lint`, `npm test` (unit + e2e), `npm run build` and
`npm run typecheck`. They add no package to the base: they reuse the versions
from the table below.

The same day, chapter **B01** was verified the same way: `npm ci` (270 packages),
`npm run lint`, `npm test` (1 unit test, 2 e2e tests), `npm run build`,
`npm run typecheck`, then a real start with `GET /sante` answering
`{"statut":"ok"}`. The `openapi.yaml` contract was validated with
`@redocly/cli lint` (0 errors, 2 development warnings). B01 adds no package to
the base. The optional local tool `embedded-postgres` is pinned to
`18.7.0-beta.19` for PostgreSQL 18.7; it is not a chapter dependency.

Chapter **B02** was verified from a clean folder with `npm ci` (317 packages),
`npm run lint`, `npm test` (2 files and 8 unit tests, 1 file and 8 e2e tests
against a disposable PostgreSQL 18.7), `npm run build` and `npm run typecheck`.
The migrations were applied, reverted twice and applied again with the TypeORM
CLI; the seed was run twice without duplicates. B02 adds `typeorm@1.1.4`,
`@nestjs/typeorm@12.0.3`, `pg@8.23.1`, `@types/pg@8.23.1`, `tsx@4.23.15` and
`dotenv@18.0.10`; `embedded-postgres` remains an optional local tool pinned to
`18.7.0-beta.19`.

Chapter **B03** was verified on December 5, 2026 from a clean folder with
`npm ci` (334 packages), `npm run lint`, `npm test` (5 files and 20 unit tests,
2 files and 16 e2e tests against a disposable PostgreSQL 18.7), `npm run build`
and `npm run typecheck`. The e2e tests cover account creation, validation,
rejection of an already-used email, the case-insensitive unique index and the
presence of a real Argon2id hash. B03 adds `argon2@0.45.2`,
`class-validator@0.15.1` and `class-transformer@0.5.1`. The other versions remain
those of B02.

Chapter **B04** was verified on December 5, 2026 from a clean folder with
`npm ci` (334 packages), `npm run lint`, `npm test` (10 files and 38 unit tests,
2 files and 22 e2e tests against a disposable PostgreSQL 18.7), `npm run build`
and `npm run typecheck`. The e2e tests cover the response envelope, the
`X-Reponse-Temps` header, the RFC 9457 format, `page`/`taille` pagination and
the absence of the Argon2id hash in all responses. B04 adds no dependency: it
reuses `class-transformer` and `class-validator` from B03.

Chapter **B05** was verified on December 5, 2026 from a clean folder with
`npm ci` (334 packages), `npm run lint`, `npm test` (15 files and 69 unit tests,
3 files and 28 e2e tests against a disposable PostgreSQL 18.7), `npm run build`
and `npm run typecheck`. The e2e tests cover the full flow (sign-up, sign-in,
session, sign-out), the generic message for an unknown email or a wrong
password, the suspended account, the expired session deleted on the way and the
limit of five failures per fifteen-minute window. B05 adds no dependency: it uses
`node:crypto` provided by Node.js and `argon2@0.45.2` already present since B03.
The package versions were rechecked against the npm registry the same day: the
pinned numbers in the table below remain the most recent published versions,
except `embedded-postgres` (deliberately pinned to `18.7.0-beta.19` for
PostgreSQL 18.7) and TypeScript (pinned to `6.0.3`, see the section "Why
TypeScript 6 and not 7?").

Chapter **B06** was verified on December 6, 2026 from a clean folder with
`npm ci` (334 packages, 2 low-severity vulnerabilities), `npm run lint`,
`npm run test:unit` (20 files and 126 unit tests), `npm run test:cov` (100 %
statements, 93.8 % branches, 100 % functions, 100 % lines, with thresholds at
95/90/95/95), `npm test` (20 files and 126 unit tests, then 3 files and 28 e2e
tests against a disposable PostgreSQL 18.7), `npm run build` and
`npm run typecheck`. B06 adds no dependency: `@vitest/coverage-v8@5.1.2` is
already present since the base. The production code is identical to that of B05;
only the tests, the coverage configuration and the documentation change. The
decisions of B05 remain unchanged: Argon2id, 8-hour session,
`HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15 minutes, RFC 9457, TypeORM
1.1.4, TypeScript 6.0.3 and `synchronize: false`.

Chapter **B07** was verified on December 6, 2026 from a clean folder with
`npm ci` (334 packages, 2 low-severity vulnerabilities), `npm run lint`,
`npm run test:unit` (20 files and 126 unit tests), `npm run test:cov` (100 %
statements, 93.8 % branches, 100 % functions, 100 % lines),
`npm run test:integration` (5 files and 23 tests against a disposable
PostgreSQL 18.7), `npm test` (unit, then integration, then 3 files and 28 e2e
tests), `npm run build` and `npm run typecheck`. The integration tests apply the
four migrations at the start of each file and empty the tables with
`TRUNCATE ... RESTART IDENTITY CASCADE` before each test. B07 adds no dependency:
`embedded-postgres`, `supertest`, `vitest` and `argon2` are already present from
the previous chapters. The decisions of B05 remain unchanged: Argon2id, 8-hour
session, `HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15 minutes, RFC 9457,
TypeORM 1.1.4, TypeScript 6.0.3 and `synchronize: false`.

Chapter **B08** was verified on December 6, 2026 from a clean folder with
`npm ci` (339 packages, 2 low-severity vulnerabilities), `npm run lint`,
`npm run test:unit` (21 files and 152 unit tests), `npm run test:cov` (100 %
statements, 93.66 % branches, 100 % functions, 100 % lines, with thresholds at
95/90/95/95), `npm run test:integration` (5 files and 23 tests against a
disposable PostgreSQL 18.7), `npm run test:e2e` (3 files and 28 tests),
`npm test` (the three suites), `npm run build` and `npm run typecheck`. B08 adds a
single dependency: `@nestjs/config@12.1.1`. The validation uses
`class-validator@0.15.1`, already present since B03. The real `.env` files remain
ignored; only `.env.example` is versioned. The decisions of B05 remain unchanged:
Argon2id, 8-hour session, `HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15
minutes, RFC 9457, TypeORM 1.1.4, TypeScript 6.0.3 and `synchronize: false`.

Chapter **B09** was verified on December 6, 2026 from a clean folder with
`npm ci` (339 packages, 2 low-severity vulnerabilities), `npm run lint`,
`npm run test:unit` (21 files and 157 unit tests), `npm run test:cov` (100 %
statements, 93.05 % branches with 134/144, 100 % functions with 76/76, 100 %
lines with 261/261, thresholds at 95/90/95/95), `npm run test:integration`
(6 files and 27 tests against a disposable PostgreSQL 18.7), `npm run test:e2e`
(3 files and 30 tests), `npm test` (the three suites), `npm run build` and
`npm run typecheck`. B09 adds no dependency: it uses the relations of
`typeorm@1.1.4` and the `Logger` log already provided. The integration test
measures a naive N+1 at 10 queries for 3 items and 19 for 6, against 2 queries
with the fixed repository in both cases. The migration
`1764850400000-AjouterCategoriesEtLiaisons.ts` creates `categorie` and
`materiel_categorie`; the four previous migrations remain unchanged. The
decisions of B05 and B08 remain unchanged: Argon2id, 8-hour session,
`HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15 minutes, RFC 9457, TypeORM
1.1.4, TypeScript 6.0.3 and `synchronize: false`.

Chapter **B10** was verified on December 6, 2026 from a clean folder with
`npm ci` (339 packages, 2 low-severity vulnerabilities), `npm run lint`,
`npm run test:unit` (26 files and 196 unit tests), `npm run test:cov` (100 %
statements with 317/317, 93.65 % branches with 177/189, 100 % functions with
94/94, 100 % lines with 315/315, thresholds at 95/90/95/95),
`npm run test:integration` (7 files and 38 tests against a disposable
PostgreSQL 18.7), `npm run test:e2e` (3 files and 30 tests), `npm test` (the
three suites), `npm run build` and `npm run typecheck`. B10 adds no dependency.
The migration `1764850500000-AjouterRolesAdminEtUtilisateur.ts` converts the old
roles and replaces the constraint with `utilisateur` and `admin`; the five
previous migrations remain unchanged. The integration tests cover the `403`
refusals of an ordinary user, the authorization of the owner and of an
administrator, as well as the list of accounts reserved for admins. The decisions
of 06/12 remain unchanged: Argon2id, 8-hour session, `HttpOnly`/`SameSite=Lax`
cookie, 5 attempts per 15 minutes, RFC 9457, TypeORM 1.1.4, TypeScript 6.0.3 and
`synchronize: false`.

Chapter **B11** was verified on December 6, 2026 from a clean folder with
`npm ci` (339 packages, 2 low-severity vulnerabilities), `npm run lint`,
`npm run test:unit` (28 files and 209 unit tests), `npm run test:cov` (100 %
statements with 328/328, 91.87 % branches with 181/197, 100 % functions with
101/101, 100 % lines with 326/326, thresholds at 95/90/95/95),
`npm run test:integration` (8 files and 50 tests against a disposable
PostgreSQL 18.7), `npm run test:e2e` (3 files and 30 tests), `npm test` (the
three suites), `npm run build` and `npm run typecheck`. B11 adds no npm
dependency. The migration
`1764850600000-AjouterIndexRechercheEtStatistiques.ts` enables the `pg_trgm`
extension, replaces `materiel_visible_idx` with a composite index and adds two
trigram search indexes and a state-filter index. The integration test inserts
20,000 items, runs `VACUUM (ANALYZE)` and checks the `EXPLAIN` plans of the four
indexes. The decisions of 06/12 remain unchanged: Argon2id, 8-hour session,
`HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15 minutes, RFC 9457, TypeORM
1.1.4, TypeScript 6.0.3 and `synchronize: false`.

Chapter **B12** was verified on December 6, 2026 from a clean folder with
`npm ci` (339 packages, 2 low-severity vulnerabilities), `npm run lint`,
`npm run test:unit` (30 files and 217 unit tests), `npm run test:cov` (100 %
statements with 348/348, 91.17 % branches with 186/204, 100 % functions with
108/108, 100 % lines with 346/346, thresholds at 95/90/95/95),
`npm run test:integration` (8 files and 50 tests against a disposable
PostgreSQL 18.7), `npm run test:e2e` (3 files and 31 tests), `npm test` (the
three suites), `npm run build` (application and migrations compiled) and
`npm run typecheck`. B12 adds no npm dependency. The command
`npm run migration:run:prod` applied the seven compiled migrations on a
disposable PostgreSQL 18.7, and the compiled JavaScript answered `200` on
`GET /sante/pret` with `NODE_ENV=production` on the same disposable database.
**Docker was not run in this environment**: the image
`node:24.22.1-bookworm-slim` and the image `postgres:18.7` are described, but
`docker build` and `docker compose up` remain to be replayed on an equipped
machine. The decisions of 06/12 remain unchanged: Argon2id, 8-hour session,
`HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15 minutes, RFC 9457, TypeORM
1.1.4, TypeScript 6.0.3 and `synchronize: false`.

Bonus **C01** was verified on December 7, 2026 from its folder with `npm ci`
(83 packages, 0 vulnerability), `npm run lint` (no warning),
`npm run typecheck`, `npm test` (12 files and 56 tests), `npm run test:cov`
(97.58 % statements with 121/124, 92.64 % branches with 63/68, 100 % functions
with 54/54, 97.50 % lines with 117/120, thresholds at 85/80/85/85) and
`npm run build`. `npm run start` ran the compiled demo. C01 adds no npm
dependency: it reuses NestJS 12, TypeScript 6.0.3, `class-validator` 0.15.1,
`class-transformer` 0.5.1, `reflect-metadata` 0.2.2, Vitest 5.1.2 and oxlint. It
depends on neither PostgreSQL, nor Docker, nor an HTTP server. The decisions of
06/12 remain unchanged: Argon2id, 8-hour session, `HttpOnly`/`SameSite=Lax`
cookie, 5 attempts per 15 minutes, RFC 9457, TypeORM 1.1.4, TypeScript 6.0.3 and
`synchronize: false`.

Bonus **C02** was verified on December 7, 2026 from its folder with `npm ci`
(339 packages, 2 low-severity vulnerabilities), `npm run lint` (no warning),
`npm run build` (application and migrations compiled), `npm run typecheck`,
`npm test` (37 files and 250 unit tests, 3 files and 23 integration tests against
a disposable PostgreSQL 18.7, 3 files and 34 e2e tests) and `npm run test:cov`
(100 % statements with 401/401, 92.47 % branches with 209/226, 100 % functions
with 118/118, 100 % lines with 398/398, thresholds at 95/90/95/95). The command
`npm run migration:run:prod` applied the six compiled migrations on a disposable
PostgreSQL 18.7. C02 adds no npm dependency: it reuses NestJS 12, TypeORM 1.1.4,
TypeScript 6.0.3, `@nestjs/config`, `argon2`, `class-validator` and Vitest.
**Docker was not run in this environment**: the image
`node:24.22.1-bookworm-slim` and the image `postgres:18.7` are described, but
`docker build` and `docker compose up` remain to be replayed on an equipped
machine. The decisions of 06/12 remain unchanged: Argon2id, 8-hour session,
`HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15 minutes, RFC 9457, TypeORM
1.1.4, TypeScript 6.0.3 and `synchronize: false`.

## 2. Runtime and database

| Component | Retained version | Why |
|---|---|---|
| Node.js | **26.14.0** (LTS) | Active LTS, supported until April 2029. The Nest 12 CLI requires 22.22.3+, 24.15+ or 26+. |
| npm | provided with Node | No separate version in the base. |
| PostgreSQL | **18.7** | Latest minor of the 18 branch, supported until 2030. 19.0 was released on November 19, 2026; we will test it after the training before changing. |
| Test Docker image | `postgres:18.7` | Same version locally and in CI. |
| Production Docker image | `node:24.22.1-bookworm-slim` | Same Node version as the B12 verification, Debian slim image. |

### Compatibility window

The base works with the following lines:

- Node.js `^22.22.3`
- Node.js `^24.15.0`
- Node.js `>=26.0.0`

The `22.22.3` floor is imposed by `@nestjs/schematics` (and therefore by
`nest new`, `nest generate` and `nest upgrade`). TypeORM 1.1.4 also requires
Node `^20.19`, `^22.13` or `>=24.11`. The recommendation remains **26.14.0**.

Each chapter's `package.json` must contain:

```json
{
  "engines": {
    "node": "^22.22.3 || ^24.15.0 || >=26.0.0"
  }
}
```

## 3. npm packages

### NestJS

| Package | Exact version | Role |
|---|---|---|
| `@nestjs/common` | `12.6.3` | Decorators, pipes, filters, exceptions |
| `@nestjs/core` | `12.6.3` | Injection container, bootstrap |
| `@nestjs/platform-express` | `12.6.3` | Express HTTP adapter |
| `@nestjs/testing` | `12.6.3` | `Test.createTestingModule` |
| `@nestjs/cli` | `12.0.15` | `nest build`, `nest start`, `nest generate` |
| `@nestjs/schematics` | `12.0.17` | Generators used by the CLI |
| `@nestjs/swagger` | `12.1.3` | OpenAPI documentation, chapter B04 |
| `@nestjs/config` | `12.1.1` | Configuration per environment, chapter B08 |
| `@nestjs/typeorm` | `12.0.3` | Nest + TypeORM integration, project B |

### Database

| Package | Exact version | Role |
|---|---|---|
| `typeorm` | `1.1.4` | ORM retained by ADR-0001 |
| `pg` | `8.23.1` | PostgreSQL driver |
| `@types/pg` | `8.23.1` | Driver types |
| `tsx` | `4.23.15` | Run the TypeORM CLI in TypeScript |

### Hashing

| Package | Exact version | Role |
|---|---|---|
| `argon2` | `0.45.2` | Argon2id, OWASP parameters, chapter B03 |

### Validation and runtime

| Package | Exact version | Role |
|---|---|---|
| `class-validator` | `0.15.1` | DTO validation (B03) |
| `class-transformer` | `0.5.1` | Input transformation (B03) |
| `reflect-metadata` | `0.2.2` | Decorator metadata |
| `rxjs` | `7.8.2` | Streams used by Nest |
| `dotenv` | `18.0.10` | Explicit loading of a `.env` if needed |
| `source-map-support` | `0.5.21` | Readable stack traces in production |

### Tests and quality

| Package | Exact version | Role |
|---|---|---|
| `typescript` | `6.0.3` | Compiler |
| `vitest` | `5.1.2` | Unit and e2e tests |
| `@vitest/coverage-v8` | `5.1.2` | Coverage |
| `supertest` | `7.3.2` | HTTP requests in e2e tests |
| `@types/supertest` | `7.2.1` | supertest types |
| `@types/express` | `5.0.6` | Express platform types |
| `@types/node` | `26.6.11` | Node 26 types |
| `oxlint` | `1.96.0` | Fast lint |
| `oxlint-tsgolint` | `7.0.2009` | Type analysis for `oxlint --type-aware` |
| `prettier` | `3.10.2` | Formatting |

### Why TypeScript 6 and not 7?

TypeScript `7.0.2` is available on December 4, 2026. NestJS 12 is documented and
validated with TypeScript 6, and the base stays on `6.0.3`: a training must not
mix a new framework version and a new compiler in the same batch. The move to
TypeScript 7 will happen in a dedicated commit, after replaying all the chapters
and checking `nest build`.

## 4. Update rules

1. An update = a dedicated branch and commit.
2. Read the official changelog and the migration page before changing.
3. Modify this file **and** the relevant `package.json` files.
4. Regenerate `package-lock.json` with `npm install`.
5. Run `npm run lint`, `npm test`, `npm run build` on each chapter.
6. Update the ADR if the structuring decision changes.
7. Never accept a `*-rc`, `*-beta` or `*-dev` version in the base.

## 5. Verification commands used

```bash
npm view @nestjs/core version
npm view @nestjs/cli version
npm view @nestjs/schematics version
npm view @nestjs/swagger version
npm view @nestjs/config version
npm view @nestjs/typeorm version
npm view typeorm version
npm view pg version
npm view class-validator version
npm view class-transformer version
npm view argon2 version
npm view reflect-metadata version
npm view rxjs version
npm view typescript version
npm view vitest version
npm view supertest version
npm view oxlint version
npm view oxlint-tsgolint version
npm view prettier version
npm view tsx version
npm view dotenv version
npm view embedded-postgres@18.7.0-beta.19 version
npm view embedded-postgres dist-tags
npm view source-map-support version
npm view @types/node version
npm view @types/pg version
npm view @types/supertest version
npm view @types/express version
npm view @vitest/coverage-v8 version
```

## 6. References

- Node.js — releases and statuses: <https://nodejs.org/en/about/previous-releases>
- Node.js — schedule: <https://github.com/nodejs/release>
- NestJS 12 — release notes: <https://github.com/nestjs/nest/releases/tag/v12.0.0>
- NestJS — migration guide: <https://docs.nestjs.com/migration-guide>
- TypeORM 1.0 — notes: <https://typeorm.io/docs/releases/1.0/release-notes/>
- Prisma 7 — notes: <https://www.prisma.io/blog/announcing-prisma-orm-7-0-0>
- Prisma — upgrade to 7: <https://www.prisma.io/docs/orm/more/upgrade-guides/upgrading-versions/upgrading-to-prisma-7>
- PostgreSQL — supported versions: <https://www.postgresql.org/support/versioning/>
- PostgreSQL 18.7 — notes: <https://www.postgresql.org/docs/18/release-18-7.html>
