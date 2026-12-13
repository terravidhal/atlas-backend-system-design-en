# Project — Equipment lending between neighbours

> **Status**: proposal, to be validated by the decision-maker.
> **Date**: 4 December 2026.
> **Load step**: 1 (modular monolith, one PostgreSQL database, no cache at
> startup).

## 1. Goal

Allow neighbours to publish, reserve and track equipment loans (tools, DIY,
kitchen and garden equipment), without scattering messages and without double
booking.

## 2. Scope

### Included in project B

- create an account and log in;
- publish equipment and view it;
- request a loan for given dates;
- accept or refuse a request;
- declare the return;
- suspend an account (basic moderation).

### Out of scope at startup

- payment and deposit;
- insurance;
- delivery;
- native mobile application;
- real-time messaging;
- advanced search and recommendation.

## 3. Success criteria

- a user can create an account and log in;
- a user can publish equipment and find it again;
- a borrower can request dates without double booking;
- a lender can accept or refuse a request;
- a return closes the loan and frees the equipment;
- a moderator can suspend an account;
- each route has a happy case and an error case in
  `application/problem+json` format (RFC 9457).

## 4. Method steps to go deeper

| Step | What B01 produces | Next |
|---|---|---|
| 1. Requirements | `docs/01-requirements.md` | completed in B03 to B10 |
| 2. Estimates | assumptions, targets to measure | baseline in atlas N0 |
| 3. API contract | `docs/03-api-routes.md` and `openapi.yaml` | implemented progressively |
| 4. Data model | `docs/02-data-model.md` | migrations in B02 |
| 5. Diagrams | use cases, sequence, states in the guide | maintained as the code evolves |
| 6. ADR | `docs/adr/` | completed with each decision |
| 7. Implementation | NestJS skeleton + health | modules in B03 to B10 |
| 8. Tests | unit and e2e health test | business tests in B06 and B07 |
| 9. Observability | intentions in `docs/04-technical-choices.md` | wired later |
| 10. Scaling | rejections and re-evaluation conditions | measured in the atlas |

## 5. Known risks

| ID | Risk | Impact | Proposed response |
|---|---|---|---|
| R-01 | double booking | two people believe they have the same equipment | PostgreSQL exclusion constraint + test |
| R-02 | exposed personal data | loss of trust, legal obligation | minimisation, per-object authorization |
| R-03 | suspended account that keeps acting | pointless moderation | application check + test |
| R-04 | malicious or oversized photos | corrupted storage, dangerous image | type and size validation, object storage |
| R-05 | absent or too slow moderation | unhandled abuse | written procedure and audit log |

## 6. Starting assumptions

- H-01: the group has a few dozen to a few hundred members.
- H-02: usage is heavier at weekends.
- H-03: photos stay of moderate size.
- H-04: volunteer moderation is available.

These assumptions are to be verified. No load target is invented: it will be
set after the first measurement (baseline).

## 7. Decisions to validate

All the structuring decisions of this chapter are written with the status
**« proposed, to be validated by the decision-maker »**. An unvalidated decision must not be
presented as settled.
