# Chapter B10 — Permissions: admin and user

This folder is a complete, self-contained NestJS project. It starts from the
final code of chapter B09: authentication, server-side session, validated
configuration, migrations, TypeORM relations, unit tests, integration tests, and
e2e tests. B10 adds two roles (`utilisateur`, `admin`), a role guard, ownership
of a resource, `403` refusals in RFC 9457 format, and tests for the refusals.

The step-by-step guide, the file explanations, the common errors, and the worked
exercise are in [`GUIDE.md`](GUIDE.md). The concepts of role, ownership, and
refusal are detailed in [`docs/11-permissions.md`](docs/11-permissions.md). The
choice of the two roles and of the check in the service is recorded in
[`docs/adr/0005-permissions.md`](docs/adr/0005-permissions.md).

## Objective

By the end of this chapter:

- we distinguish authentication (`401`) and authorization (`403`);
- we explain the two roles `utilisateur` and `admin`;
- we write a `@Roles(...)` decorator and a `GardeRoles` guard;
- we protect `GET /utilisateurs` with the admin role;
- we publish a material in the name of the logged-in user;
- we modify or remove a material only if we are the owner or an admin;
- refusals come out as `application/problem+json`, with a dedicated type;
- unit and integration tests prove the refusals, not only the successes;
- the 06/12 decisions stay unchanged.

## Prerequisites

- Node.js **22.22.3 or newer** (Node 26.14.0 is recommended).
- npm, provided with Node.js.
- Having followed chapter **B09**.
- No database is needed for `npm run test:unit`. The commands
  `npm run test:integration` and `npm test` start a throwaway PostgreSQL with
  `embedded-postgres`; Docker remains optional.

Check your version:

```bash
node --version
npm --version
```

## Quick start

### 1. Install

```bash
npm ci
```

B10 adds no dependency: it reuses NestJS 12, TypeORM 1.1.4, `@nestjs/config`,
and the testing tools already present since B08.

### 2. Prepare the local configuration

```bash
cp .env.example .env
```

The `.env` file is ignored by Git. Only `.env.example` is versioned, and it
contains only development values.

### 3. Start PostgreSQL

Option A, if Docker is accessible:

```bash
docker compose up -d
```

Option B, otherwise:

```bash
npm run db:start
```

### 4. Apply the migrations and the seed

```bash
npm run migration:run
npm run seed
```

The seed creates three categories and two roles: Camille and Alex are
`utilisateur`, Morgan is `admin`. All of them use the demo password
`demonstration-locale-2026`, reserved for a local database.

### 5. Start the API

```bash
npm run start:dev
```

In a second terminal, log in then publish a material:

```bash
curl -s -c cookies.txt -X POST http://localhost:3000/sessions \
  -H 'Content-Type: application/json' \
  -d '{"email":"camille@exemple.test","mot_de_passe":"demonstration-locale-2026"}'

curl -s -b cookies.txt -X POST http://localhost:3000/materiels \
  -H 'Content-Type: application/json' \
  -d '{"nom":"Scie circulaire","etat":"bon","description":"Avec sa lame."}'
```

The response is wrapped in `donnees` and `meta`, as since B04. The
`proprietaire_id` field holds Camille's identifier, even though the body does
not contain it.

A permission refusal looks like this:

```json
{
  "type": "https://exemple.test/problem/acces-refuse",
  "title": "Accès refusé",
  "status": 403,
  "detail": "Seul le propriétaire de ce matériel ou un administrateur peut effectuer cette action.",
  "instance": "/materiels/2"
}
```

### 6. Run the tests

```bash
npm run test:unit
npm run test:integration
npm run test:e2e
npm test
```

`npm test` runs, in order, the unit tests, the integration tests, and the e2e
tests.

## Routes

| Method | Route | Access | Response | Role |
|---|---|---|---|---|
| `GET` | `/sante` | public | envelope `{statut:"ok"}` | check that the API responds |
| `POST` | `/utilisateurs` | public | an account or `400`/`409` | create an account |
| `GET` | `/utilisateurs` | admin | a page of accounts or `401`/`403` | list the accounts |
| `GET` | `/utilisateurs/{id}` | public | an account or `400`/`404` | read an account |
| `POST` | `/sessions` | public | a session or `400`/`401`/`429` | log in |
| `GET` | `/sessions/moi` | session | the current session or `401` | protected route |
| `DELETE` | `/sessions` | session | `204` or `401` | log out |
| `GET` | `/materiels?page=&taille=&categorie=` | public | a page of materials | read the catalog |
| `GET` | `/materiels/{id}` | public | a record or `404` | read a record |
| `POST` | `/materiels` | session | the created material or `401` | publish a material |
| `PATCH` | `/materiels/{id}` | owner or admin | the modified material or `401`/`403`/`404` | modify |
| `DELETE` | `/materiels/{id}` | owner or admin | `204` or `401`/`403`/`404` | remove from the catalog |

