# B12 — Going to production

<!-- parcours-nav:start -->
> **You are here: step 37 of 47 in the path.** Block: Project B « Equipment lending », chapter B12.
> **Difficulty: medium** — database or Docker.
<!-- parcours-nav:end -->

<!-- parcours-warning -->
> **Careful — heavier part.** This chapter uses Docker and PostgreSQL 18. Allow about 4 GB of free memory. On a weak machine, use GitHub Codespaces, or read without running Docker. Details: [docs/BEFORE-YOU-START.md](../../../docs/BEFORE-YOU-START.md).
<!-- /parcours-warning -->

> **Duration**: 5 to 7 h · **Prerequisites**: B11 completed ·
> **Deliverable**: an API shipped as a multi-stage Docker image, started with
> PostgreSQL by `docker compose`, with migrations at deployment, two health
> probes and logs on standard output.

## 1. Goal

By the end of this chapter, you know how to:

- [ ] explain the difference between an image, a container and a registry;
- [ ] write a two-stage `Dockerfile`, without a compiler in the final image;
- [ ] run the application with a non-privileged user;
- [ ] compile the migrations to JavaScript for the production image;
- [ ] apply the migrations before starting the API;
- [ ] distinguish a liveness probe from a readiness probe;
- [ ] return `503` in RFC 9457 format when PostgreSQL does not respond;
- [ ] start PostgreSQL and the API with `docker compose`, in the right order;
- [ ] log method, path, status and duration without writing sensitive data;
- [ ] reuse the B08 variables and keep secrets out of the repository;
- [ ] explain what remains to be done before a real deployment;
- [ ] run the tests without Docker, with a disposable PostgreSQL.

**Why this chapter exists.** B11 knows how to search, filter, sort and compute
statistics. But the application only starts with `npm run start:dev` on a
machine prepared by hand. Nobody can ship it reproducibly, know whether it can
receive traffic or find its logs. B12 turns the project into a deployable
artifact: an image, a database, migrations, probes and logs.

```mermaid
flowchart LR
    B11["B11<br/>recherche, stats<br/>index EXPLAIN"] --> B12["B12<br/>image Docker<br/>compose, sondes, logs"]
    B12 --> C01["Bonus C01<br/>TypeScript"]
    C01 --> C02["Bonus C02<br/>révision"]
```

**What we do not do yet.** We do not push the image to a registry, we do not sign
the image, we do not deploy to any server, we do not set up TLS, a reverse proxy,
a secrets manager, backups or Kubernetes. We explain these topics, we do not
claim them done. We change no decision of B05, B08, B09, B10 or B11.

**Decisions validated on December 6, 2026, kept unchanged.**

| Topic | Decision |
|---|---|
| Hashing | Argon2id, OWASP parameters already written in B03 |
| Session | 8-hour server session |
| Cookie | `HttpOnly`, `SameSite=Lax`, `Secure` in production |
| Limitation | 5 attempts per 15-minute window |
| Errors | RFC 9457, `application/problem+json` |
| ORM | TypeORM 1.1.4 |
| Compiler | TypeScript 6.0.3 |
| Schema | `synchronize: false`, versioned migrations |

**How to read this chapter.** The folder is already complete and starts on its
own. Read the goal and the tree first, then replay the steps. The files
`Dockerfile`, `docker/entrypoint.sh`, `docker-compose.yml`,
`src/sante/sante.service.ts` and `src/config/database.config.ts` deserve a
line-by-line reading.

## 2. Tree

