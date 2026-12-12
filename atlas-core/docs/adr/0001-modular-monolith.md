# ADR-0001 — Modular monolith rather than microservices

- **Status**: accepted
- **Date**: 2026-12-08
- **Decision maker**: you
- **Superseded by**: —

## Context

`atlas-core` starts with a single business domain (tasks) and a single person.
There is no separate team, no need to deploy a module independently, and no
measurement showing that one module saturates the others.

The Atlas curriculum imposes a rule: a building block only enters if an observed
problem justifies it.

## Decision

We build a **modular monolith**: a single NestJS process, split into modules
(`config`, `database`, `tasks`, `health`) with clear boundaries. A module owns
its tables; another module goes through its service.

## Alternatives considered

1. **Microservices from the start** — rejected: network calls, distributed
   transactions, distributed observability and multiple deployments with no
   measured benefit.
2. **A single catch-all module** — rejected: controllers would end up calling
   the database directly and the rules would scatter.
3. **Full hexagonal architecture everywhere** — rejected for now: the domain
   and a repository port are enough; adding layers everywhere without need would
   be ceremony.

## Consequences

- **Positive**: simple startup, a single deployment, fast tests, readable
  boundaries, possible future extraction.
- **Negative**: a single build and a single deployment for everything; you will
  have to measure before extracting anything.
- **Exit conditions**: extract a module only if a measurement shows a load
  profile, a deployment cycle or a team that justifies it.
