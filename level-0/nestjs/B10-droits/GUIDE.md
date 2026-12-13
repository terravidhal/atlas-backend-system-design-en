# B10 — Permissions: admin and user

<!-- parcours-nav:start -->
> **You are here: step 35 of 47 in the path.** Block: Project B « Equipment lending », chapter B10.
> **Difficulty: medium** — database or Docker.
<!-- parcours-nav:end -->

> **Duration**: 5 to 7 h · **Prerequisites**: B09 completed ·
> **Deliverable**: an API with two roles, a role guard, materials
> editable by their owner or an administrator, and `403` refusals
> in RFC 9457 format.

## 1. Objective

By the end of this chapter, you know how to:

- [ ] explain the difference between authentication and authorization;
- [ ] distinguish a `401` refusal from a `403` refusal;
- [ ] define two roles, `utilisateur` and `admin`, and protect them in the database;
- [ ] write a `@Roles(...)` decorator that sets metadata;
- [ ] write a guard that reads this metadata with `Reflector`;
- [ ] order `GardeSession` and `GardeRoles` in `@UseGuards`;
- [ ] verify that a resource actually belongs to the current user;
- [ ] let an administrator act on another account's resource;
- [ ] return a RFC 9457 `403` with `application/problem+json`;
- [ ] test refusals in unit and integration tests, not only successes;
- [ ] keep the 06/12 decisions unchanged.

**Why this chapter exists.** B05 knows who is speaking: a valid session, an
`HttpOnly` cookie, a current user. But any valid session can still modify any
material. A real API cannot settle for "logged in". It must answer two
questions:

1. **which level**? An ordinary account or an administrator?
2. **which row**? Does this material belong to the person requesting it?

B10 adds these two rules. It also shows how a permission refusal becomes a
stable response, readable by a client, without leaking information.

```mermaid
flowchart LR
    B08["B08<br/>configuration"] --> B09["B09<br/>relations<br/>N+1 fixed"]
    B09 --> B10["B10<br/>permissions<br/>roles, ownership, 403"]
    B10 --> B11["B11<br/>advanced<br/>queries"]
```

**What we do not do yet.** We do not create a `moderateur` role or a
fine-grained permission per action. We do not implement the loan routes. We do
not revoke sessions when an account is suspended. We do not add PostgreSQL
row-level security: the ownership rule lives in the service, and it is tested.
We do not change B05's security decisions.

**Decisions approved on December 6, 2026, kept unchanged.**

| Subject | Decision |
|---|---|
| Hashing | Argon2id, OWASP parameters already written in B03 |
| Session | 8-hour server-side session |
| Cookie | `HttpOnly`, `SameSite=Lax`, `Secure` in production |
| Rate limiting | 5 attempts per 15-minute window |
| Errors | RFC 9457, `application/problem+json` |
| ORM | TypeORM 1.1.4 |
| Compiler | TypeScript 6.0.3 |
| Schema | `synchronize: false`, versioned migrations |

**How to read this chapter.** The folder is already complete and runs on its
own. First read the objective and the file tree, then replay the steps. The
files `src/auth/garde-roles.ts`, `src/catalogue/catalogue.service.ts`, and
`test/integration/droits.integration-spec.ts` deserve a line-by-line reading.
The rest explains how the routes wire these rules.

## 2. File tree

