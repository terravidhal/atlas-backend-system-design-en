# Chapter A03 — Validation with DTOs and pipes

This folder is a complete, self-contained NestJS project. It picks up the final
code of chapter A02 and adds real validation of the request bodies.

The step-by-step guide, the file explanations and the corrected exercise are in
[`GUIDE.md`](GUIDE.md).

## Objective

At the end of this chapter, the API rejects invalid notes with a readable `400`:

- the body must contain `titre` and `contenu`;
- both fields must be non-empty strings;
- `titre` is limited to 120 characters and `contenu` to 5,000 characters;
- an unknown field is rejected;
- each error indicates the faulty field and a message in French.

Simplified example of a response for an invalid body (for a missing field,
`class-validator` may return several messages; the guide explains it):

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "La requête contient des données invalides.",
  "details": [
    {
      "champ": "titre",
      "messages": ["Le titre est obligatoire."]
    }
  ]
}
```

## Prerequisites

- Have finished chapter A02 (or read its code).
- Node.js **22.22.3 or newer** (Node 26.14.0 is recommended).
- npm, shipped with Node.js.
- No database, no Docker, no external account.

## Quick start

From this folder:

```bash
npm ci
npm run start:dev
```

In a second terminal, a valid body:

```bash
curl -s -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"titre":"Courses","contenu":"Acheter du pain"}'
```

An invalid body:

```bash
curl -s -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"contenu":"Acheter du pain"}'
```

## The routes

The routes are those of chapter A02. Only the body validation changes.

| Method | Route | Body | Success | Errors |
|---|---|---|---|---|
| `GET` | `/notes` | — | `200` + array | — |
| `GET` | `/notes/:id` | — | `200` + note | `400` invalid id, `404` missing |
| `POST` | `/notes` | `{ "titre", "contenu" }` | `201` + note | `400` invalid body |
| `PUT` | `/notes/:id` | `{ "titre", "contenu" }` | `200` + note | `400` invalid body or id, `404` missing |
| `DELETE` | `/notes/:id` | — | `204` without body | `400` invalid id, `404` missing |

## Tests and quality

```bash
npm test        # unit tests then e2e tests
npm run test:unit
npm run test:e2e
npm run lint
npm run build
npm run typecheck
```

The validation e2e tests check the `400` code, the faulty field and the French
message. A valid body still returns `201`.

## Structure

```text
A03-validation-dto-pipes/
  src/
    main.ts                     entry point: creates the application and listens
    app.module.ts               root module: wires the global ValidationPipe
    app.controller.ts           chapter A01 example: GET /
    app.service.ts              service used by the example
    sante/                      GET /sante route of chapter A01
    common/
      validation.pipe.ts        ValidationPipe factory and error format
    notes/
      note.interface.ts         Note and DonneesNote types
      notes.module.ts           module of the "notes" domain
      notes.controller.ts       HTTP routes of the CRUD
      notes.service.ts          in-memory storage and simple rules
      notes.service.spec.ts     unit tests of the service
      dto/
        create-note.dto.ts      validation rules of a creation
        update-note.dto.ts      validation rules of a replacement
  test/
    app.e2e-spec.ts             e2e test of the example route
    sante.e2e-spec.ts           e2e test of GET /sante
    notes.e2e-spec.ts           e2e tests of the notes CRUD
    notes-validation.e2e-spec.ts e2e tests of the 400 errors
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
| `class-validator` | `0.15.1` |
| `class-transformer` | `0.5.1` |
| TypeScript | `6.0.3` |
| Vitest | `5.1.2` |

The full list is in [`../docs/VERSIONS.md`](../docs/VERSIONS.md). The project also
works with Node 22.22.3+ and Node 24.15+.

## Sources

- NestJS — Validation: <https://docs.nestjs.com/techniques/validation>
- NestJS — Pipes: <https://docs.nestjs.com/pipes>
- NestJS — Providers (`APP_PIPE`): <https://docs.nestjs.com/fundamentals/custom-providers>
- class-validator: <https://github.com/typestack/class-validator>
- class-transformer: <https://github.com/typestack/class-transformer>
- MDN — Introducing JavaScript: <https://developer.mozilla.org/fr/docs/Learn/JavaScript>

No paid course is used. The explanations and the code are original.

## License

MIT. See [`LICENSE`](LICENSE).
