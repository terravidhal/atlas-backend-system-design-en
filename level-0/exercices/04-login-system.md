# 04 — Login system

<!-- parcours-nav:start -->
> **You are here: step 19 of 47 in the path.** Block: Exercises, exercise 04.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Level**: medium.
> **Time**: 45 minutes alone, then read the solution.
> **Method**: 01 to 10 from the [`../design/`](../design/) folder.
> **Status**: exercise and worked solution written.

---

## 1. Problem statement

A web application now has user accounts. We want a login system that:

- creates an account with an email and a password;
- logs a user in and keeps the session open for a working day;
- closes the session on logout, and lets all sessions of an account be closed;
- resists password theft, cookie theft, and serial attempts;
- does not reveal whether an email exists;
- allows resetting a forgotten password;
- can add a second verification (one-time code or physical key);
- stays usable across several devices and several API instances.

**Out of scope**: detailed role management, social-network identity federation,
billing, public profiles, messaging.

This is the topic of the exercise. It is not an implementation ready to copy:
the security choices must be reviewed and adapted to the product.

---

## 2. Questions to ask yourself (01 and 02)

### 01 — Preliminary study

| Question | Why it matters |
|---|---|
| Who logs in: a human, a service, a device? | A human can use a password manager; a service uses a key |
| What is the worst scenario: stolen account, unavailable service, false data? | It sets the security priorities |
| How many legitimate attempts per day? | A limit that is too low blocks real users |
| What does a user who loses their password do? | Recovery is an entry point as sensitive as login |
| What devices are used? | Shared computer, personal phone, old browser |
| How long should a session live? | The longer it lives, the longer a stolen token stays useful |
| What must be revocable, and in how long? | An administrator must be able to cut off an account |
| What personal data is kept? | Email, IP address, browser header, login log |
| What legal obligations apply? | Retention period, right of access, erasure |

### 02 — Minimal specifications

| Question | Example of expected answer |
|---|---|
| Mandatory function | create an account with a unique email and a strong password |
| Mandatory function | open a server-side session and set an `HttpOnly` cookie |
| Mandatory function | close the session on the server side, not only in the browser |
| Mandatory function | limit login attempts per account and per origin |
| Optional function | second verification, trusted devices |
| Optional function | passkeys, passwordless login |
| Acceptance criterion | an unknown email and a wrong password give the same response and a comparable time |
| Acceptance criterion | a stolen cookie does not survive server-side logout |
| Acceptance criterion | the 6th attempt in 15 minutes is refused with `429` |
| Constraint | password verification does not block the event loop |
| Constraint | no password data in plaintext, neither in durable memory nor in logs |
| Refusal | a self-contained JWT that cannot be revoked before its expiration |

---

## 3. Scale estimation

The values are **working assumptions**. They are used to set up the
calculations, not to describe a real system. Each assumption must be confirmed
by a measurement or a product decision.

### 3.1 Assumptions

| ID | Assumption | Chosen value | How to verify it |
|---|---|---:|---|
| H-01 | Active accounts | 20,000,000 | count the table |
| H-02 | Login attempts at peak | 200 /s | log measurement |
| H-03 | Live sessions at peak | 15,000,000 | count unexpired sessions |
| H-04 | Size of a session row | 200 bytes | measure the database |
| H-05 | Session validations at peak | 20,000 /s | API measurement |
| H-06 | Share of validations served by a cache | 95% | cache measurement |
| H-07 | Average devices per account | 2 | product decision |
| H-08 | Session duration | 8 h | security decision |
| H-09 | Argon2id verification time | 50 ms | benchmark on real hardware |
| H-10 | Argon2id memory | 19 MiB | B05 parameter, to measure |
| H-11 | Attempts allowed per window | 5 per 15 min | product decision |

### 3.2 Login load

```text
login attempts at peak = 200 /s
window duration        = 15 min = 900 s
maximum attempts stored = 200 × 900
                        = 180,000 rows
```

These 180,000 rows correspond to the worst case where all attempts fail. In
practice, we erase or aggregate old rows.

### 3.3 Cost of password hashing

