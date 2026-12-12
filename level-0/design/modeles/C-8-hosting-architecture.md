# Design dossier "Architecture and hosting" — [Project name]

> **Status**: draft · **Author**: [name] · **Date**: [YYYY-MM-DD]
> **Project**: [short name] · **Version**: [0.1] · **Builds on**: [C-2, C-6, C-7]
>
> This document is a proposal, for you to validate.

---

## 0. How to use

- Fill in in order: qualities, constraints, architecture, hosting,
  costs, decisions, exit.
- Every price is dated, sourced and compared over 36 months.
- No city or country names in the examples.
- Delete the brackets `[...]`.
- The choices are marked "proposed, for you to validate".

---

## 1. Context and constraints

| Element | Content |
|---|---|
| Project | [name] |
| Domain | [domain] |
| Team size | [number or roles] |
| Skills | [Linux / cloud / database / network] |
| Budget | [assumption] |
| Legal constraint | [residency, retention] |
| Planned load | [assumption] |
| Expected availability | [assumption] |
| Date | [YYYY-MM-DD] |

---

## 2. Quality characteristics

| Characteristic | Target | Measurement | Priority |
|---|---|---|---|
| Performance | [p95] | [test] | [Must] |
| Availability | [%] | [metrics] | [ ] |
| Scalability | [factor] | [load test] | [ ] |
| Maintainability | [criterion] | [review] | [ ] |
| Security | [ASVS level] | [review + tests] | [ ] |
| Cost | [budget] | [invoice] | [ ] |
| Simplicity | [number of components] | [review] | [ ] |
| Portability | [procedure] | [export test] | [ ] |

**Reminder.** Two or three characteristics dominate. Write which ones and
why.

---

## 3. Chosen architecture

| Element | Proposed decision | Justification |
|---|---|---|
| Style | [modular monolith / services / other] | [qualities, team, load] |
| Modules | [list] | [business contexts] |
| Communication | [internal / HTTP / events] | [need] |
| Data | [one database / database per service] | [transactions, ownership] |
| Deployment | [one block / several] | [frequency, team] |
| Transactions | [local / sagas] | [consistency] |
| Asynchronous | [none / queue] | [long tasks] |

### Container diagram

```mermaid
flowchart LR
    U["[User]"] -->|"[HTTPS]"| API["[API]"]
    API -->|"[SQL]"| DB[(" [Database] ")]
    API -->|"[protocol]"| EXT["[External service]"]
    API -->|"[asynchronous]"| W["[Worker]"]
    W --> DB
```

### Boundaries between modules

| Module | Responsibility | Depends on | Does not depend on |
|---|---|---|---|
| [module] | [responsibility] | [modules] | [modules] |
| [ ] | [ ] | [ ] | [ ] |

### Dependency rule

- [ ] A module does not access another module's tables directly.
- [ ] Each module exposes a public interface.
- [ ] Dependencies are verified by a review or a test.
- [ ] Transactions remain local to a module.

---

## 4. Splitting into services

| Signal | Present? | Evidence | Module concerned |
|---|---|---|---|
| Independent deployment | [yes/no] | [measurement] | [module] |
| Autonomous team | [yes/no] | [organization] | [ ] |
| Asymmetric load | [yes/no] | [measurement] | [ ] |
| Failure isolation | [yes/no] | [incident] | [ ] |
| Incompatible data | [yes/no] | [model] | [ ] |
| Compliance | [yes/no] | [rule] | [ ] |

### Accepted costs if we split

| Cost | Impact | Control measure |
|---|---|---|
| Network | [latency] | [timeouts] |
| Transactions | [sagas] | [compensation] |
| Data | [duplication] | [ownership] |
| Observability | [traces] | [correlation] |
| CI/CD | [pipelines] | [automation] |
| Security | [mTLS / tokens] | [rotation] |
| Operations | [on-call] | [runbooks] |

### What we refuse

| Option | Reason | Re-evaluation condition |
|---|---|---|
| [microservices] | [no signal] | [measurement] |
| [Kubernetes] | [oversized] | [number of services] |
| [multi-region] | [cost] | [requirement] |

---

## 5. Hosting

| Criterion | Option A | Option B |
|---|---|---|
| Type | [dedicated server / PaaS / containers / serverless] | [ ] |
| What the provider manages | [ ] | [ ] |
| What the team manages | [ ] | [ ] |
| Setup | [ ] | [ ] |
| Operations | [ ] | [ ] |
| Backups | [ ] | [ ] |
| Scaling | [ ] | [ ] |
| Fixed cost | [ ] | [ ] |
| Variable cost | [ ] | [ ] |
| Lock-in | [ ] | [ ] |
| Single point | [ ] | [ ] |
| Suitable if | [ ] | [ ] |

### Deployment diagram

```mermaid
flowchart LR
    U["[Users]"] -->|"[HTTPS]"| P["[Proxy / TLS]"]
    P --> APP["[Application]"]
    APP --> DB[(" [Database] ")]
    APP --> OBJ[(" [Storage] ")]
    APP -->|"[backup]"| BKP[(" [Backup] ")]
```

---

## 6. Cost model

### 6.1 Assumptions

| Data | Value | Source / assumption |
|---|---|---|
| Active users | [ ] | [assumption] |
| Requests per month | [ ] | [assumption] |
| Storage | [ ] | [assumption] |
| Outbound traffic | [ ] | [assumption] |
| Comparison period | 36 months | choice |

