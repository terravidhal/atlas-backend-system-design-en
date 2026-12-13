# Chapter B04 — Responses, serialization and errors

This folder is a complete, self-contained NestJS project. It starts from the
final code of chapter B03: user accounts, validation, unique email and Argon2id
hashing. B04 adds a single response shape, object shaping, an exception filter in
RFC 9457 format, response time and catalog pagination.

The step-by-step guide, the file explanations, the common errors and the worked
exercise are in [`GUIDE.md`](GUIDE.md).

## Objective

By the end of this chapter:

- all successful responses are in a `{ donnees, meta }` envelope;
- the password hash never leaves, even when the object contains it;
- all errors use the `application/problem+json` format from RFC 9457;
- `GET /materiels` accepts `page` and `taille` and returns clear pagination;
- each response reports its processing time in the `X-Reponse-Temps` header;
- the unit and e2e tests pass, including e2e tests against a real PostgreSQL.

## Prerequisites

- Node.js **22.22.3 or newer** (Node 26.14.0 is recommended).
- npm, provided with Node.js.
- Having followed chapter **B03**.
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

Option A, if Docker is accessible:

```bash
docker compose up -d
```

Option B, otherwise:

```bash
npm run db:start
```

Both options use port 5432. Do not start them at the same time.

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

Expected response (`201`), without `mot_de_passe` or `mot_de_passe_hash`:

```json
{
  "donnees": {
    "id": 4,
    "email": "voisin@exemple.test",
    "nom": "Camille",
    "role": "membre",
    "statut": "actif",
    "cree_le": "2026-12-05T10:00:00.000Z"
  },
  "meta": {
    "chemin": "/utilisateurs",
    "methode": "POST",
    "horodatage": "2026-12-05T10:00:00.000Z"
  }
}
```

Read the account sheet. The server loaded the hash for internal reading, but
serialization removes it:

```bash
curl -s http://localhost:3000/utilisateurs/4
```

Paginated catalog list:

```bash
curl -s 'http://localhost:3000/materiels?page=1&taille=2'
```

A validation error, in the single format:

```bash
curl -s -X POST http://localhost:3000/utilisateurs \
  -H 'Content-Type: application/json' \
  -d '{"email":"pas-un-email","nom":"Camille","mot_de_passe":"un-mot-de-passe-de-12-caracteres"}'
```

```json
{
  "type": "about:blank",
  "title": "Requête invalide",
  "status": 400,
  "detail": "Le corps de la requête est invalide.",
  "instance": "/utilisateurs",
  "erreurs": ["L'email n'est pas valide."]
}
```

## Routes

| Method | Route | Response | Role |
|---|---|---|---|
| `GET` | `/sante` | envelope `{statut:"ok"}` | check that the API responds |
| `POST` | `/utilisateurs` | an account or `400`/`409` | create an account |
| `GET` | `/utilisateurs/{id}` | an account or `400`/`404` | read an account |
| `GET` | `/materiels?page=&taille=` | a page of equipment or `400` | read the catalog |
| `GET` | `/materiels/{id}` | an item of equipment or `400`/`404` | read a sheet |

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
| `npm run migration:show` | shows the migration status |
| `npm run migration:run` | applies the migrations |
| `npm run migration:revert` | reverts the last migration |
| `npm run migration:create` | creates an empty migration file |
| `npm run seed` | inserts the seed data |
| `npm run db:start` | starts `embedded-postgres` |
| `npm run db:stop` | stops the database started by `db:start` |

## Structure