```text
verifications at peak = 200 /s
time per verification = 50 ms = 0.05 s
CPU needed            = 200 × 0.05
                      = 10 seconds of CPU per second
                      = 10 cores
```

Conclusion: at 200 logins per second, about 10 cores are needed just to verify
passwords, assuming 50 ms per verification. This figure must be measured. If the
peak is higher, we do not lower the Argon2id parameters without a written
decision: we queue the verifications, limit attempts, or add machines.

### 3.4 Session storage

```text
live sessions = 15,000,000
raw size      = 15,000,000 × 200 bytes
              = 3,000,000,000 bytes
              ≈ 3 GB
with index and margin × 2 = 6 GB
```

With 2 devices per account and 20,000,000 accounts, the theoretical maximum is
40,000,000 sessions. But not all are live at the same time: the 8 h duration
limits the number. We must measure, not assume.

### 3.5 Session validations

```text
validations at peak  = 20,000 /s
served by the cache  = 20,000 × 95%
                     = 19,000 /s
database reads       = 20,000 - 19,000
                     = 1,000 /s
```

Without a cache, the database receives 20,000 reads per second. That is possible
with a well-sized replica, but it is a bottleneck to watch. The cache must be
invalidated on logout; a cache that is too long keeps a closed session open.

### 3.6 Session token entropy

A 32-byte random token is 256 bits. In base64url, each character carries 6 bits:

```text
characters = 256 / 6
           ≈ 42.7
so 43 characters
```

We store only the SHA-256 fingerprint of the token, not the token in plaintext:

```text
plaintext token size = 43 characters
fingerprint size     = 32 bytes (SHA-256)
```

Thus, a copy of the database does not allow sessions to be replayed.

### 3.7 What to measure next

| Measurement | Why |
|---|---|
| login latency p50, p95, p99 | user experience |
| real Argon2id time | size the cores |
| failure rate per account and per IP | detect an attack |
| number of live sessions | predict storage |
| session cache hit rate | tune the TTL |
| password reset rate | detect abuse |
| number of locked accounts | avoid blocking real users |

---

## 4. API

### 4.1 Public routes

| Method | Route | Role | Codes |
|---|---|---|---|
| `POST` | `/v1/accounts` | create an account | `201`, `409`, `422` |
| `POST` | `/v1/sessions` | log in | `201`, `401`, `429` |
| `DELETE` | `/v1/sessions` | log out | `204`, `401` |
| `GET` | `/v1/sessions/moi` | read the current session | `200`, `401` |
| `POST` | `/v1/password-resets` | request a reset link | `202` |
| `POST` | `/v1/password-resets/{jeton}` | choose a new password | `204`, `400` |
| `POST` | `/v1/mfa/challenges` | start a second verification | `201`, `401` |
| `POST` | `/v1/mfa/challenges/{id}` | verify a code | `200`, `401`, `429` |

The reset request always responds `202`, even if the email is unknown.
Otherwise, the API becomes a tool for testing whether accounts exist.

### 4.2 Login

Request:

```http
POST /v1/sessions
Content-Type: application/json

{
  "email": "neighbor@example.test",
  "mot_de_passe": "a long passphrase that is easy to remember"
}
```

Response:

```http
HTTP/1.1 201 Created
Set-Cookie: session=...; HttpOnly; Secure; SameSite=Lax; Path=/; Expires=...
Content-Type: application/json

{
  "utilisateur_id": "123",
  "expire_le": "2026-12-05T22:00:00Z"
}
```

The body never contains the token: it goes only in the `HttpOnly` cookie.

### 4.3 Login failure

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/problem+json

{
  "type": "https://example.test/problem/invalid-credentials",
  "title": "Invalid credentials",
  "status": 401,
  "detail": "Incorrect email or password.",
  "instance": "/v1/sessions"
}
```

The same message is sent for an unknown email, a wrong password, and a suspended
account. The `401` code and the `problem+json` format are consistent with RFC
9110 and RFC 9457.

### 4.4 Too many attempts

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 900
Content-Type: application/problem+json

{
  "type": "https://example.test/problem/too-many-attempts",
  "title": "Too many attempts",
  "status": 429,
  "detail": "Too many login attempts. Try again in 15 minutes.",
  "instance": "/v1/sessions",
  "retry_after_seconds": 900
}
```

