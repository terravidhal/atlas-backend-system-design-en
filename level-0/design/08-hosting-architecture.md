# 08 — Choosing your architecture and hosting: monolith, modules, services, costs

<!-- parcours-nav:start -->
> **You are here: step 13 of 47 in the path.** Block: Design, sheet 08.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Duration**: 4 h · **Prerequisites**: 02, 04, 05, 06, 07 · **Deliverable**: an
> architecture decision and a hosting budget, copied from
> `modeles/08-hosting-architecture.md`.
>
> **Status**: this module is a proposal, to be validated by the decision-maker.

---

## 1. Objective

At the end of this module, you know how to:

- [ ] connect an architecture to the project's **quality characteristics**;
- [ ] distinguish **monolith**, **modular monolith**, **services** and
      **serverless**;
- [ ] explain why the **modular monolith** is often the right starting point;
- [ ] recognize the **signals** that justify splitting into services;
- [ ] compare **hosting modes** without choosing by fashion;
- [ ] build a **cost model** with renewal price, commitment, taxes and hidden
      costs;
- [ ] read a promotional price without being wrong about the real annual cost;
- [ ] write an architecture and hosting **ADR**;
- [ ] plan the **exit**: how to change host without rewriting everything.

**Why this module exists.** Architecture and hosting are costly decisions. A
premature split into services adds network, partial failures, distributed
transactions and operating costs. Conversely, a monolith without boundaries becomes
impossible to evolve. This module teaches you to choose the **smallest setup that
holds**, then to measure before adding complexity.

**What we do not do yet.** We do not actually deploy (project B12), we do not run a
load test (N0 atlas), and we do not sign a hosting contract. We decide, we estimate
and we write the assumptions.

---

## 2. Vocabulary

| Word | Simple definition |
|---|---|
| **Architecture** | The way the large parts of the system are split up and connected. |
| **Quality characteristic** | A non-functional requirement: performance, availability, security, cost, maintainability. |
| **Monolith** | A single application deployed as a single block. |
| **Modular monolith** | A single deployment, but with internal modules with clear boundaries. |
| **Service** | A component deployed separately, which communicates over the network. |
| **Microservices** | A style where several small independent services compose the application. |
| **Serverless** | A model where the provider manages the servers and bills by usage. |
| **Container** | A package that contains the application and its dependencies. |
| **Orchestrator** | Software that places, restarts and balances containers. |
| **PaaS** | *Platform as a Service*: a platform that manages the system and the deployment. |
| **VPS** | *Virtual Private Server*: a virtual machine that we administer. |
| **IaaS** | *Infrastructure as a Service*: raw resources (machine, network, disk). |
| **SLA** | Service level agreement, with contractual consequences. |
| **SLO** | Service level objective, measured by the team. |
| **TCO** | *Total Cost of Ownership*: the full cost over a period, not only the monthly invoice. |
| **CAPEX** | Initial investment expense. |
| **OPEX** | Recurring operating expense. |
| **Introductory price** | Promotional price of the first period. |
| **Renewal price** | Price billed after the promotion, often higher. |
| **Commitment** | Minimum duration during which you pay, even if you no longer use the service. |
| **Egress** | Data that leaves the provider, often billed. |
| **Elasticity** | The ability to add or remove resources quickly. |
| **Vendor lock-in** | The difficulty of changing provider without rewriting. |
| **Conway** | A system's architecture reflects the structure of the organization that builds it. |

---

## 3. Starting from quality characteristics

An architecture is not chosen because it is "modern". It is chosen because it
favors the qualities that matter **for this project**.

| Characteristic | Question | Example target |
|---|---|---|
| **Performance** | What response time at p95? | [target to measure] |
| **Availability** | How much acceptable downtime? | [target] |
| **Scalability** | What happens if the load doubles? | [assumption] |
| **Maintainability** | Can a feature be added without breaking everything? | [review] |
| **Testability** | Can we test without deploying everything? | [tests] |
| **Security** | Which attack surface do we accept? | [07] |
| **Cost** | What monthly and annual budget? | [budget] |
| **Simplicity** | How many components to operate? | [number] |
| **Portability** | Can we change host? | [procedure] |
| **Compliance** | Where can the data reside? | [rule] |

