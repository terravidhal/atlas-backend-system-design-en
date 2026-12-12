# Design dossier "Security by design" — [Project name]

> **Status**: draft · **Author**: [name] · **Date**: [YYYY-MM-DD]
> **Project**: [short name] · **Version**: [0.1] · **Builds on**: [C-1, C-2, C-4]
>
> This document is a proposal, for you to validate.

---

## 0. How to use

- Fill in in order: scope, assets, flows, boundaries, STRIDE, ASVS,
  personal data, secrets, authentication, tests.
- Delete the brackets `[...]` and the help lines.
- No city or country names in the examples.
- Each retained threat must have a response and evidence.
- The choices are marked "proposed, for you to validate".

---

## 1. Scope and target level

| Element | Content |
|---|---|
| Project | [name] |
| What is in scope | [API, database, storage, email, admin] |
| What is out of scope | [network, client workstation, provider] |
| Target ASVS level | [L1 / L2 / L3] |
| Level justification | [assets, threats, obligations] |
| Security owner | [role] |
| Date | [YYYY-MM-DD] |

---

## 2. Assets

| ID | Asset | Why it matters | Sensitivity | Owner |
|---|---|---|---|---|
| A-01 | [accounts] | [access to the service] | [high] | [role] |
| A-02 | [personal data] | [privacy] | [high] | [role] |
| A-03 | [business data] | [integrity] | [medium] | [role] |
| A-04 | [secrets] | [technical access] | [high] | [role] |
| A-05 | [availability] | [service delivered] | [medium] | [role] |

### What we refuse to store

| Data | Reason for refusal | Consequence |
|---|---|---|
| [data] | [not necessary] | [adapted feature] |
| [data] | [risk too high] | [outsourcing or absence] |

---

## 3. Flow diagram and trust boundaries

```mermaid
flowchart LR
    U["[Actor]"] -->|"[protocol]"| API["[API]"]
    API -->|"[protocol]"| DB[(" [Database] ")]
    API -->|"[protocol]"| EXT["[External service]"]
    ADM["[Administrator]"] -->|"[protocol + MFA]"| API

    subgraph Z1["[Untrusted zone]"]
        U
    end
    subgraph Z2["[Application zone]"]
        API
    end
    subgraph Z3["[Data zone]"]
        DB
    end
```

### Boundaries

| ID | Boundary | From | To | What protects it |
|---|---|---|---|---|
| F-01 | [Internet → API] | [browser] | [API] | [TLS, authentication, validation] |
| F-02 | [API → database] | [API] | [database] | [dedicated account, least privilege] |
| F-03 | [API → storage] | [API] | [storage] | [short-lived token, file type] |
| F-04 | [member → admin] | [member] | [admin] | [role, MFA, log] |

---

## 4. STRIDE threat model

| Element | S | T | R | I | D | E |
|---|---|---|---|---|---|---|
| [login] | [threat] | [threat] | [threat] | [threat] | [threat] | [threat] |
| [borrowing] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| [file] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| [administration] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

### Retained threats

| ID | Threat | STRIDE | Scenario | Impact | Response | Evidence |
|---|---|---|---|---|---|---|
| M-01 | [threat] | [S/T/R/I/D/E] | [scenario] | [low/medium/high] | [measure] | [test/review] |
| M-02 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| M-03 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| M-04 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| M-05 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

### Accepted risks

| ID | Risk | Why we accept it | Who decides | Review date |
|---|---|---|---|---|
| R-01 | [risk] | [reason] | [role] | [date] |
| R-02 | [ ] | [ ] | [ ] | [ ] |

---

## 5. ASVS requirements

| ID | ASVS identifier | Requirement | Level | Applicable | Evidence |
|---|---|---|---|---|---|
| S-01 | [v5.0.0-...] | [requirement] | [L1/L2/L3] | [yes/no] | [test/review] |
| S-02 | [ ] | [ ] | [ ] | [ ] | [ ] |
| S-03 | [ ] | [ ] | [ ] | [ ] | [ ] |
| S-04 | [ ] | [ ] | [ ] | [ ] | [ ] |
| S-05 | [ ] | [ ] | [ ] | [ ] | [ ] |

### Non-applicable requirements

| ASVS identifier | Reason | Replaced by |
|---|---|---|
| [v5.0.0-...] | [out of scope / not applicable] | [equivalent measure] |
| [ ] | [ ] | [ ] |

---

## 6. Personal data