```text
B10-droits/
  src/
    main.ts                             starts Nest and reads the configuration
    app.module.ts                       wires ConfigModule and the modules
    config/
      environnement.ts                  environments and validation
      configuration.ts                  configuration typed by domain
      database.config.ts                entities, migrations, synchronize: false
      data-source.ts                    DataSource for the CLI and the seed
      application.ts                    shared pipes, interceptors and filter
      validation.ts                     DTO validation pipe
    common/
      erreurs/acces-refuse.ts           NEW: builds an RFC 9457 403
      serialisation/utilisateur-reponse.ts  never a hash in a response
      interception/                     envelope and response time
      filtres/filtre-exceptions-http.ts single RFC 9457 format
    base-de-donnees/
      base-de-donnees.module.ts         TypeORM + ConfigService
      entites/
        utilisateur.entity.ts           typed role, default `utilisateur`
        materiel.entity.ts              owner, loans, categories
        emprunt.entity.ts               material and borrower
        categorie.entity.ts             inverse many-to-many
        session-utilisateur.entity.ts   server-side sessions
        tentative-connexion.entity.ts   failure counting
    utilisateurs/
      domain/
        role.ts                         NEW: ROLES, Role, estRole
        depot-utilisateur.ts            contract, including lister()
      infrastructure/
        depot-utilisateur.typeorm.ts    TypeORM adapter, including lister()
      dto/
        creer-utilisateur.dto.ts        account creation
        lister-utilisateurs.dto.ts      NEW: admin pagination
      utilisateurs.controller.ts        POST, GET /:id, GET admin
      utilisateurs.service.ts           creation, uniqueness, read, list
      utilisateurs.module.ts            forwardRef to AuthModule
    auth/
      decorators/roles.decorator.ts     NEW: @Roles(...)
      garde-roles.ts                    NEW: compares the role
      garde-session.ts                  checks cookie and session
      auth.controller.ts                POST/GET/DELETE /sessions
      auth.service.ts                   login, logout, validation
      domain/session.ts                 SessionActive, RequeteAuthentifiee,
                                        sessionDe
      dto/connexion.dto.ts              login body
      infrastructure/                   repositories, token, cookies
      auth.module.ts                    provides and exports the guards
    catalogue/
      catalogue.controller.ts           GET, POST, PATCH, DELETE
      catalogue.service.ts              pagination, 404, ownership permissions
      dto/
        pagination.dto.ts               validated page and size
        lister-materiels.dto.ts         filter by slug
        creer-materiel.dto.ts           NEW: POST body
        modifier-materiel.dto.ts        NEW: PATCH body
      domain/depot-materiel.ts          views, contract, management and writes
      infrastructure/
        depot-materiel.typeorm.ts       explicit loading, creation, removal
      catalogue.module.ts               imports AuthModule for the guard
    sante/                              GET /sante
    seed/
      donnees-demonstration.ts          idempotent seed, Morgan admin
      seed.ts                           npm run seed command
  migrations/
    1764850000000-CreerSchemaInitial.ts
    1764850100000-AjouterContraintesEtIndex.ts
    1764850200000-AjouterEmailNormaliseUtilisateur.ts
    1764850300000-AjouterSessionsEtTentatives.ts
    1764850400000-AjouterCategoriesEtLiaisons.ts
    1764850500000-AjouterRolesAdminEtUtilisateur.ts   NEW
  test/
    setup-environnement.ts              NODE_ENV=test + throwaway URL
    support/base-de-test.ts             starts a throwaway PostgreSQL
    base-de-donnees.e2e-spec.ts         e2e of the catalog and constraints
    utilisateurs.e2e-spec.ts            e2e of accounts
    auth.e2e-spec.ts                    e2e of authentication
    integration/
      catalogue-et-schema.integration-spec.ts
      connexion.integration-spec.ts
      droits.integration-spec.ts        NEW: roles, ownership, refusals
      erreurs-rfc9457.integration-spec.ts
      inscription.integration-spec.ts
      limite-essais.integration-spec.ts
      relations.integration-spec.ts
      support/
        contexte.ts                     starts up and cleans the tables
        fabriques.ts                    users, materials, categories
        http.ts                        reads the session cookie
        compteur-requetes.ts            TypeORM logger that counts
  docs/
    00-data-model.md             B10 model with roles
    11-permissions.md                        NEW: roles, ownership, 403
    adr/0005-permissions.md                  NEW: B10 decision
  scripts/postgres-embedded.mjs         option without Docker
  docker-compose.yml                    option with Docker
  .env.example                          development names and values
  openapi.yaml                          API contract, version 0.6.0
  vitest.config.ts                      unit tests and coverage
  vitest.config.integration.ts          integration tests + setup
  vitest.config.e2e.ts                  e2e tests + setup
  package.json                          exact versions
  package-lock.json                     dependency lock
  README.md                             quick start
  GUIDE.md                              this course
  LICENSE                               MIT license
```

The files marked `NEW` are the only additions compared with B09. The other
files were changed to wire the roles and ownership.

## 3. The steps — 1 commit = 1 step

### Preparation

The base supports Node `^22.22.3`, `^24.15.0`, or `>=26.0.0`. Node **26.14.0**
is recommended.

```bash
node --version
npm --version
```

We start from **B09's final code**. If you do not have it, copy the `B09-relations`
folder under the name `B10-droits`, without `node_modules`, `dist`, `coverage`,
`.pgdata`, or `.env`.

The delivered folder is already complete. The steps below show how to replay it
cleanly, with one commit per step if you wish. If you follow the folder as it
is, go straight to reading the files and the exercise.

### Steps table

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Start from B09 | the whole folder | `npm ci` | `chore(b10): initialize chapter from b9` |
| 2 | Add the two roles and the migration | `role.ts`, entity, migration `0006`, repository, seed, role tests | `npm run test:integration` | `feat(b10): add admin and user roles` |
| 3 | Add the decorator and the role guard | decorator, `garde-roles.ts`, `session.ts`, `auth.module.ts` | `npm run test:unit` | `feat(b10): add role guard` |
| 4 | Protect the catalog writes | DTO, domain, repository, service, controller | `npm run test:unit` | `feat(b10): enforce material ownership` |
| 5 | Reserve the account list for admins | DTO, repository, service, controller, `forwardRef` | `npm run test:unit` | `feat(b10): list users for admins` |
| 6 | Update the seed and cover refusals | seed, factories, integration tests | `npm test` | `test(b10): cover role and ownership refusals` |
| 7 | Write the documentation | `docs/11-*`, `docs/adr/0005-*`, `README.md`, `GUIDE.md`, `openapi.yaml` | `npm run lint && npm test && npm run build` | `docs(b10): add rights chapter guide` |
| 8 | Link the chapter into the curriculum | `../README.md`, `../docs/VERSIONS.md` | review | `docs: list b10 chapter and versions` |

