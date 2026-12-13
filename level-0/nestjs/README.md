# NestJS from scratch — backend training

<!-- parcours-nav:start -->
> **You are here: step 1 of 47 in the path.** Entry to the NestJS course (steps 1 to 5 and 26 to 39). Step 1 of 47 is chapter A01, just after.
> **Difficulty: light to medium** — Node, then a database from B02.
<!-- parcours-nav:end -->

> Progressive training to learn the backend with NestJS, then design systems
> that hold up under load. Everything is original, under the MIT license, and
> built only from official documentation and free resources.

## In one sentence

We start from a first HTTP controller and arrive at a tested, secure API,
configured per environment and ready to be deployed. Each chapter is a
self-contained folder: you enter the folder, run it, read it, code it.

## This block in level 0

This folder is the **NestJS course** of level 0. It is read at step 1, then at
step 4 and step 5 of the official path.

The other practical blocks are separate:

- [design/](../design/README.md) — the design method, to read between project A
  and project B;
- [exercices/](../exercices/README.md) — ten system design exercises, to do
  after the method;
- [projet-01/](../projet-01/README.md) — the first complete project, to build
  after C02 or after B01 to B12.

The repository-root CI tests each chapter in a matrix job: Node read from its
`.node-version`, then `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`
and `npm run build`. The `ci-locale.yml` files inside the chapters are local
examples, not GitHub workflows.

## Status

**The foundation is in place** (index, chapter template, repository
template, pinned versions, ORM ADR, CI). Chapters **A01** to **A05** are
available: project A "Notebook" is complete and verified from clean folders. Each
chapter runs and tests on its own from its folder.
Chapters **B01**, **B02**, **B03**, **B04**, **B05**, **B06**, **B07**, **B08**,
**B09**, **B10**, **B11** and **B12** open project B: B01 applies the design
method from `design/10` and provides a verified NestJS skeleton; B02 wires
PostgreSQL, TypeORM, migrations, a repository and a seed; B03 adds account
creation, DTO validation, email uniqueness and Argon2id hashing; B04 installs the
response envelope, the serialization that strips the hash, the RFC 9457 error
format and pagination; B05 adds authentication from scratch with a server-side
session, an `HttpOnly` cookie, a NestJS guard, sign-out and login-attempt
limiting; B06 deepens unit tests with stubs, edge cases and coverage measured
against a threshold; B07 adds integration tests with a real database, migrations
applied at startup, data isolated per test, factories and full flows; B08 moves
configuration out of the code with `@nestjs/config`, `.env` files per
environment, a validation schema that prevents startup when a variable is
missing and secrets kept out of Git; B09 adds TypeORM one-to-many and many-to-many
relations, a migration for the link table, explicit loading without `eager` and
the fix for a measured N+1 problem; B10 adds two roles (`utilisateur`, `admin`),
a `@Roles` decorator, a roles guard, the ownership check on an item, `403`
refusals in RFC 9457 format and the list of accounts reserved for
administrators; B11 adds search, combinable filters, sorting, pagination after
filters, SQL aggregate statistics and indexes justified by `EXPLAIN`; B12 adds a
multi-stage Docker image, a `docker compose` with PostgreSQL, migrations applied
at deployment, a readiness probe `GET /sante/pret` and logs to standard output.
Bonus **C01** isolates the TypeScript useful for reading and writing these
chapters: types and interfaces, generics, decorators and metadata, classes and
injection, unions and narrowing, utility types, strict mode, DTOs and
`class-validator`. All have e2e or integration tests against a real database,
except C01, which is verified with strict `tsc` and Vitest. Bonus **C02** is
available: it is the full review exercise based on `projet-01`, the URL
shortener, rewritten with TypeORM, authentication, permissions, advanced
queries, Docker and three levels of tests.

## Who it is for

- You know how to open a terminal, create a folder and run a command.
- You have already seen some JavaScript or TypeScript. If not, bonus **C01**
  covers the TypeScript useful for NestJS.
- You want to learn the backend, not the front end. All the exercises are tested
  with `curl`, Bruno, Postman, unit tests or e2e tests.
- You have 12 to 15 hours per week. The training alone takes about 6 to 8 weeks;
  take the time to redo the exercises.

## What you will know how to do

At the end of the path:

- explain the lifecycle of a request in NestJS;
- write clean routes, DTOs, services and modules;
- model a PostgreSQL database with versioned migrations;
- hash a password, manage a session or a token, protect a route;
- write unit, integration and e2e tests;
- separate configuration from code and refuse to start if it is wrong;
- handle relations between entities and admin/user permissions;
- build advanced queries without letting business logic leak;
- prepare an application for Docker and production.

## How to follow

