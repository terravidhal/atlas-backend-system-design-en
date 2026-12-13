# A03 — Validation with DTOs and pipes

<!-- parcours-nav:start -->
> **You are here: step 3 of 47 in the path.** Block: Project A « Notebook », chapter A03.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Duration**: 3 h · **Prerequisites**: chapter A02 · **Deliverable**: a notes CRUD
> that rejects invalid bodies with a readable and tested `400`.

## 1. Objective

At the end of this chapter, you know how to:

- [ ] explain why a TypeScript interface does not protect an API at runtime;
- [ ] write a DTO with `class-validator`;
- [ ] wire a global `ValidationPipe` that also works in the tests;
- [ ] produce a `400` error that indicates the faulty field and a message in
      French;
- [ ] reject unknown fields;
- [ ] test the error cases in e2e.

**Why this chapter exists.** In chapter A02, the API accepted any JSON body. A
client could send a note without a title, or send a number instead of a string.
TypeScript does not protect against this: its types disappear at compile time,
and the client is not forced to respect your code. An API must check the data
**at runtime**, before using it.

**What we do not do yet.** We do not persist the notes in a database, we do not
do authentication and we do not yet build a normalized error format for the whole
API (the RFC 9457 format arrives later in the track). Here, we focus on one
thing: cleanly rejecting invalid input.

**How to read this chapter.** The `A03-validation-dto-pipes` folder already
contains the final code. You can run it right away, then redo the steps in order.
The code of chapter A02 is kept: the CRUD and the `/sante` route still work.

## 2. File tree

### 2.1 What chapter A02 provides

```text
src/
  notes/
    note.interface.ts         Note and DonneesNote types
    notes.module.ts           module of the "notes" domain
    notes.controller.ts       HTTP routes of the CRUD
    notes.service.ts          in-memory storage
    notes.service.spec.ts     unit tests of the service
test/
  notes.e2e-spec.ts           e2e tests of the CRUD
```

### 2.2 What this chapter adds

```text
src/
  common/
    validation.pipe.ts        ValidationPipe factory and error format
  notes/
    dto/
      create-note.dto.ts      validation rules of a creation
      update-note.dto.ts      validation rules of a replacement
test/
  notes-validation.e2e-spec.ts e2e tests of the 400 errors
```

`src/app.module.ts` and `src/notes/notes.controller.ts` are modified. The service
and the model do not change: validation lives at the HTTP entrance, not in the
storage.

## 3. The steps — 1 commit = 1 step

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Start from the final code of chapter A02 | configuration and A02 files | `npm ci` then `npm run start:dev` | `chore(a3): initialize chapter from a2` |
| 2 | Add the dependencies and the DTOs | `package.json`, `package-lock.json`, `dto/*.ts` | `npm run build` | `feat(a3): add note DTOs with validation rules` |
| 3 | Wire the global `ValidationPipe` | `validation.pipe.ts`, `app.module.ts` | `npm run start:dev` starts | `feat(a3): register global validation pipe` |
| 4 | Use the DTOs in the controller | `notes.controller.ts` | an incomplete body returns `400` | `refactor(a3): use DTOs in notes controller` |
| 5 | E2e test the errors | `notes-validation.e2e-spec.ts` | `npm test` | `test(a3): cover validation errors` |
| 6 | Write the README and this guide | `README.md`, `GUIDE.md` | `npm run lint && npm test && npm run build` | `docs(a3): add chapter guide` |

### Detail of each step

#### Step 1 — Start from the final code of chapter A02

**Goal.** Obtain a project that starts, with the notes CRUD of the previous
chapter and pinned versions.

**Command.** From the root of the `level-0/nestjs` folder:

```bash
cp -r A02-routes-parametres-corps A03-validation-dto-pipes
```

Then, in the new folder, we adapt the package name in `package.json`:

```json
{
  "name": "a3-validation-dto-pipes",
  "description": "Chapitre A03 : validation des entrées avec DTO, class-validator et ValidationPipe"
}
```

**What changes.** The folder contains all of chapter A02. We check that the project
starts before adding validation.

**Verification.**

```bash
cd A03-validation-dto-pipes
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
git add A03-validation-dto-pipes
git commit -m "chore(a3): initialize chapter from a2"
```

#### Step 2 — Add the dependencies and the DTOs

**Goal.** Describe the body accepted by the API with classes and decorators read
at runtime.

**Command.**

```bash
npm install class-validator@0.15.1 class-transformer@0.5.1
```

