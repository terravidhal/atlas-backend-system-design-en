# B01 — Designing the « Equipment lending between neighbours » project

<!-- parcours-nav:start -->
> **You are here: step 26 of 47 in the path.** Block: Project B « Equipment lending », chapter B01.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Duration**: 6 to 8 h · **Prerequisites**: A01 to A05, then 01 to 10 ·
> **Deliverable**: a design dossier applied to project B, and a NestJS skeleton
> that responds on `GET /sante`.

## 1. Objective

By the end of this chapter, you can:

- [ ] apply the design method from 10 to a concrete project;
- [ ] write a project brief, needs and business rules;
- [ ] produce a data model for users, equipment and loans;
- [ ] describe the API routes in a table and in an OpenAPI contract;
- [ ] justify the technical choices, with their alternatives and rejections;
- [ ] distinguish an **assumption**, a **measurement** and a **proposed decision**;
- [ ] generate an empty NestJS skeleton, run it and prove health with a unit test
      and an e2e test.

**Why this chapter exists.** A backend does not start with `nest new`. It starts
with questions: who uses the system, which rules protect the data, which routes
exist, which database to choose, what we refuse to do. If we skip these
questions, we quickly code an answer to the wrong question.

Chapter B01 links the method (`design/01` to `10`) to the code. It produces the
documents that make chapters B02 to B12 possible, then creates the NestJS skeleton
that will host that code.

```mermaid
flowchart LR
    A["Project A<br/>Notebook<br/>A01 → A05"] --> C["Method<br/>01 → 10"]
    C --> B01["B01<br/>design dossier<br/>+ NestJS skeleton"]
    B01 --> B02["B02<br/>database,<br/>ORM, migrations"]
    B02 --> B03["B03 → B12<br/>business code"]
```

**What we do not do yet.** We do not connect PostgreSQL, we do not install
TypeORM, we do not write authentication and we do not implement the business
routes. B01 designs and prepares the ground. The database arrives in B02, the
accounts in B03, authentication in B05.

**How to read this chapter.** The folder is already ready: you can run it
immediately. First read the objectives and the tree, then replay the steps. The
documents in `docs/` are filled-in examples: read them, critique them and adapt
them to your own group of neighbours.

## 2. Tree

```text
B01-conception/
  src/
    main.ts                     entry point: creates the application and listens
    app.module.ts               root module: imports the health module
    sante/
      sante.module.ts           module that groups the health route
      sante.controller.ts       controller: GET /sante
      sante.controller.spec.ts  unit test of the controller
  test/
    sante.e2e-spec.ts           e2e test: boots the application and calls /sante
  docs/
    00-project.md               project brief, scope, risks
    01-requirements.md          actors, needs, business rules, errors
    02-data-model.md            entities, ER diagram, constraints, indexes
    03-api-routes.md            route table and important cases
    04-technical-choices.md     architecture, database, ORM, security, rejections
    05-local-postgresql.md      Docker Compose or embedded-postgres
    adr/
      README.md                 decision index
      0001-orm.md               TypeORM, proposed status
      0002-modular-monolith.md  architecture, proposed status
  openapi.yaml                  minimal API contract (OpenAPI 3.1)
  docker-compose.yml            local PostgreSQL, prepared for B02
  .env.example                  variable names, no secret values
  package.json                  exact versions and scripts
  package-lock.json             dependency lock (to be committed)
  tsconfig.json                 TypeScript configuration
  tsconfig.build.json           build configuration
  nest-cli.json                 Nest CLI configuration
  vitest.config.ts              unit test configuration
  vitest.config.e2e.ts          e2e test configuration
  .oxlintrc.json                lint rules
  .prettierrc                   formatting rules
  .gitignore                    files never to commit
  README.md                     quick start
  GUIDE.md                      this course
  LICENSE                       MIT license
  ci-locale.yml      automatic verification of the chapter
```

Every important file is explained in section 4. If a file is not explained, it
has no place in the chapter.

## 3. The steps — 1 commit = 1 step

### Preparation — install Node.js and the CLI

The base accepts Node `^22.22.3`, `^24.15.0` or `>=26.0.0`. Node **26.14.0** is
recommended.

```bash
node --version
npm --version
```

With `nvm`:

```bash
nvm install 26
nvm use 26
nvm alias default 26
```

