# A02 — Routes, parameters and request body

<!-- parcours-nav:start -->
> **You are here: step 2 of 47 in the path.** Block: Project A « Notebook », chapter A02.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Duration**: 3 h · **Prerequisites**: chapter A01 · **Deliverable**: a notes CRUD
> in memory, with unit and e2e tests.

## 1. Objective

At the end of this chapter, you know how to:

- [ ] explain the difference between a route, a path parameter and a request
      body;
- [ ] choose the HTTP method and the status code suited to each operation;
- [ ] write a controller that receives `@Param()` and `@Body()`;
- [ ] move the storage into an injected service;
- [ ] return `404` when a note does not exist;
- [ ] cover each route with an e2e test.

**Why this chapter exists.** In chapter A01, the API could only say "I am fine". A
real API must read resources, create them, modify them and delete them. This
chapter shows the basic HTTP vocabulary: a route, an identifier in the URL, a
JSON body and the right response code. We keep the notes in memory to stay
focused on HTTP; the database will arrive in project B.

**What we do not do yet.** We do not validate the request body yet: if a client
forgets `titre`, NestJS still accepts the note. This is deliberate, and it is the
subject of chapter A03. We do not connect a database, we do not handle
authentication and we do not yet split the modules into deep layers.

**How to read this chapter.** The `A02-routes-parametres-corps` folder already
contains the final code. You can run it right away, then redo the steps in order
to understand how we get there. The code of chapter A01 is kept: `GET /` and
`GET /sante` still work.

## 2. File tree

### 2.1 What chapter A01 provides

```text
src/
  main.ts                     entry point
  app.module.ts               root module
  app.controller.ts           GET /
  app.service.ts              example service
  sante/                      GET /sante
test/
  app.e2e-spec.ts             e2e test of GET /
  sante.e2e-spec.ts           e2e test of GET /sante
```

These files do not change, except `app.module.ts`, which must now import the
notes module.

### 2.2 What this chapter adds

```text
src/
  notes/
    note.interface.ts         Note and DonneesNote types
    notes.module.ts           module of the "notes" domain
    notes.controller.ts       HTTP routes of the CRUD
    notes.service.ts          in-memory storage and simple rules
    notes.service.spec.ts     unit tests of the service
test/
  notes.e2e-spec.ts           e2e tests of the CRUD
```

Each file is explained in section 4. If a file is not explained here, it has no
place in this chapter.

## 3. The steps — 1 commit = 1 step

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Start from the final code of chapter A01 | configuration and A01 files | `npm ci` then `npm run start:dev` | `chore(a2): initialize chapter from a1` |
| 2 | Add the model and the service | `note.interface.ts`, `notes.service.ts` | `npm run test:unit` after step 4 | `feat(a2): add in-memory notes service` |
| 3 | Expose the routes and wire the module | `notes.controller.ts`, `notes.module.ts`, `app.module.ts` | `curl http://localhost:3000/notes` | `feat(a2): expose notes crud routes` |
| 4 | Unit test the service | `notes.service.spec.ts` | `npm run test:unit` | `test(a2): cover notes service` |
| 5 | E2e test the routes | `test/notes.e2e-spec.ts` | `npm test` | `test(a2): cover notes routes` |
| 6 | Write the README and this guide | `README.md`, `GUIDE.md` | `npm run lint && npm test && npm run build` | `docs(a2): add chapter guide` |

### Detail of each step

#### Step 1 — Start from the final code of chapter A01

**Goal.** Obtain a project that starts, with the code of the previous chapter and
pinned versions.

**Command.** From the root of the `level-0/nestjs` folder:

```bash
cp -r A01-premier-controleur A02-routes-parametres-corps
```

Then, in the new folder, we adapt the package name in `package.json`:

```json
{
  "name": "a2-routes-parametres-corps",
  "description": "Chapitre A02 : routes, paramètres et corps de requête avec un CRUD de notes en mémoire"
}
```

**What changes.** The folder contains all of chapter A01. We check that the project
starts before adding code.

**Verification.**

```bash
cd A02-routes-parametres-corps
npm ci
npm run start:dev
```

In a second terminal:

```bash
curl -s http://localhost:3000/sante
```

