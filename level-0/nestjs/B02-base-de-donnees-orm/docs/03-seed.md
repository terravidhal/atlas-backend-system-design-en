# Demonstration data — the seed

> **Status**: proposal, to be validated by the decision-maker.
> **Date**: December 4, 2026.
> **Goal**: start from an empty database and get enough data to test the routes
> and the constraints, without inventing it by hand every time.

## 1. Command

With a local database running and a `.env` file:

```bash
npm run migration:run
npm run seed
```

The script:

1. opens the connection with the same `DataSource` as the CLI;
2. looks up each piece of data before inserting it;
3. inserts only what is missing;
4. prints a count;
5. closes the connection.

## 2. Created data

| Table | Data |
|---|---|
| `utilisateur` | Camille, Alex, Morgan (moderator) |
| `materiel` | Drill, Ladder, Raclette machine, Fondue set (masked) |
| `emprunt` | an `en_attente` request from Alex for the Drill, from December 10 to 17, 2026 |

No city or country name is used. The stored password is
`demonstration-a-remplacer-en-b5`: it is not a real hash and it is not a secret.
Chapter B05 will produce a real Argon2id hash.

## 3. Why the seed is idempotent

The seed does not do `DELETE` then `INSERT`. It looks up by a stable key (email
for a user, owner and name for an item, item, borrower, and start date for a
loan). Two runs therefore give the same result, without duplicates and without
erasing existing data.

This is tested in e2e:

```ts
await seedDonneesDeDemonstration(base.dataSource);
await expect(depot.count()).resolves.toBe(avant);
```

## 4. What the seed is not

- It is not a migration: demonstration data must not be applied in production.
- It is not a backup: deleting `.pgdata/` or the Docker volume erases
  everything.
- It is not a complete test dataset: the e2e tests use the same functions, but
  in a disposable database created for the occasion.

## 5. Frequent errors

| Symptom | Probable cause | Correction |
|---|---|---|
| `relation "utilisateur" does not exist` | the migrations were not run | `npm run migration:run` |
| `duplicate key value violates unique constraint "utilisateur_email_cle"` | the lookup function was bypassed | check `assurerUtilisateur` |
| `DATABASE_URL est obligatoire` | `.env` missing | `cp .env.example .env` |
| `password authentication failed` | password different from the database | align `.env` and the container or `embedded-postgres` |
| the seed still shows 0 | you are looking at another database | check the port and database name in `DATABASE_URL` |

## 6. Sources

Consulted on December 4, 2026.

- TypeORM — `Repository` and `EntityManager`:
  <https://typeorm.io/docs/working-with-entity-manager/working-with-entity-manager>.
- TypeORM — DataSource:
  <https://typeorm.io/docs/data-source/data-source>.
- PostgreSQL 18 — `INSERT`:
  <https://www.postgresql.org/docs/18/sql-insert.html>.
- The Twelve-Factor App — Config: <https://12factor.net/config>.
