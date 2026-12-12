# Changelog

All notable changes to Atlas are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the repository uses
semantic versioning.

## [v0.1.0] - 2026-12-12

First public release: **level 0**. The repository contains the golden thread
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
- `level-0/`: six chapters that build, measure and name the bottleneck, with
  quantified summaries and the commands to rerun each campaign.
- `level-0/design/`: the ten-sheet design method (C-1 to C-10) and their
  fill-in templates, from the preliminary study to the complete dossier.
- `level-0/nestjs-foundations/`: the progressive NestJS course
  (`nestjs-de-zero`, series A, B and C), ten system design exercises and the
  capstone project `projet-01` (URL shortener).
- `curriculum/`: full curriculum, pattern catalog, real-world cases, lab
  toolbox, verified sources and learning method.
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
