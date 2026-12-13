# 07 — Security by design: STRIDE, OWASP Top 10, ASVS, personal data, secrets

<!-- parcours-nav:start -->
> **You are here: step 12 of 47 in the path.** Block: Design, sheet 07.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Duration**: 4 h · **Prerequisites**: 01, 02, 04, 05 · **Deliverable**: a threat
> model and a list of security requirements, copied from
> `modeles/07-security-by-design.md`.
>
> **Status**: this module is a proposal, to be validated by the decision-maker.

---

## 1. Objective

At the end of this module, you know how to:

- [ ] explain why security is decided **before** the code;
- [ ] ask the **four questions** of a threat model;
- [ ] draw a data flow with its **trust boundaries**;
- [ ] use **STRIDE** to find concrete threats;
- [ ] read the **OWASP Top 10:2025** without confusing it with an audit method;
- [ ] turn **ASVS 5.0** into verifiable requirements;
- [ ] apply the **GDPR** principles: purpose, minimization, retention, security,
      rights of individuals;
- [ ] manage **secrets** without putting them in Git;
- [ ] write **security requirements** with a target and a test;
- [ ] recognize design mistakes that cost dearly later.

**Why this module exists.** A flaw fixed after going to production costs more than
a flaw avoided on a diagram. Security is not a layer added at the end: it is a
property of the **need**, the **data model**, the **boundaries** and the
**decisions**. This module teaches you to ask the right questions at the right time,
then to write requirements that can be tested.

**What we do not do yet.** We do not do a full audit, we do not do a penetration
test, and we do not yet choose the hosting (08). We produce a **proportionate
threat model** and a **list of requirements**. The code and the security tests will
come with project B and the atlas.

---

## 2. Vocabulary

| Word | Simple definition |
|---|---|
| **Asset** | What we protect: data, accounts, service, reputation, secrets. |
| **Threat** | What can harm an asset: theft, modification, blocking, impersonation. |
| **Vulnerability** | A weakness that allows a threat to materialize. |
| **Risk** | The combination of a probability and an impact on an asset. |
| **Attack surface** | Any point through which an attacker can enter or act. |
| **Trust boundary** | A limit where the level of trust changes (Internet → API, API → database). |
| **Threat model** | A document that describes the system, the threats and the responses. |
| **STRIDE** | Six threat families: spoofing, tampering, repudiation, information disclosure, denial of service, elevation of privilege. |
| **OWASP** | An organization that publishes free application security references. |
| **Top 10** | An awareness list of the ten major web risk families. |
| **ASVS** | *Application Security Verification Standard*: verifiable security requirements. |
| **ASVS level** | L1, L2 or L3: depth of verification, from the simplest to the most demanding. |
| **Personal data** | Any information that allows a natural person to be identified. |
| **Minimization** | Collecting only what is necessary for the purpose. |
| **Purpose** | The precise and legitimate goal for which data is collected. |
| **Retention period** | The time during which the data is kept, then erased or anonymized. |
| **Pseudonymization** | Replacing a direct identifier with another, without making the data anonymous. |
| **Anonymization** | Making re-identification reasonably impossible. |
| **Secret** | A value that grants access: password, key, token, certificate. |
| **Rotation** | Regularly replacing a secret with a new one. |
| **Least privilege** | Giving only the necessary permissions, for the necessary time. |
| **Defense in depth** | Several independent barriers, so that a single mistake is not enough. |
| **Fail safe** | In case of error, deny access rather than grant it. |
| **IDOR** | *Insecure Direct Object Reference*: accessing someone else's object by changing its identifier. |

---

## 3. Why security is designed

```mermaid
flowchart LR
    A["Need"] --> B["Data<br/>and assets"]
    B --> C["Trust<br/>boundaries"]
    C --> D["Threats<br/>STRIDE"]
    D --> E["Security<br/>requirements"]
    E --> F["Architecture<br/>and code"]
    F --> G["Tests<br/>and review"]
    G -.->|"incident,<br/>new threat"| D
```

Security follows the same cycle as the rest of the design. We start from the need,
we identify what has value, we look at who can touch it, we imagine what can go
wrong, then we write verifiable responses.

**Three rules.**

1. **Be proportionate.** A neighborhood association and a bank do not have the same
   threat model. We protect more what has more value.
2. **Write down refusals.** "We do not accept payments" or "we do not store card
   numbers" are security decisions.
