# 04 — Authentication, sessions and multi-tenant isolation

<!-- parcours-nav:start -->
> **You are here: step 44 of 47 in the path.** Block: Golden thread, chapter 04.
> **Difficulty: heavy** — powerful machine or load measurement.
<!-- parcours-nav:end -->

<!-- parcours-warning -->
> **Careful — heavy part.** This chapter runs load measurements. It needs Node 24.22.1, PostgreSQL 18, and headroom: 4 cores and 8 GB of memory are recommended. The free GitHub Codespaces machine (2 cores, 8 GB) is enough to read and code, not for reliable measurements. Details: [docs/BEFORE-YOU-START.md](../../docs/BEFORE-YOU-START.md).
<!-- /parcours-warning -->

> **Week 5.** The previous chapters built and measured an API without accounts.
> It responds quickly, but **anyone** can read everyone's tasks. This chapter
> adds **accounts**, **sessions** and **workspaces** with per-resource access
> control, then measures the cost. No cache, no queue, no microservice.

## 1. What the week had to answer

| Question | Answer |
|---|---|
| How do you store a password without being able to read it? | Native Argon2id, random salt, parameters in a PHC string, measured cost. |
| How do you keep a session without an eternal token? | A **15-minute** access token + a 30-day **opaque** refresh, atomic **rotation** and reuse detection. |
| How do you prevent a user from reading another's data? | Workspaces + memberships + two guards + `workspace_id` filter in SQL. |
| Which denials to prove? | `401` without a token, `404` for a non-member, `403` for a member without the role. |
| How much do hashing and login cost? | Argon2id hash p50 **35–41 ms**; login p50 **60–64 ms**. |

## 2. The building blocks, one by one

| Building block | Problem that forces it | Smallest solution |
|---|---|---|
| `users` table + `User` domain | a plaintext or reversible password is an incident | account with normalized email, opaque hash, `UNIQUE` constraint |
| **Argon2id** hashing | a fast hash (SHA-256) is broken offline | `node:crypto` Argon2id, PHC, OWASP cost, random salt |
| `JwtAuthGuard` | without a guard, every route is public | checks `Authorization: Bearer`, signature, type, expiration, and reloads the user |
| Short HS256 access token | a stolen long-lived token stays valid too long | 15 minutes, no secret inside, strict verification |
| Opaque refresh + rotation | a stolen refresh must be detectable | 256 random bits, SHA-256 in the database, family, atomic rotation, family revocation |
| Workspaces + memberships | tasks must not be global | `workspaces` + `workspace_members` (`owner` / `member`) |
| `WorkspaceAccessGuard` | an identifier in the URL can be guessed (IDOR) | reads `:workspaceId`, checks membership; non-member → `404`, wrong role → `403` |
| Nested tasks + SQL filter | a forgotten guard must not expose data | `/workspaces/:workspaceId/tasks` routes, all queries filter by workspace |
| Measurement script | a cost claim without a number is a belief | measures hash, verify, registration, sequential/concurrent login and refresh |

What is **not** added: cache, queue, MFA, email verification, TLS, rate
limiting. Each will come only with a measurement or a clear need (see
`../atlas-core/docs/security.md`).

## 3. Data model

```mermaid
erDiagram
    USERS ||--o{ REFRESH_TOKENS : "owns"
    USERS ||--o{ WORKSPACES : "owns as owner"
    USERS ||--o{ WORKSPACE_MEMBERS : "joins"
    WORKSPACES ||--o{ WORKSPACE_MEMBERS : "contains"
    WORKSPACES ||--o{ TASKS : "contains"

    USERS {
        uuid id PK
        varchar email UK
        varchar password_hash
        timestamptz created_at
        timestamptz updated_at
    }

    REFRESH_TOKENS {
        uuid id PK
        uuid user_id FK
        uuid family_id
        char token_hash UK
        timestamptz expires_at
        timestamptz revoked_at
        uuid replaced_by_id
        timestamptz created_at
    }

    WORKSPACES {
        uuid id PK
        varchar name
        uuid owner_id FK
        timestamptz created_at
        timestamptz updated_at
    }

    WORKSPACE_MEMBERS {
        uuid workspace_id PK, FK
        uuid user_id PK, FK
        varchar role "owner | member"
        timestamptz created_at
    }

    TASKS {
        uuid id PK
        uuid workspace_id FK "nullable (legacy)"
        varchar title
        text description
        varchar status
        timestamptz created_at
        timestamptz updated_at
    }
```

Two points to note:

- `tasks.workspace_id` is **nullable** in the migration: the table has existed
  since week 1 and could already contain rows. Any task created since week 5
  goes through a workspace route and **fills** the column. A legacy row without
  a workspace is never returned, since all reads filter by `workspace_id`.
- `refresh_tokens` **never** stores the token in plaintext, only its SHA-256.
  The family (`family_id`) allows revoking all rotations of the same session.

