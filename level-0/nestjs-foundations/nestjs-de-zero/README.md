# NestJS from scratch — backend training

> Progressive training to learn the backend with NestJS, then design systems
> that hold up under load. Everything is original, under the MIT license, and
> built only from official documentation and free resources.

## In one sentence

We start from a first HTTP controller and arrive at a tested, secure API,
configured per environment and ready to be deployed. Each chapter is a
self-contained folder: you enter the folder, run it, read it, code it.

## Status

**Phase 0 complete**: the base is in place (index, chapter template, repository
template, pinned versions, ORM ADR, CI). Chapters **A1** to **A5** are
available: project A "Notebook" is complete and verified from clean folders. Each
chapter runs and tests on its own from its folder.
Chapters **B1**, **B2**, **B3**, **B4**, **B5**, **B6**, **B7**, **B8**,
**B9**, **B10**, **B11** and **B12** open project B: B1 applies the design
method from `design/C-10` and provides a verified NestJS skeleton; B2 wires
PostgreSQL, TypeORM, migrations, a repository and a seed; B3 adds account
creation, DTO validation, email uniqueness and Argon2id hashing; B4 installs the
response envelope, the serialization that strips the hash, the RFC 9457 error
format and pagination; B5 adds authentication from scratch with a server-side
session, an `HttpOnly` cookie, a NestJS guard, sign-out and login-attempt
limiting; B6 deepens unit tests with stubs, edge cases and coverage measured
against a threshold; B7 adds integration tests with a real database, migrations
applied at startup, data isolated per test, factories and full flows; B8 moves
configuration out of the code with `@nestjs/config`, `.env` files per
environment, a validation schema that prevents startup when a variable is
missing and secrets kept out of Git; B9 adds TypeORM one-to-many and many-to-many
relations, a migration for the link table, explicit loading without `eager` and
the fix for a measured N+1 problem; B10 adds two roles (`utilisateur`, `admin`),
a `@Roles` decorator, a roles guard, the ownership check on an item, `403`
refusals in RFC 9457 format and the list of accounts reserved for
administrators; B11 adds search, combinable filters, sorting, pagination after
filters, SQL aggregate statistics and indexes justified by `EXPLAIN`; B12 adds a
multi-stage Docker image, a `docker compose` with PostgreSQL, migrations applied
at deployment, a readiness probe `GET /sante/pret` and logs to standard output.
Bonus **C1** isolates the TypeScript useful for reading and writing these
chapters: types and interfaces, generics, decorators and metadata, classes and
injection, unions and narrowing, utility types, strict mode, DTOs and
`class-validator`. All have e2e or integration tests against a real database,
except C1, which is verified with strict `tsc` and Vitest. Bonus **C2** is
available: it is the full review exercise based on `projet-01`, the URL
shortener, rewritten with TypeORM, authentication, permissions, advanced
queries, Docker and three levels of tests.

## Who it is for

- You know how to open a terminal, create a folder and run a command.
- You have already seen some JavaScript or TypeScript. If not, bonus **C1**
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
cd A1-premier-controleur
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
    A["Project A<br/>Notebook<br/>A1 → A5"] --> C["Design<br/>C-1 → C-10"]
    C --> B["Project B<br/>Equipment lending<br/>B1 → B12"]
    B --> D["Bonus<br/>C1 TypeScript<br/>C2 review"]
```

### Project A — Notebook (the basics)

A small notes API to understand NestJS without getting lost in the database.

| Chapter | Concept | Planned folder | Status |
|---|---|---|---|
| A1 | Install, CLI, first controller, request lifecycle | `A1-premier-controleur` | available |
| A2 | Routes, parameters, request body | `A2-routes-parametres-corps` | available |
| A3 | Validation with DTOs and pipes | `A3-validation-dto-pipes` | available |
| A4 | Services and repositories, dependency injection | `A4-services-depot-injection` | available |
| A5 | Modules: splitting the code | `A5-modules-decoupage` | available |

### Phase 1b — Design before coding

This phase sits between project A and project B. It teaches how to write a
need, specifications, a data model, diagrams, a threat model and a test
strategy. Chapter B1 applies it right away.

| Module | Content |
|---|---|
| C-1 | Preliminary study: need, existing state, feasibility, risks |
| C-2 | Specifications: functional, constraints, acceptance criteria |
| C-3 | Merise: MCD, MLD, MPD, business rules |
| C-4 | UML and C4: use cases, classes, sequence, architecture |
| C-5 | Business modeling: DDD, event storming, contexts |
| C-6 | Choosing your database with a decision grid |
| C-7 | Security by design: STRIDE, OWASP, personal data |
| C-8 | Choosing your architecture and hosting |
| C-9 | Organization, splitting, estimation, test strategy |
| C-10 | Complete design dossier, applied to project B |

The deliverable of this phase is the `design/` folder, written in the working
repository next to `nestjs-de-zero`. Chapter B1 applies this dossier to project
B: it takes the needs, the business rules, the data model and the routes, then
generates a NestJS skeleton.

### Project B — Equipment lending between neighbors (the big project)

A realistic API: users, items, loans, permissions, tests with a real database
and a deployment.

| Chapter | Concept | Planned folder | Status |
|---|---|---|---|
| B1 | Design: needs, model, routes | `B1-conception` | available |
| B2 | Database, ORM, migrations | `B2-base-de-donnees-orm` | available |
| B3 | Users: creation, validation, hashing | `B3-utilisateurs` | available |
| B4 | Responses: serialization, interceptors, errors | `B4-reponses-serialisation` | available |
| B5 | Authentication: password, session, guard | `B5-authentification` | available |
| B6 | In-depth unit tests: stubs, edge cases, coverage | `B6-tests-unitaires` | available |
| B7 | Integration tests with a real database | `B7-tests-integration` | available |
| B8 | Configuration per environment | `B8-configuration` | available |
| B9 | Relations between entities | `B9-relations` | available |
| B10 | Permissions: admin and user | `B10-droits` | available |
| B11 | Advanced queries: search, statistics | `B11-requetes-avancees` | available |
| B12 | Going to production: Docker, deployment | `B12-mise-en-production` | available |

### Bonus

| Chapter | Concept | Planned folder | Status |
|---|---|---|---|
| C1 | TypeScript useful for NestJS | `C1-typescript-pour-nestjs` | available |
| C2 | Final review: the URL shortener | `C2-revision-raccourcisseur` | available |

## Repository organization

```text
nestjs-de-zero/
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
A1-premier-controleur/
  README.md                 goal and quick start
  GUIDE.md                  the complete chapter guide
  package.json              exact versions
  package-lock.json         dependency lock
  src/
  test/
  .github/workflows/ci.yml  copy of the repository template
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

1. after chapter A1, to validate the format;
2. after project A is complete;
3. before the public release of the training;
4. after step 0 of the atlas path;
5. before each capstone of the atlas.

A gate is not a formality: if an explanation is not clear, it is rewritten
before adding a chapter.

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