### 4.5 Logout from all devices

| Method | Route | Role | Codes |
|---|---|---|---|
| `DELETE` | `/v1/accounts/moi/sessions` | revoke all sessions | `204`, `401` |

This route is useful after a phone is stolen or a compromise is suspected. It
requires a valid session and writes an audit event.

---

## 5. Data model

### 5.1 Accounts

```sql
CREATE TABLE utilisateurs (
  id                 bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email              text NOT NULL,
  email_normalise    text NOT NULL,
  mot_de_passe_hash  text NOT NULL,
  statut             text NOT NULL DEFAULT 'actif'
                     CHECK (statut IN ('actif', 'suspendu', 'supprime')),
  email_verifie_le   timestamptz,
  cree_le            timestamptz NOT NULL DEFAULT now(),
  modifie_le         timestamptz NOT NULL DEFAULT now(),
  UNIQUE (email_normalise)
);
```

The unique index on the normalized email protects the "one email, one account"
rule even if two requests arrive at the same time. The application must not be
content with a `SELECT` before the insert: two simultaneous logins can pass the
test and create two accounts.

### 5.2 Sessions

```sql
CREATE TABLE sessions (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  utilisateur_id bigint NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
  jeton_hash     text NOT NULL UNIQUE,
  cree_le        timestamptz NOT NULL DEFAULT now(),
  dernier_usage  timestamptz NOT NULL DEFAULT now(),
  expire_le      timestamptz NOT NULL,
  revoque_le     timestamptz,
  ip_hash        text,
  appareil       text
);

CREATE INDEX sessions_utilisateur_idx ON sessions (utilisateur_id);
CREATE INDEX sessions_expire_idx ON sessions (expire_le);
```

`ON DELETE CASCADE` is a choice: deleting an account must delete its sessions.
If the law imposes retention, we prefer anonymization and do not delete the row.

### 5.3 Login attempts

```sql
CREATE TABLE tentatives_connexion (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cle_email       text NOT NULL,
  cle_origine     text,
  reussie         boolean NOT NULL,
  tentative_le    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX tentatives_email_temps_idx
  ON tentatives_connexion (cle_email, tentative_le);
CREATE INDEX tentatives_origine_temps_idx
  ON tentatives_connexion (cle_origine, tentative_le);
```

We store a fingerprint of the email and, if needed, a fingerprint of the IP
address. A raw IP address is personal data: we must write why we keep it and for
how long.

### 5.4 Password reset

```sql
CREATE TABLE reinitialisations_mot_de_passe (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  utilisateur_id bigint NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
  jeton_hash     text NOT NULL UNIQUE,
  cree_le        timestamptz NOT NULL DEFAULT now(),
  expire_le      timestamptz NOT NULL,
  utilise_le     timestamptz
);
```

The reset token is single-use and short-lived. It is stored hashed, like a
session token.

### 5.5 Second verifications

```sql
CREATE TABLE methodes_mfa (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  utilisateur_id bigint NOT NULL REFERENCES utilisateurs(id) ON DELETE CASCADE,
  type           text NOT NULL CHECK (type IN ('totp', 'webauthn', 'code_email')),
  secret_chiffre text,
  cle_publique   text,
  cree_le        timestamptz NOT NULL DEFAULT now(),
  confirme_le    timestamptz,
  dernier_usage  timestamptz
);
```

A TOTP secret and a WebAuthn public key do not have the same sensitivity. The
TOTP secret must be encrypted at rest; the public key can stay in plaintext.

### 5.6 Audit log

```sql
CREATE TABLE audit_connexion (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  utilisateur_id bigint,
  action         text NOT NULL,
  resultat       text NOT NULL,
  ip_hash        text,
  horodatage     timestamptz NOT NULL DEFAULT now()
);
```

This log answers "who did what, when". It contains no password, no token, and no
plaintext IP address if a fingerprint is enough.

---

## 6. Architecture diagram