Without `nvm`, install Node from the official page:
<https://nodejs.org/en/download>. The NestJS CLI is not needed to read this
chapter: the folder already contains its scripts. If you want to create it
yourself, use an exact version:

```bash
npm install --global @nestjs/cli@12.0.15
nest --version
```

### Step table

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Create the skeleton and pin the versions | `package.json`, `package-lock.json`, configuration | `npm ci` then `npm run start:dev` | `chore(b1): initialize chapter project` |
| 2 | Add the health controller | `src/sante/sante.controller.ts` | `curl /sante` returns `404` (normal) | `feat(b1): add health controller` |
| 3 | Wire the health module | `src/sante/sante.module.ts`, `src/app.module.ts` | `curl /sante` returns `200` | `feat(b1): register health module` |
| 4 | Test the controller with a unit test | `src/sante/sante.controller.spec.ts` | `npm run test:unit` | `test(b1): cover health controller` |
| 5 | Test the route with an e2e test | `test/sante.e2e-spec.ts` | `npm test` | `test(b1): cover health route` |
| 6 | Write the project brief and the requirements | `docs/00-project.md`, `docs/01-requirements.md` | consistency re-reading | `docs(b1): add project brief and requirements` |
| 7 | Write the data model | `docs/02-data-model.md` | each relation has a foreign key | `docs(b1): add data model` |
| 8 | Write the routes and the contract | `docs/03-api-routes.md`, `openapi.yaml` | the YAML parses | `docs(b1): add api routes and contract` |
| 9 | Write the technical choices and local PostgreSQL | `docs/04-technical-choices.md`, `docs/05-local-postgresql.md`, `docker-compose.yml`, `.env.example` | review of rejections and versions | `docs(b1): add technical decisions` |
| 10 | Write the ADRs | `docs/adr/README.md`, `docs/adr/0001-orm.md`, `docs/adr/0002-modular-monolith.md` | each decision has a status | `docs(b1): add architecture decision records` |
| 11 | Write the README and this guide | `README.md`, `GUIDE.md` | `npm run lint && npm test && npm run build` | `docs(b1): add chapter guide` |

Rules for the table:

- one step = one understandable change;
- one verification command = one observable result;
- one commit = one step, with a message in English;
- if a step breaks the project, split it in two.

### Detail of each step

#### Step 1 — Create the skeleton and pin the versions

**Goal.** Get a NestJS project that starts, with exact versions and a
reproducible dependency lock.

**Command.** From the root of the `level-0/nestjs` folder:

```bash
nest new b1-conception --package-manager npm --skip-git --strict --no-observe --skip-skills
```

The CLI lowercases the folder name, because npm requires lowercase package
names. The folder of this chapter is then renamed to `B01-conception`:

```bash
mv b1-conception B01-conception
```

The options used:

- `--package-manager npm`: uses npm and creates `package-lock.json`;
- `--skip-git`: does not create a second Git repository in the folder;
- `--strict`: enables TypeScript strict mode;
- `--no-observe`: does not connect the NestJS Observe telemetry service;
- `--skip-skills`: does not add the extra CLI helper files.

**What changes.** The generated `package.json` is replaced by a version with
**exact versions**: `@nestjs/core` `12.6.3`, `@nestjs/cli` `12.0.15`,
TypeScript `6.0.3`, Vitest `5.1.2`, etc. We remove the dependencies useless for
this chapter. We also remove the `AppController` / `AppService` example: the
skeleton must stay empty, with only the health route.

**Verification.**

```bash
cd B01-conception
npm ci
npm run start:dev
```

In a second terminal:

```bash
curl http://localhost:3000/sante
```

At this step, the response is `404`: the controller does not exist yet, or its
module is not wired. That is normal.

**Commit.**

```bash
git add B01-conception/package.json B01-conception/package-lock.json B01-conception/tsconfig.json B01-conception/tsconfig.build.json B01-conception/nest-cli.json B01-conception/vitest.config.ts B01-conception/vitest.config.e2e.ts B01-conception/.oxlintrc.json B01-conception/.prettierrc B01-conception/.gitignore B01-conception/.editorconfig B01-conception/.gitattributes B01-conception/.node-version B01-conception/LICENSE B01-conception/.github
git commit -m "chore(b1): initialize chapter project"
```