3. **Verify.** A security requirement without a test is an intention. We write how
   we will prove it is met.

---

## 4. The threat model

### 4.1 The four questions

The *Threat Modeling Manifesto*, taken up by OWASP, proposes four simple questions:

1. **What are we working on?** The system, its actors, its data, its flows.
2. **What can go wrong?** The threats, classified by family.
3. **What are we going to do?** Reduce, transfer, avoid or accept each risk.
4. **Did we do a good job?** Reread, verify, update.

```mermaid
flowchart TD
    Q1["1. What are we<br/>working on?"] --> Q2["2. What can<br/>go wrong?"]
    Q2 --> Q3["3. What are we<br/>going to do?"]
    Q3 --> Q4["4. Did we do<br/>a good job?"]
    Q4 -.->|"the system changes"| Q1
```

### 4.2 The data flow diagram

We draw the **actors**, the **processes**, the **stores** and the **flows**. We add
the **trust boundaries**: the places where data moves from a less safe zone to a
safer zone.

```mermaid
flowchart LR
    U["User<br/>(browser)"] -->|"HTTPS"| API["NestJS API"]
    API -->|"SQL"| DB[("PostgreSQL")]
    API -->|"object storage"| OBJ[("Photos")]
    API -->|"email"| MAIL["Email service"]
    ADM["Administrator"] -->|"HTTPS + MFA"| API

    subgraph Z1["Untrusted zone"]
        U
    end
    subgraph Z2["Application zone"]
        API
    end
    subgraph Z3["Data zone"]
        DB
        OBJ
    end

    Z1 -.->|"boundary 1"| Z2
    Z2 -.->|"boundary 2"| Z3
```

**Rule.** Each arrow that crosses a boundary is a point to examine. Each store that
contains personal data is an asset to protect.

### 4.3 STRIDE

STRIDE classifies threats into six families. For each element of the diagram, we
ask which families apply.

| Letter | Threat | Property targeted | Question to ask |
|---|---|---|---|
| **S** | Spoofing | Authentication | Can someone pass themselves off as someone else? |
| **T** | Tampering | Integrity | Can a datum or a message be modified? |
| **R** | Repudiation | Non-repudiation | Can an action be denied without proof? |
| **I** | Information disclosure | Confidentiality | Can we read what is not meant for us? |
| **D** | Denial of service | Availability | Can the service be blocked or exhausted? |
| **E** | Elevation of privilege | Authorization | Can we obtain more permissions than expected? |

**Origin.** STRIDE comes from Microsoft (work by Loren Kohnfelder and Praerit Garg,
1999). The Microsoft documentation and the OWASP *Threat Modeling Cheat Sheet* give
a comparable description.

**Pitfall.** STRIDE is not a checklist to tick once. It is a grid of questions to
apply to the **components** and **flows** that matter.

### 4.4 Example applied to the golden thread

**Actors.** Visitor, member, moderator, administrator.

**Assets.**

- accounts and passwords;
- name, address, phone, email of the members;
- photos and descriptions of the equipment;
- loan history;
- messages between members;
- audit logs;
- application secrets (session key, database access, email access).

**Boundaries.**

1. Internet → public API.
2. API → database.
3. API → photo storage.
4. API → email service.
5. Member area → moderator area.

**STRIDE threats (excerpt).**

| Element | S | T | R | I | D | E |
|---|---|---|---|---|---|---|
| Login | password theft, credential stuffing | form modification | "it wasn't me who borrowed" | overly talkative error message | massive attempts | member account used as moderator |
| Loan | fake member | date modification | contested return | reading another's loans | abusive reservation | changing the owner of an item of equipment |
| Photos | anonymous upload | image replaced | — | access to a private photo | giant file | code execution via a file |
| Administration | admin session theft | role change | untraced admin action | massive export | saturation | access to all data |

**Possible responses.**

- strong authentication, hashed passwords, MFA for administrators;
- access control **object by object** on each loan and each photo;
- time-stamped audit log for sensitive actions;
- validation of file size and type, storage outside the code folder, file names
  not controlled by the user;
- rate limiting on login and creations;
- generic error messages on the client side, detail in the internal logs;
- sessions that expire, rotation after login, `HttpOnly`, `Secure`, `SameSite`
  cookie.

**Status.** These responses are **proposed, to be validated by the decision-maker**. They will be
refined in project B.

---

## 5. OWASP Top 10:2025