Rules for the table:

- one step = one understandable change;
- one verification command = one observable result;
- one commit = one step, with a message in English;
- if a step breaks the project, it is split into two.

### Detail of each step

#### Step 1 — Start from B09

**Goal.** Get a project identical to the end of B09 that installs on its own.

**Command.**

```bash
npm ci
```

**What changes.** No new dependency. B10 reuses NestJS 12, TypeORM 1.1.4,
`@nestjs/config`, `class-validator`, and the testing tools from B09.

**Verification.**

```bash
npm test
```

B09's tests still pass. That is the starting point.

**Commit.**

```bash
git add B10-droits
git commit -m "chore(b10): initialize chapter from b9"
```

#### Step 2 — Add the two roles and the migration

**Goal.** Move from three old values to two clear roles, without breaking the
existing rows.

**What changes.**

- `src/utilisateurs/domain/role.ts` defines `ROLES`, `Role`, and `estRole`;
- `src/base-de-donnees/entites/utilisateur.entity.ts` types `role` with `Role`
  and defaults to `utilisateur`;
- `migrations/1764850500000-AjouterRolesAdminEtUtilisateur.ts` converts the old
  values, replaces the constraint and the default;
- `src/utilisateurs/domain/depot-utilisateur.ts` uses `Role` and adds `lister`;
- `src/utilisateurs/infrastructure/depot-utilisateur.typeorm.ts` implements
  `lister` and converts the `bigint` at the boundary;
- `src/seed/donnees-demonstration.ts` switches to `utilisateur` and `admin`;
- the factories and tests that wrote `membre` expect `utilisateur`;
- the `DepotUtilisateur` doubles implement `lister`;
- the schema test expects six migrations.

**Verification.**

```bash
npm run test:integration
```

The tests apply the six migrations in a throwaway database. With a local
database, you can also run:

```bash
npm run migration:run
npm run migration:show
```

The six migrations must be marked `[X]`.

**Commit.**

```bash
git add B10-droits
git commit -m "feat(b10): add admin and user roles"
```

#### Step 3 — Add the decorator and the role guard

**Goal.** Refuse a route when the session role does not match the rule set on
the route.

**What changes.**

- `src/auth/decorators/roles.decorator.ts` sets the `roles` metadata;
- `src/auth/garde-roles.ts` reads the metadata with `Reflector` and compares;
- `src/auth/domain/session.ts` exports `sessionDe` for protected controllers;
- `src/auth/auth.controller.ts` reuses `sessionDe`;
- `src/auth/auth.module.ts` provides and exports `GardeRoles`.

**Verification.**

```bash
npm run test:unit
```

The `GardeRoles` tests cover: a route with no rule, an empty rule, admin
accepted, user refused, missing session, method taking precedence over class,
and the `url` fallback path.

**Commit.**

```bash
git add B10-droits
git commit -m "feat(b10): add role guard"
```

#### Step 4 — Protect the catalog writes

**Goal.** Publish a material in the name of the session, then reserve
modification and removal for the owner or an administrator.

**What changes.**

- `src/catalogue/dto/creer-materiel.dto.ts` and
  `src/catalogue/dto/modifier-materiel.dto.ts`;
- `src/catalogue/domain/depot-materiel.ts` adds `MaterielGestion`,
  `NouveauMateriel`, `ChangementsMateriel`, and the write methods;
- `src/catalogue/infrastructure/depot-materiel.typeorm.ts` creates, modifies,
  masks, and reloads the relations;
- `src/catalogue/catalogue.service.ts` checks ownership before any write;
- `src/catalogue/catalogue.controller.ts` exposes `POST`, `PATCH`, and `DELETE`,
  all protected by `GardeSession`;
- `src/common/erreurs/acces-refuse.ts` builds the RFC 9457 `403`;
- `src/catalogue/catalogue.module.ts` imports `AuthModule`.

**Verification.**

```bash
npm run test:unit
```

The tests prove creation in the name of the session, modification by the owner,
the `403` refusal for another user, an admin's authorization, and the `404`
before any discussion of permission.

**Commit.**

```bash
git add B10-droits
git commit -m "feat(b10): enforce material ownership"
```

#### Step 5 — Reserve the account list for admins

