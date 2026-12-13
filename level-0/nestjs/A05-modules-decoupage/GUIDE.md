# A05 — Modules: splitting notes and labels

<!-- parcours-nav:start -->
> **You are here: step 5 of 47 in the path.** Block: Project A « Notebook », chapter A05.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Duration**: 4 h · **Prerequisites**: chapter A04 · **Deliverable**: an API with
> two business modules and a shared module, whose boundaries are tested.

## 1. Objective

At the end of this chapter, you know how to:

- [ ] explain what a NestJS module is and why it exists;
- [ ] split two domains (`notes`, `etiquettes`) into separate modules;
- [ ] use `imports` to consume an exported provider;
- [ ] use `exports` to make a provider visible to other modules;
- [ ] create a shared module without duplicating the provider;
- [ ] understand why a non-exported provider stays private;
- [ ] test a boundary between two modules in e2e.

**Why this chapter exists.** In chapter A04, the whole domain lived in a single
module. As long as the application only does notes, that is enough. But a real
notebook files its notes with labels: two close subjects, but not identical. If
we put everything in `NotesModule`, the module grows, the responsibilities mix
and the tests become less readable.

A **module** is a boundary. It groups what belongs to the same subject and decides
what it shows to others. NestJS applies this rule: a provider declared in a module
is **private by default**. For another module to inject it, it must **export** it,
then **import** it on the other side.

**What we do not do yet.** We do not connect PostgreSQL and we do not yet split
into network services. Here, "module" means a NestJS module in a single
application: it is a modular monolith. Chapter B02 will add the database, and the
atlas track will explain later when a module could become a separate service.

**How to read this chapter.** The `A05-modules-decoupage` folder contains the final
code. You can run it right away, then redo the steps in order. The notes routes
stay compatible with A04; the labels are new.

## 2. File tree

```text
A05-modules-decoupage/
  src/
    main.ts                         creates the application and listens on a port
    app.module.ts                   root module: wires the domains
    app.controller.ts               example route GET /
    app.service.ts                  example service
    sante/                          GET /sante route
    common/
      validation.pipe.ts            global ValidationPipe inherited from A03
    partage/
      horloge.service.ts            common provider (ISO date)
      partage.module.ts             shared module: exports HorlogeService
    notes/
      note.interface.ts             Note, DonneesNote
      depot-notes.ts                contract + DEPOT_NOTES token
      depot-notes.memoire.ts        in-memory storage of notes
      notes.service.ts              notes rules + label verification
      notes.service.spec.ts         unit tests with test doubles
      notes.controller.ts           HTTP routes of notes
      notes.module.ts               assembles and imports the needed modules
      dto/
        create-note.dto.ts          validation of a note
        update-note.dto.ts          validation of a replacement
    etiquettes/
      etiquette.interface.ts        Etiquette, DonneesEtiquette
      depot-etiquettes.ts           contract + DEPOT_ETIQUETTES token
      depot-etiquettes.memoire.ts   in-memory storage of labels
      etiquettes.service.ts         labels rules
      etiquettes.service.spec.ts    unit tests
      etiquettes.controller.ts      HTTP routes of labels
      etiquettes.module.ts          module that exports EtiquettesService
      dto/
        create-etiquette.dto.ts     validation of a label
        update-etiquette.dto.ts     validation of a replacement
  test/
    app.e2e-spec.ts                 example route
    sante.e2e-spec.ts               health route
    notes.e2e-spec.ts               CRUD of notes
    notes-validation.e2e-spec.ts    400 errors of notes
    notes-injection.e2e-spec.ts     replacement of the notes repository
    etiquettes.e2e-spec.ts          CRUD of labels
    etiquettes-validation.e2e-spec.ts 400 errors of labels
    modules.e2e-spec.ts             notes ↔ labels boundary
    support/
      faux-depot-notes.ts           test double of the e2e tests
  package.json
  package-lock.json
  GUIDE.md
```

## 3. The modules in one diagram

