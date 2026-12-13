# Decision index — chapters B05 to B10

> An accepted decision is dated and attributed to its decider. A replaced
> decision is never deleted: we write a new ADR that references it. The decisions
> of B05, B08, B09, and B10 remain proposed, to be validated by the decision-maker.

| ADR | Decision | Status |
|---|---|---|
| [ADR-0001](0001-orm.md) | TypeORM for project B | accepted (validated for this curriculum) |
| [ADR-0002](0002-server-sessions.md) | Server-side session rather than JWT for B05 | proposed, to be validated by the decision-maker |
| [ADR-0003](0003-configuration.md) | Configuration per environment and startup validation for B08 | proposed, to be validated by the decision-maker |
| [ADR-0004](0004-relations.md) | Explicit relations, without `eager`, for B09 | proposed, to be validated by the decision-maker |
| [ADR-0005](0005-permissions.md) | Two roles and ownership checked in the service for B10 | proposed, to be validated by the decision-maker |

B05 reuses ADR-0001: it adds two tables, two repositories, and a guard without
changing the ORM or the way of migrating. ADR-0002 explains the choice of the
server-side session, its risks, and what would be different with a JWT token.
ADR-0003 adds `@nestjs/config`, a validation schema at startup, and a single rule
for the `.env` files; it changes neither the ORM, nor the migrations, nor the
security decisions of B05. ADR-0004 fixes the explicit loading of relations.
ADR-0005 fixes two roles (`utilisateur`, `admin`) and checks ownership in the
service, with `403` refusals in RFC 9457 format.

## References

- Michael Nygard — *Documenting Architecture Decisions*:
  <https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions>.
- Official ADR of the base: [`../../../docs/adr/0001-orm.md`](../../../docs/adr/0001-orm.md).
