# ADR-0007 — Raw SQL in production, PGlite in the tests

- **Status**: accepted
- **Date**: 2026-11-29
- **Deciders**: you
- **Superseded by**: —

## Context

Project 1 has two tables, five routes and simple queries. It must still test the real PostgreSQL constraints: code uniqueness, URL format, expiration and the click foreign key.

The testing constraint is explicit: no Docker. Testcontainers and a dedicated PostgreSQL database are therefore not the default options. The persistence choice had been left open in step 7 in `docs/05-architecture.md`.

## Decision

- Use the **`pg`** driver with a connection pool in production, via `DATABASE_URL`.
- Use **PGlite** in the tests: a PostgreSQL embedded in WebAssembly, run in the Node process.
- Hide both behind a minimal `SqlClient` interface (`query`, `end`).
- Write the queries in raw SQL, without an ORM.
- Use the same SQL migration in production and in the tests.

## Alternatives considered

1. **TypeORM or Prisma** — rejected for this project: the ORM adds a learning layer, generated files and sometimes less readable queries for two tables. Raw SQL shows exactly what the database receives.
2. **Drizzle ORM** — closer to SQL and compatible with PGlite, but it adds a TypeScript schema and migration tools that this small project does not need.
3. **pg-mem** — rejected: it is not a real PostgreSQL. Regexes, constraints and some types can diverge from the production behavior.
4. **Testcontainers or a test PostgreSQL** — rejected: the instruction requires a test database without Docker. PGlite keeps a real PostgreSQL engine without a container.
5. **SQLite** — rejected: types, dates, regexes and constraints differ from PostgreSQL. The tests would not prove the production behavior.

## Consequences

- **Positive**:
  - the tests run without Docker, without a server and without a network;
  - the real SQL constraints are tested;
  - the SQL stays visible and easy to optimize in step 10;
  - switching to an ORM remains possible behind the repository.
- **Negative**:
  - the queries are hand-written and must be reviewed;
  - PGlite is not identical to a PostgreSQL server for concurrency, locks and some extensions;
  - the row → object mapping is explicit.
- **Actions**:
  - keep the single migration `migrations/0001-init.sql`;
  - measure the queries in step 10 before adding an index or a cache;
  - if an ORM becomes useful, it replaces the repository implementation without touching the domain.

## References

- [`../04-data-model.md`](../04-data-model.md)
- [`../05-architecture.md`](../05-architecture.md)
- [`../07-implementation.md`](../07-implementation.md)
