# Decision index — chapter B05

> An accepted decision is dated and attributed to its decider. A superseded
> decision is never deleted: a new ADR is written that references it.
> The decisions of B05 remain proposals, to be validated by the decision-maker.

| ADR | Decision | Status |
|---|---|---|
| [ADR-0001](0001-orm.md) | TypeORM for project B | accepted (validated for this track) |
| [ADR-0002](0002-server-sessions.md) | Server-side session rather than JWT for B05 | proposed, to be validated by the decision-maker |

B05 reuses ADR-0001: it adds two tables, two repositories and a guard without
changing the ORM or the way of migrating. ADR-0002 explains the choice of the
server-side session, its risks and what would be different with a JWT token.

## References

- Michael Nygard — *Documenting Architecture Decisions*:
  <https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions>.
- Official ADR of the baseline: [`../../../docs/adr/0001-orm.md`](../../../docs/adr/0001-orm.md).
