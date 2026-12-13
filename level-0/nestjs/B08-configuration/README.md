# Chapter B08 — Configuration by environment

This folder is a complete, standalone NestJS project. It starts from the final
code of chapter B07: authentication, server-side session, guard, logout, attempt
limiting, unit tests, integration tests and e2e tests. B08 does not change the API
behavior. It moves configuration out of the code: environment variables, `.env`
files, startup validation, safe default values and secrets absent from Git.

The step-by-step guide, the file explanations, the common errors and the worked
exercise are in [`GUIDE.md`](GUIDE.md). The concepts of file priority, validation
schema and secret management are detailed in
[`docs/09-configuration.md`](docs/09-configuration.md).

## Objective

By the end of this chapter:

- we explain why configuration must not be hard-coded;
- we distinguish the `development`, `test` and `production` environments;
- we load the `.env` files with `@nestjs/config`;
- we validate the variables at startup and the application refuses to start if a
  required value is missing;
- we apply safe default values;
- we read the configuration by domain with `ConfigService`;
- we keep secrets out of the code and out of Git;
- we test the validation without starting a database;
- the unit, integration and e2e tests of B07 stay green.

## Prerequisites

- Node.js **22.22.3 or newer** (Node 26.14.0 is recommended).
- npm, provided with Node.js.
- Having followed chapters **B07** and, for context, **B05**.
- No database is needed for `npm run test:unit`. The
  `npm run test:integration` and `npm test` commands start a disposable
  PostgreSQL with `embedded-postgres`; Docker remains optional.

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

B08 adds a single dependency: `@nestjs/config@12.1.1`. The other packages are those
of B07.

### 2. Prepare the local configuration

```bash
cp .env.example .env
```

The `.env` file is ignored by Git. Only `.env.example` is versioned, and it
contains only development values.

### 3. Start PostgreSQL

Option A, if Docker is accessible:

```bash
docker compose up -d
```

Option B, otherwise:

```bash
npm run db:start
```

### 4. Apply the migrations and the seed

```bash
npm run migration:run
npm run seed
```

### 5. Start the API

```bash
npm run start:dev
```

In a second terminal:

```bash
curl -i http://localhost:3000/sante
```

```text
HTTP/1.1 200 OK
Content-Type: application/json

{"donnees":{"statut":"ok"},"meta":{...}}
```

### 6. Run the tests

```bash
npm run test:unit
npm run test:integration
npm run test:e2e
npm test
```

`npm test` runs the unit tests, the integration tests and the e2e tests in order.

## Environment variables

| Variable | Required | Default value | Role |
|---|---|---|---|
| `NODE_ENV` | no | `development` | Chooses the `.env` files and enables `Secure` on the cookie in production |
| `PORT` | no | `3000` | HTTP port of the API |
| `DATABASE_URL` | **yes** | none | Full PostgreSQL URL |
| `DATABASE_LOGGING` | no | `false` | Shows the TypeORM SQL queries |
| `POSTGRES_DB` | no | `prets` | Database created by `docker compose` |
| `POSTGRES_USER` | no | `prets` | User created by `docker compose` |
| `POSTGRES_PASSWORD` | no | `POSTGRES_PASSWORD` | Local `docker compose` password, never a production secret |

### File priority

For `NODE_ENV=development`, the order is:

1. `.env.development.local`
2. `.env.development`
3. `.env.local`
4. `.env`

The first file that defines a variable wins. A variable already present in
`process.env` also keeps its value: that is what lets CI and the host provide
secrets without writing a file.

## B07 and B08: the difference

| Topic | B07 | B08 |
|---|---|---|
| Reading the variables | scattered `process.env` | typed `ConfigService` |
| Validation | none at startup | `class-validator` schema, startup blocked on error |
| `.env` files | a single `.env` | one file per environment, with priority |
| Default values | in the code, case by case | centralized and tested |
| Secrets | `.env` ignored | same rule, documented and checked |
| Database | reads `DATABASE_URL` directly | receives the validated configuration |
| `Secure` cookie | reads `NODE_ENV` directly | reads the validated environment |
| Tests | routes and database | configuration validation without a database |

## Startup validation

If `DATABASE_URL` is missing, startup stops. Real message observed:

```text
Configuration invalide : DATABASE_URL est obligatoire. Copie .env.example vers .env, puis adapte la valeur. DATABASE_URL doit être une chaîne.
```

An unknown value is rejected the same way:

```text
NODE_ENV invalide : "dev". Valeurs acceptées : development, test, production.
```

## Verification

From a clean folder, with Node **24.22.1** on the writing machine:

```text
npm ci            : 339 packages, 2 low-severity vulnerabilities
npm run lint      : OK
npm run test:unit : 21 files, 152 tests passed
npm run test:cov  : 100 % statements, 93.66 % branches,
                    100 % functions, 100 % lines
npm run test:integration : 5 files, 23 tests passed
npm run test:e2e  : 3 files, 28 tests passed
npm test          : 21 files / 152 unit tests,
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
npm run test:e2e
npm test
npm run build
npm run typecheck
```

## Decisions

- `@nestjs/config@12.1.1` is the only added dependency; the validation uses
  `class-validator`, already present since B03.
- The accepted environments are `development`, `test` and `production`. A missing
  `NODE_ENV` is `development`.
- `DATABASE_URL` is required: no default value can contain credentials.
- `PORT` is `3000` and `DATABASE_LOGGING` is `false` by default.
- The real `.env` files are ignored; only `.env.example` is versioned.
- Validation happens before startup: an invalid configuration stops the
  application.
- The B05 decisions stay unchanged: Argon2id, 8-hour session,
  `HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15 minutes, RFC 9457,
  TypeORM 1.1.4, TypeScript 6.0.3 and `synchronize: false`.

## What B08 does not do

- No new route: the B05 OpenAPI contract remains valid.
- No external secret manager (Vault, Parameter Store, Secret Manager): this step
  will come with the B12 deployment.
- No secret rotation.
- No configuration of the security thresholds (8 hours, 5 attempts): they remain
  code constants so that a badly set variable cannot weaken authentication.
- No change to roles, relations or permissions, planned in B09 and B10.

## Sources

Consulted on 6 December 2026.

- NestJS — Configuration: <https://docs.nestjs.com/techniques/configuration>
- nestjs/config — Configuration module for Nest framework (node.js):
  <https://github.com/nestjs/config>
- The Twelve-Factor App — III. Config: <https://12factor.net/config>
- OWASP — Secrets Management Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html>
- Node.js — Process, `process.env`: <https://nodejs.org/api/process.html#processenv>
- dotenv — Loads environment variables from .env for nodejs projects:
  <https://github.com/motdotla/dotenv>

The explanations and the code are original. No paid course is used.

## License

MIT. See [`LICENSE`](LICENSE).
