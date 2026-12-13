# Migrations — create, run, revert

> **Date**: December 5, 2026.
> **Rule**: `synchronize: false`. The schema changes only through a versioned,
> reviewed and committed migration.

## 1. Why migrations

An ORM can modify the tables automatically (`synchronize: true`). That is handy
for a draft, dangerous for a real database: a class change can drop a column,
and nobody re-reads the SQL.

A migration is a versioned file with two functions:

- `up`: applies the change;
- `down`: reverts it.

TypeORM records the migrations already applied in the `migrations` table. At
startup, it compares the files with this table. It does not replay a migration
that is already recorded.

## 2. Configuration

`src/config/database.config.ts` sets the important points:

```ts
{
  synchronize: false,
  migrationsRun: false,
  migrationsTableName: 'migrations',
  migrations: ['migrations/*.ts'],
}
```

- `synchronize: false`: no automatic modification of the schema.
- `migrationsRun: false`: the application does not run the migrations at
  startup. We run them explicitly, to see what happens.
- `migrationsTableName: 'migrations'`: the migration log.
- `migrations: ['migrations/*.ts']`: the files are loaded by the CLI and by the
  tests. In production, we would also use the compiled files.

## 3. The migrations of the chapter

| File | What it does |
|---|---|
| `migrations/1764850000000-CreerSchemaInitial.ts` | creates the `btree_gist` extension, the tables `utilisateur`, `materiel`, `emprunt`, their keys and their `CHECK` constraints (B02) |
| `migrations/1764850100000-AjouterContraintesEtIndex.ts` | adds the `pas_de_chevauchement` exclusion constraint and the indexes (B02) |
| `migrations/1764850200000-AjouterEmailNormaliseUtilisateur.ts` | adds the unique index `utilisateur_email_normalise_cle` on `lower(email)` (B03) |
| `migrations/1764850300000-AjouterSessionsEtTentatives.ts` | creates `session_utilisateur` (hashed token, expiration) and `tentative_connexion` (counting of failures) (B05) |

The numeric prefix is a timestamp. It gives the order of application. Do not
rename a file already applied in production: that would change its identity.

## 4. Commands

### See the state

```bash
npm run migration:show
```

Displays `[X]` for an applied migration and `[ ]` for a pending migration.

### Run the migrations

```bash
npm run migration:run
```

TypeORM applies the pending migrations, in order, then writes one line per
migration in the `migrations` table. By default, the whole thing runs in a
transaction: if a migration fails, nothing is committed.

### Revert the last migration

```bash
npm run migration:revert
```

TypeORM calls `down` of the last applied migration and removes its line from the
log. Run the command again to revert the one before it.

### Create an empty migration

```bash
npm run migration:create migrations/ExempleDeMigration
```

The command creates a file with empty `up` and `down` functions. It is up to you
to write the SQL. To generate a migration from a difference between the entities
and the database, TypeORM offers `migration:generate`, but it needs an
accessible database and a review of the produced SQL. The chapter writes the
migrations by hand to learn what they contain.

## 5. Full verification

With a local database started (`docker compose up -d` or `npm run db:start`) and
an `.env` file:

```bash
npm run migration:show
npm run migration:run
npm run migration:show
npm run migration:revert
npm run migration:revert
npm run migration:revert
npm run migration:revert
npm run migration:show
npm run migration:run
```

After the four `revert`s, the tables must have disappeared. After the last
`migration:run`, they come back. The e2e tests do the same thing automatically
in a disposable database.

### Expected result (TypeORM CLI format)

Before `migration:run`:

```text
[ ] CreerSchemaInitial1764850000000
[ ] AjouterContraintesEtIndex1764850100000
[ ] AjouterEmailNormaliseUtilisateur1764850200000
[ ] AjouterSessionsEtTentatives1764850300000
```

After `migration:run`:

```text
[X] 1 CreerSchemaInitial1764850000000
[X] 2 AjouterContraintesEtIndex1764850100000
[X] 3 AjouterEmailNormaliseUtilisateur1764850200000
[X] 4 AjouterSessionsEtTentatives1764850300000
```

After a `migration:revert`, the fourth one goes back to `[ ]`. A final
`migration:run` re-applies it. The e2e tests do the same thing in a disposable
database.

## 6. What you must not do

- Modify a migration already applied in production: create a new migration.
- Set `synchronize: true` "just to go faster": the schema becomes
  unpredictable.
- Run `migration:run` in production without a backup or a restore test.
- Write an empty `down`: a migration that cannot be reverted is a one-way trip.
- Mix a schema migration and a large data migration without thinking about the
  locking time.

## 7. Sources

Consulted on December 4, 2026.

- TypeORM — Migrations, setup:
  <https://typeorm.io/docs/migrations/setup/>.
- TypeORM — Running migrations:
  <https://typeorm.io/docs/migrations/executing>.
- TypeORM — Reverting migrations:
  <https://typeorm.io/docs/migrations/reverting>.
- TypeORM — DataSource:
  <https://typeorm.io/docs/data-source/data-source>.
- NestJS — Database:
  <https://docs.nestjs.com/techniques/database>.
- PostgreSQL 18 — `ALTER TABLE`:
  <https://www.postgresql.org/docs/18/sql-altertable.html>.
- PostgreSQL 18 — Transactions:
  <https://www.postgresql.org/docs/18/tutorial-transactions.html>.
