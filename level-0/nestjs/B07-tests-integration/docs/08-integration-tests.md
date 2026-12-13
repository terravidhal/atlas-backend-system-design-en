# Integration tests — chapter B07 notes

> This document complements `GUIDE.md`. It explains what an integration test
> proves beyond a unit test, how to start a real database, how to isolate each
> test and how to build data without making the suite fragile.

## 1. Unit, integration, e2e

The three words are not quality levels: they are **scopes**.

| Type | What it involves | Example |
|---|---|---|
| **Unit** | An isolated class, with test doubles. | `AuthService` rejects a suspended account. |
| **Integration** | The real code against a real database, a real SQL adapter or a real HTTP route. | The `pas_de_chevauchement` constraint rejects two active loans. |
| **e2e** | The complete journey, from the HTTP client to storage. | Register, log in, read `/sessions/moi`, log out. |

B06 went deeper into the first. B05 already had e2e tests, but they shared the same
data for the duration of a file. B07 adds an integration suite where **each test
starts from an empty database**.

An integration test does not replace a unit test: it costs more, it starts
PostgreSQL and it is slower. We use it to prove what a fake repository cannot
prove:

- a migration really creates the tables, the indexes and the constraints;
- the TypeORM adapter really sends the expected query;
- a transaction or an `ON DELETE CASCADE` behaves as expected;
- the real HTTP route, the pipe, the guard and the filter work together.

## 2. Starting a real database

`test/support/base-de-test.ts` has existed since B02. It:

1. deletes the old `.pgdata-test` folder;
2. starts a disposable PostgreSQL with `embedded-postgres` on port `55432`;
3. creates the `prets_test` database;
4. opens a `DataSource` and applies **all the migrations**;
5. gives the URL back to the Nest application through `DATABASE_URL`.

```ts
const dataSource = new DataSource(construireOptionsBase());
await dataSource.initialize();
await dataSource.runMigrations();
```

`runMigrations()` is the important difference with `synchronize: true`. The
schema comes from the files in `migrations/`, not from an automatic comparison
between the entities and the database. An integration test therefore verifies
the same schema as a real deployment.

The chapter stays without Docker: `embedded-postgres` is already the option
chosen since B02. `docker compose up -d` remains possible to start the
application by hand.

## 3. One context per file, an empty database per test

Each integration file follows the same rhythm:

```ts
let contexte: ContexteIntegration;

beforeAll(async () => {
  contexte = await demarrerIntegration();
}, 120000);

beforeEach(async () => {
  await nettoyerBase(contexte.base);
});

afterAll(async () => {
  if (contexte) {
    await contexte.fermer();
  }
}, 120000);
```

- `beforeAll` starts PostgreSQL, applies the migrations, compiles `AppModule`
  and opens the Nest application.
- `beforeEach` empties the tables. Each test sees the identifiers restart at 1.
- `afterAll` closes the application, destroys the `DataSource` and stops
  PostgreSQL.

Why one database per file rather than one database for the whole suite? Because
two Vitest files could otherwise fight over the same port and the same folder.
The configuration already imposes `fileParallelism: false`, but starting a
database per file makes the rule obvious and also isolates the failures.

## 4. Cleaning up: `TRUNCATE` rather than a transaction

Two common strategies exist.

### 4.1 Transaction per test

The test opens a transaction, runs the query, then does a `ROLLBACK`. Very fast,
but **all the tested code must use the same connection** as the transaction.
Here, the Nest application has its own connection pool: a transaction opened by
the test does not see the queries made by the application. The strategy
therefore does not work as is.

### 4.2 `TRUNCATE` before each test

```sql
TRUNCATE TABLE
  emprunt,
  materiel,
  session_utilisateur,
  tentative_connexion,
  utilisateur
RESTART IDENTITY CASCADE;
```

- `RESTART IDENTITY` resets the sequences to their start;
- `CASCADE` includes the tables that reference those in the list;
- the database starts empty, whatever the order of the tests.

This is the chosen strategy. It is simple to read and hard to break. Its cost: an
`ACCESS EXCLUSIVE` on the tables, acceptable for a suite that runs file by file.

`TRUNCATE` does not trigger the `ON DELETE` triggers, unlike `DELETE`. This is
not a problem here: the cleanup is not meant to test a cascade. The cascade is
tested separately with a real `DELETE FROM utilisateur`.

## 5. Data factories

A factory creates a ready-to-use row without going through HTTP:

```ts
const proprietaire = await creerUtilisateur(contexte.base.dataSource, {
  email: 'proprietaire@exemple.test',
  nom: 'Camille',
});

await creerMateriel(contexte.base.dataSource, {
  proprietaireId: proprietaire.id,
  nom: 'Perceuse',
});
```