**Goal.** Show a route that does not need ownership: only the role guard
decides.

**What changes.**

- `src/utilisateurs/dto/lister-utilisateurs.dto.ts` validates `page` and
  `taille`;
- `DepotUtilisateur.lister` and the TypeORM adapter paginate the views;
- `UtilisateursService.lister` forwards;
- `UtilisateursController` adds `GET /utilisateurs` with
  `@UseGuards(GardeSession, GardeRoles)` and `@Roles('admin')`;
- `UtilisateursModule` and `AuthModule` use `forwardRef` for their cycle.

**Verification.**

```bash
npm run test:unit
```

**Commit.**

```bash
git add B10-droits
git commit -m "feat(b10): list users for admins"
```

#### Step 6 — Update the seed and cover refusals

**Goal.** Provide a demo administrator and prove the refusals against a real
PostgreSQL.

**What changes.**

- `test/integration/droits.integration-spec.ts` covers the refusals.

**Verification.**

```bash
npm test
```

Actual results for the folder:

```text
26 fichiers / 196 tests unitaires
7 fichiers / 38 tests d'intégration
3 fichiers / 30 tests e2e
```

**Commit.**

```bash
git add B10-droits
git commit -m "test(b10): cover role and ownership refusals"
```

#### Step 7 — Write the documentation

**Goal.** Make the chapter usable by someone who has never written a NestJS
permission rule.

**What changes.** Creation of `docs/11-permissions.md` and
`docs/adr/0005-permissions.md`; updates to `docs/00-data-model.md`,
`docs/02-migrations.md`, `docs/03-seed.md`, `README.md`, `GUIDE.md`, and
`openapi.yaml`.

**Verification.**

```bash
npm run lint
npm test
npm run build
npm run typecheck
```

**Commit.**

```bash
git add B10-droits
git commit -m "docs(b10): add rights chapter guide"
```

#### Step 8 — Link the chapter into the curriculum

**Goal.** Update the curriculum index and the versions table.

**What changes.** The root `README.md` marks B10 as available;
`docs/VERSIONS.md` records the verification of B10.

**Commit.**

```bash
git add README.md docs/VERSIONS.md
git commit -m "docs: list b10 chapter and versions"
```

## 4. File-by-file explanation

### 4.1 The path of a protected request

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant GS as GardeSession
    participant GR as GardeRoles
    participant CT as CatalogueController
    participant S as CatalogueService
    participant D as DepotMaterielTypeOrm
    participant P as PostgreSQL

    C->>GS: PATCH /materiels/42 + session cookie
    GS->>P: read the session and the user
    alt session missing or expired
        GS-->>C: 401 application/problem+json
    else valid session
        GS->>GR: requete.sessionActive filled
        alt role missing or insufficient
            GR-->>C: 403 application/problem+json
        else authorized role
            GR->>CT: canActivate true
            CT->>S: modifierMateriel(42, utilisateur, dto)
            S->>D: trouverPourGestion(42)
            D->>P: SELECT id, proprietaire_id
            alt not owner and not admin
                S-->>CT: ForbiddenException 403
            else owner or admin
                S->>D: modifier(42, changements)
                D->>P: UPDATE then SELECT with relations
                D-->>S: MaterielVue
            end
            S-->>CT: MaterielVue
            CT-->>C: envelope { donnees, meta }
        end
    end
