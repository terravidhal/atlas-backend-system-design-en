# ADR-0001 — TypeORM, migrations, and review of project 1

## Status

Accepted for bonus C02, on December 7, 2026.

## Context

The `projet-01` folder was written at the start of the course with raw SQL, `pg`
in production and PGlite in tests (ADR-0007 of project 1). It has neither an
account, nor a role, nor TypeORM.

The course then locked in, on December 6, 2026:

- TypeORM `1.1.4` and `synchronize: false`;
- Argon2id, 8-hour server-side session, `HttpOnly`/`SameSite=Lax` cookie;
- 5 attempts per 15 minutes;
- RFC 9457 errors;
- TypeScript `6.0.3`.

C02 is the review exercise. It must show a complete API built with these choices,
not a new variant of project 1.

## Decision

C02 reimplements the URL shortener with:

1. the same business routes as `projet-01` (`/liens`, `/{code}`);
2. TypeORM entities and six versioned migrations;
3. the authentication and roles from B05 and B10;
4. the search, filters, sorting, and statistics from B11;
5. the Docker image and the Compose setup from B12;
6. unit, integration, and e2e tests.

The `projet-01` folder remains the design reference. C02 does not modify it.

## Rejected alternatives

- **Keeping the raw SQL from project 1**: this would exercise neither TypeORM,
  nor migrations, nor the relations required by the review.
- **Reusing the B12 code as is**: the "hardware loan" domain is not the subject
  of project 1. The review must start again from the URL shortener.
- **Adding a front-end**: outside the scope of the backend course.
- **Adding a cache or a queue**: no measurement justifies it at this scale, and
  B12 does not cover them.

## Consequences

- The worked solution is self-contained and starts with `npm ci`.
- The tests do not require Docker: `embedded-postgres` provides PostgreSQL.
- Docker remains necessary to replay the image and Compose.
- No decision from December 6 is reopened.
