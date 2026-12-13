# 09 — Organization: agile, splitting work, estimation, test strategy, definition of "done"

<!-- parcours-nav:start -->
> **You are here: step 14 of 47 in the path.** Block: Design, sheet 09.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Duration**: 4 h · **Prerequisites**: 02, 07, 08 · **Deliverable**: a work
> plan and a test strategy, copied from
> `modeles/09-test-organization.md`.
>
> **Status**: this module is a proposal, to be validated by the decision-maker.

---

## 1. Objective

At the end of this module, you know how to:

- [ ] explain the **agile** values and principles without confusing them with a
      method;
- [ ] choose between **Scrum**, **Kanban** and a simple pull-based flow;
- [ ] split a need into deliverable **vertical slices**;
- [ ] write a **user story** with acceptance criteria;
- [ ] **estimate** in relative terms, with a range and assumptions;
- [ ] build a **test strategy** proportionate to the risk;
- [ ] write a verifiable **definition of "done"**;
- [ ] follow the **flow** without turning indicators into goals;
- [ ] run the useful rituals and remove the others.

**Why this module exists.** A backend that is technically sound can fail because it
is badly split, badly estimated, badly tested or never really finished.
Organization is not paperwork: it is what allows you to deliver in small steps, to
detect early and to keep a sustainable pace. This module gives simple tools, usable
by a single person or by a small team.

**What we do not do yet.** We do not set up a project management tool, we do not
certify anyone, and we do not impose Scrum. We write a work plan and a test
strategy **suited to the project**.

---

## 2. Vocabulary

| Word | Simple definition |
|---|---|
| **Agile** | A set of values and principles for delivering in small steps and adapting. |
| **Scrum** | A lightweight framework with roles, events, artifacts and rules. |
| **Kanban** | A flow method: visualize the work and limit what is in progress. |
| **Backlog** | The ordered list of what could be done. |
| **Epic** | A large need that cannot be delivered in one go. |
| **User story** | A need described from a user's point of view, with a value. |
| **Acceptance criterion** | What must be true for the story to be considered accepted. |
| **Vertical slice** | A piece that goes through all the layers and delivers visible value. |
| **INVEST** | Independent, Negotiable, Valuable, Estimable, Small, Testable. |
| **Story point** | A relative unit of effort, complexity and uncertainty. |
| **Velocity** | The amount of work finished per iteration, used for planning. |
| **Burndown** | A chart of the work remaining over time. |
| **WIP** | *Work In Progress*: work started but not finished. |
| **Lead time** | The time between the request and the delivery. |
| **Cycle time** | The time between the start of the work and the end. |
| **Throughput** | The number of items finished per period. |
| **Spike** | A limited exploration to reduce an uncertainty. |
| **Definition of Done (DoD)** | The list of conditions for an increment to be truly finished. |
| **Definition of Ready (DoR)** | The conditions for a story to be ready to be taken. |
| **Unit test** | A fast test on a small unit of code, without database or network. |
| **Integration test** | A test that verifies several components together, often with a real database. |
| **E2E test** | A test that goes through the application like a user or a client. |
| **Contract test** | A test that verifies that a client and a server respect the same contract. |
| **Load test** | A test that measures the behavior under a given volume. |
| **Flaky test** | A test that passes or fails without a code change. |
| **Test pyramid** | A model that recommends many fast tests and few slow tests. |
| **Retrospective** | A meeting to improve the way of working. |

---

## 3. Agile: values before rituals

### 3.1 The four values

The *Manifesto for Agile Software Development* (2001) proposes four preferences:

| We prefer | To |
|---|---|
| Individuals and their interactions | processes and tools |
| Working software | comprehensive documentation |
| Collaboration with the client | contract negotiation |
| Responding to change | rigidly following a plan |

**Careful.** "On the right" does not mean "useless". Documentation, contract and
plan remain useful. We simply prefer the items on the left when we have to choose.

### 3.2 The twelve principles, in practice

We mainly remember:

- deliver early and often;
- welcome change;
- work together daily;
- deliver working software as the measure of progress;
- keep a sustainable pace;
- aim for technical excellence;
- keep it simple;
- reflect regularly and improve.

### 3.3 Scrum, Kanban, or simple flow

