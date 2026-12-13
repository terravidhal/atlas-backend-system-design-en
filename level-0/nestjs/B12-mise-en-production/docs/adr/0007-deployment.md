# ADR-0007 — Deployment: multi-stage image, Compose and migrations at startup

> **Date**: December 6, 2026.
> **Status**: proposed, to be validated by the decision-maker.
> **Context**: chapter B12, from the final code of B11. No push to GitHub, no
> real deployment in this environment.

## Context

Until B11, the application is launched with `npm run start:dev` on a development
machine. To put it into production, four questions must be answered:

1. how to build a reproducible artifact?
2. how to start PostgreSQL and the API together?
3. when to apply the migrations?
4. how to know whether an instance can receive traffic?

The decisions of 06/12 do not change: Argon2id, 8-hour server session,
`HttpOnly`/`SameSite=Lax` cookie (`Secure` in production), 5 attempts per 15
minutes, RFC 9457 errors, TypeORM 1.1.4, TypeScript 6.0.3 and
`synchronize: false`.

## Decision

1. **Multi-stage Docker image.**
   - `construction` stage: `node:24.22.1-bookworm-slim`, `npm ci`,
     `npm run build`.
   - `production` stage: same base, `npm ci --omit=dev`, copy of `dist/` and of
     `docker/`.
   - The final image contains neither TypeScript, nor the NestJS CLI, nor the
     test dependencies.

2. **Non-privileged user.** The image ends with `USER node`. The application
   listens on `3000`, a non-privileged port.

3. **Migrations compiled and applied at startup.**
   - `npm run build` compiles `src/` then `migrations/` into `dist/`.
   - `optionsDepuisEnvironnement()` chooses `dist/migrations/*.js` when
     `NODE_ENV=production`.
   - `docker/entrypoint.sh` runs `migration:run:prod` before `node dist/main.js`.
   - `MIGRATIONS_AU_DEMARRAGE=false` lets you move the migrations to a separate
     job.

4. **Two distinct probes.**
   - `GET /sante`: process liveness, without dependency.
   - `GET /sante/pret`: readiness, with `SELECT 1` on PostgreSQL.
   - A failure of the second returns an RFC 9457 `503`.

5. **Logs to standard output.** A middleware logs the method, path, status and
   duration. It writes neither body, nor header, nor cookie. No log file is
   managed by the application.

6. **Docker Compose for the local demonstration.** Two services (`db` and
   `api`), `depends_on` with `condition: service_healthy`, a named volume for
   PostgreSQL and healthchecks. The API runs with a read-only file system,
   `cap_drop: ALL` and `no-new-privileges:true`.

7. **No new mandatory variable.** B12 reuses `NODE_ENV`, `PORT`, `DATABASE_URL`
   and `DATABASE_LOGGING` from B08, and adds only two local deployment settings:
   `MIGRATIONS_AU_DEMARRAGE` and `PORT_LOCAL`.

## Alternatives examined

| Alternative | Why it is not chosen here |
|---|---|
| `synchronize: true` | destroys reproducibility and can delete data |
| migration in `main.ts` | mixes the HTTP startup and a schema operation, harder to disable |
| a single Docker stage | embeds the compiler and the test dependencies, a bigger and more exposed image |
| `node:latest` | non-reproducible version; the base pins the versions |
| Kubernetes from B12 | outside the scope of the training; Compose is enough to explain the notions |
| a healthcheck that queries the database on `/sante` | a database incident would cause unnecessary restarts |

## Consequences

- The image is smaller and contains no secrets.
- The deployment is reproducible: same image, same migrations.
- With several instances, the migrations at startup can overlap: a separate
  deployment job or an explicit lock will be needed.
- The `Secure` cookie requires HTTPS: a real deployment must terminate TLS in
  front of the API. Compose in local HTTP is not enough to test the sign-in in a
  browser.
- The chapter does not address the image registry, the backups, the secrets
  manager or the multi-machine deployment: these are separate topics.

## Verification

- `npm ci`, `npm run lint`, `npm test`, `npm run build` and `npm run typecheck`
  pass in this folder.
- The compiled production migration was applied on a disposable PostgreSQL 18.7:
  seven migrations run.
- `docker build` and `docker compose up` were not run in this environment. The
  commands are provided in `docs/13-going-to-production.md` to be replayed on a
  machine with Docker.

## References

- Docker — Multi-stage builds:
  <https://docs.docker.com/build/building/multi-stage/>
- Docker — Control startup and shutdown order in Compose:
  <https://docs.docker.com/compose/how-tos/startup-order/>
- TypeORM — Migrations setup: <https://typeorm.io/docs/migrations/setup/>
- The Twelve-Factor App — XI. Logs: <https://12factor.net/logs>
- OWASP — Docker Security Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html>
