# Local PostgreSQL — two options

> **Status**: proposal, to be validated by the decision-maker.
> **Date**: 4 December 2026.
> **When to use it**: from chapter B02, when the project needs a real database.
> The B01 skeleton opens no PostgreSQL connection.

## 1. The rule

- **If Docker is reachable**, use **Docker Compose**: the PostgreSQL version is
  the same as in CI, and the installation is reproducible.
- **If Docker is not reachable**, use the npm package
  **`embedded-postgres`**: it downloads a local PostgreSQL and starts it from
  Node.js, without a container.

Both options listen on port `5432`. Do not start them at the same time.

On the writing machine, the Docker socket is present; option A was therefore
retained as the main path. This may vary from one machine to another.

## 2. Option A — Docker Compose

### Check Docker

```bash
docker --version
docker compose version
docker info
```

If `docker info` fails with `permission denied` or `Cannot connect to the
Docker daemon`, switch to option B.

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

As of 4 December 2026, the version that matches PostgreSQL 18.7 is:

```text
embedded-postgres@18.7.0-beta.19
```

The `beta` suffix comes from this package's convention, which follows the
PostgreSQL versions. It is not an unstable version of PostgreSQL itself: it is
the npm release number of the 18.7 binary. The rule « no beta in the base »
applies to the application dependencies; here, it is an optional local tool,
installed only if Docker is absent.

### Install

```bash
npm install --save-dev embedded-postgres@18.7.0-beta.19
```

The package needs post-installation scripts to create symbolic links. If your
package manager blocks them, see the official README:
<https://github.com/leinelissen/embedded-postgres#readme>.

### Start with a script

Create `scripts/postgres-embedded.mjs` (this file is not needed in the B01
skeleton):

```js
import EmbeddedPostgres from 'embedded-postgres';

// Local development database, stored in .pgdata/ (ignored by Git).
const pg = new EmbeddedPostgres({
  databaseDir: './.pgdata',
  user: 'prets',
  password: '<mot-de-passe>',
  port: 5432,
  persistent: true,
  autoRehydrateSymlinks: true,
});

await pg.initialise();
await pg.start();
await pg.createDatabase('prets');

console.log('PostgreSQL local démarré sur le port 5432.');
```

Run it:

```bash
node scripts/postgres-embedded.mjs
```

Keep the process running while you work. To stop it, use `Ctrl+C` or call
`pg.stop()` in a shutdown script.

### Data and cleanup

- The data is in `./.pgdata/`, ignored by Git.
- To start from scratch, stop the process then delete `.pgdata/`.
- Never commit `.pgdata/`: it is local data, not code.

### Connect

```bash
psql "postgres://prets:<mot-de-passe>@localhost:5432/prets"
```

## 4. Environment variables

Chapter B02 will read a connection URL, never a password hard-coded in the code.
Example of an `.env.example` file:

```dotenv
POSTGRES_DB=prets
POSTGRES_USER=prets
POSTGRES_PASSWORD=<valeur de .env.example>
DATABASE_URL=postgres://prets:<mot-de-passe>@localhost:5432/prets
PORT=3000
```

The real `.env` file stays ignored by Git. In production, secrets come from a
vault or from variables provided by the platform, not from the repository.

## 5. Common errors

| Symptom | Probable cause | Fix |
|---|---|---|
| `Cannot connect to the Docker daemon` | Docker is not started or the user lacks permissions | start Docker, or switch to `embedded-postgres` |
| `bind: address already in use` on `5432` | another PostgreSQL is already listening | stop the other service or change the port |
| `password authentication failed` | password differs from `.env` | check `POSTGRES_PASSWORD` and `DATABASE_URL` |
| `database "prets" does not exist` | the database was not created | `createDatabase('prets')` or `createdb` |
| `embedded-postgres` fails at startup | missing symbolic links | enable `autoRehydrateSymlinks: true` or follow the README |

## 6. Sources

- Docker — Documentation: <https://docs.docker.com/>.
- Docker Compose — Documentation: <https://docs.docker.com/compose/>.
- Official PostgreSQL image: <https://hub.docker.com/_/postgres>.
- `embedded-postgres` — repository and README:
  <https://github.com/leinelissen/embedded-postgres>.
- `embedded-postgres` — npm page:
  <https://www.npmjs.com/package/embedded-postgres>.
- PostgreSQL — supported versions:
  <https://www.postgresql.org/support/versioning/>.