```mermaid
flowchart TD
    App["AppModule"]
    App --> Sante["SanteModule"]
    App --> Notes["NotesModule"]
    App --> Etiquettes["EtiquettesModule"]

    Notes -->|imports| Partage["PartageModule"]
    Etiquettes -->|imports| Partage
    Notes -->|imports| Etiquettes

    Partage -->|exports| Horloge["HorlogeService"]
    Etiquettes -->|exports| SvcEtiquettes["EtiquettesService"]
```

Two different arrows:

- **importing** a module means wanting to use what it exports;
- **exporting** a provider means allowing it to leave the module.

`NotesModule` imports `PartageModule` and `EtiquettesModule` because its service
injects `HorlogeService` and `EtiquettesService`. `EtiquettesModule` imports
`PartageModule` for the same reason.

## 4. The steps — 1 commit = 1 step

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Start from the final code of chapter A04 | configuration and A04 files | `npm ci` then `npm run start:dev` | `chore(a5): initialize chapter from a4` |
| 2 | Create the shared module and its clock | `partage/*`, `notes.service.ts` | `npm run typecheck` | `feat(a5): add shared clock module` |
| 3 | Add the labels domain | `etiquettes/*`, `app.module.ts` | `curl /etiquettes` answers | `feat(a5): add tags module` |
| 4 | Import and export between modules | `etiquettes.module.ts`, `notes.module.ts` | `npm run start:dev` starts | `refactor(a5): wire module imports and exports` |
| 5 | Verify the labels from the notes | `notes.service.ts`, `notes.dto` | an unknown label returns `404` | `feat(a5): validate note tags across modules` |
| 6 | Test the boundaries in e2e | `test/modules.e2e-spec.ts` | `npm test` | `test(a5): cover module boundaries` |
| 7 | Write the README and this guide | `README.md`, `GUIDE.md` | `npm run lint && npm test && npm run build` | `docs(a5): add chapter guide` |

### Detail of each step

#### Step 1 — Start from the final code of chapter A04

**Goal.** Obtain a project that starts, with the notes CRUD and the repository
injection already in place.

**Command.** From the root of the `level-0/nestjs` folder:

```bash
cp -r A04-services-depot-injection A05-modules-decoupage
```

Then, in the new folder, we adapt the package name:

```json
{
  "name": "a5-modules-decoupage",
  "description": "Chapitre A05 : modules, exports/imports et module partagé"
}
```

**Verification.**

```bash
cd A05-modules-decoupage
npm ci
npm run start:dev
```

```bash
curl -s http://localhost:3000/notes
```

```json
[]
```

**Commit.**

```bash
git add A05-modules-decoupage
git commit -m "chore(a5): initialize chapter from a4"
```

#### Step 2 — Create the shared module and its clock

**Goal.** Move the reading of the time into a common provider, so that the notes
and the labels use the same rule and the tests can replace it with a fixed clock.

**What changes.**

- creation of `src/partage/horloge.service.ts`;
- creation of `src/partage/partage.module.ts` with `exports: [HorlogeService]`;
- `src/notes/notes.service.ts` injects `HorlogeService` instead of calling
  `new Date()` directly.

**Verification.**

```bash
npm run typecheck
```

**Commit.**

```bash
git add A05-modules-decoupage/src/partage \
        A05-modules-decoupage/src/notes/notes.service.ts
git commit -m "feat(a5): add shared clock module"
```

#### Step 3 — Add the labels domain

**Goal.** Create a second complete domain, with its controller, its service, its
repository and its DTOs.

**What changes.**

- creation of the `src/etiquettes/` folder;
- `src/app.module.ts` imports `EtiquettesModule` to expose the routes;
- the global `ValidationPipe` of chapter A03 also applies to the new DTOs.

**Verification.**

```bash
npm run start:dev
```

```bash
curl -s -X POST http://localhost:3000/etiquettes \
  -H "Content-Type: application/json" \
  -d '{"nom":"Travail"}'
```

```json
{"id":1,"nom":"Travail","couleur":"#6b7280","creeLe":"...","modifieLe":"..."}
```