```text
B12-mise-en-production/
  Dockerfile                            image multi-étapes, non privilégié, healthcheck
  .dockerignore                         exclut node_modules, dist, .env, données
  docker-compose.yml                    PostgreSQL + API, ordre et durcissement
  docker/
    entrypoint.sh                       applique les migrations puis lance Node
    healthcheck.mjs                     sonde /sante/pret avec fetch
  tsconfig.migrations.json              compile migrations/ dans dist/migrations
  src/
    main.ts                             arrêt propre et log de démarrage
    app.module.ts                       module racine
    config/
      application.ts                    pipes, intercepteurs, filtre, journal
      configuration.ts                  configuration typée
      database.config.ts                chemins de migrations selon l'environnement
      data-source.ts                    DataSource pour la CLI et le seed
      environnement.ts                  validation des variables B08
      validation.ts                     pipe de validation commun
    common/
      journalisation/
        journal-requetes.middleware.ts  journal d'accès sur stdout
        journal-requetes.middleware.spec.ts
      filtres/
        filtre-exceptions-http.ts        RFC 9457, dont le 503
      interception/                     enveloppe et temps de réponse
      serialisation/                    jamais de hash dans une réponse
    base-de-donnees/entites/            utilisateur, matériel, emprunt, catégorie,
                                        session, tentative
    utilisateurs/                       comptes et rôles
    auth/                               connexion, session, gardes
    catalogue/                          recherche, filtres, tri, droits
    statistiques/                       agrégats SQL
    sante/
      sante.controller.ts               GET /sante et GET /sante/pret
      sante.service.ts                  SELECT 1 et 503 RFC 9457
      sante.controller.spec.ts
      sante.service.spec.ts
      sante.module.ts
    seed/                               données de démonstration
  migrations/
    1764850000000-CreerSchemaInitial.ts
    1764850100000-AjouterContraintesEtIndex.ts
    1764850200000-AjouterEmailNormaliseUtilisateur.ts
    1764850300000-AjouterSessionsEtTentatives.ts
    1764850400000-AjouterCategoriesEtLiaisons.ts
    1764850500000-AjouterRolesAdminEtUtilisateur.ts
    1764850600000-AjouterIndexRechercheEtStatistiques.ts
  test/
    setup-environnement.ts              NODE_ENV=test + URL jetable
    support/base-de-test.ts             démarre PostgreSQL jetable
    base-de-donnees.e2e-spec.ts         catalogue, contraintes, /sante/pret
    utilisateurs.e2e-spec.ts            comptes et sérialisation
    auth.e2e-spec.ts                    authentification
    integration/                        parcours complets, recherche, EXPLAIN
  docs/
    13-going-to-production.md            NOUVEAU : image, migrations, sondes, logs
    adr/0007-deployment.md             NOUVEAU : décision de B12
    ...                                 docs de B01 à B11
  scripts/postgres-embedded.mjs         option sans Docker
  openapi.yaml                          contrat d'API, version 0.8.0
  package.json                          versions exactes et scripts
  package-lock.json                     verrou des dépendances
  README.md                             démarrage rapide
  GUIDE.md                              ce cours
  LICENSE                               licence MIT
```

The files marked `NOUVEAU` are the only additions compared with B11. The others
are modified to wire the probes, the log and the compiled migrations.

## 3. The steps — 1 commit = 1 step

### Preparation

The base accepts Node `^22.22.3`, `^24.15.0` or `>=26.0.0`. Node **26.14.0** is
recommended; the verification of this chapter used Node **24.22.1**.

```bash
node --version
npm --version
```

We start from the **final code of B11**. If you do not have it, copy the
`B11-requetes-avancees` folder under the name `B12-mise-en-production`, without
`node_modules`, `dist`, `coverage`, `.pgdata` or `.env`.

The delivered folder is already complete. The steps below show how to replay it
cleanly, with one commit per step. If you follow the folder as is, go directly to
reading the files and to the exercise.

### Step table

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Start from B11 | the whole folder | `npm ci` | `chore(b12): initialize chapter from b11` |
| 2 | Add the health probes | `sante/`, `503` filter, tests | `npm run test:unit` | `feat(b12): add readiness probe` |
| 3 | Log the requests | middleware, `application.ts`, test | `npm run test:unit` | `feat(b12): add request logging` |
| 4 | Compile the migrations | `tsconfig.migrations.json`, scripts, config | `npm run build` | `feat(b12): compile migrations for production` |
| 5 | Build the image | `Dockerfile`, `docker/`, `.dockerignore` | `npm run lint && npm run build` | `feat(b12): add multi-stage docker image` |
| 6 | Describe Compose | `docker-compose.yml`, `.env.example` | `npm run typecheck` | `feat(b12): add postgres compose stack` |
| 7 | Test readiness | e2e `/sante/pret` | `npm test` | `test(b12): cover readiness and logging` |
| 8 | Write the documentation | `docs/13-*`, `docs/adr/0007-*`, `README.md`, `GUIDE.md`, `openapi.yaml` | `npm run lint && npm test && npm run build` | `docs(b12): add production chapter guide` |
| 9 | Link the chapter to the path | `../README.md`, `../docs/VERSIONS.md` | review | `docs: list b12 chapter and versions` |