### 5.1 What it is, and what it is not

The OWASP Top 10 is an **awareness document**. It classifies the major risk
families of web applications. It is neither a complete audit method, nor a
guarantee of security, nor a certifiable standard.

The version in force is **OWASP Top 10:2025**. It replaces the 2021 version. Two
categories are new and one has been consolidated: the software supply chain becomes
a category in its own right, and the mishandling of exceptional conditions appears
as a distinct category.

### 5.2 The 2025 list

| ID | Category | What it means | First reflex |
|---|---|---|---|
| **A01** | Broken Access Control | A resource is accessed without having the permission. | Check permissions on each request, object by object. |
| **A02** | Security Misconfiguration | Bad configuration: overly broad permissions, open debug, missing headers. | Configure securely by default, review production. |
| **A03** | Software Supply Chain Failures | Compromised dependency, build tool or artifact. | Lock versions, scan dependencies, verify the origin. |
| **A04** | Cryptographic Failures | Missing, weak or misused encryption. | TLS everywhere, recognized algorithms, managed keys. |
| **A05** | Injection | Untrusted data becomes code or a query. | Parameterized queries, validation, output encoding. |
| **A06** | Insecure Design | The flaw is in the design, not in the line of code. | Threat model, requirements, abuse scenarios. |
| **A07** | Authentication Failures | Fragile login, session or account recovery. | Slow hashing, MFA, limiting attempts. |
| **A08** | Software or Data Integrity Failures | An unverified artifact or datum is trusted. | Signatures, checksums, provenance, verified updates. |
| **A09** | Security Logging and Alerting Failures | The attack is not seen, or not alerted. | Log security events, alert on useful signals. |
| **A10** | Mishandling of Exceptional Conditions | An error leaves the system in an inconsistent or open state. | Fail cleanly, do not reveal detail, test errors. |

**To remember.** A06 "Insecure Design" justifies this module: some flaws are not
fixed with a filter, they are fixed in the design.

### 5.3 From the Top 10 to requirements

The Top 10 is used to **prioritize the discussion**. To write verifiable
requirements, we use ASVS, which is more precise.

| Top 10 risk | Typical security requirement |
|---|---|
| A01 | Each read or modification checks that the actor has the permission on **that object**. |
| A02 | No debug mode in production; security headers; default accounts disabled. |
| A03 | Locked and analyzed dependencies; reproducible build; verified provenance. |
| A04 | Mandatory TLS; passwords hashed with a slow algorithm; keys outside the code. |
| A05 | Parameterized queries; strict validation; encoding suited to the output context. |
| A06 | Written threat model; abuse scenarios; explicit business limits. |
| A07 | Minimum length per NIST; blocking of compromised passwords; admin MFA. |
| A08 | Signed or verified artifacts; authenticated updates; data integrity. |
| A09 | Security events logged; alert on abnormal login failures. |
| A10 | Errors with no information leak; cancelled transaction; coherent state guaranteed. |

---

## 6. ASVS 5.0: verifiable requirements

### 6.1 What it is

The **OWASP ASVS 5.0.0** (published on 30 May 2025) is a reference of security
requirements for web applications and services. Each requirement has an identifier
of the type `v5.0.0-1.2.5`, which allows it to be cited, tested and tracked for
coverage.

ASVS defines **three levels**:

| Level | What it is for | For which project |
|---|---|---|
| **L1** | First layer of defense, accessible to any team. | Any project that exposes data. |
| **L2** | Applications that handle sensitive data or money. | Project B, as soon as there are accounts and personal data. |
| **L3** | Critical applications, high threats, strong requirements. | To be justified by risk, not by fashion. |

**Rule.** We do not aim for L3 by default. We choose the level according to the
assets, the threats and the obligations. We write this choice in an ADR.

### 6.2 How to use it

1. Choose the level (L1, L2 or L3).
2. Go through the chapters that concern the project.
3. Copy the applicable requirements into the specifications.
4. For each one, write **how we verify it** (test, review, configuration).
5. Mark those that do not apply, with a justification.

```mermaid
flowchart TD
    A["Choose the level<br/>L1, L2 or L3"] --> B["Go through the<br/>ASVS chapters"]
    B --> C["Keep the applicable<br/>requirements"]
    C --> D["Write the expected<br/>proof"]
    D --> E["Test or<br/>have it reviewed"]
    E --> F["Mark compliant<br/>or accepted gap"]
```

