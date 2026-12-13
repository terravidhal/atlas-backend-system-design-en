# 02 — Specifications: functional, technical, constraints, acceptance criteria, user stories

<!-- parcours-nav:start -->
> **You are here: step 7 of 47 in the path.** Block: Design, sheet 02.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Duration**: 3 h · **Prerequisites**: 01 (preliminary study) · **Deliverable**: a filled
> specifications document, copied from `modeles/02-specifications.md`.
>
> **Status**: this module is a proposal, to be validated by the decision-maker.

---

## 1. Objective

At the end of this module, you know how to:

- [ ] distinguish a **functional requirement**, a **business rule**, a **non-functional
      requirement** and a **constraint**;
- [ ] write a **testable** requirement, with a stable identifier;
- [ ] write useful **user stories**, in the format "As a… I want… so that…";
- [ ] write verifiable **acceptance criteria**;
- [ ] prioritize with **MoSCoW**;
- [ ] build a **traceability matrix** between the need, the requirement, the story and the
      test.

**Why this module exists.** The preliminary study says *why* to do the project. The
specifications say *what* to do, *within which limits* and *how we will know it is done*.
Without this document, everyone imagines a different version of the product, and the disagreements
appear at the time of the code, when they cost the most.

**What we do not do yet.** We do not model the tables (03), we do not choose
the database (06) and we do not write the detailed OpenAPI contract (method, step 3). Here, we
describe the expected behavior and the acceptance criteria.

---

## 2. Vocabulary

| Word | Simple definition |
|---|---|
| **Specifications** | The document that describes what the system must do, its limits and its success criteria. |
| **Functional requirement** | An expected action or behavior of the system. Example: "a member can request a loan". |
| **Business rule** | A business rule that always applies, even outside a precise action. Example: "a tool belongs to a single member". |
| **Non-functional requirement** | An expected quality: performance, availability, security, maintainability, accessibility. |
| **Constraint** | An imposed limit: technology, budget, law, deadline, hosting, skill. |
| **User story** | A short sentence that describes a need from a user's point of view, and that opens a conversation. |
| **Acceptance criterion** | The observable proof that a story is finished. |
| **MoSCoW** | A prioritization method in four levels: Must, Should, Could, Won't. |
| **Traceability** | The written link between a need, a requirement, a story, a criterion and a test. |
| **MVP** | The smallest version that brings real, usable value. |
| **Definition of Done** | The common definition of "done" for a team. |

---

## 3. The requirements chain

```mermaid
flowchart LR
    B["Need<br/>(01)"] --> F["Functional<br/>requirement F-xx"]
    B --> N["Non-functional<br/>requirement NF-xx"]
    B --> R["Business rule<br/>BR-xx"]
    F --> U["User story<br/>US-xx"]
    U --> A["Acceptance<br/>criterion AC-xx"]
    A --> T["Test<br/>automated or manual"]
    N --> T
    R --> T
    T -.->|"proves"| B
```

This chain is the backbone of the specifications. If a need has neither requirement
nor test, it is not covered. If a test is linked to no need, it may be verifying
something useless.

---

## 4. Structure of the document

A readable specifications document fits in this order. The empty template reproduces exactly these
sections.

| Section | Content | Question it answers |
|---|---|---|
| 1. Context | project, problem, objective, scope | why and for whom? |
| 2. Actors | roles, permissions, forbidden | who does what? |
| 3. Functional requirements | F-xx | what must the system do? |
| 4. Business rules | BR-xx | which rules always apply? |
| 5. Non-functional requirements | NF-xx | with which quality? |
| 6. Technical requirements | T-xx | with which technical rules? |
| 7. Constraints | C-xx | within which limits? |
| 8. User stories | US-xx | how do the users tell the need? |
| 9. Acceptance criteria | AC-xx | how do we know it is done? |
| 10. Prioritization | MoSCoW | what do we do first? |
| 11. Traceability | matrix | which need is covered by which test? |
| 12. Assumptions and questions | H-xx, Q-xx | what is not proven yet? |

