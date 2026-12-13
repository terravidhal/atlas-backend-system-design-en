# Chapter A04 — Services, repository and dependency injection

This folder is a complete, self-contained NestJS project. It picks up the notes
CRUD of chapter A03, then clearly separates three responsibilities:

- the **controller** translates HTTP into service calls;
- the **service** carries the rules of the use case;
- the **repository** stores and retrieves the notes.

The step-by-step guide, the file explanations, the tests with a fake repository
and the corrected exercise are in [`GUIDE.md`](GUIDE.md).

## Objective

At the end of this chapter, you know how to:

- explain what a dependency is and how Nest injects it;
- create a repository interface and an in-memory implementation;
- use a `Symbol` token to inject an interface;
- replace the repository with a fake in a unit test;
- replace a provider in an e2e test with `overrideProvider`.

The routes and the validation are those of chapter A03: this chapter does not
change the HTTP contract, it changes the internal organization of the code.

## Prerequisites

- Have finished chapter A03 (or read its code).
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
curl -s -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"titre":"Courses","contenu":"Acheter du pain"}'
```

```json
{"id":1,"titre":"Courses","contenu":"Acheter du pain","creeLe":"...","modifieLe":"..."}
```

## The routes

| Method | Route | Body | Success | Errors |
|---|---|---|---|---|
| `GET` | `/notes` | — | `200` + array | — |
| `GET` | `/notes/:id` | — | `200` + note | `400` invalid id, `404` missing |
| `POST` | `/notes` | `{ "titre", "contenu" }` | `201` + note | `400` invalid body |
| `PUT` | `/notes/:id` | `{ "titre", "contenu" }` | `200` + note | `400`, `404` |
| `DELETE` | `/notes/:id` | — | `204` without body | `400`, `404` |

## Tests and quality

```bash
npm test        # unit tests then e2e tests
npm run test:unit
npm run test:e2e
npm run lint
npm run build
npm run typecheck
```

Expected result on this chapter:

```text
Test Files  3 passed (3)
     Tests  8 passed (8)      (unit tests)

Test Files  5 passed (5)
     Tests  20 passed (20)    (e2e tests)
```

## Structure

```text
A04-services-depot-injection/
  src/
    main.ts                       entry point: creates the application and listens
    app.module.ts                 root module and global ValidationPipe
    sante/                        GET /sante route of chapter A01
    common/
      validation.pipe.ts          global validation inherited from chapter A03
    notes/
      note.interface.ts           Note and DonneesNote types
      depot-notes.ts              DepotNotes interface and DEPOT_NOTES token
      depot-notes.memoire.ts      in-memory implementation of the repository
      notes.service.ts            rules of the use case
      notes.service.spec.ts       unit tests with a fake repository
      notes.controller.ts         HTTP routes of the CRUD
      notes.module.ts             assembly of controller/service/repository
      dto/
        create-note.dto.ts        validation of a creation
        update-note.dto.ts        validation of a replacement
  test/
    notes.e2e-spec.ts             e2e tests of the CRUD
    notes-validation.e2e-spec.ts  e2e tests of the 400 errors
    notes-injection.e2e-spec.ts   e2e test that replaces the repository
    support/
      faux-depot-notes.ts         fake repository shared by the e2e tests
  package.json                    exact versions and scripts
  package-lock.json               dependency lock
  GUIDE.md                        the full course of the chapter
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

No new dependency is added in this chapter. The full list is in
[`../docs/VERSIONS.md`](../docs/VERSIONS.md). The project also works with
Node 22.22.3+ and Node 24.15+.

## Sources

- NestJS — Providers: <https://docs.nestjs.com/providers>
- NestJS — Custom providers: <https://docs.nestjs.com/fundamentals/custom-providers>
- NestJS — Modules: <https://docs.nestjs.com/modules>
- NestJS — Testing: <https://docs.nestjs.com/fundamentals/testing>
- Martin Fowler — Repository: <https://martinfowler.com/eaaCatalog/repository.html>
- TypeScript — Object types: <https://www.typescriptlang.org/docs/handbook/2/objects.html>

No paid course is used. The explanations and the code are original.

## License

MIT. See [`LICENSE`](LICENSE).