```mermaid
flowchart LR
    C["Browser"] -->|"HTTPS"| LB["Load balancer"]
    LB --> A1["Session API 1"]
    LB --> A2["Session API 2"]
    A1 -->|"session writes"| PG[("PostgreSQL<br/>source of truth")]
    A2 -->|"session writes"| PG
    A1 -->|"session read"| R[("Session cache<br/>short TTL")]
    A2 -->|"session read"| R
    A1 -->|"read accounts"| REP[("Replica<br/>read")]
    A2 -->|"read accounts"| REP
    A1 -->|"reset link"| Q["Notification queue"]
    A2 -->|"reset link"| Q
    Q --> MAIL["Email service"]
    A1 -->|"audit"| LOG["Audit log"]
    A2 -->|"audit"| LOG
```

### 6.1 Login path

1. The browser sends email and password on `POST /v1/sessions`.
2. The API normalizes the email and checks the attempt limit.
3. It reads the account. If the account does not exist, it still verifies a fake
   hash to spend a comparable time.
4. It verifies the password with Argon2id.
5. On success, it creates a random token, stores its fingerprint and the
   expiration date.
6. It sets the `HttpOnly` cookie and returns the identifier and the expiration.
7. On failure, it records the attempt and returns `401`.

### 6.2 Path of a protected request

1. The browser sends the cookie.
2. The API computes the token fingerprint.
3. It looks for the session in the cache, then in the database if the cache
   misses.
4. It verifies that the session is not expired or revoked, and that the account
   is active.
5. It attaches the user to the request, then calls the controller.

### 6.3 Logout

1. The API deletes the session in the database.
2. It invalidates the cache entry.
3. It clears the cookie with the same path attributes.
4. It writes an audit event.

If the cache is not invalidated, a stolen cookie can still be accepted during the
TTL. This is a trade-off to write down: short TTL, or active invalidation.

---

## 7. Choices and trade-offs

### 7.1 Server-side session or self-contained token

| Topic | Server-side session | Self-contained JWT |
|---|---|---|
| Revocation | immediate by deleting the row | difficult before expiration |
| Read | one read per request, or cache | local verification, no database |
| Size | opaque identifier | larger token |
| Theft | revocable | valid until expiration |
| Multi-service | sharing a database or a cache | sharing a public key |

Proposed choice: **opaque server-side session**, because revocation matters more
than local reading for an account application. If a service needs to verify
without calling the database, we add a shared cache, not an irrevocable JWT.

### 7.2 Argon2id or bcrypt

Argon2id is recommended by OWASP for new systems. It resists GPU and side-channel
attacks. bcrypt remains acceptable, but it has an input length limit and does not
benefit from configurable memory in the same way. We keep the B05 parameters as
long as a measurement does not show an excessive cost.

### 7.3 Cookie or `Authorization` header

| Topic | `HttpOnly` cookie | `Authorization` header |
|---|---|---|
| JavaScript access | no | yes, if the token is in browser storage |
| XSS | the token is not readable | a stolen token can be read |
| CSRF | risk to handle | no automatic cookie |
| Mobile apps | impractical | natural |
| Third-party API | impractical | natural |

Proposed choice: `HttpOnly`, `Secure`, `SameSite=Lax` cookie for the browser.
Mobile apps and services use a header with a separate API token, not the cookie.

### 7.4 Limit per account or per origin

| Topic | Limit per account | Limit per origin |
|---|---|---|
| Brute force on one account | effective | depends on many origins |
| Distributed attack | less effective | effective if the origin is reliable |
| False positives | one blocked user | several users behind the same origin |

Proposed choice: **both**. A per-account limit protects a targeted account; a
per-origin limit slows down a distributed attack. Both thresholds are to be
measured.

### 7.5 Comparison of decisions

| Topic | Proposed choice | Rejected alternative | Reason |
|---|---|---|---|
| Password storage | Argon2id | reversible encrypted password | reversible encryption leaks if the key leaks |
| Token storage | SHA-256 fingerprint | plaintext token | a copy of the database must not open sessions |
| Session | server-side, revocable | 30-day JWT | immediate revocation |
| Cookie | `HttpOnly`, `SameSite=Lax`, `Secure` | local storage | XSS and CSRF |
| Reset | short token, single use | permanent link | an old link must no longer work |
| Error message | identical for all failures | precise message | account enumeration |
| Limit | account + origin | account only | distributed attack |
| MFA | optional then mandatory for sensitive accounts | mandatory for everyone from the start | gradual adoption |