#### Step 2 — Add the health controller

**Goal.** Write a class that can respond to `GET /sante`.

**What changes.** Creation of `src/sante/sante.controller.ts`. The file is not
yet wired into the application: the route therefore does not exist yet.

**Verification.**

```bash
curl http://localhost:3000/sante
```

```json
{"message":"Cannot GET /sante","error":"Not Found","statusCode":404}
```

That is normal. A controller is only active if its module is imported by the
root module. That is the number one trap of this chapter.

**Commit.**

```bash
git add B01-conception/src/sante/sante.controller.ts
git commit -m "feat(b1): add health controller"
```

#### Step 3 — Wire the health module

**Goal.** Declare the controller in a module, then import that module in the root
module so Nest discovers it.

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
git add B01-conception/src/sante/sante.module.ts B01-conception/src/app.module.ts
git commit -m "feat(b1): register health module"
```

#### Step 4 — Test the controller with a unit test

**Goal.** Prove the behavior of the `verifier()` method without starting HTTP.

**What changes.** Creation of `src/sante/sante.controller.spec.ts`. The test
instantiates the controller directly: it is fast and isolated.

**Verification.**

```bash
npm run test:unit
```

```text
Test Files  1 passed (1)
     Tests  1 passed (1)
```

**Commit.**

```bash
git add B01-conception/src/sante/sante.controller.spec.ts
git commit -m "test(b1): cover health controller"
```

#### Step 5 — Test the route with an e2e test

**Goal.** Prove that the HTTP route really exists, that the module is wired and
that the response has the right code and the right body.

**What changes.** Creation of `test/sante.e2e-spec.ts`. The test boots the full
application with `Test.createTestingModule`, then uses `supertest` to call
`GET /sante`.

**Verification.**

```bash
npm test
```

```text
Test Files  1 passed (1)
     Tests  1 passed (1)      (unit tests)

Test Files  1 passed (1)
     Tests  2 passed (2)      (e2e tests)
