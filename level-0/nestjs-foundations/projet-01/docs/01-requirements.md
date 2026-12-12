# Requirements — URL shortener

## 1. Context

- **Problem**: a long URL is hard to share, remember and track. We want an API that turns a URL into a short one, redirects to the original and gives a click counter.
- **Users**:
  - the API client, which creates and manages links;
  - the visitor, who opens a short link in a browser;
  - the operator, who monitors errors and performance.
- **In scope**: creation, custom alias, expiration, redirect, counting, statistics, paginated list, deactivation.
- **Out of scope**: authentication, per-client quota, cache, message queue, broker, front-end, moderation, custom domain.
- **Constraints**:
  - a single developer, part-time;
  - a single NestJS API and a single PostgreSQL database;
  - no paid dependency for the local version;
  - we test only the APIs, with no graphical interface.

## 2. Actors

| Actor | What they want to do | Permissions |
|---|---|---|
| API client | Create a link, read its statistics, disable it | All `/liens` routes in v1 |
| Visitor | Open a short link and land on the original page | `GET /{code}` only |
| Operator | See errors, latency and database status | Logs and metrics, no business route |

In v1, there is no account and no role. This limit is deliberate and described in ADR-0006.

## 3. Functional requirements

| ID | Requirement | Actor | Business rule | Priority |
|---|---|---|---|---|
| F1 | Create a short link | API client | `POST /liens` with mandatory `url_originale`; returns `201`, `Location` and the created link | Must |
| F2 | Generate a short code | System | If no `code` is provided, generate 8 Base36 characters (`0-9a-z`) | Must |
| F3 | Accept a custom alias | API client | optional `code`, 4 to 12 `0-9a-z` characters, not reserved, unique | Should |
| F4 | Reject an invalid URL | System | Only absolute `http://` or `https://` URLs of 1 to 2048 characters are accepted; no credentials in the URL | Must |
| F5 | Redirect a known code | Visitor | `GET /{code}` returns `302` with `Location: url_originale` | Must |
| F6 | Count a click | System | Every successful redirect adds a row in `clics`; a counting failure does not block the redirect | Must |
| F7 | Read the statistics | API client | `GET /liens/{id}` returns the link, its status, the total number of clicks, the first and the last click | Must |
| F8 | List the links | API client | `GET /liens` paginated by `page` and `limit`, sorted by creation date | Should |
| F9 | Disable a link | API client | `DELETE /liens/{id}` fills `supprime_le`; the code then returns `410` | Should |
| F10 | Make a link expire | API client | optional `expire_le`, in the future; after the date, the code returns `410` | Should |
| F11 | Reserve some codes | System | `liens`, `sante`, `docs`, `api` are refused as aliases | Must |
| F12 | Keep a history | System | Deletion is logical: the statistics remain readable for the operator | Should |

## 4. Expected error cases

All errors use `application/problem+json` (RFC 9457).

| ID | Situation | Expected response |
|---|---|---|
| E1 | Missing or malformed JSON body | `400` + `type`, `title`, `detail` |
| E2 | `url_originale` missing, empty or too long | `400` + `errors` extension with the offending field |
| E3 | Scheme other than `http` or `https` (`javascript:`, `data:`, `ftp:`) | `400` |
| E4 | URL containing credentials (`https://user:pass@host`) | `400` |
| E5 | `code` out of format (fewer than 4, more than 12, uppercase, symbol) | `400` |
| E6 | reserved `code` (`liens`, `sante`, `docs`, `api`) | `400` |
| E7 | `code` already used | `409` |
| E8 | `expire_le` in the past | `400` |
| E9 | `GET /liens/{id}` with an unknown UUID | `404` |
| E10 | `DELETE /liens/{id}` with an unknown UUID | `404` |
| E11 | `GET /{code}` with an unknown code | `404` |
| E12 | Expired link | `410` |
| E13 | Disabled link | `410` |
| E14 | Body larger than 8 KB | `413` |
| E15 | Database failure during creation | `503` + `Retry-After` |
| E16 | Database failure during the redirect | `503` + `Retry-After` |
| E17 | Click insertion failure | The redirect remains `302`; the failure is logged and counted in a metric |

## 5. Non-functional requirements

| ID | Requirement | Target | How we measure | Priority |
|---|---|---|---|---|
| N1 | Redirect latency | `p95 < 100 ms`, `p99 < 200 ms` at 15 req/s | k6, `redirect` scenario | Must |
| N2 | Creation latency | `p95 < 200 ms`, `p99 < 400 ms` at 2 req/s | k6, `create` scenario | Must |
| N3 | Peak throughput | 20 req/s sustained for 5 min | k6, mixed load 20:1 | Must |
| N4 | Error rate | Less than 1% of `5xx` at the target throughput | k6 + metrics | Must |
| N5 | Availability | 99.5% per month, i.e. about 3 h 36 min of downtime | metrics and incidents | Should |
| N6 | Redirect safety | No executable scheme, no redirect to an unstored host, no credentials in the URL | e2e tests + review | Must |
| N7 | Click privacy | No IP, no `browser header`, no cookie stored | schema review | Must |
| N8 | Durability | A created link survives a restart; daily backup, RPO 24 h, RTO 4 h | restore test | Should |
| N9 | Cost | Less than 25 USD per month in local hosting or small cloud | invoice | Could |
| N10 | Observability | Every request has a `request_id`, a duration, a route and a status | structured logs | Must |
| N11 | Maintainability | Valid OpenAPI contract, domain testable without a database, controller without business rules | lint + tests | Must |

## 6. Assumptions

- The public domain is `https://sho.rt`; it serves as an example and is not reserved.
- Codes are case-sensitive by construction, but the API accepts only lowercase to avoid ambiguity.
- An expired or disabled link is never physically deleted in v1.
- The statistics are global counters, not an analysis by country, device or referrer.
- Occasional click loss is acceptable if the database is struggling: the redirect takes precedence over analytics.
- The system stays small: 5,000 creations and 100,000 redirects per day (see `02-estimates.md`).
- v1 is not exposed publicly without authentication or quota.

## 7. Open questions

- Should there be authentication from project 1 or wait for level 1? v1 decision: wait, but do not deploy publicly.
- How long should clicks be kept? Proposal: 24 months, then a daily aggregate in a later project.
- Should the URL be normalized (lowercase on the host, removal of the default port)? Proposal: validate without rewriting, so as not to change the destination.
- Should the `/liens` list be made public? In v1 yes, locally only. Authentication will change this answer.
- When to add a cache? After the load test of project 1, and only if the `p95` exceeds the target.
