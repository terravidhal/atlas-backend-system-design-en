# Chapter B03 — User accounts, validation and hashing

This folder is a complete, self-contained NestJS project. It starts from the
final code of chapter B02: PostgreSQL, entities, migrations, repository and seed.
B03 adds account creation, request body validation, email uniqueness and Argon2id
password hashing.

The step-by-step guide, the file explanations, the common errors and the worked
exercise are in [`GUIDE.md`](GUIDE.md).

## Objective

At the end of this chapter:

- `POST /utilisateurs` creates an account and returns `201`;
- the request body is validated by a DTO before reaching the service;
- an already-used email returns `409` with a clear message;
- the email is compared without spaces or uppercase letters;
- the password is never stored in plaintext: only its Argon2id hash is saved;
- the seed uses a real Argon2id hash;
- the unit and e2e tests pass, including e2e tests against a real PostgreSQL.

## Prerequisites

- Node.js **22.22.3 or newer** (Node 26.14.0 is recommended).
- npm, provided with Node.js.
- Having completed chapter **B02**.
- Docker **or** `embedded-postgres` for the local database.

Check your version:

```bash
node --version
npm --version
```

## Quick start

### 1. Install and configure

```bash
npm ci
cp .env.example .env
```

### 2. Start PostgreSQL

Option A, if Docker is available:

```bash
docker compose up -d
```

Option B, otherwise:

```bash
npm run db:start
```

Both options use port 5432. Do not run them at the same time.

### 3. Create the schema and the data

In a second terminal:

```bash
npm run migration:run
npm run seed
```

### 4. Start the API

```bash
npm run start:dev
```

Then create an account:

```bash
curl -s -X POST http://localhost:3000/utilisateurs \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "voisin@exemple.test",
    "nom": "Camille",
    "mot_de_passe": "un-mot-de-passe-de-12-caracteres"
  }'
```

Expected response (`201`):

```json
{
  "id": 4,
  "email": "voisin@exemple.test",
  "nom": "Camille",
  "role": "membre",
  "statut": "actif",
  "cree_le": "2026-12-05T10:00:00.000Z"
}
```

A second call with the same email returns `409`:

```json
{
  "type": "https://exemple.test/problem/email-deja-utilise",
  "title": "Email déjà utilisé",
  "status": 409,
  "detail": "Un compte existe déjà avec cet email.",
  "instance": "/utilisateurs"
}
```

## Routes

| Method | Route | Response | Purpose |
|---|---|---|---|
| `GET` | `/sante` | `{"statut":"ok"}` | check that the API responds |
| `POST` | `/utilisateurs` | an account or `400`/`409` | create an account |
| `GET` | `/materiels` | list of visible equipment | read the catalog |
| `GET` | `/materiels/{id}` | one item or `404` | read a sheet |

The other routes of the contract (`openapi.yaml`) will be implemented in the
following chapters. Authentication arrives in B05.

## Useful commands

| Command | What it does |
|---|---|
| `npm run start:dev` | starts Nest with reload |
| `npm run build` | compiles into `dist/` |
| `npm run lint` | analyzes the code |
| `npm test` | unit tests then e2e |
| `npm run test:unit` | unit tests only |
| `npm run test:e2e` | e2e tests with a disposable PostgreSQL |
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
B03-utilisateurs/
  src/
    main.ts                             entry point, wires validation
    app.module.ts                       root module
    config/
      database.config.ts                reads and validates DATABASE_URL
      data-source.ts                    DataSource for the CLI and the seed
      validation.ts                     shared validation pipe
    base-de-donnees/
      base-de-donnees.module.ts         wires TypeORM into Nest
      entites/
        utilisateur.entity.ts           utilisateur table
        materiel.entity.ts
        emprunt.entity.ts
    utilisateurs/
      utilisateurs.module.ts            wires the user domain
      utilisateurs.controller.ts        POST /utilisateurs
      utilisateurs.service.ts           use case, duplicate, hashing
      dto/creer-utilisateur.dto.ts      expected body and validation rules
      domain/depot-utilisateur.ts       repository contract
      domain/hacheur-mot-de-passe.ts    hashing contract
      infrastructure/
        depot-utilisateur.typeorm.ts    TypeORM adapter
        hacheur-argon2.ts               Argon2id implementation
    catalogue/                          catalog reading (B02)
    sante/                              GET /sante
    seed/
      donnees-demonstration.ts          idempotent seed with a real hash
      seed.ts                           npm run seed command
  migrations/
    1764850000000-CreerSchemaInitial.ts
    1764850100000-AjouterContraintesEtIndex.ts
    1764850200000-AjouterEmailNormaliseUtilisateur.ts
  test/
    base-de-donnees.e2e-spec.ts         B02 e2e, still green
    utilisateurs.e2e-spec.ts            B03 e2e on a real PostgreSQL
    support/base-de-test.ts             startup of the disposable database
  docs/
    00-data-model.md
    01-local-postgresql.md
    02-migrations.md
    03-seed.md
    04-passwords.md                 Argon2id, bcrypt and OWASP
    adr/0001-orm.md                     accepted TypeORM decision
  scripts/postgres-embedded.mjs         option B without Docker
  docker-compose.yml                    option A with Docker
  .env.example                          variable names, no secret values
  openapi.yaml                          API contract of project B
