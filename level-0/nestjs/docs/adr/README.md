# Architecture decisions (ADR)

An ADR (Architecture Decision Record) is a short sheet that keeps track of a
structuring decision: the context, the choice, the alternatives and the
consequences. We never delete an accepted ADR: we replace it with a new ADR that
references it.

## Index

| Number | Title | Status | Date |
|---|---|---|---|
| [0001](0001-orm.md) | Project B ORM: TypeORM | accepted | 2026-12-04 |

## Template

```markdown
# ADR-000N — Short title

- **Status**: proposed | accepted | superseded | abandoned
- **Date**: YYYY-MM-DD
- **Deciders**: ...
- **Superseded by**: ADR-XXXX (if applicable)

## Context
[The problem, the constraints, the facts. No opinion here.]

## Decision
[What we chose, in one or two sentences.]

## Alternatives considered
1. [Alternative] — why it was not retained.
2. [Alternative] — why it was not retained.

## Consequences
- **Positive**:
- **Negative**:
- **Actions**:

## References
- [Official source](https://...)
```

## Rules

- One ADR per decision that is expensive to change: database, ORM,
  authentication, splitting into modules, message queue, cache.
- One page is enough. We write facts and trade-offs, not a speech.
- An alternative must have a verifiable reason for rejection.
- Negative consequences are mandatory: a decision without a cost is
  suspicious.