Why two packages?

- `class-validator` provides the decorators (`@IsString`, `@IsNotEmpty`,
  `@MaxLength`) and the validation function;
- `class-transformer` is used by `ValidationPipe` to transform the received value
  into the type of the DTO.

**What changes.** Creation of `src/notes/dto/create-note.dto.ts` and
`src/notes/dto/update-note.dto.ts`. The controller does not use these classes yet:
no validation is active at this step.

**Verification.**

```bash
npm run build
npm ls class-validator class-transformer
```

```text
a3-validation-dto-pipes@0.1.0 /chemin/vers/A03-validation-dto-pipes
├─┬ @nestjs/common@12.6.3
│ ├── class-transformer@0.5.1 deduped
│ └── class-validator@0.15.1 deduped
├── class-transformer@0.5.1
└── class-validator@0.15.1
```

**Commit.**

```bash
git add A03-validation-dto-pipes/package.json A03-validation-dto-pipes/package-lock.json A03-validation-dto-pipes/src/notes/dto
git commit -m "feat(a3): add note DTOs with validation rules"
```

#### Step 3 — Wire the global `ValidationPipe`

**Goal.** Read the decorators of the DTOs on each request, and turn the errors
into a readable response.

**What changes.** Creation of `src/common/validation.pipe.ts`. Modification of
`src/app.module.ts` to provide `APP_PIPE`.

**Verification.** The server still starts:

```bash
npm run start:dev
```

At this step, the controller still uses `DonneesNote` (an interface). The pipe is
active but finds no decorator to validate: the behavior does not change yet. This
is normal.

**Commit.**

```bash
git add A03-validation-dto-pipes/src/common/validation.pipe.ts A03-validation-dto-pipes/src/app.module.ts
git commit -m "feat(a3): register global validation pipe"
```

#### Step 4 — Use the DTOs in the controller

**Goal.** Replace the `DonneesNote` types of the controller with `CreateNoteDto`
and `UpdateNoteDto`. This is the change that actually activates validation.

**What changes.** `src/notes/notes.controller.ts` imports the DTOs and uses them
in `@Body()`.

**Verification.**

```bash
curl -s -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"contenu":"Acheter du pain"}'
```

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "La requête contient des données invalides.",
  "details": [
    {
      "champ": "titre",
      "messages": [
        "Le titre ne doit pas dépasser 120 caractères.",
        "Le titre est obligatoire.",
        "Le titre doit être une chaîne de caractères."
      ]
    }
  ]
}
```

**Commit.**

```bash
git add A03-validation-dto-pipes/src/notes/notes.controller.ts
git commit -m "refactor(a3): use DTOs in notes controller"
```

#### Step 5 — E2e test the errors

**Goal.** Prove that each rule produces a `400` with the right field and the right
message, and that a valid body keeps working.

**What changes.** Creation of `test/notes-validation.e2e-spec.ts`.

**Verification.**

```bash
npm test
```

```text
Test Files  3 passed (3)
     Tests  9 passed (9)      (unit tests)

Test Files  4 passed (4)
     Tests  18 passed (18)    (e2e tests)
```

**Commit.**

```bash
git add A03-validation-dto-pipes/test/notes-validation.e2e-spec.ts
git commit -m "test(a3): cover validation errors"
```

#### Step 6 — Write the README and this guide

**Goal.** Make the chapter usable by someone who has never seen `class-validator`:
start, file explanations, common errors and exercise.

**What changes.** Creation of `README.md` and `GUIDE.md`.

**Verification.** The three exit commands must pass:

```bash
npm run lint
npm test
npm run build
```

**Commit.**

```bash
git add A03-validation-dto-pipes/README.md A03-validation-dto-pipes/GUIDE.md
git commit -m "docs(a3): add chapter guide"
```

## 4. File-by-file explanation

### 4.1 TypeScript interface or DTO?

In chapter A02, the controller received this:

```ts
interface DonneesNote {
  titre: string;
  contenu: string;
}

@Post()
creer(@Body() donnees: DonneesNote): Note {
  return this.notesService.creer(donnees);
}
```

The problem: `DonneesNote` no longer exists at runtime. The browser or `curl` can
send `{}`, `{ "titre": 42 }` or `{ "titre": "", "contenu": "" }`: the controller
still receives an object and the service stores it. TypeScript only helped to
write the code, it checked nothing on the real request.

A **DTO** (Data Transfer Object) is a decorated **class**. A class exists at
runtime, so NestJS can read its metadata and ask `class-validator` to check the
values.

```text
HTTP request
   │
   ▼