**Rule.** Two or three characteristics dominate. We write them before choosing. An
architecture that optimizes everything optimizes nothing.

---

## 4. Architecture styles

| Style | Idea | Strengths | Limits | When to choose it |
|---|---|---|---|---|
| **Simple monolith** | A single deployment, often layered. | simple to develop, test and deploy; little network | coupling if the boundaries are not held; a bug can stop everything | small project, small team, simple domain |
| **Modular monolith** | A single deployment, explicit internal modules. | clear boundaries, local transactions, low cost | requires discipline; a shared deployment | small or medium project, several domains |
| **N-tier** | Presentation, logic, data, sometimes cache. | familiar, portable, little rewriting | rigid horizontal layers, shared deployment | migrating an existing system, need for network separation |
| **Web-queue-worker** | An HTTP front end and asynchronous workers. | decouples slow tasks, absorbs spikes | depends on a queue, processing complexity | emails, PDF, imports, long processing |
| **Microservices** | Several independent services, data per service. | independent deployment, autonomous teams, targeted scaling | network, partial failures, distributed transactions, heavy operations | complex domain, several teams, real need for independence |
| **Event-driven** | Components exchange events. | decoupling, reactivity, extensibility | eventual consistency, hard debugging, event schemas | asynchronous flows, system integration |
| **Serverless** | Functions or managed containers, billed by usage. | no server to administer, elasticity | cold start, limits, unpredictable cost at high traffic, lock-in | irregular load, small processing, prototypes |

**Careful.** These styles blend. A monolith can have an asynchronous worker. A
service can be serverless. We choose **per component**, not by overall label.

---

## 5. The modular monolith as a starting point

### 5.1 Why start simple

Martin Fowler describes a constant phenomenon: almost all successes in
microservices started with a monolith that grew, then was split up; almost all
systems designed as microservices from the start ran into serious problems. He calls
the **Microservice Premium** the extra cost of services: automated deployment,
supervision, failure management, eventual consistency, etc.

```mermaid
flowchart LR
    A["Small project"] --> B["Modular<br/>monolith"]
    B -->|"measurement:<br/>load, team,<br/>deployment"| C{"Does a module<br/>need to live<br/>on its own?"}
    C -- no --> B
    C -- yes --> D["Extract<br/>a service"]
    D -->|"measurement"| C
```

**Rule.** We do not pay the complexity of a distributed system before the product
has earned it.

### 5.2 Holding the boundaries in a monolith

A modular monolith is not a big catch-all folder. It imposes:

- **one module per business context** (`comptes`, `materiel`, `emprunts`,
  `moderation`);
- **a public interface** per module, the rest is private;
- **no direct access to another module's tables**;
- **local transactions** inside a module;
- **tests per module** and integration tests at the boundaries;
- **a written dependency rule**: who can call whom.

```mermaid
flowchart TD
    API["API / controllers"] --> C["Accounts module"]
    API --> M["Equipment module"]
    API --> E["Loans module"]
    E -->|"public interface"| M
    E -->|"public interface"| C
    M -.->|"forbidden:<br/>loans tables"| E
```

**Pitfall.** A modular monolith becomes a "distributed system without a network" if
the modules share the same tables and call each other in every direction. The
boundary must be verifiable by a review or an architecture test.

### 5.3 The signals that justify a service

We extract a service when a **measured fact** justifies it:

| Signal | Question | Example |
|---|---|---|
| **Deployment** | Does a module change often and block the others? | billing vs catalog |
| **Team** | Does a team want to deliver without waiting for the others? | autonomous payment team |
| **Load** | Does a module need to scale on its own? | search engine |
| **Failure** | Must a failure be isolated? | notifications must not block orders |
| **Data** | Does a module have an incompatible data model? | time series, search |
| **Compliance** | Must one part be isolated? | payment data |
| **Technology** | Does a module need another language or runtime? | specialized computation |

**If no signal is true, do not split.** One more service is one more deployment, one
more dashboard, one more failure to manage.

### 5.4 The real cost of services