**Commit.**

```bash
git add A05-modules-decoupage/src/etiquettes \
        A05-modules-decoupage/src/app.module.ts
git commit -m "feat(a5): add tags module"
```

#### Step 4 — Import and export between modules

**Goal.** Make `HorlogeService` and `EtiquettesService` visible where they are
needed, without copying them.

**What changes.**

- `EtiquettesModule` imports `PartageModule` and exports `EtiquettesService`;
- `NotesModule` imports `PartageModule` and `EtiquettesModule`.

**Verification.** The application starts without a dependency error:

```bash
npm run start:dev
```

**Commit.**

```bash
git add A05-modules-decoupage/src/etiquettes/etiquettes.module.ts \
        A05-modules-decoupage/src/notes/notes.module.ts
git commit -m "refactor(a5): wire module imports and exports"
```

#### Step 5 — Verify the labels from the notes

**Goal.** Prevent a note from referencing a label that does not exist, without the
notes module reading the labels repository directly.

**What changes.**

- `CreateNoteDto` accepts `etiquetteIds` (optional, array of unique integers);
- `NotesService` calls `EtiquettesService.trouver()` for each identifier;
- `Note` stores `etiquetteIds`.

**Verification.**

```bash
curl -s -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"titre":"Réunion","contenu":"Slides","etiquetteIds":[999]}'
```

```json
{"message":"L'étiquette 999 est introuvable.","error":"Not Found","statusCode":404}
```

**Commit.**

```bash
git add A05-modules-decoupage/src/notes/notes.service.ts \
        A05-modules-decoupage/src/notes/note.interface.ts \
        A05-modules-decoupage/src/notes/dto
git commit -m "feat(a5): validate note tags across modules"
```

#### Step 6 — Test the boundaries in e2e

**Goal.** Prove that the two modules work together, and that the rule "a label
must exist" works on real HTTP routes.

**What changes.**

- `test/etiquettes.e2e-spec.ts`;
- `test/etiquettes-validation.e2e-spec.ts`;
- `test/modules.e2e-spec.ts`;
- update of the existing tests when the note model gains `etiquetteIds`.

**Verification.**

```bash
npm test
```

```text
Test Files  5 passed (5)
     Tests  15 passed (15)    (unit tests)

Test Files  8 passed (8)
     Tests  37 passed (37)    (e2e tests)
```

**Commit.**

```bash
git add A05-modules-decoupage/test
git commit -m "test(a5): cover module boundaries"
```

#### Step 7 — Write the README and this guide

**Goal.** Make the chapter usable by someone who has never split an application
into modules.

**Verification.**

```bash
npm run lint
npm test
npm run build
```

**Commit.**

```bash
git add A05-modules-decoupage/README.md A05-modules-decoupage/GUIDE.md
git commit -m "docs(a5): add chapter guide"
```

## 5. File-by-file explanation

### `src/partage/horloge.service.ts`

**Role.** Provide the current time in ISO 8601 format to all the modules that need
it.

```ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class HorlogeService {
  maintenant(): string {
    return new Date().toISOString();
  }
}
```

**The important lines.**

1. `@Injectable()` lets Nest build and inject this service.
2. `maintenant()` centralizes the reading of time. If one day we want to use a
   time zone or a different time source, we modify only one file.
3. In the tests, we can replace this method with a fixed value: the dates no
   longer depend on the instant the test runs.

**Remember.** A shared provider must not contain a rule specific to one domain.
The clock is a good candidate: it serves the notes and the labels, but knows
neither.

**Trap.** Do not put business logic here. A shared service that is too rich ends
up recreating a catch-all module.

### `src/partage/partage.module.ts`

**Role.** Declare the provider and export it.

```ts
import { Module } from '@nestjs/common';
import { HorlogeService } from './horloge.service.js';

@Module({
  providers: [HorlogeService],
  exports: [HorlogeService],
})
export class PartageModule {}
```

**The important lines.**