---

## 8. Security (07)

### 8.1 STRIDE threats

| Element | Threat | Response |
|---|---|---|
| Account | Impersonation through a stolen password | Argon2id, MFA, attempt detection |
| Session | Impersonation through a stolen cookie | `HttpOnly`, `Secure`, revocation, rotation |
| Email | Fake reset | short token, single use, notification |
| Origin | Fake IP through a header | trust only the known proxy |
| Login | Repudiation of an action | timestamped audit log |
| Database | Data leak | password hash, token hash, secret encryption |
| API | Denial of service | per-account and per-origin limit, bounded queue |
| Account | Privilege escalation | roles verified server-side, not in the cookie |
| User | Enumeration | identical response and time for all failures |

### 8.2 Sensitive points

- **Enumeration**: the `401` response is identical for an unknown email and a
  wrong password. The response time must also stay comparable, otherwise an
  attacker measures the difference.
- **Brute force**: the per-account and per-origin limit is applied before
  password verification. Otherwise, each attempt costs a hash.
- **Credential stuffing**: lists of stolen passwords circulate. We can check a
  password against a list of compromised passwords, without sending the full
  password to the verification service.
- **Cookie**: `HttpOnly` prevents reading by JavaScript. `SameSite=Lax` reduces
  CSRF. `Secure` forbids sending over an unencrypted connection.
- **CSRF**: for routes that modify state, we add a CSRF token or verify the
  request origin. `SameSite=Lax` is not always enough.
- **Session fixation**: we create a new token on each login and invalidate the
  old one. We never reuse an identifier provided by the client.
- **Session theft**: we can bind the session to a device fingerprint, but that
  breaks legitimate use on several devices. The choice must be written down.
- **Reset**: the token expires quickly, it is single-use, and its use closes the
  other sessions. We send a notification email.
- **Secrets**: the signing key, the TOTP secret, and the email provider keys are
  not in the code or in the repository. We store them in a secret vault and
  rotate them.
- **Log**: we never log a password, a raw token, or a cookie. We log an event
  identifier and a fingerprint.
- **Personal data**: we write the retention period of attempts and of the audit
  log. We plan for erasure or anonymization.

### 8.3 Negative tests

| Test | Expected result |
|---|---|
| Unknown email and any password | `401`, same message, comparable time |
| Wrong password on an existing account | `401`, same message |
| 6th attempt in 15 minutes | `429` with `Retry-After` |
| 100 attempts from 100 origins | the per-account limit holds |
| Cookie after logout | `401` |
| Cookie modified by one character | `401` |
| Expired session | `401`, row deleted |
| Suspended account with a valid session | `401`, session deleted |
| Reused reset link | `400` |
| Expired reset link | `400` |
| Login with a 1-character password | `422` |
| SQL injection in the email | no effect, parameterized query |

---

## 9. Link with our code

Chapter B05 of `nestjs` already contains a good part of this system. We
read it before answering, then compare.

