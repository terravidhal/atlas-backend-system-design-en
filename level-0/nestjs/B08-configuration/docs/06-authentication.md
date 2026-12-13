# Authentication from scratch — password, session and guard

> **Date**: 5 December 2026.
> **Goal**: explain how an API verifies a password, opens a session, protects a
> route and closes the session, without Passport and without a JWT token. All the
> decisions are proposals, for you to validate.

## 1. Authenticating is not authorizing

Two questions are often different:

- **Authentication**: "who are you?". We verify an email and a password, then
  open a session.
- **Authorization**: "are you allowed?". We check a role or an ownership. This
  topic arrives in B10.

B05 handles the first question. A protected route responds only if a valid session
accompanies the request. The role and permissions remain for later.

```mermaid
flowchart LR
    A["Sign-up<br/>B03"] --> B["Login<br/>email + password"]
    B --> C{"Password<br/>correct?"}
    C -->|no| D["401<br/>generic message"]
    C -->|yes| E["Create a session<br/>in the database"]
    E --> F["HttpOnly cookie<br/>with the token"]
    F --> G["Protected route<br/>NestJS guard"]
    G --> H["Logout<br/>delete the session"]
```

## 2. Verifying the password

At sign-up, B03 stored an Argon2id fingerprint. At login, we do not "decrypt"
anything: we recompute the fingerprint of the supplied password with the same
salt and the same parameters, then compare.

The `argon2` package exposes `verify`. The code treats an unreadable fingerprint
as a simple failure, not as a server outage.

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant A as AuthService
    participant U as DepotUtilisateur
    participant H as HacheurArgon2
    participant S as DepotSession

    C->>A: POST /sessions { email, mot_de_passe }
    A->>A: normalize the email
    A->>A: count recent failures
    alt too many failures
        A-->>C: 429 Too many attempts
    else below threshold
        A->>U: trouverDetailParEmail(email)
        alt unknown account
            A->>H: verifierFactice(mot_de_passe)
        else known account
            A->>H: verifier(hash, mot_de_passe)
        end
        alt failure or suspended account
            A->>A: record a failure
            A-->>C: 401 Invalid credentials
        else success
            A->>S: creer(utilisateur_id, token hash, expiration)
            A-->>C: 201 + Set-Cookie
        end
    end
```

### Why a dummy fingerprint for an unknown email

If the API answered immediately for an unknown email and slowly for a known email,
an attacker could guess the existence of an account by measuring the time. So we
verify a password against a dummy fingerprint, computed once per process. The cost
resembles a real verification.

This is not a perfect protection: network latency varies. It is one more barrier,
not the only one.

## 3. Server-side session or JWT token

There are two main families.

| Criterion | Server-side session (B05's choice) | Self-contained JWT token |
|---|---|---|
| Where the state lives | in the database or a server cache | in the token itself |
| Immediate revocation | yes: the row is deleted | no: a revocation list or a short lifetime is needed |
| Logout | deletes the session | deletes the token on the client, not on the server |
| Size | small opaque identifier | larger, carries permissions |
| Token leak | revocable in one call | usable until expiration |
| Scaling | needs shared storage | stateless, simpler to distribute |
| Main risk | cookie theft, CSRF | token theft, poor signature verification |

B05 chooses the **server-side session** for a pedagogical and concrete reason: we
can explain revocation, logout and expiration with a simple PostgreSQL table. For
this project, immediate revocation matters more than stateless scaling.

JWT is not bad. It is another trade-off. If the project had to serve millions of
requests spread over several machines without a shared cache, a short token with
refresh-token rotation would be more suitable. The choice would then have to be
written in a new ADR.

```mermaid
flowchart TD
    A["Need: to log in"] --> B{"Immediate revocation<br/>essential?"}
    B -->|yes| C["Server-side session<br/>B05 choice"]
    B -->|no| D{"Several services<br/>without shared storage?"}
    D -->|yes| E["Short token<br/>+ refresh token"]
    D -->|no| C
```

### What OWASP says

The OWASP Session Management Cheat Sheet recommends in particular:

- a session identifier with high entropy, at least 128 bits;
- an `HttpOnly` cookie, `Secure` in production and a suitable `SameSite`;
- an expiration, an invalidation at logout and a new identifier at login (no
  session fixation);
- never a session identifier in a URL.

OWASP ASVS 5.0.0 groups these rules in chapters **V2 (Authentication)** and **V3
(Session Management)**. This chapter cites these two chapters without inventing a
precise clause number.

## 4. The token and the cookie

The token is a random value of **256 bits**, produced by `crypto.randomBytes(32)`
and encoded in `base64url`. It is returned to the client in a cookie named
`session`.

The database does **not** store the token in plain text: it stores its SHA-256
fingerprint. If the database is copied, the attacker cannot replay the tokens. A
SHA-256 hash is enough here: the token is already random and high-entropy, unlike
a password.

```mermaid
flowchart LR
    A["randomBytes(32)"] --> B["Plain token<br/>in the cookie"]
    A --> C["SHA-256"]
    C --> D["jeton_hash<br/>in the database"]
    B --> E["The browser sends it back"]
    E --> F["The guard recomputes SHA-256"]
    F --> D
