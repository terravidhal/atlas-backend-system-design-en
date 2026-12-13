# Demo data — the seed

> **Date**: December 5, 2026.
> **Goal**: start from an empty database and get enough data to test the routes
> and the constraints, without inventing it by hand each time.

## 1. Command

With a local database started and an `.env` file:

```bash
npm run migration:run
npm run seed
```

The script:

1. opens the connection with the same `DataSource` as the CLI;
2. looks for each data item before inserting it;
3. inserts only what is missing;
4. prints an account;
5. closes the connection.

## 2. Data created

| Table | Data |
|---|---|
| `utilisateur` | Camille and Alex (`utilisateur`), Morgan (`admin`) |
| `categorie` | Outillage, Cuisine, Jardin |
| `materiel` | Perceuse (Outillage), Échelle (Outillage, Jardin), Machine à raclette (Cuisine), Appareil à fondue (Cuisine, masked) |
| `emprunt` | an `en_attente` request from Alex on the Perceuse, from December 10 to 17, 2026 |

Since B09, the seed also creates the categories and the `materiel_categorie`
links. Since B10, Morgan is an administrator: he is used to test the routes
reserved for admins and the management of other accounts' materials. The seed
remains idempotent: a second run completes the missing links without creating a
duplicate.

No city or country name is used. Since B03, the seed no longer stores a fake
string: it hashes a demo password with Argon2id before insertion. This password
is not a real secret; it is only used for a local database. Since B05, you can use
it to log in:

```bash
curl -s -c cookies.txt -X POST http://localhost:3000/sessions \
  -H 'Content-Type: application/json' \
  -d '{"email":"camille@exemple.test","mot_de_passe":"demonstration-locale-2026"}'
```

The session cookie is written to `cookies.txt`. Never commit this file: it
contains a demo token.

## 3. Why the seed is idempotent

The seed does not do `DELETE` then `INSERT`. It looks up by a stable key (email
for a user, owner and name for a material, material, borrower, and start date for
a loan). Two runs therefore give the same result, without a duplicate and
without erasing the existing data.

This is tested in e2e:

```ts
await seedDonneesDeDemonstration(base.dataSource);
await expect(depot.count()).resolves.toBe(avant);
```

## 4. What the seed is not

- It is not a migration: the demo data must not be applied in production.
- It is not a backup: deleting `.pgdata/` or the Docker volume erases
  everything.
- It is not a full test dataset: the e2e tests use the same functions, but in a
  throwaway database created for the occasion.

## 5. Common errors

| Symptom | Probable cause | Fix |
|---|---|---|
| `relation "utilisateur" does not exist` | the migrations were not run | `npm run migration:run` |
| `duplicate key value violates unique constraint "utilisateur_email_cle"` | the lookup function was bypassed | check `assurerUtilisateur` |
| `DATABASE_URL est obligatoire` | `.env` missing | `cp .env.example .env` |
| `password authentication failed` | password different from the database | align `.env` and the container or `embedded-postgres` |
| the seed always prints 0 | you are looking at another database | check the port and the database name in `DATABASE_URL` |

## 6. Sources

Consulted on December 4, 2026.

- TypeORM — `Repository` and `EntityManager`:
  <https://typeorm.io/docs/working-with-entity-manager/working-with-entity-manager>.
- TypeORM — DataSource:
  <https://typeorm.io/docs/data-source/data-source>.
- PostgreSQL 18 — `INSERT`:
  <https://www.postgresql.org/docs/18/sql-insert.html>.
- The Twelve-Factor App — Config: <https://12factor.net/config>.