```json
{"statut":"ok"}
```

**Commit.**

```bash
git add A02-routes-parametres-corps
git commit -m "chore(a2): initialize chapter from a1"
```

#### Step 2 — Add the model and the service

**Goal.** Describe a note and create a service that stores it in memory.

**What changes.** Creation of `src/notes/note.interface.ts` and
`src/notes/notes.service.ts`. The service is not wired yet: no route uses it.

**Verification.** The server still starts. At this step, the service is not yet
visible over HTTP. We will test it in step 4.

**Commit.**

```bash
git add A02-routes-parametres-corps/src/notes/note.interface.ts A02-routes-parametres-corps/src/notes/notes.service.ts
git commit -m "feat(a2): add in-memory notes service"
```

#### Step 3 — Expose the routes and wire the module

**Goal.** Translate each operation of the service into an HTTP route, then make
the module visible in the application.

**What changes.** Creation of `src/notes/notes.controller.ts` and
`src/notes/notes.module.ts`. Modification of `src/app.module.ts` to add
`NotesModule` in `imports`.

**Verification.**

```bash
curl -s http://localhost:3000/notes
```

```json
[]
```

Then we create a note:

```bash
curl -s -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"titre":"Courses","contenu":"Acheter du pain"}'
```

```json
{"id":1,"titre":"Courses","contenu":"Acheter du pain","creeLe":"...","modifieLe":"..."}
```

**Commit.**

```bash
git add A02-routes-parametres-corps/src/notes/notes.controller.ts A02-routes-parametres-corps/src/notes/notes.module.ts A02-routes-parametres-corps/src/app.module.ts
git commit -m "feat(a2): expose notes crud routes"
```

#### Step 4 — Unit test the service

**Goal.** Prove the storage rules without starting HTTP: creation, reading,
replacement, deletion and missing note.

**What changes.** Creation of `src/notes/notes.service.spec.ts`.

**Verification.**

```bash
npm run test:unit
```

```text
Test Files  3 passed (3)
     Tests  9 passed (9)
```

Three files: the two tests inherited from A01 and the new service test.

**Commit.**

```bash
git add A02-routes-parametres-corps/src/notes/notes.service.spec.ts
git commit -m "test(a2): cover notes service"
```

#### Step 5 — E2e test the routes

**Goal.** Prove that each route exists, returns the right code and the right body.

**What changes.** Creation of `test/notes.e2e-spec.ts`. Each test recreates the
application to start again from empty storage.

**Verification.**

```bash
npm test
```

```text
Test Files  3 passed (3)
     Tests  9 passed (9)      (unit tests)

Test Files  3 passed (3)
     Tests  10 passed (10)    (e2e tests)
```

**Commit.**

```bash
git add A02-routes-parametres-corps/test/notes.e2e-spec.ts
git commit -m "test(a2): cover notes routes"
```

#### Step 6 — Write the README and this guide

**Goal.** Make the chapter usable by someone who has never seen NestJS: start in
two commands, explain the files, common errors and exercise.

**What changes.** Creation of `README.md` and `GUIDE.md`.

**Verification.** The three exit commands must pass:

```bash
npm run lint
npm test
npm run build
```

**Commit.**

```bash
git add A02-routes-parametres-corps/README.md A02-routes-parametres-corps/GUIDE.md
git commit -m "docs(a2): add chapter guide"
```

## 4. File-by-file explanation

### 4.1 The HTTP vocabulary of the chapter

An HTTP request reads like a sentence:

```text
POST /notes/1?lang=fr
^    ^      ^     ^
|    |      |     |
|    |      |     query parameter (query)
|    |      path parameter (path)
|    route
HTTP method
```

- **The method** says what we want to do: `GET` reads, `POST` creates, `PUT`
  replaces, `DELETE` deletes.
- **The route** says which resource we act on. Here, the resource is plural:
  `/notes`.
- **The path parameter** designates a precise note: `/notes/1`.
- **The body** carries the data sent by the client, in JSON for a REST API.
- **The status code** says what happened: `200` OK, `201` created, `204` deleted
  without content, `400` invalid request, `404` missing resource.