| Cost | What it changes |
|---|---|
| Network | latency, timeouts, retries, lost messages |
| Transactions | no more single local transaction; sagas, compensation |
| Data | one database per service, distributed joins, duplication |
| Contracts | version the APIs and the events |
| Observability | distributed traces, correlation, centralized logs |
| CI/CD | pipelines per service, environments, progressive deployment |
| Security | service-to-service authentication, secret rotation |
| Operations | on-call, quotas, costs per service |
| Organization | one team per service, otherwise hidden coupling |

**Rule.** A split that does not reduce the measured pain is a loss-making
investment.

---

## 6. Choosing a style: decision tree

```mermaid
flowchart TD
    A{"Complex domain<br/>and several teams?"} -->|"no"| B{"Need for long<br/>or async tasks?"}
    A -->|"yes"| C{"Measured need<br/>for independent<br/>deployments?"}
    C -->|"no"| D["Modular<br/>monolith"]
    C -->|"yes"| E["Services<br/>or event-driven"]
    B -->|"no"| D
    B -->|"yes"| F["Monolith<br/>+ worker"]
    D --> G{"Irregular or<br/>very low load?"}
    G -->|"yes"| H["Consider<br/>serverless"]
    G -->|"no"| I["VPS / containers /<br/>PaaS"]
```

**Reading.** The default path leads to the modular monolith. The other branches
require a written justification.

---

## 7. Hosting modes

| Mode | What the provider manages | What the team manages | Strengths | Limits |
|---|---|---|---|---|
| **VPS** | machine, network, hypervisor | OS, runtime, application, backups | simple, cheap, control | administration, no automatic elasticity, single point |
| **Dedicated server** | hardware, network | OS and everything else | predictable performance | fixed cost, commitment, operations |
| **PaaS** | OS, runtime, deployment, basic scaling | application, configuration, data | quick to start, little operations | less control, usage-based cost, lock-in |
| **Managed containers** | orchestration, nodes | images, manifests, policies | portability, scaling, standard | complexity, cost, learning curve |
| **Kubernetes** | depending on the offering | cluster, network, security, storage | maximum flexibility | heavy for a small project |
| **Serverless** | servers, scaling | functions, configuration, data | elasticity, usage-based cost | cold start, limits, debugging, lock-in |
| **Managed database** | backup, replication, updates | schema, queries, permissions | reliability, time saved | cost, less control, dependency |
| **Object storage** | durability, availability | objects, permissions, lifecycle | cheap, durable | latency, no POSIX file system |
| **On-premise** | everything | everything | total control, compliance | cost, operations, capacity |

### 7.1 How to choose

1. **Legal constraint**: where can the data be stored?
2. **Skill**: who will be able to operate the system at 2 a.m.?
3. **Load**: stable, spiky, unpredictable?
4. **Budget**: fixed or variable? What is the worst month?
5. **Availability**: what happens if the machine goes down?
6. **Exit**: can we export the data and leave?

```mermaid
flowchart LR
    A["Need"] --> B{"Can the team<br/>administer?"}
    B -- no --> C["PaaS or<br/>managed"]
    B -- yes --> D{"Stable and<br/>predictable load?"}
    D -- yes --> E["VPS or<br/>dedicated"]
    D -- no --> F{"Short and<br/>rare spikes?"}
    F -- yes --> G["Serverless<br/>or autoscaling"]
    F -- no --> H["Containers<br/>or VPS + scaler"]
```

---

## 8. Building a cost model

### 8.1 The full cost

The monthly price shown is not the cost. The **TCO** adds up:

| Category | Examples | Fixed or variable |
|---|---|---|
| Compute | machine, container, function | often variable |
| Storage | disk, database, objects, backups | variable |
| Network | egress, IP, load balancer, NAT | variable |
| Database | instance, storage, IOPS, backups | variable |
| Monitoring | logs, metrics, traces | variable |
| Security | certificates, secrets vault, WAF | variable |
| Domain names | registration, renewal, restoration | fixed |
| Licenses | system, database, tool | fixed |
| Support | paid option | fixed |
| Human time | operations, on-call, updates | often forgotten |
| Exit | export, migration, dual running | one-off |

**Useful formulas.**

