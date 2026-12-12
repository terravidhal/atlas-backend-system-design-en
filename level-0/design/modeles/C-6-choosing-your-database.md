# Design dossier "Choosing your database" — [Project name]

> **Status**: draft · **Author**: [name] · **Date**: [YYYY-MM-DD]
> **Project**: [short name] · **Version**: [0.1] · **Builds on**: [C-3, C-4, C-5]
>
> This document is a proposal, for you to validate.

---

## 0. How to use

- Fill in in order: context, data, access profiles, requirements,
  candidate families, grid, decision, architecture, operations.
- A volume figure is an **assumption** until it is measured.
- Delete the brackets `[...]` and the help lines.
- No city or country names in the examples.
- The choices are marked "proposed, for you to validate".

---

## 1. Context and constraints

| Element | Content |
|---|---|
| Project | [name] |
| Domain | [domain] |
| Team size | [number or role] |
| Available skills | [SQL / NoSQL / ops] |
| Operating budget | [assumption] |
| Planned hosting | [on-premises / cloud / dedicated server] |
| Legal constraints | [personal data, retention] |
| Date | [YYYY-MM-DD] |

---

## 2. Data inventory

| Data | Description | Links with other data | Sensitive? |
|---|---|---|---|
| [data] | [description] | [links] | [yes / no] |
| [data] | [ ] | [ ] | [ ] |
| [data] | [ ] | [ ] | [ ] |

### Related business rules

| Data | Rule | Expected constraint | Source |
|---|---|---|---|
| [data] | [RG-xx] | [uniqueness / transaction / other] | [C-3] |
| [ ] | [ ] | [ ] | [ ] |

---

## 3. Access profiles

| Dataset | Dominant read | Dominant write | Main queries | Frequency |
|---|---|---|---|---|
| [data] | [by id / range / join / text / graph / vector] | [single / batch / append-only] | [queries] | [order of magnitude] |
| [ ] | [ ] | [ ] | [ ] | [ ] |
| [ ] | [ ] | [ ] | [ ] | [ ] |

### Critical queries

| ID | Query | Data read | Filter | Sort | Latency target |
|---|---|---|---|---|---|
| Q-01 | [description] | [data] | [filter] | [sort] | [assumption] |
| Q-02 | [ ] | [ ] | [ ] | [ ] | [ ] |

---

## 4. Requirements

| ID | Requirement | Target | Measurement | Priority |
|---|---|---|---|---|
| E-01 | Multi-entity transaction | [yes / no, which ones] | [test] | [Must] |
| E-02 | Consistency | [strong / eventual] | [test] | [ ] |
| E-03 | Latency | [p95 target] | [measurement] | [ ] |
| E-04 | Throughput | [writes/s, reads/s] | [measurement] | [ ] |
| E-05 | Volume | [order of magnitude] | [measurement] | [ ] |
| E-06 | Retention | [duration] | [policy] | [ ] |
| E-07 | Backup | [RPO / RTO] | [restore test] | [ ] |
| E-08 | Search | [text / vector / geo] | [test] | [ ] |
| E-09 | Cost | [budget] | [invoice] | [ ] |

**Reminder.** A requirement without a measurable target is a wish. Targets are
assumptions until they are measured.

---

## 5. Candidate families

Tick the families you want to evaluate, then fill in the grid.

| Family | Candidate? | For | Against |
|---|---|---|---|
| Relational | [yes / no] | [reason] | [limitation] |
| Document | [yes / no] | [ ] | [ ] |
| Key-value | [yes / no] | [ ] | [ ] |
| Column | [yes / no] | [ ] | [ ] |
| Graph | [yes / no] | [ ] | [ ] |
| Time series | [yes / no] | [ ] | [ ] |
| Vectors | [yes / no] | [ ] | [ ] |

### Products considered

| Family | Product | Version | License | Justification |
|---|---|---|---|---|
| [family] | [product] | [version] | [license] | [reason] |
| [ ] | [ ] | [ ] | [ ] | [ ] |

---

## 6. Decision grid

### 6.1 Criteria and weights

| Criterion | Question | Weight | Weight justification |
|---|---|---:|---|
| Fit with the model | [question] | [ ] | [ ] |
| Queries | [ ] | [ ] | [ ] |
| Transactions | [ ] | [ ] | [ ] |
| Scaling | [ ] | [ ] | [ ] |
| Latency | [ ] | [ ] | [ ] |
| Operations | [ ] | [ ] | [ ] |
| Skills | [ ] | [ ] | [ ] |
| Cost | [ ] | [ ] | [ ] |
| Ecosystem | [ ] | [ ] | [ ] |
| Exit / migration | [ ] | [ ] | [ ] |

### 6.2 Scoring

Proposed scale: 1 = poor, 3 = acceptable, 5 = excellent.