---

## 5. Writing a functional requirement

### Goal

Describe an expected behavior in a **testable** way. A requirement that cannot be
verified is a wish.

### The recommended format

A requirement contains:

- a **stable identifier**: `F-01`, `F-02`…;
- an **actor**;
- an **action**;
- a **condition** or a **rule**;
- a **priority**;
- an **acceptance criterion** or a reference to `AC-xx`.

### Examples

| ID | Requirement | Actor | Rule | Priority |
|---|---|---|---|---|
| F-01 | publish a tool with a name, a condition and a photo | lender | the tool has a single owner | Must |
| F-02 | view the list of available tools | borrower | only the available tools appear | Must |
| F-03 | request a loan on precise dates | borrower | the dates are mandatory and consistent | Must |
| F-04 | accept or refuse a request | lender | only the owner decides | Must |
| F-05 | mark a tool as returned | borrower | only the current borrower can do it | Must |
| F-06 | suspend an account | moderator | a reason is mandatory | Should |

### Words to avoid

- "quickly": how much time? measured how?
- "easy": for whom? according to which test?
- "etc.": an open list cannot be tested.
- "manage": manage what exactly? create, modify, delete, view?

**Rule.** If you cannot write a test to check the requirement, rewrite it.

---

## 6. Writing a business rule

### Goal

A business rule is a truth of the business that applies whatever the screen or the
route called. It must be written once, then protected by a constraint or
by a test.

### Examples

| ID | Business rule | Why it exists |
|---|---|---|
| BR-01 | a tool belongs to a single member | avoid ownership conflicts |
| BR-02 | a member cannot borrow their own tool | the rule has no business meaning |
| BR-03 | a tool cannot have two ongoing loans | avoid the double loan |
| BR-04 | the planned return date is later than the start date | avoid impossible dates |
| BR-05 | a finished loan cannot be reopened | keep a reliable history |
| BR-06 | a suspended account cannot borrow | apply moderation |

### Golden rule

Each business rule must have **two protections**:

1. a **protection in the data** when possible: foreign key, uniqueness
   constraint, check constraint, partial unique index;
2. a **test** that proves the rule is applied.

The translation into concrete constraints is the work of 03. Here, we write the rule in
plain English, without technical jargon.

---

## 7. Writing a non-functional requirement

### Goal

Describe the **quality** of the service, with a target and a measurement method. A
non-functional requirement without a measurable target is not a requirement.

The ISO/IEC 25010:2023 standard proposes a product quality model with nine
characteristics. For this course, we keep five useful families:

| Family | Question | Example target | How to measure |
|---|---|---|---|
| Performance | does the service respond fast enough? | p95 < [value] ms | load test |
| Availability | is the service accessible? | [value] % of the time | monitoring |
| Security | are the accesses and the data protected? | access control + validation | review and tests |
| Maintainability | can the code evolve? | separate modules, green tests | review and CI |
| Compatibility and accessibility | does the service work for everyone? | targeted browsers and screen readers | manual tests and tools |

### The table to produce

| ID | Requirement | Target | Measurement | Priority |
|---|---|---|---|---|
| NF-01 | read latency | p95 < [value] ms | load test | Must |
| NF-02 | availability | [value] % | monitoring | Should |
| NF-03 | password security | adapted hashing | code review | Must |
| NF-04 | personal data | minimization | review | Must |
| NF-05 | restorable backup | tested restore | exercise | Must |

**Trap.** Do not fill `[value]` with an invented number. The target is set with you,
from the need and the first measurement. Write "to be defined" as long as the measurement has not
been made. A proposed target must be marked "proposed, to be validated by the decision-maker".

---

## 8. Writing the technical requirements

### Goal

Describe the technical rules that the solution must respect, without going down into the code.
A technical requirement is verifiable: we can say whether it is met or not.

### Technical requirement or constraint?