## The two rules of B10

### Role

`@Roles('admin')` sets metadata. `GardeRoles` reads it with `Reflector` and
compares the role of `requete.sessionActive`. The guard runs after
`GardeSession`.

| Role | Permissions |
|---|---|
| `utilisateur` | publish, modify, and remove their own materials |
| `admin` | everything a user does, plus other accounts' materials and the account list |

### Ownership

The service loads only `{ id, proprietaireId }`, then applies:

```ts
if (utilisateur.role !== 'admin' &&
    materiel.proprietaireId !== utilisateur.id) {
  throw accesRefuse('Seul le propriétaire ... peut effectuer cette action.');
}
```

A user without permission receives `403`, not `401`: their session is valid, but
the business rule refuses the action. If the resource does not exist, the
response is `404` before any discussion of permission.

## Useful commands

| Command | What it does |
|---|---|
| `npm run start:dev` | starts Nest with reload |
| `npm run build` | compiles into `dist/` |
| `npm run lint` | analyzes the code |
| `npm test` | unit tests, then integration, then e2e |
| `npm run test:unit` | unit tests only |
| `npm run test:cov` | unit tests with coverage and thresholds |
| `npm run test:integration` | integration tests with a throwaway PostgreSQL |
| `npm run test:e2e` | e2e tests with a throwaway PostgreSQL |
| `npm run typecheck` | checks the types |
| `npm run migration:show` | shows the state of the migrations |
| `npm run migration:run` | applies the migrations |
| `npm run migration:revert` | reverts the last migration |
| `npm run migration:create` | creates an empty migration file |
| `npm run seed` | inserts the demo data |
| `npm run db:start` | starts `embedded-postgres` |
| `npm run db:stop` | stops the database started by `db:start` |

## Structure

```text
B10-droits/
  src/
    main.ts                             starts Nest and wires the configuration
    app.module.ts                       root module
    config/                             environments, configuration, base, validation
    common/
      erreurs/acces-refuse.ts           builds an RFC 9457 403
      filtres/filtre-exceptions-http.ts single error format
      interception/                     envelope and response time
      serialisation/                    never a hash in a response
    base-de-donnees/
      entites/
        utilisateur.entity.ts           typed role `Role`, default `utilisateur`
        materiel.entity.ts              owner, loans, categories
        emprunt.entity.ts               material and borrower
        categorie.entity.ts             inverse many-to-many
        session-utilisateur.entity.ts   server-side sessions
        tentative-connexion.entity.ts   failure counting
    utilisateurs/
      domain/role.ts                    ROLES, type Role, estRole
      domain/depot-utilisateur.ts       contract, including lister()
      infrastructure/                   TypeORM adapter, including lister()
      dto/lister-utilisateurs.dto.ts    administration pagination
      utilisateurs.controller.ts        POST, GET /:id and GET admin
      utilisateurs.service.ts           creation, uniqueness, read, list
    auth/
      decorators/roles.decorator.ts     @Roles(...)
      garde-roles.ts                    compares the session role
      garde-session.ts                  checks the cookie and the session
      auth.controller.ts                POST/GET/DELETE /sessions
      auth.service.ts                   login, logout, validation
      domain/session.ts                 SessionActive, sessionDe
      infrastructure/                   repositories, token, cookies
    catalogue/
      catalogue.controller.ts           GET, POST, PATCH, DELETE
      catalogue.service.ts              pagination, 404, ownership permissions
      dto/creer-materiel.dto.ts         POST body
      dto/modifier-materiel.dto.ts      PATCH body
      domain/depot-materiel.ts          views and contract, including management
      infrastructure/                   explicit loading, creation, removal
    seed/                               demo data + admin
  migrations/
    1764850000000-CreerSchemaInitial.ts
    1764850100000-AjouterContraintesEtIndex.ts
    1764850200000-AjouterEmailNormaliseUtilisateur.ts
    1764850300000-AjouterSessionsEtTentatives.ts
    1764850400000-AjouterCategoriesEtLiaisons.ts
    1764850500000-AjouterRolesAdminEtUtilisateur.ts   NEW
  test/
    base-de-donnees.e2e-spec.ts         catalog, migrations, constraints
    utilisateurs.e2e-spec.ts            accounts and serialization
    auth.e2e-spec.ts                    authentication
    integration/
      catalogue-et-schema.integration-spec.ts
      connexion.integration-spec.ts
      droits.integration-spec.ts        NEW: roles, ownership, refusals
      erreurs-rfc9457.integration-spec.ts
      inscription.integration-spec.ts
      limite-essais.integration-spec.ts
      relations.integration-spec.ts
      support/                          base, factories, context, counter
    support/base-de-test.ts             starts a throwaway PostgreSQL
    setup-environnement.ts              NODE_ENV=test + throwaway URL
  docs/
    00-data-model.md             B10 model and roles
    11-permissions.md                        NEW: roles, ownership, 403
    adr/0005-permissions.md                  NEW: B10 decision
  scripts/postgres-embedded.mjs         option B without Docker
  docker-compose.yml                    option A with Docker
  .env.example                          variable names, no secret value
  openapi.yaml                          API contract, version 0.6.0
```

