# API — URL shortener

NestJS API of project 1. It creates short links, redirects and counts clicks.

## Getting started

```bash
npm ci
export DATABASE_URL="postgres://user:pass@localhost:5432/raccourcisseur"
psql "$DATABASE_URL" -f migrations/0001-init.sql
npm run start:dev
```

The API listens on `http://localhost:3000`.

- Swagger documentation: `http://localhost:3000/docs`
- JSON document: `http://localhost:3000/docs-json`
- YAML document: `http://localhost:3000/docs-yaml`

## Tests

```bash
npm test
```

`npm test` runs the unit tests then the e2e tests. The tests use PGlite, an embedded PostgreSQL: no Docker and no PostgreSQL server are needed.

```bash
npm run test:unit
npm run test:e2e
```

## Build and production

```bash
npm run build
DATABASE_URL="postgres://user:pass@localhost:5432/raccourcisseur" npm run start:prod
```

Apply the migration before the first start:

```bash
psql "$DATABASE_URL" -f migrations/0001-init.sql
```

## Environment variables

| Variable | Role | Required | Default |
|---|---|---|---|
| `DATABASE_URL` | PostgreSQL connection | yes in production | — |
| `PORT` | HTTP port | no | `3000` |
| `PUBLIC_BASE_URL` | Base for the `Location` headers | no | `http://localhost:3000` |
| `PUBLIC_SHORT_BASE_URL` | Base for `url_courte` | no | `https://sho.rt` |
| `BODY_LIMIT` | JSON body limit | no | `8kb` |

The application reads environment variables from the process. It does not automatically load a `.env` file.

## Routes

| Method | Route | Role |
|---|---|---|
| `GET` | `/liens` | List, paginate and filter |
| `POST` | `/liens` | Create a link |
| `GET` | `/liens/{id}` | Read the statistics |
| `DELETE` | `/liens/{id}` | Disable a link |
| `GET` | `/{code}` | Redirect with `302` |

Errors are in `application/problem+json` (RFC 9457). The full contract is in [`../openapi.yaml`](../openapi.yaml), the design in [`../docs/`](../docs/00-project.md).

## Warning

v1 has neither authentication nor quota. It must not be exposed on the Internet. See [ADR-0006](../docs/adr/0006-no-authentication-v1.md).