| Type | Meaning | Example |
|---|---|---|
| **Technical requirement** | an expected behavior of the solution | "errors use a stable format" |
| **Constraint** | a limit imposed on the project | "the database must be PostgreSQL" |

A constraint limits the choices. A technical requirement describes a result to verify.
The two complement each other, but do not mix.

### The table to produce

| ID | Technical requirement | Verification criterion | Priority |
|---|---|---|---|
| T-01 | describe the API in an OpenAPI 3.1 contract | the file passes the OpenAPI linter | Must |
| T-02 | return the errors in RFC 9457 format | e2e test on each error case | Must |
| T-03 | validate all the inputs | tests on missing and invalid fields | Must |
| T-04 | check authentication and permissions | tests without a token and with an insufficient role | Must |
| T-05 | version the database migrations | migration replayed on an empty database | Must |
| T-06 | produce structured logs with a request identifier | log review, absence of secret | Should |
| T-07 | expose a health route | the route responds with an explicit status | Should |
| T-08 | cover the domain and the routes with tests | green unit and e2e tests | Must |

### What these requirements are not

- They are not library choices. Unless explicitly constrained, a technical requirement
  does not say "use such package".
- They are not implementation details. The OpenAPI contract and the error format
  are promises; the way to produce them belongs to the code.
- They are not invented numbers. A performance requirement belongs to the
  non-functional requirements, with a target and a measurement.

**These technical requirements are proposed, to be validated by the decision-maker.** The detailed API
contract is written in step 3 of `METHOD.md`.

---

## 9. Writing the constraints

### Goal

List what is not negotiable. A constraint is not a requirement: it limits
the way we can answer the need.

| ID | Constraint | Type | Consequence |
|---|---|---|---|
| 01 | HTTP API in JSON | technical | the contract will be described in OpenAPI |
| 02 | relational database PostgreSQL | technical | the model of 03 will have to be relational |
| 03 | no unnecessary personal data | legal | minimization from the design stage |
| 04 | limited hosting budget | economic | choose a small infrastructure |
| 05 | a volunteer moderator | operational | provide simple tools |
| 06 | first version in a few weeks | schedule | reduce the scope to an MVP |

**Remember.** A constraint is endured, a requirement is discussed. If a constraint blocks
the project, it must be raised to the sponsor, not hidden in the code.

---

## 10. Writing user stories

### The format

```text
As a [actor],
I want [action],
so that [benefit].
```

Example:

> As a borrower, I want to request a tool on precise dates, so that
> I can reserve its use without blocking the owner.

### The three C

Ron Jeffries describes a user story with three parts:

- **Card**: a short sentence, not a complete document;
- **Conversation**: the discussion between the product and the team;
- **Confirmation**: the examples or tests that prove it is done.

### INVEST

Bill Wake proposes six qualities of a good story:

| Letter | Word | Question |
|---|---|---|
| I | Independent | can it be planned without depending on another? |
| N | Negotiable | can the details be discussed? |
| V | Valuable | does it bring value to the user? |
| E | Estimable | can it be estimated? |
| S | Small | does it fit in a small batch of work? |
| T | Testable | can we write a test that checks it? |

### Examples for the golden thread

| ID | User story | Priority |
|---|---|---|
| US-01 | As a lender, I want to publish a tool with its condition, so that the neighbors know what is available. | Must |
| US-02 | As a borrower, I want to request a tool on precise dates, so that I can reserve its use. | Must |
| US-03 | As a lender, I want to accept or refuse a request, so that I keep control. | Must |
| US-04 | As a borrower, I want to mark a tool as returned, so that I can close the loan. | Must |
| US-05 | As a moderator, I want to suspend an account, so that I can handle a dispute. | Should |

### Checking a story with INVEST

Let us take `US-02`.

| Criterion | Verification |
|---|---|
| Independent | yes, it does not depend on moderation |
| Negotiable | yes, the details (dates, cancellation) are discussed |
| Valuable | yes, it allows reserving |
| Estimable | yes, the scope is clear |
| Small | yes, a single main action |
| Testable | yes, an acceptance criterion is possible |

