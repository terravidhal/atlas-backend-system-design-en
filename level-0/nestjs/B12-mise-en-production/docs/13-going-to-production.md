# Going to production — notes from chapter B12

> **Date**: December 6, 2026.
> This document complements `GUIDE.md`. It explains what an image is, why the
> build is split into several stages, how to apply migrations at deployment, how
> to distinguish a liveness probe from a readiness probe and why the logs go to
> standard output.
>
> **What was actually verified.** The commands `npm ci`, `npm run lint`,
> `npm test`, `npm run build`, `npm run typecheck` were run in this folder. The
> compiled production migration was applied on a disposable PostgreSQL 18.7
> started by `embedded-postgres`, without Docker: the seven migrations were run.
> **Docker was not started** in this environment. The `docker build` and
> `docker compose up` commands are therefore given to be replayed, without
> invented output.

## 1. Image, container, registry

Three words not to confuse:

| Word | Definition |
|---|---|
| **Image** | a frozen file system, built once, with the code and its dependencies |
| **Container** | a process started from an image, with its own view of the network and disk |
| **Registry** | a repository of images (Docker Hub, GHCR, a private registry) from which an image is pulled |

An image does not "run". We build an image, push it to a registry, then a server
downloads it and starts a container. The same artifact can be started several
times: that is what makes a deployment reproducible.

## 2. Multi-stage build

The `Dockerfile` has two stages:

```text
construction  →  image complète avec TypeScript et les dépendances de test
production    →  Node + dépendances de production + `dist/`
```

The first stage compiles. The second copies only the result. This gives a smaller
image and, above all, one without a compiler or test tools: less attack surface
and fewer files to update.

Important points of the file:

1. **The order of the `COPY`s** places `package.json` and `package-lock.json`
   before the code. Docker reuses the `npm ci` layer as long as the lock does not
   change.
2. **`npm ci --omit=dev`** installs only the production dependencies.
3. **`COPY --from=construction /app/dist ./dist`** retrieves the compiled
   application and migrations.
4. **`USER node`** drops the privileges. The application listens on `3000`, a
   non-privileged port: it does not need elevated rights.
5. **`HEALTHCHECK`** calls `docker/healthcheck.mjs`, which queries the
   `/sante/pret` route.

The `.dockerignore` file avoids sending `node_modules`, `dist`, `coverage`, the
real `.env` files and the local PostgreSQL data to the Docker daemon. Without it,
the build context can become enormous and a forgotten `.env` could enter the
image.

## 3. Migrations at deployment

The B09 rule remains true: `synchronize: false`. The schema only changes through a
migration. The deployment question is **when** to apply them.

B12 chooses to apply them **at container startup**, in `docker/entrypoint.sh`:

```sh
node ./node_modules/typeorm/cli.js migration:run -d dist/config/data-source.js
exec node dist/main.js
```

For this to work without TypeScript in the final image:

- `npm run build` compiles `src/` with Nest, then `migrations/` with
  `tsconfig.migrations.json`;
- the files arrive in `dist/migrations/*.js`;
- `optionsDepuisEnvironnement()` chooses `dist/migrations/*.js` when
  `NODE_ENV=production`, and `migrations/*.ts` otherwise;
- `MIGRATIONS_AU_DEMARRAGE=false` lets you disable the step if the deployment
  delegates migrations to a separate job.

Two strategies exist:

| Strategy | Advantage | Risk |
|---|---|---|
| at container startup | simple, nothing to orchestrate | several instances can start at the same time |
| separate deployment job | a single runner, controlled | one more step in the pipeline |

For a single instance, the first is enough. With several instances, the second
is preferable: TypeORM takes a lock, but it is better not to depend on that
detail for availability.

**Real verification of the chapter.** On a disposable PostgreSQL 18.7, the
command `npm run migration:run:prod` found and applied the seven migrations:

