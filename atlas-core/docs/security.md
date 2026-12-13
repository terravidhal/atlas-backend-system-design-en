# Security — authentication, sessions and multi-tenant isolation

> **Welcome.** This document describes what is **really** in place after week 5,
> what remains open, and how to verify it. It is not a certification: it is an
> honest threat model. A statement without a test or without a measurement is
> marked as an assumption or as future work.

- **Date**: December 8, 2026.
- **Scope**: `atlas-core`, weeks 1 to 5.
- **Commit author**: `Atlas contributors`.
- **No secret in the repository**: only `.env.example` is versioned.

---

## 1. Assets to protect

| Asset | Why it matters |
|---|---|
| Account passwords | a theft allows impersonating a user |
| Access and refresh tokens | a theft opens a session |
| Workspace data (tasks, members) | it must never leak to another tenant |
| PostgreSQL database | it contains the hashes and the session state |
| Availability of the shared lab machine | it hosts production sites |
| `JWT_SECRET` signing secret | if it leaks, an attacker can forge access tokens |

---

## 2. Accounts and passwords

### 2.1 Argon2id hashing

- Algorithm: **Argon2id**, the one recommended by OWASP for passwords.
- Implementation: `crypto.argon2`, **native to Node.js** (since Node 24.7). No
  third-party native module to compile, so no opaque binary in the image.
- Default parameters: `m = 19456 KiB` (19 MiB), `t = 2`, `p = 1` (the OWASP
  minimum).
- Each hash carries its own parameters in a PHC string
  (`$argon2id$v=19$m=...,t=...,p=...$salt$hash`). Changing the cost later
  therefore does not break existing accounts.
- The salt is random (16 bytes) and unique per hash. The password is **never**
  logged, returned by the API or stored in clear text.
- The cost is measured and summarized in
  [`level-0/04-auth-and-isolation.md`](../../level-0/golden-thread/04-auth-and-isolation.md).
  On this machine, an Argon2id hash takes about **41 ms in the median**.

### 2.2 Password policy

- Length: 12 to 128 characters. The upper bound limits useless work and input
  abuse.
- The API does not build a list of forbidden passwords: that is future work. The
  minimum length is the only current rule.

### 2.3 Account enumeration

- At login, an unknown address and a wrong password return the **same** `401`
  and the same message.
- When the address does not exist, the API still computes a reference ("dummy")
  Argon2id hash to reduce the timing gap. This is not a perfect proof, but it
  avoids responding in 2 ms for an absent account and in 40 ms for an existing
  one.

---

## 3. Sessions: short access, refresh with rotation

### 3.1 Access token

- Format: **HS256 JWT** signed with `JWT_SECRET` (at least 32 characters).
- Lifetime: **15 minutes** by default (`JWT_ACCESS_TTL_SECONDS=900`).
- Contents: `sub` (user identifier), `email`, `type: "access"`, `iat`, `exp`,
  `jti`. No secret or sensitive data in the token.
- Strict verification: signature, algorithm, type, expiration. A token that is
  malformed, expired, signed with another secret or modified is rejected.
- An access token **cannot be revoked** individually: it expires quickly. This
  is the accepted trade-off of a short token. The session is revoked on the
  refresh side.

### 3.2 Refresh token

- Format: random opaque string of **256 bits** (base64url), not a JWT.
- Storage: only its **SHA-256** is in the database. A database leak does not
  give a usable session.
- Lifetime: **30 days** by default (`JWT_REFRESH_TTL_SECONDS=2592000`).
- **Rotation**: each refresh creates a new token, revokes the old one and stores
  them under the same `family_id`. The update is atomic
  (`UPDATE ... WHERE revoked_at IS NULL`): two concurrent rotations cannot
  produce two valid sessions.
- **Reuse detection**: if an already-rotated token is presented, the whole family
  is revoked and the API returns `401`. This is the signal of a stolen token.
- **Logout**: the presented refresh token revokes its entire family.

### 3.3 What this does not do

- No immediate revocation of access tokens already issued (they live at most 15
  minutes).
- No distributed revocation list: a single database, a single process.
- No automatic cleanup of expired tokens yet: the rows accumulate. A scheduled
  job is to be added when the volume justifies it.

---

## 4. Authorization and multi-tenant isolation

### 4.1 Model

- A **workspace** is the tenant. It has an owner (`owner_id`) and **members**
  (`workspace_members`) with a role: `owner` or `member`.
- A task belongs to a workspace (`tasks.workspace_id`) and is readable only
  within that workspace.
