# A01 — Install NestJS and write a first controller

<!-- parcours-nav:start -->
> **You are here: step 1 of 47 in the path.** Block: Project A « Notebook », chapter A01.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Duration**: 2 h · **Prerequisites**: none · **Deliverable**: an API that answers on
> `GET /sante` with `{"statut":"ok"}`.

## 1. Objective

At the end of this chapter, you know how to:

- [ ] install Node.js and the NestJS CLI, and check their versions;
- [ ] create a project with `nest new` and explain the generated files;
- [ ] write a controller that answers `GET /sante`;
- [ ] describe the lifecycle of a request in NestJS;
- [ ] write a unit test and an e2e test that prove the route exists;
- [ ] run `npm ci && npm run start:dev` on a clean folder.

**Why this chapter exists.** A backend starts with a very concrete question:
"does my server answer?". Before the database, before authentication, you need
an application that starts, a route that answers and a test that proves it. This
chapter lays that minimum foundation.

**What we do not do yet.** We do not validate input (DTOs, pipes), we do not
create a business service, we do not connect a database and we do not handle
authentication. Those topics arrive in the following chapters. Here, we focus on
the HTTP path: a request comes in, a controller answers.

**How to read this chapter.** The `A01-premier-controleur` folder is already
ready: you can run it immediately. The creation commands are explained so that
you can rebuild the project in a temporary folder and understand what the CLI
generated.

## 2. File tree

### 2.1 What the CLI generates

`nest new` creates a complete project. The files that matter for this chapter
are:

```text
a1-premier-controleur/
  src/
    main.ts                     entry point: creates the application and listens
    app.module.ts               root module: declares the modules used
    app.controller.ts           example controller: GET /
    app.service.ts              example injected service
    app.controller.spec.ts      example unit test
  test/
    app.e2e-spec.ts             example e2e test
  package.json                  scripts and dependencies
  package-lock.json             dependency lock (to commit)
  tsconfig.json                 TypeScript configuration
  tsconfig.build.json           build configuration
  nest-cli.json                 Nest CLI configuration
  vitest.config.ts              unit test configuration
  vitest.config.e2e.ts          e2e test configuration
  .oxlintrc.json                lint rules
  .prettierrc                   formatting rules
  .gitignore                    files never to commit
  README.md                     quick start (provided by the chapter)
  GUIDE.md                      this course
  LICENSE                       MIT license
  ci-locale.yml      automatic check of the chapter
```

The CLI can also create a generic `README.md`. This chapter provides its own
`README.md`: it is the only useful starting document here.

### 2.2 What this chapter adds

```text
src/
  sante/
    sante.module.ts             module of the health route
    sante.controller.ts         controller: GET /sante
    sante.controller.spec.ts    unit test of the controller
test/
  sante.e2e-spec.ts             e2e test of GET /sante
```

Each line is explained in section 4. If a file is not explained here, it has no
place in this chapter.

## 3. The steps — 1 commit = 1 step

### Preparation — install Node.js and the CLI

Node.js runs JavaScript on the server side. npm ships with Node.js and installs
packages. The NestJS CLI is the tool that creates and runs a project.

```bash
node --version
npm --version
```

The foundation accepts Node `^22.22.3`, `^24.15.0` or `>=26.0.0`. Node **26.14.0**
is recommended. With `nvm`:

```bash
nvm install 26
nvm use 26
nvm alias default 26
```

Without `nvm`, install Node from the official page:
<https://nodejs.org/en/download>.

Then install the NestJS CLI with an exact version:

```bash
npm install --global @nestjs/cli@12.0.15
nest --version
```

If you do not want to install the CLI globally, replace `nest` with
`npx @nestjs/cli@12.0.15` in the following commands. `npx` downloads the CLI into
a temporary cache, then runs it.

> **Why an exact version?** A course must be replayable six months from now.
> `latest` changes without warning. The versions of this chapter are listed in
> [`../docs/VERSIONS.md`](../docs/VERSIONS.md) and checked with `npm view`.