### 1. Install the tools

The recommended version is **Node.js 26 LTS**. The minimum accepted by the base
is detailed in [`docs/VERSIONS.md`](docs/VERSIONS.md).

```bash
node --version
npm --version
```

With `nvm`:

```bash
nvm install 26
nvm use 26
```

### 2. Choose a chapter

The chapters follow one another in order. The path table indicates the planned
folder, the concept and the deliverable. A chapter is never a simple excerpt: it
is a complete repository that runs on its own.

### 3. Work loop

For each chapter:

```bash
cd A01-premier-controleur
npm ci
npm run start:dev
```

In a second terminal:

```bash
curl http://localhost:3000/sante
```

Then, before moving on to the next chapter:

```bash
npm run lint
npm test
npm run build
```

Read [`CHAPTER-GUIDE.md`](CHAPTER-GUIDE.md): it gives the exact flow, the
"1 commit = 1 step" rule, the file-by-file explanation, the common errors, the
corrected exercise and the links to go further.

### 4. Recommended pace

| Moment | Action |
|---|---|
| Day 1 | Read the objective, run the chapter, get the first HTTP response |
| Day 2 | Redo the steps without looking, then the exercise |
| Day 3 | Reread the common errors, check lint, tests and build |
| End of chapter | Write one sentence: what you can do and what is still unclear |

Do not copy the code without reading it. The goal is not to have a repository
that works, it is to be able to rewrite it tomorrow.

## Path

```mermaid
flowchart LR
    A["Project A<br/>Notebook<br/>A01 → A05"] --> C["Design<br/>01 → 10"]
    C --> B["Project B<br/>Equipment lending<br/>B01 → B12"]
    B --> D["Bonus<br/>C01 TypeScript<br/>C02 review"]
```

### Project A — Notebook (the basics)

A small notes API to understand NestJS without getting lost in the database.

| Chapter | Concept | Planned folder | Status |
|---|---|---|---|
| A01 | Install, CLI, first controller, request lifecycle | `A01-premier-controleur` | available |
| A02 | Routes, parameters, request body | `A02-routes-parametres-corps` | available |
| A03 | Validation with DTOs and pipes | `A03-validation-dto-pipes` | available |
| A04 | Services and repositories, dependency injection | `A04-services-depot-injection` | available |
| A05 | Modules: splitting the code | `A05-modules-decoupage` | available |

### Phase 1b — Design before coding

This phase sits between project A and project B. It teaches how to write a
need, specifications, a data model, diagrams, a threat model and a test
strategy. Chapter B01 applies it right away.

| Module | Content |
|---|---|
| 01 | Preliminary study: need, existing state, feasibility, risks |
| 02 | Specifications: functional, constraints, acceptance criteria |
| 03 | Merise: MCD, MLD, MPD, business rules |
| 04 | UML and C4: use cases, classes, sequence, architecture |
| 05 | Business modeling: DDD, event storming, contexts |
| 06 | Choosing your database with a decision grid |
| 07 | Security by design: STRIDE, OWASP, personal data |
| 08 | Choosing your architecture and hosting |
| 09 | Organization, splitting, estimation, test strategy |
| 10 | Complete design dossier, applied to project B |

The deliverable of this phase is the `design/` folder, written in the working
repository next to `nestjs`. Chapter B01 applies this dossier to project
B: it takes the needs, the business rules, the data model and the routes, then
generates a NestJS skeleton.

### Project B — Equipment lending between neighbors (the big project)

A realistic API: users, items, loans, permissions, tests with a real database
and a deployment.

| Chapter | Concept | Planned folder | Status |
|---|---|---|---|
| B01 | Design: needs, model, routes | `B01-conception` | available |
| B02 | Database, ORM, migrations | `B02-base-de-donnees-orm` | available |
| B03 | Users: creation, validation, hashing | `B03-utilisateurs` | available |
| B04 | Responses: serialization, interceptors, errors | `B04-reponses-serialisation` | available |
| B05 | Authentication: password, session, guard | `B05-authentification` | available |
| B06 | In-depth unit tests: stubs, edge cases, coverage | `B06-tests-unitaires` | available |
| B07 | Integration tests with a real database | `B07-tests-integration` | available |
| B08 | Configuration per environment | `B08-configuration` | available |
| B09 | Relations between entities | `B09-relations` | available |
| B10 | Permissions: admin and user | `B10-droits` | available |
| B11 | Advanced queries: search, statistics | `B11-requetes-avancees` | available |
| B12 | Going to production: Docker, deployment | `B12-mise-en-production` | available |

### Bonus

