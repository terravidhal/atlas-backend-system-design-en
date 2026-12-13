# Decision index — chapter B03

> An accepted decision is dated and attributed to its decision-maker. A
> superseded decision is never deleted: a new ADR is written that references it.

| ADR | Decision | Status |
|---|---|---|
| [ADR-0001](0001-orm.md) | TypeORM for project B | accepted (validated for this track) |

B03 reuses ADR-0001: it adds a third migration, a user repository and Argon2id
hashing without changing the ORM or the way of migrating.

## References

- Michael Nygard — *Documenting Architecture Decisions*:
  <https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions>.
- Official foundation ADR: [`../../../docs/adr/0001-orm.md`](../../../docs/adr/0001-orm.md).
