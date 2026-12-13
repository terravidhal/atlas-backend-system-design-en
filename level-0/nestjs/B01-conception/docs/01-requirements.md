# Requirements — Equipment lending between neighbours

> **Status**: proposal, to be validated by the decision-maker.
> **Date**: 4 December 2026.
> **Rule**: a requirement without a measurable target is a wish. Targets that
> are not yet measured are marked « to be defined after baseline ».

## 1. Context

- **Problem**: loans between neighbours are decided by messages; dates get lost,
  two people may believe they have the same item, and nobody keeps the history.
- **Users**: neighbours who lend or borrow equipment, a moderator and an
  administrator.
- **Included scope**: accounts, catalog, requests, acceptance, return, basic
  moderation.
- **Out of scope**: payment, insurance, delivery, native mobile application,
  real-time messaging.
- **Constraints**: small team, limited budget, a single machine at first,
  personal data to minimise.

## 2. Actors and permissions

| Actor | Use case | Permissions | Prohibitions |
|---|---|---|---|
| Visitor | discover | view the public catalog, create an account | publish, borrow |
| User | lend | publish, edit or withdraw their equipment, accept or refuse a request | edit another person's equipment |
| User | borrow | request a loan, cancel it, declare the return | borrow their own equipment |
| Moderator | arbitrate | suspend an account, hide a listing, view the log | edit a loan |
| Administrator | operate | manage roles and configuration | read data without a traced reason |

The same user can be both lender and borrower. The role is a property of the
account, not a different person.

## 3. Functional requirements

| ID | Requirement | Actor | Related rule | Priority |
|---|---|---|---|---|
| F-01 | create an account | visitor | RG-01, RG-10 | Must |
| F-02 | log in and log out | user | RG-06 | Must |
| F-03 | view and filter the catalog | everyone | RG-11 | Must |
| F-04 | publish equipment | user | RG-01, RG-06 | Must |
| F-05 | read an equipment listing | everyone | RG-11 | Must |
| F-06 | request a loan for given dates | user | RG-02, RG-03, RG-04, RG-06 | Must |
| F-07 | accept or refuse a request | lender | RG-05, RG-07 | Must |
| F-08 | declare the return | borrower | RG-05, RG-08 | Must |
| F-09 | view their own loans | user | RG-12 | Must |
| F-10 | suspend an account | moderator | RG-06, RG-09 | Should |
| F-11 | report a listing or an account | user | RG-09 | Should |
| F-12 | view the audit log | moderator | RG-09 | Could |

## 4. Business rules

| ID | Rule | Why | Planned protection |
|---|---|---|---|
| RG-01 | equipment belongs to a single user | avoid ownership conflicts | `NOT NULL` foreign key |
| RG-02 | a user cannot borrow their own equipment | the rule makes no business sense | application check + test |
| RG-03 | two active loans cannot overlap on the same equipment | avoid double lending | PostgreSQL exclusion constraint |
| RG-04 | the planned return date is later than the start date | avoid impossible dates | `CHECK` |
| RG-05 | a loan follows defined state transitions | keep a reliable history | state machine + test |
| RG-06 | a suspended account cannot publish or borrow | apply moderation | application check + test |
| RG-07 | only the owner accepts or refuses a request | keep control | authorization + test |
| RG-08 | only the borrower of an ongoing loan can declare the return | avoid abusive closures | authorization + test |
| RG-09 | a moderation action is logged | be able to explain a decision | write to `journal_audit` |
| RG-10 | the email is unique and the password is never stored in clear | identify an account, protect access | `UNIQUE` + Argon2id hashing |
| RG-11 | a hidden equipment item does not appear in the public catalog | respect moderation | application filter + test |
| RG-12 | a user reads only their own loans | protect privacy | per-object authorization + test |

Rules RG-01, RG-03, RG-04 and RG-10 can be protected by the database.
RG-02, RG-05, RG-06, RG-07, RG-08, RG-11 and RG-12 depend on another table or
on a role: they require an application check **and** a test.

## 5. Expected error cases

| ID | Situation | Expected response |
|---|---|---|
| E-01 | invalid request body | `400` + `application/problem+json` |
| E-02 | missing resource | `404` + `application/problem+json` |
| E-03 | email already used | `409` + `application/problem+json` |
| E-04 | inconsistent dates | `400` + `application/problem+json` |
| E-05 | overlapping loans | `409` + `application/problem+json` |
| E-06 | unauthorized action | `403` + `application/problem+json` |
| E-07 | missing or expired session | `401` + `application/problem+json` |
| E-08 | suspended account | `403` + `application/problem+json` |
| E-09 | too many login attempts | `429` + `application/problem+json` |
| E-10 | forbidden state transition | `409` + `application/problem+json` |

## 6. Non-functional requirements

| ID | Requirement | Target | Measurement | Priority |
|---|---|---|---|---|
| NF-01 | read latency | to be defined after baseline | k6, p95 | Must |
| NF-02 | peak throughput | to be defined after baseline | k6, req/s | Must |
| NF-03 | availability | to be defined with the owner | monitoring | Should |
| NF-04 | security | ASVS level 2 targeted | review + tests | Must |
| NF-05 | confidentiality | minimisation, per-object access | review + tests | Must |
| NF-06 | backup | daily, restore tested | restore test | Must |
| NF-07 | maintainability | modules with explicit boundaries | review | Should |
| NF-08 | cost | to be costed | monthly invoice | Could |

**No numerical target is invented.** The values NF-01, NF-02, NF-03 and NF-08
will be set after the first measurement and validated by you.

## 7. Assumptions

| ID | Assumption | Impact if it is wrong |
|---|---|---|
| H-01 | a few dozen to a few hundred users | over- or under-sizing |
| H-02 | usage peaks at weekends | wrongly placed load target |
| H-03 | photos of moderate size | underestimated storage cost |
| H-04 | volunteer moderation available | unhandled abuse |

## 8. Open questions

| ID | Question | To whom | Deadline |
|---|---|---|---|
| Q-01 | how long are loans retained? | owner + counsel | before going live |
| Q-02 | how long are logs retained? | owner + counsel | before going live |
| Q-03 | what level of availability? | owner | before choosing hosting |
| Q-04 | should user identities be verified? | owner | after the POC |
| Q-05 | after how long does a pending request expire? | owner | before going live |
| Q-06 | is the switch to « en cours » automatic on the start date? | team | before B05 |
| Q-07 | what maximum duration for a loan? | owner | before B05 |

## 9. Sources

- ISO/IEC/IEEE 29148:2018 — requirements engineering:
  <https://www.iso.org/standard/72089.html>.
- ISO/IEC 25010:2023 — product quality model:
  <https://www.iso.org/standard/78176.html>.
- RFC 9457 — Problem Details for HTTP APIs:
  <https://www.rfc-editor.org/rfc/rfc9457.html>.
- RFC 9110 — HTTP Semantics: <https://www.rfc-editor.org/rfc/rfc9110.html>.
- OWASP ASVS 5.0.0: <https://asvs.owasp.org/>.
- OWASP Top 10:2025: <https://owasp.org/Top10/>.
