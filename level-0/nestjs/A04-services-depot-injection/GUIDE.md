# A04 — Services, repository and dependency injection

<!-- parcours-nav:start -->
> **You are here: step 4 of 47 in the path.** Block: Project A « Notebook », chapter A04.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Duration**: 4 h · **Prerequisites**: chapter A03 · **Deliverable**: a notes CRUD
> whose service depends on a repository interface, tested with a fake repository.

## 1. Objective

At the end of this chapter, you know how to:

- [ ] explain what a dependency is and why we do not instantiate it by hand in
      the service;
- [ ] distinguish the role of the controller, the service and the repository;
- [ ] write a repository interface and an in-memory implementation;
- [ ] use a `Symbol` token to inject an interface;
- [ ] register a provider with `provide` and `useClass`;
- [ ] replace this provider with a fake repository in a unit test;
- [ ] replace a provider in an e2e test with `overrideProvider`.

**Why this chapter exists.** In chapter A03, `NotesService` created its own array
and handled both the rules (404, dates, identifiers) and the storage. As long as
everything fits in one file, it stays readable. But the day we want to test the
rules without a database, change the storage or reuse the service elsewhere, this
mixture becomes an obstacle.

We therefore separate two responsibilities:

- the **service** decides **what to do**: create a note with an identifier and
  dates, reject a missing note, etc.;
- the **repository** decides **where and how to store**: an array now, a database
  later.

The service no longer builds its repository. It **receives** it: this is
dependency injection.

**What we do not do yet.** We do not connect PostgreSQL, we do not do
authentication and we do not yet split the application into several business
modules. Chapter A05 handles the split into modules and the sharing of providers.
Here, we stay on a single domain: the notes.

**How to read this chapter.** The `A04-services-depot-injection` folder contains
the final code. You can run it right away, then redo the steps in order. The HTTP
contract does not change: only the internal organization and the tests change.

## 2. File tree

```text
A04-services-depot-injection/
  src/
    main.ts                       creates the application and listens on a port
    app.module.ts                 root module and global ValidationPipe
    app.controller.ts             example route GET /
    app.service.ts                example service
    sante/
      sante.controller.ts         GET /sante route
      sante.module.ts             module of the health route
    common/
      validation.pipe.ts          global ValidationPipe inherited from A03
    notes/
      note.interface.ts           Note and DonneesNote types
      depot-notes.ts              DepotNotes interface + DEPOT_NOTES token
      depot-notes.memoire.ts      in-memory implementation of the repository
      notes.service.ts            rules of the use case
      notes.service.spec.ts       unit tests with a fake repository
      notes.controller.ts         HTTP routes
      notes.module.ts             assembly of the providers
      dto/
        create-note.dto.ts        validation rules of a creation
        update-note.dto.ts        validation rules of a replacement
  test/
    app.e2e-spec.ts               test of the example route
    sante.e2e-spec.ts             test of GET /sante
    notes.e2e-spec.ts             tests of the CRUD
    notes-validation.e2e-spec.ts  tests of the 400 errors
    notes-injection.e2e-spec.ts   test of the repository replacement
    support/
      faux-depot-notes.ts         test double used by the e2e tests
  package.json
  package-lock.json
  GUIDE.md
```

Each important file is explained in section 4.

## 3. The steps — 1 commit = 1 step

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Start from the final code of chapter A03 | configuration and A03 files | `npm ci` then `npm run start:dev` | `chore(a4): initialize chapter from a3` |
| 2 | Describe the repository and implement it in memory | `depot-notes.ts`, `depot-notes.memoire.ts` | `npm run typecheck` | `feat(a4): add notes repository abstraction` |
| 3 | Inject the repository into the service | `notes.service.ts`, `notes.module.ts` | `npm run start:dev` starts | `refactor(a4): inject notes repository into service` |
| 4 | Test the service with a fake repository | `notes.service.spec.ts` | `npm run test:unit` | `test(a4): cover notes service with fake repository` |
| 5 | Replace the provider in an e2e test | `test/support/faux-depot-notes.ts`, `test/notes-injection.e2e-spec.ts` | `npm run test:e2e` | `test(a4): override notes repository in e2e` |
| 6 | Write the README and this guide | `README.md`, `GUIDE.md` | `npm run lint && npm test && npm run build` | `docs(a4): add chapter guide` |