| Approach | Idea | When it helps | When it gets in the way |
|---|---|---|---|
| **Scrum** | short iterations, roles, events, increment | evolving need, small team (fewer than ten people), regular feedback | very small team, very interrupt-driven work, empty rituals |
| **Kanban** | visualize the flow, limit WIP | support, maintenance, continuous flow | need for a rhythm and a short-term goal |
| **Simple flow** | a list, a limit, a review | a single person, short project | several teams, need for coordination |
| **V-model** | sequential phases, final validation | strong regulatory constraints, stable need | a need that changes fast |

**Rule.** A method is not a goal. If the rituals do not produce a decision or useful
feedback, we remove them or change them.

**Anti-patterns.**

- velocity used as a performance rating;
- story points compared between teams;
- the daily that becomes a report to the boss;
- the retrospective without action;
- "agile" without delivery;
- the backlog that grows without prioritization;
- unlimited WIP.

---

## 4. Splitting the work

### 4.1 The hierarchy

```mermaid
flowchart TD
    V["Vision<br/>why the product exists"] --> E["Epic<br/>large need"]
    E --> F["Feature<br/>expected behavior"]
    F --> S["User story<br/>value for an actor"]
    S --> T["Task<br/>technical work"]
    S --> A["Acceptance<br/>criteria"]
```

**Rule.** A story must be able to be **finished within a short iteration**. If it
does not fit, we split it.

### 4.2 The vertical slice

A vertical slice goes through all the layers and delivers visible value.

```mermaid
flowchart LR
    subgraph H["Horizontal split (to avoid)"]
        H1["All the tables"] --> H2["All the services"] --> H3["All the routes"]
    end
    subgraph V["Vertical slice (to prefer)"]
        V1["One route"] --> V2["One service"] --> V3["One table"] --> V4["One test"] --> V5["Visible value"]
    end
```

**Example.** "Create a loan" is a vertical slice: route, validation, service, table,
e2e test. "Create all the tables" is not a vertical slice: it delivers nothing
visible.

### 4.3 Writing a user story

Simple format:

```text
As a [actor],
I want [action],
so that [value].
```

**Example.**

```text
As a member,
I want to request an item of equipment on precise dates,
so that I know whether it is available before traveling.
```

**Acceptance criteria.**

```text
Given an available item of equipment,
when I request a loan on free dates,
then the loan is created and the equipment is no longer offered on those dates.

Given an item of equipment already lent on those dates,
when I request a loan,
then the request is refused with an explicit conflict.
```

### 4.4 INVEST

| Letter | Criterion | Question |
|---|---|---|
| **I** | Independent | Can it be delivered without depending on another story? |
| **N** | Negotiable | Can the details be discussed? |
| **V** | Valuable | Does it bring value to an actor? |
| **E** | Estimable | Can a range be given for it? |
| **S** | Small | Does it fit in one iteration? |
| **T** | Testable | Can a test be written that proves it is done? |

### 4.5 Splitting techniques

| Technique | Example |
|---|---|
| By step of the flow | create → consult → modify → cancel |
| By business rule | simple loan → loan with conflict → loan with extension |
| By data variation | one type of equipment → several types |
| By acceptance criterion | happy case → error case → edge case |
| By actor | member → moderator → administrator |
| By interface | API first → notification afterwards |