- Every workspace or task route goes through **two guards**:
  1. `JwtAuthGuard`: valid access token, user still existing;
  2. `WorkspaceAccessGuard`: the `:workspaceId` parameter corresponds to a real
     membership. Owner actions require `role = owner`.

### 4.2 Chosen response codes

| Situation | Response | Reason |
|---|---|---|
| No token / invalid token | `401` | authentication is required |
| Unknown workspace **or** not a member | `404` | the existence of a workspace is not revealed |
| Member, but action reserved for the owner | `403` | the user knows they are a member, but does not have permission |
| Task from another workspace | `404` | same reason as for the workspace |
| Duplicate email / member | `409` | state conflict |

### 4.3 Defense in depth

The guard checks access, but the SQL repository **also** filters by
`workspace_id` on every read, update and delete. A guard mistake would therefore
not be enough to expose another workspace's data. The isolation tests verify this
end-to-end: two users, two workspaces, cross-reads and cross-writes refused.

---

## 5. Threats and current responses

| Threat | Response in place |
|---|---|
| Password stolen from the database | Argon2id + random salt; no password in clear text |
| Refresh token leak in the database | only a SHA-256 is stored |
| Refresh token replayed | atomic rotation + family revocation |
| Forged access token | HMAC SHA-256 signature verified in constant time |
| Access to another tenant's data | resource guards + `workspace_id` filter in SQL |
| Workspace enumeration | `404` for a non-member, not `403` |
| Email enumeration | same `401` and same hashing cost |
| Invalid input | DTO + `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`) |
| Technical detail leak | neutral `500`; detail only in the server logs |
| Secret in Git | `.env.example` only; `.env` ignored |
| SQL injection | TypeORM parameterized queries; no value concatenation |
| Over-consuming container | CPU/RAM limits, `pids_limit`, `restart: "no"` |
| Broad network access | ports on `127.0.0.1` only |

---

## 6. What is not yet covered

These points are **known** and deliberately left for a dedicated building block.
None is presented as resolved.

- **Rate limiting on login**: no rate limiting or account lockout yet. An
  attacker can try passwords in a loop (the Argon2id cost slows it down, but
  does not block it).
- **TLS / HTTPS**: not terminated in the application. In production, a proxy must
  terminate TLS; otherwise the tokens travel in clear text.
- **Email verification and password reset**: absent.
- **MFA**: absent.
- **Immediate revocation of access tokens**: no, by choice (short TTL).
- **`JWT_SECRET` secret rotation**: not tooled. A rotation invalidates all
  in-flight access tokens.
- **Cleanup of expired refresh tokens**: not scheduled.
- **Audit log**: no audit table for logins or actions.
- **PostgreSQL backup / restore**: not covered here.
- **CSRF protection**: not applicable for now, the API does not use a session
  cookie. If a cookie is added, this point becomes mandatory.
- **HTTP security headers** (HSTS, CSP, etc.): not added.
- **Dependency analysis and image scan**: to be wired up in week 6.

---

## 7. Secret management

- `JWT_SECRET` is **mandatory** and validated at startup: fewer than 32
  characters stops the application.
- `.env.example` contains only development values. They must never be used in
  production.
- Generate a real secret: `openssl rand -hex 32` (64 hexadecimal characters).
- The secret must appear neither in the logs, nor in an HTTP response, nor in the
  Docker image. The API never logs it.
- The demo PostgreSQL passwords are lab values, not production secrets.

---

## 8. Rules for the shared lab machine

- Never run a container without limits (`--cpus 2 --memory 2g`).
- Only load-test on a local instance, at low priority, with a maximum timeout.
- Stop and remove the test containers at the end (`down -v`).
- Never mount the Docker socket into the application.
- Never expose a dashboard or a database on `0.0.0.0`.

---

## 9. Evidence and verification

- Isolation tests: `test/isolation.e2e-spec.ts` (two users, two workspaces,
  `404` and `403` expected).
- Authentication tests: `test/auth.e2e-spec.ts` (hash not exposed, rotation,
  reuse, logout, `/auth/me`).
- Unit tests: `src/auth/password.spec.ts`, `src/auth/jwt.spec.ts`,
  `src/auth/refresh-token.spec.ts`.
- Cost measurement:
  [`level-0/04-auth-and-isolation.md`](../../level-0/golden-thread/04-auth-and-isolation.md)
  (figure summary).

A statement in this document without a corresponding test is an intention, not a
guarantee.
