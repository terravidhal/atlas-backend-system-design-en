# Design dossier "Organization, breakdown, estimation and tests" — [Project name]

> **Status**: draft · **Author**: [name] · **Date**: [YYYY-MM-DD]
> **Project**: [short name] · **Version**: [0.1] · **Builds on**: [C-2, C-7]
>
> This document is a proposal, for you to validate.

---

## 0. How to use

- Fill in in order: method, backlog, estimation, tests, DoD, rituals.
- Delete the brackets `[...]`.
- No city or country names in the examples.
- Estimates are ranges, not promises.
- The choices are marked "proposed, for you to validate".

---

## 1. Context and method

| Element | Content |
|---|---|
| Project | [name] |
| Team size | [number or roles] |
| Availability | [hours per week] |
| Proposed method | [lightweight Scrum / Kanban / simple flow] |
| Iteration | [duration] |
| Tracking tool | [board / issue tracker] |
| Date | [YYYY-MM-DD] |

### Why this method

[Two or three sentences: nature of the work, frequency of interruptions, need
for feedback, team size.]

### What we do not do

| Discarded practice | Reason |
|---|---|
| [ritual] | [no decision produced] |
| [metric] | [wrong incentive] |

---

## 2. Backlog

### 2.1 Epics

| ID | Epic | Expected value | Priority |
|---|---|---|---|
| E-01 | [epic] | [value] | [Must] |
| E-02 | [ ] | [ ] | [ ] |
| E-03 | [ ] | [ ] | [ ] |

### 2.2 Stories

| ID | Story | Epic | Value | Priority | Estimate |
|---|---|---|---|---|---|
| S-01 | As a [actor], I want [action], so that [value] | [E-01] | [value] | [Must] | [range] |
| S-02 | [ ] | [ ] | [ ] | [ ] | [ ] |
| S-03 | [ ] | [ ] | [ ] | [ ] | [ ] |
| S-04 | [ ] | [ ] | [ ] | [ ] | [ ] |
| S-05 | [ ] | [ ] | [ ] | [ ] | [ ] |
| S-06 | [ ] | [ ] | [ ] | [ ] | [ ] |

### 2.3 Acceptance criteria

#### S-01 — [title]

```text
Given [context],
when [action],
then [expected result].

Given [error context],
when [action],
then [expected error].
```

#### S-02 — [title]

```text
Given [context],
when [action],
then [expected result].
```

### 2.4 INVEST

| Story | Independent | Negotiable | Valuable | Estimable | Small | Testable |
|---|---|---|---|---|---|---|
| S-01 | [yes/no] | [ ] | [ ] | [ ] | [ ] | [ ] |
| S-02 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| S-03 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

### 2.5 Vertical slices

| Story | Route | Service | Data | Test | Visible value |
|---|---|---|---|---|---|
| S-01 | [route] | [service] | [table] | [test] | [value] |
| S-02 | [ ] | [ ] | [ ] | [ ] | [ ] |

---

## 3. Estimation

### 3.1 References

| Reference story | Points | Why |
|---|---|---|
| [simple story] | 1 | [criterion] |
| [medium story] | 3 | [criterion] |
| [complex story] | 8 | [criterion] |

### 3.2 Estimates

| Story | Optimistic | Likely | Pessimistic | Formula | Retained range |
|---|---|---|---|---|---|
| S-01 | [ ] | [ ] | [ ] | [(O + 4L + P) ÷ 6] | [ ] |
| S-02 | [ ] | [ ] | [ ] | [ ] | [ ] |
| S-03 | [ ] | [ ] | [ ] | [ ] | [ ] |

### 3.3 Assumptions and uncertainties

| ID | Assumption | Impact if wrong | Planned spike |
|---|---|---|---|
| H-01 | [ ] | [ ] | [yes/no] |
| H-02 | [ ] | [ ] | [ ] |

### 3.4 Iteration capacity

| Element | Value |
|---|---|
| Days available | [ ] |
| Meetings and support | [ ] |
| Leave | [ ] |
| Net capacity | [ ] |
| Proposed commitment | [ ] |

**Reminder.** Velocity is for planning, not for judging people.

---

## 4. Test strategy

### 4.1 Levels

| Level | What we test | Tool | Command | Frequency |
|---|---|---|---|---|
| Unit | [rules] | [Jest/Vitest] | `npm test` | every push |
| Integration | [repository + database] | [Testcontainers] | `npm run test:integration` | every push |
| Contract | [OpenAPI] | [linter] | `npm run lint:api` | every push |
| API E2E | [routes] | [supertest] | `npm run test:e2e` | every push |
| Security | [access, roles] | [tests] | [command] | every push |
| Load | [read/write] | [k6] | `k6 run ...` | before go-live |
| Interface | [journeys] | [tool] | [command] | if there is a UI |

### 4.2 What we test by risk

| Risk | Area | Test level | Justification |
|---|---|---|---|
| High | [payment / permissions / deletion] | [unit + integration + e2e] | [impact] |
| Medium | [creation] | [unit + e2e] | [impact] |
| Low | [listing] | [unit] | [impact] |

### 4.3 Negative cases