ValidationPipe ──► reads the decorators of the DTO
   │
   ├── invalid data ──► 400 with `details`
   │
   └── valid data ─────► controller
```

### `src/notes/dto/create-note.dto.ts`

**Role.** Describe and validate the body of a note creation.

```ts
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateNoteDto {
  @IsString({ message: 'Le titre doit être une chaîne de caractères.' })
  @IsNotEmpty({ message: 'Le titre est obligatoire.' })
  @MaxLength(120, {
    message: 'Le titre ne doit pas dépasser 120 caractères.',
  })
  titre: string;

  @IsString({ message: 'Le contenu doit être une chaîne de caractères.' })
  @IsNotEmpty({ message: 'Le contenu est obligatoire.' })
  @MaxLength(5000, {
    message: 'Le contenu ne doit pas dépasser 5000 caractères.',
  })
  contenu: string;
}
```

**The important lines.**

1. `export class`: it is a class, not an interface. It exists at runtime.
2. `@IsString()` checks that the value is a string. A number `42` is rejected.
3. `@IsNotEmpty()` rejects `""`, `null` and `undefined`. Without it, an empty
   string would pass `@IsString`.
4. `@MaxLength(120)` limits the size. This avoids a client sending a huge text.
5. `message` replaces the default English message. A clear message is better than
   a `titre must be a string`.
6. All the decorators run. For a missing field, you may therefore receive several
   messages (`maxLength`, `isNotEmpty`, `isString`). This is normal: each rule
   says what it expects.

**Remember.** A DTO describes the input contract. It contains no business logic
and does not talk to the database.

**Trap.** If you write `titre?: string`, the field becomes optional for
TypeScript, but `@IsNotEmpty()` still rejects it if it is missing. For a truly
optional field, you must add `@IsOptional()` (see the exercise).

### `src/notes/dto/update-note.dto.ts`

**Role.** Describe the body of a replacement (`PUT`).

```ts
import { CreateNoteDto } from './create-note.dto.js';

export class UpdateNoteDto extends CreateNoteDto {}
```

**The important lines.**

1. `extends CreateNoteDto` inherits the properties and the decorators.
2. `class-validator` also reads the inherited decorators: the creation rules apply
   to the replacement.
3. We keep a separate class so that we can change the rules of `PUT` later without
   changing `POST`.

**Remember.** A DTO can inherit from another DTO. This is useful when two
contracts share the same fields.

**Trap.** If you replace `extends` with a type (`type UpdateNoteDto =
CreateNoteDto`), you lose the class and therefore the metadata. `ValidationPipe`
can no longer validate.

### `src/common/validation.pipe.ts`

**Role.** Configure `ValidationPipe` and turn the errors into a readable response.

```ts
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import type { ValidationError } from 'class-validator';

function formaterErreurs(
  erreurs: ValidationError[],
): Array<{ champ: string; messages: string[] }> {
  return erreurs.map((erreur) => ({
    champ: erreur.property,
    messages: Object.entries(erreur.constraints ?? {}).map(
      ([regle, message]) =>
        regle === 'whitelistValidation'
          ? `Le champ « ${erreur.property} » n'est pas autorisé.`
          : message,
    ),
  }));
}

export function creerValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (erreurs) =>
      new BadRequestException({
        statusCode: 400,
        error: 'Bad Request',
        message: 'La requête contient des données invalides.',
        details: formaterErreurs(erreurs),
      }),
  });
}
```

**The important lines.**

1. `whitelist: true` removes the properties that are not declared in the DTO.
2. `forbidNonWhitelisted: true` goes further: instead of ignoring an unknown
   field, it returns `400`. This is stricter and safer.
3. `transform: true` asks `class-transformer` to convert the value into the
   expected type. For strings, the effect is limited, but the option will be
   essential for numbers and booleans.
4. `exceptionFactory` replaces the default error response. We keep the HTTP code
   `400`, but we choose the body.
5. `erreur.property` is the name of the faulty field. `erreur.constraints`
   contains the messages of the rules that failed.
6. The `whitelistValidation` case is the only message still in English provided
   by `class-validator`; we translate it ourselves.
7. `new BadRequestException({...})` with an object uses this object as the
   response body. This is why the JSON contains exactly `statusCode`, `error`,
   `message` and `details`.

**Remember.** A pipe transforms or validates a value before it reaches the
controller. `ValidationPipe` is the pipe provided by NestJS for DTOs.

**Trap.** `statut` and `status` are not the same thing. The format above keeps
`statusCode` to stay close to the default response of NestJS. If you change the
names, remember to update the tests and the documentation.

### `src/app.module.ts`

**Role.** Wire the global pipe and import the modules.

```ts
import { Module } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { creerValidationPipe } from './common/validation.pipe.js';
import { NotesModule } from './notes/notes.module.js';
import { SanteModule } from './sante/sante.module.js';

