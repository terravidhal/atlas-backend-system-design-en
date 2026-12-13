# ADR-0002 — Authentication: server-side session or JWT token

- **Status**: proposed, to be validated by the decision-maker
- **Date**: 2026-12-05
- **Deciders**: you
- **Superseded by**: none
- **Carried over from**: none

## Context

Project B must authenticate people with an email and a password. After login,
each protected request must be able to identify the author.

Two approaches are realistic:

1. **server-side session**: an opaque identifier, stored in the database, sent in
   a cookie;
2. **JWT token**: a signed, self-contained token, verified without reading the
   database.

The choice must be written once, then respected by the following chapters. It
must not depend on fashion.

## Decision

Use a **server-side session** with a **256-bit opaque token**.

- The token is given in an `HttpOnly`, `SameSite=Lax`, `Secure` in production
  cookie, with an eight-hour expiration.
- The database stores only the SHA-256 fingerprint of the token.
- A NestJS guard reloads the session and the user on each protected request.
- The logout deletes the session row.
- The attempt limiting is also stored in the database.

This choice is **proposed, to be validated by the decision-maker**. It may be replaced by a new
ADR if the project changes constraints.

## Alternatives considered

### 1. Self-contained JWT — not retained for B05

**Strengths**

- no server state: several instances can verify the signature;
- suitable for independent services and high volume;
- can carry permissions in signed fields.

**Why it is not retained**

- immediate revocation requires a revocation list or very short tokens with a
  refresh token;
- a logout does not delete the token on the server side;
- signature verification and key management are additional concepts for a
  beginner;
- a poorly stored token on the browser side can be stolen more easily than an
  `HttpOnly` cookie.

### 2. Passport and `@nestjs/passport` — not retained for B05

**Strengths**

- standardized strategies, rich documentation;
- simple integration of external providers.

**Why it is not retained**

- the chapter wants to show the mechanism from scratch: read a cookie, verify a
  password, open a session;
- Passport adds a layer of abstraction before the student has seen the
  mechanism;
- a later chapter can introduce it as a tool, once the operation is understood.

## Consequences

### Positive

- immediate revocation and real logout;
- a single storage concept: a PostgreSQL table;
- the token in the database is not reusable if it is copied;
- the code remains readable without an authentication dependency.

### Negative

- the session depends on shared storage to work on several instances;
- each protected request does an additional read;
- the expired sessions must be cleaned up;
- the cookie requires understanding `HttpOnly`, `Secure` and `SameSite`.

### Actions

1. B05 adds a migration for `session_utilisateur` and
   `tentative_connexion`.
2. B05 adds a guard exported by `AuthModule`.
3. The following chapters reuse the guard to protect their routes.
4. A change of mechanism will go through a new ADR.

## References

Consulted on December 5, 2026.

- OWASP — Session Management Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html>
- OWASP — Authentication Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html>
- OWASP ASVS 5.0.0: <https://asvs.owasp.org/>
- NestJS — Guards: <https://docs.nestjs.com/guards>
- NestJS — Authentication: <https://docs.nestjs.com/security/authentication>
- RFC 9457 — Problem Details for HTTP APIs:
  <https://www.rfc-editor.org/rfc/rfc9457.html>