```text
7 migrations were found in the source code.
7 migrations are new migrations must be executed.
...
MIGRATIONS=7
 - CreerSchemaInitial1764850000000
 - AjouterContraintesEtIndex1764850100000
 - AjouterEmailNormaliseUtilisateur1764850200000
 - AjouterSessionsEtTentatives1764850300000
 - AjouterCategoriesEtLiaisons1764850400000
 - AjouterRolesAdminEtUtilisateur1764850500000
 - AjouterIndexRechercheEtStatistiques1764850600000
```

This verification does not need Docker: `embedded-postgres` starts a real
PostgreSQL, then the TypeORM CLI uses the compiled files.

The compiled JavaScript was then started locally with `NODE_ENV=production` on
the same disposable database. `GET /sante/pret` returned `200` with
`{"donnees":{"statut":"ok","base":"ok"}}`, and the log wrote `GET /sante/pret
200`. This is not a deployment: it is the proof that the compiled artifact and
the production configuration work together.

## 4. Liveness probe and readiness probe

The two routes do not answer the same question.

| Route | Question | Dependency | Use |
|---|---|---|---|
| `GET /sante` | is the process responding? | none | liveness: restart if the route no longer responds |
| `GET /sante/pret` | can we serve traffic? | PostgreSQL | readiness: remove from traffic if the database is absent |

`GET /sante` stays deliberately trivial. If it queried the database, an
orchestrator would restart the application because of a database outage, which
fixes nothing.

`GET /sante/pret` runs `SELECT 1`. On failure, it returns `503` in RFC 9457
format:

```json
{
  "type": "https://exemple.test/problem/base-indisponible",
  "title": "Service indisponible",
  "status": 503,
  "detail": "La base de données ne répond pas pour le moment.",
  "instance": "/sante/pret"
}
```

The technical detail of the driver stays in the server logs. The client receives
a neutral message, without a database address or identifier.

`docker/healthcheck.mjs` calls `/sante/pret` with `fetch` and a maximum delay of
four seconds. No package is added: `fetch` is provided by Node.

## 5. Logs

The Twelve-Factor App requires writing the logs to standard output, not to a file
managed by the application. The server or the orchestrator collects the stream,
timestamps it and routes it to an observation tool.

B12 applies three rules:

1. **stdout by default**: Nest and our middleware write to standard output. No
   log file is created.
2. **no sensitive data**: the access log writes the method, the path without
   query string, the status and the duration. It writes neither body, nor
   header, nor cookie.
3. **level controlled by the environment**: Nest can be configured to be more or
   less verbose; `DATABASE_LOGGING` stays separate and defaults to `false`.

The `journaliserRequetes()` middleware listens to the `finish` event of the
response. It therefore sees the final status, after the guards and the exception
filter. An example line:

```text
[Nest] ... LOG [HTTP] GET /sante 200 1.2 ms
```

## 6. Variables and secrets

B12 creates no new mandatory variable. It reuses those of B08:

| Variable | Role | Default |
|---|---|---|
| `NODE_ENV` | environment | `development`; `production` in the image |
| `PORT` | HTTP port | `3000` |
| `DATABASE_URL` | PostgreSQL connection | none: mandatory |
| `DATABASE_LOGGING` | SQL logs | `false` |

Two variables concern only the local deployment:

| Variable | Role | Default |
|---|---|---|
| `MIGRATIONS_AU_DEMARRAGE` | apply the migrations in the entrypoint | `true` |
| `PORT_LOCAL` | port published by docker compose on the host machine | `3000` |

Secrets rules:

- `.env.example` is versioned and contains only development values;
- `.env`, `.env.*` and `.env.production` are ignored by Git and by Docker;
- in production, `DATABASE_URL` and the PostgreSQL password come from the server
  environment or a secrets manager;
- a committed secret stays in the Git history: it must be revoked, not only
  deleted.

The `POSTGRES_PASSWORD` password of `docker-compose.yml` is a demonstration
value. It must never be used on an exposed server.

## 7. Startup order with Compose

Docker Compose starts the containers in dependency order, but "started" does not
mean "ready". `depends_on` with `condition: service_healthy` waits for
PostgreSQL's `healthcheck` to succeed before creating the API container.

