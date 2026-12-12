# Project 1 — URL shortener

> For you. The first project of the path: an API that creates a short link, redirects and counts clicks.
> No front-end. We design first, code next, and test only the APIs.

## In one sentence

`POST /liens` creates a link, `GET /{code}` redirects to the original URL and `GET /liens/{id}` returns the statistics. A single NestJS API, a single PostgreSQL database.

## Status

**Steps 1 to 8 done.** The folder contains the complete design and the NestJS API in [`api/`](api/README.md), with PostgreSQL in production via `DATABASE_URL`, PGlite for the tests, validation, RFC 9457 errors, Swagger and unit and e2e tests.

Steps 9 and 10 (observability, scaling) remain to be done.

## Deliverables

| Step | Deliverable | Content |
|---|---|---|
| 0 | [`docs/00-project.md`](docs/00-project.md) | Goal, scope, criteria, risks |
| 1 | [`docs/01-requirements.md`](docs/01-requirements.md) | Actors, functional and non-functional requirements, errors |
| 2 | [`docs/02-estimates.md`](docs/02-estimates.md) | Load, throughput, storage, CPU, connections, conclusion |
| 3 | [`openapi.yaml`](openapi.yaml) | OpenAPI 3.1 contract, RFC 9457 errors, examples |
| 4 | [`docs/04-data-model.md`](docs/04-data-model.md) + [`migrations/0001-init.sql`](migrations/0001-init.sql) | Entities, ER, constraints, indexes, queries, migration |
| 5 | [`docs/05-architecture.md`](docs/05-architecture.md) | C4 context, containers, components, three sequences |
| 6 | [`docs/adr/`](docs/adr/README.md) | Seven structural decisions |
| 7 | [`docs/07-implementation.md`](docs/07-implementation.md) + [`api/`](api/README.md) | NestJS API, modules, layers, configuration, Swagger |
| 8 | [`docs/08-tests.md`](docs/08-tests.md) + [`api/test/`](api/test) | Unit tests, e2e, OpenAPI contract, PGlite |

## Quick start

```bash
cd api
npm ci
npm run build
npm test
```

The tests require neither Docker nor PostgreSQL. To run the API in production, see [`api/README.md`](api/README.md).

## The routes

| Method | Route | Role | Success | Errors |
|---|---|---|---|---|
| `GET` | `/liens` | List links, paginated | `200` | `400`, `503` |
| `POST` | `/liens` | Create a link | `201` + `Location` | `400`, `409`, `413`, `503` |
| `GET` | `/liens/{id}` | Read the statistics | `200` | `404`, `503` |
| `DELETE` | `/liens/{id}` | Disable a link | `204` | `404`, `503` |
| `GET` | `/{code}` | Redirect to the original URL | `302` + `Location` | `404`, `410`, `503` |

All errors are in `application/problem+json`. The redirect returns `Cache-Control: no-store` so that every click goes through the API.

## Key figures

- 5,000 creations and 100,000 redirects per day.
- About **13 req/s at peak**.
- About **6 GB per year**, indexes included.
- `p95 < 100 ms` for the redirect, `p95 < 200 ms` for creation.
- One API, one database, **no cache, no queue, no broker, no microservice**.

## Structural decisions

| ADR | Decision |
|---|---|
| [0001](docs/adr/0001-nestjs-postgresql-monolith.md) | NestJS monolith and PostgreSQL, no premature building block |
| [0002](docs/adr/0002-short-codes-base36.md) | Base36 codes of 8 characters, aliases of 4 to 12 |
| [0003](docs/adr/0003-302-redirect.md) | `302` and `no-store`, never `301` |
| [0004](docs/adr/0004-openapi-3-1-and-rfc-9457.md) | OpenAPI 3.1 contract and RFC 9457 errors |
| [0005](docs/adr/0005-best-effort-click-counting.md) | Append-only, best-effort counting, with no denormalized counter |
| [0006](docs/adr/0006-no-authentication-v1.md) | No authentication or quota in v1, local API only |
| [0007](docs/adr/0007-raw-sql-and-pglite.md) | Raw SQL with `pg`, PGlite for the tests without Docker |

## How to read this folder

1. [`docs/00-project.md`](docs/00-project.md) for the framework.
2. [`docs/01-requirements.md`](docs/01-requirements.md) then [`docs/02-estimates.md`](docs/02-estimates.md) for the targets.
3. [`openapi.yaml`](openapi.yaml) for the contract.
4. [`docs/04-data-model.md`](docs/04-data-model.md) for persistence.
5. [`docs/05-architecture.md`](docs/05-architecture.md) for the flows.
6. [`docs/adr/README.md`](docs/adr/README.md) for the reasons behind the choices.

## Contract validation

`openapi.yaml` was validated with Redocly CLI on 29 November 2026. Result: **valid**, with three expected warnings:

- no `license` field in `info`;
- a `localhost` server in development;
- a redirect route with no `2XX` response, which is normal for a `302`.

## Verified resources

Links opened on **29 November 2026**. The numbers refer to [`../../../curriculum/SOURCES.md`](../../../curriculum/SOURCES.md).

| No. | Resource | Check |
|---|---|---|
| 1 | [NestJS — First steps](https://docs.nestjs.com/first-steps) | Living documentation, consulted on 29/11/2026 |
| 2 | [The NestJS Handbook](https://www.freecodecamp.org/news/the-nestjs-handbook-learn-to-use-nest-with-code-examples/) | 13 June 2025, German Cocca |
| 3 | [nestjs/nest](https://github.com/nestjs/nest) | 77,170 stars, last push on 28/11/2026 (GitHub API) |
| 7 | [donnemartin/system-design-primer](https://github.com/donnemartin/system-design-primer) | 379,735 stars, last push on 15/09/2026 (GitHub API) |
| 10 | [System Design Interview, volume 1](https://books.google.com/books/about/System_Design_Interview.html?id=TZWmzQEACAAJ) | Alex Xu, Byte Code LLC, 2020, 309 pages |
| 30 | [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html) | July 2023, Nottingham, Wilde and Dalal |
| 31 | [Zalando RESTful API Guidelines](https://opensource.zalando.com/restful-api-guidelines/) | Living document, consulted on 29/11/2026; encourages OpenAPI 3.1 |

## Next steps

1. **Step 9 — Observability**: `request_id`, JSON logs, HTTP and database metrics, OpenTelemetry traces.
2. **Step 10 — Scaling**: measure with k6, then decide whether an index, a click aggregation or a cache is needed.

## Warning

This v1 has neither authentication nor quota. It must not be exposed on the Internet. Authentication comes in level 1 and rate limiting in project 2. See [ADR-0006](docs/adr/0006-no-authentication-v1.md).