In this API, `GET` and `DELETE` do not use a body: the useful data is in the URL.
This is why the routes table shows "—" in the "Body" column for these two
methods.

### `src/notes/note.interface.ts`

**Role.** Describe the shape of a note and the shape of the data accepted on
input.

```ts
// The business model of this chapter: a notebook note.
// The business names stay in French, like in the rest of the course.
export interface Note {
  id: number;
  titre: string;
  contenu: string;
  creeLe: string;
  modifieLe: string;
}

// The data a client is allowed to send to create or replace a note.
// In chapter A03, this shape will be replaced by DTOs validated at runtime.
export interface DonneesNote {
  titre: string;
  contenu: string;
}
```

**The important lines.**

1. `id`, `creeLe` and `modifieLe` are computed by the server: the client does
   not send them. This is why they are not in `DonneesNote`.
2. The dates are ISO 8601 strings (`2026-12-04T07:16:15.982Z`), easy to transport
   in JSON.
3. A TypeScript interface disappears at compile time: it only helps to write
   correct code. It checks nothing at runtime. Chapter A03 will add this check
   with DTOs and `class-validator`.

**Remember.** We separate what the server returns (`Note`) from what the client
is allowed to send (`DonneesNote`).

**Trap.** If you put `id` in `DonneesNote`, a client could propose an identifier
and conflict with the server counter.

### `src/notes/notes.service.ts`

**Role.** Store the notes and apply the simple rules of the CRUD.

```ts
import { Injectable, NotFoundException } from '@nestjs/common';
import type { DonneesNote, Note } from './note.interface.js';

@Injectable()
export class NotesService {
  private readonly notes: Note[] = [];
  private prochainId = 1;

  lister(): Note[] {
    return [...this.notes];
  }

  trouver(id: number): Note {
    const note = this.notes.find((candidate) => candidate.id === id);

    if (!note) {
      throw new NotFoundException(`La note ${id} est introuvable.`);
    }

    return note;
  }

  creer(donnees: DonneesNote): Note {
    const maintenant = new Date().toISOString();

    const note: Note = {
      id: this.prochainId,
      titre: donnees.titre,
      contenu: donnees.contenu,
      creeLe: maintenant,
      modifieLe: maintenant,
    };

    this.prochainId += 1;
    this.notes.push(note);

    return note;
  }

  remplacer(id: number, donnees: DonneesNote): Note {
    const note = this.trouver(id);

    note.titre = donnees.titre;
    note.contenu = donnees.contenu;
    note.modifieLe = new Date().toISOString();

    return note;
  }

  supprimer(id: number): void {
    const index = this.notes.findIndex((candidate) => candidate.id === id);

    if (index === -1) {
      throw new NotFoundException(`La note ${id} est introuvable.`);
    }

    this.notes.splice(index, 1);
  }
}
```

**The important lines.**

1. `@Injectable()` indicates that Nest can create and provide this class. The
   controller will receive it through its constructor.
2. `private readonly notes: Note[] = []` is the storage. It lives as long as the
   application runs. A restart empties the array.
3. `lister()` returns `[...this.notes]`, a copy. Without the brackets, a caller
   could modify the internal array of the service.
4. `trouver()` throws `NotFoundException`. NestJS turns this exception into a
   `404` response with a JSON message.
5. `creer()` increments `prochainId` after building the note. The identifier is
   therefore unique as long as the server runs.
6. `remplacer()` reuses `trouver()`: the rule "the note must exist" is written
   once.
7. `supprimer()` uses `findIndex` then `splice`. If the index is `-1`, the note
   does not exist and we answer `404`.

**Remember.** A service contains the reusable logic. The controller must not know
how the notes are stored.

**Trap.** `lister()` returns a copy of the array, but the `Note` objects inside
are the same. For this chapter, it is enough. Real persistence will solve this
problem differently.

### `src/notes/notes.controller.ts`

**Role.** Declare the HTTP routes and delegate to the service.