## Versions

The versions are frozen and verified on December 6, 2026. B10 adds no
dependency.

| Tool or package | Version |
|---|---|
| Node.js recommended | `26.14.0` |
| Node.js used for verification | `24.22.1` |
| `@nestjs/core` | `12.6.3` |
| `typeorm` | `1.1.4` |
| `@nestjs/typeorm` | `12.0.3` |
| `pg` | `8.23.1` |
| `@nestjs/config` | `12.1.1` |
| `argon2` | `0.45.2` |
| `class-validator` | `0.15.1` |
| `class-transformer` | `0.5.1` |
| `tsx` | `4.23.15` |
| Vitest | `5.1.2` |
| PostgreSQL | `18.7` |
| `embedded-postgres` (local option) | `18.7.0-beta.19` |

The full list is in [`../docs/VERSIONS.md`](../docs/VERSIONS.md).

## Verification

Commands replayed in this folder, with Node **24.22.1**:

```text
npm ci              : 339 paquets, 2 vulnérabilités de sévérité basse
npm run lint        : OK
npm run test:unit   : 26 fichiers, 196 tests passés
npm run test:cov    : 100 % statements (317/317), 93,65 % branches (177/189),
                      100 % functions (94/94), 100 % lines (315/315)
npm run test:integration : 7 fichiers, 38 tests passés
npm run test:e2e    : 3 fichiers, 30 tests passés
npm test            : 26 fichiers / 196 tests unitaires,
                      7 fichiers / 38 tests d'intégration,
                      3 fichiers / 30 tests e2e
npm run build       : OK
npm run typecheck   : OK
```

The integration and e2e tests use a throwaway PostgreSQL 18.7 started by
`embedded-postgres` on port `55432`. Docker is not necessary.

The B10 tests cover:

- the `GardeRoles` guard: route with no rule, empty role, admin accepted, user
  refused, missing session, method > class precedence, fallback `url`;
- creation of a material in the name of the session;
- modification and removal by the owner;
- the `403` refusal for another user;
- an administrator's authorization on another's resource;
- the account list reserved for admins, without a hash;
- the creation, modification, and pagination DTOs;
- migration `0006` and the six applied migrations.

## Decisions

- Only two roles: `utilisateur` and `admin`. Migration `0006` converts `membre`
  and `moderateur`.
- `@Roles(...)` sets metadata; `GardeRoles` reads it with `Reflector`.
- `GardeSession` runs before `GardeRoles` in `@UseGuards`.
- Ownership is checked in `CatalogueService`, with a minimal view
  `{ id, proprietaireId }`.
- An administrator bypasses ownership; an ordinary user does not.
- Permission refusals are RFC 9457 `403`s with the type
  `https://exemple.test/problem/acces-refuse`.
- `DELETE /materiels/:id` is a logical deletion (`masque_le`).
- `GET /utilisateurs` is reserved for admins and never returns the hash.
- `UtilisateursModule` and `AuthModule` use `forwardRef` for their cycle.
- The 06/12 decisions stay unchanged: Argon2id, 8-hour session,
  `HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15 minutes, RFC 9457,
  TypeORM 1.1.4, TypeScript 6.0.3, and `synchronize: false`.

## What B10 does not do

- No `moderateur` role or fine-grained permission per action.
- No loan route: requests, acceptances, and returns are still to come.
- No session revocation when an account is suspended.
- No audit log of administration actions.
- No ownership check at the SQL level (row-level security): the rule is in the
  service, tested.
- No change to B05's security thresholds.

## Sources

Consulted on December 6, 2026.

- NestJS — Guards: <https://docs.nestjs.com/guards>
- NestJS — Authorization: <https://docs.nestjs.com/security/authorization>
- NestJS — Circular dependency:
  <https://docs.nestjs.com/fundamentals/circular-dependency>
- OWASP — Authorization Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html>
- OWASP ASVS 5.0.0: <https://asvs.owasp.org/>
- RFC 9457 — Problem Details for HTTP APIs:
  <https://www.rfc-editor.org/rfc/rfc9457.html>
- MDN — 403 Forbidden:
  <https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403>
- PostgreSQL 18 — `ALTER TABLE`:
  <https://www.postgresql.org/docs/18/sql-altertable.html>
- TypeORM — Relations: <https://typeorm.io/docs/relations/relations>

The explanations and the code are original. No paid course is used.

## License

MIT. See [`LICENSE`](LICENSE).