**Examples of covered families.** Validation and business logic, encoding and
sanitization, authentication, session management, authorization, cryptography,
secure communication, configuration, data protection, logging and error handling,
files, API, dependencies and build.

**Pitfall.** ASVS is not a list to copy in full. A requirement outside the scope is
documented as such, otherwise the document becomes wrong.

---

## 7. Personal data

### 7.1 The GDPR principles

The European data protection regulation (GDPR, Regulation 2016/679) applies as soon
as personal data is processed. Its principles are easy to remember:

| Principle | Question | Example for the golden thread |
|---|---|---|
| **Lawfulness, fairness, transparency** | Why and how do we collect? | Explain the use of email at sign-up. |
| **Purpose limitation** | What is the data for? | Email is used for login, not for advertising. |
| **Minimization** | Is it really necessary? | Do not ask for the date of birth if it is not used. |
| **Accuracy** | Is the data up to date? | Allow correcting one's address. |
| **Storage limitation** | For how long? | Delete inactive accounts according to a written rule. |
| **Integrity and confidentiality** | Is it protected? | TLS, access permissions, encrypted backups. |
| **Accountability** | Can we prove it? | Processing register, test evidence. |

Two articles are particularly useful for design:

- **Article 25**: data protection **by design** and **by default**. The most
  protective configuration must be the one that applies without user action.
- **Article 35**: impact assessment (DPIA) when processing presents a high risk to
  the rights and freedoms.

**Practical advice.** The CNIL publishes an explanation of the six major principles
and of retention periods. These pages are easier to read than the legal text, and
they point back to the articles.

### 7.2 Processing table

For each personal datum, write:

| Data | Purpose | Legal basis | Who accesses it | Duration | Deletion |
|---|---|---|---|---|---|
| Email | login, notifications | contract / consent depending on the case | member, administrator | as long as the account exists | erasure on closure |
| Phone | coordination of a loan | contract | concerned member, other party | duration of the loan | erasure after the period |
| Address | handing over the equipment | contract | concerned member, other party | duration of the loan | erasure after the period |
| Profile photo | identification | consent | members | as long as the account exists | erasure on closure |
| Login logs | security | legitimate interest | administrator | short and written duration | automatic purge |

**Rule.** A datum with no written purpose must not be collected. A duration with no
purge mechanism is not a duration: it is a wish.

### 7.3 Rights of individuals

The GDPR grants rights: access, rectification, erasure, restriction, objection,
portability. A backend must plan for:

- a procedure to find all the data of a person;
- a procedure to correct it;
- a procedure to delete or anonymize it;
- a trace of the requests and the responses.

**Pitfall.** Deleting a row in the `utilisateur` table is not enough if copies exist
in the logs, the backups, the emails or a search index. You need a **data map** and
a retention policy.

### 7.4 Data breach

Plan from the design stage:

- who detects and who decides;
- what is logged without containing sensitive data;
- how to notify the individuals if necessary;
- how to correct and learn from the incident.

**Do not store what you do not need to store.** A datum that is absent cannot leak.

---

## 8. Secrets: never put them in Git

### 8.1 What a secret is

A secret is a value that grants access:

- database password;
- API key of an email or payment service;
- session signing key;
- certificate and private key;
- access token to an object storage;
- administration credentials.

### 8.2 The rules

1. **Never in the code.** No hard-coded password, no key in a versioned file.
2. **Never in Git.** A pushed secret is compromised, even if the commit is deleted
   afterwards: the history and the copies exist.
3. **An example file only.** `.env.example` shows the variable names, never the real
   values.
4. **A secrets manager** for production: vault, cloud service, variables injected
   by the platform.
5. **Least privilege.** A service only gets the secrets it needs.
6. **Rotation.** We know how to replace a secret without redeploying the whole
   system.
7. **Environment separation.** Development secrets are not production secrets.
8. **No secret in the logs.** Neither in a URL, nor in an error message, nor in a
   trace.

```mermaid
flowchart LR
    DEV["Development"] -->|"local .env<br/>not versioned"| APP["Application"]
    CI["CI/CD"] -->|"short-lived identity"| APP
    VAULT["Secrets<br/>manager"] -->|"injection at startup"| APP
    APP -->|"logs"| LOG["Logs<br/>without secrets"]
```

### 8.3 What to do if a secret has leaked