### Detail of each step

#### Step 1 — Start from the final code of chapter A03

**Goal.** Obtain a project that starts, with the validated CRUD of chapter A03 and
pinned versions.

**Command.** From the root of the `level-0/nestjs` folder:

```bash
cp -r A03-validation-dto-pipes A04-services-depot-injection
```

Then, in the new folder, we adapt the package name:

```json
{
  "name": "a4-services-depot-injection",
  "description": "Chapitre A04 : services, dépôt et injection de dépendances"
}
```

**What changes.** The folder contains all of chapter A03. We check that the project
starts before moving code.

**Verification.**

```bash
cd A04-services-depot-injection
npm ci
npm run start:dev
```

In a second terminal:

```bash
curl -s http://localhost:3000/notes
```

```json
[]
```

**Commit.**

```bash
git add A04-services-depot-injection
git commit -m "chore(a4): initialize chapter from a3"
```

#### Step 2 — Describe the repository and implement it in memory

**Goal.** Separate the storage from the rules of the service.

**What changes.**

- creation of `src/notes/depot-notes.ts`: the interface and the `DEPOT_NOTES`
  token;
- creation of `src/notes/depot-notes.memoire.ts`: an implementation that keeps
  the notes in an array;
- `src/notes/note.interface.ts` does not change in shape, only the comments are
  adapted.

At this step, the service still uses its old array: nothing changes yet for the
user.

**Verification.**

```bash
npm run typecheck
```

**Commit.**

```bash
git add A04-services-depot-injection/src/notes/depot-notes.ts \
        A04-services-depot-injection/src/notes/depot-notes.memoire.ts \
        A04-services-depot-injection/src/notes/note.interface.ts
git commit -m "feat(a4): add notes repository abstraction"
```

#### Step 3 — Inject the repository into the service

**Goal.** Make the service say "I need a repository" instead of creating its
storage itself, then wire the provider in the module.

**What changes.**

- `src/notes/notes.service.ts` receives `DepotNotes` in its constructor;
- `src/notes/notes.module.ts` registers `NotesService` and the `DEPOT_NOTES`
  provider with `useClass`.

**Verification.** The server starts and the CRUD works:

```bash
npm run start:dev
```

```bash
curl -s -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"titre":"Après injection","contenu":"Toujours en mémoire"}'
```

```json
{"id":1,"titre":"Après injection","contenu":"Toujours en mémoire","creeLe":"...","modifieLe":"..."}
```

**Commit.**

```bash
git add A04-services-depot-injection/src/notes/notes.service.ts \
        A04-services-depot-injection/src/notes/notes.module.ts
git commit -m "refactor(a4): inject notes repository into service"
```

#### Step 4 — Test the service with a fake repository

**Goal.** Prove the rules of the service without starting Nest and without
depending on the in-memory implementation.

**What changes.** `src/notes/notes.service.spec.ts` builds a local
`FauxDepotNotes` that respects the interface, then passes this fake to the
service:

```ts
const depot = new FauxDepotNotes();
const service = new NotesService(depot);
```

**Verification.**

```bash
npm run test:unit
```

```text
Test Files  3 passed (3)
     Tests  8 passed (8)
```

**Commit.**

```bash
git add A04-services-depot-injection/src/notes/notes.service.spec.ts
git commit -m "test(a4): cover notes service with fake repository"
```

#### Step 5 — Replace the provider in an e2e test

**Goal.** Prove that Nest really uses the provider we give it, and that the whole
application works with another repository.

**What changes.**

