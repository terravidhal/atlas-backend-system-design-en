# Chapter B05 — Authentication from scratch

This folder is a complete, self-contained NestJS project. It picks up the final
code of chapter B04: user accounts, validation, Argon2id hashing, response
envelope, RFC 9457 errors and pagination. B05 adds password login, a server-side
session in an `HttpOnly` cookie, a guard on protected routes, logout and attempt
limiting.

The step-by-step guide, the file explanations, the common errors and the
corrected exercise are in [`GUIDE.md`](GUIDE.md). The choice of the server-side
session is explained in
[`docs/adr/0002-server-sessions.md`](docs/adr/0002-server-sessions.md).

## Objective

At the end of this chapter:

- you log in with an email and a password verified by Argon2id;
- the server opens a session and returns a token in an `HttpOnly`,
  `SameSite=Lax` cookie that is `Secure` in production;
- the database stores only the SHA-256 fingerprint of the token;
- a NestJS guard protects `GET /sessions/moi` and `DELETE /sessions`;
- logout deletes the session on the server;
- five login failures in fifteen minutes give a `429` response;
- an unknown email, a wrong password and a suspended account return the same
  generic message;
- the unit and e2e tests pass, including a full flow against a real PostgreSQL.

## Prerequisites

- Node.js **22.22.3 or newer** (Node 26.14.0 is recommended).
- npm, shipped with Node.js.
- Have followed chapter **B04**.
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

Create an account:

```bash
curl -s -X POST http://localhost:3000/utilisateurs \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "voisin@exemple.test",
    "nom": "Camille",
    "mot_de_passe": "un-mot-de-passe-de-12-caracteres"
  }'
```

Log in. The session cookie is written to `cookies.txt`:

```bash
curl -s -c cookies.txt -X POST http://localhost:3000/sessions \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "voisin@exemple.test",
    "mot_de_passe": "un-mot-de-passe-de-12-caracteres"
  }'
```

Expected response (`201`):

```json
{
  "donnees": {
    "utilisateur_id": 4,
    "expire_le": "2026-12-05T18:00:00.000Z"
  },
  "meta": {
    "chemin": "/sessions",
    "methode": "POST",
    "horodatage": "2026-12-05T10:00:00.000Z"
  }
}
```

Read the current session with the cookie:

```bash
curl -s -b cookies.txt http://localhost:3000/sessions/moi
```

Log out:

```bash
curl -s -b cookies.txt -X DELETE http://localhost:3000/sessions -i
```

Expected response: `204 No Content`. The same cookie no longer works.

You can also use the accounts from the seed. Their demonstration password is
`demonstration-locale-2026`:

```bash
curl -s -c cookies.txt -X POST http://localhost:3000/sessions \
  -H 'Content-Type: application/json' \
  -d '{"email":"camille@exemple.test","mot_de_passe":"demonstration-locale-2026"}'
```

This password is not a real secret: it is only used for a local database. Never
commit `cookies.txt` or a `.env` file.

## Routes

| Method | Route | Response | Purpose |
|---|---|---|---|
| `GET` | `/sante` | envelope `{statut:"ok"}` | check that the API responds |
| `POST` | `/utilisateurs` | an account or `400`/`409` | create an account |
| `GET` | `/utilisateurs/{id}` | an account or `400`/`404` | read an account |
| `POST` | `/sessions` | a session or `400`/`401`/`429` | log in |
| `GET` | `/sessions/moi` | the current session or `401` | protected route |
| `DELETE` | `/sessions` | `204` or `401` | log out |
| `GET` | `/materiels?page=&taille=` | page of equipment or `400` | read the catalog |
| `GET` | `/materiels/{id}` | an item or `400`/`404` | read a record |

The other routes of the contract (`openapi.yaml`) will be implemented in the
following chapters. Permissions by role arrive in B10.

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
| `npm run seed` | inserts the demonstration data |
| `npm run db:start` | starts `embedded-postgres` |
| `npm run db:stop` | stops the database started by `db:start` |

## Structure