```

**Commit.**

```bash
git add B01-conception/test/sante.e2e-spec.ts
git commit -m "test(b1): cover health route"
```

#### Step 6 — Write the project brief and the requirements

**Goal.** State the problem before the solution: who uses the system, what it
must do, what it must refuse, and within which limits.

**What changes.** Creation of `docs/00-project.md` and `docs/01-requirements.md`.

- The project brief fits on one page: goal, scope, out of scope, success
  criteria, risks.
- The requirements have stable identifiers: `F-xx` for functional, `RG-xx` for
  business rules, `E-xx` for error cases, `NF-xx` for non-functional.
- Each business rule states its protection: database constraint or test.
- Targets not yet measured are marked « to be defined after baseline ».

**Verification.** Re-read both documents and ask yourself these questions:

- does each actor have permissions and prohibitions?
- does each `F-xx` have a rule or a criterion?
- does each `RG-xx` have a protection?
- is no number presented as measured when it is in fact assumed?

**Commit.**

```bash
git add B01-conception/docs/00-project.md B01-conception/docs/01-requirements.md
git commit -m "docs(b1): add project brief and requirements"
```

#### Step 7 — Write the data model

**Goal.** Translate the business into three tables: `utilisateur`, `materiel`,
`emprunt`.

**What changes.** Creation of `docs/02-data-model.md`.

The document contains:

- an ER diagram in Mermaid;
- a data dictionary;
- the `UNIQUE`, `CHECK`, `FOREIGN KEY` constraints and the exclusion constraint
  that prevents two active loans from overlapping;
- the useful indexes;
- the migration plan;
- the deletion and retention rules.

**Verification.** Does each relation in the diagram correspond to a real foreign
key? Is each `RG-xx` rule protected by a constraint or by a test? Are the dates
consistent (`retour_prevu_le > debut_le`)?

**Commit.**

```bash
git add B01-conception/docs/02-data-model.md
git commit -m "docs(b1): add data model"
```

#### Step 8 — Write the routes and the contract

**Goal.** Describe the routes before coding them, with a happy case and an error
case for each.

**What changes.** Creation of `docs/03-api-routes.md` and `openapi.yaml`.

The route table gives the method, path, authentication, success code, error
codes and role. The OpenAPI contract reproduces these routes with input and
output schemas. Errors use `application/problem+json` (RFC 9457).

**Verification.** The YAML file must parse. With Python:

```bash
python3 -c "import yaml; yaml.safe_load(open('openapi.yaml')); print('YAML OK')"
```

Then check by eye:

- is each route in the table in `openapi.yaml`?
- does each route have at least one error case?
- are resource names plural?

**Commit.**

```bash
git add B01-conception/docs/03-api-routes.md B01-conception/openapi.yaml
git commit -m "docs(b1): add api routes and contract"
```

#### Step 9 — Write the technical choices and local PostgreSQL

**Goal.** Justify the structuring choices and prepare the database for chapter
B02, without wiring it now.

**What changes.** Creation of `docs/04-technical-choices.md`,
`docs/05-local-postgresql.md`, `docker-compose.yml`, `.env.example`, and update
of `.gitignore` to ignore `.pgdata/`.

The choices are written with the status **« proposed, to be validated by the decision-maker »**:
NestJS 12, PostgreSQL 18.7, TypeORM 1.1.4 (ADR-0001), modular monolith
(ADR-0002), server-side session and Argon2id later.

For local PostgreSQL, the document explains two options:

- **Docker Compose** if Docker is reachable;
- **`embedded-postgres@18.7.0-beta.19`** if Docker is not.

**Verification.** Check that the Compose file is readable:

```bash
docker compose config
```

If Docker is not installed, this command fails: that is fine, the document
explains option B. Also check that `.env.example` contains no real secret.

**Commit.**

```bash
git add B01-conception/docs/04-technical-choices.md B01-conception/docs/05-local-postgresql.md B01-conception/docker-compose.yml B01-conception/.env.example B01-conception/.gitignore
git commit -m "docs(b1): add technical decisions"
```

#### Step 10 — Write the ADRs

**Goal.** Keep a short record of each structuring decision, with its alternatives
and consequences.

**What changes.** Creation of `docs/adr/README.md`, `docs/adr/0001-orm.md` and
`docs/adr/0002-modular-monolith.md`.

Each ADR contains:

- a status: `proposed`, `accepted`, `superseded` or `abandoned`;
- the context and the problem;
- the decision;
- the alternatives and why they are not retained;
- the positive and negative consequences.

**Verification.** Does each structuring decision in `docs/04-technical-choices.md`
have an ADR or a justification? Is no ADR presented as already accepted for this
course?

**Commit.**

```bash
git add B01-conception/docs/adr
git commit -m "docs(b1): add architecture decision records"
```

#### Step 11 — Write the README and this guide

**Goal.** Make the chapter usable by someone who has never seen the project:
start in three commands, document index, common errors, exercise and checklist.

**What changes.** Creation of `README.md` and `GUIDE.md`.

**Verification.** The exit commands must pass:

```bash
npm run lint
npm test
npm run build
npm run typecheck
```

**Commit.**

```bash
git add B01-conception/README.md B01-conception/GUIDE.md
git commit -m "docs(b1): add chapter guide"
```

## 4. File-by-file explanation

### 4.1 The method path

B01 applies the 10 method in this order:

```mermaid
flowchart TD
    A["Need<br/>00 and 01"] --> B["Business rules<br/>01"]
    B --> C["Data model<br/>02"]
    C --> D["Routes and contract<br/>03 and openapi.yaml"]
    D --> E["Technical choices<br/>04 and ADR"]
    E --> F["NestJS skeleton<br/>src/"]
    F --> G["Health tests<br/>unit and e2e"]
```

We do not code a route before knowing which rule it applies, which data it
touches and which error format it returns.

### 4.2 The diagrams in the dossier

Diagrams do not decorate: each one answers a precise question. Three diagrams
are enough for B01.

**Use cases.** Who can do what?

```mermaid
flowchart LR
    V["Visitor"] --> UC1["Create an account"]
    U["User"] --> UC2["Publish equipment"]
    U --> UC3["Request a loan"]
    U --> UC4["Accept or refuse"]
    U --> UC5["Declare the return"]
    M["Moderator"] --> UC6["Suspend an account"]
    UC3 -.->|"include"| UC7["Check availability"]
    UC4 -.->|"include"| UC8["Check the owner"]