- `test/support/faux-depot-notes.ts`: the fake repository shared by the e2e
  tests;
- `test/notes-injection.e2e-spec.ts`: a test that imports `AppModule`, then
  replaces only `DEPOT_NOTES`.

```ts
const moduleFixture = await Test.createTestingModule({
  imports: [AppModule],
})
  .overrideProvider(DEPOT_NOTES)
  .useValue(fauxDepot)
  .compile();
```

**Verification.**

```bash
npm run test:e2e
```

```text
Test Files  5 passed (5)
     Tests  20 passed (20)
```

**Commit.**

```bash
git add A04-services-depot-injection/test/support/faux-depot-notes.ts \
        A04-services-depot-injection/test/notes-injection.e2e-spec.ts
git commit -m "test(a4): override notes repository in e2e"
```

#### Step 6 — Write the README and this guide

**Goal.** Make the chapter usable by someone who has never written a NestJS
provider: start, explanations, common errors and exercise.

**Verification.** The three exit commands must pass:

```bash
npm run lint
npm test
npm run build
```

**Commit.**

```bash
git add A04-services-depot-injection/README.md A04-services-depot-injection/GUIDE.md
git commit -m "docs(a4): add chapter guide"
```

## 4. File-by-file explanation

### The path of a request in this chapter

```mermaid
flowchart LR
    C["HTTP client"] --> Ctl["NotesController"]
    Ctl --> Svc["NotesService"]
    Svc --> Int["DepotNotes<br/>(interface)"]
    Int --> Mem["DepotNotesMemoire"]
    Svc --> Err["NotFoundException<br/>404"]
```

The controller knows neither the array nor the future database. The service knows
the interface. Only the module knows which implementation is wired.

### `src/notes/depot-notes.ts`

**Role.** Describe what the service expects from the storage, and provide the
injection token.

```ts
import type { Note } from './note.interface.js';

// An injection token is a unique value that serves as the name of the provider.
export const DEPOT_NOTES = Symbol('DEPOT_NOTES');

// The service depends on this interface, never on the concrete class.
export interface DepotNotes {
  lister(): Note[];
  trouver(id: number): Note | undefined;
  prochainId(): number;
  ajouter(note: Note): Note;
  enregistrer(note: Note): Note;
  supprimer(id: number): boolean;
}
```

**The important lines.**

1. `Symbol('DEPOT_NOTES')` creates a unique value. Two different Symbols are never
   equal, even if they have the same text. This prevents another provider named
   `'DEPOT_NOTES'` from taking our place by mistake.
2. `interface DepotNotes` describes the necessary methods. An interface does not
   exist at runtime: it only serves TypeScript.
3. `trouver` returns `Note | undefined`: the repository honestly says it may find
   nothing. It is the service that will turn this into a `404`.
4. `prochainId()` is a small leak of the storage into the service. It is accepted
   for this chapter: it lets the service create a complete note before sending it
   to the repository. A more advanced model would entrust the identifier to the
   database (see "Going further").

**Remember.** An interface describes a contract. The service depends on the
contract, not on the implementation.

**Trap.** If you forget to export `DEPOT_NOTES`, the module cannot use it as a
provider key. The error is a missing import, not an injection error.

### `src/notes/depot-notes.memoire.ts`

**Role.** Implement the contract with an in-memory array.

```ts
import { Injectable } from '@nestjs/common';
import type { DepotNotes } from './depot-notes.js';
import type { Note } from './note.interface.js';

@Injectable()
export class DepotNotesMemoire implements DepotNotes {
  private readonly notes: Note[] = [];
  private prochain = 1;

  lister(): Note[] {
    return [...this.notes];
  }

  trouver(id: number): Note | undefined {
    return this.notes.find((note) => note.id === id);
  }

  prochainId(): number {
    return this.prochain;
  }

  ajouter(note: Note): Note {
    this.notes.push(note);
    this.prochain += 1;
    return note;
  }

  enregistrer(note: Note): Note {
    return note;
  }

  supprimer(id: number): boolean {
    const index = this.notes.findIndex((note) => note.id === id);

    if (index === -1) {
      return false;
    }

    this.notes.splice(index, 1);
    return true;
  }
}
```