---

## 11. Writing the acceptance criteria

### Goal

An acceptance criterion says **how we check** that a story is finished. It describes
an observable behavior, not an intention.

### The Given / When / Then format

```gherkin
Feature: Loan request
  Scenario: Request on an available tool
    Given a member who has no ongoing loan
    And an available tool
    When the member requests this tool on valid dates
    Then the request is created with the status "pending"
    And the owner can see it
```

```gherkin
Feature: Loan request
  Scenario: Tool already lent
    Given a tool that has an ongoing loan
    When another member requests this tool
    Then the request is refused
    And a message explains that the tool is not available
```

```gherkin
Feature: Loan request
  Scenario: Inconsistent dates
    Given a logged-in member
    When they request a loan with a return date before the start date
    Then the request is refused
    And the message indicates the dates to fix
```

Gherkin is the specification language used by Cucumber. The keywords `Feature`,
`Scenario`, `Given`, `When`, `Then` can be translated; here we keep the English form
to stay compatible with most tools.

### Good and bad criterion

| Bad | Why | Good |
|---|---|---|
| "the request works" | we do not know what to observe | "the request is created with the status pending" |
| "the system is fast" | no target | "the response arrives in less than [value] ms at p95" |
| "the user is happy" | not observable | "the user sees a confirmation message" |

**Remember.** An acceptance criterion is the test promise. If it is not testable,
the story is not ready.

---

## 12. Prioritizing with MoSCoW

### The four levels

| Level | Meaning | Question |
|---|---|---|
| **Must** | essential to the MVP | what happens if we do not do it? |
| **Should** | important, but workable around | can we deliver without it, with some inconvenience? |
| **Could** | desirable, not vital | can we postpone it without blocking? |
| **Won't** | excluded from this version | why do we exclude it now? |

### Example for the golden thread

| Priority | Elements |
|---|---|
| Must | catalog, loan request, acceptance, return |
| Should | notifications, loan history |
| Could | multiple photos, advanced search |
| Won't this time | payment, delivery, insurance |

**Trap.** Putting everything in "Must" amounts to not prioritizing. A version that contains
everything is often a version that never ships. Prioritization is a proposal, to be
validated by you.

---

## 13. Building the traceability matrix

### Goal

Prove that each need is covered, and spot the gaps. The matrix links the
identifiers together.

| Need (01) | Requirement | User story | Acceptance criterion | Test |
|---|---|---|---|---|
| track the loans | F-02, F-03 | US-02 | A01, A02 | e2e test "loan request" |
| avoid the double loan | BR-03 | US-02 | A02 | constraint test |
| keep control | F-04 | US-03 | A05 | e2e test "acceptance" |
| handle a dispute | F-06 | US-05 | A06 | e2e test "suspension" |

### What the matrix reveals

- a need without requirement: the need is forgotten;
- a requirement without test: the promise is not verified;
- a test without need: we may be testing something useless;
- a story too big: it touches too many lines at once.

---

## 14. Complete example — the specifications in one page

```mermaid
flowchart TD
    B["Need: track the loans<br/>between neighbors"] --> F["Functional<br/>catalog, request, acceptance, return"]
    B --> N["Non-functional<br/>performance, security, availability"]
    B --> R["Rules<br/>single owner, no double loan"]
    F --> U["Stories<br/>US-01 to US-05"]
    U --> A["Criteria<br/>Given / When / Then"]
    A --> T["Tests<br/>unit, e2e, load"]
```

| Section | Summary |
|---|---|
| Context | neighbors lend tools without reliable tracking |
| Actors | lender, borrower, moderator |
| Functional | publish, view, request, accept, return, suspend |
| Rules | single owner, no double loan, consistent dates, suspended account |
| Non-functional | measured performance, minimized data, controlled access, tested backup |
| Constraints | JSON API, PostgreSQL, limited budget, volunteer moderation, short MVP |
| Priorities | Must: catalog and loan; Should: notifications; Could: search; Won't: payment |
| Traceability | each Must has a story and an acceptance criterion |