1. `providers: [HorlogeService]` creates the instance in this module.
2. `exports: [HorlogeService]` publishes it. Without this line, the modules that
   import `PartageModule` could not inject it.
3. A shared module does not need a controller: it exposes no route, only
   providers.

**Remember.** `providers` = "I build"; `exports` = "I allow others to use it".
Both are necessary to share a service.

**Trap.** Declaring `HorlogeService` both in `PartageModule` and in `NotesModule`
creates **two different instances**. In memory, it may seem to work, but the data
is no longer shared. Declare a shared provider once, in its shared module.

### `src/etiquettes/etiquette.interface.ts`

**Role.** Describe the label and the data accepted on input.

```ts
export interface Etiquette {
  id: number;
  nom: string;
  couleur: string;
  creeLe: string;
  modifieLe: string;
}

export interface DonneesEtiquette {
  nom: string;
  couleur?: string;
}
```

**Remember.** The business model stays simple and independent of NestJS. The
validated DTOs live in the `dto/` folder and are not the stored model.

### `src/etiquettes/dto/create-etiquette.dto.ts`

**Role.** Validate the body of a label creation.

```ts
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class CreateEtiquetteDto {
  @IsString({ message: 'Le nom doit être une chaîne de caractères.' })
  @IsNotEmpty({ message: 'Le nom est obligatoire.' })
  @MaxLength(40, { message: 'Le nom ne doit pas dépasser 40 caractères.' })
  nom: string;

  @IsOptional()
  @IsString({ message: 'La couleur doit être une chaîne de caractères.' })
  @Matches(/^#[0-9a-fA-F]{6}$/, {
    message: 'La couleur doit ressembler à #a1b2c3.',
  })
  couleur?: string;
}
```

**The important lines.**

1. `@IsOptional()` lets you omit `couleur`. If it is present, the following rules
   still apply.
2. `@Matches(...)` imposes a six-digit hexadecimal format. This avoids colors that
   are impossible to display on the client side.
3. The DTO does not choose the default color. It is a business decision, so it
   belongs to the service.

**Remember.** A DTO validates the shape; the service applies the default values
and the business rules.

### `src/etiquettes/etiquettes.service.ts`

**Role.** Carry the labels rules and use the shared provider.

```ts
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { HorlogeService } from '../partage/horloge.service.js';
import { DEPOT_ETIQUETTES } from './depot-etiquettes.js';
import type { DepotEtiquettes } from './depot-etiquettes.js';
import type { DonneesEtiquette, Etiquette } from './etiquette.interface.js';

const COULEUR_PAR_DEFAUT = '#6b7280';

@Injectable()
export class EtiquettesService {
  constructor(
    @Inject(DEPOT_ETIQUETTES)
    private readonly depot: DepotEtiquettes,
    private readonly horloge: HorlogeService,
  ) {}

  creer(donnees: DonneesEtiquette): Etiquette {
    const maintenant = this.horloge.maintenant();

    return this.depot.ajouter({
      id: this.depot.prochainId(),
      nom: donnees.nom.trim(),
      couleur: donnees.couleur ?? COULEUR_PAR_DEFAUT,
      creeLe: maintenant,
      modifieLe: maintenant,
    });
  }
}
```

**The important lines.**

1. `HorlogeService` is a class provider: no need for `@Inject`, the type is enough
   for Nest to find the token.
2. `DEPOT_ETIQUETTES` is an interface: you need the `Symbol` token and `@Inject`.
3. `nom.trim()` cleans the spaces around the name. It is a small business rule, in
   its place in the service.
4. `donnees.couleur ?? COULEUR_PAR_DEFAUT` applies the default value only if the
   color is missing or `null`.

**Remember.** A service can mix local providers (its repository) and imported
providers (the clock). The module must provide both.

**Trap.** If `EtiquettesModule` does not import `PartageModule`, Nest cannot
resolve `HorlogeService`, even if the provider exists elsewhere. Visibility is
local to the module and its imports.

### `src/etiquettes/etiquettes.module.ts`

**Role.** Declare the labels domain, import the shared module and export the
service for the other modules.