```

**Sequence — happy case.** How does a loan request proceed?

```mermaid
sequenceDiagram
    autonumber
    actor E as Borrower
    participant API as NestJS API
    participant S as Loan service
    participant DB as PostgreSQL
    E->>API: POST /emprunts {materiel_id, dates}
    API->>API: validate the body and the session
    API->>S: demanderEmprunt(...)
    S->>DB: look up the equipment and active loans
    DB-->>S: equipment available
    S->>DB: INSERT emprunt (en_attente)
    DB-->>S: ok
    S-->>API: loan created
    API-->>E: 201 Created
```

**Sequence — error case.** What happens if the dates are already taken?

```mermaid
sequenceDiagram
    autonumber
    actor E as Borrower
    participant API as NestJS API
    participant S as Loan service
    participant DB as PostgreSQL
    E->>API: POST /emprunts {dates already taken}
    API->>S: demanderEmprunt(...)
    S->>DB: INSERT emprunt
    DB-->>S: violation pas_de_chevauchement
    S-->>API: date conflict
    API-->>E: 409 Conflict + problem+json
```

**States of a loan.** Which transitions are allowed?

```mermaid
stateDiagram-v2
    [*] --> en_attente
    en_attente --> accepte: the lender accepts
    en_attente --> refuse: the lender refuses
    en_attente --> annule: the borrower cancels
    accepte --> en_cours: start of the loan
    accepte --> annule: cancellation before the start
    en_cours --> termine: return declared
    en_cours --> litige: report
    litige --> termine: resolution
    refuse --> [*]
    annule --> [*]
    termine --> [*]
```

**Rule.** An undrawn transition is forbidden. For example, a `termine` loan
never goes back to `en_cours`.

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
   graph of modules and controllers.
2. `app.listen(process.env.PORT ?? 3000)`: starts listening on HTTP. `??` picks
   `3000` if `PORT` is not defined.
3. `await bootstrap()`: runs the async function. Without `await`, an error at
   startup would not be properly surfaced.

**Remember.** `main.ts` contains no route. It starts the application.

**Trap.** In ESM, a relative import must end with `.js`, even if the source file
is `app.module.ts`.

### `src/app.module.ts`

**Role.** Root module. It declares the health module.

```ts
import { Module } from '@nestjs/common';
import { SanteModule } from './sante/sante.module.js';

// The root module is the starting point of the application.
// B01 is intentionally empty: no database, no business service.
@Module({
  imports: [SanteModule],
})
export class AppModule {}
```

**Remember.** A module is only active if it is imported here.

**Trap.** Adding `SanteController` directly in `AppModule` would work, but would
break the module boundary. We prefer one module per subject.

### `src/sante/sante.module.ts`

**Role.** Group the health controller in a dedicated module.

```ts
import { Module } from '@nestjs/common';
import { SanteController } from './sante.controller.js';

// A module groups what belongs together: here, the health controller.
@Module({
  controllers: [SanteController],
})
export class SanteModule {}
```

**Remember.** A module can be small. Its role is to make explicit what belongs
together.

**Trap.** Forgetting to import `SanteModule` in `AppModule` gives a `404`, even
if the controller is perfect.

### `src/sante/sante.controller.ts`

**Role.** Respond to `GET /sante`.

```ts
import { Controller, Get } from '@nestjs/common';

// A controller turns an HTTP request into a code call.
// This route contains no business rule: it proves that the server
// starts and responds.
@Controller('sante')
export class SanteController {
  // GET /sante: the path comes from @Controller, the method from @Get.
  @Get()
  verifier(): { statut: string } {
    return { statut: 'ok' };
  }
}
```

**The important lines.**

1. `@Controller('sante')`: common prefix to all routes of the controller.
2. `@Get()`: method called for `GET /sante`.
3. `return { statut: 'ok' }`: NestJS turns this object into JSON.

**Remember.** The final path is the concatenation of the controller prefix and
the method path.

**Trap.** Two identical `@Get()` in the same controller create a duplicate route.
NestJS starts, but the behavior is not the expected one.

### `src/sante/sante.controller.spec.ts`

**Role.** Unit test of the controller, without HTTP.

```ts
import { SanteController } from './sante.controller.js';