| ID | Case | Expected result | Level |
|---|---|---|---|
| N-01 | without a token | 401 | e2e |
| N-02 | insufficient role | 403 | e2e |
| N-03 | someone else's object | 403 or 404 | e2e |
| N-04 | invalid body | 400 | e2e |
| N-05 | duplicate | 409 | integration |
| N-06 | date conflict | 409 | e2e |
| N-07 | file too large | 413 or 400 | e2e |
| N-08 | internal error | 500 without detail | e2e |

### 4.4 Test data

| Type | Source | Cleanup |
|---|---|---|
| Test database | [container / dedicated database] | [reset per test] |
| Files | [fixtures] | [deletion] |
| Accounts | [seed data] | [recreation] |
| Secrets | [dummy values] | never a real secret |

### 4.5 Flaky tests

| Test | Symptom | Decision | Ticket |
|---|---|---|---|
| [test] | [intermittent failure] | [fix / remove] | [link] |
| [ ] | [ ] | [ ] | [ ] |

---

## 5. Definition of Ready

- [ ] The actor and the value are clear.
- [ ] The acceptance criteria exist.
- [ ] The dependencies are identified.
- [ ] The blocking questions are resolved.
- [ ] The story fits within the iteration.
- [ ] The contract or the mockup is available if needed.

---

## 6. Definition of Done

```markdown
# Definition of Done — [project]

A story is done when:

## Code
- [ ] The code is reviewed.
- [ ] The project style is followed.
- [ ] No secret is added to the repository.
- [ ] No unnecessary dependency is added.

## Tests
- [ ] Unit tests cover the business rule.
- [ ] Integration tests cover the database if needed.
- [ ] E2E tests cover the happy path and an error case.
- [ ] Tests pass locally and in CI.
- [ ] No test is skipped without a ticket.

## Contract and data
- [ ] The OpenAPI contract is up to date.
- [ ] The migration is versioned and reversible.
- [ ] The necessary indexes exist.

## Security
- [ ] Authorization is tested, including negatively.
- [ ] Inputs are validated.
- [ ] Errors do not reveal internal detail.
- [ ] No known critical vulnerability in the dependencies.

## Operations
- [ ] Useful logs are added, without sensitive data.
- [ ] The necessary metrics or alerts exist.
- [ ] The configuration is documented.
- [ ] Backup or recovery is verified if needed.

## Product
- [ ] The acceptance criteria are demonstrated.
- [ ] Documentation is updated if needed.
- [ ] The story is deployable without hidden manual work.
```

### What is not in the DoD

| Element | Why |
|---|---|
| [task] | [specific to a story, hence an acceptance criterion] |
| [task] | [not verifiable] |

---

## 7. Rituals

| Ritual | When | Duration | Expected output |
|---|---|---|---|
| Refinement | [frequency] | [duration] | stories ready |
| Planning | [frequency] | [duration] | goal and commitment |
| Daily | [frequency] | [duration] | obstacles |
| Review | [frequency] | [duration] | feedback |
| Retrospective | [frequency] | [duration] | actions |
| Code review | [trigger] | [duration] | merge or corrections |

### Retrospective actions

| ID | Action | Owner | Due date | Verification |
|---|---|---|---|---|
| A-01 | [ ] | [ ] | [ ] | [ ] |
| A-02 | [ ] | [ ] | [ ] | [ ] |
| A-03 | [ ] | [ ] | [ ] | [ ] |

---

## 8. Indicators

| Indicator | Definition | Use | Alert threshold |
|---|---|---|---|
| Lead time | request → delivery | find the waiting times | [ ] |
| Cycle time | start → end | find the blockages | [ ] |
| Throughput | items completed per period | trend | [ ] |
| WIP | work in progress | limit | [ ] |
| Escaped defects | bugs after delivery | quality | [ ] |
| Flaky tests | intermittent failures | confidence | [ ] |

**Reminder.** An indicator is used to ask a question, not to rank
people.

---

## 9. Risks and dependencies

| ID | Risk / dependency | Impact | Mitigation | Status |
|---|---|---|---|---|
| R-01 | [ ] | [ ] | [ ] | [open] |
| R-02 | [ ] | [ ] | [ ] | [ ] |
| R-03 | [ ] | [ ] | [ ] | [ ] |

---

## 10. Sources

| Source | Link | Used for |
|---|---|---|
| [Agile Manifesto] | [URL] | [values] |
| [Scrum Guide 2020] | [URL] | [DoD, increment] |
| [User Stories Applied] | [URL] | [stories] |
| [INVEST] | [URL] | [story quality] |
| [Test Pyramid] | [URL] | [strategy] |
| [ISO/IEC/IEEE 29119] | [URL] | [test process] |

Reminder: sources must be official or recognized, with a verified link.
See `SOURCES.md`.

---

## 11. Exit checklist

- [ ] The method is chosen and justified.
- [ ] The epics and stories are written with a value.
- [ ] Each story has acceptance criteria.
- [ ] Each story is a vertical slice.
- [ ] The stories follow INVEST.
- [ ] The estimates are relative and given as ranges.
- [ ] The iteration capacity is calculated.
- [ ] The test strategy covers several levels.
- [ ] The negative cases are listed.
- [ ] The flaky tests are handled.
- [ ] The Definition of Ready exists.
- [ ] The Definition of Done is short and verifiable.
- [ ] The rituals produce a decision or an artifact.
- [ ] The indicators have a defined use.
- [ ] The retrospective actions have an owner and a due date.
- [ ] The choices are marked "proposed, for you to validate".
- [ ] No city or country name appears.
