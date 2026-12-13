# Brief — final review: the URL shortener

## 1. Why this chapter

Chapters A and B taught each building block separately. C02 introduces no new
concept: it asks you to **put everything back together**, alone, starting from
the course's [`projet-01`](../../../projet-01/README.md) folder.

Project 1 already contains a complete design and a NestJS API in raw SQL. C02
takes up its specifications, but imposes the course's technical choices:

- NestJS modules and DTOs;
- TypeORM `1.1.4` with `synchronize: false` and versioned migrations;
- authentication from B05 (Argon2id, 8-hour server-side session, `HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15 minutes);
- permissions from B10 (`utilisateur`, `admin`, resource ownership, `403` RFC 9457 rejection);
- advanced queries from B11 (search, filters, sorting, pagination, SQL statistics, justified indexes);
- going to production from B12 (multi-stage Docker, Compose, migrations at startup, probes, logs);
- unit, integration, and e2e tests.

## 2. Functional scope

| Method | Route | Access | Purpose |
|---|---|---|---|
| `POST` | `/utilisateurs` | public | create an account |
| `POST` | `/sessions` | public | log in |
| `GET` | `/sessions/moi` | session | read the current session |
| `DELETE` | `/sessions` | session | log out |
| `GET` | `/liens` | public | list, search, filter, sort, paginate |
| `GET` | `/liens/etiquettes` | public | list tags |
| `POST` | `/liens` | session | create a link on behalf of the session |
| `GET` | `/liens/{id}` | public | read a link and its statistics |
| `PATCH` | `/liens/{id}` | owner or admin | update a link |
| `DELETE` | `/liens/{id}` | owner or admin | soft delete |
| `GET` | `/{code}` | public | `302` redirect and counting |
| `GET` | `/statistiques/liens` | public | URL shortener aggregates |
| `GET` | `/sante` | public | liveness probe |
| `GET` | `/sante/pret` | public | readiness probe |
| `GET` | `/utilisateurs` | admin | list accounts |

## 3. Business rules

- A short code is 4 to 12 characters among `0-9` and `a-z`. Reserved codes
  (`api`, `docs`, `etiquettes`, `liens`, `sante`, `sessions`, `statistiques`,
  `utilisateurs`) are rejected.
- Without an alias, the server generates 8 Base36 characters and retries on
  collision.
- The original URL is absolute, in `http` or `https`, without credentials, and is
  1 to 2048 characters long.
- An optional expiration must be strictly in the future.
- Deletion is soft: the code stays reserved and afterwards returns `410`.
- An expired or deleted link returns `410 Gone`; an unknown code returns `404`.
- Click counting is best-effort: a failure to write the click does not block the
  redirection.
- All errors use `application/problem+json` (RFC 9457).

## 4. Data

Three business entities, plus the B05 authentication tables:

- `utilisateur`: account, role, status, Argon2id hash;
- `lien`: code, URL, dates, owner;
- `clic`: one row per successful redirect;
- `etiquette` and `lien_etiquette`: many-to-many;
- `session_utilisateur` and `tentative_connexion`: sessions and rate limiting.

## 5. Difference from `projet-01/api`

| Topic | `projet-01/api` | C02 |
|---|---|---|
| Persistence | Raw SQL with `pg` / PGlite | TypeORM + migrations |
| Accounts | none (ADR-0006) | accounts, sessions, roles |
| Ownership | none | verified owner, admin |
| Search | exact `code` filter | `q`, `statut`, `etiquette`, sorting |
| Statistics | per link | per link and global |
| Deployment | `start:prod` only | Docker, Compose, probes |
| Tests | unit + e2e | unit + integration + e2e |

The `projet-01` folder remains the design reference. C02 is the technical worked
solution required by the course.