Rules for the table:

- one step = one understandable change;
- one verification command = one observable result;
- one commit = one step, with a message in English;
- if a step breaks the project, it is split into two.

### Detail of each step

#### Step 1 — Start from B11

**Goal.** Get a project identical to the end of B11, which installs on its own.

**Command.**

```bash
npm ci
```

**What changes.** No new dependency. B12 reuses NestJS 12, TypeORM 1.1.4,
`@nestjs/config`, `class-validator` and the test tools of B11.

**Verification.**

```bash
npm test
```

The B11 tests still pass. This is the starting point.

**Commit.**

```bash
git add B12-mise-en-production
git commit -m "chore(b12): initialize chapter from b11"
```

#### Step 2 — Add the health probes

**Goal.** Separate "the process responds" from "the database responds".

**What changes.**

- `src/sante/sante.service.ts` runs `SELECT 1` and throws a
  `ServiceUnavailableException` on failure;
- `src/sante/sante.controller.ts` exposes `GET /sante/pret`;
- `src/sante/sante.module.ts` declares the service;
- `src/common/filtres/filtre-exceptions-http.ts` knows the `503` title;
- unit tests cover the success, the failure and the title.

**Verification.**

```bash
npm run test:unit
```

**Commit.**

```bash
git add B12-mise-en-production
git commit -m "feat(b12): add readiness probe"
```

#### Step 3 — Log the requests

**Goal.** Write a useful access log, without sensitive data.

**What changes.**

- `src/common/journalisation/journal-requetes.middleware.ts` listens to `finish`
  and writes method, path, status and duration;
- `src/config/application.ts` wires the middleware for the application and the
  tests;
- a unit test checks that the suite is called and that the line is written.

**Verification.**

```bash
npm run test:unit
```

**Commit.**

```bash
git add B12-mise-en-production
git commit -m "feat(b12): add request logging"
```

#### Step 4 — Compile the migrations

**Goal.** Run the migrations in an image that does not contain TypeScript.

**What changes.**

- `tsconfig.migrations.json` compiles `migrations/` into `dist/migrations/`;
- `package.json` adds `build:migrations`, `migration:run:prod` and
  `migration:show:prod`;
- `src/config/database.config.ts` chooses `migrations/*.ts` in development and
  `dist/migrations/*.js` in production;
- unit tests cover both paths.

**Verification.**

```bash
npm run build
```

Then, with a database reachable in production:

```bash
NODE_ENV=production npm run migration:run:prod
```

Expected result: the seven migrations are found and applied. The real
verification of the chapter produced:

```text
7 migrations were found in the source code.
7 migrations are new migrations must be executed.
...
MIGRATIONS=7
```

**Commit.**

```bash
git add B12-mise-en-production
git commit -m "feat(b12): compile migrations for production"
```

#### Step 5 — Build the image

**Goal.** Describe a reproducible image, without a compiler or test dependencies
in the final stage.

**What changes.**

- `Dockerfile`: `construction` and `production` stages;
- `docker/entrypoint.sh`: migrations then `exec node dist/main.js`;
- `docker/healthcheck.mjs`: probe `/sante/pret` with `fetch`;
- `.dockerignore`: excludes `node_modules`, `dist`, `.env` and the local data.

**Verification.** Without Docker, we check what is checkable:

```bash
npm run lint
npm run build
```

With Docker, on a machine that has it:

```bash
docker build -t prets:local .
```

**Commit.**

```bash
git add B12-mise-en-production
git commit -m "feat(b12): add multi-stage docker image"
```

