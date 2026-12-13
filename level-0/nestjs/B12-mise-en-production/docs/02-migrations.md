# Migrations — create, run, revert

> **Date**: December 5, 2026.
> **Rule**: `synchronize: false`. The schema only changes through a versioned,
> reviewed and committed migration.

## 1. Why migrations

An ORM can modify the tables automatically (`synchronize: true`). It is handy
for a draft, dangerous for a real database: a class change can drop a column,
and nobody re-reads the SQL.

A migration is a versioned file with two functions:

- `up`: applies the change;
- `down`: reverts it.

TypeORM records the migrations already applied in the `migrations` table. On
startup, it compares the files with this table. It does not replay a migration
already recorded.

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

- `synchronize: false`: no automatic change to the schema.
- `migrationsRun: false`: the application does not run the migrations on
  startup. We run them explicitly, to see what happens.
- `migrationsTableName: 'migrations'`: the migration log.
- `migrations: ['migrations/*.ts']`: the files are loaded by the CLI and by the
  tests. In production, we would also use the compiled files.

## 3. The migrations of the chapter

| File | What it does |
|---|---|
| `migrations/1764850000000-CreerSchemaInitial.ts` | creates the `btree_gist` extension, the tables `utilisateur`, `materiel`, `emprunt`, their keys and their `CHECK` (B02) |
| `migrations/1764850100000-AjouterContraintesEtIndex.ts` | adds the exclusion constraint `pas_de_chevauchement` and the indexes (B02) |
| `migrations/1764850200000-AjouterEmailNormaliseUtilisateur.ts` | adds the unique index `utilisateur_email_normalise_cle` on `lower(email)` (B03) |
| `migrations/1764850300000-AjouterSessionsEtTentatives.ts` | creates `session_utilisateur` (hashed token, expiration) and `tentative_connexion` (failure counting) (B05) |
| `migrations/1764850400000-AjouterCategoriesEtLiaisons.ts` | creates `categorie` and the link table `materiel_categorie` of the many-to-many (B09) |
| `migrations/1764850500000-AjouterRolesAdminEtUtilisateur.ts` | converts the old roles and replaces the constraint with `utilisateur` and `admin` (B10) |
| `migrations/1764850600000-AjouterIndexRechercheEtStatistiques.ts` | enables `pg_trgm`, replaces the sort index and adds the search and filter indexes (B11) |

The numeric prefix is a timestamp. It gives the application order. Do not
rename a file already applied in production: that would change its identity.

## 4. Commands

### See the status

```bash
npm run migration:show
```

Shows `[X]` for an applied migration and `[ ]` for a pending migration.

### Run the migrations

```bash
npm run migration:run
```

TypeORM applies the pending migrations, in order, then writes one row per
migration into the `migrations` table. By default, the whole set runs in a
transaction: if one migration fails, nothing is committed.

### Revert the last migration

```bash
npm run migration:revert
```

TypeORM calls the `down` of the last applied migration and removes its row from
the log. Run the command again to revert the one before.

### Create an empty migration

```bash
npm run migration:create migrations/ExempleDeMigration
```

The command creates a file with empty `up` and `down` functions. It is up to
you to write the SQL. To generate a migration from a gap between the entities
and the database, TypeORM offers `migration:generate`, but it needs a reachable
database and you must re-read the produced SQL. The chapter writes the
migrations by hand to learn what they contain.

## 5. Full verification

With a local database started (`docker compose up -d` or `npm run db:start`) and
a `.env` file:

```bash
npm run migration:show
npm run migration:run
npm run migration:show
npm run migration:revert
npm run migration:revert
npm run migration:revert
npm run migration:revert
npm run migration:revert
npm run migration:revert
npm run migration:revert
npm run migration:show
npm run migration:run
```

After the seven `revert`s, the tables must have disappeared. After the last
`migration:run`, they come back. The e2e tests do the same thing automatically
in a disposable database.

### Expected result (TypeORM CLI format)

Before `migration:run`:

```text
[ ] CreerSchemaInitial1764850000000
[ ] AjouterContraintesEtIndex1764850100000
[ ] AjouterEmailNormaliseUtilisateur1764850200000
[ ] AjouterSessionsEtTentatives1764850300000
[ ] AjouterCategoriesEtLiaisons1764850400000
[ ] AjouterRolesAdminEtUtilisateur1764850500000
[ ] AjouterIndexRechercheEtStatistiques1764850600000
```

After `migration:run`:

```text
[X] 1 CreerSchemaInitial1764850000000
[X] 2 AjouterContraintesEtIndex1764850100000
[X] 3 AjouterEmailNormaliseUtilisateur1764850200000
[X] 4 AjouterSessionsEtTentatives1764850300000
[X] 5 AjouterCategoriesEtLiaisons1764850400000
[X] 6 AjouterRolesAdminEtUtilisateur1764850500000
[X] 7 AjouterIndexRechercheEtStatistiques1764850600000
```

After a `migration:revert`, the seventh goes back to `[ ]`. A final
`migration:run` reapplies it. The e2e tests do the same thing in a disposable
database.

## 6. What not to do

- Modify a migration already applied in production: create a new migration.
- Set `synchronize: true` "just to go fast": the schema becomes unpredictable.
- Run `migration:run` in production without a backup or a restore test.
- Write an empty `down`: a migration that cannot be reverted is a one-way trip.
- Mix a schema migration and a large data migration without thinking about the
  lock time.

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