```

Two guards, two questions: "do you have a session?" then "is your role enough?".
Ownership, for its part, depends on the row: it is checked in the service.

### `src/utilisateurs/domain/role.ts`

**Purpose.** Define the two roles once.

**Key lines.**

1. `ROLES` is an `as const` array: the values are known at compile time;
2. `Role` is the union of the array values;
3. `estRole` checks a value coming from outside.

**Takeaway.** A role is a closed value. The database and TypeScript must say the
same thing.

**Pitfall.** Writing `role: string` everywhere lets `administrateur` or `Admin`
reach the database, which then refuses with a poorly readable SQL error.

### `src/base-de-donnees/entites/utilisateur.entity.ts`

**Purpose.** Describe the `role` column with the right type and the right
default.

**Key lines.**

1. `role!: Role` uses the domain type;
2. `default: 'utilisateur'` matches the default of migration `0006`;
3. the `CHECK` constraint stays in the migration, not in the entity.

**Takeaway.** `synchronize: false`: TypeORM does not change the database. The
entity describes the code, the migration describes the schema.

**Pitfall.** Changing the default in the entity without a migration leaves two
different truths. Here, both are aligned.

### `migrations/1764850500000-AjouterRolesAdminEtUtilisateur.ts`

**Purpose.** Convert the old values before applying the new constraint.

**Key lines.**

1. `DROP CONSTRAINT IF EXISTS utilisateur_role_check` removes the old rule;
2. `UPDATE ... SET role = 'utilisateur' WHERE role IN ('membre', 'moderateur')`
   prepares the rows;
3. `SET DEFAULT 'utilisateur'` changes the default;
4. `ADD CONSTRAINT utilisateur_role_cle CHECK (role IN ('utilisateur', 'admin'))`
   protects the database;
5. `down` restores `membre` as the default and restores the old list.

**Takeaway.** A data migration must come before the constraint that makes it
valid.

**Pitfall.** Adding the new constraint before converting the rows fails on
existing accounts.

### `src/auth/decorators/roles.decorator.ts`

**Purpose.** Attach the list of allowed roles to a route.

**Key lines.**

1. `ROLES_KEY` is the metadata key;
2. `SetMetadata` performs no check;
3. `Roles` receives a variable number of typed roles.

**Takeaway.** A decorator describes an intention; the guard applies it.

**Pitfall.** Believing a decorator blocks the request on its own: without a
guard, nothing happens.

### `src/auth/garde-roles.ts`

**Purpose.** Compare the session role with the route rule.

**Key lines.**

1. `getAllAndOverride` reads the method then the class;
2. a route with no rule, or with an empty rule, passes;
3. `requete.sessionActive?.utilisateur` comes from `GardeSession`;
4. without a session, the guard still refuses with a `403`;
5. `roles.includes(utilisateur.role)` decides;
6. `accesRefuse` builds the RFC 9457 error with the path.

**Takeaway.** `GardeRoles` does not check the cookie: it assumes `GardeSession`
has already run. The order in `@UseGuards` is a wiring rule.

**Pitfall.** Writing `@UseGuards(GardeRoles, GardeSession)`: the role guard sees
a request with no session and refuses everyone with `403`.

### `src/auth/domain/session.ts`

**Purpose.** Describe the session placed on the request and provide `sessionDe`.

**Key lines.**

1. `SessionActive` contains the token, the expiration, and the user;
2. `RequeteAuthentifiee` extends `Request` with an optional field;
3. `sessionDe` turns the absence into a clear error, only once.

**Takeaway.** A protected controller must not write `requete.sessionActive!`
everywhere.

**Pitfall.** Using `sessionDe` on a route without `GardeSession`: the error is
intentionally loud, because the wiring is wrong.

### `src/auth/auth.module.ts` and `src/utilisateurs/utilisateurs.module.ts`

**Purpose.** Make the guards available in the modules that protect routes.

**Key lines.**

1. `AuthModule` provides and exports `GardeSession` and `GardeRoles`;
2. `UtilisateursModule` imports `AuthModule` with `forwardRef`;
3. `AuthModule` imports `UtilisateursModule` with `forwardRef`;
4. `CatalogueModule` simply imports `AuthModule`.

**Takeaway.** A module cycle is declared on both sides with `forwardRef`.

**Pitfall.** Importing `AuthModule` on only one side leaves Nest unable to
resolve `GardeSession`.

### `src/common/erreurs/acces-refuse.ts`

**Purpose.** Build a `403` with the same shape as the other errors.

**Key lines.**

1. the type is dedicated: `https://exemple.test/problem/acces-refuse`;
2. `title` is always `Accès refusé`;
3. `detail` explains the refused action;
4. `instance` is added if the caller knows it;
5. the global filter completes the rest.

**Takeaway.** A permission refusal is not a technical error: it is a stable
business response.

**Pitfall.** Returning a `500` or free text breaks the client contract.

### `src/catalogue/catalogue.service.ts`

**Purpose.** Decide whether the user can create, modify, or remove a material.

**Key lines.**

1. `creerMateriel` takes the owner from the session, never from the DTO;
2. `verifierProprietaire` first loads `{ id, proprietaireId }`;
3. a missing resource gives `404`;
4. an `admin` role bypasses;
5. another user receives `accesRefuse`;
6. an empty modification body gives `400` after the permission check.

**Takeaway.** Order matters: we do not tell an intruder whether the resource
exists before checking their permission.

**Pitfall.** Putting the check in the controller: a future queue worker or a
script would bypass the rule.

### `src/catalogue/infrastructure/depot-materiel.typeorm.ts`

**Purpose.** Translate writes into queries without exposing entities.

**Key lines.**

1. `trouverPourGestion` does not filter `masque_le`: the owner also manages a
   masked item;
2. `creer` converts the owner to a string for the `bigint`;
3. `modifier` only passes the provided fields;
4. `supprimer` fills `masque_le` instead of deleting the row;
5. `chargerVue` reloads the relations to keep the same shape as a read.

**Takeaway.** A write returns the same view as a read. The client does not need
to know two shapes.

**Pitfall.** Physically deleting a row breaks past loans that reference it.

### `src/catalogue/dto/creer-materiel.dto.ts` and `modifier-materiel.dto.ts`