- Smoothed monthly cost = hourly price × number of hours in the month (often 730).
- Annual cost = monthly cost × 12 + one-off fees.
- TCO over 3 years = sum of the annual costs + migration + support + time.
- Cost per user = TCO ÷ number of active users.
- Cost of a spike = extra resources × duration of the spike.

**Rule.** A figure without an assumption is an invented figure. Write the source,
the date and the formula.

### 8.2 Hidden costs

| Hidden cost | Why it surprises | How to control it |
|---|---|---|
| **Egress** | Outbound data is billed. | Measure, cache, choose an inclusive provider. |
| **Backups** | They grow with the data. | Retention and compression policy. |
| **Snapshots** | They accumulate without a purge. | Automatic lifecycle. |
| **IOPS** | High-performance disks cost more. | Measure before increasing. |
| **IPv4** | An address can be paid. | IPv6 if possible, otherwise budget for it. |
| **NAT** | Processed traffic is billed. | Consolidate, avoid detours. |
| **Logs** | Storage and ingestion cost. | Levels, retention, sampling. |
| **Support** | Often an option. | Compare with the cost of an outage. |
| **Licenses** | The price does not follow the machine. | Inventory and renewal. |
| **Domain** | Renewal can double. | Look at the renewal column. |
| **Certificates** | Renewal and automation. | ACME when possible. |
| **Human time** | The first real cost. | Count the hours of operations. |

### 8.3 Introductory price and renewal price

This is the most common trap for a domain name and for some hostings.

```mermaid
flowchart LR
    A["Price shown<br/>the first year"] --> B{"Is this the<br/>renewal price?"}
    B -- no --> C["Look up the<br/>renewal grid"]
    B -- yes --> D["Compare over<br/>3 years"]
    C --> D
    D --> E["Add taxes,<br/>options, exit"]
    E --> F["Annual<br/>budget"]
```

**Example readings, on 4 December 2026.** These values serve to understand the
method, not to fix a budget: they change quickly and must be rechecked.

| Offering | Price shown | Renewal price | Commitment | Source |
|---|---|---|---|---|
| `.com` domain name | 9.99 USD the first year | 16.49 USD per year | 1 year | OVHcloud public page |
| Entry-level virtual machine | from €5.99 excl. tax per month | monthly ceiling price, hourly billing | no minimum duration | Hetzner public page |
| Compute *Savings Plan* | discount up to 66% or 72% | fixed rate for the duration | 1 or 3 years, non-cancellable | AWS documentation |

**Reading.** The domain costs more in the second year than in the first. The virtual
machine has a ceiling price and can be stopped, but stopped resources may remain
billed. The compute commitment lowers the price, but you must be sure of the load:
you do not take it on a project that is starting.

**These figures move.** The method matters more than the value: note the date of the
reading, the extension, the currency, the taxes and the options.

### 8.4 Commitment and flexibility

| Model | Price | Commitment | Risk |
|---|---|---|---|
| **Pay-as-you-go** | higher at retail | none | unpredictable cost if the load explodes |
| **Monthly** | medium | often none | price change |
| **Annual** | discounted | 12 months | pay even if you stop |
| **3 years** | heavily discounted | 36 months | strong lock-in |
| **Reservation** | discounted | 1 or 3 years, non-cancellable | firm commitment |
| **Spot / preemptible** | very low | none | possible interruption |

**Verified example.** The *Savings Plans* of a large provider offer a discount of up
to 66% (flexible compute) or 72% (precise instance family), in exchange for a
commitment of 1 or 3 years. The commitment cannot be cancelled during the duration.
*Reserved Instances* do not renew automatically: on expiry, you go back to the
pay-as-you-go price.

**Rule.** You only take a commitment on a **stable and measured** load. For a
project that is starting, the absence of commitment is often worth the lost
discount.

### 8.5 Reading a price grid

Always ask these questions:

1. Is the price **excluding tax** or **including tax**?
2. Is it **per hour**, **per month** or **per year**?
3. Is there a **ceiling price**?
4. What happens if the resource is **deleted** in the middle of the month?
5. Is **outbound traffic** included? How much?
6. Are **backups** included?
7. Is the **IPv4 address** included?
8. Is **support** included?
9. What is the **renewal price**?
10. Is there a **minimum duration** or **exit fees**?
11. What happens if you **exceed** the quota?
12. Can the data be **exported** and can you leave?

