# Index of decisions — chapter B03

> An accepted decision is dated and attributed to its decider. A superseded
> decision is never deleted: a new ADR referencing it is written.

| ADR | Decision | Status |
|---|---|---|
| [ADR-0001](0001-orm.md) | TypeORM for project B | accepted (validated for this course) |

B03 reuses ADR-0001: it adds a third migration, a user repository and an Argon2id
hash without changing the ORM or the way of migrating.

## References

- Michael Nygard — *Documenting Architecture Decisions*:
  <https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions>.
- Official ADR of the base: [`../../../docs/adr/0001-orm.md`](../../../docs/adr/0001-orm.md).
