# ADR-0006 — No authentication or quota in v1

- **Status**: accepted
- **Date**: 2026-11-29
- **Deciders**: you
- **Superseded by**: —

## Context

Level 0 aims to teach the HTTP cycle, validation, errors, the OpenAPI contract, the database and the tests. Authentication is a goal of level 1, and rate limiting is project 2. Adding both now would increase the scope and mask the notions of project 1.

However, a shortening API without authentication can be used to create links to malicious sites or to exhaust resources. It must therefore not be exposed on the Internet.

## Decision

- v1 **has neither authentication nor quota**.
- The API is intended for **local or private** use, on `localhost` or a trusted network.
- The OpenAPI contract explicitly declares `security: []`.
- Any public exposure is forbidden as long as authentication and rate limiting are not in place.
- If the API must become public, this ADR is replaced by a new ADR that describes the authentication and quota mechanism.

## Alternatives considered

1. **Simple API key from v1** — rejected: it adds key storage, rotation, authorization tests and `401`/`403` error handling that belong to level 1.
2. **JWT from v1** — rejected: same reason, plus the management of users, passwords and tokens.
3. **Per-IP limit without authentication** — rejected for v1: this is exactly project 2, with Redis and quota algorithms. Doing it now would mix two learnings.
4. **Public API without protection** — rejected: risk of spam, enumeration and resource abuse.

## Consequences

- **Positive**:
  - the scope stays that of level 0;
  - the tests focus on the business logic, validation and errors;
  - project 2 arrives with a concrete problem to solve: protecting an existing API.
- **Negative**:
  - anyone with network access can create, list and disable links;
  - no owner trace is stored;
  - the API cannot be shown publicly.
- **Actions**:
  - listen on `localhost` in development;
  - add a warning in the project README;
  - do not deploy publicly before the authentication ADR;
  - handle rate limiting in project 2.
