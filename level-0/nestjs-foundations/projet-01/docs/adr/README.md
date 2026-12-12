# Architecture decisions — URL shortener

One ADR per structural decision. An ADR is not deleted: it is replaced by a new one that references it.

| Number | Title | Status | Date | Decision in one sentence |
|---|---|---|---|---|
| [0001](0001-nestjs-postgresql-monolith.md) | A NestJS monolith and a PostgreSQL database | accepted | 2026-11-29 | A single API and a single database, with no cache, queue, broker or microservice. |
| [0002](0002-short-codes-base36.md) | Server-generated Base36 short codes | accepted | 2026-11-29 | 8 `0-9a-z` characters, custom alias of 4 to 12, uniqueness in the database and retry. |
| [0003](0003-302-redirect.md) | Temporary 302 redirect rather than permanent 301 | accepted | 2026-11-29 | `302` and `Cache-Control: no-store` to count, expire and disable. |
| [0004](0004-openapi-3-1-and-rfc-9457.md) | OpenAPI 3.1 contract and RFC 9457 errors | accepted | 2026-11-29 | The contract is written before the code; all errors are in `application/problem+json`. |
| [0005](0005-best-effort-click-counting.md) | Synchronous, append-only, best-effort click counting | accepted | 2026-11-29 | One row per click, no denormalized counter, a counting failure does not block the redirect. |
| [0006](0006-no-authentication-v1.md) | No authentication or quota in v1 | accepted | 2026-11-29 | Local API only; authentication in level 1, rate limiting in project 2. |
| [0007](0007-raw-sql-and-pglite.md) | Raw SQL in production, PGlite in the tests | accepted | 2026-11-29 | `pg` and raw SQL in production, PGlite without Docker to test the real constraints. |

## How to write an ADR

1. Copy the template from [`../../../../../curriculum/METHOD.md`](../../../../../curriculum/METHOD.md), step 6.
2. Give a four-digit number and a short title.
3. Describe the context without opinion, then the decision in one or two sentences.
4. List the alternatives and why they were rejected.
5. Write the positive and negative consequences and the actions.
6. Update this table.

## Replacement

An accepted ADR is not modified to change a decision. We write a new ADR, put `superseded by` in the old one and update the table. This keeps the history of the reasons.