| Chapter | Concept | Planned folder | Status |
|---|---|---|---|
| C01 | TypeScript useful for NestJS | `C01-typescript-pour-nestjs` | available |
| C02 | Final review: the URL shortener | `C02-revision-raccourcisseur` | available |

## Repository organization

```text
nestjs/
  README.md                 this file: the index and the path
  CHAPTER-GUIDE.md         the template each chapter must follow
  LICENSE                   MIT license
  .editorconfig             shared editing rules
  .node-version             recommended Node version
  .github/workflows/
    chapitres.yml           CI: lint, tests and build for each chapter
  docs/
    VERSIONS.md             pinned and verified versions
    adr/
      README.md             decision index
      0001-orm.md           TypeORM or Prisma choice for project B
  modele-depot/             files to copy to create a chapter
  scripts/
    lister-chapitres.mjs    discovers chapter folders for CI
```

Each chapter will follow this shape:

```text
A01-premier-controleur/
  README.md                 goal and quick start
  GUIDE.md                  the complete chapter guide
  package.json              exact versions
  package-lock.json         dependency lock
  src/
  test/
  ci-locale.yml  copy of the repository template
```

## The golden rule of the chapters

1. **One folder = one self-contained repository.** `npm ci && npm run start:dev`
   must work without reading another chapter.
2. **One commit = one step.** The message is in English, in the
   `type(scope): action` format.
3. **Every file is explained.** Its role, the important lines and the traps are
   in the chapter's `GUIDE.md`.
4. **The tests pass.** `npm test` is mandatory; e2e tests as soon as there are
   routes; `npm run lint` and `npm run build` green.
5. **The versions are pinned.** No `^` and no `latest` for the packages.
   The only allowed range is `engines.node`, because Node is provided by the
   machine and not by npm. The `package-lock.json` is committed.
6. **No secret in the repository.** The `.env` files are ignored;
   `.env.example` shows only the variable names.
7. **The sources are cited.** Official NestJS, TypeORM, PostgreSQL, MDN and RFC
   documentation. No text or code from a paid course.
8. **Comments are in English.** Technical identifiers stay readable and
   consistent; commit messages are in English.

## Versions and tools

The base uses NestJS 12, Node.js 26 LTS, TypeScript 6, Vitest 5, oxlint,
Prettier, TypeORM 1 and PostgreSQL. The exact numbers, the verification date
and the `npm view` commands are in [`docs/VERSIONS.md`](docs/VERSIONS.md).

The ORM choice is explained in
[`docs/adr/0001-orm.md`](docs/adr/0001-orm.md): TypeORM is retained for project
B, with versioned migrations and `synchronize: false`.

## Exit gates

The path is reviewed at specific moments before continuing:

1. after chapter A01, to validate the format;
2. after project A is complete;
3. before the public release of the training;
4. after step 0 of the atlas path;
5. before each capstone of the atlas.

A gate is not a formality: if an explanation is not clear, it is rewritten
before adding a chapter.

## Local rules

- All the identifiers present in the `.env.example` files are **local test
  values**. Never reuse them elsewhere.
- A real `.env` file stays ignored by Git. Only `.env.example` is versioned.
- The integration tests use a real PostgreSQL database, not a mock.
- No dependency on an external service is needed to follow the course.

## Verify a chapter

From the chapter folder:

```bash
npm ci
npm run lint
npm run typecheck
npm test
```

If a chapter provides a `docker-compose.yml`, you can start its local database
with `docker compose up -d`, then stop it with `docker compose down -v`.

## Sources

The explanations start from official documentation and free resources:

- NestJS — <https://docs.nestjs.com/first-steps>
- NestJS — databases: <https://docs.nestjs.com/techniques/database>
- NestJS — testing: <https://docs.nestjs.com/fundamentals/testing>
- NestJS — Prisma recipe: <https://docs.nestjs.com/recipes/prisma>
- TypeORM — <https://typeorm.io/>
- TypeORM 1.0 — <https://typeorm.io/blog/typeorm-1-0/>
- Prisma 7 — <https://www.prisma.io/blog/announcing-prisma-orm-7-0-0>
- PostgreSQL — <https://www.postgresql.org/docs/>
- MDN — <https://developer.mozilla.org/fr/>
- RFC 9457 (HTTP errors) — <https://www.rfc-editor.org/rfc/rfc9457.html>

Each chapter cites its own sources. The list of versions and reference links is
kept in [`docs/VERSIONS.md`](docs/VERSIONS.md) and in the ADRs. No paid course
is used.

## License

MIT. See [`LICENSE`](LICENSE).

<!-- parcours-nav-footer:start -->
---

**Start of the path.** · **Next step:** [A01 — Install NestJS and write a first controller](A01-premier-controleur/GUIDE.md)
<!-- parcours-nav-footer:end -->