#### Step 6 — Describe Compose

**Goal.** Start PostgreSQL and the API in the right order, with healthchecks.

**What changes.**

- `docker-compose.yml` adds the `db` and `api` services;
- `api` waits for `db` with `condition: service_healthy`;
- the API runs read-only, without Linux capabilities and without new privileges;
- `.env.example` documents `MIGRATIONS_AU_DEMARRAGE` and `PORT_LOCAL`.

**Verification.**

```bash
npm run typecheck
```

The Compose configuration is verified with Docker:

```bash
docker compose config
```

**Commit.**

```bash
git add B12-mise-en-production
git commit -m "feat(b12): add postgres compose stack"
```

#### Step 7 — Test readiness

**Goal.** Prove against a real PostgreSQL that the probe responds, and that the
paths of B03 to B11 have not regressed.

**What changes.** `test/base-de-donnees.e2e-spec.ts` adds a `GET /sante/pret`
test. The rest of the tests do not change.

**Verification.**

```bash
npm test
```

Real results of the folder:

```text
30 fichiers / 217 tests unitaires
8 fichiers / 50 tests d'intégration
3 fichiers / 31 tests e2e
```

**Commit.**

```bash
git add B12-mise-en-production
git commit -m "test(b12): cover readiness and logging"
```

#### Step 8 — Write the documentation

**Goal.** Make the chapter usable by a person who has never written a
`Dockerfile`.

**What changes.** Creation of `docs/13-going-to-production.md` and of
`docs/adr/0007-deployment.md`; update of `README.md`, `GUIDE.md` and
`openapi.yaml` (version `0.8.0`).

**Verification.**

```bash
npm run lint
npm test
npm run build
npm run typecheck
```

**Commit.**

```bash
git add B12-mise-en-production
git commit -m "docs(b12): add production chapter guide"
```

#### Step 9 — Link the chapter to the path

**Goal.** Update the training index and the versions table.

**What changes.** The root `README.md` marks B12 as available; `docs/VERSIONS.md`
notes the verification of B12.

**Commit.**

```bash
git add README.md docs/VERSIONS.md
git commit -m "docs: list b12 chapter and versions"
```

## 4. File-by-file explanation

### 4.1 The path of a deployment

```mermaid
sequenceDiagram
    autonumber
    actor O as Orchestrateur
    participant C as docker compose
    participant D as PostgreSQL
    participant E as entrypoint.sh
    participant A as API Nest

    O->>C: docker compose up -d
    C->>D: démarre db
    D-->>C: healthcheck pg_isready OK
    C->>E: démarre api (depends_on healthy)
    E->>D: migration:run:prod
    D-->>E: 7 migrations appliquées
    E->>A: exec node dist/main.js
    A->>D: SELECT 1 (sonde /sante/pret)
    D-->>A: OK
    C->>A: healthcheck HTTP 200
    C-->>O: api healthy
```

The order matters: the database first, the migrations next, the application
last. A readiness probe that fails removes the instance from traffic without
killing it.

### `Dockerfile`

**Role.** Build a reproducible production image.

**The important lines.**

1. The first stage starts from `node:24.22.1-bookworm-slim` and installs all the
   dependencies with `npm ci`.
2. `COPY package.json package-lock.json ./` comes before the code: the `npm ci`
   layer stays cached as long as the lock does not change.
3. `RUN npm run build` produces `dist/` and `dist/migrations/`.
4. The second stage restarts from the same base image, without the tools.
5. `npm ci --omit=dev` installs only the production dependencies.
6. `COPY --from=construction /app/dist ./dist` retrieves the compiled result.
7. `USER node` drops the privileges; `EXPOSE 3000` documents the port.
8. `HEALTHCHECK` calls `docker/healthcheck.mjs`.
9. `ENTRYPOINT ["sh", "docker/entrypoint.sh"]` applies the migrations then starts
   Node.

**To remember.** An image must not contain what only serves to build it:
compiler, tests, development dependencies.

**Trap.** Copying the whole folder before `npm ci` invalidates the cache on each
code change and lengthens each build.