```ts
import { Module } from '@nestjs/common';
import { PartageModule } from '../partage/partage.module.js';
import { DEPOT_ETIQUETTES } from './depot-etiquettes.js';
import { DepotEtiquettesMemoire } from './depot-etiquettes.memoire.js';
import { EtiquettesController } from './etiquettes.controller.js';
import { EtiquettesService } from './etiquettes.service.js';

@Module({
  imports: [PartageModule],
  controllers: [EtiquettesController],
  providers: [
    EtiquettesService,
    {
      provide: DEPOT_ETIQUETTES,
      useClass: DepotEtiquettesMemoire,
    },
  ],
  exports: [EtiquettesService],
})
export class EtiquettesModule {}
```

**The important lines.**

1. `imports: [PartageModule]` gives access to `HorlogeService`.
2. `providers` contains the local service and the local repository.
3. `exports: [EtiquettesService]` allows `NotesModule` to inject this service. We
   do not export the repository: it stays an internal detail. This is a good
   boundary: the other modules go through the service, not through the storage.
4. `EtiquettesController` is declared here: its routes are wired when the module
   is imported by `AppModule`.

**Remember.** We export the public service, not the storage implementation. This
lets us change the repository without breaking the other modules.

**Trap.** If you forget `exports: [EtiquettesService]`, `NotesModule` receives an
error such as `Nest can't resolve dependencies of the NotesService (...)` at the
index of the labels service, even if `EtiquettesModule` is properly imported.

### `src/notes/notes.service.ts`

**Role.** Use the imported providers to validate the labels of a note.

```ts
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { EtiquettesService } from '../etiquettes/etiquettes.service.js';
import { HorlogeService } from '../partage/horloge.service.js';
import { DEPOT_NOTES } from './depot-notes.js';
import type { DepotNotes } from './depot-notes.js';
import type { DonneesNote, Note } from './note.interface.js';

@Injectable()
export class NotesService {
  constructor(
    @Inject(DEPOT_NOTES) private readonly depot: DepotNotes,
    private readonly horloge: HorlogeService,
    private readonly etiquettes: EtiquettesService,
  ) {}

  creer(donnees: DonneesNote): Note {
    const maintenant = this.horloge.maintenant();
    const etiquetteIds = this.verifierEtiquettes(donnees.etiquetteIds ?? []);

    return this.depot.ajouter({
      id: this.depot.prochainId(),
      titre: donnees.titre,
      contenu: donnees.contenu,
      etiquetteIds,
      creeLe: maintenant,
      modifieLe: maintenant,
    });
  }

  private verifierEtiquettes(ids: number[]): number[] {
    for (const id of ids) {
      this.etiquettes.trouver(id);
    }

    return [...ids];
  }
}
```

**The important lines.**

1. The notes service does not know the labels repository. It goes through
   `EtiquettesService`, the public service exported by the other module.
2. `this.etiquettes.trouver(id)` throws a `NotFoundException` if the label does
   not exist. The note is then never created.
3. `return [...ids]` returns a copy of the array. The service does not store the
   reference received from the DTO.
4. `donnees.etiquetteIds ?? []` handles the case where the client does not send
   the field. The DTO allows it, the service chooses the default behavior.

**Remember.** A dependency between modules goes through an exported service, not
through direct access to the other module's repository. This is what keeps the
boundaries clean.

**Trap.** If you import `DepotEtiquettes` directly in `NotesService`, you recreate
a coupling to the storage of the other domain. The labels module loses the
freedom to change its implementation.

### `src/notes/notes.module.ts`

**Role.** Explicitly declare the modules the domain needs.

```ts
import { Module } from '@nestjs/common';
import { EtiquettesModule } from '../etiquettes/etiquettes.module.js';
import { PartageModule } from '../partage/partage.module.js';
import { DEPOT_NOTES } from './depot-notes.js';
import { DepotNotesMemoire } from './depot-notes.memoire.js';
import { NotesController } from './notes.controller.js';
import { NotesService } from './notes.service.js';

@Module({
  imports: [PartageModule, EtiquettesModule],
  controllers: [NotesController],
  providers: [
    NotesService,
    {
      provide: DEPOT_NOTES,
      useClass: DepotNotesMemoire,
    },
  ],
})
export class NotesModule {}
```