| Data | Purpose | Legal basis | Access | Duration | Deletion | Sensitive? |
|---|---|---|---|---|---|---|
| [data] | [purpose] | [contract/consent/legitimate interest] | [roles] | [duration] | [mechanism] | [yes/no] |
| [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

### Individuals' rights

| Right | How it is exercised | Timeframe | Evidence |
|---|---|---|---|
| Access | [procedure] | [timeframe] | [trace] |
| Rectification | [procedure] | [timeframe] | [trace] |
| Erasure | [procedure] | [timeframe] | [trace] |
| Portability | [procedure] | [timeframe] | [trace] |

### Impact assessment

| Question | Answer |
|---|---|
| High-risk processing? | [yes / no / to be assessed] |
| DPIA required? | [yes / no] |
| Planned measures | [measures] |

---

## 7. Secrets

| Secret | Where it is stored | Who accesses it | Rotation | Evidence |
|---|---|---|---|---|
| [database access] | [manager] | [service] | [duration] | [review] |
| [session key] | [manager] | [API] | [duration] | [review] |
| [email access] | [manager] | [email service] | [duration] | [review] |

### Rules

- [ ] No secret in the code or in Git.
- [ ] `.env.example` contains only variable names.
- [ ] Development and production secrets are separated.
- [ ] Logs contain no secrets.
- [ ] A revocation plan exists.

### Leak response plan

| Step | Action | Owner | Evidence |
|---|---|---|---|
| 1 | Revoke | [role] | [log] |
| 2 | Replace | [role] | [log] |
| 3 | Look for exposure | [role] | [report] |
| 4 | Fix the cause | [role] | [commit] |
| 5 | Document | [role] | [incident sheet] |

---

## 8. Authentication and authorization

| Topic | Proposed decision | Evidence |
|---|---|---|
| Login method | [email + password / other] | [test] |
| Minimum length | [per NIST] | [test] |
| Hashing | [Argon2id / scrypt / bcrypt] | [review] |
| MFA | [mandatory for admin / recommended] | [test] |
| Session | [cookie / token, duration] | [test] |
| Roles | [list] | [matrix] |
| Object-level control | [rule] | [negative tests] |
| Deny by default | [yes] | [review] |

### Permission matrix

| Action | Visitor | Member | Moderator | Admin |
|---|---|---|---|---|
| Read a listing | [yes] | [yes] | [yes] | [yes] |
| Create a borrowing | [no] | [yes] | [yes] | [yes] |
| Moderate | [no] | [no] | [yes] | [yes] |
| Manage roles | [no] | [no] | [no] | [yes] |

---

## 9. Logging and response

| Event | Level | Fields | Retention | Alert |
|---|---|---|---|---|
| Successful login | [info] | [actor, date, IP] | [duration] | [no] |
| Failed login | [warn] | [actor, date, IP] | [duration] | [threshold] |
| Role change | [info] | [actor, target, date] | [duration] | [yes] |
| Access denied | [warn] | [actor, object, route] | [duration] | [threshold] |
| Server error | [error] | [route, code, trace] | [duration] | [yes] |

**Reminder.** Never a password, a token or unnecessary personal data
in a log.

---

## 10. Security tests

| Test | What it proves | Level | Command / method |
|---|---|---|---|
| Access without a token | denial | e2e | [command] |
| Access to someone else's object | denial | e2e | [command] |
| Insufficient role | denial | e2e | [command] |
| Invalid body | 400 | e2e | [command] |
| SQL injection | parameterized query | review + test | [command] |
| Forbidden upload | denial | e2e | [command] |
| Error without detail | no leak | e2e | [command] |
| Dependencies | no critical issue | CI | [command] |

---

## 11. Decisions and ADRs

| ADR | Topic | Status | Link |
|---|---|---|---|
| [0001] | [ASVS level] | [proposed] | [path] |
| [0002] | [authentication mechanism] | [proposed] | [path] |

---

## 12. Sources

| Source | Link | Used for |
|---|---|---|
| [OWASP Top 10:2025] | [URL] | [risks] |
| [OWASP ASVS 5.0.0] | [URL] | [requirements] |
| [OWASP Threat Modeling] | [URL] | [method] |
| [NIST SP 800-63B-4] | [URL] | [authentication] |
| [GDPR] | [URL] | [personal data] |
| [CNIL] | [URL] | [principles, durations] |

Reminder: sources must be official or recognized, with a verified link.
See `SOURCES.md`.

---

## 13. Exit checklist

- [ ] Assets are listed and ranked.
- [ ] The diagram shows the trust boundaries.
- [ ] STRIDE is applied to the important elements.
- [ ] Each retained threat has a response and evidence.
- [ ] The ASVS level is chosen and justified.
- [ ] The applicable ASVS requirements are cited with their exact identifier.
- [ ] The non-applicable requirements are justified.
- [ ] Each personal data item has a purpose, a duration and a purge.
- [ ] Individuals' rights are covered by a procedure.
- [ ] No secret is versioned.
- [ ] A secret-leak plan exists.
- [ ] Authentication and authorization are tested negatively.
- [ ] Errors do not reveal internal detail.
- [ ] Dependencies are analysed.
- [ ] Decisions are marked "proposed, for you to validate".
- [ ] No city or country name appears.