### Steps table

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Create the project and pin the versions | `package.json`, `package-lock.json`, configuration | `npm ci` then `npm run start:dev` | `chore(a1): initialize chapter project` |
| 2 | Add the health controller | `src/sante/sante.controller.ts` | `curl http://localhost:3000/sante` returns `404` (normal) | `feat(a1): add health controller` |
| 3 | Wire up the health module | `src/sante/sante.module.ts`, `src/app.module.ts` | `curl http://localhost:3000/sante` returns `200` | `feat(a1): register health module` |
| 4 | Unit test the controller | `src/sante/sante.controller.spec.ts` | `npm run test:unit` | `test(a1): cover health controller` |
| 5 | E2e test the route | `test/sante.e2e-spec.ts` | `npm test` | `test(a1): cover health route` |
| 6 | Write the README and this guide | `README.md`, `GUIDE.md` | `npm run lint && npm test && npm run build` | `docs(a1): add chapter guide` |

### Detail of each step

#### Step 1 — Create the project and pin the versions

**Goal.** Obtain a NestJS project that starts, with exact versions and a
reproducible dependency lock.

**Command.** From the root of the `level-0/nestjs` folder:

```bash
nest new a1-premier-controleur --package-manager npm --skip-git --strict --no-observe --skip-skills
```

The CLI lowercases the folder name, because npm requires lowercase package names.
The folder of this chapter is then renamed to `A01-premier-controleur`:

```bash
mv a1-premier-controleur A01-premier-controleur
```

The options used:

- `--package-manager npm`: uses npm and creates `package-lock.json`;
- `--skip-git`: does not create a second Git repository inside the folder;
- `--strict`: enables TypeScript in strict mode;
- `--no-observe`: does not wire the NestJS Observe observability service, which
  would require keys and send telemetry.

**What changes.** The CLI creates the file tree of section 2.1. In this
repository, the generated `package.json` is replaced by a version with **exact
versions**: `@nestjs/core` `12.6.3`, `@nestjs/cli` `12.0.15`, TypeScript `6.0.3`,
Vitest `5.1.2`, etc. We also remove dependencies that are useless for this
chapter, such as `@nestjs/observe`.

Then we install the dependencies to create `package-lock.json`:

```bash
npm install
```

> In the provided folder, the lock already exists: use `npm ci`, not
> `npm install`. `npm ci` installs exactly what is in the lock.

**Verification.**

```bash
cd A01-premier-controleur
npm ci
npm run start:dev
```

In a second terminal:

```bash
curl http://localhost:3000/
```

Expected output (the generated project answers on `/`):

```text
Hello World!
```

**Commit.**

```bash
git add A01-premier-controleur
git commit -m "chore(a1): initialize chapter project"
```

#### Step 2 — Add the health controller

**Goal.** Write a class that knows how to answer `GET /sante`.

**What changes.** Creation of `src/sante/sante.controller.ts`. The file is not
wired into the application yet: the route therefore does not exist yet.

**Verification.** The server starts, but the route returns `404`:

```bash
curl http://localhost:3000/sante
```

```json
{"message":"Cannot GET /sante","error":"Not Found","statusCode":404}
```

This is normal. A controller is only active if its module is imported by the root
module. This is the number-one trap of this chapter.

**Commit.**

```bash
git add A01-premier-controleur/src/sante/sante.controller.ts
git commit -m "feat(a1): add health controller"
```

#### Step 3 — Wire up the health module

**Goal.** Declare the controller in a module, then import that module into the
root module so that Nest discovers it.

**What changes.** Creation of `src/sante/sante.module.ts` and addition of
`SanteModule` in `imports` of `src/app.module.ts`.

**Verification.**

```bash
curl -sI http://localhost:3000/sante
curl -s http://localhost:3000/sante
```

```text
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"statut":"ok"}
```

**Commit.**

```bash
git add A01-premier-controleur/src/sante/sante.module.ts A01-premier-controleur/src/app.module.ts
git commit -m "feat(a1): register health module"
```

#### Step 4 — Unit test the controller

**Goal.** Prove the behavior of the `verifier()` method without starting HTTP.

**What changes.** Creation of `src/sante/sante.controller.spec.ts`. The test
instantiates the controller directly: it is fast and isolated.

**Verification.**

```bash
npm run test:unit
```

```text
Test Files  2 passed (2)
     Tests  2 passed (2)
```

Two files: the test of the generated example and the test of the health
controller.

**Commit.**

```bash
git add A01-premier-controleur/src/sante/sante.controller.spec.ts
git commit -m "test(a1): cover health controller"
```

#### Step 5 — E2e test the route

**Goal.** Prove that the HTTP route really exists, that the module is wired and
that the response has the right code and the right body.