```ts
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
} from '@nestjs/common';
import type { DonneesNote, Note } from './note.interface.js';
import { NotesService } from './notes.service.js';

@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Get()
  lister(): Note[] {
    return this.notesService.lister();
  }

  @Get(':id')
  trouver(@Param('id', ParseIntPipe) id: number): Note {
    return this.notesService.trouver(id);
  }

  @Post()
  creer(@Body() donnees: DonneesNote): Note {
    return this.notesService.creer(donnees);
  }

  @Put(':id')
  remplacer(
    @Param('id', ParseIntPipe) id: number,
    @Body() donnees: DonneesNote,
  ): Note {
    return this.notesService.remplacer(id, donnees);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  supprimer(@Param('id', ParseIntPipe) id: number): void {
    this.notesService.supprimer(id);
  }
}
```

**The important lines.**

1. `@Controller('notes')` prefixes all the routes with `/notes`.
2. `@Get()` without an argument answers `GET /notes`. The final path is the
   concatenation of the prefix and the method decorator.
3. `@Get(':id')` answers `GET /notes/:id`. The two routes coexist: `/notes` and
   `/notes/1` are different.
4. `@Param('id', ParseIntPipe)` reads the `:id` segment and converts it into an
   integer. `GET /notes/abc` answers `400` instead of looking for the note
   `"abc"`.
5. `@Body()` reads the JSON body. NestJS already parses it: we receive a
   JavaScript object, not a string.
6. `@Post()` returns `201` by default. It is the expected code after a creation.
7. `@Delete()` returns `200` by default. `@HttpCode(HttpStatus.NO_CONTENT)` forces
   `204`, because a deletion has nothing to return.
8. The `supprimer()` method does not `return` the result: it returns `void`, and
   the response body stays empty.

**Remember.** A thin controller reads the request, calls the service and returns
the result. It does not compute identifiers and stores nothing.

**Trap.** If you later add a fixed route such as `GET /notes/statistiques`,
declare it **before** `@Get(':id')`. Otherwise, `:id` may intercept
`statistiques`. Always keep fixed routes before parameterized routes.

### `src/notes/notes.module.ts`

**Role.** Group the controller and the service of the "notes" domain.

```ts
import { Module } from '@nestjs/common';
import { NotesController } from './notes.controller.js';
import { NotesService } from './notes.service.js';

@Module({
  controllers: [NotesController],
  providers: [NotesService],
})
export class NotesModule {}
```

**The important lines.**

1. `controllers` declares the HTTP routes of the module.
2. `providers` declares the classes Nest can inject. Here, `NotesService` will be
   created once and shared inside the module.

**Remember.** A module is a boundary. The controller and the service that belong
together live in the same module.

**Trap.** Declaring `NotesController` in `AppModule` without importing
`NotesModule` would work, but the service would not be provided in the right
place. We keep the split by domain.

### `src/app.module.ts`

**Role.** Root module: it makes the modules visible to Nest.

```ts
import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { NotesModule } from './notes/notes.module.js';
import { SanteModule } from './sante/sante.module.js';

@Module({
  imports: [SanteModule, NotesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

**The important lines.**

1. `imports: [SanteModule, NotesModule]` activates both modules.
2. `AppController` and `AppService` stay the example of chapter A01.

**Remember.** A `404` route while the controller exists almost always means that
its module is not imported here.

**Trap.** Adding a module in `imports` is not enough if the module file is not
imported at the top of the file with the right `.js` extension.

### `src/notes/notes.service.spec.ts`

**Role.** Test the service alone, without HTTP.

```ts
import { NotFoundException } from '@nestjs/common';
import { NotesService } from './notes.service.js';

describe('NotesService', () => {
  let service: NotesService;

  beforeEach(() => {
    service = new NotesService();
  });

  it('crée une note avec un identifiant et des dates ISO', () => {
    const note = service.creer({
      titre: 'Courses',
      contenu: 'Acheter du pain et du café',
    });

    expect(note.id).toBe(1);
    expect(note.titre).toBe('Courses');
    expect(note.creeLe).toBe(note.modifieLe);
    expect(Number.isNaN(Date.parse(note.creeLe))).toBe(false);
  });
});
```

**The important lines.**

1. `new NotesService()` is enough: the service has no dependency to inject.
2. `beforeEach` recreates a fresh service for each test. A test therefore does
   not depend on the execution order.
3. `toThrow(NotFoundException)` checks the type of the error, not only the
   message. It is more robust.

**Remember.** A unit test is fast and isolates a rule. It does not prove that the
route is wired: that is the role of the e2e test.

**Trap.** If you reuse the same service between tests, the identifiers keep
increasing and the `id === 1` assertions fail.

### `test/notes.e2e-spec.ts`

**Role.** Mount the full application and call the routes with `supertest`.

```ts
import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

