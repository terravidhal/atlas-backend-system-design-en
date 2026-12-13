# Technical choices — Equipment lending between neighbours

> **Status**: proposals, to be validated by the decision-maker.
> **Date**: 4 December 2026.
> **Rule**: a technical choice is justified by a project constraint, not by
> fashion. Each rejection has a re-evaluation condition.

## 1. Proposed decisions

| Topic | Proposed choice | Reason | Status |
|---|---|---|---|
| Runtime | Node.js 26 LTS (window 22.22.3+, 24.15+) | LTS, compatible with NestJS 12 | proposed, to be validated by the decision-maker |
| Framework | NestJS 12 | modules, dependency injection, official documentation | proposed, to be validated by the decision-maker |
| API style | REST + OpenAPI 3.1 | readable, testable contract, common tooling | proposed, to be validated by the decision-maker |
| Errors | RFC 9457 (`application/problem+json`) | stable format across all routes | proposed, to be validated by the decision-maker |
| Database | PostgreSQL 18.7 | strong constraints, transactions, joins | proposed, to be validated by the decision-maker |
| ORM | TypeORM 1.1.4 + `@nestjs/typeorm` 12.0.3 | official Nest integration, explicit migrations | accepted (validated for this course, ADR-0001) |
| Migrations | TypeORM CLI, `synchronize: false` | versioned and reproducible schema | proposed, to be validated by the decision-maker |
| Authentication | server-side session + `HttpOnly`, `Secure`, `SameSite` cookie | simple revocation, no readable token on the client | proposed, to be validated by the decision-maker |
| Passwords | Argon2id | OWASP and NIST recommendation | proposed, to be validated by the decision-maker |
| Local PostgreSQL | Docker Compose if Docker is reachable, otherwise `embedded-postgres` | same version locally and in CI, or zero system dependency | proposed, to be validated by the decision-maker |
| Architecture | modular monolith on one machine | small team, local transactions, low cost | proposed, to be validated by the decision-maker (ADR-0002) |
| Hosting | one machine + external backup | limited budget, unknown load | proposed, to be validated by the decision-maker |
| Observability | JSON logs, metrics and traces later | measure before adding building blocks | proposed, to be validated by the decision-maker |
| Tests | Vitest + supertest, real PostgreSQL in integration | prove the contract and the constraints | proposed, to be validated by the decision-maker |

## 2. Proposed architecture

```mermaid
flowchart LR
    U["HTTP clients"] -->|"HTTPS"| RP["TLS reverse proxy"]
    RP --> API["NestJS modular monolith"]
    API --> DB[("PostgreSQL")]
    DB --> BKP[("External backup")]

    subgraph API["NestJS API"]
        ID["identite"]
        CAT["catalogue"]
        EMP["emprunt"]
        MOD["moderation"]
        NOT["notifications"]
    end
```

Planned modules:

| Module | Responsibility | Does not |
|---|---|---|
| `identite` | accounts, login, roles | read the loans of another module |
| `catalogue` | equipment, visibility | decide a loan |
| `emprunt` | requests, acceptance, return | manage passwords |
| `moderation` | suspension, masking, log | edit a loan |
| `notifications` | messages to send | store business data |

Rule: a module does not read the tables of another module. It calls an interface
or reacts to an event. This rule will be applied from chapter B03.

## 3. What is true in B01

- The skeleton starts with `npm ci && npm run start:dev`.
- The `GET /sante` route responds `{"statut":"ok"}`.
- The unit and e2e health tests pass.
- The design dossier is written: requirements, model, routes, choices.
- **There is no wired database, no installed ORM, no authentication.** This is
  intentional: B01 designs, B02 wires the database.

## 4. What B02 will add

1. `typeorm@1.1.4`, `@nestjs/typeorm@12.0.3`, `pg@8.23.1` and `tsx@4.23.15`.
2. A database configuration validated at startup.
3. The migrations `0001` and `0002` described in
   [`02-data-model.md`](02-data-model.md).
4. A first repository behind an interface, tested with a real database.

## 5. What we reject at startup

| Rejection | Why | Re-evaluation condition |
|---|---|---|
| Microservices | distributed transactions and operation not justified | a measurement or a team constraint |
| Kubernetes | oversized for a single service | several services and a real need |
| Multi-region | no proven need for geographic latency | spread-out users and a measurement |
| Redis cache | no measured repeated read | a hot read and a measured bottleneck |
| Document or graph database | related and transactional data | a need for traversal or a free schema |
| Semantic search | unproven need | a documented user need |

## 6. Security by design

The proposed target is **ASVS level 2**, to be validated by the decision-maker. Points already
planned:

- passwords hashed with Argon2id, never stored in clear;
- server-side session, `HttpOnly`, `Secure`, `SameSite` cookie;
- limiting login attempts;
- per-object authorization: a user reads only their loans;
- validation of all inputs with DTOs;
- parameterized SQL queries, no concatenation;
- generic errors on the client side, detail in the internal logs;
- secrets outside the repository;
- audit log for moderation actions.

The controls will be tested over chapters B03 to B10. The reference checklist is
OWASP ASVS 5.0.0.

## 7. Planned tests

| Level | What we test | Tool | Chapter |
|---|---|---|---|
| Unit | controllers, invariants | Vitest | B01, B06 |
| Integration | repositories, SQL constraints | Vitest + real PostgreSQL | B07 |
| E2E | routes, validation, errors | supertest | B01 to B10 |
| Security | cross access, role, inputs | tests | B10 |
| Load | read and write | k6 | atlas N0 |

## 8. Sources

- NestJS — First steps: <https://docs.nestjs.com/first-steps>.
- NestJS — Database: <https://docs.nestjs.com/techniques/database>.
- NestJS — Testing: <https://docs.nestjs.com/fundamentals/testing>.
- TypeORM — documentation: <https://typeorm.io/>.
- TypeORM — migrations: <https://typeorm.io/docs/migrations/setup/>.
- `@nestjs/typeorm`: <https://github.com/nestjs/typeorm>.
- PostgreSQL — documentation: <https://www.postgresql.org/docs/>.
- PostgreSQL — supported versions:
  <https://www.postgresql.org/support/versioning/>.
- OpenAPI Specification 3.1.0:
  <https://spec.openapis.org/oas/v3.1.0.html>.
- OWASP ASVS 5.0.0: <https://asvs.owasp.org/>.
- OWASP Password Storage Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html>.
- NIST SP 800-63B-4:
  <https://csrc.nist.gov/pubs/sp/800/63/B/4/final>.
- Martin Fowler — Monolith First:
  <https://martinfowler.com/bliki/MonolithFirst.html>.
- The Twelve-Factor App: <https://12factor.net/>.
- Google SRE Book: <https://sre.google/sre-book/table-of-contents/>.