**Tip.** Do the calculation over **36 months**, not over the first month. That is
where the promotions and the commitments show up.

---

## 9. Budget example

The table is filled with **dated readings**, not with memories.

| Item | Provider / offering | Price read | Unit | Renewal | Commitment | 36-month total |
|---|---|---|---|---|---|---|
| Compute | [offering] | [price] | [month] | [price] | [none/12/36] | [calculation] |
| Database | [offering] | [price] | [month] | [price] | [ ] | [calculation] |
| Object storage | [offering] | [price] | [GB/month] | [price] | [ ] | [calculation] |
| Backups | [offering] | [price] | [GB/month] | [price] | [ ] | [calculation] |
| Outbound traffic | [offering] | [price] | [GB] | [price] | [ ] | [calculation] |
| Domain name | [registrar] | [price] | [year] | [price] | [ ] | [calculation] |
| Certificate | [offering] | [price] | [year] | [price] | [ ] | [calculation] |
| Monitoring | [offering] | [price] | [month] | [price] | [ ] | [calculation] |
| Support | [offering] | [price] | [month] | [price] | [ ] | [calculation] |
| Human time | [hours] | [rate] | [month] | [ ] | [ ] | [calculation] |
| **Total** | | | | | | **[calculation]** |

**Mandatory columns.** Price, unit, date of the reading, renewal, commitment, total
over 36 months. Without these columns, the budget is not comparable.

---

## 10. Complete example — the golden thread

### 10.1 Assumptions

| Data | Value | Source |
|---|---|---|
| Users | a few dozen to a few hundred | assumption |
| Requests | low volume, spikes on the weekend | assumption |
| Data | photos and descriptions, moderate volume | assumption |
| Expected availability | no critical 24/7 service | assumption |
| Skill | a person who knows how to administer Linux | assumption |
| Budget | to define with the project owner | assumption |

### 10.2 Proposed architecture

```mermaid
flowchart LR
    U["Users"] -->|"HTTPS"| P["Reverse proxy<br/>TLS"]
    P --> API["NestJS API"]
    API --> DB[("PostgreSQL")]
    API --> OBJ[("Object storage<br/>photos")]
    API --> MAIL["Email service"]
    API -->|"backup"| BKP[("Backup<br/>off machine")]
```

**Proposal, to be validated by the decision-maker.**

- a **modular monolith** in NestJS, split into business modules;
- PostgreSQL on the same machine at the start, or a managed database if the budget
  allows it;
- photos in object storage, not on the API's disk;
- daily backup to separate object storage;
- automatic TLS via a reverse proxy;
- domain registered with a budgeted renewal;
- simple monitoring: availability, errors, latency, disk space.

**What we refuse for now.**

| Refused option | Reason | When to reassess |
|---|---|---|
| Microservices | no measured signal, small team | if a module must scale or be deployed on its own |
| Kubernetes | extra operating cost | if several services and a platform team |
| Multi-region | complexity and cost | if availability or latency require it |
| Graph or vector database | the business need does not justify it | after a measured access profile |
| 3-year commitment | unmeasured load | after 6 to 12 months of stable invoices |

### 10.3 Comparison of two hostings

| Criterion | Option A: single VPS | Option B: PaaS + managed database |
|---|---|---|
| Getting started | fast | very fast |
| Operations | up to the team | reduced |
| Backups | to be organized | often included, to verify |
| Scaling | manual | simpler |
| Fixed cost | rather low | higher |
| Variable cost | low | usage-based |
| Lock-in | low | medium |
| Single point | yes | reduced |
| Suitable if | tight budget, technical team | priority on availability |

**Proposed decision.** Option A at the start, with a documented **exit path** to
option B. To be validated by you.

### 10.4 Proposed ADR