The migration is `migrations/1765000000001-CreateAuthAndWorkspaces.ts` (`up` /
`down`, index on `workspace_id, created_at DESC, id DESC`).

## 4. HTTP contract

All errors keep the RFC 9457 format already in place.

### 4.1 Authentication

| Method | Route | Success | Errors |
|---|---|---|---|
| `POST` | `/auth/register` | `201` user without hash | `400` invalid input, `409` email already used |
| `POST` | `/auth/login` | `200` token pair | `401` invalid credentials |
| `POST` | `/auth/refresh` | `200` new pair | `401` invalid, expired or already used token |
| `POST` | `/auth/logout` | `204` | — |
| `GET` | `/auth/me` | `200` current user | `401` |

Login / refresh response:

```json
{
  "accessToken": "eyJ...",
  "refreshToken": "Xy7...",
  "tokenType": "Bearer",
  "expiresIn": 900,
  "refreshExpiresIn": 2592000
}
```

### 4.2 Workspaces and tasks

| Method | Route | Required role | Success |
|---|---|---|---|
| `POST` | `/workspaces` | authenticated | `201` |
| `GET` | `/workspaces` | authenticated | `200` (only your own) |
| `GET` | `/workspaces/:workspaceId` | member | `200` |
| `PATCH` | `/workspaces/:workspaceId` | **owner** | `200` |
| `DELETE` | `/workspaces/:workspaceId` | **owner** | `204` |
| `GET` | `/workspaces/:workspaceId/members` | member | `200` |
| `POST` | `/workspaces/:workspaceId/members` | **owner** | `201` |
| `POST` | `/workspaces/:workspaceId/tasks` | member | `201` |
| `GET` | `/workspaces/:workspaceId/tasks` | member | `200` |
| `GET` | `/workspaces/:workspaceId/tasks/:id` | member | `200` |
| `PATCH` | `/workspaces/:workspaceId/tasks/:id` | member | `200` |
| `DELETE` | `/workspaces/:workspaceId/tasks/:id` | member | `204` |

### 4.3 Denial semantics

- **`401`**: no token, malformed token, expired, signed with another secret, or
  deleted account.
- **`404`**: workspace does not exist **or** user is not a member. We do not
  reveal the existence of a workspace to an outsider.
- **`403`**: the user is a member, but their role (`member`) does not allow the
  action (rename, delete, add a member).
- **`404`** also for a task requested through another workspace: the resource
  does not exist *in this workspace*.

> **Deliberate API change.** The old global, unauthenticated `/tasks` has been
> removed. It cannot coexist with isolation. The measurement scripts of chapters
> 02 and 03 therefore target the API **before** this change. The authentication
> measurement has its own script (`load/auth-measure.mjs`).

## 5. Security decisions

### 5.1 Argon2id, not bcrypt or SHA

- Argon2id is recommended by OWASP for passwords: memory and CPU cost, resistant
  to GPU attacks.
- Default parameters: `m = 19456 KiB`, `t = 2`, `p = 1` (the OWASP minimum),
  configurable through environment variables for measurement.
- The native `node:crypto` module avoids a compiled npm addon. Node 24.7+ is
  therefore required; `package.json` and CI are adjusted accordingly.
- The salt is 16 bytes, the hash 32 bytes. The PHC string allows verifying an
  old hash even if the cost changes later.

### 5.2 Short HS256 JWT

- The access token is a signed JWT, not encrypted: it contains only `sub`,
  `email`, `type`, `iat`, `exp`, `jti`.
- Verification rejects a different algorithm, a different type, a false
  signature or an expired timestamp.
- 15 minutes: short enough to limit the impact of a theft, long enough not to
  refresh on every request.

### 5.3 Opaque refresh, rotation and reuse

- The refresh is **not** a JWT: it is 32 random bytes. Only its SHA-256 is in the
  database.
- Each refresh creates a new token in the same `family_id` and revokes the old
  one in a transaction.
- If an already revoked token is presented, the whole family dies. This is the
  standard response to a stolen refresh token.

### 5.4 Why `404` and not `403` for a non-member

A `403` would confirm the workspace's existence. A `404` says nothing. However,
a member who attempts an owner action receives a `403`: they already know the
workspace exists, and the message is useful.

### 5.5 Defense in depth

The guard checks access, then the SQL repository **also** filters by
`workspace_id` on `findById`, `update` and `delete`. A guard error is therefore
not enough to expose a task from another workspace.

## 6. Tests: what is proven

| Suite | Files | Tests | What it proves |
|---|---:|---:|---|
| Unit | 14 | **83** | Argon2id, JWT, refresh, user/workspace domain, task service |
| Integration | 1 | **8** | Real migrations, SQL constraints, workspace filter |
| End-to-end | 5 | **33** | Real routes, guards, isolation, rotation, logout |
| **Total** | **20** | **124** | |

The isolation test covers exactly the requested case: **two users, two
workspaces**.

