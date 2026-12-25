# Changelog

All notable changes to Atlas are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the repository uses
semantic versioning.

## [Unreleased]

Public repository restructuring. No tag is created by this section: the only
published tag remains `v0`.

### Added

- `level-1/01-load-balancer-and-stateless-service.md`: first measured result of step 1 (health check too strict, E1) — an instance that answers `200` in 416 ms and that Docker sees healthy is removed from the pool by a 100 ms check; 52,886 requests, 100 % on the other instance, p95 386.57 ms, 30 `429` at login (0.057 %).
- `level-1/measurements.md`: public summary of the E1 campaign (machine, load, date, versions, results, decision), without raw logs.
- `level-1/01-load-balancer-and-stateless-service.md` and `level-1/measurements.md`: measured result of the health check that is too lenient (E2), proven on 23 December 2026 — `api-2` killed with `SIGKILL` stays `UP 9/10` in the pool until the end of the run (about 45 s, 22,507 sessions), with 840 k6 failures over 40,082 requests (2.096 %) and 1,868 visible `5xx` (1,867 `503` + 1 `502`); the first attempt on 22 December had shown that Docker's DNS resolver removed the instance in about 12 s, fixed by DNS holds at 300 s in the lenient profile only.
- `level-1/01-load-balancer-and-stateless-service.md` and `level-1/measurements.md`: measured saturated proxy attempt (E3, 24 December 2026) — HAProxy limited to 0.20 core, 55,084 requests, 0 failure, p95 436.92 ms, HAProxy CPU saturated (17/28 samples ≥ 0.18, max 0.277), API/database under 1.8/2, but plateau throughput ≈ 725 req/s (−14.4 % against 847 req/s), above the pre-written threshold < 678 req/s; the pool waited (p95 21/19); E3 not proven, second attempt at 0.10 core prepared.
- `level-1/01-load-balancer-and-stateless-service.md` and `level-1/measurements.md`: saturated proxy (E3) proven on 25 December 2026 on the second attempt — HAProxy limited to 0.10 core, plateau throughput 494.8 req/s (−41.6 % against 847 req/s), p95 1,077.77 ms, 40,765 requests, 0 failures, APIs and database under 1.2 cores out of 2; table of the three quotas and a lesson for beginners.
- `LEARNING-PATH.md` points to level 1 in preparation and its measured results.
- `docs/STRUCTURE.md` now states the rules for integrating a level or a step:
  folder, numbering and display order, level `README`, place in
  `LEARNING-PATH.md`, links to the curriculum and `atlas-core`, and what never
  goes into the public repository.
- `docs/PUBLISHING-A-LEVEL.md`: publication checklist, with the control commands
  (links, internal leftovers, GitHub order, changelog) and publication in French,
  then in English.
- `LEARNING-PATH.md`: a single reading order, with the linear path of a NestJS
  beginner (A01 to A05, design 01 to 10, exercises 01 to 10, B01 to B12, C01/C02,
  `projet-01`, then golden thread 01 to 06) and explicit shortcuts for more
  advanced profiles.
- `level-1/`: level 1 in preparation, with its eleven steps (0 to 10) and the
  already measured document for step 0.
- `docs/BEFORE-YOU-START.md`: what to install per block and per level, which
  machine to choose (Node, PostgreSQL, Docker, memory), and three ways to fetch
  the project (clone everything, `git sparse-checkout`, GitHub Codespaces), with
  the free Codespaces limits verified at the source.
- "You are here: step X of 47" markers at the top of every guide, and
  "Previous step" / "Next step" links at the bottom, following the single order
  of `LEARNING-PATH.md`.
- An entry `GUIDE.md` for the design, exercises, golden-thread and projet-01
  blocks: it says what to read and in which order.
- A difficulty marker per block and per chapter: light (Node only or reading),
  medium (database or Docker), heavy (powerful machine or load measurement), with
  a warning before each heavy part.
- A `chapters` matrix job in `.github/workflows/ci.yml`: it discovers the
  chapters, reads each one's Node version from its `.node-version`, then runs
  `npm ci`, `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`.
- `scripts/verifier-parcours.mjs`: verifies that every "Next step" follows the
  order of `LEARNING-PATH.md` and that no step is orphaned.

### Changed

- Level 0 is presented in five real blocks: golden thread, NestJS course, design,
  exercises and projet 01. The displayed volumes match the content, about
  425,000 words of which about 2.4 % are the six golden-thread chapters.