**The important lines.**

1. `implements DepotNotes` forces TypeScript to check that all the methods of the
   contract are present with the right type. If you forget one, the build fails.
2. `@Injectable()` tells Nest that this class can be built by the container. Nest
   can also instantiate a class without this decorator in some cases, but the
   decorator makes the intention explicit.
3. `lister()` returns a copy (`[...this.notes]`) so that the caller does not
   modify the internal array.
4. `enregistrer()` does nothing special in memory, because the object is already
   in the array. A SQL implementation would do an `UPDATE`.
5. `supprimer()` returns `false` when the identifier is missing. The service turns
   this `false` into a `NotFoundException`.

**Remember.** The implementation can change without touching the service, as long
as the contract is respected.

**Trap.** Never return `this.notes` directly: a caller could do
`service.lister().push(...)` and modify the storage without going through the
repository.

### `src/notes/notes.service.ts`

**Role.** Carry the rules of the use case and orchestrate the repository.

```ts
import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DEPOT_NOTES } from './depot-notes.js';
import type { DepotNotes } from './depot-notes.js';
import type { DonneesNote, Note } from './note.interface.js';

@Injectable()
export class NotesService {
  constructor(
    @Inject(DEPOT_NOTES) private readonly depot: DepotNotes,
  ) {}

  lister(): Note[] {
    return this.depot.lister();
  }

  trouver(id: number): Note {
    const note = this.depot.trouver(id);

    if (!note) {
      throw new NotFoundException(`La note ${id} est introuvable.`);
    }

    return note;
  }

  creer(donnees: DonneesNote): Note {
    const maintenant = new Date().toISOString();

    return this.depot.ajouter({
      id: this.depot.prochainId(),
      titre: donnees.titre,
      contenu: donnees.contenu,
      creeLe: maintenant,
      modifieLe: maintenant,
    });
  }

  remplacer(id: number, donnees: DonneesNote): Note {
    const note = this.trouver(id);

    note.titre = donnees.titre;
    note.contenu = donnees.contenu;
    note.modifieLe = new Date().toISOString();

    return this.depot.enregistrer(note);
  }

  supprimer(id: number): void {
    const supprimee = this.depot.supprimer(id);

    if (!supprimee) {
      throw new NotFoundException(`La note ${id} est introuvable.`);
    }
  }
}
```

**The important lines.**

1. `@Inject(DEPOT_NOTES)` is essential. `DepotNotes` is an interface: it
   disappears at compile time, so Nest cannot use it as a key. The token, on the
   other hand, exists at runtime.
2. `private readonly depot` is a property of the service. `readonly` prevents
   replacing the repository after construction.
3. `trouver()` contains the business rule "a missing note is a 404". The
   repository does not know HTTP and does not throw this exception.
4. `creer()` builds the complete object (identifier, dates) then hands it to the
   repository. The service decides, the repository stores.
5. `remplacer()` reuses `trouver()`, which avoids duplicating the 404 rule.
6. `supprimer()` tests the boolean returned by the repository.

**Remember.** A service can depend on other providers. It declares them in its
constructor; Nest provides them at creation.

**Trap.** If you write `private readonly depot: DepotNotes` without `@Inject`,
Nest tries to build a class named `DepotNotes`. Since it is an interface, it fails
with a message such as
`Nest can't resolve dependencies of the NotesService (?, ...)`.

### `src/notes/notes.module.ts`

**Role.** Assemble the providers and say which implementation corresponds to the
token.

