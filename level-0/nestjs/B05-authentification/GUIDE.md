# B05 — Authentication from scratch

<!-- parcours-nav:start -->
> **You are here: step 30 of 47 in the path.** Block: Project B « Equipment lending », chapter B05.
> **Difficulty: medium** — database or Docker.
<!-- parcours-nav:end -->

> **Duration**: 5 to 7 h · **Prerequisites**: B04 completed ·
> **Deliverable**: an API where you log in with a password, where a server-side
> session protects routes, where you log out, and where login attempts are
> limited.

## 1. Objective

At the end of this chapter, you know how to:

- [ ] explain the difference between authentication and authorization;
- [ ] verify an Argon2id password without storing it in plain text;
- [ ] choose between a server-side session and a JWT token, and explain the risks;
- [ ] create a random token and store only its SHA-256 fingerprint;
- [ ] set an `HttpOnly`, `SameSite=Lax` cookie that is `Secure` in production;
- [ ] write a NestJS guard that protects a route;
- [ ] close a session at logout;
- [ ] limit login attempts with a `429` response;
- [ ] return a message that does not say whether the email exists;
- [ ] test the full flow end to end against a real PostgreSQL.

**Why this chapter exists.** B03 knows how to create an account and B04 knows how
to shape responses. But anyone can read `GET /utilisateurs/:id`, and nobody can
prove their identity. Without authentication, an API cannot know who is asking
for what. B05 adds the basic building block: a password login, a server-side
session and a guard on private routes.

```mermaid
flowchart LR
    B04["B04<br/>responses, serialization<br/>errors, pagination"] --> B05["B05<br/>login, session<br/>guard, logout"]
    B05 --> B06["B06<br/>in-depth unit<br/>tests"]
```

**What we do not do yet.** We do not handle roles (B10), password reset, email
verification, the second factor, the CSRF token, the per-IP limit or the scheduled
cleanup of sessions. We do not choose JWT: we explain why, then keep the
server-side session. We add no dependency: `node:crypto` and `argon2` are enough.

**How to read this chapter.** The folder is already complete and runs on its own.
Read the objective and the tree first, then replay the steps. The files
`auth.service.ts`, `garde-session.ts` and `cookies.ts` deserve a line-by-line
reading.

## 2. Tree

```text
B05-authentification/
  src/
    main.ts                             starts Nest, wires the configuration
    app.module.ts                       root module, imports AuthModule
    config/
      application.ts                    common pipes, interceptors and filter
      database.config.ts                reads DATABASE_URL, lists the entities
      data-source.ts                    DataSource for the CLI and the seed
      validation.ts                     common validation pipe
    common/
      serialisation/
        utilisateur-reponse.ts          @Exclude / @Expose, never a hash
        utilisateur-reponse.spec.ts     proves that the hash does not leak
      interception/
        enveloppe-reponse.interceptor.ts envelope { donnees, meta }
        temps-reponse.interceptor.ts     X-Reponse-Temps header
      filtres/
        filtre-exceptions-http.ts        RFC 9457 format, including 429
        filtre-exceptions-http.spec.ts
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
      utilisateurs.service.spec.ts
      dto/creer-utilisateur.dto.ts      expected body and validation
      domain/
        depot-utilisateur.ts            repository contract, including hash read
        hacheur-mot-de-passe.ts         hash / verify contract
      infrastructure/
        depot-utilisateur.typeorm.ts    TypeORM adapter
        hacheur-argon2.ts               Argon2id, verification and dummy hash
    auth/
      auth.controller.ts                POST /sessions, GET /sessions/moi,
                                        DELETE /sessions
      auth.service.ts                   login, logout, validation
      garde-session.ts                  NestJS guard for protected routes
      auth.module.ts                    assembles the module
      dto/connexion.dto.ts              expected body at login
      domain/
        depot-session.ts                session storage contract
        depot-tentative-connexion.ts    failure counter contract
        session.ts                      SessionActive and RequeteAuthentifiee
      infrastructure/
        depot-session.typeorm.ts        session storage
        depot-tentative-connexion.typeorm.ts  failure counting
        generateur-jeton.ts             256-bit token, SHA-256, email fingerprint
        cookies.ts                      cookie reading and attributes
    catalogue/
      catalogue.controller.ts           GET /materiels and /materiels/:id
      catalogue.service.ts              pagination and 404
      dto/pagination.dto.ts             validated page and size
      domain/                           repository contract and page types
      infrastructure/                   paginated TypeORM adapter
    sante/                              GET /sante
    seed/
      donnees-demonstration.ts          idempotent seed with a real hash
      seed.ts                           npm run seed command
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
  package.json                          exact versions and scripts
  package-lock.json                     dependency lock
  vitest.config.ts                      unit tests
  vitest.config.e2e.ts                  e2e tests, run one at a time
  tsconfig.json                         TypeScript configuration
  README.md                             quick start
  GUIDE.md                              this course
  LICENSE                               MIT license
```

