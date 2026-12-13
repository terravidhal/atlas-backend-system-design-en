# C02 — Final review: the URL shortener

<!-- parcours-nav:start -->
> **You are here: step 39 of 47 in the path.** Block: TypeScript and review, chapter C02.
> **Difficulty: medium** — database or Docker.
<!-- parcours-nav:end -->

<!-- parcours-warning -->
> **Careful — heavier part.** This chapter uses Docker and PostgreSQL 18. Allow about 4 GB of free memory. On a weak machine, use GitHub Codespaces, or read without running Docker. Details: [docs/BEFORE-YOU-START.md](../../../docs/BEFORE-YOU-START.md).
<!-- /parcours-warning -->

> **Duration**: 12 to 18 h (this is a review project, not a discovery chapter) ·
> **Prerequisites**: A01 to A05, B01 to B12, C01, and reading
> [`projet-01`](../../projet-01/README.md) ·
> **Deliverable**: a complete NestJS URL shortener API, with accounts, sessions,
> permissions, search, migrations, Docker, and three levels of tests.

## 1. Objective

By the end of this chapter, you know how to, **on your own**:

- [ ] start from already-written specifications (`projet-01`) and derive the
      modules, the DTOs, and the data model;
- [ ] create a NestJS project that starts with `npm ci`;
- [ ] write TypeORM entities, one-to-many and many-to-many relations, and six
      versioned migrations;
- [ ] implement registration with Argon2id and login with an 8-hour server-side
      session;
- [ ] protect a route by session and a route by role;
- [ ] verify ownership of a resource and return `403` in RFC 9457 format;
- [ ] write a parameterized `LIKE` search, combinable filters, sorting,
      pagination, and SQL statistics;
- [ ] justify indexes with an `EXPLAIN` plan;
- [ ] build a multi-stage Docker image and a `docker compose` with PostgreSQL;
- [ ] compile and apply the migrations at deployment;
- [ ] expose a liveness probe and a readiness probe;
- [ ] write unit, integration, and e2e tests, and make them pass.

**Why this chapter exists.** Chapters A and B taught each building block
separately. Reciting a building block is not enough: you have to know how to
choose, assemble, and verify. C02 is the dress rehearsal before the atlas. The
subject is deliberately the same as project 1, already designed, so that the
effort goes into **building** rather than discovering the need.

**What we do not do yet.** No front-end, no cache, no message queue, no broker,
no Kubernetes, no TLS, no secrets manager, no PostgreSQL backup. C02 changes none
of the December 6, 2026 decisions.

```mermaid
flowchart LR
    P1["projet-01<br/>conception du raccourcisseur"] --> C02["C02<br/>API complète<br/>TypeORM, auth, droits,<br/>requêtes, Docker, tests"]
    B12["B12<br/>production"] --> C02
    C01["C01<br/>TypeScript"] --> C02
    C02 --> A0["Atlas N0<br/>mesure"]
```

**Decisions validated on December 6, 2026, kept unchanged.**

| Topic | Decision |
|---|---|
| Hashing | Argon2id, OWASP parameters from B03 |
| Session | 8-hour server-side session |
| Cookie | `HttpOnly`, `SameSite=Lax`, `Secure` in production |
| Rate limiting | 5 attempts per 15-minute window |
| Errors | RFC 9457, `application/problem+json` |
| ORM | TypeORM `1.1.4` |
| Compiler | TypeScript `6.0.3` |
| Schema | `synchronize: false`, versioned migrations |

**How to read this chapter.** The folder is the **complete worked solution**: it
runs on its own. First read the objective, the brief, and the tree. Then try to
redo the steps **without looking at** `src/`: open the files only when you are
stuck. Section 6 gives the self-assessment grid and explains where to find each
answer.

> **A particular starting point.** C01 is a TypeScript workshop with no
> application: it cannot serve as the base for an API. For C02, the starting
> point is therefore the [`projet-01`](../../projet-01/README.md) folder: its
> design, its contract, and its API in raw SQL. You do not copy its code: you
> rewrite the same need with TypeORM, authentication, and permissions. This is
> the only exception to "starting code = final code of the previous chapter",
> and it is imposed by the review brief.

## 2. Tree

