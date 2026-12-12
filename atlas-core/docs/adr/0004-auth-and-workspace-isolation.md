# ADR-0004 — Argon2id, short-lived JWT and per-workspace isolation

- **Status**: accepted
- **Date**: 2026-12-08
- **Decision maker**: you
- **Superseded by**: —

## Context

Until week 4, the API was public: tasks had neither an account nor a tenant.
Before opening the API, we need accounts, sessions and a guarantee that a user
does not read another user's data. The lab machine is shared and the application
remains a modular monolith.

## Decision

1. **Passwords**: Argon2id via `node:crypto` (Node 24.7+), default OWASP
   parameters (`m=19456`, `t=2`, `p=1`), random salt, PHC encoding.
2. **Sessions**: HS256 access JWT of 15 minutes, plus an **opaque** 256-bit
   refresh token stored as SHA-256. Each refresh rotates within a family; reusing
   a revoked token revokes the whole family.
3. **Isolation**: a workspace is the tenant. A membership (`owner`/`member`) is
   checked by `WorkspaceAccessGuard` on every route with `:workspaceId`. The SQL
   repository also filters by `workspace_id`.
4. **Rejections**: `401` without a token, `404` for a non-member, `403` for a
   member without the required role.

## Alternatives considered

1. **bcrypt** — solid, but Argon2id is the current OWASP choice and Node's
   native module avoids an extra compiled dependency.
2. **Long-lived JWT** — rejected: a stolen token would stay valid for days and
   would not be revocable without a blacklist.
3. **Cookie-based session** — possible, but the API is consumed by HTTP clients;
   a Bearer token is simpler here. If a cookie is introduced, CSRF protection
   becomes mandatory.
4. **Global role rather than per-workspace** — rejected: a user can be the owner
   of one workspace and a simple member of another.

## Consequences

- **Positive**: accounts and isolation proven by tests; hashing cost measured
  (~35–41 ms); revocable sessions; no third-party native dependency.
- **Negative**: Node 24.7+ required; an access token stays valid for up to 15
  minutes after a logout; login costs one Argon2id hash; expired refresh tokens
  are not yet cleaned up.
- **Exit conditions**: change algorithm or format only via a new ADR, with a
  measurement and a migration of the hashes/tokens.
