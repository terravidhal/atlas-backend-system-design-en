# ADR-0002 — Modular monolith on one machine

- **Status**: proposed, to be validated by the decision-maker
- **Date**: 2026-12-04
- **Deciders**: initial proposal, to be validated by the decision-maker
- **Superseded by**: none

## Context

Project B has several domains (identity, catalog, loan, moderation,
notifications), a small team and a load that is still unknown. It must start
quickly, stay simple to operate and keep clear boundaries so that it can evolve.

## Decision

A single NestJS deployment, organised into modules with explicit boundaries:

- `identite`, `catalogue`, `emprunt`, `moderation`, `notifications`;
- a single PostgreSQL database;
- local transactions;
- a reverse proxy for TLS;
- a daily backup off the machine.

## Alternatives considered

1. **Microservices** — add network calls, distributed transactions and heavier
   operation without a measured need.
2. **Full PaaS** — simpler to start, but more expensive and less instructive for
   understanding operations.
3. **Kubernetes** — oversized for a single service and a small team.

## Consequences

- **Positive**: simplicity, local transactions, low cost, a single deployment,
  testable internal boundaries.
- **Negative**: single point of failure, manual scaling, one deployment for all
  modules.
- **Actions**: apply the rule « a module does not read another's tables »,
  measure the load, re-evaluate after the baseline.

## References

Consulted on 4 December 2026.

- Martin Fowler — *Monolith First*:
  <https://martinfowler.com/bliki/MonolithFirst.html>.
- Martin Fowler — *Microservices*:
  <https://martinfowler.com/articles/microservices.html>.
- The Twelve-Factor App: <https://12factor.net/>.
- Google SRE Book: <https://sre.google/sre-book/table-of-contents/>.