**Pitfall.** Splitting by technical layer ("the database", "the services", "the
routes") creates stories that are invisible and that never finish.

---

## 5. Estimating

### 5.1 Estimating in relative terms

We do not predict exact hours on a vague need. We compare stories with each other.

**Methods.**

| Method | How | When |
|---|---|---|
| **Story points** | relative scale (1, 2, 3, 5, 8, 13…) | team, regular backlog |
| **T-shirt sizes** | XS, S, M, L, XL | quick estimation |
| **Ideal days** | time without interruption | small team, concrete need |
| **Planning poker** | everyone proposes, we discuss the gaps | avoid anchoring |
| **Three points** | optimistic, probable, pessimistic | need for a range |

**Rule.** A story point is not an hour. It mixes effort, complexity, uncertainty and
dependencies. We do not compare it between teams.

### 5.2 The range, not the single figure

```mermaid
flowchart LR
    A["Vague need"] --> B["Wide range"]
    B --> C["Spike or clarification"]
    C --> D["Narrower range"]
    D --> E["Iteration commitment"]
```

**Simple three-point formula.**

- Optimistic: `O`
- Probable: `P`
- Pessimistic: `Pe`
- Estimate: `(O + 4P + Pe) ÷ 6`

**Example.** O = 2, P = 4, Pe = 8 → (2 + 16 + 8) ÷ 6 = **4.3**. We round to a range
"4 to 5", not to "4.33".

### 5.3 Velocity and capacity

- **Velocity** = work finished per iteration, measured after the fact.
- **Capacity** = time actually available in the iteration (holidays, meetings,
  support).
- **Commitment** = what the team thinks it can finish, not what is imposed on it.

**Pitfall.** Using velocity as a goal pushes people to inflate estimates. It is used
to **plan**, not to **judge**.

### 5.4 Spikes

A **spike** is a time-limited exploration to reduce an uncertainty: check an API,
measure a latency, test a library. A spike produces an **answer**, not a feature. We
time-box it.

---

## 6. Following the flow

| Indicator | What it measures | What not to make of it |
|---|---|---|
| **Lead time** | request → delivery | an individual goal |
| **Cycle time** | start → end | a comparison between people |
| **Throughput** | items finished per period | pressure to produce more |
| **WIP** | work in progress | a race for columns |
| **Failure rate** | defects after delivery | a hunt for a culprit |
| **Review time** | wait before feedback | an isolated indicator |

**Rule.** An indicator is used to **ask a question**, not to **close a debate**. We
look at trends, not an isolated figure.

### 6.1 Limiting WIP

Too much work started = nothing finished. A simple limit:

- one person: 1 to 2 topics in progress;
- small team: 3 to 5 stories in progress;
- a "in review" column limited too.

**When a column is full, we help empty it instead of starting something else.**

---

## 7. Test strategy

### 7.1 The pyramid, and its variants

The test pyramid, popularized by Mike Cohn and detailed by Ham Vocke, recommends:

- many **unit tests**, fast and precise;
- some **integration tests**;
- very few **e2e tests**, slow and fragile.

```mermaid
flowchart TD
    E2E["E2E<br/>few, slow, fragile"]
    INT["Integration<br/>some, real database"]
    UNIT["Unit<br/>many, fast"]
    UNIT --> INT --> E2E
```

**Nuance.** The pyramid is not a law. The *Testing Trophy* or the *honeycomb* suit
some systems better. What matters:

1. test at several levels;
2. the higher the level, the fewer the tests;
3. push each verification to the lowest possible level.

### 7.2 The levels and what they prove

| Level | What we test | What it proves | Cost |
|---|---|---|---|
| **Unit** | business rule, computation, invariant | the logic is correct | low |
| **Integration** | repository + real database | persistence and constraints hold | medium |
| **Contract** | client and server respect the contract | no API breakage | medium |
| **E2E API** | route, validation, auth, errors | the real journey works | high |
| **E2E interface** | user journey | the experience works | very high |
| **Load** | throughput, latency, saturation | the system holds the target load | high |
| **Security** | access, roles, injections | the controls resist | medium |

**Rule.** A failing e2e test does not say **where** the bug is. We add a unit or
integration test to isolate the cause.

### 7.3 Testing by risk

Not all paths deserve the same effort. We prioritize:

| Risk | Example | Test effort |
|---|---|---|
| **High** | payment, access permission, deletion | unit + integration + e2e + review |
| **Medium** | creation of a loan | unit + e2e |
| **Low** | reference list | unit or integration |

**Source.** ISO/IEC/IEEE 29119 describes a risk-based testing approach: we
concentrate effort on what matters.

### 7.4 The tests not to forget

- **Error cases**: 400, 401, 403, 404, 409, 422, 500.
- **Edge cases**: empty, very long, special characters, duplicate.
- **Authorization**: a member does not read another's object.
- **Idempotency**: a replay does not create a duplicate.
- **Concurrency**: two simultaneous requests on the same equipment.
- **Time**: expiration, time zones, deadlines.
- **Files**: type, size, name, content.
- **Secrets**: no secret in the logs nor in the repository.

### 7.5 Flaky tests and CI

A **flaky** test is a test that fails without a code change. It destroys trust. We
fix it or remove it, we do not ignore it.

**CI rules.**

- unit tests on each push;
- integration tests with a real database;
- e2e tests on the critical journeys;
- dependency analysis;
- reproducible build;
- no ignored test without a ticket and a date.

```mermaid
flowchart LR
    A["Commit"] --> B["Lint"]
    B --> C["Unit tests"]
    C --> D["Integration tests"]
    D --> E["E2E tests"]
    E --> F["Build"]
    F --> G["Artifact"]
```

---

## 8. Definition of Done

### 8.1 What it is

The *Definition of Done* is a formal description of the state of an increment when
it reaches the product's quality criteria. In Scrum 2020, it is created by the team
and applies to the increment. A story that does not respect it is not finished: it
returns to the backlog.

**DoD ≠ acceptance criteria.**

- The **acceptance criteria** say what **this story** must do.
- The **DoD** says what **every** increment must respect (quality, tests,
  documentation, security, deployment).

### 8.2 Example of a DoD

```markdown
# Definition of Done — [project]

A story is finished when:

## Code
- [ ] The code is reviewed by another person (or self-reviewed cold if solo).
- [ ] The code follows the project's style.
- [ ] No secret is added to the repository.
- [ ] No unnecessary dependency is added.

## Tests
- [ ] Unit tests cover the business rule.
- [ ] Integration tests cover the database if necessary.
- [ ] E2E tests cover the happy case and at least one error case.
- [ ] The tests pass locally and in CI.
- [ ] No ignored test without a ticket and a date.

## Contract and data
- [ ] The OpenAPI contract is up to date.
- [ ] The migration is versioned and reversible.
- [ ] The necessary indexes exist.

## Security
- [ ] Authorization is checked, including negatively.
- [ ] Inputs are validated.
- [ ] Errors do not reveal internal detail.
- [ ] The dependencies have no known critical vulnerability.

## Operations
- [ ] The useful logs are added, without sensitive data.
- [ ] The necessary metrics or alerts exist.
- [ ] The configuration is documented.
- [ ] Backup or recovery is verified if the story touches it.

## Product
- [ ] The acceptance criteria are demonstrated.
- [ ] The user documentation is updated if necessary.
- [ ] The story is deployable without hidden manual work.
```

### 8.3 Definition of Ready

A story is **ready** when:

- [ ] the actor and the value are clear;
- [ ] the acceptance criteria exist;
- [ ] the dependencies are identified;
- [ ] the blocking questions are lifted;
- [ ] the story is small enough;
- [ ] the mockup or the contract is available if necessary.

**Pitfall.** A DoD that is too long will never be respected. Start with five lines,
add only what avoids a real problem.

---

## 9. The useful rituals

| Ritual | Question | Duration | Output |
|---|---|---|---|
| **Refinement** | What needs to be clarified? | 30 to 60 min | ready stories |
| **Planning** | What can we finish? | 30 to 60 min | goal and commitment |
| **Daily** | What is blocking? | 10 to 15 min | obstacles lifted |
| **Review** | What is demonstrable? | 30 to 60 min | feedback |
| **Retrospective** | What do we change? | 30 to 45 min | 1 to 3 actions |
| **Code review** | Is it safe and readable? | depending on size | merge or fixes |

**Rule.** Each ritual must produce a **decision** or an **artifact**. Otherwise, it
becomes one more meeting.

### 9.1 Measuring without harming

| Question | Indicator | Use |
|---|---|---|
| Are we delivering? | throughput | trend |
| How long do we wait? | lead time | bottleneck |
| Do defects arrive late? | escaped defects | quality |
| Are the tests reliable? | flaky rate | trust |
| Do incidents repeat? | postmortem actions | learning |

**Never** use an indicator to rank people.

---

## 10. Complete example — the golden thread

### 10.1 Epics

| Epic | Value |
|---|---|
| Accounts | let a neighbor sign up and log in |
| Equipment | publish and browse equipment to lend |
| Loans | request, accept, return |
| Moderation | report and handle abuse |

### 10.2 Stories (excerpt)

| ID | Story | Acceptance criteria | Estimate |
|---|---|---|---|
| S-01 | As a visitor, I want to create an account | valid email, strong password, duplicate refused | 3 |
| S-02 | As a member, I want to log in | success, failure, attempt limiting | 3 |
| S-03 | As a member, I want to publish an item of equipment | title, description, photo, owner | 5 |
| S-04 | As a member, I want to request a loan | dates, availability, conflict refused | 5 |
| S-05 | As a moderator, I want to hide a listing | permission checked, logged | 2 |

### 10.3 Test plan (excerpt)

| Level | What we test | Example |
|---|---|---|
| Unit | availability rule | two loans do not overlap |
| Integration | uniqueness constraint | duplicate email refused |
| Contract | loan route | response conforming to OpenAPI |
| E2E | login | 200, 401, 429 |
| E2E | loan | 201, 409 |
| Security | cross access | 403 |
| Load | reading listings | p95 target |

### 10.4 Project DoD

We take up the DoD of section 8.2, adding:

- [ ] the story is demonstrated with `curl` or an e2e test;
- [ ] the audit log is present if the action is sensitive;
- [ ] the personal data added is justified in the 07 table.

### 10.5 Proposed decision

- Streamlined Scrum for a small team, with iterations of one to two weeks.
- Kanban if the work is mostly maintenance and interruptions.
- **Proposed, to be validated by the decision-maker.**

---

## 11. Common mistakes

| Symptom | Likely cause | Correction |
|---|---|---|
| Stories that never finish | horizontal splitting | vertical slices |
| Estimates always wrong | single figures, no range | estimate in relative terms, keep a history |
| Velocity that inflates | used as a goal | plan, do not judge |
| Slow and fragile e2e tests | too many tests at the top | pyramid, more low-level tests |
| Bug discovered in production | no error or edge test | negative cases, review |
| Nobody knows what is finished | no DoD | write a short DoD |
| Retro without effect | no action | 1 to 3 actions maximum |
| Endless daily | status instead of blocking | talk about the obstacles |
| Backlog impossible to prioritize | everything is "Must" | MoSCoW, value |
| Unlimited WIP | everything starts, nothing finishes | WIP limit |
| Ignored tests | delay, flaky | fix or remove with a ticket |
| Indicators used against people | wrong reading | trend, not ranking |

---

## 12. Exercise

### Statement

Take up the golden thread. Produce:

1. three epics and six stories;
2. for each story, acceptance criteria;
3. an estimate in story points with a justification;
4. a split into vertical slices;
5. a test strategy by level;
6. five negative tests;
7. a Definition of Done in ten lines maximum;
8. a Definition of Ready;
9. three flow indicators and their use;
10. a retrospective with two actions.

### Constraints

- [ ] No city or country name.
- [ ] Each story has a value for an actor.
- [ ] Each story is testable.
- [ ] The estimates are ranges, not promises.
- [ ] The DoD is short and verifiable.
- [ ] The choices are marked "proposed, to be validated by the decision-maker".

### Hint

Start with the story that most quickly gives a complete journey: "create an account
then publish an item of equipment". It goes through authentication, validation, the
database, the permissions and the tests. It is a good first vertical slice.

### Correction — excerpt

````markdown
## Stories

| ID | Story | Criteria | Estimate |
|---|---|---|---|
| S-01 | Create an account | valid email, duplicate refused, strong password | 3 |
| S-02 | Log in | success, failure, limiting | 3 |
| S-03 | Publish an item of equipment | title, description, photo, owner | 5 |
| S-04 | Request a loan | dates, availability, conflict | 5 |
| S-05 | Accept a loan | owner only, status | 3 |
| S-06 | Hide a listing | moderator, log | 2 |

## Negative tests

- duplicate email → 409;
- password too short → 400;
- loan on already taken dates → 409;
- member modifying another's loan → 403;
- file too large → 413 or 400;
- route without token → 401.

## DoD (excerpt)

- unit and e2e tests green;
- OpenAPI contract up to date;
- authorization tested negatively;
- no secret in the repository;
- logs without sensitive data;
- story demonstrated.

## Indicators

| Indicator | Use |
|---|---|
| Lead time | find the waits |
| Throughput | delivery trend |
| Flaky rate | trust in the tests |
````

### What the exercise teaches

A useful organization produces **small deliverable slices**, **honest estimates** and
**proofs of quality**. The DoD is not a checkbox: it is the team's quality contract
with itself.

---

## 13. Exit checklist

- [ ] The agile values are understood and applied without dogma.
- [ ] The method (Scrum, Kanban, flow) is chosen and justified.
- [ ] The epics and stories are written with a value.
- [ ] Each story has acceptance criteria.
- [ ] Each story is a vertical slice.
- [ ] The stories respect INVEST.
- [ ] The estimates are relative and given as ranges.
- [ ] Velocity is used to plan, not to judge.
- [ ] The test strategy covers several levels.
- [ ] The error and authorization cases are tested.
- [ ] The fragile tests are handled.
- [ ] The CI runs lint, tests and build.
- [ ] The Definition of Done is written and short.
- [ ] The Definition of Ready is written.
- [ ] The indicators have a defined use.
- [ ] The choices are marked "proposed, to be validated by the decision-maker".
- [ ] No city or country name appears.
- [ ] The sources are cited and listed in `SOURCES.md`.

---

## 14. Sources

- **Agile Alliance** — *Manifesto for Agile Software Development* (2001).
  <https://agilealliance.org/agile101/the-agile-manifesto/>. The four values.
- **Agile Alliance** — *12 Principles Behind the Agile Manifesto*.
  <https://agilealliance.org/agile101/12-principles-behind-the-agile-manifesto>.
  The twelve principles.
- **Ken Schwaber and Jeff Sutherland** — *The Scrum Guide*, November 2020.
  <https://scrumguides.org/scrum-guide.html>. Roles, events, artifacts, increment
  and Definition of Done.
- **Mike Cohn** — *User Stories Applied: For Agile Software Development*,
  Addison-Wesley, 2004, ISBN 978-0-321-20568-1. Format and use of stories.
- **Bill Wake** — "INVEST in Good Stories, and SMART Tasks", 17 August 2003.
  <https://xp123.com/invest-in-good-stories-and-smart-tasks/>. The six INVEST
  criteria.
- **Ron Jeffries** — "Essential XP: Card, Conversation, Confirmation".
  <https://ronjeffries.com/xprog/articles/expcardconversationconfirmation/>. A story
  is a card, a conversation and a confirmation.
- **Cucumber** — *Gherkin Reference*.
  <https://cucumber.io/docs/gherkin/reference/>. Given/When/Then syntax and
  executable examples.
- **Agile Business Consortium** — *MoSCoW Prioritization*.
  <https://www.agilebusiness.org/resource/what-is-moscow-prioritization/>. Must,
  Should, Could, Won't.
- **Martin Fowler** — "Test Pyramid", 1 May 2012.
  <https://martinfowler.com/bliki/TestPyramid.html>. Pyramid and service tests.
- **Ham Vocke / Martin Fowler** — "The Practical Test Pyramid", 26 February 2018.
  <https://martinfowler.com/articles/practical-test-pyramid.html>. Putting it into
  practice, levels, contract tests, ice-cream anti-pattern.
- **Martin Fowler** — "On the Diverse And Fantastical Shapes of Testing",
  2 June 2021. <https://martinfowler.com/articles/2021-test-shapes.html>. Pyramid,
  honeycomb, trophy and the limits of the categories.
- **ISO/IEC/IEEE 29119-1:2022** — *Software and systems engineering — Software
  testing — Part 1: General concepts*.
  <https://www.iso.org/standard/81291.html>. General testing concepts.
- **ISO/IEC/IEEE 29119-2:2021** — *Software and systems engineering — Software
  testing — Part 2: Test processes*.
  <https://www.iso.org/standard/79428.html>. Test process, risk-based approach.
- **ISO/IEC/IEEE 29119-3:2021** — *Software and systems engineering — Software
  testing — Part 3: Test documentation*.
  <https://www.iso.org/standard/79429.html>. Test documentation templates.
- **NIST** — *SP 800-218, Secure Software Development Framework (SSDF) 1.1*.
  <https://csrc.nist.gov/pubs/sp/800/218/final>. Secure development practices to
  integrate into the life cycle.

All the explanations in this module are original. The sources are used to verify
the notions, not to copy passages.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [08 — Choosing your architecture and hosting: monolith, modules, services, costs](08-hosting-architecture.md) · **Next step:** [10 — The complete design dossier (example "Equipment lending between neighbors")](10-complete-design-dossier.md)
<!-- parcours-nav-footer:end -->
