# Decision index — chapters B05 to B12

> An accepted decision is dated and attributed to its decision-maker. A replaced
> decision is never deleted: we write a new ADR that references it. The decisions
> of B05, B08, B09, B10, B11 and B12 remain proposed, to be validated by the decision-maker.

| ADR | Decision | Status |
|---|---|---|
| [ADR-0001](0001-orm.md) | TypeORM for project B | accepted (validated for this path) |
| [ADR-0002](0002-server-sessions.md) | Server session rather than JWT for B05 | proposed, to be validated by the decision-maker |
| [ADR-0003](0003-configuration.md) | Configuration by environment and validation at startup for B08 | proposed, to be validated by the decision-maker |
| [ADR-0004](0004-relations.md) | Explicit relations, without `eager`, for B09 | proposed, to be validated by the decision-maker |
| [ADR-0005](0005-permissions.md) | Two roles and ownership checked in the service for B10 | proposed, to be validated by the decision-maker |
| [ADR-0006](0006-queries-and-indexes.md) | QueryBuilder, measured indexes and SQL statistics for B11 | proposed, to be validated by the decision-maker |
| [ADR-0007](0007-deployment.md) | Multi-stage image, Compose, migrations at startup and two probes for B12 | proposed, to be validated by the decision-maker |

B05 reuses ADR-0001: it adds two tables, two repositories and a guard without
changing the ORM or the migration method. ADR-0002 explains the choice of the
server session, its risks and what would be different with a JWT token. ADR-0003
adds `@nestjs/config`, a validation schema at startup and a single rule for the
`.env` files; it changes neither the ORM, nor the migrations, nor the B05 security
decisions. ADR-0004 sets the explicit loading of the relations. ADR-0005 sets two
roles (`utilisateur`, `admin`) and checks ownership in the service, with `403`
refusals in RFC 9457 format. ADR-0006 sets the search by parameterized `LIKE`,
the `pg_trgm` and partial indexes, and the statistics computed in SQL. ADR-0007
sets the multi-stage image, the non-privileged user, the compiled migrations
applied at startup, the two health probes and the logging to standard output.

## References

- Michael Nygard — *Documenting Architecture Decisions*:
  <https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions>.
- Official ADR of the base: [`../../../docs/adr/0001-orm.md`](../../../docs/adr/0001-orm.md).