1. **Revoke** the secret immediately.
2. **Create** a new secret.
3. **Search** where it was used and what was exposed.
4. **Fix** the cause (versioned file, log, wrong permission).
5. **Document** the incident and the lesson.
6. **Verify** that the old secret no longer works.

**Do not settle for deleting the commit.** That is not a remediation.

---

## 9. Authentication and authorization

### 9.1 Authentication: proving who you are

**Passwords.**

NIST SP 800-63B-4 (July 2025) gives useful rules:

- password alone: **at least 15 characters**;
- password used as **one factor among several**: at least 8 characters;
- do not impose composition rules (uppercase, digit, symbol);
- do not impose periodic change;
- compare the password against a list of compromised or common passwords;
- allow password managers and pasting;
- store passwords **hashed and salted**, never in plain text nor reversibly
  encrypted.

**Hashing.** OWASP recommends Argon2id as the first choice, with a minimum setting
of 19 MiB of memory, 2 iterations and 1 degree of parallelism. scrypt is the
fallback, bcrypt remains for legacy systems, PBKDF2 for contexts that require it. A
fast algorithm like SHA-256 is not suited to passwords.

**MFA.** Multi-factor authentication is strongly recommended, and **mandatory for
administration accounts** in most serious projects.

**Sessions.**

- `HttpOnly`, `Secure`, adapted `SameSite` cookie;
- expiration and revocation;
- rotation of the identifier after login;
- server-side storage or short token with a revocation mechanism;
- no sensitive data in a token readable by the client.

### 9.2 Authorization: checking what you are allowed to do

**Rules.**

1. **Deny by default.** Everything is forbidden except what is explicitly allowed.
2. **Verification on each request.** We do not trust a hidden state in the client.
3. **Object-level control.** A member must not be able to read another's loan by
   changing the identifier (IDOR).
4. **Simple roles, explicit permissions.** `membre`, `moderateur`, `admin`, with a
   written permissions matrix.
5. **Logging of sensitive decisions.** Who did what, when, on which object.
6. **Negative tests.** We test what must be refused, not only what must succeed.

```mermaid
flowchart TD
    R["Request"] --> A{"Authenticated?"}
    A -- no --> X["401"]
    A -- yes --> B{"Permission on<br/>this object?"}
    B -- no --> Y["403"]
    B -- yes --> C{"Business rule<br/>respected?"}
    C -- no --> Z["409 or 422"]
    C -- yes --> OK["Action allowed"]
```

**Classic pitfall.** A controller checks "the user is logged in", but not "the user
owns this loan". That is an authorization flaw, not an authentication one.

---

## 10. Secure design principles

These principles come from the classic literature (Saltzer and Schroeder, 1975) and
remain valid.

| Principle | Meaning | Example |
|---|---|---|
| **Least privilege** | Give the minimum permissions. | The email service has no access to the database. |
| **Defense in depth** | Several barriers. | Validation + parameterized query + database permissions. |
| **Fail safe** | In case of doubt, deny. | Verification error = access denied. |
| **Complete mediation** | Check on each access. | Object control on each route. |
| **Economy of mechanism** | Stay simple. | A single authorization mechanism, not three. |
| **Minimal attack surface** | Expose as little as possible. | Disable unnecessary routes and accounts. |
| **Separation of privileges** | Do not concentrate all permissions. | Separate administrator and moderator. |
| **Open design** | Security does not rely on the secrecy of the mechanism. | Public algorithms, secret keys. |
| **Secure defaults** | The initial configuration protects. | Sign-ups closed by default, debug off. |
| **Least surprise** | The behavior is predictable. | A route does not perform a hidden action. |

**Rule.** A principle without a test is only a slogan. For each important principle,
write at least one verification.

---

## 11. Security requirements for the specifications

Add this section to the 02 document. The identifiers are examples.

