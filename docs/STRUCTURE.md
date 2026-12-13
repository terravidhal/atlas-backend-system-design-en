# Repository structure and adding levels

This repository grows **level by level**. Level 0 is published; level 1 is in
preparation. Following levels will be added without rewriting history: a
`level-N/` folder and an annotated `vN` tag appear at publication time, not
before.

## Current tree

```text
.
├── README.md
├── LEARNING-PATH.md                 # the single reading order
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE                          # code: MIT
├── LICENSE-docs                     # text: CC BY 4.0
├── .github/workflows/
│   └── ci.yml                       # atlas-core, chapters, projet-01 and links
├── scripts/
│   ├── check-links.mjs              # Markdown link verification
│   ├── verifier-parcours.mjs        # learning-path order verification
│   └── lister-chapitres.mjs         # chapter discovery
├── docs/
│   ├── BEFORE-YOU-START.md          # install, machine and project retrieval
│   ├── PUBLISHING-A-LEVEL.md        # publication checklist for a level
│   └── STRUCTURE.md                 # this file
├── curriculum/                      # the complete curriculum, stable across levels
│   ├── CURRICULUM.md
│   ├── CATALOG.md
│   ├── REAL-WORLD-CASES.md
│   ├── LAB.md
│   ├── SOURCES.md
│   └── METHOD.md
├── level-0/
│   ├── README.md
│   ├── golden-thread/               # six chapters 01 to 06
│   ├── nestjs/                      # course A01 to C02
│   │   ├── A01-… to A05-…
│   │   ├── B01-… to B12-…
│   │   ├── C01-… and C02-…
│   │   └── modele-depot/
│   ├── design/                      # ten sheets 01 to 10 and their templates
│   ├── exercices/                   # ten exercises 01 to 10
│   └── projet-01/                   # first complete project
├── level-1/                         # in preparation
│   ├── README.md                    # goal, eleven steps, exit gate
│   └── 00-step-0-one-machine.md
└── atlas-core/                      # the NestJS + PostgreSQL golden thread
    ├── src/
    ├── test/
    ├── migrations/
    ├── load/
    ├── docs/
    └── mesures/
```

## Three structure rules

1. **Unique, sortable numbering.** Chapters use `A01`…`A05`, `B01`…`B12`,
   `C01`/`C02`. Design sheets use `01`…`10` without a `C-` prefix: an
   alphabetical sort therefore gives the right order and no name collides with
   the `C01`/`C02` chapters.
2. **A single reading order.** [LEARNING-PATH.md](../LEARNING-PATH.md) is the
   only source of order. The block READMEs point to it and do not tell another
   path.
3. **A single CI that actually runs.** Only `.github/workflows/ci.yml` runs on
   GitHub. The `ci-locale.yml` files present in the chapters are local examples.

## What is published today

Level 0 is complete: five blocks for about **425,000 words**, of which the six
golden-thread chapters account for only about 2.4 %.

| Block | Path | `.md` volume | Role |
|---|---|---:|---|
| Golden thread | `level-0/golden-thread/` | about 10,000 words | six chapters that measure `atlas-core` |
| NestJS course | `level-0/nestjs/` | about 275,000 words | progressive course A01 to C02 |
| Design | `level-0/design/` | about 81,000 words | ten sheets and ten templates |
| Exercises | `level-0/exercices/` | about 47,000 words | ten design exercises |
| Projet 01 | `level-0/projet-01/` | about 10,000 words | first complete project |

Level 1 is **in preparation**: it has **eleven steps, from 0 to 10**. Only step 0
has a published document (`level-1/00-step-0-one-machine.md`); steps 1 to 10 are
announced, not published.

## Prerequisites by part

Two Node versions coexist. Do not mix them.

| Part | Node | Other prerequisites |
|---|---|---|
| `level-0/nestjs/` (A01 to C02) | 26.14.0 recommended; minimum 22.22.3 | npm |
| `level-0/design/` and `level-0/exercices/` | none | read-only |
| `level-0/projet-01/` | 24.22.1, aligned with `atlas-core` | npm; PGlite for the tests |
| `level-0/golden-thread/` and `atlas-core/` | 24.22.1; minimum 24.7 | PostgreSQL 18, optional Docker, optional k6 |