```

### The cookie attributes

| Attribute | B05 value | Why |
|---|---|---|
| `HttpOnly` | yes | JavaScript cannot read the token; an XSS flaw is not enough to steal it |
| `Secure` | yes in production | the cookie only travels over HTTPS |
| `SameSite` | `Lax` | the cookie does not accompany a POST request coming from another site |
| `Path` | `/` | the cookie serves all the API routes |
| `Expires` | session end date | the browser forgets the cookie after expiration |

`SameSite=Lax` reduces the risk of CSRF, but does not eliminate it for all
browsers and all cases. An application that accepts cross-site forms must add a
CSRF token or require a custom header. B05 does not do that yet and says so
clearly.

## 5. The NestJS guard

A guard (`CanActivate`) decides whether a route can run. It runs before the
controller.

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant G as GardeSession
    participant A as AuthService
    participant S as DepotSession
    participant U as DepotUtilisateur
    participant CT as AuthController

    C->>G: GET /sessions/moi + cookie
    G->>G: lireCookie("session")
    alt cookie missing
        G-->>C: 401 Authentication required
    else cookie present
        G->>A: validerSession(jeton)
        A->>S: trouverParJetonHash(SHA-256(jeton))
        alt session missing or expired
            A-->>G: null
            G-->>C: 401 Authentication required
        else valid session
            A->>U: trouverVueParId(utilisateur_id)
            U-->>A: public user
            A-->>G: SessionActive
            G->>G: requete.sessionActive = session
            G->>CT: the route runs
            CT-->>C: 200 + data
        end
    end
```

Important points:

- the guard does not check the role: that is B10;
- it reloads the user so that a suspension takes effect immediately;
- it deletes an expired session in passing;
- it never reads the plain token from the database.

## 6. Logout

`DELETE /sessions` deletes the session row, then clears the cookie. The same token
no longer works, even if someone copied it before logout.

A logout that only cleared the cookie in the browser would not be a real logout: a
stolen token would stay valid until expiration.

## 7. Limiting login attempts

Without a limit, an attacker can try thousands of passwords. B05 applies a simple
limit:

- a **15-minute** window;
- at most **5 failures** for the same normalized email;
- beyond that, a `429` response with an extension field
  `retry_after_secondes`.

The counting key is a SHA-256 fingerprint of the email, not the email in plain
text. Thus, the attempts table does not reveal which emails were tried.

```mermaid
flowchart TD
    A["Login attempt"] --> B["Count the failures<br/>of the last 15 minutes"]
    B --> C{"5 failures or more?"}
    C -->|yes| D["429 Too many attempts"]
    C -->|no| E["Verify the password"]
    E --> F{"Correct?"}
    F -->|no| G["Record a failure<br/>generic 401"]
    F -->|yes| H["Clear the failures<br/>create the session"]
```

Known limits:

- counting is done per email, not per IP address. An attacker who changes email is
  not slowed down. In production, you add a limit per IP or per client fingerprint
  at a reverse proxy;
- two simultaneous requests can pass just below the threshold. A production setup
  would use an atomic counter in a shared cache;
- no automatic cleanup of old rows is done. A scheduled job can handle it later.

## 8. Not revealing whether the email exists

All login failures return the same `401`:

```json
{
  "type": "https://exemple.test/problem/identifiants-invalides",
  "title": "Identifiants invalides",
  "status": 401,
  "detail": "Email ou mot de passe incorrect.",
  "instance": "/sessions"
}
```

The text never says "this email does not exist" or "this password is wrong". A
suspended account receives the same message. The response time is equalized by a
dummy verification.

This is a rule from the OWASP Authentication Cheat Sheet: authentication error
messages must be generic.

## 9. What B05 does not do yet

- no password reset;
- no email verification by link;
- no second factor (MFA);
- no token rotation on every request;
- no CSRF token for cross-site forms;
- no limit per IP address;
- no scheduled cleanup of expired sessions;
- no permissions by role (B10).

These topics are not forgotten: they are outside the scope of this chapter.

## 10. Errors to avoid

| Error | Why it is dangerous |
|---|---|
| storing the token in plain text | a copy of the database gives usable sessions |
| putting the token in the URL | it ends up in logs, history and referrers |
| a cookie without `HttpOnly` | an XSS flaw can read the token |
| a missing `Secure` cookie in production | the token travels in clear text over the network |
| an "unknown email" message | allows enumerating accounts |
| a session never deleted at logout | a stolen token stays valid |
| an infinite session lifetime | a cookie theft becomes permanent |
| a session identifier reused after login | risk of session fixation |
| comparing passwords with `===` | does not verify the Argon2id fingerprint |
| logging the body of `/sessions` | the password ends up in the logs |

## 11. Sources

Consulted on 5 December 2026.

- NestJS — Guards: <https://docs.nestjs.com/guards>
- NestJS — Cookies: <https://docs.nestjs.com/techniques/cookies>
- NestJS — Authentication (general overview, without Passport):
  <https://docs.nestjs.com/security/authentication>
- OWASP — Session Management Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html>
- OWASP — Authentication Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html>
- OWASP — Cross-Site Request Forgery Prevention Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html>
- OWASP ASVS 5.0.0 (chapters V2 and V3): <https://asvs.owasp.org/>
- NIST SP 800-63B-4 — Digital Identity Guidelines:
  <https://csrc.nist.gov/pubs/sp/800/63/B/4/final>
- MDN — `Set-Cookie`:
  <https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Set-Cookie>
- Node.js — `crypto`:
  <https://nodejs.org/api/crypto.html>
- RFC 9457 — Problem Details for HTTP APIs:
  <https://www.rfc-editor.org/rfc/rfc9457.html>
- TypeORM — official site (entities and decorators): <https://typeorm.io/>