---

## 15. Common mistakes

| Symptom | Probable cause | Correction |
|---|---|---|
| The requirements are slogans | we described an intention, not a behavior | rewrite with an actor, an action and a condition |
| All the requirements are "Must" | we did not dare to choose | apply MoSCoW and justify each choice |
| The acceptance criteria are vague | we did not think about the test | write a Given / When / Then example |
| A story contains five features | it is too big | split into smaller, testable stories |
| The business rules are only in the code | we skipped 02 and 03 | write the rule, then protect it with a constraint |
| The non-functional targets are invented | we wanted to look serious | write "to be defined", then measure |
| The document does not talk about errors | we described only the happy case | add the error cases and the expected refusals |
| No traceability | the documents live separately | fill the need → test matrix |

---

## 16. Exercise

### Statement

Take up the preliminary study of the 01 exercise (the book club that lends books).
Write short specifications:

- three functional requirements `F-xx`;
- three business rules `BR-xx`;
- three non-functional requirements `NF-xx` with a target and a measurement;
- two user stories `US-xx`;
- one acceptance criterion `AC-xx` per story, in the Given / When / Then format;
- a MoSCoW prioritization;
- a traceability matrix.

### Constraints

- [ ] No city or country name.
- [ ] No invented number: unmeasured targets stay `[to be defined]`.
- [ ] Each requirement has a stable identifier.
- [ ] Each story is testable.
- [ ] The priority decisions are marked "proposed, to be validated by the decision-maker".

### Hint

Start with the business rules. They help you write precise acceptance criteria,
especially for the refusal cases.

### Correction — excerpt

```markdown
## Functional requirements
| ID | Requirement | Actor | Rule | Priority |
|---|---|---|---|---|
| F-01 | publish a book with a title and a condition | member | the book has a single owner | Must |
| F-02 | request a book on precise dates | member | the dates are mandatory | Must |
| F-03 | mark a book as returned | member | only the current borrower can do it | Must |

## Business rules
| ID | Rule |
|---|---|
| BR-01 | a book belongs to a single member |
| BR-02 | a member cannot borrow their own book |
| BR-03 | a book cannot have two ongoing loans |

## Non-functional requirements
| ID | Requirement | Target | Measurement |
|---|---|---|---|
| NF-01 | read latency | [to be defined] ms at p95 | load test |
| NF-02 | account security | hashed password | code review |
| NF-03 | backup | tested restore | restore exercise |

## User stories
| ID | Story | Priority |
|---|---|---|
| US-01 | As a member, I want to request a book, so that I can read it. | Must |
| US-02 | As a member, I want to return a book, so that I can close the loan. | Must |

## Acceptance criteria
Feature: Book loan
  Scenario: Request on an available book
    Given an available book
    When a member requests it on valid dates
    Then the request is created with the status "pending"

Feature: Book loan
  Scenario: Book already lent
    Given a book with an ongoing loan
    When another member requests it
    Then the request is refused with a clear message

## Prioritization
| Level | Elements |
|---|---|
| Must | catalog, request, return |
| Should | history |
| Could | search |
| Won't this time | payment, delivery |
```

### What the exercise teaches

Good specifications are not long. They are **precise**: each requirement has an
identifier, each story has a test, and each rule has a planned protection.

---

## 17. Exit checklist

