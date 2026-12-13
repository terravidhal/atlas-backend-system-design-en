# Authentication from scratch — password, session and guard

> **Date**: December 5, 2026.
> **Goal**: explain how an API verifies a password, opens a session, protects a
> route and closes the session, without Passport and without a JWT token. All
> the decisions are proposed, to be validated by the decision-maker.

## 1. Authenticating is not authorizing

Two questions are often different:

- **Authentication**: "who are you?". We verify an email and a password, then
  open a session.
- **Authorization**: "are you allowed?". We check a role or an ownership. This
  topic arrives in B10.

B05 handles the first question. A protected route responds only if a valid
session accompanies the request. The role and the permissions remain for later.

```mermaid
flowchart LR
    A["Inscription<br/>B03"] --> B["Connexion<br/>email + mot de passe"]
    B --> C{"Mot de passe<br/>correct ?"}
    C -->|non| D["401<br/>message générique"]
    C -->|oui| E["Créer une session<br/>en base"]
    E --> F["Cookie HttpOnly<br/>avec le jeton"]
    F --> G["Route protégée<br/>garde NestJS"]
    G --> H["Déconnexion<br/>supprimer la session"]
```

## 2. Verify the password

At sign-up, B03 stored an Argon2id fingerprint. At sign-in, we do not "decrypt"
anything: we recompute the fingerprint of the provided password with the same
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
    A->>A: normaliser l'email
    A->>A: compter les échecs récents
    alt trop d'échecs
        A-->>C: 429 Trop de tentatives
    else sous le seuil
        A->>U: trouverDetailParEmail(email)
        alt compte inconnu
            A->>H: verifierFactice(mot_de_passe)
        else compte connu
            A->>H: verifier(hash, mot_de_passe)
        end
        alt échec ou compte suspendu
            A->>A: enregistrer un échec
            A-->>C: 401 Identifiants invalides
        else succès
            A->>S: creer(utilisateur_id, hash du jeton, expiration)
            A-->>C: 201 + Set-Cookie
        end
    end
```

### Why a fake fingerprint for an unknown email

If the API responded immediately for an unknown email and slowly for a known
email, an attacker could guess the existence of an account by measuring the
time. We therefore verify a password against a fake fingerprint, computed once
per process. The cost resembles a real verification.

It is not perfect protection: network latency varies. It is one more barrier,
not the only one.

## 3. Server session or JWT token

Two broad families exist.

| Criterion | Server session (B05 choice) | Self-contained JWT token |
|---|---|---|
| Where the state lives | in the database or a server cache | in the token itself |
| Immediate revocation | yes: we delete the row | no: a revocation list or a short lifetime is needed |
| Sign-out | deletes the session | deletes the token on the client, not on the server |
| Size | small opaque identifier | larger, contains permissions |
| Token leak | revocable in one call | usable until expiration |
| Scaling | requires shared storage | stateless, simpler to distribute |
| Main risk | cookie theft, CSRF | token theft, bad signature verification |

B05 chooses the **server session** for a pedagogical and concrete reason: we can
explain revocation, sign-out and expiration with a simple PostgreSQL table. For
this project, immediate revocation matters more than stateless scaling.

JWT is not bad. It is another trade-off. If the project had to serve millions of
requests spread over several machines without shared cache, a short token with
refresh token rotation would be more suitable. The choice should then be
written in a new ADR.

```mermaid
flowchart TD
    A["Besoin : se connecter"] --> B{"Révocation immédiate<br/>indispensable ?"}
    B -->|oui| C["Session serveur<br/>choix B05"]
    B -->|non| D{"Plusieurs services<br/>sans stockage partagé ?"}
    D -->|oui| E["Jeton court<br/>+ refresh token"]
    D -->|non| C
```

### What OWASP says

The OWASP Session Management Cheat Sheet recommends in particular:

- a session identifier with high entropy, at least 128 bits;
- an `HttpOnly` cookie, `Secure` in production and a suitable `SameSite`;
- an expiration, an invalidation on sign-out and a new identifier on sign-in
  (no session fixation);
- never a session identifier in a URL.

OWASP ASVS 5.0.0 groups these rules in chapters **V2 (Authentication)** and
**V3 (Session Management)**. This chapter cites these two chapters without
inventing a precise clause number.

## 4. The token and the cookie

The token is a random value of **256 bits**, produced by
`crypto.randomBytes(32)` and encoded in `base64url`. It is given to the client in
a cookie named `session`.

The database does **not** store the token in clear text: it stores its SHA-256
fingerprint. If the database is copied, the attacker cannot replay the tokens. A
SHA-256 hash is enough here: the token is already random and high-entropy,
unlike a password.

```mermaid
flowchart LR
    A["randomBytes(32)"] --> B["Jeton en clair<br/>dans le cookie"]
    A --> C["SHA-256"]
    C --> D["jeton_hash<br/>en base"]
    B --> E["Le navigateur le renvoie"]
    E --> F["La garde recalcule SHA-256"]
    F --> D