```markdown
# ADR-0001 — Modular monolith on one machine, with external backup

- **Status**: proposed, to be validated by the decision-maker
- **Date**: [YYYY-MM-DD]
- **Deciders**: [roles]

## Context
Small team, low load, several business modules, limited budget, Linux skill
available.

## Decision
A single NestJS deployment, internal modules with explicit boundaries,
PostgreSQL, photos in object storage, daily backup off machine.

## Alternatives considered
1. Microservices — operating cost and distributed transactions not justified.
2. Full PaaS — simpler but more expensive and less control at the start.
3. Kubernetes — oversized for a single service.

## Consequences
- **Positive**: simplicity, local transactions, low cost, single deployment.
- **Negative**: single point, manual scaling, one deployment for all modules.
- **Actions**: test the restore, monitor the load, reassess after measurement.
```

---

## 11. Common mistakes

| Symptom | Likely cause | Correction |
|---|---|---|
| Microservices from day one | choice by fashion | go back to the modular monolith, measure |
| Modules that share tables | boundaries not held | public interface, separate schema or dependency rules |
| Invoice that explodes | egress, logs, NAT, backups | measure, alert, retention |
| Wrong budget | introductory price used | use the renewal price |
| Commitment too long | unmeasured load | stay flexible at the start |
| Provider impossible to leave | data not exportable | export clause, open format, exit test |
| Single machine that goes down | no backup nor recovery | tested backup, recovery plan |
| Kubernetes for one service | over-engineering | VPS, PaaS or simple containers |
| Database and API on the same machine without backup | misunderstood simplicity | external backup and restore test |
| Human cost forgotten | only the invoice is counted | add the hours of operations |
| Hourly price compared to a monthly price | mixed units | bring everything back to the month and the year |
| Choosing a host without testing latency | no measurement | measure from the users |

---

## 12. Exercise

### Statement

Take up the golden thread. Produce:

1. three dominant quality characteristics, with a target;
2. a justified architecture choice (modular monolith or other);
3. a simple deployment diagram;
4. a comparison table of two hostings;
5. a 36-month budget with renewal price, commitment and hidden costs;
6. a list of what you refuse to do now, with the reassessment condition;
7. an architecture ADR and a hosting ADR;
8. an exit procedure: how to export the data and change provider.

### Constraints

- [ ] No city or country name.
- [ ] No invented price: each price is dated and linked to a source.
- [ ] Prices are compared over 36 months, taxes and options included.
- [ ] The load assumptions are written.
- [ ] The choices are marked "proposed, to be validated by the decision-maker".
- [ ] The budget distinguishes fixed, variable and human time.

### Hint

The trap is not choosing "the cheapest": it is comparing comparable things. Bring
everything back to the month, then to 36 months. Add the domain renewal, the
outbound traffic and the operating time.

### Correction — excerpt

````markdown
## Quality characteristics

| Characteristic | Target | Measurement |
|---|---|---|
| Simplicity | a single deployment | review |
| Cost | capped monthly budget | invoice |
| Availability | recovery within [duration] | restore test |

## Architecture

Modular monolith in NestJS, PostgreSQL, object storage, external backup.
Proposed, to be validated by the decision-maker.

## 36-month budget

| Item | Monthly price | Renewal | Commitment | 36-month total |
|---|---|---|---|---|
| Compute | [dated reading] | [dated reading] | none | [calculation] |
| Database | [dated reading] | [dated reading] | none | [calculation] |
| Storage | [dated reading] | [dated reading] | none | [calculation] |
| Domain | — | [price/year] | 1 year | [calculation] |
| Human time | [hours × rate] | — | — | [calculation] |

## What we refuse

| Option | Reason | Reassessment |
|---|---|---|
| Microservices | no signal | after load measurement |
| 3-year commitment | unknown load | after 6 to 12 months |
| Multi-region | cost and complexity | if availability is required |

## Exit

- SQL export and object export;
- open format, no proprietary format;
- restore and migration test;
- documentation of the procedure.
````

### What the exercise teaches

A good architecture decision is **the smallest one that satisfies the important
qualities**. A good budget is **comparable**: same unit, same duration, same
options. The renewal price and the commitment are part of the cost, not decoration.

---

## 13. Exit checklist

