# ADR-0002 — Authentication: server-side session or JWT token

- **Status**: proposed, for you to validate
- **Date**: 2026-12-05
- **Decision-makers**: you
- **Superseded by**: none
- **Based on**: none

## Context

Project B must authenticate people with an email and a password. After login,
every protected request must be able to identify its author.

Two approaches are realistic:

1. **server-side session**: an opaque identifier, stored in the database, sent in
   a cookie;
2. **JWT token**: a signed, self-contained token, verified without a database
   read.

The choice must be written once, then respected by the following chapters. It
must not depend on fashion.

## Decision

Use a **server-side session** with an **opaque 256-bit token**.

- The token is returned in a cookie that is `HttpOnly`, `SameSite=Lax`, `Secure`
  in production, with an expiration of eight hours.
- The database stores only the SHA-256 hash of the token.
- A NestJS guard reloads the session and the user on every protected request.
- Logout deletes the session row.
- Rate limiting of login attempts is also stored in the database.

This choice is **proposed, for you to validate**. It may be replaced by a new ADR
if the project's constraints change.

## Alternatives considered

### 1. Self-contained JWT — not chosen for B05

**Strengths**

- no server state: several instances can verify the signature;
- suited to independent services and high volume;
- can carry permissions in signed fields.

**Why it is not chosen**

- immediate revocation requires a revocation list or very short tokens with a
  refresh token;
- logout does not delete the token on the server;
- signature verification and key management are extra concepts for a beginner;
- a token poorly stored in the browser can be stolen more easily than an
  `HttpOnly` cookie.

### 2. Passport and `@nestjs/passport` — not chosen for B05

**Strengths**

- standardized strategies, rich documentation;
- simple integration of external providers.

**Why it is not chosen**

- the chapter wants to show the mechanism from scratch: reading a cookie,
  verifying a password, opening a session;
- Passport adds a layer of abstraction before the student has seen the
  mechanism;
- a later chapter can introduce it as a tool, once the operation is understood.

## Consequences

### Positive

- immediate revocation and real logout;
- a single storage concept: a PostgreSQL table;
- the token in the database is not reusable if copied;
- the code stays readable without an authentication dependency.

### Negative

- the session depends on shared storage to work across several instances;
- every protected request performs an extra read;
- expired sessions must be cleaned up;
- the cookie forces you to understand `HttpOnly`, `Secure` and `SameSite`.

### Actions

1. B05 adds a migration for `session_utilisateur` and `tentative_connexion`.
2. B05 adds a guard exported by `AuthModule`.
3. The following chapters reuse the guard to protect their routes.
4. A change of mechanism will go through a new ADR.

## References

Consulted on 5 December 2026.

- OWASP — Session Management Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html>
- OWASP — Authentication Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html>
- OWASP ASVS 5.0.0: <https://asvs.owasp.org/>
- NestJS — Guards: <https://docs.nestjs.com/guards>
- NestJS — Authentication: <https://docs.nestjs.com/security/authentication>
- RFC 9457 — Problem Details for HTTP APIs:
  <https://www.rfc-editor.org/rfc/rfc9457.html>