@Module({
  imports: [SanteModule, NotesModule],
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

1. `APP_PIPE` comes from `@nestjs/core`, not from `@nestjs/common`. This is a
   frequent import error.
2. `provide: APP_PIPE` declares a global pipe at the level of the root module.
3. `useFactory: creerValidationPipe` calls our function, which returns a
   configured instance.
4. This wiring in `AppModule` is deliberate. If we used `app.useGlobalPipes()` in
   `main.ts`, the e2e tests that create the application with
   `Test.createTestingModule` would not go through `main.ts` and would not have
   validation.

**Remember.** A global pipe declared as a provider is visible everywhere,
including in the tests that import `AppModule`.

**Trap.** Declaring the pipe in `main.ts` **and** in `AppModule` can run the
validation twice. Choose a single place.

### `src/notes/notes.controller.ts`

**Role.** Declare the routes and receive validated DTOs.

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
import { CreateNoteDto } from './dto/create-note.dto.js';
import { UpdateNoteDto } from './dto/update-note.dto.js';
import type { Note } from './note.interface.js';
import { NotesService } from './notes.service.js';

@Controller('notes')
export class NotesController {
  constructor(private readonly notesService: NotesService) {}

  @Post()
  creer(@Body() donnees: CreateNoteDto): Note {
    return this.notesService.creer(donnees);
  }

  @Put(':id')
  remplacer(
    @Param('id', ParseIntPipe) id: number,
    @Body() donnees: UpdateNoteDto,
  ): Note {
    return this.notesService.remplacer(id, donnees);
  }

  // ... the GET and DELETE routes do not change
}
```

**The important lines.**

1. `@Body() donnees: CreateNoteDto` tells NestJS the runtime type to validate.
2. If validation fails, `ValidationPipe` throws a `BadRequestException` before
   calling `creer()`. The method is not even executed.
3. If validation succeeds, `donnees` is a `CreateNoteDto` object with only `titre`
   and `contenu`.
4. The service still accepts `DonneesNote`. A DTO that has the same fields is
   structurally compatible: we do not couple the service to the HTTP world.

**Remember.** The controller receives an already validated object. It does not
need to check `if (!donnees.titre)`.

**Trap.** If you keep `@Body() donnees: DonneesNote` (the interface), NestJS does
not know which class to validate. Validation does not apply.

### `test/notes-validation.e2e-spec.ts`

**Role.** Prove the error cases and the valid case.

```ts
import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

describe('Validation des notes (e2e)', () => {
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

  it('refuse une création sans titre', async () => {
    const reponse = await request(app.getHttpServer())
      .post('/notes')
      .send({ contenu: 'Un contenu valide' })
      .expect(400);

    expect(reponse.body.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          champ: 'titre',
          messages: expect.arrayContaining(['Le titre est obligatoire.']),
        }),
      ]),
    );
  });
});
```

**The important lines.**

1. The test imports `AppModule`, so it inherits `APP_PIPE`: validation is the same
   as in production.
2. `.expect(400)` checks the HTTP code.
3. `details` is an array: we look for an object whose `champ` is `titre`.
4. `expect.arrayContaining` avoids freezing the exact order of the messages, which
   may vary depending on the decorators.

**Remember.** A validation test checks three things: the `400` code, the faulty
field and the useful message.

**Trap.** If you only test `reponse.status`, you do not prove that the client can
understand the error. Also check `details`.

### `package.json` and the dependencies

**Role.** Add the two validation packages with exact versions.

```json
{
  "dependencies": {
    "class-transformer": "0.5.1",
    "class-validator": "0.15.1"
  }
}
```

**Remember.** `class-validator` validates, `class-transformer` transforms.
`ValidationPipe` uses both.

**Trap.** Installing only `class-validator` may be enough for strings, but
`transform: true` needs `class-transformer`. Install both.

### `src/notes/note.interface.ts` and `src/notes/notes.service.ts`

These files do not change. `Note` describes the returned resource, and the service
keeps the notes in memory. Validation is a responsibility of the HTTP layer, not
of the storage.

## 5. Common errors

| Symptom | Likely cause | Fix |
|---|---|---|
| An invalid body returns `201` instead of `400` | the controller still uses the `DonneesNote` interface | use `CreateNoteDto` and `UpdateNoteDto` in `@Body()` |
| The e2e test validates nothing while the server validates | the pipe is wired only in `main.ts` | use `APP_PIPE` in `AppModule` |
| `Nest can't resolve dependencies of the APP_PIPE` | `APP_PIPE` is imported from `@nestjs/common` | import `APP_PIPE` from `@nestjs/core` |
| An unknown field is accepted | `forbidNonWhitelisted` is missing or set to `false` | add `whitelist: true` and `forbidNonWhitelisted: true` |
| The message of an unknown field stays in English | the `whitelistValidation` case is not translated | keep the translation in `formaterErreurs` |
| `Cannot find module 'class-validator'` | dependency not installed or stale lock | `npm install`, then commit `package.json` and `package-lock.json` |
| `Cannot find module 'class-transformer'` | `transform: true` without `class-transformer` | install `class-transformer@0.5.1` |
| A missing field produces three messages | `@IsString`, `@IsNotEmpty` and `@MaxLength` all fail | this is normal; the client can display the first one or group them |
| `Error [ERR_MODULE_NOT_FOUND]` | a relative import has no `.js` extension | write `./dto/create-note.dto.js` |
| `EADDRINUSE: address already in use :::3000` | another process is listening on port 3000 | run with `PORT=3001 npm run start:dev` |