Each important file is explained in section 4.

## 3. The steps — 1 commit = 1 step

### Preparation

The base accepts Node `^22.22.3`, `^24.15.0` or `>=26.0.0`. Node **26.14.0** is
recommended.

```bash
node --version
npm --version
```

We start from the **final code of B04**. If you do not have it, copy the
`B04-reponses-serialisation` folder under the name `B05-authentification`, without
`node_modules`, `dist`, `coverage`, `.pgdata` or `.env`.

### Steps table

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Start from B04 | the whole folder | `npm ci` | `chore(b5): initialize chapter from b4` |
| 2 | Store sessions and attempts | entities, migration, repositories, generator, cookies, config | `npm run typecheck` | `feat(b5): add server-side session and attempt storage` |
| 3 | Login, logout, guard | service, controller, guard, module, hasher, user repository | `npm run test:unit` | `feat(b5): add password login, logout and session guard` |
| 4 | Test the full flow | unit and e2e tests | `npm test` | `test(b5): cover login, limiting and logout` |
| 5 | Write the documentation | `docs/`, `README.md`, `GUIDE.md`, `openapi.yaml`, ADR | `npm run lint && npm test && npm run build` | `docs(b5): add authentication chapter guide` |
| 6 | Link the chapter to the course | `../README.md`, `../docs/VERSIONS.md` | review | `docs: list b5 chapter and versions` |

Rules for the table:

- one step = one understandable change;
- one verification command = one observable result;
- one commit = one step, with an English message;
- if a step breaks the project, it is split in two.

### Detail of each step

#### Step 1 — Start from B04

**Goal.** Get a project identical to the end of B04, which installs on its own.

**Command.**

```bash
npm ci
```

**What changes.** No new dependency. B05 reuses `argon2@0.45.2`, already present
since B03, and the `node:crypto` module provided by Node.js.

**Verification.**

```bash
npm test
```

The B04 tests still pass. That is the starting point.

**Commit.**

```bash
git add B05-authentification
git commit -m "chore(b5): initialize chapter from b4"
```

#### Step 2 — Store sessions and attempts

**Goal.** Add the two tables that hold the authentication state.

**What changes.**

- `src/base-de-donnees/entites/session-utilisateur.entity.ts`;
- `src/base-de-donnees/entites/tentative-connexion.entity.ts`;
- `migrations/1764850300000-AjouterSessionsEtTentatives.ts`;
- the `depot-session.ts` and `depot-tentative-connexion.ts` contracts;
- the corresponding TypeORM adapters;
- `generateur-jeton.ts` and `cookies.ts`;
- `src/config/database.config.ts` declares the two new entities.

**Verification.**

```bash
npm run typecheck
```

Then, with a local database:

```bash
npm run migration:run
npm run migration:show
```

The four migrations must be marked `[X]`.

**Commit.**

```bash
git add B05-authentification
git commit -m "feat(b5): add server-side session and attempt storage"
```

#### Step 3 — Login, logout and guard

**Goal.** Verify a password, open a session, protect a route and close the
session.

**What changes.**

- the `HacheurMotDePasse` contract receives `verifier` and `verifierFactice`;
- `HacheurArgon2` implements both methods;
- `DepotUtilisateur` receives `trouverDetailParEmail` and `trouverVueParId`;
- `AuthService` handles login, logout and validation;
- `GardeSession` reads the cookie and sets the session on the request;
- `AuthController` exposes `POST /sessions`, `GET /sessions/moi` and
  `DELETE /sessions`;
- `AuthModule` assembles everything and exports it;
- `AppModule` imports `AuthModule`;
- `FiltreExceptionsHttp` knows the `429` title and the field
  `retry_after_secondes`;