```text
C02-revision-raccourcisseur/
  Dockerfile                            multi-stage image, non-privileged, healthcheck
  .dockerignore                         excludes node_modules, dist, .env, data
  docker-compose.yml                    PostgreSQL + API, ordering and hardening
  docker/
    entrypoint.sh                       applies migrations then starts Node
    healthcheck.mjs                     /sante/pret probe with fetch
  tsconfig.migrations.json              compiles migrations/ into dist/migrations
  migrations/
    1765000000000-CreerSchemaInitial.ts utilisateur, lien, clic, constraints
    1765000100000-AjouterEmailNormaliseUtilisateur.ts  lower(email) uniqueness
    1765000200000-AjouterSessionsEtTentatives.ts       sessions, attempts
    1765000300000-AjouterEtiquettesEtLiaisons.ts       many-to-many
    1765000400000-AjouterRolesAdminEtUtilisateur.ts    two roles
    1765000500000-AjouterIndexRechercheEtStatistiques.ts pg_trgm, indexes
  src/
    main.ts                             startup and graceful shutdown
    app.module.ts                       root module, route order
    config/
      application.ts                    pipes, interceptors, filter, log
      configuration.ts                  typed configuration
      database.config.ts                entities and migration paths
      data-source.ts                    DataSource for the CLI and the seed
      environnement.ts                  B08 variable validation
      validation.ts                     shared validation pipe
    common/
      erreurs/
        acces-refuse.ts                 403 RFC 9457
        erreur-champ.ts                 400 RFC 9457 with pointer
      filtres/filtre-exceptions-http.ts RFC 9457, including 410 and 503
      interception/                     response envelope and response time
      journalisation/                   access log on stdout
      serialisation/                    never a hash in a response
    base-de-donnees/
      base-de-donnees.module.ts         TypeORM connection
      entites/
        utilisateur.entity.ts           account, role, links
        lien.entity.ts                  link, owner, clicks, tags
        clic.entity.ts                  one redirect
        etiquette.entity.ts             tag and many-to-many back-reference
        session-utilisateur.entity.ts   server-side session
        tentative-connexion.entity.ts   failed login
    utilisateurs/                       registration, Argon2id, admin list
    auth/                               login, session, guards, cookies
    liens/
      liens.module.ts                   business module
      liens.controller.ts               /liens
      redirection.controller.ts         /{code}
      liens.service.ts                  use cases and permissions
      domain/
        code-court.ts                   format, reserved codes, generation
        url-originale.ts                URL validation
        expiration.ts                   future date
        lien.ts                         computed status
        depot-lien.ts                   repository contract
        url-courte.ts                   public base
        resultat-pagine.ts              page and total
      dto/                              creation, update, list
      infrastructure/
        depot-lien.typeorm.ts           SQL via TypeORM
    statistiques/                       SQL aggregates
    sante/                              liveness and readiness
    seed/                               demo data
  test/
    liens.e2e-spec.ts                   full HTTP journey
    auth.e2e-spec.ts                    session and rate limiting
    utilisateurs.e2e-spec.ts            accounts and serialization
    integration/
      parcours.integration-spec.ts      registration, link, redirect
      droits.integration-spec.ts        owner, admin, 403
      recherche-statistiques.integration-spec.ts  search, index, stats
    support/                            disposable PostgreSQL
  docs/                                 brief, model, API, ADR
  package.json                          exact versions and scripts
  package-lock.json                     dependency lock
  README.md                             quick start
  GUIDE.md                              this course
  LICENSE                               MIT license
```

Each line is commented. The files marked in `docs/` are not code: they explain
the choices.

## 3. The steps — 1 commit = 1 step

### Preparation

The baseline accepts Node `^22.22.3`, `^24.15.0`, or `>=26.0.0`. The verification
of this chapter used Node **24.22.1**.

```bash
node --version
npm --version
```

First read these `projet-01` documents:

- `docs/00-project.md`: the goal and the scope;
- `docs/01-requirements.md`: the routes and the expected errors;
- `docs/04-data-model.md`: the entities, constraints, and indexes;
- `docs/05-architecture.md`: the creation, redirect, and statistics flows.

The worked solution is already complete. The steps below show how to replay it
cleanly, with one commit per step. If you follow the folder as is, move on to
reading the files and the self-assessment grid.

