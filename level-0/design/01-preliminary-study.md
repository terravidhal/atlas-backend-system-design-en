# 01 — Preliminary study: need, current situation, competitors, feasibility, risks

<!-- parcours-nav:start -->
> **You are here: step 6 of 47 in the path.** Block: Design, sheet 01.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Duration**: 2 h 30 · **Prerequisites**: have read `README.md` · **Deliverable**: a filled
> preliminary study, copied from `modeles/01-preliminary-study.md`.
>
> **Status**: this module is a proposal, to be validated by the decision-maker.

---

## 1. Objective

At the end of this module, you know how to:

- [ ] explain the difference between a **need** and a **solution**;
- [ ] describe the **current situation** without confusing it with what you want to build;
- [ ] compare **competitors** and **alternatives** with written criteria;
- [ ] assess a technical, economic, legal and operational **feasibility**;
- [ ] fill in a simple **risk register**;
- [ ] conclude with a **GO**, **NO GO** or **POC** recommendation, marked as a
      proposal to be validated.

**Why this module exists.** A preliminary study avoids building a complete system only to discover,
three weeks later, that the need was different, that a solution already existed, or that a legal
constraint made the project impossible. It costs a few hours. It avoids weeks lost.

**What we do not do yet.** We do not write the detailed specifications (02),
we do not model the data (03), we do not choose the database (06) and we do not code.
We only decide whether the project deserves to be pursued, and under which conditions.

---

## 2. Vocabulary

| Word | Simple definition |
|---|---|
| **Preliminary study** | The work that precedes the decision to launch a project. It describes the need, the current situation, the options, the risks and recommends a next step. |
| **Need** | The problem to solve or the result expected by the users. A need does not say *how* we will solve it. |
| **Solution** | A concrete way to answer the need: an application, a spreadsheet, a manual process, an existing service, etc. |
| **Stakeholder** | Any person or organization concerned by the project: user, sponsor, moderator, funder, host, supervisory authority. |
| **Current situation** | What is already in place: tools, documents, habits, costs, problems. |
| **Alternative** | Another way to answer the need, including "do nothing" or "keep the current tool". |
| **Competitor** | A close solution, offered by another actor, that answers the same need. |
| **Feasibility** | The ability to carry out the project within the real constraints: technical, money, law, organization, time. |
| **Risk** | An uncertain event that, if it happens, hinders the project. We describe its cause, its effect, its probability and its impact. |
| **Assumption** | A statement we have not proven yet. We write it so we can verify it later. |
| **Scope** | What is included in the project. |
| **Out of scope** | What is explicitly excluded. It is as important as the scope. |
| **GO / NO GO** | The decision to continue or stop. A third option often exists: continue with a **POC** (limited prototype) to check an assumption. |

---

## 3. The process in seven steps

```mermaid
flowchart TD
    A["1. Frame the request<br/>problem, sponsor, success criteria"]
    B["2. Describe the need<br/>actors, use cases, rules, volumes"]
    C["3. Study the current situation<br/>tools, processes, costs, pain points"]
    D["4. Compare competitors and alternatives<br/>buy, adapt, build, do nothing"]
    E["5. Assess feasibility<br/>technical, economic, legal, operational"]
    F["6. Assess risks<br/>identify, analyze, treat, monitor"]
    G["7. Recommend<br/>GO, NO GO or POC, with conditions"]

    A --> B --> C --> D --> E --> F --> G
    G -.->|"new information"| B
```

| # | Step | Main question | Deliverable | Exit criterion |
|---|---|---|---|---|
| 1 | Frame | Which problem, for whom, with which success criterion? | framing sheet | the problem fits in three sentences |
| 2 | Describe the need | What must the actors do, and under which rules? | list of actors and use cases | each actor has at least one use case |
| 3 | Study the current situation | What do we do today, and what is problematic? | current-situation table | each pain point has evidence |
| 4 | Compare | What do others do, and what alternatives do we have? | comparison table | each option has common criteria |
| 5 | Feasibility | Can we do it within our constraints? | feasibility table | each "yes" has evidence or an assumption |
| 6 | Risks | What can go wrong, and what do we do? | risk register | each risk has an owner and a treatment |
| 7 | Recommend | What do we propose, and under which condition? | decision sheet | the recommendation is dated and signed |

---

## 4. Step 1 — Frame the request

### Goal

Write the problem in three sentences, without talking about technology. If you write "we need a
mobile application", you have already chosen a solution. It is not yet the time.

