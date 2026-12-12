# Implementation — URL shortener

## 1. Status

Step 7 is finished. The NestJS API is in [`../api/`](../api/README.md). It implements the five routes of the [`../openapi.yaml`](../openapi.yaml) contract and connects to PostgreSQL in production with `DATABASE_URL`.

The tests use PGlite, a PostgreSQL embedded in WebAssembly, without Docker and without a server to start. The same SQL migration serves in production and in the tests.

## 2. Tree

```text
api/
  src/
    main.ts                     entry point
    app.module.ts               root module
    app.setup.ts                validation, errors, Swagger, body limit
    config.ts                   environment variables
    common/
      application-error.ts      application error with status and code
      problem.ts                RFC 9457 types
      problem.filter.ts         global application/problem+json filter
      problem-response.dto.ts   Swagger schemas for errors
      validation.ts             global ValidationPipe
    database/
      database.module.ts        PostgreSQL pool or test client
      pg-sql.client.ts          pg driver in production
      sql-client.ts             minimal SQL interface
    liens/
      liens.module.ts
      liens.controller.ts       /liens routes
      redirect.controller.ts    /{code} route
      liens.service.ts          use cases
      domain/
        code-court.ts           format, reserved codes, Base36 generation
        expiration.ts           future date
        url-originale.ts        http/https, size, credentials
        lien.ts                 computed status
        lien.repository.ts      repository interface
      dto/                      Swagger inputs and outputs
      infrastructure/
        postgres-lien.repository.ts   SQL queries
  migrations/0001-init.sql      same migration as ../migrations
  test/
    support/                    PGlite and test application
    liens.e2e-spec.ts           routes, errors, pagination, clicks
    contrat.e2e-spec.ts         Swagger and contract compliance
```

## 3. Modules and layers

| Element | Responsibility | Depends on |
|---|---|---|
| `LiensController` | HTTP, status codes, `Location` header | `LiensService` |
| `RedirectController` | `/{code}` route, `302`, `Cache-Control` | `LiensService` |
| `LiensService` | Use cases, orchestration, business errors | `LienRepository` and the domain |
| Domain | Code, URL, expiration, status | no NestJS or SQL dependency |
| `PostgresLienRepository` | PostgreSQL SQL | `SqlClient` interface |
| `ProblemFilter` | Single RFC 9457 error format | `ApplicationError` and NestJS exceptions |

The controller contains no business rule. The domain knows neither NestJS nor PostgreSQL. The repository is behind the `LienRepository` interface.

## 4. Internal contract

- **Creation input**: mandatory `url_originale`, optional `code` and `expire_le`.
- **Output**: the `Lien` schema of the contract, with `url_courte`, `statut` and the click counters.
- **Errors**: `400`, `404`, `409`, `410`, `413` and `503` in `application/problem+json`.
- **Redirect**: `302` with `Location` and `Cache-Control: no-store`. The click is recorded best-effort: a counting failure does not block the redirect.

## 5. Configuration

| Variable | Role | Required | Default value |
|---|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | yes in production | — |
| `PORT` | HTTP port | no | `3000` |
| `PUBLIC_BASE_URL` | Base for the `Location` headers | no | `http://localhost:3000` |
| `PUBLIC_SHORT_BASE_URL` | Base for `url_courte` | no | `https://sho.rt` |
| `BODY_LIMIT` | Maximum JSON body size | no | `8kb` |

In production, apply the migration once before starting:

```bash
psql "$DATABASE_URL" -f migrations/0001-init.sql
```

## 6. Persistence

- The production driver is `pg` with a pool of 10 connections.
- The tests inject a PGlite client behind the same `SqlClient` interface.
- Creation relies on the `UNIQUE (code)` constraint. A conflicting alias returns `409`; a generated code in collision is redrawn, for up to five attempts.
- Deactivation is logical: `supprime_le = COALESCE(supprime_le, now())`. The link and its clicks remain in the database.
- The list uses `LIMIT`/`OFFSET`, a sort on `cree_le` and `id`, and statistics computed by `LATERAL`.

## 7. Errors and validation

- `ValidationPipe` rejects unknown fields (`whitelist` and `forbidNonWhitelisted`).
- Validation errors return an `errors` array with a JSON pointer, for example `#/url_originale`.
- `ProblemFilter` also transforms JSON parser errors and PostgreSQL connection failures.
- A database failure returns `503` with `Retry-After: 5`.
- Internal errors return neither a stack nor technical detail.

## 8. Swagger

`configurerApplication` builds the Swagger document from the decorators and the DTOs.

- UI: `http://localhost:3000/docs`
- JSON: `http://localhost:3000/docs-json`
- YAML: `http://localhost:3000/docs-yaml`

The `contrat.e2e-spec.ts` test checks that the generated paths and `operationId`s match [`../openapi.yaml`](../openapi.yaml).

## 9. Commands

```bash
cd projet-01/api
npm ci
npm run build
npm test
DATABASE_URL="postgres://user:pass@localhost:5432/raccourcisseur" npm run start:prod
```

`npm test` runs the unit tests then the e2e tests. No Docker, no external PostgreSQL is needed for the tests.