### Steps table

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Read the brief and create the skeleton | `package.json`, `tsconfig.json`, `nest-cli.json` | `npm ci` | `chore(c2): initialize revision project` |
| 2 | Wire up PostgreSQL and TypeORM | `config/`, `base-de-donnees/`, migration 0001 | `npm run migration:run` | `feat(c2): add typeorm and initial schema` |
| 3 | Register an account | `utilisateurs/`, migration 0002 | `npm run test:unit` | `feat(c2): add argon2 user registration` |
| 4 | Log in and protect | `auth/`, migration 0003, session guard | `npm run test:integration` | `feat(c2): add server session authentication` |
| 5 | Add permissions | roles, `GardeRoles`, migration 0005 | `npm run test:integration` | `feat(c2): add roles and ownership checks` |
| 6 | Create the links module | `liens/`, `/{code}`, DTO | `npm run test:e2e` | `feat(c2): add short link creation and redirect` |
| 7 | Add tags | entities, migration 0004, many-to-many | `npm run test:integration` | `feat(c2): add many-to-many tags` |
| 8 | Search, filter, sort | list DTO, repository, statistics, migration 0006 | `npm run test:integration` | `feat(c2): add search filters and statistics` |
| 9 | Test with unit tests | `src/**/*.spec.ts` | `npm run test:cov` | `test(c2): cover services and controllers` |
| 10 | Test the integration | `test/integration/` | `npm run test:integration` | `test(c2): cover database workflows` |
| 11 | Test end to end | `test/*.e2e-spec.ts` | `npm run test:e2e` | `test(c2): cover http journeys` |
| 12 | Prepare the deployment | `Dockerfile`, `docker/`, Compose | `npm run build` | `feat(c2): add production image and probes` |
| 13 | Document and verify | `README.md`, `GUIDE.md`, `docs/` | `npm run lint && npm test && npm run build` | `docs(c2): write revision chapter` |

Rules for the table:

- one step = one understandable change;
- one verification command = one observable result;
- one commit = one step, with an English message;
- if a step breaks the project, split it in two.

### Detail of each step

#### Step 1 — Read the brief and create the skeleton

**Goal.** Get a NestJS project that installs on its own, without business rules.

**Command.**

```bash
npm ci
```

**What changes.** `package.json` pins NestJS 12, TypeORM 1.1.4, TypeScript
6.0.3, Vitest 5.1.2, and the test tools. `tsconfig.json` enables
`experimentalDecorators`, `emitDecoratorMetadata`, `strict`, and ESM mode
(`nodenext`).

**Verification.**

```bash
npm run typecheck
```

**Commit.**

```bash
git add package.json package-lock.json tsconfig.json nest-cli.json
git commit -m "chore(c2): initialize revision project"
```

#### Step 2 — Wire up PostgreSQL and TypeORM

**Goal.** Read the validated configuration, connect TypeORM, and create the
schema through migration.

**What changes.**

- `src/config/environnement.ts` validates `NODE_ENV`, `PORT`, `DATABASE_URL`,
  and `DATABASE_LOGGING`;
- `src/config/database.config.ts` declares the entities and
  `synchronize: false`;
- `migrations/1765000000000-CreerSchemaInitial.ts` creates `utilisateur`, `lien`,
  and `clic` with their constraints;
- `src/base-de-donnees/entites/` describes the three tables.

**Verification.**

```bash
cp .env.example .env
npm run db:start
npm run migration:run
npm run migration:show
```

**Commit.**

```bash
git add src/config src/base-de-donnees migrations
git commit -m "feat(c2): add typeorm and initial schema"
```

#### Step 3 — Register an account

**Goal.** Create an account with a unique email and a password hashed by
Argon2id.

**What changes.**

- `src/utilisateurs/dto/creer-utilisateur.dto.ts` validates the email, the name,
  and the password (minimum 12 characters);
- `src/utilisateurs/utilisateurs.service.ts` normalizes the email and hashes the
  password;
- `migrations/1765000100000-AjouterEmailNormaliseUtilisateur.ts` adds the unique
  `lower(email)` index.

**Verification.**

```bash
npm run test:unit
```

**Commit.**

```bash
git add src/utilisateurs migrations
git commit -m "feat(c2): add argon2 user registration"
```

#### Step 4 — Log in and protect

**Goal.** Open a server-side session, set a cookie, and reject a route without a
session.

**What changes.**

- `src/auth/auth.service.ts` verifies Argon2id, creates a random token, and
  stores only its SHA-256 hash;
- `src/auth/infrastructure/cookies.ts` applies `HttpOnly`, `SameSite=Lax`, and
  `Secure` in production;
- `src/auth/garde-session.ts` reads the cookie and fills `requete.sessionActive`;
- `migrations/1765000200000-AjouterSessionsEtTentatives.ts` creates the session
  and rate-limiting tables.

**Verification.**

```bash
npm run test:integration
```

**Commit.**

```bash
git add src/auth migrations
git commit -m "feat(c2): add server session authentication"
```

#### Step 5 — Add permissions

**Goal.** Distinguish `utilisateur` and `admin`, and check the owner of a link.

**What changes.**