**What changes.** Creation of `test/sante.e2e-spec.ts`. The test mounts the full
application with `Test.createTestingModule`, then uses `supertest` to call
`GET /sante`.

**Verification.**

```bash
npm test
```

```text
Test Files  2 passed (2)
     Tests  2 passed (2)      (unit tests)

Test Files  2 passed (2)
     Tests  3 passed (3)      (e2e tests)
```

**Commit.**

```bash
git add A01-premier-controleur/test/sante.e2e-spec.ts
git commit -m "test(a1): cover health route"
```

#### Step 6 — Write the README and this guide

**Goal.** Make the chapter usable by someone who has never seen NestJS: start in
three commands, explain the files, common errors and exercise.

**What changes.** Creation of `README.md` and `GUIDE.md`.

**Verification.** The three exit commands must pass:

```bash
npm run lint
npm test
npm run build
```

**Commit.**

```bash
git add A01-premier-controleur/README.md A01-premier-controleur/GUIDE.md
git commit -m "docs(a1): add chapter guide"
```

## 4. File-by-file explanation

### 4.1 The lifecycle of a request

Before reading the code, keep this picture: an HTTP request always goes through
NestJS in the same order. The steps that are not used yet in this chapter still
exist; they simply do nothing.

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant H as HTTP server (Express)
    participant N as NestJS
    participant M as Middleware
    participant G as Guards
    participant I as Interceptors
    participant P as Pipes
    participant Ctl as Controller
    participant S as Service

    C->>H: GET /sante
    H->>N: HTTP request
    N->>M: middleware
    M->>G: guards (authorization)
    G->>I: interceptors (before)
    I->>P: pipes (validation, transformation)
    P->>Ctl: controller method
    Ctl->>S: optional service call
    S-->>Ctl: result
    Ctl-->>I: return value
    I-->>N: interceptors (after)
    N-->>H: HTTP response
    H-->>C: 200 + JSON

    Note over N: On error, an exception filter turns<br/>the exception into an HTTP response.
```

What is actually active in A01:

1. the **HTTP server** (Express, via `@nestjs/platform-express`) receives the
   request;
2. NestJS finds the route thanks to the controller's `@Get()` decorator;
3. the **controller** runs `verifier()` and returns a JavaScript object;
4. NestJS serializes this object to JSON and returns `200 OK`.

Guards, pipes and interceptors will be added in the following chapters. The
official documentation of the full lifecycle is here:
<https://docs.nestjs.com/faq/request-lifecycle>.

### `src/main.ts`

**Role.** Entry point of the program. It creates the Nest application and starts
the HTTP server.

```ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

// NestFactory creates the application from the root module.
// We listen on 3000 by default, and on PORT if the variable exists.
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
}

await bootstrap();
```

**The important lines.**

1. `NestFactory.create(AppModule)`: Nest reads the root module and builds the
   graph of modules, controllers and services.
2. `app.listen(process.env.PORT ?? 3000)`: starts the HTTP listening. `??` picks
   `3000` if `PORT` is not defined.
3. `await bootstrap()`: runs the asynchronous function. Without `await`, an error
   at startup would not be reported correctly.

**Remember.** `main.ts` does not contain a route. It starts the application.

**Trap.** The name of the imported file must end with `.js` in ESM, even if the
source file is `app.module.ts`. This is the rule for Node.js imports in
`nodenext` mode.

### `src/app.module.ts`

**Role.** Root module. It declares the modules the application uses.

```ts
import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { SanteModule } from './sante/sante.module.js';