## The principle: one folder per level

Each published level gets its own folder:

```text
level-0/   N0 — foundations and measurement
level-1/   N1 — the next leg of the golden thread, eleven measured steps (0 to 10)
level-2/   N2 — the capstones
level-3/   N3 — very large-scale synthesis
level-4/   N4 — teaching
```

A level folder contains:

- a `README.md` that explains the goal, the exit gate and the measurement
  summary;
- numbered chapters (`01-...`, `02-...`, …) written to be read in order;
- optionally a `measurements.md` that summarizes the measured campaigns.

The **curriculum** (`curriculum/`) stays global: it describes all levels and does
not change when a level is published. A level's chapters point to the curriculum
for theory and to `atlas-core/` for the code.

## The code stays unique

`atlas-core/` is the **golden thread**. The code is not duplicated in each level
directory. A building block added for a level modifies the same `atlas-core/`
repository, with its tests and its measurements. The chapters describe the state
of the code at the moment the level is published.

While a level is in progress, the code may already contain building blocks from
the next level. Published chapters only tell what is **proven** at their level;
the rest is announced as "in progress".

## CI

- `.github/workflows/ci.yml` contains every job run by GitHub.
- The `verify` job tests `atlas-core`: lint, typecheck, OpenAPI contract, unit,
  integration, end-to-end and contract tests, build, image and compose.
- The `discover-chapters` job lists the folders with
  `node scripts/lister-chapitres.mjs level-0/nestjs`. The `chapters` matrix job
  takes that list and runs, in each folder, `npm ci`, `npm run lint`,
  `npm run typecheck`, `npm test` and `npm run build`. For each chapter, Node is
  read from its own `.node-version`.
- The `projet-01` job tests `level-0/projet-01/api` with Node 24.22.1.
- The `docs` job checks the relative Markdown links.
- The `ci-locale.yml` files of a chapter are not run by GitHub: they serve as a
  model when publishing a chapter alone.

## Git tags

The only existing tag is `v0`. Tags `v1` to `v4` are planned; they are not
created by this restructuring.

| Tag | Meaning |
|---|---|
| `v0` | Level 0 published (foundations and first measurement) |
| `v1` | Level 1 published (complete golden thread) |
| `v2` | Level 2 published (capstones) |
| `v3` | Level 3 published (synthesis) |
| `v4` | Level 4 published (teaching) |

Tags are **annotated** and point to the commit that publishes the level. They let
a reader find the exact state of the code and text described by a chapter.

## Integrating a level or a step from the work repository

Everything that comes from the private work repository — a level, a step, a
chapter or an example — follows **exactly** the public structure described here.
A document that arrives from the private repository keeps neither its old path,
nor its old numbering, nor its internal notes. At integration time, it is filed
as if it had always been written for this repository.

### One folder per level or step

- A published level lives in a `level-N/` folder at the root. No intermediate
  folder (`chapters/`, `level-N/docs/…`) is created.
- Inside a level, chapters are flat files `NN-topic-in-kebab-case.md`, or
  `NN-topic/` folders when the chapter has annexes. No unnecessary depth.
- The curriculum stays global in `curriculum/`; a level does not have its own
  curriculum.
- Shared code is not duplicated: it stays in `atlas-core/` (see below).

### Numbering and display order

- Chapter numbers use **two digits**, from `00`: `00-…`, `01-…`, … `09-…`, `10-…`.
  GitHub and `ls` sort names alphabetically (lexicographically): without a
  leading zero, `10` would come before `2`. The leading zero guarantees that the
  order shown by GitHub is the reading order.
- Course series keep their prefix: `A01`…`A05`, `B01`…`B12`, `C01`/`C02`. Two
  families never share the same number.
- Design sheets stay `01`…`10` without a `C-` prefix, so they do not collide with
  `C01`/`C02`.