- `src/utilisateurs/domain/role.ts` closes the list of roles;
- `src/auth/decorators/roles.decorator.ts` and `src/auth/garde-roles.ts`
  compose the role rule;
- `migrations/1765000400000-AjouterRolesAdminEtUtilisateur.ts` converts the old
  roles;
- `src/liens/liens.service.ts` rejects another owner with `403`.

**Verification.**

```bash
npm run test:integration
```

**Commit.**

```bash
git add src/auth src/utilisateurs src/liens migrations
git commit -m "feat(c2): add roles and ownership checks"
```

#### Step 6 — Create the links module

**Goal.** Create a short link, redirect, and count a click.

**What changes.**

- `src/liens/domain/code-court.ts` validates the format, rejects reserved codes,
  and generates eight Base36 characters;
- `src/liens/domain/url-originale.ts` and `expiration.ts` apply the rules;
- `src/liens/liens.service.ts` retries on a code collision and counts the click
  on a best-effort basis;
- `src/liens/redirection.controller.ts` responds `302` with `no-store`.

**Verification.**

```bash
npm run test:e2e
```

**Commit.**

```bash
git add src/liens
git commit -m "feat(c2): add short link creation and redirect"
```

#### Step 7 — Add tags

**Goal.** Link several tags to several links without `eager`.

**What changes.**

- `etiquette.entity.ts` and `lien.entity.ts` describe the relation;
- `migrations/1765000300000-AjouterEtiquettesEtLiaisons.ts` creates the join
  table;
- `depot-lien.typeorm.ts` loads the tags explicitly and creates the missing ones.

**Verification.**

```bash
npm run test:integration
```

**Commit.**

```bash
git add src/base-de-donnees src/liens migrations
git commit -m "feat(c2): add many-to-many tags"
```

#### Step 8 — Search, filter, sort

**Goal.** Answer a filtered page and statistics without loading the whole table.

**What changes.**

- `src/liens/dto/lister-liens.dto.ts` validates `q`, `statut`, `etiquette`, and
  `tri`;
- `depot-lien.typeorm.ts` combines a parameterized `LIKE`, filters, sorting, and
  pagination;
- `src/statistiques/` aggregates in SQL;
- `migrations/1765000500000-AjouterIndexRechercheEtStatistiques.ts` enables
  `pg_trgm` and creates the partial indexes.

**Verification.**

```bash
npm run test:integration
```

**Commit.**

```bash
git add src/liens src/statistiques migrations
git commit -m "feat(c2): add search filters and statistics"
```

#### Step 9 — Test with unit tests

**Goal.** Cover services, controllers, DTOs, and domain without a database.

**What changes.** Addition of `src/**/*.spec.ts`.

**Verification.**

```bash
npm run test:cov
```

**Commit.**

```bash
git add src
git commit -m "test(c2): cover services and controllers"
```

#### Step 10 — Test the integration

**Goal.** Prove the migrations, relations, permissions, and indexes against a
real PostgreSQL.

**What changes.** Addition of `test/integration/` and the `embedded-postgres`
support.

**Verification.**

```bash
npm run test:integration
```

**Commit.**

```bash
git add test
git commit -m "test(c2): cover database workflows"
```

#### Step 11 — Test end to end

**Goal.** Walk through the real HTTP routes, including cookies and redirects.

**What changes.** Addition of `test/liens.e2e-spec.ts`, in addition to the e2e
tests from B05 and B04 that are reused.

**Verification.**

```bash
npm run test:e2e
```

**Commit.**

```bash
git add test
git commit -m "test(c2): cover http journeys"
```

#### Step 12 — Prepare the deployment

**Goal.** Build a reproducible image and start PostgreSQL with the API.

**What changes.**

- `Dockerfile`: `construction` and `production` stages, `USER node`;
- `docker/entrypoint.sh`: compiled migrations then `exec node dist/main.js`;
- `docker/healthcheck.mjs`: `/sante/pret` probe with `fetch`;
- `docker-compose.yml`: `db` then `api`, `service_healthy`, read-only;
- `src/sante/sante.service.ts`: `SELECT 1` and `503` RFC 9457.

**Verification.**

```bash
npm run build
npm run typecheck
```

With Docker on an equipped machine:

```bash
docker build -t raccourcisseur:local .
docker compose up -d
curl -s http://localhost:3000/sante/pret
docker compose down
```

**Commit.**

```bash
git add Dockerfile .dockerignore docker-compose.yml docker src/sante
git commit -m "feat(c2): add production image and probes"
```

#### Step 13 — Document and verify

**Goal.** Make the chapter usable by someone who has not followed the previous
chapters.