- `UtilisateursModule` exports the repository and hasher tokens.

**Verification.**

```bash
npm run test:unit
```

The existing unit tests still pass. The full suite is added in step 4.

**Commit.**

```bash
git add B05-authentification
git commit -m "feat(b5): add password login, logout and session guard"
```

#### Step 4 — Test the full flow

**Goal.** Prove the behavior against a real PostgreSQL.

**What changes.** Adds `auth.service.spec.ts`, `garde-session.spec.ts`,
`connexion.dto.spec.ts`, `cookies.spec.ts`, `generateur-jeton.spec.ts` and
`test/auth.e2e-spec.ts`. The e2e test goes through:

1. account creation;
2. rejection of a protected route without a cookie;
3. login and reading the session;
4. logout and rejection of the old cookie;
5. generic messages for an unknown email and a wrong password;
6. suspended account;
7. attempt limiting and `429` response;
8. expired session deleted in passing.

**Verification.**

```bash
npm test
```

**Commit.**

```bash
git add B05-authentification
git commit -m "test(b5): cover login, limiting and logout"
```

#### Step 5 — Write the documentation

**Goal.** Make the chapter usable by someone who has never seen the project.

**What changes.** Creates `docs/06-authentication.md` and
`docs/adr/0002-server-sessions.md`; updates `README.md`, `GUIDE.md`,
`openapi.yaml` and the documents in `docs/`.

**Verification.**

```bash
npm run lint
npm test
npm run build
npm run typecheck
```

**Commit.**

```bash
git add B05-authentification
git commit -m "docs(b5): add authentication chapter guide"
```

#### Step 6 — Link the chapter to the course

**Goal.** Update the training index and the versions table.

**What changes.** The root `README.md` marks B05 as available; `docs/VERSIONS.md`
records the B05 verification.

**Commit.**

```bash
git add README.md docs/VERSIONS.md
git commit -m "docs: list b5 chapter and versions"
```

## 4. File-by-file explanation

### 4.1 The path of a login

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant CT as AuthController
    participant S as AuthService
    participant T as DepotTentativeConnexion
    participant U as DepotUtilisateur
    participant H as HacheurArgon2
    participant D as DepotSession

    C->>CT: POST /sessions { email, mot_de_passe }
    CT->>S: connecter(dto)
    S->>T: compterEchecsRecents(empreinte email)
    alt 5 failures or more
        S-->>CT: HttpException 429
        CT-->>C: application/problem+json
    else below threshold
        S->>U: trouverDetailParEmail(email)
        alt unknown account
            S->>H: verifierFactice(mot_de_passe)
        else known account
            S->>H: verifier(hash, mot_de_passe)
        end
        alt failure
            S->>T: enregistrerEchec
            S-->>CT: UnauthorizedException 401
            CT-->>C: generic message
        else success
            S->>T: reinitialiser
            S->>D: creer(utilisateur_id, SHA-256(jeton), expire_le)
            S-->>CT: token + expiry
            CT->>CT: Set-Cookie HttpOnly
            CT-->>C: 201 + donnees
        end
    end