### `.dockerignore`

**Role.** Remove from the build context what must not enter it.

**The important lines.**

1. `node_modules`, `dist`, `coverage` and `*.tsbuildinfo` are regenerated in the
   image.
2. `.env` and `.env.*` are excluded: no secret must enter a Docker layer.
3. `.pgdata`, `.pgdata-test`, `.git`, `.github` and the editor files do not serve
   the image.
4. `.env.example` stays allowed: it is a template without a secret.

**To remember.** A `.dockerignore` protects as much as it speeds up.

**Trap.** Without `.dockerignore`, a forgotten `.env` can be copied by `COPY . .`
and stay in the image, even if it is deleted later.

### `docker/entrypoint.sh`

**Role.** Apply the migrations, then start the application.

**The important lines.**

1. `set -eu` stops the script at the first error or missing variable.
2. `MIGRATIONS_AU_DEMARRAGE` is `true` by default.
3. `node ./node_modules/typeorm/cli.js migration:run -d dist/config/data-source.js`
   uses the compiled migrations.
4. `exec node dist/main.js` replaces the shell: the Node process directly
   receives `SIGTERM`.

**To remember.** `exec` is essential so that `docker stop` cleanly closes the
application instead of killing a shell that leaves Node orphaned.

**Trap.** Running `node` without `exec` means the stop signal goes to the shell,
not to Node.

### `docker/healthcheck.mjs`

**Role.** Query `/sante/pret` from inside the container.

**The important lines.**

1. The port comes from `PORT`, with `3000` by default.
2. `fetch` is provided by Node: no `curl` is installed in the image.
3. `AbortSignal.timeout(4000)` bounds the wait.
4. A non-`2xx` status or a `donnees.statut` different from `ok` makes it exit
   with code `1`.
5. A network error also makes it exit with code `1`.

**To remember.** Docker only reads the exit code: `0` is healthy, everything else
is unhealthy.

**Trap.** A probe that only checks the HTTP code without reading the body can
accept an error page returned by a proxy.

### `docker-compose.yml`

**Role.** Describe the local demonstration: PostgreSQL then API.

**The important lines.**

1. `db` uses `postgres:18.7` and a named volume `postgres_data`.
2. The `healthcheck` of `db` calls `pg_isready`.
3. `api` depends on `db` with `condition: service_healthy`.
4. `DATABASE_URL` uses the host `db`, the service name in the Compose network.
5. `MIGRATIONS_AU_DEMARRAGE` is passed to the entrypoint.
6. `read_only: true` and `tmpfs: /tmp` prevent writing to the disk.
7. `cap_drop: ALL` and `no-new-privileges:true` reduce the privileges.
8. The `healthcheck` of `api` calls `docker/healthcheck.mjs`.

**To remember.** `depends_on` alone waits for the container to be "started", not
to be "ready". `condition: service_healthy` waits for the healthcheck.

**Trap.** Putting `POSTGRES_PASSWORD` in a committed file. Here, the
`POSTGRES_PASSWORD` value is a demonstration value, never a real secret.

### `src/sante/sante.service.ts`

**Role.** Check that PostgreSQL responds, without leaking technical detail.

**The important lines.**

1. `@InjectDataSource()` gives access to the TypeORM connection.
2. `await this.base.query('SELECT 1')` proves a usable connection.
3. On failure, `Logger.warn` keeps the detail on the server side.
4. `ServiceUnavailableException` returns `503`.
5. The problem body contains `type`, `title`, `status` and `detail`, without a
   database address or driver message.

**To remember.** A readiness probe must fail cleanly: an RFC 9457 `503` is more
useful than a `500` with a stack trace.

**Trap.** Returning `erreur.message` to the client can expose a host, a user or a
database name.

### `src/sante/sante.controller.ts`

**Role.** Expose the two probes.

**The important lines.**

1. `GET /sante` depends on nothing: it is the liveness probe.
2. `GET /sante/pret` delegates to the service: it is the readiness probe.
3. The controller stays thin: no SQL query in the controller.
4. The `donnees`/`meta` envelope applies automatically.