**What changes.** `README.md`, `GUIDE.md`, `docs/`.

**Verification.**

```bash
npm run lint
npm test
npm run build
npm run typecheck
```

**Commit.**

```bash
git add README.md GUIDE.md docs
git commit -m "docs(c2): write revision chapter"
```

## 4. File-by-file explanation

### `src/liens/liens.service.ts`

**Role.** Orchestrate creation, read, update, delete, and redirect.

**The important lines.**

1. `creer` validates the URL and the expiration **before** touching the database.
2. A supplied alias gets only one attempt; a generated code gets five.
3. `estViolationUnicite` distinguishes a code collision from a real failure.
4. `verifierProprietaire` lets the owner and the `admin` through, and rejects the
   others with `403`.
5. `rediriger` computes the status on read, rejects `EXPIRE`/`SUPPRIME` with
   `410`, then counts the click in a `try/catch`.

**To remember.** The controller decides nothing: the permissions and rules are in
the service, and therefore testable without HTTP.

**Trap.** Putting the owner in the request body would let a client create a link
on someone else's behalf. It always comes from the session.

### `src/liens/infrastructure/depot-lien.typeorm.ts`

**Role.** Translate the domain contract into TypeORM queries.

**The important lines.**

1. `lister` loads `proprietaire` and `etiquettes` with `leftJoinAndSelect`: no
   `eager`, no N+1.
2. The tag filter uses a separate join (`etiquette_filtre`): the response keeps
   all the link's tags.
3. The search escapes `%`, `_`, and the backslash, then uses `ESCAPE`.
4. `skip`/`take` paginate **after** the filters.
5. `getManyAndCount` returns the page and the total in a single operation.

**To remember.** An index is useless if the query cannot use it: `lower(code)`
must match the `lower(code)` index.

**Trap.** Concatenating `q` into the SQL string opens an injection. The pattern
is always a parameter.

### `src/auth/auth.service.ts`

**Role.** Verify the password, limit attempts, and create the session.

**The important lines.**

1. The limit of 5 attempts is checked before Argon2id hashing.
2. An unknown email still spends the time of a dummy verification.
3. The failure message never distinguishes an unknown email, a wrong password, or
   a suspended account.
4. The random token is given back to the browser; only its SHA-256 hash is
   stored.
5. The session expires after 8 hours.

**To remember.** A server-side session can be revoked: deleting the row is
enough, even if the cookie was copied.

**Trap.** Storing the token in clear text in the database turns a database leak
into session theft.

### `src/auth/garde-session.ts` and `src/auth/garde-roles.ts`

**Role.** Decide whether a route can run.

**The important lines.**

1. `GardeSession` reads the cookie, validates the session in the database, and
   sets `requete.sessionActive`.
2. `GardeRoles` reads the `@Roles` metadata, first on the method then on the
   class.
3. A route without `@Roles` is not affected.
4. The two guards are ordered: session, then role.

**To remember.** `401` means "I don't know who you are"; `403` means "I know who
you are, but you don't have permission".

**Trap.** Swapping the guards makes a request without a session return `403`,
which is wrong and hard to diagnose.

### `src/base-de-donnees/entites/lien.entity.ts`

**Role.** Describe the `lien` table and its relations.

**The important lines.**

1. `@PrimaryGeneratedColumn('uuid')` makes the identifier unguessable.
2. `@ManyToOne` owns the `proprietaire_id` key.
3. `@OneToMany` describes the clicks without loading them by default.
4. `@ManyToMany` and `@JoinTable` describe `lien_etiquette`.
5. The `expire_le` and `supprime_le` dates remain nullable.

**To remember.** An entity describes persistence, not the HTTP response. The
controller chooses the public fields.

**Trap.** Using `eager: true` to avoid writing the joins loads useless relations
and can recreate an N+1.

### `src/statistiques/infrastructure/depot-statistiques.typeorm.ts`

**Role.** Compute the aggregates in SQL.

**The important lines.**

1. `COUNT(*)`, `MIN`, and `MAX` stay in the database.
2. `leftJoin` keeps an empty tag with a total of zero.
3. The visibility condition is in the join, not in the `where`.
4. The last seven days are computed with a parameterized date.

**To remember.** We never fetch all the rows to count in JavaScript.

**Trap.** Putting `lien.supprimeLe IS NULL` in the `where` turns the outer join
into an inner join and makes the empty tags disappear.

### `Dockerfile` and `docker/entrypoint.sh`

**Role.** Build the production image and apply the migrations.

**The important lines.**

