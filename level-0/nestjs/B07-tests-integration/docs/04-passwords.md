# Passwords — hashing and the choice of Argon2id

> **Date**: December 5, 2026.
> **Goal**: explain why and how a password is transformed before being stored,
> and justify the choice of Argon2id for project B.

## 1. The problem

A password is a secret shared between the person and the service. If the
database is copied by an attacker, a password stored in plaintext is immediately
usable. It also allows trying the same password on other services, because many
people reuse it.

The project rule is simple: **the plaintext password is never written to the
database, nor to a log, nor to an HTTP response**.

## 2. Hashing is not encrypting

| Operation | What it does | Reversible? | Use |
|---|---|---|---|
| Encryption | transforms a message with a key | yes, with the key | protect data that must be read back |
| Hashing | transforms a message into a fixed-size fingerprint | no, in practice | verify a password |

To verify a password, we do not "decrypt" the hash. We recompute the hash of the
supplied password, with the same salt and the same parameters, then compare the
two fingerprints.

```mermaid
flowchart LR
    A["Plaintext password"] --> B["Argon2id<br/>+ random salt"]
    B --> C["Hash stored in the database"]
    D["Password entered<br/>later"] --> E["Argon2id<br/>+ same salt"]
    E --> F["Recomputed hash"]
    C --> G{"Are the two hashes<br/>equal?"}
    F --> G
    G -->|yes| H["Access granted"]
    G -->|no| I["Access denied"]
```

In B03, we learn to produce the hash. In B05, we learn to verify it with
`argon2.verify`, then to open a session. We also verify a fake hash
when the email is unknown, so that the response time does not reveal
the existence of an account.

## 3. Why a salt

A salt is a random value added to the password before hashing. It is stored
next to the hash, often in the same string. Its purpose is not to be secret: it
prevents two people with the same password from getting the same hash.

Without a salt, an attacker can precompute the hashes of the most common
passwords in a large table (a "rainbow table") and compare them against the whole
database at once. With a different salt per account, this precomputation becomes
useless.

Argon2 generates a random salt itself on each call. That is why hashing the same
string twice gives two different hashes.

## 4. Why Argon2id rather than bcrypt

Both are good algorithms. The choice depends on verifiable constraints, not on
fashion.

| Criterion | Argon2id | bcrypt |
|---|---|---|
| OWASP recommendation | first choice | acceptable, after Argon2id and scrypt |
| Adjustable memory cost | yes | no |
| Resistance to GPU attacks | strong thanks to memory | medium |
| Resistance to side-channel attacks | designed for | partial |
| Length limit | no practical limit | 72 bytes, truncated beyond |
| Standard output | `$argon2id$...` | `$2b$...` |
| Chosen library | `argon2@0.45.2` | — |

Two reasons decided the project:

1. **Memory is a security lever.** Argon2id lets you require an
   amount of memory per attempt. An attacker testing billions of
   passwords must therefore pay that memory for each try, which strongly reduces
   the value of a GPU farm.
2. **The 72-byte limit of bcrypt.** It is not blocking for ordinary
   passwords, but it forces you to explain a silent truncation.
   Argon2id avoids this subtlety in a course for beginners.

bcrypt remains a defensible choice. If a team imposes bcrypt, we use a work
factor of at least 10 and document the 72-byte limit. We do not
mix several algorithms without reason.

## 5. The chosen parameters

The OWASP Password Storage Cheat Sheet recommends Argon2id with, at minimum,
one of these configurations:

- 19 MiB of memory, 2 passes, 1 thread; or
- 46 MiB of memory, 1 pass, 1 thread.

The project keeps the first, lighter in memory for a small machine:

```ts
{
  type: argon2.argon2id,
  memoryCost: 19456, // 19 MiB
  timeCost: 2,       // two passes
  parallelism: 1,    // one thread
}
```

These values are written in the code, not left to the package defaults. A
parameter change thus becomes a visible decision, to document and to test.

The produced hash looks like this:

```text
$argon2id$v=19$m=19456,t=2,p=1$<sel>$<empreinte>
```

- `v=19`: Argon2 version;
- `m`, `t`, `p`: memory, passes and parallelism;
- the salt and the fingerprint follow, encoded in base64.

The salt is not secret. The parameters are not either. The password, for its
part, must never appear.

## 6. Password rules

The project applies simple rules, compatible with the recommendations of
NIST SP 800-63B-4:

- minimum length of **12 characters** (NIST requires at least 8 and
  recommends more; 12 is a choice of this course);
- maximum length of **200 characters**, to avoid a denial of service on
  an absurd input;
- no imposed composition rule (uppercase, digit, symbol): they
  often push toward predictable passwords;
- no truncation of the password;
- comparison and hashing on the server side only.

In production, we also add a list of compromised or too common passwords. The
limiting of the number of attempts, for its part, is handled in B05:
five failures per email and per fifteen-minute window, then a `429` response.
The list of compromised passwords remains a later topic.

## 7. What the code does and does not do

**What it does:**

- validates the DTO before calling the service;
- normalizes the email, not the password;
- hashes the password with Argon2id at registration;
- verifies a password at login with `argon2.verify`;
- verifies a fake hash when the email is unknown;
- passes only the hash to the repository;
- never returns the hash in the HTTP response.

**What it does not do yet:**

- reset a forgotten password;
- check the password against a list of known leaks (production);
- enforce a second factor (MFA).

## 8. Errors to avoid

| Error | Why it is dangerous |
|---|---|
| store the password in plaintext | a copy of the database gives all the accounts |
| use MD5 or SHA-1 | too fast, broken for passwords |
| hash without a salt | rainbow tables become useful again |
| use a fixed salt for everyone | the precomputation becomes shared again |
| lower the parameters "to go faster" | the attack cost drops too |
| log the request body | the password ends up in the logs |
| return the hash in the API | it becomes a target in its own right |

## 9. Sources

Consulted on December 5, 2026.

- OWASP — Password Storage Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html>
- OWASP — Authentication Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html>
- OWASP ASVS 5.0.0: <https://asvs.owasp.org/>
- NIST SP 800-63B-4 — Digital Identity Guidelines:
  <https://csrc.nist.gov/pubs/sp/800/63/B/4/final>
- RFC 9106 — Argon2 Memory-Hard Function:
  <https://www.rfc-editor.org/rfc/rfc9106.html>
- Argon2 — reference repository:
  <https://github.com/P-H-C/phc-winner-argon2>
- `argon2` — npm package: <https://www.npmjs.com/package/argon2>
- Node.js — `crypto.scrypt`:
  <https://nodejs.org/api/crypto.html#cryptoscryptpassword-salt-keylen-options-callback>