// The root module is the starting point of the application.
// A module is only active if it is imported here: this is the classic trap
// when a route returns 404 even though the controller exists.
@Module({
  imports: [SanteModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

**The important lines.**

1. `imports: [SanteModule]`: makes the health module visible to Nest.
2. `controllers: [AppController]`: keeps the generated example, which answers on
   `/`.
3. `providers: [AppService]`: declares the service that `AppController` receives.

**Remember.** A module is a boundary. A controller declared in a module that is
not imported is never registered.

**Trap.** Adding `SanteController` directly in `AppModule` would work, but would
break the split: the `SanteModule` module would no longer serve any purpose. We
prefer one module per subject.

### `src/app.controller.ts` and `src/app.service.ts`

**Role.** Example provided by `nest new`, kept as a landmark. It shows a route
`GET /` whose response comes from a service.

```ts
import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';

// Example provided by `nest new`. It shows the minimal path:
// a GET / route whose response comes from an injected service.
@Controller()
export class AppController {
  // Nest creates AppService and passes it to the constructor.
  // Dependency injection will be explained in detail in chapter A04.
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
```

```ts
import { Injectable } from '@nestjs/common';

// A service contains reusable code.
// Here, the rule is trivial: return a fixed text.
@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
}
```

**The important lines.**

1. `@Controller()` without an argument: the base route is `/`.
2. `@Get()`: the method answers a `GET` request.
3. `constructor(private readonly appService: AppService)`: Nest injects the
   service. We will see this mechanism again in chapter A04.
4. `@Injectable()`: indicates that the class can be provided by Nest's injection
   container.

**Remember.** A controller translates HTTP into a code call. A service contains
the reusable code. Here, the separation is deliberately tiny.

**Trap.** Do not put business rules in a controller. Even for an example, the
method delegates to the service.

### `src/sante/sante.module.ts`

**Role.** Group the health controller in a dedicated module.

```ts
import { Module } from '@nestjs/common';
import { SanteController } from './sante.controller.js';

// A module groups what belongs together: here, the health controller.
// Later, it will also contain the services and repositories of the same domain.
@Module({
  controllers: [SanteController],
})
export class SanteModule {}
```

**The important lines.**

1. `controllers: [SanteController]`: registers the controller when the module is
   imported.
2. `export class SanteModule {}`: the class is empty for now, but it carries the
   boundary of the "health" domain.

**Remember.** A module can be small. Its role is to make explicit what belongs
together.

**Trap.** Forgetting to import `SanteModule` in `AppModule` gives a `404`, even if
the controller is perfect.

### `src/sante/sante.controller.ts`

**Role.** Answer `GET /sante`.

```ts
import { Controller, Get } from '@nestjs/common';

// A controller translates an HTTP request into a code call.
// It does not contain business rules: here, the rule is deliberately trivial.
@Controller('sante')
export class SanteController {
  // GET /sante: the path comes from @Controller, the method comes from @Get.
  @Get()
  verifier(): { statut: string } {
    return { statut: 'ok' };
  }
}
```

**The important lines.**

1. `@Controller('sante')`: common prefix for all the routes of the controller.
2. `@Get()`: method called for `GET /sante`.
3. `return { statut: 'ok' }`: NestJS turns this object into JSON.
4. `: { statut: string }`: the return type is explicit, so the compiler checks
   the shape of the response.

**Remember.** The final path is the concatenation of the controller prefix and
the method path. `@Controller('sante')` + `@Get()` gives `/sante`.
`@Get('heure')` would give `/sante/heure`.

**Trap.** Two identical `@Get()` in the same controller create a duplicate route.
NestJS starts but the behavior is not the expected one.

### `src/sante/sante.controller.spec.ts`

**Role.** Unit test of the controller, without HTTP.

```ts
import { SanteController } from './sante.controller.js';

// Unit test: we test the controller alone, without HTTP and without Nest.
// It is fast, but it does not prove that the route is wired.
describe('SanteController', () => {
  it('retourne le statut ok', () => {
    const controleur = new SanteController();

    expect(controleur.verifier()).toEqual({ statut: 'ok' });
  });
});
```

**The important lines.**

1. `new SanteController()`: no dependency to inject, so direct instantiation is
   enough.
2. `expect(...).toEqual(...)`: compares the complete structure of the object.

**Remember.** A unit test checks an isolated rule. It does not replace an e2e
test: it does not prove that the route is wired.

**Trap.** A green unit test does not guarantee that `/sante` answers. That is
exactly why step 5 adds an e2e test.

### `test/sante.e2e-spec.ts`

**Role.** E2e test: mounts the real application and calls the HTTP route.

```ts
import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

// E2e test: the real application is mounted in memory, then called over HTTP.
// It proves that the route exists and that the module is properly wired.
describe('GET /sante (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('répond 200 avec {"statut":"ok"}', async () => {
    const reponse = await request(app.getHttpServer()).get('/sante');

    expect(reponse.status).toBe(200);
    expect(reponse.headers['content-type']).toContain('application/json');
    expect(reponse.body).toEqual({ statut: 'ok' });
  });

  it('renvoie 404 pour une route inconnue sous /sante', async () => {
    const reponse = await request(app.getHttpServer()).get(
      '/sante/route-inconnue',
    );

    expect(reponse.status).toBe(404);
  });
});
```

**The important lines.**

1. `Test.createTestingModule({ imports: [AppModule] })`: builds the full
   application, like `main.ts`, but without opening a network port.
2. `app.init()`: initializes the modules, controllers and services.
3. `request(app.getHttpServer()).get('/sante')`: `supertest` calls the route in
   memory. No separate server is needed.
4. `afterAll` closes the application to release resources.

**Remember.** An e2e test checks the HTTP contract: status code, headers and
body. It is the test that proves a user can really call the route.

**Trap.** If you forget `SanteModule` in `AppModule`, this test returns `404`.
This is deliberate: the test catches exactly the wiring error.

### `test/app.e2e-spec.ts`

**Role.** E2e test of the generated example. It checks that `GET /` answers
`Hello World!`. It is kept to show that a project can have several e2e tests,
each in its own file.

### `package.json`

**Role.** Describes the project, the scripts and the exact versions of the
dependencies.

The important scripts:

| Script | What it does |
|---|---|
| `npm run start:dev` | starts Nest in development mode with reload |
| `npm run build` | compiles TypeScript into `dist/` |
| `npm run lint` | analyzes the code with oxlint |
| `npm test` | runs the unit tests then the e2e tests |
| `npm run test:unit` | runs only the unit tests |
| `npm run test:e2e` | runs only the e2e tests |
| `npm run typecheck` | checks the types without producing files |

**Remember.** Versions are written without `^` or `latest`. It is a rule of the
foundation: a chapter must be reproducible.

**Trap.** Modifying `package.json` without regenerating `package-lock.json`
breaks `npm ci` in CI. After a dependency change, run `npm install`, then commit
both files together.

### `tsconfig.json` and `tsconfig.build.json`

**Role.** `tsconfig.json` configures TypeScript for the whole project;
`tsconfig.build.json` restricts the build to the `src/` folder.

Important points:

1. `module` and `moduleResolution` are `nodenext`: the project is in ESM, so the
   relative imports end with `.js`.
2. `experimentalDecorators` and `emitDecoratorMetadata` are enabled: NestJS relies
   on decorators (`@Controller`, `@Get`, `@Module`).
3. `strict` is enabled: TypeScript rejects dangerous implicit types.
4. `tsconfig.build.json` excludes `test/` and the `*.spec.ts` files from the
   production build.

**Trap.** If you remove `.js` from a relative import, the build may pass but Node
fails at startup with `ERR_MODULE_NOT_FOUND`.

### `vitest.config.ts` and `vitest.config.e2e.ts`

**Role.** Unit tests and e2e tests do not have the same scope.

1. `vitest.config.ts` only takes `src/**/*.spec.ts`.
2. `vitest.config.e2e.ts` only takes `test/**/*.e2e-spec.ts` and leaves more time
   to the hooks (`15 000 ms`).

**Remember.** Separating the two configurations lets you run the e2e tests only
when the complete application is needed.

### `.oxlintrc.json`, `.prettierrc` and CI

**Role.** Keep a homogeneous style and catch simple errors.

- oxlint checks the code. The `typescript/no-floating-promises` rule forbids
  forgetting `await` on a promise.
- Prettier formats the TypeScript files.
- `ci-locale.yml` runs `npm ci`, `npm run lint`, `npm test` and
  `npm run build` on Node 22, 24 and 26.

**Remember.** CI does nothing magic: it replays the commands you must run
locally.

### `.gitignore` and secrets

**Role.** Prevent committing `node_modules/`, `dist/`, logs and `.env` files.

This chapter does not need any secret variable. `PORT` is optional and has a
default value. No real `.env` file must be created or committed.

## 5. Common errors

| Symptom | Likely cause | Fix |
|---|---|---|
| `{"message":"Cannot GET /sante","error":"Not Found","statusCode":404}` | `SanteModule` is not in `imports` of `AppModule` | add `SanteModule` in `imports` |
| `Error: listen EADDRINUSE: address already in use :::3000` | another process is already listening on port 3000 | run with `PORT=3001 npm run start:dev` or stop the other process |
| `nest: command not found` | the Nest CLI is not installed or is not in the `PATH` | `npm install --global @nestjs/cli@12.0.15`, or use `npx @nestjs/cli@12.0.15` |
| `Error [ERR_MODULE_NOT_FOUND]: Cannot find module ...` | a relative import has no `.js` extension, or the path is wrong | write `./sante/sante.module.js` and check the path |
| `TS2307: Cannot find module './sante.controller.js'` | missing file, wrong folder or wrong case | check the file tree and the case of the name |
| `npm ci` fails with `npm ci can only install packages when your package.json and package-lock.json are in sync` | `package-lock.json` is missing or stale | run `npm install`, then commit `package.json` and `package-lock.json` |
| The e2e test returns `404` while the unit test passes | the module is not wired in `AppModule` | add `SanteModule` in `imports`, then rerun `npm test` |

### The `404` on a route that exists

This is the most frequent error of this chapter. The exact message is:

```json
{"message":"Cannot GET /sante","error":"Not Found","statusCode":404}
```

The cause is almost always the same: the module is not imported. Check
`src/app.module.ts`:

```ts
imports: [SanteModule],
```

Then restart the server and check:

```bash
curl -s http://localhost:3000/sante
```

You should get `{"statut":"ok"}`.

### Port 3000 is already in use

Message:

```text
Error: listen EADDRINUSE: address already in use :::3000
```

Two solutions:

```bash
PORT=3001 npm run start:dev
```

or stop the program using port 3000. To check that the new port answers:

```bash
curl -s http://localhost:3001/sante
```

### The import without `.js` in ESM

The project is in ESM mode (`"type": "module"`). A relative import must point to
the compiled file with its extension:

```ts
import { SanteModule } from './sante/sante.module.js';
```

If you write `'./sante/sante.module'`, TypeScript may compile, but Node fails at
startup with `ERR_MODULE_NOT_FOUND`. Then check with:

```bash
npm run start
```

## 6. Corrected exercise

### Statement

Add a route `GET /sante/heure` that returns the current time in ISO 8601 format:

```json
{ "heure": "2026-12-04T07:15:00.000Z" }
```

### Constraints

- [ ] the route must be tested in e2e;
- [ ] no new dependency;
- [ ] the controller stays thin: one return line, no heavy logic;
- [ ] the existing route `GET /sante` must keep working.

### Hint

`@Get('heure')` adds a segment after the `sante` prefix. To produce an ISO 8601
date, `new Date().toISOString()` is enough.

### Solution

`src/sante/sante.controller.ts`:

```ts
import { Controller, Get } from '@nestjs/common';

@Controller('sante')
export class SanteController {
  @Get()
  verifier(): { statut: string } {
    return { statut: 'ok' };
  }

  // A more specific route can coexist with the root route of the controller.
  // We return an ISO 8601 string, easy to parse on the client side.
  @Get('heure')
  heure(): { heure: string } {
    return { heure: new Date().toISOString() };
  }
}
```

`test/sante-heure.e2e-spec.ts`:

```ts
import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

describe('GET /sante/heure (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('renvoie une heure ISO 8601', async () => {
    const reponse = await request(app.getHttpServer()).get('/sante/heure');

    expect(reponse.status).toBe(200);
    expect(reponse.body.heure).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
    );
  });
});
```

### Verification

```bash
npm run test:e2e
```

Expected result: all the e2e tests pass, including the three existing tests. You
can also check by hand:

```bash
npm run start:dev
curl -s http://localhost:3000/sante/heure
```

Example of real output:

```json
{"heure":"2026-12-04T07:16:15.982Z"}
```

### What the exercise teaches

The path of a route is composed from the controller prefix and the method path.
Adding a route does not require a new module: as long as the controller is
already wired, the new method is discovered automatically by Nest. And an e2e
test checks the HTTP contract, not only the method.

## 7. Going further

- **NestJS — First steps** — <https://docs.nestjs.com/first-steps> — the official
  page that covers installation, structure and the first run.
- **NestJS — Controllers** — <https://docs.nestjs.com/controllers> — the
  `@Controller`, `@Get`, `@Post` decorators and path composition.
- **NestJS — Request lifecycle** — <https://docs.nestjs.com/faq/request-lifecycle>
  — the exact order of middleware, guards, interceptors, pipes, controller and
  filters, to understand the diagram in section 4.1.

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

**Previous step:** [NestJS from scratch — backend training](../README.md) · **Next step:** [A02 — Routes, parameters and request body](../A02-routes-parametres-corps/GUIDE.md)
<!-- parcours-nav-footer:end -->
