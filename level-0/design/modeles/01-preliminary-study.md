# Preliminary study — [Project name]

> **Status**: draft · **Author**: [name] · **Date**: [YYYY-MM-DD]
> **Project**: [short name] · **Version**: [0.1]
>
> This document is a proposal, to be validated by the decision-maker.

---

## 0. How to use

- Fill in each section. Remove the brackets `[...]` and the help lines.
- If information is missing, write "to verify" or "assumption". Do not invent anything.
- Do not put any city or country name in the examples.
- Never present a decision as already made: write "proposed, to be validated by the decision-maker".

---

## 1. Framing sheet

| Element | Content |
|---|---|
| Sponsor | [who asks for the project, who decides] |
| Problem | [what causes difficulty today, in three sentences maximum] |
| Expected result | [what will be different if the project succeeds] |
| Success criterion | [observable behavior, without invented number] |
| Known constraints | [time, budget, skills, hardware, law] |
| In scope | [what the project does] |
| Out of scope | [what the project does not do] |

**Is the problem written without naming a technology?** [yes / no, to fix]

---

## 2. Need and actors

### 2.1 Actors

| Actor | What they want to do | Permissions | Forbidden | Frequency |
|---|---|---|---|---|
| [actor 1] | [use case] | [permissions] | [forbidden] | [frequency] |
| [actor 2] | [use case] | [permissions] | [forbidden] | [frequency] |
| [actor 3] | [use case] | [permissions] | [forbidden] | [frequency] |

### 2.2 Main use cases

| ID | Use case | Actor | Expected result |
|---|---|---|---|
| U01 | [action] | [actor] | [observable result] |
| U02 | [action] | [actor] | [observable result] |
| U03 | [action] | [actor] | [observable result] |

### 2.3 Known business rules

| ID | Rule | Why it exists |
|---|---|---|
| BR-01 | [rule in plain English] | [justification] |
| BR-02 | [rule in plain English] | [justification] |
| BR-03 | [rule in plain English] | [justification] |

---

## 3. Current situation

| Element | Observation | Evidence |
|---|---|---|
| Current process | [how we do it today] | [document, interview, anonymized screenshot] |
| Tools | [messaging, spreadsheet, paper, memory] | [evidence] |
| Data already present | [names, contacts, dates, photos] | [evidence] |
| Pain point 1 | [concrete problem] | [evidence] |
| Pain point 2 | [concrete problem] | [evidence] |
| Current cost | [time lost, errors, duplicates] | [to measure / source] |
| Workarounds | [what people already do to compensate] | [evidence] |

**Does each pain point have evidence?** [yes / no, to complete]

---

## 4. Competitors and alternatives

### 4.1 Options studied

| Option | Type | Strengths | Weaknesses | Cost | Provisional verdict |
|---|---|---|---|---|---|
| Do nothing | status quo | [strengths] | [weaknesses] | [cost] | [verdict] |
| [existing service] | use | [strengths] | [weaknesses] | [cost] | [verdict] |
| [tool to adapt] | adapt | [strengths] | [weaknesses] | [cost] | [verdict] |
| Build | build | [strengths] | [weaknesses] | [cost] | [verdict] |

### 4.2 Comparison criteria

| Criterion | Question | Option 1 | Option 2 | Option 3 |
|---|---|---|---|---|
| Need coverage | which use cases are covered? | [ ] | [ ] | [ ] |
| Cost | subscription, hosting, maintenance | [ ] | [ ] | [ ] |
| Data | where does the data go, can it be exported? | [ ] | [ ] | [ ] |
| Control | can we adapt the rules? | [ ] | [ ] | [ ] |
| Dependency | what happens if the provider closes? | [ ] | [ ] | [ ] |
| Complexity | learning and maintenance time | [ ] | [ ] | [ ] |
| Compliance | personal-data rules respected? | [ ] | [ ] | [ ] |

**No text, screen or code of a competitor is copied.** [to verify]

---

## 5. Feasibility

| Family | Question | Answer | Evidence or assumption | Status |
|---|---|---|---|---|
| Technical | do we have the skills, the tools, the hardware? | [answer] | [evidence / assumption] | [verified / assumption] |
| Economic | can we pay for hosting, tools, time? | [answer] | [quote / budget / to estimate] | [verified / assumption] |
| Legal and regulatory | which data, which obligations, which contracts? | [answer] | [text / opinion / to verify] | [verified / assumption] |
| Operational | who moderates, who maintains, who answers? | [answer] | [role / procedure] | [verified / assumption] |
| Schedule | can we deliver a first useful version in time? | [answer] | [breakdown] | [verified / assumption] |

**No budget or duration invented.** [to verify]

---

## 6. Risks

### 6.1 Scales

| Scale | Values |
|---|---|
| Probability | low / medium / high |
| Impact | low / medium / high / very high |
| Priority | [chosen computation rule] |

### 6.2 Register

| ID | Risk | Cause | Effect | Probability | Impact | Treatment | Owner | Follow-up date |
|---|---|---|---|---|---|---|---|---|
| R-01 | [risk] | [cause] | [effect] | [ ] | [ ] | [avoid / reduce / transfer / accept] | [ ] | [ ] |
| R-02 | [risk] | [cause] | [effect] | [ ] | [ ] | [ ] | [ ] | [ ] |
| R-03 | [risk] | [cause] | [effect] | [ ] | [ ] | [ ] | [ ] | [ ] |

**Does each risk have an owner and a follow-up date?** [yes / no, to complete]

---

## 7. Recommendation

| Element | Content |
|---|---|
| Date | [YYYY-MM-DD] |
| Author | [name] |
| Recommendation | [GO / NO GO / POC] |
| Justification | [three to five sentences, linked to the previous sections] |
| Conditions | [what must be true to continue] |
| Next step | [specifications / stop / POC] |
| Status | proposed, to be validated by the decision-maker |

### What could make the recommendation change

- [condition 1];
- [condition 2];
- [condition 3].

---

## 8. Sources

| Source | Link | Used for |
|---|---|---|
| [title] | [URL] | [section] |
| [title] | [URL] | [section] |

Reminder: the sources must be official or recognized, with a verified link. See
`SOURCES.md`.

---

## 9. Exit checklist

- [ ] The problem is written without naming a technology.
- [ ] The actors and their permissions are listed.
- [ ] The current situation has at least one piece of evidence per pain point.
- [ ] Three alternatives are compared, including "do nothing".
- [ ] The five families of feasibility are covered.
- [ ] Each "yes" has evidence or is marked "assumption".
- [ ] The register contains at least three risks with a treatment.
- [ ] The recommendation is GO, NO GO or POC, with conditions.
- [ ] The mention "proposed, to be validated by the decision-maker" is present.
- [ ] No number is presented as a fact without source or measurement.
- [ ] No city or country name appears in the examples.