| ID | Requirement | Target | Verification | Priority |
|---|---|---|---|---|
| SE01 | Login with email and password | member accounts | e2e test | Must |
| SE02 | Password hashed with Argon2id | no plain-text password | review + test | Must |
| SE03 | MFA for administrators | admin accounts | manual test + review | Should |
| SE04 | Object-by-object authorization | no cross access | negative tests | Must |
| SE05 | Strict input validation | rejection of invalid bodies | e2e tests | Must |
| SE06 | Parameterized SQL queries | no concatenation | review + test | Must |
| SE07 | TLS on all exposed flows | HTTPS only | configuration + test | Must |
| SE08 | Secrets outside the code and Git | no versioned secret | scan + review | Must |
| SE09 | Logging of security events | login, permissions, admin | test + review | Must |
| SE10 | Errors without information leak | generic message on the client side | e2e test | Must |
| SE11 | Rate limiting on login | threshold to define | load test | Should |
| SE12 | Minimized personal data | justified list | model review | Must |
| SE13 | Retention period and purge | written rule + test | purge test | Must |
| SE14 | Encrypted and restored backups | tested procedure | restore test | Must |
| SE15 | Analyzed dependencies | no critical vulnerability | CI | Must |
| SE16 | Controlled file upload | type, size, name | tests | Must |
| SE17 | HTTP security headers | configuration | test | Should |
| SE18 | Impact assessment if high risk | written decision | review | Depending on the case |

**Reminder.** Each requirement must have a **proof**: a test, a review, a verified
configuration. Otherwise, it is not in the project.

---

## 12. Common mistakes

| Symptom | Likely cause | Correction |
|---|---|---|
| Everyone is admin | default role too broad | deny by default, explicit roles |
| A member reads another's loan | missing object control | check ownership before each read |
| Plain-text password in the database | hashing forgotten | Argon2id + salt, account migration |
| API key in the repository | hard-coded secret | revoke, move into a vault, scan |
| Error message that reveals the SQL query | detail returned to the client | generic message, detail in the logs |
| The site goes down under a spike of connections | no limiting | rate limiting, queues, quotas |
| Data kept indefinitely | no retention policy | written duration + automatic purge |
| No trace after an incident | logs missing or too poor | log the security events |
| Critical dependency not updated | no watch nor CI | dependency scan, tracked updates |
| Debug enabled in production | configuration not reviewed | environment profiles, go-live checklist |
| The client decides the price or the role | trust in the client | recompute and verify on the server |
| Backup never restored | it is assumed to work | regular restore test |

---

## 13. Exercise

### Statement

Take up the golden thread "Equipment lending between neighbors". Produce a
proportionate threat model:

1. the list of assets;
2. a flow diagram with at least three trust boundaries;
3. a STRIDE table for three elements;
4. five concrete threats with a response and a proof;
5. five security requirements taken from ASVS, with their level;
6. a personal data table with purpose, duration and deletion;
7. a list of secrets and where they are stored;
8. a simple plan for a secret leak.

### Constraints

- [ ] No city or country name.
- [ ] No threat invented without a link to an asset or a flow.
- [ ] Each response has a verification proof.
- [ ] The choices are marked "proposed, to be validated by the decision-maker".
- [ ] The model fits in two pages maximum for a small project.

### Hint

Start with login and the loan: they are the two flows that mix identity, personal
data and business rules. The photo is the third subject, because of the file
upload.

### Correction — excerpt

````markdown
## Assets

- accounts and passwords;
- members' contact details;
- loan history;
- equipment photos;
- audit logs;
- application secrets.

## Boundaries

1. browser → API;
2. API → database;
3. API → photo storage;
4. member area → moderator area.

## STRIDE — login

| Threat | Scenario | Response | Proof |
|---|---|---|---|
| Spoofing | massive password attempt | rate limiting, admin MFA | load test + e2e test |
| Tampering | form modification | server validation | e2e test |
| Information disclosure | "unknown email" message | generic message | e2e test |
| Elevation of privilege | member account promoted to admin | server-side role control | negative test |

## ASVS requirements (excerpt)

- v5.0.0-…: passwords hashed with a slow and salted algorithm (L1).
- v5.0.0-…: object-level access control (L1).
- v5.0.0-…: session invalidated after logout (L1).
- v5.0.0-…: logging of authentication events (L2).
- v5.0.0-…: validation of uploaded files (L2).

## Personal data

| Data | Purpose | Duration | Deletion |
|---|---|---|---|
| Email | login | life of the account | on closure |
| Phone | coordination | loan | after the period |
| Photo | identification | life of the account | on closure |

## Secrets

| Secret | Storage | Rotation |
|---|---|---|
| Database access | secrets manager | to define |
| Session key | secrets manager | to define |
| Email access | secrets manager | to define |
````

**Note.** The exact ASVS identifiers must be copied from the official 5.0.0
version. Do not invent them.

### What the exercise teaches

A useful threat model is not an exhaustive catalog: it is a short list of threats
**linked to real assets**, with a response and a proof. Security is proven by tests
and reviews, not by intentions.