// Unit test: we test the controller alone, without HTTP and without Nest.
describe('SanteController', () => {
  it('retourne le statut ok', () => {
    const controleur = new SanteController();

    expect(controleur.verifier()).toEqual({ statut: 'ok' });
  });
});
```

**Remember.** A unit test verifies an isolated rule. It does not prove that the
route is wired.

**Trap.** A green unit test does not guarantee that `/sante` responds. That is
why step 5 adds an e2e test.

### `test/sante.e2e-spec.ts`

**Role.** E2E test: boots the real application and calls the HTTP route.

```ts
import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';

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

**Remember.** An e2e test verifies the HTTP contract: status code, headers and
body. It is the test that proves a user can really call the route.

**Trap.** If you forget `SanteModule` in `AppModule`, this test returns `404`.
That is intentional: the test catches exactly the wiring error.

### `docs/00-project.md` and `docs/01-requirements.md`

**Role.** Describe the problem, the actors, the needs and the rules before the
code.

In `01-requirements.md`, the identifiers are stable:

| Prefix | Meaning | Example |
|---|---|---|
| `F-xx` | functional requirement | `F-06` request a loan |
| `RG-xx` | business rule | `RG-03` no overlap |
| `E-xx` | error case | `E-05` date conflict |
| `NF-xx` | non-functional requirement | `NF-04` ASVS 2 security |
| `H-xx` | assumption | `H-01` number of users |
| `Q-xx` | open question | `Q-05` expiry of a request |

**Remember.** A rule protected neither by a constraint nor by a test is not a
rule: it is an intention.

**Trap.** Writing a number without a source. If you have not measured it, write
« assumption » or « to be defined after baseline ».

### `docs/02-data-model.md`

**Role.** Translate the business into tables, constraints and indexes.

```mermaid
erDiagram
    UTILISATEUR ||--o{ MATERIEL : "owns"
    UTILISATEUR ||--o{ EMPRUNT : "borrows"
    MATERIEL ||--o{ EMPRUNT : "concerns"
```

The three structuring rules:

1. `utilisateur.email` is `UNIQUE`: one account per email.
2. `emprunt` has a `CHECK (retour_prevu_le > debut_le)`: the dates are
   consistent.
3. `emprunt` has an `EXCLUDE` constraint: two active loans do not overlap on the
   same equipment.

**Remember.** A database constraint protects the data even if another program
writes to the database. A test protects the behavior of the API.

**Trap.** A simple `UNIQUE` on `materiel_id` would also forbid past loans. That
is why we use an exclusion constraint on a date range, with the `btree_gist`
extension.

### `docs/03-api-routes.md` and `openapi.yaml`

**Role.** Describe the routes, inputs, outputs and errors before coding.

The route table is for quick re-reading. The OpenAPI file serves as a precise
contract, reusable by tools and by tests.

**Remember.** A route without an error case is incomplete. `400`, `401`, `403`,
`404` and `409` must be planned when they make sense.

**Trap.** A badly indented YAML does not parse. Check with
`python3 -c "import yaml; yaml.safe_load(open('openapi.yaml'))"`.

### `docs/04-technical-choices.md`

**Role.** Justify the choices and write the rejections.

The important decisions:

- NestJS 12 for modules and dependency injection;
- PostgreSQL 18.7 for constraints and transactions;
- TypeORM 1.1.4, with `synchronize: false` and versioned migrations
  (ADR-0001, proposed status);
- modular monolith on one machine (ADR-0002, proposed status);
- server-side session and Argon2id for authentication, later.

**Remember.** A rejection is a decision. « No microservices for now » must have a
re-evaluation condition.

**Trap.** Choosing a technology because it is popular. Here, each choice answers
a project constraint.

### `docs/05-local-postgresql.md`, `docker-compose.yml` and `.env.example`

**Role.** Prepare local PostgreSQL for B02, without wiring it in B01.

- If Docker is reachable: `docker compose up -d`.
- Otherwise: `embedded-postgres@18.7.0-beta.19`, with a local Node script.

**Remember.** The `POSTGRES_PASSWORD` password in the Compose file is a
development value. A real secret never goes into the repository.

**Trap.** Running Docker Compose and `embedded-postgres` at the same time on port
`5432` causes `address already in use`.

### `docs/adr/0001-orm.md` and `docs/adr/0002-modular-monolith.md`

**Role.** Keep the record of the structuring decisions.

Each ADR is short: context, decision, alternatives, consequences. The status is
**proposed, to be validated by the decision-maker**.