### What to do

- Name the **sponsor**: who asks for the project, and who will decide at the end?
- Describe the **problem**: what happens today and causes difficulty.
- Describe the **expected result**: what will be different if the project succeeds?
- Give a verifiable **success criterion**. Example: "a loan can be created and
  retrieved without going through a private message". This criterion is not an invented number:
  it is an observable behavior.
- List the **known constraints**: time, budget, hardware, skills, law.
- Delimit the **scope** and the **out of scope**.

### Example — Tool lending between neighbors

| Element | Example |
|---|---|
| Sponsor | a group of neighbors who already lend each other tools |
| Problem | requests get lost in conversations, nobody knows who has which tool, and the dates are forgotten |
| Expected result | everyone sees the available tools, requests a loan and tracks the dates |
| Success criterion | a loan can be created, viewed and closed without a private message |
| Constraints | little time, very limited budget, no unnecessary sensitive data |
| Scope | catalog, loan request, date tracking, simple history |
| Out of scope | online payment, delivery, insurance, native mobile application |

**Trap.** A sponsor often proposes a solution ("we need an application").
Reformulate behind it: "which problem must this application solve?". The solution
will come later, after comparing the alternatives.

---

## 5. Step 2 — Describe the need

### Goal

Move from the problem to the **actors** and the **use cases**. A use case is a useful
action that an actor wants to accomplish.

```mermaid
flowchart LR
    P["Lender<br/>offers tools"]
    E["Borrower<br/>requests and returns"]
    M["Moderator<br/>handles disputes"]
    S["Lending system<br/>catalog and tracking"]

    P --> S
    E --> S
    M --> S
```

### What to do

For each actor, write:

- what they want to do;
- what they must be able to see;
- what they are not allowed to do;
- how often they act (every day, rarely, in case of dispute).

Then write the **business rules** in plain language, without translating them yet into tables.
Example of a rule: "a tool belongs to a single member". The translation into a database
constraint will come in 03.

### Table to produce

| Actor | Use case | Frequency | Permissions | Forbidden |
|---|---|---|---|---|
| Lender | publish a tool | occasional | create, modify, remove their tool | modify another's tool |
| Borrower | request a loan | occasional | request, cancel their request, return | borrow their own tool |
| Moderator | handle a dispute | rare | suspend an account, close a loan | read private messages without reason |

**Remember.** An actor is not necessarily a person: it can be an external
service or an administrative role. What matters is what the actor is allowed to do.

---

## 6. Step 3 — Study the current situation

### Goal

Understand what already works, what costs a lot and what irritates the users. We do not
replace a current situation without knowing what we lose.

### What to do

- Describe the **current process**, step by step.
- List the **tools** used: messaging, spreadsheet, paper, board, memory.
- List the **data** already present: names, contacts, photos, dates.
- Note the **pain points** with evidence: a real example, a quote, a document.
- Estimate the **current costs**: time lost, errors, duplicates, hardware bought twice.
- Identify the **workarounds**: what people already do to compensate.

### Example — Tool lending between neighbors

| Element | Observation | Evidence |
|---|---|---|
| Process | request in a group conversation, then oral agreement | screenshot of an anonymized conversation |
| Tools | messaging, no shared spreadsheet | screenshot |
| Data | names and addresses scattered | observation during the interview |
| Pain point 1 | nobody knows whether the tool is already lent | two simultaneous requests for the same tool |
| Pain point 2 | the dates are forgotten | a tool returned late without a reminder |
| Cost | duplicate purchases and time lost chasing | to measure, not to invent |

**Trap.** Do not write "the users are lost" without an example. A pain point without
evidence is an opinion. An opinion can be useful, but it does not replace a fact.

---

## 7. Step 4 — Compare competitors and alternatives

### Goal

Answer the question: "does a solution already exist, and is it better to use it than to
build ours?".

### The four families of options

1. **Do nothing**: keep the current situation. It is a real option, to be evaluated.
2. **Use an existing service**: a barter platform, an organized messaging system,
   a shared spreadsheet.
3. **Adapt an existing tool**: free software, a spreadsheet template, a service
   with settings.
4. **Build**: develop our own system.

