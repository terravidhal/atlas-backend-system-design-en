# atlas-core

<!-- parcours-nav:start -->
> **You are here: step 47 of 47 in the path.** Block: Golden thread, code to run.
> **Difficulty: heavy** — powerful machine or load measurement.
<!-- parcours-nav:end -->

<!-- parcours-warning -->
> **Careful — heavy part.** This folder runs the full API with PostgreSQL and serves the load measurements. It needs Node 24.22.1, PostgreSQL 18, Docker, and headroom: 4 cores and 8 GB of memory are recommended. The free GitHub Codespaces machine (2 cores, 8 GB) is enough to read and code, not for reliable measurements. Details: [docs/BEFORE-YOU-START.md](../docs/BEFORE-YOU-START.md).
<!-- /parcours-warning -->

`atlas-core` is the **golden thread** of Atlas: a multi-tenant task-management
SaaS built with NestJS and PostgreSQL. It is the same application that grows
level after level. This repository publishes the state that serves as the
foundation for level 0; the building blocks of the following levels will be
added to the same code, each one after a measurement.

## What the application does

- accounts with Argon2id passwords, a short-lived access token and an opaque
  refresh token with rotation;
- workspaces, memberships and per-resource access control;
- task CRUD, pagination and filtering by status;
- health at `GET /health` and `GET /health/ready`;
- Prometheus metrics on `GET /metrics`;
- JSON logs with `X-Request-Id` and W3C `traceparent` traces;
- errors as `application/problem+json` (RFC 9457);
- versioned OpenAPI 3.1 contract and contract tests;
- versioned and reversible TypeORM migrations;
- multi-stage Docker image, healthcheck, rollback.

## Quick start (5 minutes)

Prerequisites: Node.js 24.7+ and npm. In five minutes you get a responding API,
a migrated database and green tests.

```bash
cp .env.example .env
npm ci
npm run db:start          # disposable PostgreSQL, or your own database
npm run migration:run
npm run start:dev
```

Check:

```bash
curl -s http://127.0.0.1:3000/health
curl -s http://127.0.0.1:3000/health/ready
curl -s http://127.0.0.1:3000/metrics
```

All credentials in `.env.example` are **local test values**. The `.env` file is
ignored by Git; only `.env.example` is versioned.

## Tests

```bash
npm run lint
npm run typecheck
npm run build
npm test
```

`npm test` runs four suites in sequence:

| Script | What it checks |
|---|---|
| `npm run test:unit` | domain, configuration, errors, security, services |
| `npm run test:integration` | real migrations, real PostgreSQL database |
| `npm run test:e2e` | real HTTP routes with supertest |
| `npm run test:contract` | real responses against `openapi.yaml` |

The integration and end-to-end tests start a real PostgreSQL database. A test
that mocks the database proves nothing about migrations or constraints.

## Docker

Build the production image:

```bash
docker build --target production -t atlas-core:local .
```

Local demo:

```bash
cp .env.example .env
docker compose -p atlas-core up -d --build --wait
curl -s http://127.0.0.1:3000/health/ready
docker compose -p atlas-core down -v
```

Verify a full deployment (migrations, healthcheck, authenticated flow, rollback,
re-application):

```bash
POSTGRES_PORT_LOCAL=55445 PORT_LOCAL=3100 \
  sudo sh scripts/compose-smoke.sh
```

The script cleans up containers and the volume in a `trap`, even on failure.

## Measuring

The load runners live in `load/`. They listen only on `127.0.0.1` and use their
own ports.

```bash
# Baseline v0: a plateau at 20 req/s
npm run build
timeout --signal=INT --kill-after=30s 150s \
  node load/baseline-runner.mjs

# Load steps 40 / 80 / 160 req/s
node load/knee-runner.mjs --rates=40,80,160 --duration=20 --warmup=8

# Final authenticated baseline
node load/knee-final-runner.mjs

# Cost of hashing and login
node load/auth-measure.mjs
```

When `k6` is installed, `load/baseline.js` and `load/knee.js` describe the same
scenario. The useful results are summarized in `docs/BASELINE-V0.md` and in
`../level-0/`. Raw logs stay local: they are not published.

## Structure

```text
src/
  auth/           accounts, tokens, guards
  users/          user domain
  workspaces/     workspaces, memberships, access guard
  tasks/          domain, service, controller, SQL repository
  database/       TypeORM connection and entities
  config/         environment validation
  common/         RFC 9457 errors, JSON logs
  health/         liveness and readiness probes
  observability/  metrics, traces, correlation
migrations/       versioned schema
test/             integration, end-to-end, contract
load/             load scenarios
scripts/          build, smoke and OpenAPI tools
contract/         TypeScript source of the OpenAPI contract
docs/             architecture, data, observability, runbook, security, ADR
```

## Documentation

- [docs/architecture.md](docs/architecture.md) — context and containers (C4);
- [docs/data-model.md](docs/data-model.md) — entities, constraints, indexes;
- [docs/observability.md](docs/observability.md) — logs, metrics, traces;
- [docs/runbook.md](docs/runbook.md) — start, stop, incident, rollback;
- [docs/security.md](docs/security.md) — secrets, isolation, threat model;
- [docs/BASELINE-V0.md](docs/BASELINE-V0.md) — starting figures and reproduction;
- [docs/adr/](docs/adr/) — architecture decisions.

The corresponding course is in [../level-0/](../level-0/README.md).

## Security

- no secret in the repository; the values in `.env.example` are local test
  values;
- demo ports bound to `127.0.0.1`;
- API container read-only, non-privileged user, `cap_drop: ALL`,
  `no-new-privileges`;
- logs contain neither request bodies, nor headers, nor cookies;
- unknown errors become a neutral `500`; the detail stays in the server logs.

## License

Code under the MIT license. See [../LICENSE](../LICENSE). The texts in the
repository are under CC BY 4.0; see [../LICENSE-docs](../LICENSE-docs).

<!-- parcours-nav-footer:start -->
---

**Previous step:** [06 — Containerized measurement: closing the gap](../level-0/golden-thread/06-containerized-measurement.md) · **End of the path.**
<!-- parcours-nav-footer:end -->
