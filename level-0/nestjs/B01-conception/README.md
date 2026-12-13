# Chapter B01 — Designing the « Equipment lending between neighbours » project

This folder is a complete, self-contained NestJS project. It shows how to start
from a design method (modules 01 to 10) to produce an applied design dossier,
then generate an empty NestJS skeleton that starts and responds on `GET /sante`.

The step-by-step guide, the file explanations, the common errors and the worked
exercise are in [`GUIDE.md`](GUIDE.md).

## Objective

By the end of this chapter:

- the design dossier for project B is written and coherent;
- the needs, the business rules and the error cases are identified;
- the data model covers users, equipment and loans;
- the routes are described in a table and in a minimal OpenAPI contract;
- the technical choices are justified, with their status « proposed, to be
  validated by you »;
- the NestJS skeleton starts and responds `{"statut":"ok"}` on `GET /sante`;
- the unit and e2e health tests pass.

## Prerequisites

- Node.js **22.22.3 or newer** (Node 26.14.0 is recommended).
- npm, provided with Node.js.
- Having followed chapters **A01 to A05** and the **01 to 10** phase.
- No database is needed to run B01.

Check your version:

```bash
node --version
npm --version
```

## Quick start

From this folder:

```bash
npm ci
npm run start:dev
```

In a second terminal:

```bash
curl http://localhost:3000/sante
```

Expected result:

```json
{ "statut": "ok" }
```

To change the port:

```bash
PORT=3001 npm run start:dev
```

## Routes

Only the health route is implemented in the skeleton:

| Method | Route | Response | Role |
|---|---|---|---|
| `GET` | `/sante` | `{"statut":"ok"}` | check that the API responds |

The other routes are **designed** in the design dossier and in
[`openapi.yaml`](openapi.yaml). They will be implemented over chapters
B03 to B10.

## Design dossier

| File | Content |
|---|---|
| [`docs/00-project.md`](docs/00-project.md) | project brief, scope, risks |
| [`docs/01-requirements.md`](docs/01-requirements.md) | actors, needs, business rules, error cases |
| [`docs/02-data-model.md`](docs/02-data-model.md) | entities, ER diagram, constraints, indexes, migrations |
| [`docs/03-api-routes.md`](docs/03-api-routes.md) | route table and important cases |
| [`docs/04-technical-choices.md`](docs/04-technical-choices.md) | architecture, database, ORM, security, rejections |
| [`docs/05-local-postgresql.md`](docs/05-local-postgresql.md) | Docker Compose or `embedded-postgres` |
| [`docs/adr/`](docs/adr/) | proposed architecture decisions |
| [`openapi.yaml`](openapi.yaml) | minimal API contract (OpenAPI 3.1) |

All decisions are **proposed, to be validated by the decision-maker**. Load targets that are
not yet measured are marked « to be defined after baseline ».

## Local PostgreSQL (from B02)

B01 opens no database connection. The folder prepares both options for chapter
B02:

- **Docker Compose** if Docker is reachable:
  `docker compose up -d`;
- **`embedded-postgres`** if it is not: see
  [`docs/05-local-postgresql.md`](docs/05-local-postgresql.md).

## Tests and quality

```bash
npm test        # unit tests then e2e tests
npm run test:unit
npm run test:e2e
npm run lint
npm run build
npm run typecheck
```

The unit tests check the controller without HTTP. The e2e tests boot the real
Nest application in memory and call `GET /sante` with `supertest`.

## Structure

```text
B01-conception/
  src/
    main.ts                     entry point: creates the application and listens
    app.module.ts               root module: imports the health module
    sante/
      sante.module.ts           module of the health route
      sante.controller.ts       controller: GET /sante
      sante.controller.spec.ts  unit test of the controller
  test/
    sante.e2e-spec.ts           e2e test of GET /sante
  docs/
    00-project.md               project brief
    01-requirements.md          needs, rules and error cases
    02-data-model.md            data model and constraints
    03-api-routes.md            route table
    04-technical-choices.md     proposed technical decisions
    05-local-postgresql.md      Docker Compose or embedded-postgres
    adr/                        architecture decisions
  openapi.yaml                  minimal API contract
  docker-compose.yml            local PostgreSQL for B02
  .env.example                  variable names, without a real secret
  package.json                  exact versions and scripts
  package-lock.json             dependency lock
  vitest.config.ts              unit test configuration
  vitest.config.e2e.ts          e2e test configuration
  tsconfig.json                 TypeScript configuration
  tsconfig.build.json           build configuration
  nest-cli.json                 Nest CLI configuration
  .oxlintrc.json                lint rules
  GUIDE.md                      the full course of the chapter
```

## Versions

The versions are pinned and verified on 4 December 2026 against the npm registry
(the same data as `npm view`):

| Tool or package | Version |
|---|---|
| Recommended Node.js | `26.14.0` |
| npm used for the lock | `11.19.1` |
| `@nestjs/core` | `12.6.3` |
| `@nestjs/cli` | `12.0.15` |
| TypeScript | `6.0.3` |
| Vitest | `5.1.2` |
| PostgreSQL (B02) | `18.7` |
| `embedded-postgres` (local option) | `18.7.0-beta.19` |

The full list and the verification commands are in
[`../docs/VERSIONS.md`](../docs/VERSIONS.md). The project also works with
Node 22.22.3+ and Node 24.15+.

## Sources

- NestJS — First steps: <https://docs.nestjs.com/first-steps>
- NestJS — Modules: <https://docs.nestjs.com/modules>
- NestJS — Testing: <https://docs.nestjs.com/fundamentals/testing>
- OpenAPI Specification 3.1.0:
  <https://spec.openapis.org/oas/v3.1.0.html>
- RFC 9457 — Problem Details for HTTP APIs:
  <https://www.rfc-editor.org/rfc/rfc9457.html>
- PostgreSQL — Constraints:
  <https://www.postgresql.org/docs/current/ddl-constraints.html>
- OWASP ASVS 5.0.0: <https://asvs.owasp.org/>
- ISO/IEC/IEEE 29148:2018:
  <https://www.iso.org/standard/72089.html>

No paid course is used. The explanations and code are original.

## License

MIT. See [`LICENSE`](LICENSE).
