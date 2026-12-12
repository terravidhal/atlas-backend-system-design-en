# Project — URL shortener

- **Level**: 0.
- **Goal**: design an API that creates a short link, redirects the visitor and counts clicks, following the complete method before writing the code.
- **Planned duration**: 1 week (5 days), at about 10 to 12 hours per week.
- **In scope**:
  - create a short link from an `http` or `https` URL;
  - choose a custom short code, or let one be generated;
  - set an optional expiration date;
  - redirect a known code to the original URL;
  - count every successful redirect;
  - read the statistics of a link;
  - list links with pagination;
  - disable a link without erasing its history;
  - write the OpenAPI contract, the data model, the diagrams and the ADRs.
- **Out of scope**:
  - authentication and roles (level 1);
  - rate limiting (project 2);
  - cache, message queue and broker (projects 3 and later);
  - dashboard, charts and front-end;
  - custom domain name, QR code, link-in-bio;
  - phishing detection and URL moderation.
- **Success criteria**:
  - `POST /liens` creates a link, `GET /{code}` redirects, `GET /liens/{id}` returns the statistics;
  - `400`, `404`, `409` and `410` all return `application/problem+json`;
  - every route has a happy path and an error case in the contract and in the tests;
  - a simple load test measures the `p95` before any optimization;
  - the controller stays thin and the domain can be tested without NestJS or a database.
- **Steps to go deeper**:
  - steps 1 to 6 with rigor: this folder covers them fully;
  - steps 7 to 9: implementation, e2e tests and observability;
  - step 10 lightened: one k6 load test and a conclusion, no cache or queue.
- **Known risks**:
  - a `301` redirect would be cached by the browser and would skew the counting;
  - a heavily clicked link can make the click `COUNT(*)` slow in the long run;
  - a guessable short code lets people enumerate links;
  - an API without authentication can act as a spam relay if it is exposed publicly;
  - a custom code can collide with a reserved route (`/liens`, `/sante`, `/docs`).

## Folder status

Steps 1 to 8 are finished. The NestJS API is in [`../api/`](../api/README.md): PostgreSQL in production via `DATABASE_URL`, PGlite for the tests, validation, RFC 9457 errors, Swagger and unit and e2e tests. Observability (step 9) and scaling (step 10) remain to be done.

## Minimal reading

The numbers refer to [`../../../../curriculum/SOURCES.md`](../../../../curriculum/SOURCES.md):

- no. 1 — NestJS, First steps;
- no. 2 — The NestJS Handbook;
- no. 3 — the `nestjs/nest` repository;
- no. 7 — `donnemartin/system-design-primer`, notably the URL shortener case;
- no. 10 — System Design Interview, volume 1, chapter URL shortener;
- no. 30 — RFC 9457 for errors;
- no. 31 — Zalando RESTful API Guidelines for naming and HTTP codes.

These links were verified on 29 November 2026 (see [`../README.md`](../README.md) for details).