```

### `src/auth/auth.service.ts`

**Role.** This is the heart of the chapter: verify credentials, limit attempts,
create and close sessions.

**Important lines.**

1. `normaliserEmail` avoids creating two accounts for the same address.
2. `empreinteEmail` turns the email into a non-reversible counting key.
3. The limit is checked **before** computing an Argon2id hash.
4. `verifierFactice` is called when the email is unknown.
5. The same `401` is returned for an unknown email, a wrong password and a
   suspended account.
6. On success, `reinitialiser` clears the failures.
7. `creerJeton` produces 256 bits; `hacherJeton` produces the stored fingerprint.
8. `validerSession` deletes an expired session and checks the account status.

**Key point.** An authentication error must be **indistinguishable** from another
from the client's point of view.

**Pitfall.** If `trouverParEmail` is used instead of `trouverDetailParEmail`, the
service does not receive the hash and cannot verify the password.

### `src/auth/garde-session.ts`

**Role.** Reject a protected route if the cookie is missing or if the session is
no longer valid.

**Important lines.**

1. `switchToHttp().getRequest()` retrieves the Express request.
2. `lireCookie` reads only the `session` cookie.
3. Without a token, we raise a `401` immediately.
4. `validerSession` checks expiration and reloads the user.
5. `requete.sessionActive` is set for the controller.
6. `return true` authorizes the route.

**Key point.** A guard runs **before** the controller: if it refuses, no business
rule is executed.

**Pitfall.** A guard that only reads the presence of the cookie, without checking
the database, lets an invented token through.

### `src/auth/auth.controller.ts`

**Role.** Expose the three authentication routes.

**Important lines.**

1. `@Post()` on `@Controller('sessions')` gives `POST /sessions`.
2. `@Res({ passthrough: true })` makes it possible to set a cookie while keeping
   the Nest interceptors.
3. `reponse.cookie(...)` adds `Set-Cookie` with the right attributes.
4. `@Get('moi')` and `@Delete()` are protected by `@UseGuards(GardeSession)`.
5. `@HttpCode(204)` gives a response with no body at logout.
6. `sessionDe` avoids writing `!` everywhere and gives a clear error if the wiring
   changes.

**Key point.** `@Res()` without `passthrough` short-circuits Nest: the envelope
and serialization no longer apply.

**Pitfall.** Using `import type { ConnexionDto }` in this file breaks validation:
the pipe receives `Object` instead of the class and validates nothing.

### `src/auth/dto/connexion.dto.ts`

**Role.** Describe the body expected by `POST /sessions`.

**Important lines.**

1. `@Transform` normalizes the email (spaces removed, lowercase).
2. `@IsEmail` rejects an invalid address.
3. The password is **not** transformed: its spaces count.
4. `@MinLength(1)` rejects an empty string without imposing the creation rule.

**Key point.** The login DTO does not impose the password policy: it only checks
that the value is present.

**Pitfall.** Trimming spaces from a password at login but not at creation makes
some accounts impossible to use.

### `src/auth/infrastructure/cookies.ts`

**Role.** Read a cookie and build its attributes.

**Important lines.**

1. `lireCookie` splits the `Cookie` header on `;`.
2. `indexOf('=')` keeps the `=` present in the value.
3. `decodeURIComponent` decodes an encoded value.
4. `optionsCookieSession` adds `HttpOnly`, `SameSite=Lax`, `Secure` in
   production, `Path=/` and `Expires`.
5. `optionsCookieEffacement` keeps the same attributes so that the browser
   deletes the right cookie.

**Key point.** A `Secure` cookie set on `http://localhost` is not sent back by
some browsers. In development, we leave it disabled.

**Pitfall.** Clearing a cookie with a different `Path` leaves the old cookie in
place.

### `src/auth/infrastructure/generateur-jeton.ts`

**Role.** Produce the token, its fingerprint and the failure counting key.

**Important lines.**

1. `randomBytes(32)` produces 256 bits.
2. `base64url` gives a string that is safe in a cookie.
3. `createHash('sha256')` produces the stored fingerprint.
4. `empreinteEmail` avoids storing the email in plain text in the attempts.

**Key point.** The token is already random: a fast hash is enough. A password, on
the other hand, needs a slow hash.

**Pitfall.** Using `Math.random()` for a token is dangerous: it is not
cryptographically secure.

### `src/base-de-donnees/entites/session-utilisateur.entity.ts`

**Role.** Describe the `session_utilisateur` table.

**Important lines.**

1. `utilisateur_id` links the session to an account.
2. `jeton_hash` is unique: a token cannot belong to two sessions.
3. `expire_le` holds the end date.
4. `cree_le` keeps the creation date.

**Key point.** The table never contains the token in plain text.

**Pitfall.** Forgetting the unique index on `jeton_hash` lets two sessions with
the same token through if a bug reuses the value.

### `src/base-de-donnees/entites/tentative-connexion.entity.ts`

**Role.** Count login failures.

**Important lines.**

1. `cle_email` is a fingerprint, not the email.
2. `cree_le` makes it possible to count only the recent window.
3. Each row represents **one** failure.

**Key point.** A counter in the database works even after a server restart.

**Pitfall.** Storing the email in plain text in this table turns a technical table
into a personal-data log.

### `migrations/1764850300000-AjouterSessionsEtTentatives.ts`

**Role.** Create the two tables and their indexes.

**Important lines.**

1. `ON DELETE CASCADE` deletes the sessions of an erased account.
2. The indexes speed up lookup by user and by date.
3. `down` deletes the indexes then the tables, in reverse order.