| Scenario | Expected | Verified |
|---|---|---|
| Alice reads Bob's workspace | `404` | yes |
| Alice lists the tasks of Bob's workspace | `404` | yes |
| Alice reads a Bob task through Bob's workspace | `404` | yes |
| Bob reads an Alice task through his own workspace | `404` | yes |
| Alice deletes Bob's workspace | `404` | yes |
| Bob adds Alice as `member`, then Alice renames/deletes | `403` | yes |
| Alice (member) reads shared tasks | `200` | yes |
| Without a token | `401` | yes |

The authentication tests also check: the hash is never returned, a duplicate
email gives `409`, a too-short password `400`, a wrong password and an unknown
email `401`, the old refresh is rejected after rotation, logout invalidates the
refresh, and `/auth/me` requires a token.

## 7. Cost measurement

Conditions: 8 processors, about 24 GiB, Node.js 24.22.1, PostgreSQL 18.7,
Argon2id `m = 19456 KiB`, `t = 2`, `p = 1`, shared machine, generator on the same
machine.

| Indicator | Campaign A | Campaign B |
|---|---:|---:|
| Argon2id hash p50 | **40.80 ms** | **35.38 ms** |
| Hash p95 | 73.86 ms | 53.05 ms |
| Verify p50 | **41.37 ms** | **31.35 ms** |
| Registration | 96.53 ms | 97.89 ms |
| Sequential login p50 | **64.28 ms** | **59.71 ms** |
| Concurrent login 8 (throughput) | **67.30 req/s** | **68.43 req/s** |
| Refresh p50 | **31.07 ms** | **15.43 ms** |
| Errors | **0** | **0** |
| API CPU | 0.77 core | 0.82 core |
| Max RSS | 263.6 MB | 255.1 MB |

**Reading.**

1. **Hashing dominates login.** Login p50 ≈ 60 ms ≈ hash p50 (35–41 ms) + SQL
   verification + HTTP + JWT signing. The cost comes from Argon2id, not from the
   database or Nest.
2. **It is a wanted cost.** A 35–41 ms hash makes an offline dictionary attack
   much more expensive. At a normal login rate, it is not a bottleneck.
3. **The tail is variance.** Sequential login has a p95 of 247–421 ms while the
   hash p95 is 53–74 ms. The machine is shared.
4. **Concurrent login plateaus around 67–68 req/s with 8 in parallel.** Argon2id
   runs on the libuv thread pool (4 threads by default): beyond that, hashes
   queue up. If login becomes a spike, the first lever will be **rate limiting**
   and pool sizing, **not** a cache.
5. **Memory follows the cost.** Argon2id reserves about 19 MiB per hash.

## 8. Commands

Verify the code and tests (124 in total):

```bash
cd atlas-core
npm run lint
npm run typecheck
npm run build
npm run test:unit
npm run test:integration
npm run test:e2e
npm test
```

Measure the cost of hashing and login:

```bash
npm run build
timeout --signal=INT --kill-after=30s 150s \
  node load/auth-measure.mjs
```

The script starts a disposable database, applies the migrations, starts the
compiled API, measures the hash, registration, 30 sequential logins, 32 logins
with 8 in parallel and 10 refresh rotations, writes a local JSON, then stops and
removes everything.

Try the API by hand (the values come from your `.env`, never a published file):

```bash
export EMAIL="$(whoami)@example.test"
export PASSWORD="$(openssl rand -base64 24)"

curl -s -X POST http://127.0.0.1:3000/auth/register \
  -H 'Content-Type: application/json' \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}"

curl -s -X POST http://127.0.0.1:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}"
```

## 9. What we do not do yet

- **no cache**: login is not a repeated read, and the cost comes from hashing;
- **no queue**: no slow write has been measured;
- **no rate limiting**: it is the first missing building block, but it needs its
  own measurement and its own tests;
- **no immediate revocation of access tokens**: the 15-minute TTL is the accepted
  trade-off;
- **no MFA, email verification, password reset**;
- **no TLS** in the application: to be terminated by a proxy in deployment;
- **no scheduled cleanup** of expired refresh tokens.

## 10. Exercises

1. Why does the median login cost about 60 ms while the SQL query to read a user
   costs less than 2 ms?
2. Why is a cache not the right answer to the login cost? Which measurement
   would change your mind?
3. A non-member user receives `404`, not `403`. Explain the trade-off.
4. Which two mechanisms prevent a forgotten guard from exposing the tasks of
   another workspace?
5. What happens if an already used refresh token is presented?

## 11. What's next

The API is safe, but it has no explicit contract for its clients, and the
deployment has not been replayed. Chapter 05 adds OpenAPI, CI and a verified
end-to-end deployment.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [03 — Measuring by load steps and finding the knee](03-measuring-by-load-steps.md) · **Next step:** [05 — Contract, CI and verified deployment](05-contract-ci-deployment.md)
<!-- parcours-nav-footer:end -->