**The important lines.**

1. `imports: [PartageModule, EtiquettesModule]` matches exactly the two providers
   imported by `NotesService`.
2. We do not put `HorlogeService` or `EtiquettesService` back in `providers`: this
   would create duplicates or resolution errors.
3. `DEPOT_NOTES` stays local: it is not exported, because no other module needs to
   read the notes storage directly.

**Remember.** The `imports` list of a module is the map of its external
dependencies. If it is incomplete, Nest fails at startup, not at the execution of
the route.

**Trap.** Importing a module is not enough if the provider is not exported.
`imports` opens the door; `exports` decides what may pass.

### `src/app.module.ts`

**Role.** Wire the domains of the application.

```ts
import { Module } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { creerValidationPipe } from './common/validation.pipe.js';
import { EtiquettesModule } from './etiquettes/etiquettes.module.js';
import { NotesModule } from './notes/notes.module.js';
import { SanteModule } from './sante/sante.module.js';

@Module({
  imports: [SanteModule, NotesModule, EtiquettesModule],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_PIPE,
      useFactory: creerValidationPipe,
    },
  ],
})
export class AppModule {}
```

**The important lines.**

1. `NotesModule` and `EtiquettesModule` are listed once: their controllers are
   wired and their providers become available in the application.
2. `PartageModule` is not listed in `AppModule`. It is imported by the modules
   that need it. This is deliberate: the dependency stays local and visible where
   it is used.
3. The global `ValidationPipe` is still an `APP_PIPE` provider. It therefore
   applies to the labels DTOs as well as the notes DTOs.

**Remember.** `AppModule` is the root, not a catch-all. It lists the domains; each
domain manages its own dependencies.

**Trap.** Adding `PartageModule` to `AppModule` does not make `HorlogeService`
visible in `NotesModule` for all that. Visibility is decided in the `imports` of
`NotesModule`.

### `test/modules.e2e-spec.ts`

**Role.** Test the boundary between the two modules on real routes.

```ts
it('accepte une note qui référence une étiquette existante', async () => {
  const etiquette = await request(app.getHttpServer())
    .post('/etiquettes')
    .send({ nom: 'Travail' })
    .expect(201);

  const note = await request(app.getHttpServer())
    .post('/notes')
    .send({
      titre: 'Réunion',
      contenu: 'Préparer les slides',
      etiquetteIds: [etiquette.body.id],
    })
    .expect(201);

  expect(note.body.etiquetteIds).toEqual([etiquette.body.id]);
});

it('refuse une note qui référence une étiquette inconnue', async () => {
  const reponse = await request(app.getHttpServer())
    .post('/notes')
    .send({
      titre: 'Réunion',
      contenu: 'Préparer les slides',
      etiquetteIds: [999],
    })
    .expect(404);

  expect(reponse.body.message).toBe("L'étiquette 999 est introuvable.");
});
```

**The important lines.**

1. The test goes through HTTP: it proves the real wiring of the modules, not only
   the injection in an isolated service.
2. The first test creates a label, then uses its identifier in a note. This is
   exactly the scenario of a real client.
3. The second test proves that the error of the labels module correctly crosses
   the notes module.
4. Each test recreates the application: the in-memory repositories start again
   from zero.

**Remember.** A boundary test checks two things: the case where the dependency
exists, and the case where it is missing.

**Trap.** A test that injects the services directly does not prove that the
modules are correctly imported and exported. For that, you must go through
`AppModule`.

## 6. Common errors