**Key point.** A migration must be reversible without leaving the database in an
unknown state.

**Pitfall.** Modifying a migration already applied in production changes its
identity: create a new migration.

### `src/auth/infrastructure/depot-session.typeorm.ts`

**Role.** Translate the session contract into TypeORM queries.

**Important lines.**

1. `creer` converts the identifier to a string for the PostgreSQL `bigint`.
2. `trouverParJetonHash` looks up only by fingerprint.
3. `supprimerParJetonHash` makes the token unusable.

**Key point.** The repository does not decide the session duration: it records
what the service gives it.

**Pitfall.** Looking up by `jeton` while the database stores only `jeton_hash`
never returns anything.

### `src/auth/infrastructure/depot-tentative-connexion.typeorm.ts`

**Role.** Count, add and clear failures.

**Important lines.**

1. `MoreThanOrEqual(depuis)` limits to the recent window.
2. `count` returns the number of failures.
3. `enregistrerEchec` inserts a row.
4. `reinitialiser` clears the failures of an email after a success.

**Key point.** The service decides the threshold; the repository only counts.

**Pitfall.** Counting all failures from the beginning of time blocks an account
for an old mistake.

### `src/utilisateurs/domain/hacheur-mot-de-passe.ts`

**Role.** Add `verifier` and `verifierFactice` to the hashing contract.

**Important lines.**

1. `verifier(empreinte, motDePasse)` returns a boolean.
2. `verifierFactice(motDePasse)` returns nothing: it only serves to consume
   time.
3. The domain does not know Argon2id.

**Key point.** A contract that does not say "Argon2" makes it possible to change
the algorithm without touching the service.

**Pitfall.** Doing `hash === empreinte` does not work: Argon2id uses a random salt
on each computation.

### `src/utilisateurs/infrastructure/hacheur-argon2.ts`

**Role.** Implement verification and the dummy hash.

**Important lines.**

1. `argon2.verify` compares the password with the fingerprint.
2. `try/catch` turns an unreadable fingerprint into `false`.
3. The dummy fingerprint is computed once per process.
4. `verifierFactice` spends the same time as a real verification.

**Key point.** A format error must not produce a `500`.

**Pitfall.** Logging the fingerprint or the password cancels all the benefit of
hashing.

### `src/utilisateurs/domain/depot-utilisateur.ts`

**Role.** Add the reads needed for authentication.

**Important lines.**

1. `trouverDetailParEmail` returns the hash, for login only.
2. `trouverVueParId` returns the public view, for the guard.
3. `creer` remains unchanged.

**Key point.** We separate the public view from the internal view: the guard does
not even load the hash.

**Pitfall.** Returning `UtilisateurDetail` from a public route leaks the hash if
serialization is forgotten.

### `src/common/filtres/filtre-exceptions-http.ts`

**Role.** Give the `429` the same shape as the other errors.

**Important lines.**

1. `TITRES[429]` equals `Trop de tentatives`.
2. `champRetryAfter` copies `retry_after_secondes` if it exists.
3. The field is an extension allowed by RFC 9457.

**Key point.** A client can handle all errors with the same code.

**Pitfall.** Inventing an undocumented header or field makes the contract
inconsistent.

### `src/auth/auth.module.ts` and `src/utilisateurs/utilisateurs.module.ts`

**Role.** Assemble the dependencies.

**Important lines.**

1. `AuthModule` imports `UtilisateursModule` to read the accounts.
2. `UtilisateursModule` exports `DEPOT_UTILISATEUR` and
   `HACHEUR_MOT_DE_PASSE`.
3. `AuthModule` exports `AuthService` and `GardeSession` for the following
   chapters.
4. `AppModule` imports `AuthModule`.

**Key point.** A module exports only what others must use.

**Pitfall.** If `UtilisateursModule` does not export the tokens, Nest cannot
inject the repository into `AuthService`.

### `test/auth.e2e-spec.ts`

**Role.** Prove the full flow against a real PostgreSQL.

**Important lines.**

1. `demarrerBaseDeTest()` starts PostgreSQL on port 55432.
2. `configurerApplication(app)` wires the same configuration as the application.
3. `valeurCookie` keeps only `session=...` to return it.
4. The flow checks creation, login, session, logout and rejection of the old
   cookie.
