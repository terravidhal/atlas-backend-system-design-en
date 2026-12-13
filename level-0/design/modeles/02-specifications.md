# Specifications — [Project name]

> **Status**: draft · **Author**: [name] · **Date**: [YYYY-MM-DD]
> **Project**: [short name] · **Version**: [0.1] · **Based on**: [preliminary study]
>
> This document is a proposal, to be validated by the decision-maker.

---

## 0. How to use

- Fill in each section. Remove the brackets `[...]`.
- Each requirement has a stable identifier: `F-xx`, `BR-xx`, `NF-xx`, `C-xx`, `US-xx`,
  `AC-xx`.
- If a target is not measured yet, write `[to be defined]`. Do not invent a number.
- No city or country name in the examples.
- Never present a decision as already made: write "proposed, to be validated by the decision-maker".

---

## 1. Context and scope

| Element | Content |
|---|---|
| Problem | [summary of the preliminary study] |
| Objective | [expected result] |
| Users | [main actors] |
| In scope | [what the system does] |
| Out of scope | [what the system does not do] |
| Major constraints | [time, budget, law, hosting] |

---

## 2. Actors and permissions

| Actor | Use case | Permissions | Forbidden |
|---|---|---|---|
| [actor 1] | [use case] | [permissions] | [forbidden] |
| [actor 2] | [use case] | [permissions] | [forbidden] |
| [actor 3] | [use case] | [permissions] | [forbidden] |

---

## 3. Functional requirements

| ID | Requirement | Actor | Rule | Priority | Acceptance criterion |
|---|---|---|---|---|---|
| F-01 | [expected action] | [actor] | [condition] | [Must / Should / Could / Won't] | [AC-xx] |
| F-02 | [expected action] | [actor] | [condition] | [ ] | [AC-xx] |
| F-03 | [expected action] | [actor] | [condition] | [ ] | [AC-xx] |

**Reminder.** A requirement must be testable. If you cannot write a test, rewrite it.

---

## 4. Business rules

| ID | Business rule | Justification | Planned protection | Planned test |
|---|---|---|---|---|
| BR-01 | [rule in plain English] | [why] | [constraint / code / trigger] | [test] |
| BR-02 | [rule in plain English] | [why] | [ ] | [ ] |
| BR-03 | [rule in plain English] | [why] | [ ] | [ ] |

---

## 5. Non-functional requirements

| ID | Requirement | Target | Measurement | Priority | Justification |
|---|---|---|---|---|---|
| NF-01 | [performance] | [to be defined] | [load test] | [ ] | [ ] |
| NF-02 | [availability] | [to be defined] | [monitoring] | [ ] | [ ] |
| NF-03 | [security] | [expected control] | [review / test] | [ ] | [ ] |
| NF-04 | [maintainability] | [modules, tests] | [review / CI] | [ ] | [ ] |
| NF-05 | [accessibility / compatibility] | [target] | [manual test / tool] | [ ] | [ ] |

**No numerical target is invented.** The values `[to be defined]` will be set after
measurement, with you.

---

## 6. Technical requirements

| ID | Technical requirement | Verification criterion | Priority |
|---|---|---|---|
| T-01 | [technical requirement] | [test / review / linter] | [ ] |
| T-02 | [technical requirement] | [ ] | [ ] |
| T-03 | [technical requirement] | [ ] | [ ] |

**Reminder.** A technical requirement describes a verifiable result. A constraint limits the
choices. Do not mix the two.

---

## 7. Constraints

| ID | Constraint | Type | Consequence |
|---|---|---|---|
| 01 | [technical constraint] | technical | [consequence] |
| 02 | [legal constraint] | legal | [consequence] |
| 03 | [economic constraint] | economic | [consequence] |
| 04 | [operational constraint] | operational | [consequence] |
| 05 | [schedule constraint] | schedule | [consequence] |

---

## 8. User stories

| ID | User story | Actor | Priority | Linked story |
|---|---|---|---|---|
| US-01 | As a [actor], I want [action], so that [benefit]. | [actor] | [ ] | [F-xx] |
| US-02 | As a [actor], I want [action], so that [benefit]. | [actor] | [ ] | [F-xx] |
| US-03 | As a [actor], I want [action], so that [benefit]. | [actor] | [ ] | [F-xx] |

### INVEST check

| Story | Independent | Negotiable | Valuable | Estimable | Small | Testable |
|---|---|---|---|---|---|---|
| US-01 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| US-02 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| US-03 | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

---

## 9. Acceptance criteria

```gherkin
Feature: [feature name]
  Scenario: [happy case]
    Given [initial context]
    And [another condition]
    When [action]
    Then [observable result]
    And [another observable result]

  Scenario: [error case]
    Given [context]
    When [invalid action]
    Then [expected refusal]
    And [observable message or effect]
```

| ID | Story | Scenario | Expected result | Test level |
|---|---|---|---|---|
| A01 | US-01 | [happy case] | [result] | [unit / e2e / manual] |
| A02 | US-01 | [error case] | [refusal] | [ ] |
| A03 | US-02 | [happy case] | [result] | [ ] |

---

## 10. MoSCoW prioritization

| Level | Elements | Justification |
|---|---|---|
| Must | [ ] | [ ] |
| Should | [ ] | [ ] |
| Could | [ ] | [ ] |
| Won't this time | [ ] | [ ] |

**The prioritization is a proposal, to be validated by the decision-maker.**

---

## 11. Traceability matrix

| Need (01) | Requirement | User story | Acceptance criterion | Test |
|---|---|---|---|---|
| [need] | [F-xx] | [US-xx] | [AC-xx] | [test] |
| [need] | [F-xx] | [US-xx] | [AC-xx] | [test] |
| [need] | [NF-xx] | — | [AC-xx] | [test] |

**Check the gaps:** need without requirement, requirement without test, test without need.

---

## 12. Assumptions and open questions

### Assumptions

| ID | Assumption | Impact if it is wrong | How to verify it |
|---|---|---|---|
| H-01 | [assumption] | [impact] | [method] |
| H-02 | [assumption] | [impact] | [method] |

### Open questions

| ID | Question | To whom | Deadline |
|---|---|---|---|
| Q-01 | [question] | [person / role] | [date] |
| Q-02 | [question] | [person / role] | [date] |

---

## 13. Sources

| Source | Link | Used for |
|---|---|---|
| [title] | [URL] | [section] |
| [title] | [URL] | [section] |

Reminder: the sources must be official or recognized, with a verified link. See
`SOURCES.md`.

---

## 14. Exit checklist

- [ ] The context and the scope are written.
- [ ] Each actor has permissions and forbidden actions.
- [ ] Each functional requirement has an identifier and a priority.
- [ ] Each business rule is written in plain English.
- [ ] Each non-functional requirement has a target and a measurement.
- [ ] The unmeasured targets are marked `[to be defined]`.
- [ ] Each technical requirement has a `T-xx` identifier and a verification criterion.
- [ ] Each constraint is classified.
- [ ] Each user story follows the format "As a… I want… so that…".
- [ ] Each user story passes the INVEST check.
- [ ] Each story has at least one observable acceptance criterion.
- [ ] The MoSCoW prioritization is filled in and justified.
- [ ] The traceability matrix is complete.
- [ ] The decisions are marked "proposed, to be validated by the decision-maker".
- [ ] No city or country name appears in the examples.