**Purpose.** Validate the body of writes.

**Key lines.**

1. `nom` is trimmed then bounded to 120 characters;
2. `etat` belongs to `neuf`, `bon`, `use`;
3. an empty description becomes `null`;
4. a description is bounded to 2000 characters;
5. all `PATCH` fields are optional;
6. the owner is never in the DTO.

**Takeaway.** A request body does not choose the owner of a resource.

**Pitfall.** Accepting `proprietaire_id` in the body would allow publishing an
item in someone else's name.

### `src/catalogue/catalogue.controller.ts`

**Purpose.** Expose the four write and read routes.

**Key lines.**

1. `@Post()` creates with `GardeSession`;
2. `@Patch(':id')` modifies with `GardeSession`;
3. `@Delete(':id')` removes and responds `204`;
4. each route calls `sessionDe` and passes `session.utilisateur`;
5. responses go through `versReponse`, never through the entity.

**Takeaway.** A protected route does not read the cookie itself: it receives the
already-validated session.

**Pitfall.** Declaring a static route like `GET /materiels/mes` after
`@Get(':id')` makes `mes` interpreted as an identifier.

### `src/utilisateurs/utilisateurs.controller.ts`

**Purpose.** Add the administration list.

**Key lines.**

1. `@UseGuards(GardeSession, GardeRoles)` in that order;
2. `@Roles('admin')` sets the rule;
3. the service returns `UtilisateurVue`, never `UtilisateurDetail`;
4. pagination is computed like the catalog's;
5. no hash can leak out, even by accident.

**Takeaway.** Some routes have no owner: the role is enough.

**Pitfall.** Reusing `trouverProfil` for the list would load each account's hash
for nothing.

### `src/utilisateurs/infrastructure/depot-utilisateur.typeorm.ts`

**Purpose.** Paginate accounts without the hash.

**Key lines.**

1. `findAndCount` returns the page and the total;
2. the sort is stable: `creeLe` then `id`;
3. `versVue` converts the `bigint` and omits the hash;
4. `skip` and `take` avoid loading the whole table.

**Takeaway.** An administration route remains a public route for the code: it
must limit what it loads.

**Pitfall.** Sorting only by date can change the order of two accounts created
in the same millisecond.

### `test/integration/droits.integration-spec.ts`

**Purpose.** Prove the roles, ownership, and refusals against a real
PostgreSQL.

**Key lines.**

1. `demarrerIntegration()` starts the database and applies the six migrations;
2. `connecter(email)` opens a real session and keeps the cookie;
3. the tests create accounts with `creerUtilisateur` and materials with
   `creerMateriel`;
4. an ordinary user receives `403` on another's resource;
5. the owner and the admin succeed;
6. the account list is refused with `403` to a user and accepted to an admin;
7. after a refusal, the data has not changed in the database.

**Takeaway.** A permissions test must check the refusal and the absence of side
effects, not only the HTTP code.

**Pitfall.** Testing only success does not prove the rule exists.

### `docs/11-permissions.md` and `docs/adr/0005-permissions.md`

**Purpose.** Deepen the concepts and keep the decision.

**Key lines.**

1. the note distinguishes `401` and `403`;
2. it explains the role, ownership, and guard order;
3. it describes the logical deletion;
4. the ADR compares the rule in the service, in the guard, and in the
   controller;
5. the ADR recalls that the 06/12 decisions do not change.

**Takeaway.** A permission rule must be written once, then respected by the
following chapters.

**Pitfall.** Adding a permission in the controller "to go fast" creates a second
truth.

## 5. Common errors

| Symptom | Probable cause | Fix |
|---|---|---|
| `403` on an admin route for an admin | `GardeRoles` runs before `GardeSession` | put `GardeSession` first in `@UseGuards` |
| `401` instead of `403` | missing session, not insufficient role | check the login first, then the role |
| `Nest can't resolve dependencies of GardeSession` | module without `AuthModule` | import `AuthModule` or `forwardRef` |
| `A circular dependency has been detected` | two modules import each other without `forwardRef` | use `forwardRef` on both sides |
| `GET /materiels/mes` returns `400` | static route after `:id` | declare the static route first |
| An intruder modifies a material | ownership not checked in the service | add `verifierProprietaire` |
| `violates check constraint "utilisateur_role_cle"` | `membre` role still present | apply migration `0006` |
| `invalid input syntax for type bigint` | identifier not converted to a string | `String(id)` at the repository boundary |
| The hash appears in the admin list | repository returns the raw entity | return `UtilisateurVue` |
| The empty modification passes | missing check in the service | refuse before the `UPDATE` |
| A deleted material stays visible | `masque_le` not filled | use `supprimer`, not `delete` |
| The cookie is not sent by `curl` | `-b` option forgotten | `curl -b cookies.txt` |
| The integration test stays blocked | port `55432` already in use | stop the other run |