**Remember.** A superseded ADR is never deleted. We write a new ADR that
references the old one.

**Trap.** Writing a decision as if it were already validated. The status must
stay honest.

### `package.json`

**Role.** Describes the project, the scripts and the exact versions of
dependencies.

The important scripts:

| Script | What it does |
|---|---|
| `npm run start:dev` | starts Nest in development mode with reload |
| `npm run build` | compiles TypeScript into `dist/` |
| `npm run lint` | analyzes the code with oxlint |
| `npm test` | runs unit tests then e2e tests |
| `npm run test:unit` | runs only unit tests |
| `npm run test:e2e` | runs only e2e tests |
| `npm run typecheck` | checks types without producing files |

**Remember.** Versions are written without `^` or `latest`.

**Trap.** Modifying `package.json` without regenerating `package-lock.json`
breaks `npm ci` in CI.

### `tsconfig.json` and `vitest.config.*`

**Role.** Configure TypeScript and the tests.

1. `module` and `moduleResolution` are `nodenext`: the project is in ESM, so
   relative imports end with `.js`.
2. `experimentalDecorators` and `emitDecoratorMetadata` are enabled: NestJS
   relies on decorators.
3. `vitest.config.ts` only picks `src/**/*.spec.ts`.
4. `vitest.config.e2e.ts` only picks `test/**/*.e2e-spec.ts`.

**Trap.** If you remove `.js` from a relative import, the build may pass but Node
fails at startup with `ERR_MODULE_NOT_FOUND`.

## 5. Common errors

| Symptom | Probable cause | Fix |
|---|---|---|
| `{"message":"Cannot GET /sante","error":"Not Found","statusCode":404}` | `SanteModule` is not in `imports` of `AppModule` | add `SanteModule` in `imports` |
| `Error: listen EADDRINUSE: address already in use :::3000` | another process is already listening on port 3000 | start with `PORT=3001 npm run start:dev` or stop the other process |
| `nest: command not found` | the Nest CLI is not installed or not in `PATH` | `npm install --global @nestjs/cli@12.0.15`, or use `npx @nestjs/cli@12.0.15` |
| `Error [ERR_MODULE_NOT_FOUND]: Cannot find module ...` | a relative import lacks the `.js` extension, or the path is wrong | write `./sante/sante.module.js` and check the path |
| `npm ci` fails with `package.json and package-lock.json are in sync` | the lock is missing or stale | run `npm install`, then commit both files |
| `yaml.scanner.ScannerError` | the `openapi.yaml` file is badly indented | fix the indentation, then rerun the parser |
| `permission denied while trying to connect to the Docker daemon` | Docker is not started or the user lacks permissions | start Docker, or use `embedded-postgres` |
| `bind: address already in use` on `5432` | another PostgreSQL is already listening | stop the other service or change the port |
| The e2e test returns `404` while the unit test passes | the module is not wired in `AppModule` | add `SanteModule` in `imports`, then rerun `npm test` |

### The `404` on a route that exists

This is the most frequent error. The exact message is:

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

You must get `{"statut":"ok"}`.

### Port 3000 is already in use

Message:

```text
Error: listen EADDRINUSE: address already in use :::3000
```

Two solutions:

```bash
PORT=3001 npm run start:dev
```

or stop the program using port 3000. To check that the new port responds:

```bash
curl -s http://localhost:3001/sante
```

### The import without `.js` in ESM

The project is in ESM mode (`"type": "module"`). A relative import must point to
the compiled file with its extension:

```ts
import { SanteModule } from './sante/sante.module.js';
```

If you write `'./sante/sante.module'`, TypeScript can compile, but Node fails at
startup with `ERR_MODULE_NOT_FOUND`.

### An OpenAPI YAML that does not parse

Typical message:

```text
yaml.scanner.ScannerError: mapping values are not allowed here
```

Cause: a value contains `:` without quotes, or the indentation is inconsistent.
Fix the indentation, then check:

```bash
python3 -c "import yaml; yaml.safe_load(open('openapi.yaml')); print('YAML OK')"
```

## 6. Worked exercise

### Statement

Add a business rule `RG-13`: **a loan cannot exceed a maximum duration set by the
configuration**. The exact duration is not yet decided: it becomes the open
question `Q-07` (already present in `01-requirements.md`).