```text
B04-reponses-serialisation/
  src/
    main.ts                             démarre Nest et branche la configuration
    app.module.ts                       module racine
    config/
      application.ts                    pipes, intercepteurs et filtre communs
      database.config.ts                lecture et validation de DATABASE_URL
      data-source.ts                    DataSource pour la CLI et le seed
      validation.ts                     pipe de validation commun
    common/
      serialisation/
        utilisateur-reponse.ts          @Exclude / @Expose, jamais de hash
        utilisateur-reponse.spec.ts     prouve que le hash ne sort pas
      interception/
        enveloppe-reponse.interceptor.ts enveloppe { donnees, meta }
        temps-reponse.interceptor.ts     en-tête X-Reponse-Temps
      filtres/
        filtre-exceptions-http.ts        format RFC 9457 unique
    base-de-donnees/
      base-de-donnees.module.ts         branche TypeORM dans Nest
      entites/                          utilisateur, materiel, emprunt
    utilisateurs/
      utilisateurs.controller.ts        POST et GET /utilisateurs/:id
      utilisateurs.service.ts           création, unicité, lecture interne
      dto/creer-utilisateur.dto.ts      corps attendu et validation
      domain/                           contrats du dépôt et du hachage
      infrastructure/                   adaptateurs TypeORM et Argon2id
    catalogue/
      catalogue.controller.ts           GET /materiels et /materiels/:id
      catalogue.service.ts              pagination et 404
      dto/pagination.dto.ts             page et taille validées
      domain/                           contrat du dépôt et types de page
      infrastructure/                   adaptateur TypeORM paginé
    sante/                              GET /sante
    seed/                               données de démonstration
  migrations/
    1764850000000-CreerSchemaInitial.ts
    1764850100000-AjouterContraintesEtIndex.ts
    1764850200000-AjouterEmailNormaliseUtilisateur.ts
  test/
    base-de-donnees.e2e-spec.ts         e2e B02 et pagination B04
    utilisateurs.e2e-spec.ts            e2e B03 et sérialisation B04
    support/base-de-test.ts             démarre la base jetable
  docs/
    05-responses-and-errors.md           ce chapitre : format, erreurs, pagination
  scripts/postgres-embedded.mjs         option B sans Docker
  docker-compose.yml                    option A avec Docker
  .env.example                          noms des variables, aucune valeur secrète
  openapi.yaml                          contrat d'API du projet B
```

## Versions

The versions are pinned and verified on December 5, 2026 against the npm registry
(the same data as `npm view`). B04 adds no dependency: it reuses
`class-transformer` and `class-validator` already present in B03.

| Tool or package | Version |
|---|---|
| Node.js recommended | `26.14.0` |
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
Tests unitaires : 10 fichiers, 38 tests passés
Tests e2e       : 2 fichiers, 22 tests passés (PostgreSQL réel)
Lint            : OK
Build           : OK
Typecheck       : OK
```

The e2e tests cover pagination, validation of `page` and `taille`, the RFC 9457
format, the response-time header and the absence of the hash in all responses.

## Decisions

- All successful responses go through `EnveloppeReponseInterceptor`.
- `ClassSerializerInterceptor` and `@Exclude`/`@Expose` form the last barrier
  against sensitive fields.
- Errors go through `FiltreExceptionsHttp` and comply with RFC 9457.
- Pagination uses `page` and `taille`, with a maximum of 50 items.
- No migration is added: B04 does not change the schema.

## Sources

- NestJS — Interceptors: <https://docs.nestjs.com/interceptors>
- NestJS — Exception filters: <https://docs.nestjs.com/exception-filters>
- NestJS — Serialization: <https://docs.nestjs.com/techniques/serialization>
- NestJS — Validation: <https://docs.nestjs.com/techniques/validation>
- class-transformer: <https://github.com/typestack/class-transformer>
- class-validator: <https://github.com/typestack/class-validator>
- RFC 9457 — Problem Details for HTTP APIs:
  <https://www.rfc-editor.org/rfc/rfc9457.html>
- RFC 9110 — HTTP Semantics: <https://www.rfc-editor.org/rfc/rfc9110.html>
- OWASP ASVS 5.0.0: <https://asvs.owasp.org/>
- OWASP API Security Top 10 — Broken Object Property Level Authorization:
  <https://owasp.org/API-Security/editions/2023/en/0xa3-broken-object-property-level-authorization/>
- OWASP — Error Handling Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html>

No paid course is used. The explanations and the code are original.

## License

MIT. See [`LICENSE`](LICENSE).
