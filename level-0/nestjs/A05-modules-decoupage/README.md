# Chapter A05 — Modules: splitting notes and labels

This folder is a complete, self-contained NestJS project. It picks up the
architecture of chapter A04 and splits it into modules:

- `NotesModule`: the CRUD of notes;
- `EtiquettesModule`: the CRUD of labels;
- `PartageModule`: a shared provider, `HorlogeService`, exported to both business
  modules.

The notes module imports the labels module to check that a referenced label really
exists. It is a concrete example of a boundary between modules.

The step-by-step guide, the file explanations, the common errors and the corrected
exercise are in [`GUIDE.md`](GUIDE.md).

## Objective

At the end of this chapter, you know how to:

- explain what a NestJS module is for;
- split an application into business modules;
- use `imports` to consume an exported provider;
- use `exports` to make a provider visible to other modules;
- create a shared module and avoid duplicating a service;
- test the boundaries between modules in e2e.

## Prerequisites

- Have finished chapter A04 (or read its code).
- Node.js **22.22.3 or newer** (Node 26.14.0 is recommended).
- npm, shipped with Node.js.
- No database, no Docker, no external account.

## Quick start

From this folder:

```bash
npm ci
npm run start:dev
```

Create a label:

```bash
curl -s -X POST http://localhost:3000/etiquettes \
  -H "Content-Type: application/json" \
  -d '{"nom":"Travail","couleur":"#2563eb"}'
```

```json
{"id":1,"nom":"Travail","couleur":"#2563eb","creeLe":"...","modifieLe":"..."}
```

Create a note that references label `1`:

```bash
curl -s -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"titre":"Réunion","contenu":"Préparer les slides","etiquetteIds":[1]}'
```

```json
{"id":1,"titre":"Réunion","contenu":"Préparer les slides","etiquetteIds":[1],"creeLe":"...","modifieLe":"..."}
```

## The routes

### Notes

| Method | Route | Body | Success | Errors |
|---|---|---|---|---|
| `GET` | `/notes` | — | `200` + array | — |
| `GET` | `/notes/:id` | — | `200` + note | `400`, `404` |
| `POST` | `/notes` | `{ "titre", "contenu", "etiquetteIds?" }` | `201` | `400`, `404` if unknown label |
| `PUT` | `/notes/:id` | `{ "titre", "contenu", "etiquetteIds?" }` | `200` | `400`, `404` |
| `DELETE` | `/notes/:id` | — | `204` | `400`, `404` |

### Labels

| Method | Route | Body | Success | Errors |
|---|---|---|---|---|
| `GET` | `/etiquettes` | — | `200` + array | — |
| `GET` | `/etiquettes/:id` | — | `200` + label | `400`, `404` |
| `POST` | `/etiquettes` | `{ "nom", "couleur?" }` | `201` | `400` |
| `PUT` | `/etiquettes/:id` | `{ "nom", "couleur?" }` | `200` | `400`, `404` |
| `DELETE` | `/etiquettes/:id` | — | `204` | `400`, `404` |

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
Test Files  5 passed (5)
     Tests  15 passed (15)    (unit tests)

Test Files  8 passed (8)
     Tests  37 passed (37)    (e2e tests)
```

## Structure

```text
A05-modules-decoupage/
  src/
    main.ts                         entry point: creates the application
    app.module.ts                   root module: wires the business modules
    sante/                          GET /sante route
    common/
      validation.pipe.ts            global validation inherited from A03
    partage/
      horloge.service.ts            provider shared by both domains
      partage.module.ts             shared module that exports the clock
    notes/
      note.interface.ts             Note and DonneesNote types
      depot-notes.ts                repository contract and DEPOT_NOTES token
      depot-notes.memoire.ts        in-memory implementation
      notes.service.ts              notes rules and label verification
      notes.service.spec.ts         unit tests with test doubles
      notes.controller.ts           HTTP routes of notes
      notes.module.ts               imports and providers of the notes domain
      dto/
        create-note.dto.ts          validation of a note
        update-note.dto.ts          validation of a replacement
    etiquettes/
      etiquette.interface.ts        Etiquette and DonneesEtiquette types
      depot-etiquettes.ts           repository contract and token
      depot-etiquettes.memoire.ts   in-memory implementation
      etiquettes.service.ts         labels rules
      etiquettes.service.spec.ts    unit tests
      etiquettes.controller.ts      HTTP routes of labels
      etiquettes.module.ts          standalone module that exports its service
      dto/
        create-etiquette.dto.ts     validation of a label
        update-etiquette.dto.ts     validation of a replacement
  test/
    etiquettes.e2e-spec.ts          CRUD of labels
    etiquettes-validation.e2e-spec.ts 400 errors of labels
    modules.e2e-spec.ts             notes ↔ labels boundary
    notes.e2e-spec.ts               CRUD of notes
    notes-validation.e2e-spec.ts    400 errors of notes
    notes-injection.e2e-spec.ts     replacement of the notes repository
    support/
      faux-depot-notes.ts           test double used by the e2e tests
  package.json
  package-lock.json
  GUIDE.md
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

- NestJS — Modules: <https://docs.nestjs.com/modules>
- NestJS — Providers: <https://docs.nestjs.com/providers>
- NestJS — Custom providers: <https://docs.nestjs.com/fundamentals/custom-providers>
- NestJS — Testing: <https://docs.nestjs.com/fundamentals/testing>
- Martin Fowler — Bounded Context: <https://martinfowler.com/bliki/BoundedContext.html>

No paid course is used. The explanations and the code are original.

## License

MIT. See [`LICENSE`](LICENSE).