5. The limit tests use a dedicated email so as not to pollute the others.
6. The expired session is created then aged directly in SQL.

**Key point.** An e2e test that only checks the HTTP code does not prove much: we
also check the body, the cookie and the state in the database.

**Pitfall.** Reusing the same email in several limit tests makes the results
depend on the execution order.

## 5. Common errors

| Symptom | Likely cause | Fix |
|---|---|---|
| `POST /sessions` returns `401` with the correct password | email not normalized or wrong hash read | use `trouverDetailParEmail` and `normaliserEmail` |
| An invalid body is not rejected | DTO imported with `import type` | import the class as a value |
| `401` right after login | cookie not sent back | use `curl -b cookies.txt` or the same HTTP client |
| The cookie does not appear | `@Res()` without `passthrough` | add `{ passthrough: true }` |
| `Secure` prevents the cookie locally | `NODE_ENV=production` on HTTP | leave `NODE_ENV` in development |
| `relation "session_utilisateur" does not exist` | migrations not run | `npm run migration:run` |
| `Cannot find module ... argon2.node` | native binary missing | `npm rebuild argon2` |
| `429` even though the password is correct | five recent failures for this email | wait 15 minutes or empty `tentative_connexion` |
| `GET /sessions/moi` returns `401` with a valid token | different cookie name | check `NOM_COOKIE_SESSION` |
| `Cannot set headers after they are sent` | cookie set after sending | set the cookie before returning the value |
| The hash appears in a response | controller returns the raw entity | return `UtilisateurReponse` |
| `ValidationPipe` validates nothing | DTO imported as a type only | import the class as a value |
| `Session absente` on an unprotected route | guard placed in the wrong place | check `@UseGuards(GardeSession)` |
| The e2e test stays stuck | port `55432` already in use | stop the other run |

### Why `import type` breaks validation

A DTO is used by `ValidationPipe` thanks to the metadata emitted by TypeScript. If
you write:

```ts
import type { ConnexionDto } from './dto/connexion.dto.js';
```

the import disappears at compilation. Nest receives `Object` and does not know
which class to validate. The invalid body then passes through to the service,
which returns a `401` instead of a `400`.

The fix is:

```ts
import { ConnexionDto } from './dto/connexion.dto.js';
```

This is a real error encountered while writing this chapter.

### Seeing the real shape of a login error

```bash
curl -s -X POST http://localhost:3000/sessions \
  -H 'Content-Type: application/json' \
  -d '{"email":"inconnu@exemple.test","mot_de_passe":"mauvais-mot-de-passe"}'
```

```json
{
  "type": "https://exemple.test/problem/identifiants-invalides",
  "title": "Identifiants invalides",
  "status": 401,
  "detail": "Email ou mot de passe incorrect.",
  "instance": "/sessions"
}
```

The message is identical for an existing account and an unknown account.

## 6. Corrected exercise

### Statement

Add a protected route `DELETE /sessions/toutes` that closes **all** sessions of
the logged-in user.

```text
DELETE /sessions/toutes
```

- the route requires a valid session;
- it deletes all `session_utilisateur` rows of this user;
- it clears the current cookie;
- it responds `204`;
- a unit test and an e2e test cover the behavior.

### Constraints

- [ ] `DepotSession` receives `supprimerPourUtilisateur(utilisateurId)`;
- [ ] the TypeORM adapter deletes by `utilisateur_id`;
- [ ] `AuthService` exposes `deconnecterToutes(utilisateurId)`;
- [ ] the controller uses `GardeSession`;
- [ ] no new dependency;
- [ ] `npm run lint`, `npm test` and `npm run build` pass.

### Hint

The guard already sets `requete.sessionActive.utilisateur.id`. Use this identifier
and `delete({ utilisateurId })` in the adapter.

### Solution

**1. The repository contract.**

```ts
// src/auth/domain/depot-session.ts
export interface DepotSession {
  creer(donnees: NouvelleSession): Promise<void>;
  trouverParJetonHash(jetonHash: string): Promise<SessionEnregistree | null>;
  supprimerParJetonHash(jetonHash: string): Promise<void>;
  supprimerPourUtilisateur(utilisateurId: number): Promise<void>;
}
```

**2. The TypeORM adapter.**

```ts
// src/auth/infrastructure/depot-session.typeorm.ts
async supprimerPourUtilisateur(utilisateurId: number): Promise<void> {
  await this.depot.delete({ utilisateurId: String(utilisateurId) });
}
```

