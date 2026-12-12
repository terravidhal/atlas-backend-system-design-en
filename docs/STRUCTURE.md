# Repository structure and adding levels

This repository grows **level by level**. Level 0 is published; level 1 is in
progress. Future levels will be added without rewriting history: a `level-N/`
directory and an annotated `vN` tag appear at publication time, not before.

## Current tree

```text
.
├── README.md
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE              # code: MIT
├── LICENSE-docs         # text: CC BY 4.0
├── .github/workflows/   # CI: lint, typecheck, tests, build, image, compose, links
├── scripts/             # verification tools (Markdown links)
├── docs/
│   └── STRUCTURE.md     # this file
├── curriculum/          # the full curriculum, stable across levels
│   ├── CURRICULUM.md
│   ├── CATALOG.md
│   ├── REAL-WORLD-CASES.md
│   ├── LAB.md
│   ├── SOURCES.md
│   └── METHOD.md
├── level-0/
│   ├── README.md
│   ├── 01-...md ... 06-...md   # the six level 0 chapters
│   ├── design/                # the C-1 to C-10 design method and its templates
│   └── nestjs-foundations/    # the NestJS course, exercises and capstone project
│       ├── nestjs-de-zero/    # chapters A1–A5, B1–B12, C1–C2
│       ├── exercices/         # ten system design exercises
│       └── projet-01/         # capstone: URL shortener
└── atlas-core/          # the NestJS + PostgreSQL golden thread
    ├── src/             # the API code (auth, users, workspaces, tasks, …)
    ├── test/            # unit, integration, end-to-end, contract
    ├── migrations/      # reversible migrations
    ├── load/            # load scenarios (k6 and Node runners)
    └── docs/            # architecture, data model, security, runbook
```

## The principle: one directory per level

Each published level gets its own directory:

```text
level-0/   N0 — foundations and measurement
level-1/   N1 — the golden thread, ten measured steps
level-2/   N2 — the capstones
level-3/   N3 — very large-scale synthesis
level-4/   N4 — teaching
```

A level directory contains:

- a `README.md` that explains the goal, the exit gate and the measurement
  summary;
- numbered chapters (`01-...`, `02-...`, …) written to be read in order;
- optionally a `measurements.md` that summarizes the measured campaigns.

The **curriculum** (`curriculum/`) stays global: it describes all levels and
does not change when a level is published. A level's chapters point to the
curriculum for theory and to `atlas-core/` for the code.

## The code stays unique

`atlas-core/` is the **golden thread**. The code is not duplicated in each
level directory. A building block added for a level modifies the same
`atlas-core/` repository, with its tests and its measurements. The chapters
describe the state of the code at the moment the level is published.

While a level is in progress, the code may already contain building blocks from
the next level. Published chapters only tell what is **proven** at their level;
the rest is announced as “in progress”.

## Git tags

Each published level gets a version tag:

| Tag | Meaning |
|---|---|
| `v0` | Level 0 published (foundations and first measurement) |
| `v1` | Level 1 published (complete golden thread) |
| `v2` | Level 2 published (capstones) |
| `v3` | Level 3 published (synthesis) |
| `v4` | Level 4 published (teaching) |

Tags are **annotated** and point to the commit that publishes the level. They
let a reader find the exact state of the code and text described by a chapter.

## Adding a level, step by step

1. Check the level's **exit gate** in `curriculum/CURRICULUM.md`.
2. Add the chapters under `level-N/`.
3. Update the levels table in `README.md`.
4. Summarize the measurements in `level-N/measurements.md` (machine, load, date,
   results, decision). Do not publish raw logs.
5. Check that the code compiles and the tests pass.
6. Create the annotated tag `vN` on the publication commit.

## Publication rules

- The text addresses the reader informally and explains the **why** of each
  building block.
- No personal data, no secret, no token, no real address.
- Local test credentials live only in `.env.example`.
- Measurements are summarized with their context: machine, load, date,
  versions, results. Raw logs stay out of the repository.
- No anchor-only internal links (`#...`): link the whole file.
- The code is under MIT; the text is under CC BY 4.0.
