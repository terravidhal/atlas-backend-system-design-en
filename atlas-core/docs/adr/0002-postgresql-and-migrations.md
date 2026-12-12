# ADR-0002 — PostgreSQL and explicit migrations

- **Status**: accepted
- **Date**: 2026-12-08
- **Decision maker**: you
- **Superseded by**: —

## Context

Tasks have future relations (workspaces, projects, comments) and consistency
rules (valid status, bounded title). The data is the truth of the system. The
schema must be reproducible on an empty database and must never change by
surprise.

## Decision

We use **PostgreSQL** and **TypeORM** with:

- `synchronize: false`: the schema changes only through migration;
- a persistence entity separate from the domain;
- versioned migrations, with `up` and `down`;
- a `CHECK` constraint for the status, in addition to code-side validation.

## Alternatives considered

1. **NoSQL database** — rejected: constraints and relations are useful here; no
   need for a flexible schema has been measured.
2. **`synchronize: true`** — rejected: practical in a demo, dangerous as soon as
   there is data; it can drop or alter columns.
3. **Prisma** — possible, but TypeORM is already the reference choice of the
   curriculum and the course; a change would deserve a dedicated ADR.

## Consequences

- **Positive**: explicit schema, reversible migrations, constraints that protect
  even against direct SQL access.
- **Negative**: migrations must be written by hand and applied at deployment.
- **Exit conditions**: change ORM or database only after a measurement or a
  clear need, and via a new ADR.