| Symptom | Likely cause | Fix |
|---|---|---|
| `Nest can't resolve dependencies of the NotesService (Symbol(DEPOT_NOTES), ?, ?)` | `NotesModule` does not import `PartageModule` or `EtiquettesModule` | add both modules in `imports` |
| `Nest can't resolve dependencies of the EtiquettesService (Symbol(DEPOT_ETIQUETTES), ?)` | `EtiquettesModule` does not import `PartageModule` | add `PartageModule` in `imports` |
| `Nest can't resolve dependencies ... EtiquettesService` | `EtiquettesModule` does not export `EtiquettesService` | add `exports: [EtiquettesService]` |
| The labels are duplicated or lost | `HorlogeService` or a repository is declared in two modules | declare each provider once |
| A note accepts a non-existent label | `NotesService` does not call `EtiquettesService.trouver()` | check `verifierEtiquettes` |
| `Cannot find module '../partage/partage.module'` | import without `.js` extension | write `../partage/partage.module.js` |
| `A circular dependency has been detected` | `NotesModule` imports `EtiquettesModule` and vice versa | review the direction: only one module should depend on the other |
| `GET /etiquettes/abc` returns `500` instead of `400` | `ParseIntPipe` missing | add `@Param('id', ParseIntPipe)` |
| The e2e test does not see a route | the controller's module is not imported by `AppModule` | add the module in `imports` |
| `EADDRINUSE` | another process is listening on port 3000 | `PORT=3001 npm run start:dev` |

### Importing is not enough: you must export

`imports: [EtiquettesModule]` in `NotesModule` means: "I want to use what this
module exports". If `EtiquettesModule` does not contain
`exports: [EtiquettesService]`, the service stays private and Nest cannot inject
it into `NotesService`.

The message looks like:

```text
Nest can't resolve dependencies of the NotesService
(Symbol(DEPOT_NOTES), ?, ?).
Please make sure that the argument EtiquettesService at index [2]
is available in the NotesModule context.
```

Check the export first, then the import.

### Two instances of the same provider

If you write `providers: [HorlogeService]` in `PartageModule` **and** in
`NotesModule`, Nest builds two different objects. On the surface, everything
works: both clocks read the same time. But if the provider keeps a state (a
cache, a counter, a connection), the modules no longer share that state.

Simple rule: a shared provider is declared once, in its shared module, then
exported and imported.

### Circular dependency

A circular dependency happens when two modules import each other:

```ts
// etiquettes.module.ts
imports: [NotesModule] // ❌
// notes.module.ts
imports: [EtiquettesModule]
```

Nest can sometimes tolerate it with `forwardRef`, but it is a bandage. Most often,
the cycle signals that the responsibilities are poorly split. In this chapter, the
direction is clear: the notes depend on the labels, never the reverse. If you
need a notes service in the labels module, ask yourself whether the rule does not
belong to a third module.

### Why the note returns 404 and not 400

The `404` does not come from the body validation: the format of the identifiers is
valid. It comes from the labels service, which does not find the resource. It is a
business error of missing reference, not a syntax error. The client must
understand that it sent an identifier that does not exist.

## 7. Corrected exercise

### Statement

Add a route `GET /notes/:id/etiquettes` that returns the complete labels of a
note:

```json
[
  { "id": 1, "nom": "Travail", "couleur": "#2563eb", "creeLe": "...", "modifieLe": "..." }
]
```

Constraints:

- [ ] the route returns `404` if the note does not exist;
- [ ] it uses `EtiquettesService`, never the labels repository;
- [ ] a note without a label returns an empty array;
- [ ] an e2e test covers the three cases: missing note, note without a label,
      note with a label.

### Hint

The notes module already imports `EtiquettesModule`. Add a method to
`NotesService` that retrieves the note, then turns `note.etiquetteIds` into
objects via `this.etiquettes.trouver(id)`. In the controller, place the route
before `@Get(':id')`? Here, no: `:id/etiquettes` contains two segments, there is
no conflict with `:id`.

### Solution

`src/notes/notes.service.ts`:

```ts
import type { Etiquette } from '../etiquettes/etiquette.interface.js';

// ... in the NotesService class

  // We start from the note to know its identifiers, then we ask
  // each label to the service exported by EtiquettesModule.
  listerEtiquettes(id: number): Etiquette[] {
    const note = this.trouver(id);

    return note.etiquetteIds.map((etiquetteId) =>
      this.etiquettes.trouver(etiquetteId),
    );
  }
```

`src/notes/notes.controller.ts`:

```ts
  // GET /notes/:id/etiquettes: two segments, so no conflict
  // with GET /notes/:id.
  @Get(':id/etiquettes')
  listerEtiquettes(@Param('id', ParseIntPipe) id: number): Etiquette[] {
    return this.notesService.listerEtiquettes(id);
  }
```

Do not forget the type import in the controller:

```ts
import type { Etiquette } from '../etiquettes/etiquette.interface.js';
```

`test/notes-etiquettes.e2e-spec.ts`:

```ts
import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

describe('GET /notes/:id/etiquettes (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('renvoie 404 pour une note absente', async () => {
    await request(app.getHttpServer())
      .get('/notes/999/etiquettes')
      .expect(404);
  });

  it('renvoie un tableau vide pour une note sans étiquette', async () => {
    await request(app.getHttpServer())
      .post('/notes')
      .send({ titre: 'Sans étiquette', contenu: 'Contenu' })
      .expect(201);

    const reponse = await request(app.getHttpServer())
      .get('/notes/1/etiquettes')
      .expect(200);

    expect(reponse.body).toEqual([]);
  });

  it('renvoie les étiquettes complètes de la note', async () => {
    const etiquette = await request(app.getHttpServer())
      .post('/etiquettes')
      .send({ nom: 'Travail', couleur: '#2563eb' })
      .expect(201);

    await request(app.getHttpServer())
      .post('/notes')
      .send({
        titre: 'Réunion',
        contenu: 'Slides',
        etiquetteIds: [etiquette.body.id],
      })
      .expect(201);

    const reponse = await request(app.getHttpServer())
      .get('/notes/1/etiquettes')
      .expect(200);

    expect(reponse.body).toEqual([
      expect.objectContaining({ id: 1, nom: 'Travail' }),
    ]);
  });
});
```

### Verification

```bash
npm test
npm run lint
npm run build
```

Expected result: the 15 existing unit tests and the 37 existing e2e tests still
pass, and the three new tests too.

### What the exercise teaches

A module can expose several use cases from the same exported service. The read
route stays in the notes module, but the data belongs to the labels module. We get
a clean composition: each module stays responsible for its data, and the others go
through its public service.

## 8. Going further

- **NestJS — Modules** — <https://docs.nestjs.com/modules> — the reference on
  `imports`, `exports`, global modules and shared modules.
- **NestJS — Providers** — <https://docs.nestjs.com/providers> — how a provider
  is resolved, and why a module must export it to share it.
- **NestJS — Custom providers** — <https://docs.nestjs.com/fundamentals/custom-providers>
  — `useClass`, `useValue`, `useFactory`, `useExisting` and the tokens.
- **Martin Fowler — Bounded Context** — <https://martinfowler.com/bliki/BoundedContext.html>
  — the notion of a business boundary that inspires the split into modules.

## 9. Exit checklist

- [ ] The folder runs on its own with `npm ci && npm run start:dev`.
- [ ] `npm run lint` passes.
- [ ] `npm test` passes (unit and e2e tests).
- [ ] The e2e tests pass, because the chapter adds routes.
- [ ] `npm run build` passes.
- [ ] `npm run typecheck` passes.
- [ ] Each step has its commit in English.
- [ ] Each important file is explained.
- [ ] The common errors have a symptom, a cause and a fix.
- [ ] The exercise has a statement, a hint, a solution and a verification.
- [ ] The versions are exact and the `package-lock.json` is committed.
- [ ] No secret, no real `.env` file.
- [ ] The sources are cited and free.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [A04 — Services, repository and dependency injection](../A04-services-depot-injection/GUIDE.md) · **Next step:** [Design block guide](../../design/GUIDE.md)
<!-- parcours-nav-footer:end -->