| Topic | File | What we find there |
|---|---|---|
| Hashing | [`../nestjs/B05-authentification/src/utilisateurs/infrastructure/hacheur-argon2.ts:15`](../nestjs/B05-authentification/src/utilisateurs/infrastructure/hacheur-argon2.ts) | Argon2id, 19 MiB, two passes |
| Fake hash | [`.../hacheur-argon2.ts:33`](../nestjs/B05-authentification/src/utilisateurs/infrastructure/hacheur-argon2.ts) | same time for an unknown email |
| Session duration | [`../nestjs/B05-authentification/src/auth/auth.service.ts:33`](../nestjs/B05-authentification/src/auth/auth.service.ts) | 8 hours |
| Attempt limit | [`.../auth.service.ts:36`](../nestjs/B05-authentification/src/auth/auth.service.ts) | 15-minute window, 5 attempts |
| Counting before verification | [`.../auth.service.ts:67`](../nestjs/B05-authentification/src/auth/auth.service.ts) | the limit is checked before Argon2id |
| Recording a failure | [`.../auth.service.ts:89`](../nestjs/B05-authentification/src/auth/auth.service.ts) | one row per failure |
| Reset after success | [`.../auth.service.ts:93`](../nestjs/B05-authentification/src/auth/auth.service.ts) | the counter starts from zero |
| Session validation | [`.../auth.service.ts:117`](../nestjs/B05-authentification/src/auth/auth.service.ts) | session read on each request |
| `Retry-After` delay | [`.../auth.service.ts:180`](../nestjs/B05-authentification/src/auth/auth.service.ts) | delay computation |
| 32-byte token | [`.../auth/infrastructure/generateur-jeton.ts:6`](../nestjs/B05-authentification/src/auth/infrastructure/generateur-jeton.ts) | 256 random bits |
| Cookie | [`.../auth/infrastructure/cookies.ts:54`](../nestjs/B05-authentification/src/auth/infrastructure/cookies.ts) | `HttpOnly`, `SameSite=Lax`, `Secure` in production |
| Session table | [`.../base-de-donnees/entites/session-utilisateur.entity.ts:11`](../nestjs/B05-authentification/src/base-de-donnees/entites/session-utilisateur.entity.ts) | unique token fingerprint |
| Attempt table | [`.../base-de-donnees/entites/tentative-connexion.entity.ts:12`](../nestjs/B05-authentification/src/base-de-donnees/entites/tentative-connexion.entity.ts) | one row per failure, hashed email |

What B05 does not yet do, and what the exercise adds:

- the per-IP-address limit in addition to the per-email limit;
- the session cache and its invalidation on logout;
- password reset;
- the second verification;
- the revocation of all sessions;
- session rotation on login;
- the scheduled cleanup of old sessions and attempts;
- the measurement of Argon2id time on real hardware.

The link with B05 is deliberately precise: we do not claim that a building block
exists if it does not. The gaps are written down, not hidden.

---

## 10. Solution

### 10.1 Answer in ten points

1. **Need**: authenticate a human, keep a revocable session, resist theft and
   serial attempts, without revealing the existence of an account.
2. **Scale**: 200 logins/s at peak, 15,000,000 live sessions, 20,000
   validations/s. With 50 ms per verification, 200 logins/s cost about 10 cores.
3. **Storage**: 15,000,000 × 200 bytes ≈ 3 GB, 6 GB with indexes. The token is
   32 bytes; we store its SHA-256 fingerprint.
4. **Password**: Argon2id with the B05 parameters, random salt per account, fake
   hash for unknown emails.
5. **Session**: opaque random token, fingerprint in the database, `HttpOnly`,
   `Secure`, `SameSite=Lax` cookie, 8 h duration, immediate revocation.
6. **API**: `POST /v1/sessions`, `DELETE /v1/sessions`, `GET /v1/sessions/moi`,
   reset, MFA. `problem+json` errors, `429` with `Retry-After`.
7. **Data**: accounts, sessions, attempts, resets, MFA methods, audit. Uniqueness
   constraints and indexes on dates.
8. **Limit**: per account and per origin, applied before hashing. Attempt
   storage is purged after the useful window.
9. **Security**: identical responses and times, CSRF, session rotation, reset
   notification, secrets outside the code, log without secrets.
10. **Measurement**: latency, Argon2id time, failure rate, live sessions, cache
    hit rate, resets.

### 10.2 What sets a good answer apart

- It distinguishes **authentication** (who are you?) and **session** (how do you
  prove it on each request?).
- It explains revocation, not only token creation.
- It addresses enumeration and response time, not only the message.
- It chooses a per-account limit **and** a per-origin limit.
- It names the CPU cost of hashing.
- It says what happens if the session cache is behind.

### 10.3 Common mistakes