```ts
import { Module } from '@nestjs/common';
import { DEPOT_NOTES } from './depot-notes.js';
import { DepotNotesMemoire } from './depot-notes.memoire.js';
import { NotesController } from './notes.controller.js';
import { NotesService } from './notes.service.js';

@Module({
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

1. `providers: [NotesService]` is the short form. Nest creates an instance and
   uses it when a constructor asks for `NotesService`.
2. `provide: DEPOT_NOTES` chooses the key requested by the service.
3. `useClass: DepotNotesMemoire` tells Nest: "for this key, build a
   `DepotNotesMemoire`".
4. The module is the only place that knows the concrete implementation. This is
   exactly what we want: we can replace it here, without touching the service or
   the controller.

**Remember.** A custom provider associates a key (`provide`) with a way to build
the value (`useClass`, `useValue`, `useFactory` or `useExisting`).

**Trap.** If the provider is not in `providers`, Nest cannot resolve
`DEPOT_NOTES`. The message looks like:

```text
Nest can't resolve dependencies of the NotesService (Symbol(DEPOT_NOTES), ?).
Please make sure that the argument DEPOT_NOTES at index [0] is available in the NotesModule context.
```

### `src/notes/notes.controller.ts`

**Role.** Translate HTTP into service calls. It does not change compared to
chapter A03.

```ts
@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Get()
  lister(): Note[] {
    return this.notesService.lister();
  }

  @Post()
  creer(@Body() donnees: CreateNoteDto): Note {
    return this.notesService.creer(donnees);
  }
}
```

**Remember.** The controller does not know that the service uses a repository. It
calls a method, that is all.

### `src/notes/notes.service.spec.ts`

**Role.** Test the rules of the service with a test double.

```ts
class FauxDepotNotes implements DepotNotes {
  readonly notes: Note[] = [];
  readonly idsDemandes: number[] = [];
  readonly notesEnregistrees: Note[] = [];
  prochainIdentifiant = 1;

  lister(): Note[] {
    return [...this.notes];
  }

  trouver(id: number): Note | undefined {
    this.idsDemandes.push(id);
    return this.notes.find((note) => note.id === id);
  }

  prochainId(): number {
    return this.prochainIdentifiant;
  }

  ajouter(note: Note): Note {
    this.notes.push(note);
    this.prochainIdentifiant += 1;
    return note;
  }

  enregistrer(note: Note): Note {
    this.notesEnregistrees.push(note);
    return note;
  }

  supprimer(id: number): boolean {
    const index = this.notes.findIndex((note) => note.id === id);

    if (index === -1) {
      return false;
    }

    this.notes.splice(index, 1);
    return true;
  }
}

describe('NotesService avec un faux dépôt', () => {
  let depot: FauxDepotNotes;
  let service: NotesService;

  beforeEach(() => {
    depot = new FauxDepotNotes();
    service = new NotesService(depot);
  });

  it('lève une NotFoundException quand le dépôt ne trouve rien', () => {
    expect(() => service.trouver(7)).toThrow(NotFoundException);
    expect(depot.idsDemandes).toContain(7);
  });
});
```

**The important lines.**

1. The fake repository respects the same interface as the real one. It can
   therefore be passed to the constructor without a type error.
2. `idsDemandes` and `notesEnregistrees` record the calls. This way we can check
   not only the result, but also that the service really asked for the right
   thing.
3. The unit test does not start Nest and does not open a port. It is fast and
   precise.
4. `new NotesService(depot)` works because the constructor is public and expects
   an interface. This is the advantage of separating the contract from the
   storage.

**Remember.** A fake repository is not a magic mock: it is a small class that
respects the contract and lets us observe the interactions. We prefer a readable
fake to a complete simulation.

**Trap.** If you add a method to `DepotNotes` and forget to implement it in the
fake, TypeScript reports it with
`Class 'FauxDepotNotes' incorrectly implements interface 'DepotNotes'`.

### `test/notes-injection.e2e-spec.ts`

**Role.** Prove that the provider can be replaced in the complete application.

```ts
const moduleFixture: TestingModule = await Test.createTestingModule({
  imports: [AppModule],
})
  .overrideProvider(DEPOT_NOTES)
  .useValue(fauxDepot)
  .compile();