Rules of the B07 factories:

1. **A readable default, explicit options.** `nom` is `Perceuse` by
   default; a test that wants another name writes it.
2. **The real hash.** The users are created with Argon2id, not with a
   `hash` string. A real login must be able to work on these accounts.
3. **No global state.** The factory receives the `DataSource` and writes only to
   the current database.
4. **No dependency on order.** It does not assume that another row already
   exists, except when the test says so clearly (`proprietaireId`).

We use a factory for the **setting** (a suspended account, an owner,
hidden equipment). We use the HTTP route for the **tested journey**
(registration, login, logout). Mixing the two loses the proof:
if registration goes through a factory, registration is no longer tested.

## 6. Complete journeys and errors

The B07 tests cover:

- registration: validation, normalization, Argon2id hash, unique email;
- login: `HttpOnly` cookie, session in the database, 8-hour expiration;
- limiting: five failures, then `429` with `retry_after_secondes`;
- logout: deletion of the row and rejection of the old cookie;
- errors: `400`, `401`, `404`, `409`, `429` in RFC 9457 format;
- the catalogue: SQL pagination, hidden equipment;
- the schema: migrations, exclusion constraint, `ON DELETE CASCADE`.

For an error, we do not only verify the HTTP code. We also verify:

```ts
expect(reponse.headers['content-type']).toContain(
  'application/problem+json',
);
expect(reponse.body).toMatchObject({
  type: expect.any(String),
  title: expect.any(String),
  status: 400,
  detail: expect.any(String),
  instance: expect.any(String),
});
```

A test that only looks at `reponse.status` would let an error that does not
respect the contract through. A test that compares the whole response breaks at
the first added field: we verify the fields that carry the contract, not the
future details.

## 7. What B07 does not test

- **The unit tests already covered by B06.** We do not rewrite the isolated rules.
- **Third-party libraries.** We verify our use of Argon2id, not the
  algorithm itself.
- **The browser.** Supertest simulates HTTP requests; it does not prove
  that a real browser sends back a `Secure` cookie over HTTPS.
- **Load.** No performance measurement here: that is the role of the
  next projects.
- **Deployment.** Docker and production arrive in B12.

## 8. Common errors

| Symptom | Cause | Fix |
|---|---|---|
| `EADDRINUSE` on port `55432` | another e2e suite is still running | stop the other run, then relaunch |
| The test passes alone but fails in a suite | data was not cleaned | check `beforeEach` and the list of tables |
| `relation ... does not exist` | the migrations were not applied | call `runMigrations()` in the support |
| An expected identifier is no longer the same | `RESTART IDENTITY` missing | add `RESTART IDENTITY` to the `TRUNCATE` |
| A test depends on another | a factory reuses a row created elsewhere | create the data in the test, let `beforeEach` empty |
| `TRUNCATE` fails on a foreign key | `CASCADE` missing or forgotten table | add `CASCADE`, list all the business tables |
| The cookie is not found | the `set-cookie` header is an array | read the first element, then keep the `session=...` pair |
| A `409` arrives instead of a `400` | the body is valid but the email already exists | check the test order and the empty database |
| `showMigrations()` returns `true` | a migration was not applied | read the output of `runMigrations()` |
| The test stays blocked | PostgreSQL did not start | look at the logs, check the `.pgdata-test` folder |

### A test that depends on order

```ts
it('crée un compte', async () => {
  await request(app.getHttpServer()).post('/utilisateurs').send({ ... });
});

it('refuse le même email', async () => {
  // Assumes the previous test created the account: fragile.
});
```

With `beforeEach`, the second test does not see the first test's account. It
must create it itself. This is longer to write, but the test can be run alone and
in any order.

## 9. Sources

- NestJS — Testing: <https://docs.nestjs.com/fundamentals/testing>
- TypeORM — Migrations, Setup: <https://typeorm.io/docs/migrations/setup/>
- PostgreSQL 18 — Constraints:
  <https://www.postgresql.org/docs/18/ddl-constraints.html>
- PostgreSQL 18 — TRUNCATE:
  <https://www.postgresql.org/docs/18/sql-truncate.html>
- RFC 9457 — Problem Details for HTTP APIs:
  <https://www.rfc-editor.org/rfc/rfc9457.html>
- Vitest — Coverage: <https://vitest.dev/guide/coverage>
- supertest — HTTP assertions made easy via superagent:
  <https://github.com/forwardemail/supertest>

These pages are free and were consulted for this chapter. No text from a paid
course is reproduced.