describe('Notes (e2e)', () => {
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

  it('crée une note et renvoie 201', async () => {
    const reponse = await request(app.getHttpServer())
      .post('/notes')
      .send({ titre: 'Courses', contenu: 'Acheter du pain' })
      .expect(201);

    expect(reponse.body).toMatchObject({ id: 1, titre: 'Courses' });
  });
});
```

**The important lines.**

1. `createTestingModule({ imports: [AppModule] })` builds the real application,
   with the modules and dependency injection.
2. `beforeEach` prevents a test from depending on the notes created by another.
3. `request(app.getHttpServer()).post('/notes').send({...})` sends a real JSON
   body.
4. `afterEach` closes the application to release resources.

**Remember.** An e2e test checks the HTTP contract: route, method, status code,
headers and body.

**Trap.** If you forget `NotesModule` in `AppModule`, all these tests return
`404`. This is exactly the error the test must catch.

### `package.json`, `tsconfig.json` and the configurations

**Role.** Same tools as chapter A01. No new dependency is needed: NestJS provides
`ParseIntPipe`, `NotFoundException` and the HTTP decorators.

Important points:

1. the versions stay exact, without `^` or `latest`;
2. the project is in ESM, so the relative imports end with `.js`;
3. `npm test` runs the unit tests then the e2e tests;
4. `npm run lint` analyzes `src/` and `test/` with oxlint.

**Trap.** Modifying `package.json` without regenerating `package-lock.json`
breaks `npm ci`. Here, no dependency changes, so the lock from A01 stays valid
after changing the package name.

## 5. Common errors

| Symptom | Likely cause | Fix |
|---|---|---|
| `{"message":"Cannot GET /notes","statusCode":404}` | `NotesModule` is not in `imports` of `AppModule` | add `NotesModule` in `imports` |
| `GET /notes/abc` returns `400` | `ParseIntPipe` rejects a non-numeric identifier | use an integer identifier, for example `/notes/1` |
| `GET /notes/1` returns `404` after a restart | the storage is in memory and was emptied | recreate the note; this behavior is normal |
| The received body is empty while the client sends JSON | the `Content-Type: application/json` header is missing | add the header in `curl` or in the client |
| `POST /notes` answers `201` with `titre: null` | the body is incomplete; A02 does not validate yet | this is fixed in chapter A03 |
| `Error [ERR_MODULE_NOT_FOUND]` | a relative import has no `.js` extension | write `./notes.service.js` |
| `EADDRINUSE: address already in use :::3000` | another process is listening on port 3000 | run with `PORT=3001 npm run start:dev` |
| The e2e tests return `404` but the unit tests pass | the module is not wired in `AppModule` | add `NotesModule` in `imports` |

### The `404` on `/notes`

Exact message:

```json
{"message":"Cannot GET /notes","error":"Not Found","statusCode":404}
```

Cause: the module is not imported. Check `src/app.module.ts`:

```ts
imports: [SanteModule, NotesModule],
```

Then restart and check:

```bash
curl -s http://localhost:3000/notes
```

You should get `[]` or the list of notes.

### The `400` on `/notes/abc`

Exact message:

```json
{"message":"Validation failed (numeric string is expected)","error":"Bad Request","statusCode":400}
```

Cause: `ParseIntPipe` converts the parameter into an integer. `abc` is not an
integer, so NestJS rejects the request before calling the controller.

Fix: call the route with a numeric identifier:

```bash
curl -s http://localhost:3000/notes/1
```

### The empty JSON body

If `curl` does not send `Content-Type: application/json`, NestJS does not know
that the body is JSON. The correct command is:

```bash
curl -s -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"titre":"Courses","contenu":"Acheter du pain"}'
```

Then check with:

```bash
curl -s http://localhost:3000/notes
```

### The notes disappear

This is not an error: `NotesService` keeps the notes in an array. A restart of
`npm run start:dev` creates a new service and empties the array. Project B will
replace this storage with a database.

## 6. Corrected exercise

### Statement

Add a search filter to the list: `GET /notes?recherche=pain` must return only
the notes whose title or content contains the word `pain`, ignoring case.

### Constraints

- [ ] the search is optional: without `recherche`, the route returns everything;
- [ ] the search does not modify the storage;
- [ ] the route must be tested in e2e;
- [ ] no new dependency;
- [ ] the controller stays thin: it passes the parameter to the service.

### Hint

The `@Query('recherche')` decorator reads a query parameter. On the service side,
`toLowerCase()` and `includes()` are enough.

### Solution

`src/notes/notes.controller.ts`:

```ts
import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import type { DonneesNote, Note } from './note.interface.js';
import { NotesService } from './notes.service.js';