### Why the guard order changes everything

If you write:

```ts
@UseGuards(GardeRoles, GardeSession)
```

`GardeRoles` runs first. It reads `requete.sessionActive`, which is still empty,
and refuses with `403` even a logged-in administrator. The fix is:

```ts
@UseGuards(GardeSession, GardeRoles)
```

`GardeSession` validates the cookie and sets the session; `GardeRoles` can then
compare the role. This is a real mistake encountered while writing.

### Seeing the real shape of a refusal

```bash
curl -s -b cookies.txt -X DELETE http://localhost:3000/materiels/2
```

With the cookie of a user who is not the owner:

```json
{
  "type": "https://exemple.test/problem/acces-refuse",
  "title": "Accès refusé",
  "status": 403,
  "detail": "Seul le propriétaire de ce matériel ou un administrateur peut effectuer cette action.",
  "instance": "/materiels/2"
}
```

The same path without a cookie returns `401` with the title
`Authentification requise`.

### Why `forwardRef` between two modules

`AuthModule` needs `UtilisateursModule` to read accounts and verify a password.
`UtilisateursModule` needs `AuthModule` to use `GardeSession` and `GardeRoles` on
`GET /utilisateurs`. The two imports form a cycle. Nest accepts this cycle if
both sides use `forwardRef`:

```ts
imports: [forwardRef(() => UtilisateursModule)]
```

```ts
imports: [forwardRef(() => AuthModule)]
```

Without that, startup fails with a circular dependency message.

## 6. Worked exercise

### Statement

Add a protected route `GET /materiels/mes` that lists **all** of the logged-in
user's materials, including those masked from the public catalog.

```text
GET /materiels/mes
```

- the route requires a valid session;
- it returns only the materials whose `proprietaire_id` is that of the session;
- a masked item (`masque_le` non-null) is included;
- the `proprietaire` and `categories` relations are loaded explicitly;
- a unit test and an integration test cover the result.

### Constraints

- [ ] `DepotMateriel` receives `listerPourUtilisateur(utilisateurId)`;
- [ ] the TypeORM adapter filters on `proprietaire_id` and loads the relations;
- [ ] `CatalogueService` exposes `listerMesMateriels(utilisateur)`;
- [ ] the controller uses `GardeSession` and `sessionDe`;
- [ ] the static route `mes` is declared **before** `@Get(':id')`;
- [ ] no new dependency;
- [ ] `npm run lint`, `npm test`, and `npm run build` pass.

### Hint

`versVue` expects the `proprietaire` and `categories` relations. Use
`this.depot.find({ where: { proprietaireId: String(utilisateurId) }, relations:
{ proprietaire: true, categories: true }, order: { creeLe: 'DESC', id: 'DESC'
} })`, then `map(versVue)`.

### Solution

**1. The repository contract.**

```ts
// src/catalogue/domain/depot-materiel.ts
export interface DepotMateriel {
  // ... existing methods
  listerPourUtilisateur(utilisateurId: number): Promise<MaterielVue[]>;
}
```

**2. The TypeORM adapter.**

```ts
// src/catalogue/infrastructure/depot-materiel.typeorm.ts
async listerPourUtilisateur(utilisateurId: number): Promise<MaterielVue[]> {
  // No filter on `masqueLe`: the owner also sees their items
  // removed from the public catalog.
  const lignes = await this.depot.find({
    where: { proprietaireId: String(utilisateurId) },
    relations: { proprietaire: true, categories: true },
    order: { creeLe: 'DESC', id: 'DESC' },
  });

  return lignes.map(versVue);
}
```

**3. The service.**

```ts
// src/catalogue/catalogue.service.ts
async listerMesMateriels(
  utilisateur: UtilisateurVue,
): Promise<MaterielVue[]> {
  return this.depot.listerPourUtilisateur(utilisateur.id);
}
```

**4. The controller.**

```ts
// src/catalogue/catalogue.controller.ts
@Get('mes')
@UseGuards(GardeSession)
async listerMes(
  @Req() requete: RequeteAuthentifiee,
): Promise<MaterielReponse[]> {
  const session = sessionDe(requete);

  return (await this.catalogue.listerMesMateriels(session.utilisateur)).map(
    versReponse,
  );
}
```

The `@Get('mes')` route must be declared before `@Get(':id')`. Otherwise Nest
tries to convert `mes` to a number with `ParseIntPipe` and responds `400`.

**5. The service unit test.**