```mermaid
flowchart TD
    Q["Is the need covered<br/>by an existing solution?"]
    Q -->|"yes, and the cost is acceptable"| USE["Use or adapt"]
    Q -->|"no, or too expensive"| BUILD["Build"]
    Q -->|"not sure"| POC["Do a POC<br/>to check"]
    USE --> D["Proposed decision<br/>to be validated"]
    BUILD --> D
    POC --> D
```

### What to do

Choose **common criteria**, then compare the options on those criteria:

| Criterion | Question to ask |
|---|---|
| Need coverage | which use cases are covered, which are missing? |
| Cost | subscription, hosting, setup time, maintenance time |
| Data | where does the data go, who hosts it, can it be exported? |
| Control | can we modify the behavior, the rules, the interface? |
| Dependency | what happens if the provider closes or changes its prices? |
| Complexity | how long does it take to learn and maintain? |
| Compliance | does the service respect the personal-data rules? |

**Rule.** We do not copy a competitor. We observe its features, its strengths and its
weaknesses, then decide. We reuse neither its text, nor its screens, nor its code without
authorization.

### Example — Tool lending between neighbors

| Option | Strengths | Weaknesses | Provisional verdict |
|---|---|---|---|
| Do nothing | no cost, no maintenance | the pain points remain | does not solve the problem |
| Organized messaging | free, already used | no catalog, no date tracking | improves a little, not enough |
| Shared spreadsheet | simple, free | no rules, data-entry errors, difficult access | possible for a POC |
| Existing barter platform | features already there | imposed rules, data at a third party, unnecessary features | to be studied |
| Build | adapted to the need | development and maintenance cost | to be justified by the need |

**Remember.** "Build" is not the default right answer. It is a possible answer,
which must be justified by an uncovered need or by a controlled cost.

---

## 8. Step 5 — Assess feasibility

### Goal

Check that the project is achievable within the real constraints. A feasibility is not
a slogan: each "yes" has evidence or a clearly written assumption.

### The five families of feasibility

| Family | Questions | Possible evidence |
|---|---|---|
| **Technical** | do we have the skills, the tools, the hardware? | prototype, documentation, short trial |
| **Economic** | can we pay for hosting, tools, time? | quote, offer comparison, written budget |
| **Legal and regulatory** | which personal data, which obligations, which contracts? | applicable text, opinion, data policy |
| **Operational** | who moderates, who answers disputes, who maintains? | named role, estimated time, procedure |
| **Schedule** | can we deliver a first useful version in time? | breakdown into small steps |

### Table to produce

| Family | Question | Answer | Evidence or assumption | Status |
|---|---|---|---|---|
| Technical | can we store and retrieve the loans? | yes, a relational database is enough | PostgreSQL documentation | verified |
| Economic | what is the monthly cost? | unknown | to be estimated with a quote | assumption |
| Legal | which personal data? | name, contact, loan history | to be compared with the applicable rules | to verify |
| Operational | who handles disputes? | a volunteer moderator | role to confirm | assumption |
| Schedule | a first version in a few weeks? | yes, if the scope stays small | project breakdown | assumption |

**Trap.** Never write a budget or a duration "at random". Write "to be estimated",
"to be measured", "assumption to validate". An invented number gives false confidence.

---

## 9. Step 6 — Assess the risks

### Goal

Identify what can go wrong, then decide what to do. The ISO 31000 standard describes
a simple process: establish the context, identify, analyze, evaluate, treat,
monitor and communicate.

```mermaid
flowchart LR
    A["Context"] --> B["Identify"]
    B --> C["Analyze"]
    C --> D["Evaluate"]
    D --> E["Treat"]
    E --> F["Monitor"]
    F -.->|"new risk"| B
```

### Risk register

| ID | Risk | Cause | Effect | Probability | Impact | Treatment | Owner |
|---|---|---|---|---|---|---|---|
| R1 | nobody moderates | role not assigned | disputes not handled | medium | high | name a moderator before opening | to decide |
| R2 | personal data exposed | poorly controlled access | loss of trust, legal obligation | low | very high | security review, access rights | to decide |
| R3 | tool lent twice | no availability rule | conflict between neighbors | medium | medium | business rule + database constraint | to decide |

### Qualitative scales

We can use a simple scale, for example:

- **Probability**: low, medium, high.
- **Impact**: low, medium, high, very high.
- **Priority**: computed from the two, then reviewed by the team.

These scales are project choices, not scientific truths. Write them in the
document so that everyone understands them the same way.

### Possible treatments