1. The build installs all dependencies and compiles `src/` and `migrations/`.
2. The final image installs only the production dependencies.
3. `USER node` drops privileges; `HEALTHCHECK` calls `/sante/pret`.
4. The entrypoint applies the compiled migrations, then `exec node dist/main.js`.
5. `MIGRATIONS_AU_DEMARRAGE=false` allows the migrations to be delegated to a
   separate job.

**To remember.** The final image contains neither TypeScript, nor the NestJS CLI,
nor the test tools.

**Trap.** Without `exec`, `docker stop` sends the signal to the shell, not to
Node: Nest does not close its connections gracefully.

### `test/integration/recherche-statistiques.integration-spec.ts`

**Role.** Prove the advanced queries and the indexes against a real PostgreSQL.

**The important lines.**

1. The fixture covers active, expired, deleted, empty tags, and wildcards.
2. The tests check the search, the filters, the sorting, and the pagination.
3. The statistics are checked value by value.
4. 20,000 rows are inserted, then `VACUUM (ANALYZE)`.
5. `SET LOCAL enable_seqscan = off` forces the planner to show the indexes.

**To remember.** An index is justified by a plan, not by intuition.

**Trap.** Reading an `EXPLAIN` without realistic data proves nothing: the
planner chooses a sequential scan on a tiny table.

## 5. Common errors

| Symptom | Probable cause | Fix |
|---|---|---|
| `Nest can't resolve dependencies of the GardeSession` | `LiensModule` does not import `AuthModule` | add `AuthModule` to `imports` |
| `new row violates check constraint "lien_expire_apres_creation"` | creation date later than the expiration | provide an earlier creation date or a future expiration |
| `value too long for type character varying(12)` | code longer than 12 characters | use a code of 4 to 12 characters |
| `GET /liens` returns `200` instead of the expected `404` on `liens` | the list route exists before the redirect | test a reserved code without a route, such as `docs` |
| `Cannot set headers after they are sent` on a redirect | the interceptors write after `redirect` | use `passthrough` and ignore the envelope on `302` |
| `relation "lien" does not exist` | migrations not applied | `npm run migration:run` or `MIGRATIONS_AU_DEMARRAGE=true` |
| `password authentication failed` | malformed database URL | check `DATABASE_URL`, encode the special characters |
| `api` stays `unhealthy` | `/sante/pret` fails | `docker compose logs api` and status of `db` |
| `ECONNREFUSED db:5432` | the API starts before PostgreSQL | keep `condition: service_healthy` |
| `extension "pg_trgm" is not available` | extension missing | install `postgresql-contrib` or use `embedded-postgres` |
| `expected 200 to be 409` on a second `POST` | the alias was soft-deleted and stays reserved | use another code or check the status |
| `0 migrations are already loaded` | new database | normal: the six migrations will be applied |

### The real trap of the date constraint

The SQL constraint is:

```sql
CHECK (expire_le IS NULL OR expire_le > cree_le)
```

If you insert a past expiration while `cree_le` is `now()`, PostgreSQL rejects
the row. The seed therefore creates the expired link with an **earlier** creation
date:

```ts
creeLe: new Date('2025-12-01T00:00:00Z'),
expireLe: new Date('2026-01-01T00:00:00Z'),
```

This is a real error encountered while writing this chapter.

### The real trap of the `/:code` route

`GET /liens` is a list route. A short code named `liens` cannot be reserved by
the redirect, since the list wins. The reserved codes are mainly used for `api`,
`docs`, `sante`, `sessions`, `utilisateurs`, `etiquettes`, and `statistiques`.
The e2e test checks `docs` as a reserved code without a route.

### The real trap of interceptors on `302`

A controller that calls `reponse.redirect()` in direct mode sends the response
immediately. The global interceptors then run and still try to add a header:
Node raises `Cannot set headers after they are sent`. The worked solution uses
`@Res({ passthrough: true })` and the envelope ignores `302` responses.

## 6. Final exercise — prompt, grid, and solution

### 6.1 Prompt

Starting from the design of [`projet-01`](../../projet-01/README.md), write a
complete NestJS URL shortener API on your own. You must:

1. create a project that installs with `npm ci` and starts with
   `npm run start:dev`;
2. validate the configuration at startup and reject a missing variable;
3. create the `utilisateur`, `lien`, `clic`, `etiquette`, `session_utilisateur`,
   and `tentative_connexion` entities;
4. write six versioned migrations with `synchronize: false`;
5. implement registration with Argon2id and a case-insensitive unique email;
6. implement login, the 8-hour session, the `HttpOnly`/`SameSite=Lax` cookie,
   logout, and the limit of 5 attempts per 15 minutes;