- Unique, sortable numbering: `A01` to `A05`, `B01` to `B12`, `C01`/`C02`, and
  design sheets `01` to `10` without a `C-` prefix.
- The design exercises live in `level-0/exercices/` and are read after the method
  of `level-0/design/`, before project B.
- The `M0.1` to `M0.10` modules of the curriculum become the cross-cutting
  objectives `O0.1` to `O0.10`; they are no longer confused with chapters 01 to
  06.
- Node prerequisites are given by part: Node 26.14.0 for the NestJS chapters,
  Node 24.22.1 for `projet-01`, the golden thread and `atlas-core`.
- The chapter CI is grouped in `.github/workflows/ci.yml`. A chapter's
  `ci-locale.yml` files remain local examples: only the root workflows are run
  by GitHub.
- The `atlas-core/docs/` documents have consistent names.

### Fixed

- The path is clearer for a very young beginner: a start callout at the top of
  `README.md`, the instruction to follow the complete table in
  `LEARNING-PATH.md`, and an explanation of the block guides (same step number,
  not an extra step).
- The exercises guide says where the solution is (in the file, "Solution"
  section) and points to the self-assessment grid in `README.md`.
- The curriculum no longer presents the ten exercises as an isolated collection:
  it cites them together with the design method, the NestJS course and
  `projet-01`.
- The internal leftovers addressed to the author are removed from the chapters,
  the sheets and the exercises. The teaching convention is kept: a design
  decision remains marked "proposed, to be validated by the decision-maker".
- Level 1 really has eleven steps (0 to 10), and the results that belong to it
  are no longer mixed into chapter 06 of level 0.
- The same "Equipment lending" case and the three uses of the URL shortener are
  explained by their role, without suggesting duplicates.
- `CHANGELOG.md` no longer talks about a non-existent `v0.1.0` tag: the only
  published tag is `v0`.

### Notes

- Measurements are summarized (machine, load, date, versions, results); raw logs
  stay out of the repository.
- The credentials in `.env.example` are local test values. No real secret is
  versioned.
- The code is released under the MIT license; the text under CC BY 4.0.

## [v0] - 2026-12-12

The only published tag is `v0`. There is no `v0.1.0` tag; no tag is created by
the restructuring.

First public release: **level 0**. The repository contains the golden-thread
foundations, the level 0 chapters, the full curriculum, and the measurement
method that will guide the following levels.

### Added

- `atlas-core/`, the NestJS + PostgreSQL golden thread: validated configuration,
  the `tasks` domain, `application/problem+json` errors (RFC 9457), JSON logs,
  health probes, reversible migrations.
- Argon2id authentication, short access token, opaque refresh with rotation,
  workspaces, memberships and multi-tenant isolation proven by tests.
- Observability: Prometheus metrics on `/metrics`, W3C `traceparent` traces,
  correlated JSON logs.
- Four test suites: unit, integration against a real PostgreSQL database,
  end-to-end HTTP, and the OpenAPI 3.1 contract.
- Multi-stage Docker image, healthcheck, local Compose deployment with rollback,
  and reproducible load measurement scripts.
- `level-0/golden-thread/`: six chapters that build, measure and name the
  bottleneck, with quantified summaries and the commands to rerun each campaign.
- `level-0/design/`: the ten-sheet design method (01 to 10) and their fill-in
  templates, from the preliminary study to the complete dossier.
- `level-0/nestjs/`: the progressive NestJS course, series A (A01 to A05), B
  (B01 to B12) and C (C01 and C02).
- `level-0/exercices/`: ten design exercises.
- `level-0/projet-01/`: the first complete project, a URL shortener.
- `curriculum/`: full curriculum, pattern catalog, real-world cases, lab toolbox,
  verified sources and learning method.
- `docs/STRUCTURE.md`: how the following levels will be added.
- GitHub Actions CI: lint, typecheck, OpenAPI check, unit, integration,
  end-to-end and contract tests, build, scanned image and compose with rollback,
  plus a Markdown internal link check.
- `scripts/check-links.mjs`: dependency-free tool to validate relative links in
  Markdown files.

### Notes

- Measurements are summarized (machine, load, date, versions, results); raw logs
  stay out of the repository.
- The credentials in `.env.example` are local test values. No real secret is
  versioned.
- The code is released under the MIT license; the text under CC BY 4.0.