| Mistake | Correction |
|---|---|
| Storing the encrypted password | one-way Argon2id hash |
| Storing the session token in plaintext | store a fingerprint |
| 30-day JWT without revocation | server-side session or revocation list |
| "Unknown email" message | single message for all failures |
| Verifying the password before the limit | count first, hash afterwards |
| Cookie without `HttpOnly` | the token becomes readable by XSS |
| `SameSite=None` without reason | prefer `Lax` or `Strict` |
| Logout that only clears the cookie | delete the session in the database |
| Reset with a permanent link | short, single-use token |
| Per-email limit only | add a per-origin limit |
| Logging the cookie or the password | log an event identifier |

---

## 11. Three interview questions with answers

### Question 1 — Server-side session or JWT?

**Answer.** I choose according to the need for revocation. A server-side session
stores an opaque identifier and allows closing a device immediately: logout
deletes the row, and the next request is refused. A self-contained JWT avoids a
read on each request, but it stays valid until its expiration, unless I add a
revocation list or very short tokens with refresh. For an account application, I
prefer a server-side session, with a shared cache for reading. If several
services must verify without calling the database, I use a session cache, not a
long-lived JWT.

### Question 2 — How do you prevent guessing whether an email exists?

**Answer.** I return the same code and the same message for an unknown email, a
wrong password, and a suspended account. I also pay attention to time: if the
account does not exist, I verify a fake hash to spend a time comparable to a real
verification. I limit attempts per account and per origin. For reset, I always
respond `202` and send an email only if the account exists. Finally, I do not put
a visible difference in the headers or in the response size.

### Question 3 — What do you do if a session cookie is stolen?

**Answer.** First, I can revoke the session server-side: the row is deleted or
marked revoked, and the cache is invalidated. Then, I plan for session rotation
on each login and, if possible, on each privilege change. I limit the lifetime
and add abnormal-usage detection, for example a change of device or origin. For
sensitive accounts, I require a second verification. Finally, I provide a "close
all my sessions" route and a notification to the user. The `HttpOnly` and
`Secure` cookie reduces the risk of theft, but does not eliminate it.

---

## 12. Readings (links checked on December 5, 2026)

| Source | Link | Why read it |
|---|---|---|
| OWASP — Authentication Cheat Sheet | <https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html> | basic login rules |
| OWASP — Password Storage Cheat Sheet | <https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html> | Argon2id and parameters |
| OWASP — Session Management Cheat Sheet | <https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html> | cookie, expiration, revocation |
| OWASP — CSRF Prevention Cheat Sheet | <https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html> | protect routes that modify state |
| OWASP — Credential Stuffing Prevention | <https://cheatsheetseries.owasp.org/cheatsheets/Credential_Stuffing_Prevention_Cheat_Sheet.html> | lists of stolen passwords |
| OWASP ASVS | <https://asvs.owasp.org/> | security verification checklist |
| NIST SP 800-63B | <https://pages.nist.gov/800-63-4/sp800-63b.html> | authentication and secret management |
| RFC 9106 — Argon2 | <https://www.rfc-editor.org/rfc/rfc9106.html> | how Argon2 works |
| RFC 6265 — HTTP State Management | <https://www.rfc-editor.org/rfc/rfc6265.html> | cookies |
| RFC 9110 — HTTP Semantics | <https://www.rfc-editor.org/rfc/rfc9110.html> | `401`, `429` codes |
| RFC 9457 — Problem Details | <https://www.rfc-editor.org/rfc/rfc9457.html> | error format |
| MDN — Set-Cookie | <https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie> | cookie attributes |
| W3C — Web Authentication Level 3 | <https://www.w3.org/TR/webauthn-3/> | physical keys and passkeys |
| CWE-307 | <https://cwe.mitre.org/data/definitions/307.html> | excessive authentication attempts |
| PostgreSQL — Transaction Isolation | <https://www.postgresql.org/docs/current/transaction-iso.html> | two simultaneous creations |
| Awesome System Design Resources | <https://github.com/ashishps1/awesome-system-design-resources> | index of ideas, no copying |

<!-- parcours-nav-footer:start -->
---

**Previous step:** [03 — Distributed cache](03-distributed-cache.md) · **Next step:** [05 — Notification service](05-notification-service.md)
<!-- parcours-nav-footer:end -->