---

## 14. Exit checklist

- [ ] The assets are listed and prioritized.
- [ ] The flow diagram shows the trust boundaries.
- [ ] STRIDE is applied to the important components and flows.
- [ ] Each retained threat has a response and a proof.
- [ ] The ASVS level is chosen and justified.
- [ ] The applicable ASVS requirements are copied with their exact identifier.
- [ ] The non-applicable requirements are justified.
- [ ] Personal data has a purpose, a duration and a purge method.
- [ ] The rights of individuals are covered by a procedure.
- [ ] No secret is versioned.
- [ ] A secret leak plan exists.
- [ ] Authentication and authorization are tested, including negatively.
- [ ] Errors do not reveal internal detail.
- [ ] Dependencies are analyzed.
- [ ] The choices are marked "proposed, to be validated by the decision-maker".
- [ ] No city or country name appears.
- [ ] The sources are cited and listed in `SOURCES.md`.

---

## 15. Sources

- **OWASP** — *OWASP Top 10:2025*.
  <https://owasp.org/Top10/>. 2025 list of the ten major web risk families.
  Verified on 4 December 2026.
- **OWASP** — *OWASP Application Security Verification Standard 5.0.0*.
  <https://asvs.owasp.org/>. Verifiable security requirements, published on
  30 May 2025.
- **OWASP** — *Threat Modeling Cheat Sheet*.
  <https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html>.
  Four questions, modeling, STRIDE, responses and validation.
- **OWASP** — *Secrets Management Cheat Sheet*.
  <https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html>.
  Lifecycle, storage, rotation, audit and CI/CD integration.
- **OWASP** — *Password Storage Cheat Sheet*.
  <https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html>.
  Argon2id, scrypt, bcrypt, PBKDF2, salt and pepper.
- **Microsoft Learn** — *Threats - Microsoft Threat Modeling Tool*.
  <https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats>.
  Official description of the six STRIDE categories.
- **NIST** — *SP 800-63B-4, Digital Identity Guidelines: Authentication and
  Authenticator Management*, July 2025.
  <https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-63b-4.pdf>.
  Password length, blocking of compromised passwords, MFA, sessions.
- **NIST** — *SP 800-218, Secure Software Development Framework (SSDF) 1.1*,
  February 2022. <https://csrc.nist.gov/pubs/sp/800/218/final>. Secure development
  practices, software protection, vulnerability response.
- **EUR-Lex** — *Regulation (EU) 2016/679 (GDPR)*.
  <https://eur-lex.europa.eu/eli/reg/2016/679/oj>. Official text, notably
  articles 5, 25, 32, 33, 34 and 35.
- **CNIL** — *Les six grands principes du RGPD*.
  <https://www.cnil.fr/fr/comprendre-le-rgpd/les-six-grands-principes-du-rgpd>.
  Purpose, minimization, rights, duration, security.
- **CNIL** — *Les durées de conservation des données*.
  <https://www.cnil.fr/fr/les-durees-de-conservation-des-donnees>. Data lifecycle
  and determination of durations.
- **HashiCorp** — *Vault Documentation*.
  <https://developer.hashicorp.com/vault/docs>. Centralized secret management,
  rotated, audited and with least privilege.
- **Saltzer and Schroeder** — "The Protection of Information in Computer
  Systems", *Proceedings of the IEEE*, vol. 63, no. 9, September 1975,
  p. 1278-1308. DOI: <https://doi.org/10.1109/PROC.1975.9939>. Readable version:
  <https://web.mit.edu/Saltzer/www/publications/protection>. Secure design
  principles.
- **Adam Shostack** — *Threat Modeling: Designing for Security*, Wiley, 2014,
  ISBN 978-1-118-80999-0. Threat modeling method, STRIDE, attack trees and
  remediation.
- **Ross Anderson** — *Security Engineering*, 3rd edition, Wiley, 2020,
  ISBN 978-1-119-64278-7. A broad view of security, threat models and access
  control.

All the explanations in this module are original. The sources are used to verify
the notions, not to copy passages.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [06 — Choosing your database: relational, document, key-value, columns, graph, time series, vectors](06-choosing-your-database.md) · **Next step:** [08 — Choosing your architecture and hosting: monolith, modules, services, costs](08-hosting-architecture.md)
<!-- parcours-nav-footer:end -->