- The file title repeats the number (`01-nestjs-foundations.md`), and the level
  `README` lists the same numbers in the same order.

### The level README

Each `level-N/` folder contains a `README.md` that answers four questions, in
this order:

1. **Goal**: what the reader can do at the end, in one sentence.
2. **Exit gate**: the evidence that allows saying "level passed" (code that
   compiles, tests that pass, dated and reproducible measurements).
3. **Steps**: a `No | topic | state` table, with the document link when it
   exists and "coming" otherwise.
4. **Where the code is**: a link to `atlas-core/`, and nothing more.

The `README` does **not** tell another path and does not copy the curriculum. It
only says where the level sits in the official order.

### Its place in LEARNING-PATH.md

- `LEARNING-PATH.md` remains **the only source of reading order**. When a level
  opens, its step is added to the beginner path and, if needed, a line to the
  advanced shortcuts.
- Level, block and chapter READMEs point to `LEARNING-PATH.md`; they do not
  describe a parallel order.
- If a level changes the order, modify `LEARNING-PATH.md` first, then the READMEs
  that cite it. Never the other way around.

### Links to the curriculum and atlas-core

- For **theory** and the map of the levels: `curriculum/CURRICULUM.md` (and, if
  needed, `curriculum/CATALOG.md`, `curriculum/REAL-WORLD-CASES.md`,
  `curriculum/LAB.md`, `curriculum/SOURCES.md`, `curriculum/METHOD.md`). The links
  are relative and start from the file that carries them.
- For the **code**: `atlas-core/README.md` and the repository files. No code is
  copied into a chapter; the state of the code at publication time is described.
- A chapter cites the curriculum for theory and `atlas-core/` for the proof. It
  duplicates neither.

### What never goes into the public repository

These elements stay in the private work repository and are **never** copied here:

- **internal reports**, restructuring plans and old → new path mapping tables;
- **raw measurement logs** and unsummarized exports; only the summary is
  published (machine, load, date, versions, results, decision);
- **machine paths** (`/home/…`, `/Users/…`, `C:\…`) and personal working
  directory names;
- secrets, tokens, passwords and **real IP addresses**;
- any **city** or **country** that would identify the lab machine;
- notes addressed to the author, `TODO`s, review drafts;
- internal links reduced to an anchor alone (`#…`): link the whole file.

Local test credentials live only in `.env.example`. The code is under MIT; the
text under CC BY 4.0.

### The golden rule

> What is integrated from the work repository follows **exactly** the new
> structure: same folder, same numbering, same level `README`, same place in
> `LEARNING-PATH.md`, same links to the curriculum and `atlas-core`.

We do not "port" an old tree. If a private document does not fit this frame, it
is filed first, renamed, then published.

The complete procedure, with the control commands, is described in
[PUBLISHING-A-LEVEL.md](PUBLISHING-A-LEVEL.md).

## Adding a level, step by step

The detailed checklist, with the control commands, is in
[PUBLISHING-A-LEVEL.md](PUBLISHING-A-LEVEL.md). The steps below are its summary.

1. Check the level **exit gate** in
   [curriculum/CURRICULUM.md](../curriculum/CURRICULUM.md).
2. Add the chapters in `level-N/`.
3. Update the levels table in [README.md](../README.md).
4. Update [LEARNING-PATH.md](../LEARNING-PATH.md) and the prerequisites table of
   the root README.
5. Summarize the measurements in `level-N/measurements.md` (machine, load, date,
   results, decision). Do not publish the raw logs.
6. Check that the code compiles and the tests pass.
7. Create the annotated tag `vN` on the publication commit.

## Publication rules

- The text addresses the reader informally and explains the **why** of each
  building block.
- No personal data, no secret, no token, no real address.
- Local test credentials live only in `.env.example`.
- Measurements are summarized with their context: machine, load, date, versions,
  results. Raw logs stay out of the repository.
- No anchor-only internal links (`#...`): link the whole file.
- The code is under MIT; the text is under CC BY 4.0.