The database `healthcheck` uses `pg_isready`. The API one uses `/sante/pret`. The
full chain is therefore:

```text
PostgreSQL accepte les connexions
  → l'entrypoint applique les migrations
  → Node démarre
  → /sante/pret répond 200
  → Compose marque l'API « healthy »
```

## 8. Hardening already present and leads

What B12 enables:

- non-privileged user (`USER node`);
- read-only file system in Compose, with a writable `/tmp`;
- removal of all Linux capabilities (`cap_drop: ALL`);
- `no-new-privileges:true`;
- production dependencies only in the final image;
- secrets absent from the image and the repository;
- distinct healthchecks for the database and the API.

What B12 does not do yet, and which belongs to a real deployment:

- push the image to a registry and sign the image;
- terminate TLS in front of the API (the session cookie is `Secure` in
  production);
- manage PostgreSQL backups and restore;
- use a secrets manager (Vault, the host's secret manager);
- add a reverse proxy, a per-IP rate limiter or security headers;
- deploy on Kubernetes or several machines.

## 9. Verification commands

Without Docker, in this folder:

```bash
npm ci
npm run lint
npm test
npm run build
npm run typecheck
```

With Docker, to replay on a machine that has Docker:

```bash
docker compose build
docker compose up -d
docker compose ps
curl -s http://localhost:3000/sante
curl -s http://localhost:3000/sante/pret
docker compose logs --tail=20 api
docker compose down
```

We do not give Docker output in this document: it was not produced in this
environment. The Node test results, however, are real and are in `README.md`.

## 10. Common errors

| Symptom | Likely cause | Fix |
|---|---|---|
| `Cannot find module '/app/dist/main.js'` | `npm run build` failed or `dist` was not copied | check the build stage and `COPY --from` |
| `relation "utilisateur" does not exist` | migrations not applied | leave `MIGRATIONS_AU_DEMARRAGE=true` or run `migration:run:prod` |
| `password authentication failed` | wrong password or URL | check `DATABASE_URL`, encode special characters |
| `EACCES: permission denied` | file copied without read permission for `node` | copy with the right permissions, do not write into the image |
| `unhealthy` while the API responds | `/sante/pret` fails: the database is absent | read `docker compose logs api` and the state of `db` |
| `ECONNREFUSED db:5432` | the API starts before PostgreSQL | keep `condition: service_healthy` |
| The session cookie is not returned | `Secure` requires HTTPS | terminate TLS in front of the API |
| `pg_trgm` missing | extension not installed | migration `0007` enables it; check `postgresql-contrib` |
| Image too big | development dependencies included | keep `npm ci --omit=dev` in the final stage |

## 11. Sources

Consulted on December 6, 2026.

- Docker — Multi-stage builds:
  <https://docs.docker.com/build/building/multi-stage/>
- Docker — Dockerfile reference:
  <https://docs.docker.com/reference/dockerfile/>
- Docker — Build context and `.dockerignore`:
  <https://docs.docker.com/build/building/context/>
- Docker — Control startup and shutdown order in Compose:
  <https://docs.docker.com/compose/how-tos/startup-order/>
- Docker — Compose file reference:
  <https://docs.docker.com/reference/compose-file/>
- Docker Hub — official `node:24.22.1-bookworm-slim` image:
  <https://hub.docker.com/_/node>
- PostgreSQL 18 — `pg_isready`:
  <https://www.postgresql.org/docs/18/app-pg-isready.html>
- TypeORM — Migrations setup: <https://typeorm.io/docs/migrations/setup/>
- NestJS — Logger: <https://docs.nestjs.com/techniques/logger>
- NestJS — Configuration:
  <https://docs.nestjs.com/techniques/configuration>
- The Twelve-Factor App — XI. Logs: <https://12factor.net/logs>
- OWASP — Docker Security Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html>
- Node.js — Global objects, `fetch`: <https://nodejs.org/api/globals.html>
- MDN — 503 Service Unavailable:
  <https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/503>

The explanations and the code are original. No text from a paid course is
reproduced.