**To remember.** Liveness and readiness answer two different questions; mixing
them causes unnecessary restarts.

**Trap.** Making `/sante` a probe that queries the database: a database outage
then restarts all the application instances.

### `src/common/journalisation/journal-requetes.middleware.ts`

**Role.** Write one log line per request, to stdout.

**The important lines.**

1. `process.hrtime.bigint()` measures a monotonic duration.
2. `reponse.on('finish')` fires when the response is actually sent.
3. `requete.path` excludes the query string, which may contain data.
4. The line contains method, path, status and duration.
5. No body, header or cookie is logged.

**To remember.** An access log is an event stream: we write it to stdout and the
environment collects it.

**Trap.** Logging the full URL can write a reset token or an email into the logs.

### `src/config/database.config.ts`

**Role.** Choose the right migrations folder depending on the environment.

**The important lines.**

1. `MIGRATIONS_DEVELOPPEMENT` is `migrations/*.ts`.
2. `MIGRATIONS_PRODUCTION` is `dist/migrations/*.js`.
3. `construireOptionsBase` receives the path as a parameter, with a TypeScript
   default for the tests.
4. `optionsDepuisEnvironnement` reads `application.environnement`.
5. `synchronize: false` and `migrationsRun: false` stay unchanged.

**To remember.** The production code must not depend on `tsx` or TypeScript to
migrate.

**Trap.** Keeping `migrations/*.ts` in the final image: the CLI finds no file, or
fails to load TypeScript.

### `tsconfig.migrations.json` and the scripts

**Role.** Compile the migrations separately from the application.

**The important lines.**

1. `extends` takes up the common configuration.
2. `rootDir: "."` and `outDir: "./dist"` place `migrations/x.ts` in
   `dist/migrations/x.js`.
3. `incremental: false` avoids mixing the state files with `nest build`.
4. `build` runs `nest build` then `build:migrations`.
5. `migration:run:prod` uses `node`, not `tsx`.

**To remember.** A production artifact must not embed the compilation chain.

**Trap.** Compiling the migrations into `dist/src/migrations` breaks the path
expected by `database.config.ts`.

### `.env.example`

**Role.** Document the variables without providing a secret.

**The important lines.**

1. The B08 variables remain: `NODE_ENV`, `PORT`, `DATABASE_URL`,
   `DATABASE_LOGGING`.
2. `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` are used by Compose.
3. `MIGRATIONS_AU_DEMARRAGE` controls the entrypoint.
4. `PORT_LOCAL` controls the port published on the host.
5. All the values are manifest development values.

**To remember.** An example file must never contain a value that works in
production.

**Trap.** Committing an `.env.production`: even deleted afterward, it stays in
the Git history.

### `docs/13-going-to-production.md` and `docs/adr/0007-deployment.md`

**Role.** Deepen the notions and keep the decision.

**The important lines.**

1. The note explains image, container, registry, multi-stage, migrations, probes,
   logs and secrets.
2. It recalls that Docker was not started in this environment.
3. The ADR compares the migration strategies and the rejected alternatives.
4. The ADR recalls that the decisions of 06/12 do not change.

**To remember.** A deployment decision is re-read with the artifact, not only
with the schema.

**Trap.** Writing "deployed" when only the image has been described. The
documentation must distinguish what is verified from what remains to be replayed.

## 5. Common errors