```text
B05-authentification/
  src/
    main.ts                             starts Nest and wires the configuration
    app.module.ts                       root module
    config/
      application.ts                    common pipes, interceptors and filter
      database.config.ts                reads DATABASE_URL and lists the entities
      data-source.ts                    DataSource for the CLI and the seed
      validation.ts                     common validation pipe
    common/
      serialisation/utilisateur-reponse.ts  @Exclude / @Expose, never a hash
      interception/                     envelope and response time
      filtres/filtre-exceptions-http.ts single RFC 9457 format
    base-de-donnees/
      base-de-donnees.module.ts         wires TypeORM into Nest
      entites/
        utilisateur.entity.ts           utilisateur table
        materiel.entity.ts              materiel table
        emprunt.entity.ts               emprunt table
        session-utilisateur.entity.ts   server-side sessions
        tentative-connexion.entity.ts   failure counting
    utilisateurs/
      utilisateurs.controller.ts        POST and GET /utilisateurs/:id
      utilisateurs.service.ts           creation, uniqueness, internal read
      dto/creer-utilisateur.dto.ts      expected body and validation
      domain/                           repository and hashing contracts
      infrastructure/                   TypeORM and Argon2id adapters
    auth/
      auth.controller.ts                POST /sessions, GET /sessions/moi,
                                        DELETE /sessions
      auth.service.ts                   login, logout, validation
      garde-session.ts                  NestJS guard for protected routes
      dto/connexion.dto.ts              expected body at login
      domain/                           session and attempt contracts
      infrastructure/
        depot-session.typeorm.ts        session storage
        depot-tentative-connexion.typeorm.ts  failure counting
        generateur-jeton.ts             256-bit token and SHA-256 fingerprints
        cookies.ts                      cookie reading and attributes
    catalogue/                          GET /materiels and /materiels/:id
    sante/                              GET /sante
    seed/                               demonstration data
  migrations/
    1764850000000-CreerSchemaInitial.ts
    1764850100000-AjouterContraintesEtIndex.ts
    1764850200000-AjouterEmailNormaliseUtilisateur.ts
    1764850300000-AjouterSessionsEtTentatives.ts
  test/
    base-de-donnees.e2e-spec.ts         B02 e2e and B04 pagination
    utilisateurs.e2e-spec.ts            B03 e2e and B04 serialization
    auth.e2e-spec.ts                    e2e of the authentication flow
    support/base-de-test.ts             starts the disposable database
  docs/
    06-authentication.md              detailed explanations
    adr/0002-server-sessions.md        choice of the server-side session
  scripts/postgres-embedded.mjs         option B without Docker
  docker-compose.yml                    option A with Docker
  .env.example                          variable names, no secret value
  openapi.yaml                          API contract of project B
```

## Versions

The versions are pinned and verified on 5 December 2026 against the npm registry
(the same data as `npm view`). B05 adds no new dependency: it reuses NestJS 12,
TypeORM 1.1.4, `argon2` 0.45.2 and `node:crypto`.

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

The full list is in [`../docs/VERSIONS.md`](../docs/VERSIONS.md).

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
Unit tests : 15 files, 69 tests passed
e2e tests  : 3 files, 28 tests passed (real PostgreSQL)
Lint       : OK
Build      : OK
Typecheck  : OK
```

The e2e tests cover the full flow (sign-up, login, session, logout), the generic
messages, the suspended account, the expired session and attempt limiting.

## Decisions

- Server-side session rather than JWT: immediate revocation and real logout.
- Opaque 256-bit token; the database keeps only its SHA-256 fingerprint.
- `HttpOnly`, `SameSite=Lax` cookie, `Secure` in production.
- Eight-hour session lifetime.
- Five failures per email and per fifteen-minute window, then `429`.
- Generic login messages, with a dummy verification for the unknown email.
- No new dependency: `node:crypto` is enough for the token.

All these decisions are proposals, for you to validate.

## Known limitations

- no password reset;
- no email verification;
- no MFA;
- no CSRF token for cross-site forms;
- no limit per IP address;
- no scheduled cleanup of expired sessions;
- permissions by role arrive in B10.

## Sources

- NestJS — Guards: <https://docs.nestjs.com/guards>
- NestJS — Cookies: <https://docs.nestjs.com/techniques/cookies>
- NestJS — Authentication: <https://docs.nestjs.com/security/authentication>
- OWASP — Session Management Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html>
- OWASP — Authentication Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html>
- OWASP — Cross-Site Request Forgery Prevention Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html>
- OWASP ASVS 5.0.0: <https://asvs.owasp.org/>
- NIST SP 800-63B-4:
  <https://csrc.nist.gov/pubs/sp/800/63/B/4/final>
- MDN — `Set-Cookie`:
  <https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Set-Cookie>
- Node.js — `crypto`: <https://nodejs.org/api/crypto.html>
- RFC 9457 — Problem Details for HTTP APIs:
  <https://www.rfc-editor.org/rfc/rfc9457.html>

No paid course is used. The explanations and the code are original.

## License

MIT. See [`LICENSE`](LICENSE).
