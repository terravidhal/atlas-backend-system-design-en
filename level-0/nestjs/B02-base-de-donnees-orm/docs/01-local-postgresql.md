# Local PostgreSQL — two options

> **Status**: proposal, to be validated by the decision-maker.
> **Date**: December 4, 2026.
> **Goal**: run a real PostgreSQL database for the migrations, the seed, and the
> e2e tests of chapter B02.

## 1. The rule

- **If Docker is available**, use **Docker Compose**: the PostgreSQL version is
  the same as in CI, and the installation is reproducible.
- **If Docker is not available**, use the npm package
  `embedded-postgres@18.7.0-beta.19`, which downloads a local PostgreSQL and
  starts it from Node.js.

Both development options listen on port **5432**. Do not start them at the same
time. The e2e tests, for their part, start their own database on port **55432**:
they touch neither your development database nor its data.

## 2. Option A — Docker Compose

### Check Docker

```bash
docker --version
docker compose version
docker info
```

If `docker info` fails with `permission denied` or `Cannot connect to the
Docker daemon`, move to option B.

### Start the database

From the chapter folder:

```bash
docker compose up -d
docker compose ps
```

The database is ready when the service is `healthy`. Check the logs:

```bash
docker compose logs -f postgres
```

### Connect

```bash
psql "postgres://prets:<mot-de-passe>@localhost:5432/prets"
```

The `POSTGRES_PASSWORD` password is a development value, not a real secret. For
another value, copy `.env.example` to `.env` and change `POSTGRES_PASSWORD`. The
`.env` file is ignored by Git.

### Stop

```bash
docker compose down
```

To also delete the local data:

```bash
docker compose down -v
```

`-v` deletes the volume: the data is lost. Use it only to start from scratch.

## 3. Option B — `embedded-postgres`

### Verified version

As of December 4, 2026, the version installed by this chapter is:

```text
embedded-postgres@18.7.0-beta.19
```

The `beta` suffix comes from this package's publishing convention, which follows
PostgreSQL versions. It is not an unstable version of PostgreSQL itself: it is
the npm number of the 18.7 binary. The package remains a development tool, not a
production dependency.

### Start

```bash
npm run db:start
```

The script creates `.pgdata/` on first launch, starts PostgreSQL on port 5432,
and creates the `prets` database. Keep the terminal open while you work.

### Stop

In the terminal running the database, `Ctrl+C`. From another terminal:

```bash
npm run db:stop
```

`db:stop` reads the PID in `.pgdata/postmaster.pid` and sends a clean shutdown to
PostgreSQL. The terminal that launched `npm run db:start` stays open: finish it
with `Ctrl+C`.

### Data and cleanup

- The data is in `./.pgdata/`, ignored by Git.
- To start from scratch, stop the database then delete `.pgdata/`.
- Never commit `.pgdata/`: it is local data, not code.

### Connect

```bash
psql "postgres://prets:<mot-de-passe>@localhost:5432/prets"
```

## 4. Environment variables

```bash
cp .env.example .env
```

The `.env.example` file contains:

```dotenv
POSTGRES_DB=prets
POSTGRES_USER=prets
POSTGRES_PASSWORD=<valeur de .env.example>
DATABASE_URL=postgres://prets:<mot-de-passe>@localhost:5432/prets
DATABASE_LOGGING=false
PORT=3000
```

The application reads `DATABASE_URL` and refuses to start if it is missing or if
it is not a PostgreSQL URL. The real `.env` file stays ignored by Git. In
production, secrets come from a vault or from variables provided by the
platform, never from the repository.

## 5. What the e2e tests do

The tests do not assume that your development database is running. They start a
disposable database with `embedded-postgres` on port 55432, create the
`prets_test` database, run the migrations, insert the demonstration data, then
stop and delete the temporary folder.

```bash
npm run test:e2e
```

This approach has a cost: the first startup is slower than a unit test. In
exchange, the test proves the real PostgreSQL constraints, not a fake server.

## 6. Frequent errors

| Symptom | Probable cause | Correction |
|---|---|---|
| `Cannot connect to the Docker daemon` | Docker is not started or the user lacks permissions | start Docker, or move to `embedded-postgres` |
| `bind: address already in use` on `5432` | another PostgreSQL is already listening | stop the other service or change the port |
| `password authentication failed` | password different from `.env` | check `POSTGRES_PASSWORD` and `DATABASE_URL` |
| `database "prets" does not exist` | the database was not created | `npm run db:start`, or `createdb` with Docker |
| `embedded-postgres` fails at startup | missing symbolic links | the script uses `autoRehydrateSymlinks: true`; check that `npm ci` installed `@embedded-postgres/linux-x64` |
| `EADDRINUSE` on `55432` | two e2e test runs at the same time | stop the other run |

## 7. Sources

Consulted on December 4, 2026.

- Docker — Documentation: <https://docs.docker.com/>.
- Docker Compose — Documentation: <https://docs.docker.com/compose/>.
- Official PostgreSQL image: <https://hub.docker.com/_/postgres>.
- `embedded-postgres` — repository and README:
  <https://github.com/leinelissen/embedded-postgres>.
- `embedded-postgres` — npm page:
  <https://www.npmjs.com/package/embedded-postgres>.
- PostgreSQL — supported versions:
  <https://www.postgresql.org/support/versioning/>.
- The Twelve-Factor App — Config: <https://12factor.net/config>.