Then propagate the rule throughout the dossier:

1. add `RG-13` in `docs/01-requirements.md`;
2. add an error case `E-11` « duration too long »;
3. add a story `US-09` and a criterion `A11`;
4. add a note in `docs/02-data-model.md`: the duration is checked by the
   application, because the value can change without a migration;
5. add a description in `openapi.yaml` on `POST /emprunts`;
6. update the traceability matrix.

### Constraints

- [ ] no city or country name;
- [ ] no invented number: the maximum duration is « to be decided »;
- [ ] the rule is **proposed, to be validated by the decision-maker**;
- [ ] the rule has a protection: application check + test;
- [ ] the OpenAPI contract remains valid;
- [ ] `npm run lint`, `npm test` and `npm run build` pass.

### Hint

Start with the rule. If you add a maximum duration, you must modify: the
requirement, the error case, the story, the acceptance criterion, the model note,
the OpenAPI description and the traceability matrix. This propagation work is
what makes a dossier coherent.

### Correction — extract

In `docs/01-requirements.md`, add:

```markdown
| RG-13 | a loan cannot exceed the maximum duration set by the configuration | avoid endless loans | application check + test |
```

Then, in the error cases table:

```markdown
| E-11 | loan duration too long | `400` + `application/problem+json` |
```

And in the stories:

```markdown
| US-09 | As a lender, I want a request that is too long to be refused, so as to keep a reasonable loan. | Should |
```

And in the criteria:

```markdown
| A11 | US-09 | duration beyond the maximum | 400 `problem+json` | e2e |
```

In `docs/02-data-model.md`, add a note:

```markdown
## Maximum duration of a loan

RG-13 is checked by the application, not by a `CHECK`: the maximum value can
change without a migration. A unit test verifies the invariant and an e2e test
verifies the `400` response.
```

In `openapi.yaml`, complete the description of `POST /emprunts`:

```yaml
    post:
      summary: "Request a loan"
      description: |
        The maximum duration is set by the configuration (RG-13).
        A duration that is too long returns 400 in problem+json format.
```

Finally, in the traceability matrix, add:

```markdown
| reasonable loan | F-06 | RG-13 | US-09 | A11 | e2e | ADR-0002 |
```

### Verification

```bash
python3 -c "import yaml; yaml.safe_load(open('openapi.yaml')); print('YAML OK')"
npm run lint
npm test
npm run build
```

Expected result: `YAML OK`, then all tests and the build pass.

### What the exercise teaches

A design dossier is not a collection of files: it is a **network of decisions
that answer each other**. Changing a rule forces you to touch several documents.
The traceability matrix is what makes these impacts visible before the code.

## 7. Going further

- **OpenAPI Specification 3.1.0** —
  <https://spec.openapis.org/oas/v3.1.0.html> — the reference for writing and
  re-reading `openapi.yaml`.
- **PostgreSQL — Constraints** —
  <https://www.postgresql.org/docs/current/ddl-constraints.html> — `CHECK`,
  `UNIQUE`, foreign keys and exclusion constraints.
- **OWASP ASVS 5.0.0** — <https://asvs.owasp.org/> — the security checklist that
  will be used from B03.

## 8. Exit checklist

- [ ] The dossier runs on its own with `npm ci && npm run start:dev`.
- [ ] `npm run lint` passes.
- [ ] `npm test` passes (unit and e2e tests).
- [ ] The e2e tests pass, because the chapter adds a route.
- [ ] `npm run build` passes.
- [ ] `npm run typecheck` passes.
- [ ] Each step has its commit in English.
- [ ] Each important file is explained.
- [ ] The common errors have a symptom, a cause and a fix.
- [ ] The exercise has a statement, a hint, a correction and a verification.
- [ ] The versions are exact and `package-lock.json` is committed.
- [ ] No secret, no real `.env` file.
- [ ] No city or country name in the examples.
- [ ] All decisions are « proposed, to be validated by the decision-maker ».
- [ ] The sources are cited and free.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [10 — Reservation and ticketing](../../exercices/10-ticketing-reservation.md) · **Next step:** [B02 — Database, ORM, and migrations](../B02-base-de-donnees-orm/GUIDE.md)
<!-- parcours-nav-footer:end -->