- [ ] The dominant quality characteristics are written with a target.
- [ ] The architecture style is chosen and justified.
- [ ] The modular monolith has verifiable boundaries.
- [ ] Each potential service answers a measured signal.
- [ ] The costs of the services are listed.
- [ ] At least two hostings are compared.
- [ ] The budget covers 36 months, taxes and options included.
- [ ] The renewal price is used, not the introductory price.
- [ ] The commitment and the risk are explicit.
- [ ] The hidden costs are listed.
- [ ] Human time is counted.
- [ ] Backup and restore are planned.
- [ ] The exit and the export are planned.
- [ ] An architecture ADR and a hosting ADR exist.
- [ ] The choices are marked "proposed, to be validated by the decision-maker".
- [ ] No city or country name appears.
- [ ] The sources are cited and listed in `SOURCES.md`.

---

## 14. Sources

- **Martin Fowler** — "Monolith First", 3 June 2015.
  <https://martinfowler.com/bliki/MonolithFirst.html>. Why to start with a monolith
  and split afterwards.
- **Martin Fowler** — "Microservice Premium", 13 May 2015.
  <https://martinfowler.com/bliki/MicroservicePremium.html>. The productivity cost
  of microservices.
- **Martin Fowler** — "Microservice Trade-Offs", 1 July 2015.
  <https://martinfowler.com/articles/microservice-trade-offs.html>. Trade-offs
  between monolith and services.
- **Microsoft Learn** — *Architecture Styles* (Azure Architecture Center).
  <https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/>.
  N-tier, web-queue-worker, microservices, event-driven, big data, big compute.
- **Microsoft Learn** — *Microservices Architecture Style*.
  <https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/microservices>.
  Components, benefits, challenges and anti-patterns.
- **Microsoft Learn** — *Design review checklist for Cost Optimization*.
  <https://learn.microsoft.com/en-us/azure/well-architected/cost-optimization/checklist>.
  Cost model, cost collection, alerts, optimization.
- **Microsoft Learn** — *Get the best rates from providers*.
  <https://learn.microsoft.com/en-us/azure/well-architected/cost-optimization/get-best-rates>.
  Billing models, commitment, discounts.
- **The Twelve-Factor App** — <https://12factor.net/>. Configuration by
  environment, stateless processes, dev/prod parity, logs, clean shutdown.
- **AWS** — *Savings Plans User Guide*.
  <https://docs.aws.amazon.com/savingsplans/latest/userguide/what-is-savings-plans.html>.
  1- or 3-year commitment, discounts, payment terms.
- **AWS** — *Reserved Instances for Amazon EC2*.
  <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-reserved-instances.html>.
  Commitment, expiry, return to the pay-as-you-go price.
- **AWS** — *Data Transfer*.
  <https://aws.amazon.com/ec2/pricing/on-demand/>. Inbound, outbound traffic,
  between zones and regions.
- **OVHcloud** — *Domain names*.
  <https://www.ovhcloud.com/en/domains/>. Creation price, renewal price and
  restoration fees shown.
- **Hetzner** — *Cloud pricing*.
  <https://www.hetzner.com/cloud/prices/>. Hourly billing, monthly ceiling,
  included traffic, minimum duration.
- **HashiCorp** — *Vault Documentation*.
  <https://developer.hashicorp.com/vault/docs>. Secret and access management.
- **Sam Newman** — *Building Microservices*, 2nd edition, O'Reilly Media, 2021,
  ISBN 978-1-4920-3402-5. Splitting, communication, tests, deployment,
  observability, security, resilience.
- **Sam Newman** — *Monolith to Microservices*, O'Reilly Media, 2019,
  ISBN 978-1-4920-4784-1. Progressive migration, seams, strangler fig.
- **Neal Ford, Mark Richards, Pramod Sadalage, Zhamak Dehghani** — *Software
  Architecture: The Hard Parts*, O'Reilly Media, 2021, ISBN 978-1-4920-8689-5.
  Splitting trade-offs, data ownership, workflows.

All the explanations in this module are original. The sources are used to verify
the notions, not to copy passages.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [07 — Security by design: STRIDE, OWASP Top 10, ASVS, personal data, secrets](07-security-by-design.md) · **Next step:** [09 — Organization: agile, splitting work, estimation, test strategy, definition of "done"](09-test-organization.md)
<!-- parcours-nav-footer:end -->