- **Avoid**: change the project to remove the risk.
- **Reduce**: add a rule, a control, a backup.
- **Transfer**: go through a service or a contract that takes the risk (insurance,
  host, provider).
- **Accept**: keep the risk, documenting and monitoring it.

**Remember.** A risk without an owner and without a follow-up date is a wish. A risk
register is re-read at each step of the project.

---

## 10. Step 7 — Recommend

### Goal

Write a clear recommendation: **GO**, **NO GO** or **POC**. A recommendation
is not a decision already made: it is a proposal, to be validated by the decision-maker.

### Decision sheet

| Element | Content |
|---|---|
| Date | the date of the proposal |
| Author | the person writing it |
| Recommendation | GO / NO GO / POC |
| Justification | three to five sentences, linked to the previous steps |
| Conditions | what must be true to continue |
| Next step | write the specifications, or stop, or make a POC |
| Status | proposed, to be validated by the decision-maker |

### Example recommendation

> **POC, then conditional GO.** The need is real and the current situation does not track the loans.
> A first version limited to the catalog and date tracking is enough to prove the
> value. Before opening the service, we must name a moderator, write the personal-data
> policy and check the liability in case of damaged tools.
>
> *Proposal, to be validated by the decision-maker.*

### Why a POC rather than a full GO?

The POC reduces uncertainty without committing the whole project. It answers a precise question:
"do the neighbors really use a shared catalog?". If the answer is no, we
stop before having built all the rest.

---

## 11. Complete example — the sheet in one page

Here is what a short preliminary study for the golden thread can look like. The numbers
are deliberately absent: they will be measured later.

```mermaid
flowchart LR
    B["Need<br/>track loans between neighbors"] --> E["Current situation<br/>messaging + memory"]
    E --> A["Alternatives<br/>do nothing, spreadsheet, platform, build"]
    A --> F["Feasibility<br/>technical yes, cost to estimate, law to verify"]
    F --> R["Risks<br/>moderation, data, double loan"]
    R --> D["Recommendation<br/>POC then conditional GO"]
```

| Section | Summary |
|---|---|
| Problem | the loans are scattered and the dates forgotten |
| Actors | lender, borrower, moderator |
| Current situation | messaging, no common catalog |
| Alternatives | do nothing, spreadsheet, existing platform, build |
| Feasibility | simple technical; cost and law to verify; moderation to organize |
| Main risks | missing moderation, personal data, double loan |
| Recommendation | POC limited to the catalog and dates, then conditional GO |

---

## 12. Common mistakes

| Symptom | Probable cause | Correction |
|---|---|---|
| The document describes an application, not a problem | we started with the solution | rewrite the "need" section without naming the technology |
| No competitor is cited | we did not search, or we are afraid of the comparison | add at least three alternatives, including "do nothing" |
| The feasibility says "yes" everywhere | we confused wish and proof | add evidence or mark "assumption" |
| The risks are vague | "it can fail" is not a risk | describe cause, effect, probability, impact, treatment |
| The recommendation is "GO" without condition | we want to avoid the discussion | write the conditions and what would change our mind |
| A number appears without a source | we wanted to reassure | replace it with "to be measured" or cite the source |
| The document takes a side without saying so | we forgot the status | write "proposed, to be validated by the decision-maker" |

---

## 13. Exercise

### Statement

Choose a small real project around you, for example **a book club that lends
books**. Fill in a one-page preliminary study with the seven steps:

1. framing;
2. actors and use cases;
3. current situation;
4. three alternatives, including "do nothing";
5. feasibility on the five families;
6. three risks;
7. recommendation.

### Constraints

- [ ] No city or country name.
- [ ] No invented number: use "to be measured" or "assumption".
- [ ] At least one source cited in `SOURCES.md`.
- [ ] The recommendation is marked "proposed, to be validated by the decision-maker".

### Hint

Start with the problem, not with the application. If you write "we need an application",
ask yourself which problem the application would solve.

### Correction — skeleton