| Symptom | Likely cause | Fix |
|---|---|---|
| `Avoid referencing unbound methods` at lint | `expect(base.query)` on an unbound method | capture `vi.fn()` in a variable and assert on it |
| `Cannot find module '/app/dist/main.js'` | `npm run build` failed or `dist` was not copied | check the `construction` stage and `COPY --from` |
| `relation "utilisateur" does not exist` | migrations not applied | `MIGRATIONS_AU_DEMARRAGE=true` or `migration:run:prod` |
| `password authentication failed` | wrong password or malformed URL | check `DATABASE_URL`, encode special characters |
| `EACCES: permission denied` | file not readable by `node` | copy with the right permissions, do not write into the image |
| `api` stays `unhealthy` | `/sante/pret` fails: the database is absent | `docker compose logs api` and state of `db` |
| `ECONNREFUSED db:5432` | the API starts before PostgreSQL | keep `condition: service_healthy` |
| The session cookie is not returned | `Secure` requires HTTPS | terminate TLS in front of the API |
| `extension "pg_trgm" is not available` | extension missing | install `postgresql-contrib` or use `embedded-postgres` |
| `0 migrations are already loaded` but 7 found | first run on a new database | normal: the seven migrations are about to be applied |
| `Cannot use import statement outside a module` | `.ts` migration launched by `node` | use `migration:run` (`tsx`) in development |
| The container stops without a message | `set -eu` stopped the entrypoint | read `docker compose logs api` |

### The real lint warning encountered

The first test of `SanteService` wrote:

```ts
expect(base.query).toHaveBeenCalledWith('SELECT 1');
```

`oxlint` reported:

```text
warning typescript(unbound-method): Avoid referencing unbound methods which may
cause unintentional scoping of `this`.
```

The fix is to capture the double:

```ts
const query = vi.fn(reponse);
const base = { query } as unknown as DataSource;
// ...
expect(query).toHaveBeenCalledWith('SELECT 1');
```

This is a real error encountered while writing this chapter.

### See the real shape of a 503

With a stopped database, the readiness probe responds:

```json
{
  "type": "https://exemple.test/problem/base-indisponible",
  "title": "Service indisponible",
  "status": 503,
  "detail": "La base de données ne répond pas pour le moment.",
  "instance": "/sante/pret"
}
```

The driver's technical message stays in the `WARN` lines of the server.

### Why `exec` in the entrypoint

Without `exec`, the shell script stays the main process of the container. When
Docker sends `SIGTERM`, the shell receives it and can terminate without
forwarding the signal to Node. With `exec`, Node becomes the main process and
`app.enableShutdownHooks()` can close the connections.

## 6. Corrected exercise

### Statement

Add a public route `GET /sante/version` that returns the application name and
version, read from `package.json`.

```text
GET /sante/version
```

- the route reads no secret;
- it returns `{ nom, version }`;
- the name and the version come from `package.json`, not from a copied constant;
- a unit test and an e2e test cover the behavior;
- no new dependency.

### Constraints

- [ ] create `src/config/version.ts` that reads `package.json`;
- [ ] import this module in `SanteController`;
- [ ] the route goes through the `donnees`/`meta` envelope;
- [ ] `npm run lint`, `npm test` and `npm run build` pass.

### Hint

`import.meta.url` gives the URL of the current file. From
`src/config/version.ts` as from `dist/config/version.js`, `../../package.json`
points to the project root. Use `readFileSync` from `node:fs`.

### Correction

**1. Read the version.**

```ts
// src/config/version.ts
import { readFileSync } from 'node:fs';

interface Paquet {
  name: string;
  version: string;
}

// The path works in development (`src/config/`) and in the image
// (`dist/config/`): in both cases, `../../package.json` is at the root.
const paquet = JSON.parse(
  readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
) as Paquet;

export const NOM_PAQUET = paquet.name;
export const VERSION_APPLICATION = paquet.version;
```

**2. The route.**

```ts
// src/sante/sante.controller.ts
import { Controller, Get } from '@nestjs/common';
import { NOM_PAQUET, VERSION_APPLICATION } from '../config/version.js';
import type { EtatDisponibilite } from './sante.service.js';
import { SanteService } from './sante.service.js';

@Controller('sante')
export class SanteController {
  constructor(private readonly sante: SanteService) {}

  @Get()
  verifier(): { statut: string } {
    return { statut: 'ok' };
  }

  @Get('pret')
  pret(): Promise<EtatDisponibilite> {
    return this.sante.verifierDisponibilite();
  }

  // The version serves deployment and support: it contains no secret and does
  // not depend on the database.
  @Get('version')
  version(): { nom: string; version: string } {
    return { nom: NOM_PAQUET, version: VERSION_APPLICATION };
  }
}
```

**3. The unit test.**