```

### The cookie attributes

| Attribute | B05 value | Why |
|---|---|---|
| `HttpOnly` | yes | JavaScript cannot read the token; an XSS flaw is not enough to steal it |
| `Secure` | yes in production | the cookie only travels over HTTPS |
| `SameSite` | `Lax` | the cookie does not accompany a POST request from another site |
| `Path` | `/` | the cookie serves all the API routes |
| `Expires` | session end date | the browser forgets the cookie after expiration |

`SameSite=Lax` reduces the CSRF risk, but does not remove it for all browsers
and all cases. An application that accepts cross-site forms must add a CSRF
token or require a custom header. B05 does not yet do this and says so clearly.

## 5. The NestJS guard

A guard (`CanActivate`) decides whether a route may run. It runs before the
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
    alt cookie absent
        G-->>C: 401 Authentification requise
    else cookie présent
        G->>A: validerSession(jeton)
        A->>S: trouverParJetonHash(SHA-256(jeton))
        alt session absente ou expirée
            A-->>G: null
            G-->>C: 401 Authentification requise
        else session valide
            A->>U: trouverVueParId(utilisateur_id)
            U-->>A: utilisateur public
            A-->>G: SessionActive
            G->>G: requete.sessionActive = session
            G->>CT: la route s'exécute
            CT-->>C: 200 + données
        end
    end
```

Important points:

- the guard does not check the role: that is B10;
- it reloads the user so that a suspension takes effect immediately;
- it deletes an expired session in passing;
- it never reads the clear-text token from the database.

## 6. Sign-out

`DELETE /sessions` deletes the session row, then clears the cookie. The same
token no longer works, even if someone copied it before signing out.

A sign-out that only cleared the cookie in the browser would not be a real
sign-out: a stolen token would remain valid until expiration.

## 7. Limit the sign-in attempts

Without a limit, an attacker can try thousands of passwords. B05 applies a simple
limit:

- window of **15 minutes**;
- at most **5 failures** for the same normalized email;
- beyond that, a `429` response with an extension field
  `retry_after_secondes`.

The counting key is a SHA-256 fingerprint of the email, not the clear-text
email. Thus, the attempts table does not reveal which emails were tried.

```mermaid
flowchart TD
    A["Tentative de connexion"] --> B["Compter les échecs<br/>des 15 dernières minutes"]
    B --> C{"5 échecs ou plus ?"}
    C -->|oui| D["429 Trop de tentatives"]
    C -->|non| E["Vérifier le mot de passe"]
    E --> F{"Correct ?"}
    F -->|non| G["Enregistrer un échec<br/>401 générique"]
    F -->|oui| H["Effacer les échecs<br/>créer la session"]
```

Known limits:

- counting is done per email, not per IP address. An attacker who changes email
  is not slowed down. In production, we add a limit per IP or per client
  fingerprint at the level of a reverse proxy;
- two simultaneous requests can pass just under the threshold. A production
  system would use an atomic counter in a shared cache;
- no automatic cleanup of old rows is done. A scheduled job can take care of it
  later.

## 8. Do not reveal whether the email exists

All sign-in failures return the same `401`:

```json
{
  "type": "https://exemple.test/problem/identifiants-invalides",
  "title": "Identifiants invalides",
  "status": 401,
  "detail": "Email ou mot de passe incorrect.",
  "instance": "/sessions"
}
```

The text never says "this email does not exist" nor "this password is wrong". A
suspended account receives the same message. The response time is equalized by
a fake verification.

This is a rule of the OWASP Authentication Cheat Sheet: authentication error
messages must be generic.

## 9. What B05 does not do yet

- no password reset;
- no email verification by link;
- no second factor (MFA);
- no token rotation on each request;
- no CSRF token for cross-site forms;
- no limit per IP address;
- no scheduled cleanup of expired sessions;
- no permissions by role (B10).

These topics are not forgotten: they are outside the scope of this chapter.

## 10. Mistakes to avoid

| Mistake | Why it is dangerous |
|---|---|
| store the token in clear text | a copy of the database gives usable sessions |
| put the token in the URL | it ends up in the logs, the history and the referrers |
| cookie without `HttpOnly` | an XSS flaw can read the token |
| `Secure` cookie missing in production | the token travels in clear text over the network |
| "unknown email" message | allows enumerating the accounts |
| session never deleted on sign-out | a stolen token stays valid |
| infinite session duration | a cookie theft becomes permanent |
| session identifier reused after sign-in | risk of session fixation |
| compare passwords with `===` | does not verify the Argon2id fingerprint |
| log the body of `/sessions` | the password ends up in the logs |

## 11. Sources

Consulted on December 5, 2026.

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
