# ADR-0001 — A NestJS monolith and a PostgreSQL database

- **Status**: accepted
- **Date**: 2026-11-29
- **Deciders**: you
- **Superseded by**: —

## Context

Project 1 must create short links, redirect and count clicks. The estimates give about 13 requests per second at peak, 6 GB of data per year and fewer than 2 concurrent database connections. A single person develops the project, part-time.

No measurement yet shows a need for a cache, a message queue, a broker or splitting into services. Adding these building blocks now would make the system harder to understand without solving an observed problem.

## Decision

Build **a single NestJS application** and **a single PostgreSQL database**. The application exposes all the routes; the database stores the links and the clicks. The repositories are behind interfaces to prepare for what comes next, but there is no cache, no queue, no broker and no microservice.

## Alternatives considered

1. **Microservices from the start** — rejected: several services would add network calls, distributed traces and distributed transactions for a volume that two containers are enough to carry.
2. **Serverless and a key-value store** — rejected for this project: the relational model helps guarantee the uniqueness of the code, the URL constraints and the statistics with simple queries. The learning cost would be shifted to the infrastructure.
3. **Immediate Redis cache** — rejected: no measurement shows that PostgreSQL is too slow. The cache will be studied in project 2 (rate limiter) then in project 7 (activity feed).

## Consequences

- **Positive**:
  - a single deployment, a single log, a single data model;
  - the e2e tests can cover the API and the real database without network between services;
  - the system stays small enough to be understood in a week.
- **Negative**:
  - the API and the database are single points of failure;
  - click statistics on a viral link can become slow;
  - future splitting will require moving boundaries, not just adding machines.
- **Actions**:
  - measure before adding a building block (step 10);
  - keep the domain independent of NestJS and PostgreSQL;
  - revise this ADR if a measurement, a team or a deployment cycle justifies splitting.