**3. The service.**

```ts
// src/auth/auth.service.ts
async deconnecterToutes(utilisateurId: number): Promise<void> {
  await this.sessions.supprimerPourUtilisateur(utilisateurId);
}
```

**4. The controller.**

```ts
// src/auth/auth.controller.ts
@Delete('toutes')
@UseGuards(GardeSession)
@HttpCode(HttpStatus.NO_CONTENT)
async deconnecterToutes(
  @Req() requete: RequeteAuthentifiee,
  @Res({ passthrough: true }) reponse: Response,
): Promise<void> {
  const session = sessionDe(requete);

  await this.auth.deconnecterToutes(session.utilisateur.id);
  reponse.clearCookie(NOM_COOKIE_SESSION, optionsCookieEffacement());
}
```

**5. The unit test.**

```ts
// src/auth/auth.service.spec.ts
it('ferme toutes les sessions d’un utilisateur', async () => {
  const { service, sessions } = creerService();
  const premiere = await service.connecter(dto());
  const seconde = await service.connecter(dto());

  await service.deconnecterToutes(premiere.utilisateur.id);

  expect(sessions.sessions.size).toBe(0);
  await expect(service.validerSession(seconde.jeton)).resolves.toBeNull();
});
```

**6. The e2e test.**

```ts
// test/auth.e2e-spec.ts
it('ferme toutes les sessions de l’utilisateur connecté', async () => {
  const email = 'toutes@exemple.test';
  await creerCompte(email);

  const premiere = await connecter(email);
  const seconde = await connecter(email);
  const cookie = valeurCookie(premiere);

  const reponse = await request(app.getHttpServer())
    .delete('/sessions/toutes')
    .set('Cookie', cookie);

  expect(reponse.status).toBe(204);

  const apres = await request(app.getHttpServer())
    .get('/sessions/moi')
    .set('Cookie', valeurCookie(seconde));
  expect(apres.status).toBe(401);
});
```

### Verification

```bash
npm run lint
npm test
npm run build
```

Expected result: everything passes, and the second session is indeed rejected.

### What the exercise teaches

A session is only a row in the database. Closing all sessions of an account means
deleting those rows. The guard and the cookie do not change: that is the value of
having separated the storage, the service and the route.

## 7. Going further

- **NestJS — Guards** — <https://docs.nestjs.com/guards> — the lifecycle of a
  guard and the difference with middleware.
- **OWASP — Session Management Cheat Sheet** —
  <https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html>
  — entropy, cookie, expiration, logout and session fixation.
- **OWASP ASVS 5.0.0** — <https://asvs.owasp.org/> — chapters V2
  (Authentication) and V3 (Session Management).

## 8. Exit checklist

- [ ] The folder runs on its own with `npm ci && npm run start:dev`.
- [ ] PostgreSQL starts with Docker Compose or `npm run db:start`.
- [ ] `npm run migration:show` shows the four migrations.
- [ ] `POST /sessions` returns `201` and an `HttpOnly` cookie.
- [ ] The database contains only the SHA-256 fingerprint of the token.
- [ ] `GET /sessions/moi` returns `401` without a cookie and `200` with a valid
      cookie.
- [ ] `DELETE /sessions` returns `204` and the old cookie no longer works.
- [ ] Five failures in fifteen minutes give `429`.
- [ ] An unknown email and a wrong password give the same message.
- [ ] A suspended account gives the same message.
- [ ] `npm run lint` passes.
- [ ] `npm test` passes (unit and e2e tests).
- [ ] `npm run build` passes.
- [ ] `npm run typecheck` passes.
- [ ] Each step has its English commit.
- [ ] Each important file is explained.
- [ ] The common errors have a symptom, a cause and a fix.
- [ ] The exercise has a statement, a hint, a solution and a verification.
- [ ] The versions are exact and the `package-lock.json` is committed.
- [ ] No secret, no real `.env` file.
- [ ] No city or country name in the examples.
- [ ] The sources are cited and freely available.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [B04 — Responses, serialization and errors](../B04-reponses-serialisation/GUIDE.md) · **Next step:** [B06 — In-depth unit tests](../B06-tests-unitaires/GUIDE.md)
<!-- parcours-nav-footer:end -->
