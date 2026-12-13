# Golden thread block guide

<!-- parcours-nav:start -->
> **You are here: step 41 of 47 in the path.** Entry to the Golden thread block (steps 41 to 46). Step 41 of 47 is chapter 01, just after.
> **Difficulty: heavy** — load measurement and a powerful machine.
<!-- parcours-nav:end -->

This block is **step 7**, the last step of the path. It has six chapters, from
`01` to `06`, then the code in [`atlas-core`](../../atlas-core/README.md). Read
them in order.

## Before you start: heavy part

> **Careful — heavy part.** Chapters 02 to 06 run load measurements. You need
> Node 24.22.1, PostgreSQL 18, and headroom: 4 cores and 8 GB of memory are
> recommended. Docker and k6 are optional. On a weak machine, read the chapters
> and use GitHub Codespaces (2 cores, 8 GB by default) to code; for measurements,
> a machine with 4 cores or more is better. Details and limits:
> [docs/BEFORE-YOU-START.md](../../docs/BEFORE-YOU-START.md).

## What you do here

1. Read the chapter given in full.
2. Open [`atlas-core`](../../atlas-core/README.md) only when the chapter asks.
3. Run the chapter commands in order.
4. Write down the figures you get, with the date and the machine.
5. Move to the next chapter when the checklist is checked.

## The chapters, in order

| No. | Chapter to open | Difficulty |
|---:|---|---|
| 01 | [Foundations: the skeleton of `atlas-core`](01-nestjs-foundations.md) | medium (PostgreSQL) |
| 02 | [Observability and first baseline](02-observability-and-first-baseline.md) | heavy (measurement) |
| 03 | [Measuring by load steps and finding the knee](03-measuring-by-load-steps.md) | heavy (measurement) |
| 04 | [Authentication, sessions and multi-tenant isolation](04-auth-and-isolation.md) | heavy (measurement) |
| 05 | [Contract, CI and verified deployment](05-contract-ci-deployment.md) | heavy (measurement) |
| 06 | [Containerized measurement: closing the gap](06-containerized-measurement.md) | heavy (Docker and measurement) |

## After this block

Finish with [`atlas-core`](../../atlas-core/README.md): the real code to run and
measure. Then read [curriculum/CURRICULUM.md](../../curriculum/CURRICULUM.md) for
the next levels.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [Project 01 guide](../projet-01/GUIDE.md) · **Next step:** [01 — Foundations: the skeleton of `atlas-core`](01-nestjs-foundations.md)
<!-- parcours-nav-footer:end -->