### 6.2 Budget over 36 months

| Item | Offer | Observed price | Date | Unit | Renewal | Commitment | 36-month total |
|---|---|---|---|---|---|---|---|
| Compute | [ ] | [ ] | [ ] | [month] | [ ] | [ ] | [ ] |
| Database | [ ] | [ ] | [ ] | [month] | [ ] | [ ] | [ ] |
| Storage | [ ] | [ ] | [ ] | [GB/month] | [ ] | [ ] | [ ] |
| Backups | [ ] | [ ] | [ ] | [GB/month] | [ ] | [ ] | [ ] |
| Outbound traffic | [ ] | [ ] | [ ] | [GB] | [ ] | [ ] | [ ] |
| Domain | [ ] | [ ] | [ ] | [year] | [ ] | [ ] | [ ] |
| Certificate | [ ] | [ ] | [ ] | [year] | [ ] | [ ] | [ ] |
| Monitoring | [ ] | [ ] | [ ] | [month] | [ ] | [ ] | [ ] |
| Support | [ ] | [ ] | [ ] | [month] | [ ] | [ ] | [ ] |
| Human time | [ ] | [ ] | [ ] | [month] | — | — | [ ] |
| **Total** | | | | | | | **[ ]** |

### 6.3 Hidden costs

| Cost | Present? | Estimate | Action |
|---|---|---|---|
| Egress | [yes/no] | [ ] | [measurement] |
| Backups | [ ] | [ ] | [ ] |
| Snapshots | [ ] | [ ] | [ ] |
| IOPS | [ ] | [ ] | [ ] |
| IPv4 | [ ] | [ ] | [ ] |
| NAT | [ ] | [ ] | [ ] |
| Logs | [ ] | [ ] | [ ] |
| Support | [ ] | [ ] | [ ] |
| Licenses | [ ] | [ ] | [ ] |
| Domain renewal | [ ] | [ ] | [ ] |
| Human time | [ ] | [ ] | [ ] |

### 6.4 Commitment

| Question | Answer |
|---|---|
| Billing model | [usage / monthly / annual / 3 years] |
| Minimum term | [ ] |
| Cancellable? | [yes/no] |
| Renewal price | [ ] |
| Price cap | [ ] |
| Exit fees | [ ] |
| Main risk | [ ] |

---

## 7. Decisions (ADRs)

| ADR | Topic | Status | Link |
|---|---|---|---|
| [0001] | [architecture style] | [proposed] | [path] |
| [0002] | [hosting] | [proposed] | [path] |
| [0003] | [database] | [proposed] | [path] |

### ADR-0001 — [Title]

- **Status**: proposed, for you to validate
- **Date**: [YYYY-MM-DD]
- **Decision**: [one or two sentences]
- **Alternatives**: [list and reasons]
- **Consequences**: [positive, negative, actions]

---

## 8. Backup, recovery and exit

| Topic | Decision | Owner | Evidence |
|---|---|---|---|
| Backup frequency | [ ] | [ ] | [log] |
| Backup location | [ ] | [ ] | [config] |
| Encryption | [ ] | [ ] | [config] |
| Restore test | [ ] | [ ] | [date] |
| RTO | [ ] | [ ] | [test] |
| RPO | [ ] | [ ] | [test] |
| Data export | [ ] | [ ] | [trial] |
| Provider change | [ ] | [ ] | [procedure] |

**Reminder.** A backup that has not been restored is not a proven backup.

---

## 9. Risks

| ID | Risk | Probability | Impact | Mitigation | Status |
|---|---|---|---|---|---|
| R-01 | [ ] | [ ] | [ ] | [ ] | [open] |
| R-02 | [ ] | [ ] | [ ] | [ ] | [ ] |
| R-03 | [ ] | [ ] | [ ] | [ ] | [ ] |

### Assumptions to measure

| ID | Assumption | How to measure it | Date |
|---|---|---|---|
| H-01 | [ ] | [ ] | [ ] |
| H-02 | [ ] | [ ] | [ ] |

---

## 10. Sources

| Source | Link | Used for |
|---|---|---|
| [Fowler, Monolith First] | [URL] | [decision] |
| [Microsoft, Architecture Styles] | [URL] | [styles] |
| [Microsoft, Cost Optimization] | [URL] | [costs] |
| [AWS Savings Plans] | [URL] | [commitment] |
| [OVHcloud domains] | [URL] | [renewal] |
| [Hetzner pricing] | [URL] | [billing] |

Reminder: sources must be official or recognized, with a verified link.
See `SOURCES.md`.

---

## 11. Exit checklist

- [ ] The dominant quality characteristics are written with a target.
- [ ] The style is chosen and justified.
- [ ] The boundaries between modules are explicit.
- [ ] Each potential service answers a measured signal.
- [ ] At least two hosting options are compared.
- [ ] The budget covers 36 months, taxes and options included.
- [ ] The renewal price is used.
- [ ] The commitment and the risk are explicit.
- [ ] The hidden costs are listed.
- [ ] Human time is counted.
- [ ] Backup and restore are planned.
- [ ] Exit and export are planned.
- [ ] The ADRs exist.
- [ ] The choices are marked "proposed, for you to validate".
- [ ] No city or country name appears.
