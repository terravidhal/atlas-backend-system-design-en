# Chapter A01 — First NestJS controller

This folder is a complete, self-contained NestJS project. It shows how to install
the tools, create a project, understand the generated structure and expose a
first HTTP route.

The step-by-step guide, the file explanations and the corrected exercise are in
[`GUIDE.md`](GUIDE.md).

## Objective

At the end of this chapter, the API answers on `GET /sante`:

```json
{ "statut": "ok" }
```

The project also contains the two example routes created by the NestJS CLI
(`GET /`) and unit and e2e tests.

## Prerequisites

- Node.js **22.22.3 or newer** (Node 26.14.0 is recommended).
- npm, shipped with Node.js.
- No database, no Docker, no external account.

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

| Method | Route | Response | Role |
|---|---|---|---|
| `GET` | `/` | `Hello World!` | Example provided by `nest new` |
| `GET` | `/sante` | `{"statut":"ok"}` | Route added in this chapter |

## Tests and quality

```bash
npm test        # unit tests then e2e tests
npm run test:unit
npm run test:e2e
npm run lint
npm run build
npm run typecheck
```

The unit tests check the controller without HTTP. The e2e tests mount the real
Nest application in memory and call the routes with `supertest`.

## Structure

```text
A01-premier-controleur/
  src/
    main.ts                     entry point: creates the application and listens
    app.module.ts               root module: declares the modules used
    app.controller.ts           CLI example: GET /
    app.service.ts              service used by the example
    app.controller.spec.ts      unit test of the example
    sante/
      sante.module.ts           module of the health route
      sante.controller.ts       controller: GET /sante
      sante.controller.spec.ts  unit test of the controller
  test/
    app.e2e-spec.ts             e2e test of the example route
    sante.e2e-spec.ts           e2e test of GET /sante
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

The versions are pinned and verified on 4 December 2026 with `npm view`:

| Tool or package | Version |
|---|---|
| Recommended Node.js | `26.14.0` |
| npm used for the lock | `11.19.1` |
| `@nestjs/core` | `12.6.3` |
| `@nestjs/cli` | `12.0.15` |
| TypeScript | `6.0.3` |
| Vitest | `5.1.2` |

The full list and the verification commands are in
[`../docs/VERSIONS.md`](../docs/VERSIONS.md). The project also works with
Node 22.22.3+ and Node 24.15+.

## Sources

- NestJS — First steps: <https://docs.nestjs.com/first-steps>
- NestJS — Controllers: <https://docs.nestjs.com/controllers>
- NestJS — Modules: <https://docs.nestjs.com/modules>
- NestJS — Testing: <https://docs.nestjs.com/fundamentals/testing>
- NestJS — Request lifecycle: <https://docs.nestjs.com/faq/request-lifecycle>
- Node.js — Releases: <https://nodejs.org/en/about/previous-releases>
- Vitest — Guide: <https://vitest.dev/guide/>

No paid course is used. The explanations and the code are original.

## License

MIT. See [`LICENSE`](LICENSE).