app = moduleFixture.createNestApplication();
await app.init();
```

**The important lines.**

1. We import the real `AppModule`: controller, service, validation and routes are
   those of the application.
2. `overrideProvider(DEPOT_NOTES)` targets only this provider.
3. `useValue(fauxDepot)` provides an already built instance.
4. The order matters: `overrideProvider` must be called **before** `.compile()`.
5. The test can then check that `fauxDepot.notes` received the note created over
   HTTP.

**Remember.** `overrideProvider` is the official Nest tool to replace a dependency
in an integration or e2e test.

**Trap.** If you forget `.compile()`, the next method does not exist. If you call
`overrideProvider` after `compile()`, the replacement is ignored.

## 5. Common errors

| Symptom | Likely cause | Fix |
|---|---|---|
| `Nest can't resolve dependencies of the NotesService (?, ...)` | `@Inject(DEPOT_NOTES)` missing or provider not registered | add the import and the provider in the module |
| `Nest can't resolve dependencies ... Symbol(DEPOT_NOTES)` | the provider is not in `providers` | add `{ provide: DEPOT_NOTES, useClass: DepotNotesMemoire }` |
| `Cannot find module './depot-notes'` | relative import without `.js` extension | write `./depot-notes.js` |
| `Class 'FauxDepotNotes' incorrectly implements interface 'DepotNotes'` | a method of the contract is missing | add the method or fix its signature |
| The unit test does not compile | the constructor of the service changed | pass the fake repository in `new NotesService(depot)` |
| `overrideProvider` seems to have no effect | call after `compile()` | call `overrideProvider` before `.compile()` |
| A missing note returns `500` | the repository throws an unexpected error or the service does not test `undefined` | keep `if (!note) throw new NotFoundException(...)` |
| `Cannot find name 'DEPOT_NOTES'` | missing import | `import { DEPOT_NOTES } from './depot-notes.js';` |
| The server does not start, port busy | another process is listening on 3000 | run `PORT=3001 npm run start:dev` |

### `Nest can't resolve dependencies of the NotesService`

The full message looks like:

```text
Nest can't resolve dependencies of the NotesService (?, Symbol(DEPOT_NOTES)).
Please make sure that the argument DEPOT_NOTES at index [0] is available in the NotesModule context.
```

Three possible causes:

1. the `DEPOT_NOTES` provider is not declared in `NotesModule`;
2. the service does not have `@Inject(DEPOT_NOTES)`;
3. the module is not imported by `AppModule`.

Check the three, in this order. Then restart:

```bash
npm run start:dev
```

### `Cannot find module './depot-notes'`

The project is in ES modules (`"type": "module"`). Relative imports must carry the
`.js` extension, even if the source file is a `.ts`:

```ts
import { DEPOT_NOTES } from './depot-notes.js';
```

It is TypeScript that turns `.js` into `.ts` at compile time, then Node finds the
generated `.js`.

### The fake repository does not compile

TypeScript compares the class with the contract:

```text
Class 'FauxDepotNotes' incorrectly implements interface 'DepotNotes'.
Property 'enregistrer' is missing in type 'FauxDepotNotes'.
```

Add the missing method. Do not put `as any`: the whole point of the contract is
precisely to force you to implement what the service uses.

### An e2e test ignores the fake repository

Check the order:

```ts
const moduleFixture = await Test.createTestingModule({
  imports: [AppModule],
})
  .overrideProvider(DEPOT_NOTES)
  .useValue(fauxDepot)
  .compile();
```

`overrideProvider` must come before `compile()`. If the test passes but the fake
repository stays empty, it is often because the test still uses another instance,
or because the application was created without going through `moduleFixture`.

## 6. Corrected exercise

### Statement

Add a route `GET /notes/statistiques` that returns the number of notes:

```json
{ "total": 0 }
```

Constraints:

- [ ] the computation lives in the service, not in the controller;
- [ ] the repository exposes a `compter(): number` method;
- [ ] the test fake repository implements it too;
- [ ] the route is declared before `GET /notes/:id`, otherwise `statistiques` is
      interpreted as an identifier;
- [ ] an e2e test covers the empty case and the case with two notes.

### Hint

Add the method to the `DepotNotes` contract, then implement it in both
repositories. In the controller, the order of the `@Get` decorators matters: Nest
chooses the first matching route.

### Solution

`src/notes/depot-notes.ts`:

```ts
export interface DepotNotes {
  lister(): Note[];
  trouver(id: number): Note | undefined;
  prochainId(): number;
  ajouter(note: Note): Note;
  enregistrer(note: Note): Note;
  supprimer(id: number): boolean;
  // New read rule: the repository knows how to count its rows.
  compter(): number;
}
```

`src/notes/depot-notes.memoire.ts`:

```ts
  compter(): number {
    return this.notes.length;
  }
```

`src/notes/notes.service.ts`:

```ts
  // The service exposes the use case; it does not decide how to count.
  compter(): number {
    return this.depot.compter();
  }
```

`src/notes/notes.controller.ts`:

```ts
  // This route must be declared BEFORE @Get(':id').
  // Otherwise Nest reads "statistiques" as an identifier and ParseIntPipe
  // answers 400.
  @Get('statistiques')
  statistiques(): { total: number } {
    return { total: this.notesService.compter() };
  }
```

In both test fake repositories, add:

```ts
  compter(): number {
    return this.notes.length;
  }
```

`test/notes-statistiques.e2e-spec.ts`:

```ts
import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

describe('GET /notes/statistiques (e2e)', () => {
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

  it('renvoie zéro quand le carnet est vide', async () => {
    const reponse = await request(app.getHttpServer())
      .get('/notes/statistiques')
      .expect(200);

    expect(reponse.body).toEqual({ total: 0 });
  });

  it('compte les notes créées', async () => {
    await request(app.getHttpServer())
      .post('/notes')
      .send({ titre: 'Une', contenu: 'Première' })
      .expect(201);
    await request(app.getHttpServer())
      .post('/notes')
      .send({ titre: 'Deux', contenu: 'Seconde' })
      .expect(201);

    const reponse = await request(app.getHttpServer())
      .get('/notes/statistiques')
      .expect(200);

    expect(reponse.body).toEqual({ total: 2 });
  });
});
```

### Verification

```bash
npm test
npm run lint
npm run build
```

Expected result: the existing tests still pass, and the two new tests too.

### What the exercise teaches

A new read capability is added to the repository contract, then propagates to the
service, the controller and the test doubles. The order of the routes is a NestJS
rule independent of injection: a fixed route must be declared before a
parameterized route with the same prefix.

## 7. Going further

- **NestJS — Providers** — <https://docs.nestjs.com/providers> — the basis of
  dependency injection: `@Injectable`, constructor, scope and registration.
- **NestJS — Custom providers** — <https://docs.nestjs.com/fundamentals/custom-providers>
  — `useClass`, `useValue`, `useFactory`, `useExisting` and the injection tokens.
  Read it before writing a provider that depends on configuration.
- **NestJS — Testing** — <https://docs.nestjs.com/fundamentals/testing> —
  `Test.createTestingModule`, `overrideProvider`, `overrideGuard` and the official
  test strategies.
- **Martin Fowler — Repository** — <https://martinfowler.com/eaaCatalog/repository.html>
  — the origin of the "repository" pattern: a facade that behaves like an
  in-memory collection.

## 8. Exit checklist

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

**Previous step:** [A03 — Validation with DTOs and pipes](../A03-validation-dto-pipes/GUIDE.md) · **Next step:** [A05 — Modules: splitting notes and labels](../A05-modules-decoupage/GUIDE.md)
<!-- parcours-nav-footer:end -->
