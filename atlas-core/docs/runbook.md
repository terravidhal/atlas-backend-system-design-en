# Runbook — start, stop, diagnose

## 1. Local start

```bash
npm ci
cp .env.example .env
docker compose -p atlas-core up -d db   # or: npm run db:start
npm run migration:run
npm run start:dev
```

## 2. Check

```bash
curl -s http://127.0.0.1:3000/health
curl -s http://127.0.0.1:3000/health/ready
```

- `/health` must respond `200 {"status":"ok"}`.
- `/health/ready` must respond `200 {"status":"ok","database":"ok"}`.

## 3. Stop

```bash
docker compose -p atlas-core down -v
```

or `npm run db:stop`. `down -v` removes the development volume: this is intended
for a lab, never for production.

## 4. Incident: the API does not start

1. Read the configuration error: a missing or malformed `DATABASE_URL`, or a
   missing or too-short `JWT_SECRET` (fewer than 32 characters), stops startup
   **on purpose**.
2. Check that PostgreSQL is listening:
   `docker compose -p atlas-core ps`, or `pg_isready -h 127.0.0.1 -p 55432`.
3. Check the migrations: `npm run migration:show`.
4. Check the JSON logs: the `Bootstrap` line indicates the port and the
   environment, without any secret.

## 4.1 Incident: all logins return 401

- Check that an account exists (`POST /auth/register`).
- Check that `JWT_SECRET` has not changed between two starts: a new secret
  invalidates all in-flight access tokens.
- An already-used refresh token is rejected **and** revokes its family: this is
  intended. Log in again with the password.

## 5. Incident: `/health/ready` returns 503

- The database is stopped, slow, or the pool is saturated.
- The technical detail is in the server logs, not in the response.
- Restart the database, then try again. Do not restart the API in a loop: it is
  alive, it is its dependency that is missing.

## 6. Incident: a route returns 500

1. Get the `X-Request-Id` returned to the client.
2. Look up this `requestId` in the JSON logs: the `exception` line contains the
   stack.
3. Fix it, add a failing test, then re-run.

## 7. Rollback

- A migration: `npm run migration:revert` (one migration at a time).
- Inside the image, with the same configuration as the API:

  ```sh
  docker compose -p atlas-core run --rm --no-deps --entrypoint node api \
    ./node_modules/typeorm/cli.js migration:revert -d dist/config/data-source.js
  ```

- An image: redeploy the previous tag, then check `/health/ready`.
- The schema is never modified by hand in production.

## 7.1 Verify a full deployment

```sh
POSTGRES_PORT_LOCAL=55445 PORT_LOCAL=3100 \
  sudo sh scripts/compose-smoke.sh
```

The script builds the image, applies the migrations at startup, runs the
authenticated HTTP flow, reverts the last migration, checks that the `users`
table has disappeared, then re-applies the migrations. It cleans everything up
at the end.

## 7.2 Check the contract

```sh
npm run openapi:check     # openapi.yaml up to date
npm run test:contract     # real responses against the contract
```

## 8. Cleaning up a lab

```bash
docker compose -p atlas-core down -v
docker compose -p atlas-core-test -f compose.test.yaml down -v --remove-orphans
```

Never run a global `docker system prune` on the shared lab machine.