### An invalid body is accepted

If `POST /notes` with `{"contenu":"..."}` returns `201`, validation is not active.
First check the controller:

```ts
@Post()
creer(@Body() donnees: CreateNoteDto): Note {
  return this.notesService.creer(donnees);
}
```

Then check that `AppModule` really provides `APP_PIPE`:

```ts
providers: [
  AppService,
  {
    provide: APP_PIPE,
    useFactory: creerValidationPipe,
  },
],
```

Restart and check:

```bash
curl -s -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"contenu":"Acheter du pain"}'
```

You should get `400` with `details`.

### The e2e test does not validate

The e2e tests do not run `main.ts`. They create the application with
`Test.createTestingModule({ imports: [AppModule] })`. If the pipe is configured
with `app.useGlobalPipes()` in `main.ts`, the test does not see it. The solution
is to declare it in `AppModule` with `APP_PIPE`, as in this chapter.

### `APP_PIPE` not found

The message looks like:

```text
TS2305: Module '"@nestjs/common"' has no exported member 'APP_PIPE'.
```

`APP_PIPE` is exported by `@nestjs/core`:

```ts
import { APP_PIPE } from '@nestjs/core';
```

### Three messages for a missing field

For `{"contenu":"..."}`, the `titre` field is missing. `class-validator` runs the
three rules:

- `@MaxLength` fails because the value is not a short enough string;
- `@IsNotEmpty` fails because the value is missing;
- `@IsString` fails because the value is not a string.

This is normal. The client can display all the messages or only the most useful
one. If you want a single message per field, you can write a custom validator
later, but it is not necessary for this chapter.

### The unknown field stays in English

Without translation, `class-validator` returns a message like:

```text
property extra should not exist
```

Our `formaterErreurs` replaces this case with:

```text
Le champ « extra » n'est pas autorisé.
```

Check that the `regle === 'whitelistValidation'` condition is present.

## 6. Corrected exercise

### Statement

Add an optional `epinglee` field to the creation of a note:

- `epinglee` is a boolean;
- if it is missing, the note is `false`;
- if it is present but is not a boolean, the API answers `400` with a message in
  French;
- the field appears in the response.

### Constraints

- [ ] `epinglee` stays optional: a body with only `titre` and `contenu` must keep
      working;
- [ ] the returned note contains `epinglee`;
- [ ] an e2e test covers the valid case and the invalid case;
- [ ] no new dependency;
- [ ] the service keeps the notes in memory.

### Hint

`@IsOptional()` from `class-validator` ignores the following rules when the value
is `undefined`. Then add `@IsBoolean()`.

### Solution

`src/notes/note.interface.ts`:

```ts
export interface Note {
  id: number;
  titre: string;
  contenu: string;
  epinglee: boolean;
  creeLe: string;
  modifieLe: string;
}

export interface DonneesNote {
  titre: string;
  contenu: string;
  epinglee?: boolean;
}
```

`src/notes/dto/create-note.dto.ts`:

```ts
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateNoteDto {
  @IsString({ message: 'Le titre doit être une chaîne de caractères.' })
  @IsNotEmpty({ message: 'Le titre est obligatoire.' })
  @MaxLength(120, {
    message: 'Le titre ne doit pas dépasser 120 caractères.',
  })
  titre: string;

  @IsString({ message: 'Le contenu doit être une chaîne de caractères.' })
  @IsNotEmpty({ message: 'Le contenu est obligatoire.' })
  @MaxLength(5000, {
    message: 'Le contenu ne doit pas dépasser 5000 caractères.',
  })
  contenu: string;

  // `@IsOptional()` lets `undefined` through, but not `null` or "oui".
  @IsOptional()
  @IsBoolean({ message: 'Le champ « epinglee » doit être un booléen.' })
  epinglee?: boolean;
}
```

`src/notes/notes.service.ts`, in `creer()`:

```ts
const note: Note = {
  id: this.prochainId,
  titre: donnees.titre,
  contenu: donnees.contenu,
  // If the client does not send the field, we choose a default value.
  epinglee: donnees.epinglee ?? false,
  creeLe: maintenant,
  modifieLe: maintenant,
};
```

`test/notes-epinglee.e2e-spec.ts`:

```ts
import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

describe('Champ epinglee (e2e)', () => {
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

  it('vaut false par défaut', async () => {
    const reponse = await request(app.getHttpServer())
      .post('/notes')
      .send({ titre: 'Titre', contenu: 'Contenu' })
      .expect(201);

    expect(reponse.body.epinglee).toBe(false);
  });

  it('accepte true', async () => {
    const reponse = await request(app.getHttpServer())
      .post('/notes')
      .send({ titre: 'Titre', contenu: 'Contenu', epinglee: true })
      .expect(201);

    expect(reponse.body.epinglee).toBe(true);
  });

  it('refuse une valeur qui n’est pas un booléen', async () => {
    const reponse = await request(app.getHttpServer())
      .post('/notes')
      .send({ titre: 'Titre', contenu: 'Contenu', epinglee: 'oui' })
      .expect(400);

    expect(reponse.body.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          champ: 'epinglee',
          messages: expect.arrayContaining([
            'Le champ « epinglee » doit être un booléen.',
          ]),
        }),
      ]),
    );
  });
});
```

### Verification

```bash
npm test
```

Expected result: the existing tests still pass, and the three new tests too. By
hand:

```bash
npm run start:dev
```

Then:

```bash
curl -s -X POST http://localhost:3000/notes \
  -H "Content-Type: application/json" \
  -d '{"titre":"Courses","contenu":"Acheter du pain","epinglee":true}'
```

```json
{"id":1,"titre":"Courses","contenu":"Acheter du pain","epinglee":true,"creeLe":"...","modifieLe":"..."}
```

### What the exercise teaches

`@IsOptional()` makes a field optional without disabling the other rules when it
is present. It is the right way to handle an optional field: the DTO stays strict,
but all valid combinations are accepted. The service, for its part, chooses a
default value when the field is missing.

## 7. Going further

- **NestJS — Validation** — <https://docs.nestjs.com/techniques/validation> — the
  official reference: `ValidationPipe`, `whitelist`, `transform`,
  `exceptionFactory` and parameter validation.
- **class-validator** — <https://github.com/typestack/class-validator> — the full
  list of decorators (`@IsEmail`, `@IsUUID`, `@Min`, `@Matches`, etc.) and custom
  validation.
- **class-transformer** — <https://github.com/typestack/class-transformer> — how
  to transform the received values (`@Type`, `@Transform`) when a DTO contains
  numbers, dates or nested objects.

## 8. Exit checklist

- [ ] The folder runs on its own with `npm ci && npm run start:dev`.
- [ ] `npm run lint` passes.
- [ ] `npm test` passes (unit and e2e tests).
- [ ] The e2e tests pass, because the chapter adds routes and errors.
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

**Previous step:** [A02 — Routes, parameters and request body](../A02-routes-parametres-corps/GUIDE.md) · **Next step:** [A04 — Services, repository and dependency injection](../A04-services-depot-injection/GUIDE.md)
<!-- parcours-nav-footer:end -->
