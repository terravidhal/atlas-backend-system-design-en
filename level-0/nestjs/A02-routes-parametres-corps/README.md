# Chapter A02 — Routes, parameters and request body

This folder is a complete, self-contained NestJS project. It picks up the final
code of chapter A01 and adds a CRUD of notes stored in memory.

The step-by-step guide, the file explanations and the corrected exercise are in
[`GUIDE.md`](GUIDE.md).

## Objective

At the end of this chapter, the API knows how to:

- list the notes with `GET /notes`;
- read a note with `GET /notes/:id`;
- create a note with `POST /notes` and a JSON body;
- replace a note with `PUT /notes/:id`;
- delete a note with `DELETE /notes/:id`.

```json
{ "id": 1, "titre": "Courses", "contenu": "Acheter du pain" }
```

The notes are kept in a JavaScript array. They disappear when the server
restarts: this is deliberate, the database comes later.

## Prerequisites

- Node.js **22.22.3 or newer** (Node 26.14.0 is recommended).
- npm, shipped with Node.js.
- No database, no Docker, no external account.

## Quick start

From this folder:

```bash
npm ci
npm run start:dev
```

In a second terminal:

```bash
curl http://localhost:3000/notes
```

The response is an empty array on the first start:

```json
[]
```

## The routes

| Method | Route | Body | Success | Errors |
|---|---|---|---|---|
| `GET` | `/notes` | — | `200` + array | — |
| `GET` | `/notes/:id` | — | `200` + note | `400` invalid id, `404` missing |
| `POST` | `/notes` | `{ "titre", "contenu" }` | `201` + note | — |
| `PUT` | `/notes/:id` | `{ "titre", "contenu" }` | `200` + note | `400` invalid id, `404` missing |
| `DELETE` | `/notes/:id` | — | `204` without body | `400` invalid id, `404` missing |

Chapter A03 will add body validation: for now, an incomplete body is not rejected.
This is exactly the problem that A03 solves.

## Example session

```bash
# Create a note
curl -s -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"titre":"Courses","contenu":"Acheter du pain"}'

# Read the list
curl -s http://localhost:3000/notes

# Read a note
curl -s http://localhost:3000/notes/1

# Replace a note
curl -s -X PUT http://localhost:3000/notes/1 \
  -H "Content-Type: application/json" \
  -d '{"titre":"Courses du soir","contenu":"Acheter du pain et du café"}'

# Delete a note
curl -s -i -X DELETE http://localhost:3000/notes/1
```

## Tests and quality

```bash
npm test        # unit tests then e2e tests
npm run test:unit
npm run test:e2e
npm run lint
npm run build
npm run typecheck
```

The unit tests check the service without HTTP. The e2e tests mount the real Nest
application in memory and call the routes with `supertest`.

## Structure

```text
A02-routes-parametres-corps/
  src/
    main.ts                     entry point: creates the application and listens
    app.module.ts               root module: imports the project modules
    app.controller.ts           chapter A01 example: GET /
    app.service.ts              service used by the example
    sante/                      GET /sante route of chapter A01
    notes/
      note.interface.ts         Note and DonneesNote types
      notes.module.ts           module of the "notes" domain
      notes.controller.ts       HTTP routes of the CRUD
      notes.service.ts          in-memory storage and simple rules
      notes.service.spec.ts     unit tests of the service
  test/
    app.e2e-spec.ts             e2e test of the example route
    sante.e2e-spec.ts           e2e test of GET /sante
    notes.e2e-spec.ts           e2e tests of the notes CRUD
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

The versions are the same as the foundation's, verified on 4 December 2026 with
`npm view`:

| Tool or package | Version |
|---|---|
| Recommended Node.js | `26.14.0` |
| npm used for the lock | `11.19.1` |
| `@nestjs/core` | `12.6.3` |
| `@nestjs/cli` | `12.0.15` |
| TypeScript | `6.0.3` |
| Vitest | `5.1.2` |

The full list is in [`../docs/VERSIONS.md`](../docs/VERSIONS.md). The project also
works with Node 22.22.3+ and Node 24.15+.

## Sources

- NestJS — Controllers: <https://docs.nestjs.com/controllers>
- NestJS — Providers: <https://docs.nestjs.com/providers>
- NestJS — Modules: <https://docs.nestjs.com/modules>
- NestJS — Exception filters: <https://docs.nestjs.com/exception-filters>
- NestJS — Pipes: <https://docs.nestjs.com/pipes>
- NestJS — Testing: <https://docs.nestjs.com/fundamentals/testing>
- MDN — HTTP methods: <https://developer.mozilla.org/fr/docs/Web/HTTP/Methods>

No paid course is used. The explanations and the code are original.

## License

MIT. See [`LICENSE`](LICENSE).