```ts
// src/sante/sante.controller.spec.ts
import { NOM_PAQUET, VERSION_APPLICATION } from '../config/version.js';

it('renvoie le nom et la version du paquet', () => {
  const controller = creerControleur();

  expect(controller.version()).toEqual({
    nom: NOM_PAQUET,
    version: VERSION_APPLICATION,
  });
});
```

**4. The e2e test.**

```ts
// test/base-de-donnees.e2e-spec.ts
it('GET /sante/version renvoie la version du paquet', async () => {
  const reponse = await request(app.getHttpServer()).get('/sante/version');

  expect(reponse.status).toBe(200);
  expect(reponse.body.donnees).toEqual({
    nom: 'b12-mise-en-production',
    version: expect.stringMatching(/^\d+\.\d+\.\d+$/),
  });
});
```

### Verification

```bash
npm run lint
npm test
npm run build
```

Expected result: everything passes, and `GET /sante/version` returns the package
name and its version.

### What the exercise teaches

A deployment piece of information is read at the source, not copied. The same
path works in TypeScript and in the compiled image. The version is public: it
must never contain a secret or an internal identifier.

## 7. Going further

- **Docker — Multi-stage builds** —
  <https://docs.docker.com/build/building/multi-stage/> — why separate the build
  and the runtime, and how to copy only the useful artifact.
- **Docker — Control startup and shutdown order in Compose** —
  <https://docs.docker.com/compose/how-tos/startup-order/> — `depends_on`,
  `condition: service_healthy` and the shutdown order.
- **OWASP — Docker Security Cheat Sheet** —
  <https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html>
  — non-privileged user, capabilities, read-only and secrets.

## 8. Exit checklist

- [ ] The folder starts on its own with `npm ci && npm run start:dev`.
- [ ] `cp .env.example .env` is enough to prepare a development machine.
- [ ] The seven migrations are applied and `synchronize: false` stays true.
- [ ] `npm run build` compiles `dist/` and `dist/migrations/`.
- [ ] `npm run migration:run:prod` applies the seven compiled migrations.
- [ ] `GET /sante` returns `200` without depending on the database.
- [ ] `GET /sante/pret` returns `200` when PostgreSQL responds.
- [ ] `GET /sante/pret` returns an RFC 9457 `503` when PostgreSQL is absent.
- [ ] The `Dockerfile` has two stages and ends with `USER node`.
- [ ] `.dockerignore` excludes `node_modules`, `dist` and the `.env` files.
- [ ] `docker-compose.yml` waits for `service_healthy` before starting the API.
- [ ] The API runs read-only, without capabilities and without new privileges.
- [ ] The logs go to stdout and contain neither cookie nor body.
- [ ] No real secret in the repository; only `.env.example` is versioned.
- [ ] `npm run lint` passes.
- [ ] `npm run test:unit` passes (30 files, 217 tests).
- [ ] `npm run test:cov` meets the thresholds `95 / 90 / 95 / 95`:
      statements 100%, branches 91.17%, functions 100%, lines 100%.
- [ ] `npm run test:integration` passes (8 files, 50 tests).
- [ ] `npm run test:e2e` passes (3 files, 31 tests).
- [ ] `npm test` passes (217 unit, 50 integration, 31 e2e).
- [ ] `npm run build` passes.
- [ ] `npm run typecheck` passes.
- [ ] Each step has its commit in English if you replay the chapter.
- [ ] Each important file is explained.
- [ ] The common errors have a symptom, a cause and a fix.
- [ ] The exercise has a statement, a hint, a correction and a verification.
- [ ] The versions are exact and the `package-lock.json` is committed.
- [ ] No secret, no real `.env` file.
- [ ] No city or country name in the examples.
- [ ] The sources are cited and free.
- [ ] The validated decisions of B05, B08, B09, B10 and B11 are kept unchanged.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [B11 — Advanced queries](../B11-requetes-avancees/GUIDE.md) · **Next step:** [C01 — TypeScript useful for NestJS](../C01-typescript-pour-nestjs/GUIDE.md)
<!-- parcours-nav-footer:end -->