```markdown
# Preliminary study — Book club

## 1. Framing
- Sponsor: the club members.
- Problem: lent books are not tracked, some are lost.
- Expected result: know who has which book and since when.
- Success criterion: a loan can be created and closed without a private message.
- Constraints: volunteering, low budget, minimal data.
- Scope: catalog, loan, return, history.
- Out of scope: buying books, payment, delivery.

## 2. Actors
| Actor | Use case | Permissions | Forbidden |
|---|---|---|---|
| Member | lend a book | create, modify, remove their book | modify another's book |
| Member | borrow a book | request, return | borrow their own book |
| Facilitator | arbitrate | suspend an account | read data without reason |

## 3. Current situation
- Oral tracking and messages.
- Pain point: a book can be promised twice.
- Evidence: anonymized example of a double promise.

## 4. Alternatives
| Option | Strength | Weakness | Verdict |
|---|---|---|---|
| Do nothing | free | problem kept | not enough |
| Shared spreadsheet | simple | no rules | possible in a POC |
| Build | adapted | maintenance | to be justified |

## 5. Feasibility
| Family | Answer | Evidence or assumption |
|---|---|---|
| Technical | yes, simple relational database | PostgreSQL documentation |
| Economic | to be estimated | quote to request |
| Legal | to verify | data policy to write |
| Operational | volunteer facilitator | role to confirm |
| Schedule | short POC possible | breakdown to do |

## 6. Risks
| ID | Risk | Cause | Effect | Probability | Impact | Treatment |
|---|---|---|---|---|---|---|
| R1 | lost book | no tracking | conflict | medium | medium | history and reminder |
| R2 | exposed data | poorly controlled access | loss of trust | low | high | access control |
| R3 | nobody moderates | role not assigned | disputes | medium | high | name a facilitator |

## 7. Recommendation
POC limited to the catalog and the loans, then conditional GO after checking the law
and the moderation.

*Proposal, to be validated by the decision-maker.*
```

### What the exercise teaches

A preliminary study does not need to be long. It must be **honest**: what is
proven is separated from what is assumed, and the recommendation clearly says what
could make it change.

---

## 14. Exit checklist

- [ ] The problem is written without naming a technology.
- [ ] The actors and their permissions are listed.
- [ ] The current situation is described with at least one piece of evidence per pain point.
- [ ] At least three alternatives are compared, including "do nothing".
- [ ] The five families of feasibility are covered.
- [ ] Each "yes" of feasibility has evidence or is marked "assumption".
- [ ] The risk register contains at least three risks with a treatment.
- [ ] The recommendation is GO, NO GO or POC, with conditions.
- [ ] The recommendation carries the mention "proposed, to be validated by the decision-maker".
- [ ] No number is presented as a fact without source or measurement.
- [ ] No city or country name appears in the examples.
- [ ] The sources are cited and present in `SOURCES.md`.

---

## 15. Sources

- **ISO/IEC/IEEE 29148:2018** — *Systems and software engineering — Life cycle processes
  — Requirements engineering*. Edition 2, November 2018, confirmed in 2024. Official page:
  <https://www.iso.org/standard/72089.html>. This module relies on its notions of
  stakeholders, need, requirement and requirements life cycle.
- **IIBA** — *A Guide to the Business Analysis Body of Knowledge (BABOK Guide)*, version 3.
  Official page: <https://www.iiba.org/knowledgehub/business-analysis-body-of-knowledge-babok-guide/>.
  Useful for the techniques of current-state analysis, risk assessment, SWOT,
  market analysis and option comparison.
- **ISO 31000:2018** — *Risk management — Guidelines*. Edition 2, February 2018, confirmed
  in 2023. Official page: <https://www.iso.org/standard/31000>. The risk management
  process (identify, analyze, evaluate, treat, monitor) comes from this family
  of practices.
- **ISO/IEC 25010:2023** — *Systems and software engineering — SQuaRE — Product quality
  model*. Edition 2, November 2023. Official page:
  <https://www.iso.org/standard/78176.html>. Useful to link the feasibility to the
  expected quality characteristics.
- **Karl Wiegers and Joy Beatty** — *Software Requirements*, 3rd edition, Microsoft Press,
  2013, ISBN 978-0-7356-7966-5. Publisher page:
  <https://www.microsoftpressstore.com/store/software-requirements-9780735679665>. The
  chapters on business requirements, elicitation, prioritization and risk
  management complement this module.
- **OWASP ASVS 5.0.0** — *OWASP Application Security Verification Standard*, published on
  May 30, 2025. Official page: <https://asvs.owasp.org/>. To consult from the feasibility
  stage to identify the security requirements that weigh on the project.

All the explanations of this module are original. The sources serve to verify the
notions, not to copy passages.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [Design block guide](GUIDE.md) · **Next step:** [02 — Specifications: functional, technical, constraints, acceptance criteria, user stories](02-specifications.md)
<!-- parcours-nav-footer:end -->