```ts
// src/catalogue/catalogue.service.spec.ts
it('liste les matériels de l’utilisateur connecté', async () => {
  const depot = new DepotMaterielFake([
    perceuse,
    raclette, // belongs to another owner
  ]);
  const service = new CatalogueService(depot);
  depot.listerPourUtilisateur = async (utilisateurId) =>
    [
      { ...perceuse, proprietaireId: utilisateurId },
    ];

  const vue = await service.listerMesMateriels(
    utilisateur({ id: perceuse.proprietaireId }),
  );

  expect(vue).toHaveLength(1);
  expect(vue[0].nom).toBe('Perceuse');
});
```

**6. The integration test.**

```ts
// test/integration/droits.integration-spec.ts
it('liste tous ses matériels, y compris masqués', async () => {
  const proprietaire = await creerUtilisateur(contexte.base.dataSource, {
    email: 'proprietaire@exemple.test',
  });
  const autre = await creerUtilisateur(contexte.base.dataSource, {
    email: 'autre@exemple.test',
  });
  const visible = await creerMateriel(contexte.base.dataSource, {
    proprietaireId: proprietaire.id,
    nom: 'Perceuse',
  });
  const masque = await creerMateriel(contexte.base.dataSource, {
    proprietaireId: proprietaire.id,
    nom: 'Ancienne scie',
    masqueLe: new Date('2026-12-01T10:00:00Z'),
  });
  await creerMateriel(contexte.base.dataSource, {
    proprietaireId: autre.id,
    nom: 'Machine à raclette',
  });

  const reponse = await request(contexte.app.getHttpServer())
    .get('/materiels/mes')
    .set('Cookie', await connecter(proprietaire.email));

  expect(reponse.status).toBe(200);
  expect(reponse.body.donnees.map((materiel: { nom: string }) => materiel.nom))
    .toEqual(expect.arrayContaining(['Perceuse', 'Ancienne scie']));
  expect(reponse.body.donnees.map((materiel: { nom: string }) => materiel.nom))
    .not.toContain('Machine à raclette');
  expect(reponse.body.donnees).toHaveLength(2);
  expect(visible.id).toBeDefined();
  expect(masque.id).toBeDefined();
});
```

### Verification

```bash
npm run lint
npm test
npm run build
```

Expected result: everything passes, and `GET /materiels/mes` returns only the
logged-in person's items.

### What the exercise teaches

A protected route does not always need a role guard. When the resource is a
personal collection, the `proprietaire_id` filter comes from the session, never
from the URL. The static route must be declared before the parameterized route
to avoid a misleading `400`.

## 7. Going further

- **NestJS — Guards** — <https://docs.nestjs.com/guards> — a guard's lifecycle,
  metadata, `Reflector`, and the roles example.
- **NestJS — Authorization** — <https://docs.nestjs.com/security/authorization>
  — policies, row-by-row checks, and the difference between `401` and `403`.
- **OWASP — Authorization Cheat Sheet** —
  <https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html>
  — least privilege, deny by default, and rule tests.

## 8. Exit checklist

- [ ] The folder runs on its own with `npm ci && npm run start:dev`.
- [ ] `cp .env.example .env` is enough to prepare a development machine.
- [ ] The six migrations are applied and `synchronize: false` stays true.
- [ ] The roles in the database are only `utilisateur` and `admin`.
- [ ] `GET /utilisateurs` returns `401` without a session and `403` for an
      ordinary user.
- [ ] `GET /utilisateurs` returns the paginated list for an admin, without a
      hash.
- [ ] `POST /materiels` requires a session and uses the current user as owner.
- [ ] `PATCH /materiels/:id` and `DELETE /materiels/:id` refuse another user
      with `403`.
- [ ] The owner and an administrator succeed.
- [ ] Refusals come out as `application/problem+json`.
- [ ] `DELETE /materiels/:id` masks the record and the next read gives `404`.
- [ ] `npm run lint` passes.
- [ ] `npm run test:unit` passes (26 files, 196 tests).
- [ ] `npm run test:cov` meets the `95 / 90 / 95 / 95` thresholds: statements
      100%, branches 93.65%, functions 100%, lines 100%.
- [ ] `npm run test:integration` passes (7 files, 38 tests).
- [ ] `npm test` passes (196 unit, 38 integration, 30 e2e).
- [ ] `npm run build` passes.
- [ ] `npm run typecheck` passes.
- [ ] Each step has its English commit if you replay the chapter.
- [ ] Each important file is explained.
- [ ] The common errors have a symptom, a cause, and a fix.
- [ ] The exercise has a statement, a hint, a solution, and a verification.
- [ ] The versions are exact and `package-lock.json` is committed.
- [ ] No secret, no real `.env` file.
- [ ] No city or country name in the examples.
- [ ] The sources are cited and free.
- [ ] The approved decisions of B05, B08, and B09 are kept unchanged.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [B09 — Relations between entities](../B09-relations/GUIDE.md) · **Next step:** [B11 — Advanced queries](../B11-requetes-avancees/GUIDE.md)
<!-- parcours-nav-footer:end -->