@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  // `recherche` comes from the URL: /notes?recherche=pain
  @Get()
  lister(@Query('recherche') recherche?: string): Note[] {
    return this.notesService.lister(recherche);
  }

  // ... the rest of the controller does not change
}
```

`src/notes/notes.service.ts`:

```ts
lister(recherche?: string): Note[] {
  const notes = [...this.notes];

  if (!recherche) {
    return notes;
  }

  const terme = recherche.toLowerCase();

  return notes.filter(
    (note) =>
      note.titre.toLowerCase().includes(terme) ||
      note.contenu.toLowerCase().includes(terme),
  );
}
```

`test/notes-recherche.e2e-spec.ts`:

```ts
import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

describe('GET /notes?recherche= (e2e)', () => {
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

  it('filtre les notes sur le titre ou le contenu', async () => {
    await request(app.getHttpServer())
      .post('/notes')
      .send({ titre: 'Courses', contenu: 'Acheter du pain' })
      .expect(201);
    await request(app.getHttpServer())
      .post('/notes')
      .send({ titre: 'Travail', contenu: 'Préparer la réunion' })
      .expect(201);

    const reponse = await request(app.getHttpServer())
      .get('/notes?recherche=PAIN')
      .expect(200);

    expect(reponse.body).toHaveLength(1);
    expect(reponse.body[0].titre).toBe('Courses');
  });

  it('renvoie tout quand la recherche est absente', async () => {
    await request(app.getHttpServer())
      .post('/notes')
      .send({ titre: 'Une', contenu: 'Première' })
      .expect(201);

    const reponse = await request(app.getHttpServer())
      .get('/notes')
      .expect(200);

    expect(reponse.body).toHaveLength(1);
  });
});
```

### Verification

```bash
npm run test:e2e
```

Expected result: all the e2e tests pass, including the new ones. By hand:

```bash
npm run start:dev
```

Then, in a second terminal:

```bash
curl -s -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"titre":"Courses","contenu":"Acheter du pain"}'
curl -s "http://localhost:3000/notes?recherche=PAIN"
```

```json
[{"id":1,"titre":"Courses","contenu":"Acheter du pain","creeLe":"...","modifieLe":"..."}]
```

### What the exercise teaches

A query parameter (`@Query`) does not designate a resource, it modifies the way to
read it. The controller passes it to the service, which keeps the filtering rule.
It is the same separation as for `@Param` and `@Body`: HTTP on one side, business
logic on the other.

## 7. Going further

- **NestJS — Controllers** — <https://docs.nestjs.com/controllers> — the `@Get`,
  `@Post`, `@Param`, `@Body`, `@Query` decorators and the status codes.
- **NestJS — Pipes** — <https://docs.nestjs.com/pipes> — the role of
  `ParseIntPipe`, then of `ValidationPipe` in chapter A03.
- **MDN — HTTP methods** — <https://developer.mozilla.org/fr/docs/Web/HTTP/Methods>
  — the meaning of `GET`, `POST`, `PUT` and `DELETE`.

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

**Previous step:** [A01 — Install NestJS and write a first controller](../A01-premier-controleur/GUIDE.md) · **Next step:** [A03 — Validation with DTOs and pipes](../A03-validation-dto-pipes/GUIDE.md)
<!-- parcours-nav-footer:end -->