```

## Versions

The versions are pinned and verified on December 5, 2026 against the npm
registry (the same data as `npm view`):

| Tool or package | Version |
|---|---|
| Recommended Node.js | `26.14.0` |
| npm used for the lock | `11.19.1` |
| `@nestjs/core` | `12.6.3` |
| `typeorm` | `1.1.4` |
| `@nestjs/typeorm` | `12.0.3` |
| `pg` | `8.23.1` |
| `argon2` | `0.45.2` |
| `class-validator` | `0.15.1` |
| `class-transformer` | `0.5.1` |
| `tsx` | `4.23.15` |
| Vitest | `5.1.2` |
| PostgreSQL | `18.7` |
| `embedded-postgres` (local option) | `18.7.0-beta.19` |

The complete list is in [`../docs/VERSIONS.md`](../docs/VERSIONS.md).

## Verification

```bash
npm ci
npm run lint
npm test
npm run build
npm run typecheck
```

Results measured on the writing machine (Node 24.22.1):

```text
Unit tests : 5 files, 20 tests passed
E2E tests  : 2 files, 16 tests passed (real PostgreSQL)
Lint       : OK
Build      : OK
Typecheck  : OK
```

The three migrations were verified with the TypeORM CLI on a disposable
PostgreSQL 18.7 database: applied, reverted one by one, then applied again. The
seed was run twice without creating a duplicate.

## Decisions

- The ORM is validated: **TypeORM 1.1.4**, versioned migrations and
  `synchronize: false` ([`ADR-0001`](docs/adr/0001-orm.md), accepted on
  05/12/2026).
- Argon2id is chosen for hashing, with the parameters recommended by OWASP. The
  reasoning is in [`docs/04-passwords.md`](docs/04-passwords.md).
- The email is normalized to lowercase and a unique index on `lower(email)`
  protects uniqueness at the database level.
- Validation errors keep the Nest format for now; the RFC 9457 format will be
  generalized in chapter B04.

## Sources

- NestJS — Validation: <https://docs.nestjs.com/techniques/validation>
- NestJS — Pipes: <https://docs.nestjs.com/pipes>
- NestJS — Database: <https://docs.nestjs.com/techniques/database>
- class-validator: <https://github.com/typestack/class-validator>
- class-transformer: <https://github.com/typestack/class-transformer>
- OWASP — Password Storage Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html>
- OWASP ASVS 5.0.0: <https://asvs.owasp.org/>
- NIST SP 800-63B-4:
  <https://csrc.nist.gov/pubs/sp/800/63/B/4/final>
- Argon2 — specification and implementation:
  <https://github.com/P-H-C/phc-winner-argon2>
- TypeORM — Repository:
  <https://typeorm.io/docs/working-with-entity-manager/working-with-repository>
- PostgreSQL 18 — Index:
  <https://www.postgresql.org/docs/18/sql-createindex.html>
- RFC 9457 — Problem Details for HTTP APIs:
  <https://www.rfc-editor.org/rfc/rfc9457.html>

No paid course is used. The explanations and the code are original.

## License

MIT. See [`LICENSE`](LICENSE).