| Criterion | Weight | [Family 1] | [Family 2] | [Family 3] |
|---|---:|---:|---:|---:|
| Fit with the model | [ ] | [ ] | [ ] | [ ] |
| Queries | [ ] | [ ] | [ ] | [ ] |
| Transactions | [ ] | [ ] | [ ] | [ ] |
| Scaling | [ ] | [ ] | [ ] | [ ] |
| Latency | [ ] | [ ] | [ ] | [ ] |
| Operations | [ ] | [ ] | [ ] | [ ] |
| Skills | [ ] | [ ] | [ ] | [ ] |
| Cost | [ ] | [ ] | [ ] | [ ] |
| Ecosystem | [ ] | [ ] | [ ] | [ ] |
| Exit | [ ] | [ ] | [ ] | [ ] |
| **Weighted total** | | [ ] | [ ] | [ ] |

### 6.3 Eliminatory criteria

| Eliminatory criterion | Verified for [family 1] | Verified for [family 2] | Verified for [family 3] |
|---|---|---|---|
| Multi-entity transaction if required | [yes / no] | [ ] | [ ] |
| Uniqueness constraint if required | [ ] | [ ] | [ ] |
| Proven backup and restore | [ ] | [ ] | [ ] |
| Skill or learning time | [ ] | [ ] | [ ] |

A high score does not make up for a missed eliminatory criterion.

---

## 7. Proposed decision

| Dataset | Family and product | Role | Justification | Status |
|---|---|---|---|---|
| [data] | [family / product] | [source of truth / cache / search] | [access profile] | proposed, for you to validate |
| [ ] | [ ] | [ ] | [ ] | [ ] |

### Source of truth

| Data | Source of truth | Copies / projections | Synchronization |
|---|---|---|---|
| [data] | [database] | [cache / index] | [strategy] |
| [ ] | [ ] | [ ] | [ ] |

### What we refuse

| Rejected option | Reason | When to re-evaluate it |
|---|---|---|
| [database] | [reason] | [measurement condition] |
| [ ] | [ ] | [ ] |

---

## 8. Target data architecture

```mermaid
flowchart LR
    API["[API]"] --> MAIN[(" [Primary database] ")]
    API --> CACHE[(" [Cache] ")]
    MAIN --> EXT["[Extension / index]"]
    API -.->|"[if measured]"| SPECIAL[(" [Specialized database] ")]
```

### Data flows

| Flow | Source | Destination | Mode | Frequency | Loss tolerated? |
|---|---|---|---|---|---|
| [flow] | [source] | [destination] | [sync / async] | [frequency] | [yes / no] |
| [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

---

## 9. Operations

| Topic | Decision | Owner | Test / evidence |
|---|---|---|---|
| Backup | [frequency, location] | [role] | [restore test] |
| Restore | [RTO] | [ ] | [date of the last test] |
| Monitoring | [metrics] | [ ] | [dashboard] |
| Upgrade | [procedure] | [ ] | [rehearsal] |
| Encryption | [at rest / in transit] | [ ] | [configuration] |
| Access | [roles] | [ ] | [review] |
| Cost | [budget] | [ ] | [tracking] |
| Migration / exit | [export] | [ ] | [test] |

**Reminder.** A backup that has not been restored is not a proven backup.

---

## 10. Risks

| ID | Risk | Probability | Impact | Mitigation | Status |
|---|---|---|---|---|---|
| R-01 | [risk] | [low / medium / high] | [low / medium / high] | [action] | [open] |
| R-02 | [ ] | [ ] | [ ] | [ ] | [ ] |

### Assumptions to measure

| ID | Assumption | How to measure it | Planned date |
|---|---|---|---|
| H-01 | [assumption] | [method] | [date] |
| H-02 | [ ] | [ ] | [ ] |

---

## 11. Related ADR

| ADR | Title | Status | Link |
|---|---|---|---|
| [0001] | [database choice] | [proposed] | [path] |

---

## 12. Sources

| Source | Link | Used for |
|---|---|---|
| [title] | [URL] | [section] |
| [title] | [URL] | [section] |

Reminder: sources must be official or recognized, with a verified link.
See `SOURCES.md`.

---

## 13. Exit checklist

- [ ] Each dataset has a written access profile.
- [ ] Volumes are marked as assumptions.
- [ ] Transaction and consistency needs are explicit.
- [ ] Each candidate family is evaluated with the same criteria.
- [ ] The weights are justified.
- [ ] The eliminatory criteria are verified.
- [ ] The decision per dataset is written and justified.
- [ ] A single source of truth is designated per data item.
- [ ] Adding a second database is justified by an access profile.
- [ ] Backup, restore and monitoring are planned.
- [ ] Migration and exit are considered.
- [ ] The decision is marked "proposed, for you to validate".
- [ ] An ADR is planned for the structuring decision.
- [ ] No city or country name appears.
