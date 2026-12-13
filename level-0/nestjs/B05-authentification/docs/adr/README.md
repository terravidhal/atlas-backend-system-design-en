# Decision index — chapter B05

> An accepted decision is dated and attributed to its decision-maker. A replaced
> decision is never deleted: you write a new ADR that references it.
> B05's decisions remain proposals, for you to validate.

| ADR | Decision | Status |
|---|---|---|
| [ADR-0001](0001-orm.md) | TypeORM for project B | accepted (validated for this course) |
| [ADR-0002](0002-server-sessions.md) | Server-side session rather than JWT for B05 | proposed, for you to validate |

B05 reuses ADR-0001: it adds two tables, two repositories and a guard without
changing the ORM or the way migrations work. ADR-0002 explains the choice of the
server-side session, its risks and what would be different with a JWT token.

## References

- Michael Nygard — *Documenting Architecture Decisions*:
  <https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions>.
- Core ADR: [`../../../docs/adr/0001-orm.md`](../../../docs/adr/0001-orm.md).