7. protect the creation, update, and deletion of a link;
8. verify ownership and allow an administrator;
9. reserve the account list for administrators;
10. create `POST /liens`, `GET /liens`, `GET /liens/{id}`, `PATCH /liens/{id}`,
    `DELETE /liens/{id}`, and `GET /{code}`;
11. add many-to-many tags;
12. add the `q` search, the `statut` and `etiquette` filters, the
    `recent`/`ancien`/`code` sorting, pagination, and SQL statistics;
13. add indexes justified by an `EXPLAIN`;
14. return all errors in `application/problem+json`;
15. write unit, integration, and e2e tests;
16. write a multi-stage `Dockerfile`, a `docker compose`, and a `/sante/pret`
    probe.

### 6.2 Constraints

- [ ] No new npm dependency beyond those of B12.
- [ ] `npm run lint`, `npm run build`, `npm run typecheck`, and `npm test` pass.
- [ ] No real secret, no versioned `.env`.
- [ ] No decision of December 6, 2026 is changed.
- [ ] The controller stays thin; the rules are in the service or the domain.
- [ ] The domain is tested without NestJS or a database.
- [ ] The integration and e2e tests start a disposable PostgreSQL, without
      Docker.

### 6.3 Hints

- For the session, reread B05: the token goes into the cookie, the hash stays in
  the database.
- For permissions, reread B10: the guard checks the role, the service checks
  ownership.
- For the search, reread B11: parameterized `LIKE`, escaping of `%`, trigram
  index.
- For Docker, reread B12: two stages, `USER node`, `exec`, `service_healthy`.

### 6.4 Self-assessment grid

Count 1 point per checked box. The total is out of 20.

| # | Criterion | Points |
|---|---|---|
| 1 | `npm ci` then `npm run start:dev` starts without error | 1 |
| 2 | The configuration rejects a missing variable | 1 |
| 3 | Six migrations apply on a new database | 1 |
| 4 | `synchronize: false` is present | 1 |
| 5 | An account is created with an Argon2id hash | 1 |
| 6 | The email is unique ignoring case | 1 |
| 7 | Login sets an `HttpOnly`/`SameSite=Lax` cookie | 1 |
| 8 | The session lasts 8 hours | 1 |
| 9 | 5 failures return `429` | 1 |
| 10 | Creating a link requires a session | 1 |
| 11 | Another user receives `403` on update | 1 |
| 12 | An administrator can update another user's link | 1 |
| 13 | An expired or deleted link returns `410` | 1 |
| 14 | The redirect returns `302` and `no-store` | 1 |
| 15 | The search and filters combine | 1 |
| 16 | Pagination is computed after the filters | 1 |
| 17 | The statistics are aggregated in SQL | 1 |
| 18 | An `EXPLAIN` test shows at least one index | 1 |
| 19 | The unit, integration, and e2e tests pass | 1 |
| 20 | The `Dockerfile` has two stages and runs with `USER node` | 1 |

**Reading the score.**

- **18 to 20**: you are ready for the atlas.
- **14 to 17**: reread the chapters for the missed points, then redo only those
  parts.
- **Less than 14**: redo C02 by following the steps in order, without copying
  `src/`.

### 6.5 Solution

The complete worked solution is **this folder**. It starts with:

```bash
cp .env.example .env
npm ci
npm run db:start          # or docker compose up -d db
npm run migration:run
npm run seed
npm run start:dev
```

The answers are in:

| Topic | File |
|---|---|
| Skeleton and configuration | `package.json`, `src/config/` |
| Entities and relations | `src/base-de-donnees/entites/` |
| Migrations | `migrations/` |
| Registration and Argon2id | `src/utilisateurs/` |
| Session and cookies | `src/auth/` |
| Permissions and ownership | `src/auth/garde-roles.ts`, `src/liens/liens.service.ts` |
| Links module | `src/liens/` |
| Search and indexes | `src/liens/infrastructure/depot-lien.typeorm.ts`, migration `0006` |
| Statistics | `src/statistiques/` |
| Docker and probes | `Dockerfile`, `docker/`, `src/sante/` |
| Tests | `src/**/*.spec.ts`, `test/` |

Manual verification example:

```bash
# Create an account
curl -s -X POST http://localhost:3000/utilisateurs \
  -H 'Content-Type: application/json' \
  -d '{"email":"camille@exemple.test","nom":"Camille","mot_de_passe":"un-mot-de-passe-solide-2026"}'

# Log in and keep the cookie
curl -s -c /tmp/cookies.txt -X POST http://localhost:3000/sessions \
  -H 'Content-Type: application/json' \
  -d '{"email":"camille@exemple.test","mot_de_passe":"un-mot-de-passe-solide-2026"}'

# Create a link
curl -s -b /tmp/cookies.txt -X POST http://localhost:3000/liens \
  -H 'Content-Type: application/json' \
  -d '{"url_originale":"https://example.com/article","code":"monlien1","etiquettes":["equipe"]}'

# Redirect
curl -sI http://localhost:3000/monlien1
```

### 6.6 Verification

```bash
npm run lint
npm run build
npm run typecheck
npm test
npm run test:cov
```

Actual results of this folder, on December 7, 2026, with Node 24.22.1:

```text
npm ci              : 339 paquets, 2 vulnérabilités de sévérité basse
npm run lint        : OK, aucun avertissement
npm run build       : OK (application et migrations compilées)
npm run typecheck   : OK
npm test            : 37 fichiers / 250 tests unitaires
                      3 fichiers / 23 tests d'intégration
                      3 fichiers / 34 tests e2e
npm run test:cov    : 100 % statements (401/401)
                      92,47 % branches (209/226)
                      100 % functions (118/118)
                      100 % lines (398/398)
npm run migration:run:prod : 6 migrations trouvées, 6 appliquées
                              (PostgreSQL 18.7 jetable)
```

**Docker is not available in this environment.** `docker build` and
`docker compose up` remain to be replayed on an equipped machine; no Docker
output is invented. The integration and e2e tests use a disposable PostgreSQL
18.7 on port `55432`.

### 6.7 What the exercise teaches

Building an API is not about stacking chapters. You have to choose an order, keep
the decisions, verify each layer, and know what remains untested. This is exactly
the work the atlas asks for.

## 7. Going further

- **Relations | TypeORM** — <https://typeorm.io/docs/relations/relations> —
  relation options, `@JoinColumn`, `@JoinTable`, and `eager`.
- **PostgreSQL: Documentation: 18: Chapter 11. Indexes** —
  <https://www.postgresql.org/docs/18/indexes.html> — index types, partial
  indexes, and expression indexes.
- **Multi-stage builds** — <https://docs.docker.com/build/building/multi-stage/>
  — separate build and run, and copy only the useful artifact.

## 8. Exit checklist

- [ ] The folder starts on its own with `npm ci && npm run start:dev`.
- [ ] `cp .env.example .env` is enough to prepare a development machine.
- [ ] The six migrations are applied and `synchronize: false` remains true.
- [ ] `npm run build` compiles `dist/` and `dist/migrations/`.
- [ ] `GET /sante` returns `200` without depending on the database.
- [ ] `GET /sante/pret` returns `200` when PostgreSQL responds.
- [ ] `GET /sante/pret` returns `503` RFC 9457 when PostgreSQL is absent.
- [ ] The `Dockerfile` has two stages and ends with `USER node`.
- [ ] `.dockerignore` excludes `node_modules`, `dist`, and `.env` files.
- [ ] `docker-compose.yml` waits for `service_healthy` before starting the API.
- [ ] The API runs read-only, without capabilities and without new privileges.
- [ ] The logs go to stdout and contain neither cookie nor body.
- [ ] No real secret in the repository; only `.env.example` is versioned.
- [ ] `npm run lint` passes.
- [ ] `npm run test:unit` passes (37 files, 250 tests).
- [ ] `npm run test:cov` meets the `95 / 90 / 95 / 95` thresholds:
      statements 100%, branches 92.47%, functions 100%, lines 100%.
- [ ] `npm run test:integration` passes (3 files, 23 tests).
- [ ] `npm run test:e2e` passes (3 files, 34 tests).
- [ ] `npm test` passes (250 unit, 23 integration, 34 e2e).
- [ ] `npm run build` passes.
- [ ] `npm run typecheck` passes.
- [ ] Each step has its English commit if you replay the chapter.
- [ ] Each important file is explained.
- [ ] The common errors have a symptom, a cause, and a fix.
- [ ] The exercise has a prompt, a hint, a correction, and a verification.
- [ ] The versions are exact and `package-lock.json` is committed.
- [ ] No secret, no real `.env` file.
- [ ] The sources are cited and free.
- [ ] The validated decisions of B05, B08, B09, B10, B11, and B12 are kept.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [C01 — TypeScript useful for NestJS](../C01-typescript-pour-nestjs/GUIDE.md) · **Next step:** [Project 01 guide](../../projet-01/GUIDE.md)
<!-- parcours-nav-footer:end -->
