# ADR-0002 — Server-generated Base36 short codes

- **Status**: accepted
- **Date**: 2026-11-29
- **Deciders**: you
- **Superseded by**: —

## Context

A short link must have a code that is hard to guess, short enough to be shared, and unique. It must also accept an alias chosen by the client. The planned volume is 5,000 creations per day, i.e. about 1.8 million links per year.

Codes must avoid case ambiguity: `Promo` and `promo` must not designate two different links. The API routes already occupy `/liens`, `/sante` and `/docs`.

## Decision

- Generated codes are **8 characters** in the **lowercase Base36** alphabet (`0-9a-z`), i.e. `36^8 = 2,821,109,907,456` combinations.
- Custom aliases are **4 to 12 characters**, same alphabet, and are refused if they are reserved (`liens`, `sante`, `docs`, `api`).
- Generation uses a cryptographic random source, not `Math.random`.
- Uniqueness is guaranteed by the `UNIQUE (code)` constraint in the database. On a collision, the server regenerates at most 5 times, then returns `503`.

## Alternatives considered

1. **Encoded sequential identifier** — rejected: the codes would be enumerable (`000001`, `000002`) and would reveal the volume of the service.
2. **MD5 hash of the URL in Base62** — rejected: collisions must be handled, the code is longer, and the same URL would give the same code, which prevents counting two campaigns separately.
3. **Truncated UUID** — rejected: truncation increases the collision risk and produces less readable codes.
4. **Case-sensitive Base62** — rejected: more combinations, but links that are hard to dictate and visual duplicates.

## Consequences

- **Positive**:
  - 8 characters stay short and easy to copy;
  - the lowercase alphabet avoids case confusion;
  - the code space supports years of growth with a low collision probability and an invisible retry.
- **Negative**:
  - a custom alias like `promo2026` is guessable;
  - about 41 bits of entropy for a generated code: enough against naive enumeration, not against a determined attacker without rate limiting;
  - reserved codes must be updated with each new root route.
- **Actions**:
  - add rate limiting in project 2;
  - document the reserved codes in the OpenAPI contract and in the migration;
  - measure the collision rate in production, even if it should stay close to zero.