- [ ] The context and the scope are written.
- [ ] Each actor has permissions and forbidden actions.
- [ ] Each functional requirement has an identifier and a priority.
- [ ] Each business rule is written in plain English.
- [ ] Each non-functional requirement has a target and a measurement.
- [ ] The targets not yet measured are marked `[to be defined]`.
- [ ] Each technical requirement has a `T-xx` identifier and a verification criterion.
- [ ] Each constraint is classified (technical, legal, economic, operational, schedule).
- [ ] Each user story follows the format "As a… I want… so that…".
- [ ] Each user story passes the INVEST check.
- [ ] Each story has at least one observable acceptance criterion.
- [ ] The MoSCoW prioritization is filled in and justified.
- [ ] The traceability matrix links need, requirement, story, criterion and test.
- [ ] The decisions are marked "proposed, to be validated by the decision-maker".
- [ ] No city or country name appears in the examples.
- [ ] The sources are cited and present in `SOURCES.md`.

---

## 18. Sources

- **ISO/IEC/IEEE 29148:2018** — *Systems and software engineering — Life cycle processes
  — Requirements engineering*. Edition 2, November 2018. Official page:
  <https://www.iso.org/standard/72089.html>. Reference for the structure of requirements,
  their characteristics and their management.
- **IIBA** — *A Guide to the Business Analysis Body of Knowledge (BABOK Guide)*, version 3.
  Official page: <https://www.iiba.org/knowledgehub/business-analysis-body-of-knowledge-babok-guide/>.
  Useful techniques: acceptance and evaluation criteria, analysis of non-functional
  requirements, user stories, data dictionary, role and permission matrix.
- **ISO/IEC 25010:2023** — *Systems and software engineering — SQuaRE — Product quality
  model*. Edition 2, November 2023. Official page:
  <https://www.iso.org/standard/78176.html>. Reference model for the quality
  requirements.
- **Karl Wiegers and Joy Beatty** — *Software Requirements*, 3rd edition, Microsoft Press,
  2013, ISBN 978-0-7356-7966-5. Publisher page:
  <https://www.microsoftpressstore.com/store/software-requirements-9780735679665>.
  Chapters on business requirements, writing, prioritization and validation.
- **Mike Cohn** — *User Stories Applied: For Agile Software Development*, Addison-Wesley,
  2004, ISBN 978-0-321-20568-1. Publisher page:
  <https://www.pearson.com/en-us/subject-catalog/p/user-stories-applied-for-agile-software-development/P200000009116/9780321205681>.
  Reference for the format and use of user stories.
- **Bill Wake** — "INVEST in Good Stories, and SMART Tasks", XP123, August 17, 2003.
  <https://xp123.com/invest-in-good-stories-and-smart-tasks/>. The six qualities of a
  good story.
- **Ron Jeffries** — "Essential XP: Card, Conversation, Confirmation".
  <https://ronjeffries.com/xprog/articles/expcardconversationconfirmation/>. The three
  components of a story.
- **Cucumber** — *Gherkin Reference*. <https://cucumber.io/docs/gherkin/reference/>.
  `Feature`, `Scenario`, `Given`, `When`, `Then` syntax and executable examples.
- **Agile Business Consortium** — "What is MoSCoW Prioritization?".
  <https://www.agilebusiness.org/resource/what-is-moscow-prioritization/>. Definition of the
  four levels and prioritization rules.
- **Ken Schwaber and Jeff Sutherland** — *The Scrum Guide*, November 2020.
  <https://scrumguides.org/scrum-guide.html>. Definition of Done and of the
  increment.
- **RFC 9457** — *Problem Details for HTTP APIs*, July 2023.
  <https://www.rfc-editor.org/rfc/rfc9457.html>. Stable format for the API errors, to
  use when the acceptance criteria touch the error responses.
- **OpenAPI Initiative** — *OpenAPI Specification v3.1.0*, February 15, 2021.
  <https://spec.openapis.org/oas/v3.1.0.html>. Standard for describing an HTTP API,
  used by the technical requirement T-01.

All the explanations of this module are original. The sources serve to verify the
notions, not to copy passages.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [01 — Preliminary study: need, current situation, competitors, feasibility, risks](01-preliminary-study.md) · **Next step:** [03 — Merise: CDM, LDM, PDM, business rules, data dictionary](03-merise.md)
<!-- parcours-nav-footer:end -->
