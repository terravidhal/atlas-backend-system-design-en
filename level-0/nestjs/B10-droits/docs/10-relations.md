# Relations between entities — chapter B09 notes

> This document complements `GUIDE.md`. It explains the types of TypeORM
> relations, the side that owns the foreign key, the link table, explicit
> loading, the N+1 problem, and how to measure it.

## 1. Why relations

Since B02, the foreign keys exist in the database:

- `materiel.proprietaire_id` points to `utilisateur.id`;
- `emprunt.materiel_id` points to `materiel.id`;
- `emprunt.emprunteur_id` points to `utilisateur.id`.

But the code still manipulates these links as simple columns (`proprietaireId`,
`materielId`, `emprunteurId`). To display the owner's name in the catalog, you
would have to write an extra query for each material.

A TypeORM relation adds a **navigable property** to the entity:

```ts
const materiel = await depot.findOne({
  where: { id: 1 },
  relations: { proprietaire: true },
});

console.log(materiel.proprietaire.nom); // Camille
```

The foreign key does not change. The relation is a view on that key.

## 2. The four types of relations

| Type | Example in the project | Decorator | Foreign key |
|---|---|---|---|
| one-to-one | not used yet | `@OneToOne` | in one of the two tables |
| many-to-one | a material has an owner | `@ManyToOne` | in `materiel` |
| one-to-many | a user has several materials | `@OneToMany` | in `materiel`, on the `@ManyToOne` side |
| many-to-many | a material has several categories | `@ManyToMany` | in a link table |

Important rule: `@OneToMany` cannot exist alone. It describes the return of a
relation whose `@ManyToOne` side owns the foreign key.

## 3. The side owning the relation

For a one-to-many, the `@ManyToOne` side owns the key:

```ts
// materiel.entity.ts
@ManyToOne(() => Utilisateur, (utilisateur) => utilisateur.materiels)
@JoinColumn({ name: 'proprietaire_id' })
proprietaire: Relation<Utilisateur>;

// utilisateur.entity.ts
@OneToMany(() => Materiel, (materiel) => materiel.proprietaire)
materiels: Relation<Materiel[]>;
```

`@JoinColumn` indicates the exact column name. We keep it explicit so that the
database stays readable and to reuse the column created in B02.

For a many-to-many, there is no foreign key in the two tables. TypeORM uses a
**link table**. Only one side carries `@JoinTable`: it is the owning side. The
other side uses `mappedBy` (the second argument of the decorator) and does not
carry `@JoinTable`.

## 4. The link table

The project uses a table named `materiel_categorie`:

```sql
CREATE TABLE materiel_categorie (
  materiel_id  BIGINT NOT NULL REFERENCES materiel (id) ON DELETE CASCADE,
  categorie_id BIGINT NOT NULL REFERENCES categorie (id) ON DELETE CASCADE,
  PRIMARY KEY (materiel_id, categorie_id)
);
```

Three points to remember:

1. The composite primary key `(materiel_id, categorie_id)` prevents inserting
   the same pair twice.
2. `ON DELETE CASCADE` cleans the link when a material or a category is deleted.
   The other side is not deleted.
3. An index on `categorie_id` speeds up the reverse direction: "all the materials
   of a category". The primary key starts with `materiel_id`, so it does not
   serve that direction.

The migration `1764850400000-AjouterCategoriesEtLiaisons.ts` creates these two
tables. The one-to-many relations, for their part, require no migration: their
columns have existed since B02.

## 5. Explicit loading, no `eager`

TypeORM offers `eager: true` to load a relation automatically. This chapter does
not use it. Three reasons:

- an `eager` relation is loaded even when we do not need it;
- it can trigger expensive joins without the code showing it;
- it makes the behavior different between `find` and QueryBuilder.

Instead, each read asks for what it needs:

```ts
// FindOptions
const materiel = await depot.findOne({
  where: { id: 1 },
  relations: { proprietaire: true, categories: true },
});

// QueryBuilder
const lignes = await depot
  .createQueryBuilder('materiel')
  .leftJoinAndSelect('materiel.proprietaire', 'proprietaire')
  .leftJoinAndSelect('materiel.categories', 'categorie')
  .getMany();
```

A read without `relations` does not load the owner. The tests prove it:
`materiel.proprietaire` is `undefined` as long as we do not ask for it.

## 6. The N+1 problem

N+1 is a cost that grows with the number of rows:

1. one query loads N materials;
2. for each material, one or more queries load its relations;
3. the total becomes 1 + N, or 1 + 2N, or more.

Naive version:

```ts
const lignes = await materiels.find();
for (const ligne of lignes) {
  await utilisateurs.findOneBy({ id: ligne.proprietaireId });
  await materiels.findOne({
    where: { id: ligne.id },
    relations: { categories: true },
  });
}
```

Real measurement in `test/integration/relations.integration-spec.ts`:

| Materials | Naive loading | Fixed loading |
|---|---|---|
| 3 | 10 queries | 2 queries |
| 6 | 19 queries | 2 queries |

The fixed loading uses a single page query with its joins, plus a counting query.
The number stays constant.

## 7. Measuring the queries

To count the queries without reading the logs by hand, the test uses a TypeORM
logger:

```ts
class CompteurRequetes implements Logger {
  private readonly requetes: string[] = [];

  logQuery(query: string): void {
    this.requetes.push(query);
  }

  // ... other methods of the Logger contract
}
```

The measurement `DataSource` enables `logging: ['query']` and receives this
logger. This DataSource points to the same database as the application, but does
not replace its configuration. The test can therefore compare the number of
queries before and after the fix.

## 8. Paginating with joins

`leftJoinAndSelect` adds one row per category. Without care, a material with
three categories can appear three times and skew the total.

Two protections are used:

- `distinct(true)` avoids counting the same material several times;
- `skip` and `take` are preferred to `limit` and `offset`, because TypeORM
  handles them better with joins.

The category filter uses a **separate filter join**:

```ts
requete.innerJoin(
  'materiel.categories',
  'categorie_filtre',
  'categorie_filtre.slug = :categorie',
  { categorie },
);
```

If we put the condition on the `categorie` alias used for loading, TypeORM would
load only the filtered category. The response would lose the material's other
categories. Separating the two aliases keeps all the categories.

## 9. Circular imports and the `Relation<T>` type

The entities reference each other: `Utilisateur` knows `Materiel`, which knows
`Utilisateur`. In ESM, this loop can cause a problem when TypeScript emits the
`design:type` metadata.

The solution used is the `Relation<T>` type provided by TypeORM:

```ts
import type { Relation } from 'typeorm';
import { Utilisateur } from './utilisateur.entity.js';

@ManyToOne(() => Utilisateur, (utilisateur) => utilisateur.materiels)
proprietaire!: Relation<Utilisateur>;
```

The decorator receives a `() => Utilisateur` function, evaluated later. The
property is typed `Relation<Utilisateur>`, which avoids reading the class at
definition time. The type remains checked by TypeScript.

## 10. Sources

Consulted on December 6, 2026.

- TypeORM — Relations: <https://typeorm.io/docs/relations/relations>
- TypeORM — Many-to-one / one-to-many relations:
  <https://typeorm.io/docs/relations/many-to-one-one-to-many-relations>
- TypeORM — Many-to-many relations:
  <https://typeorm.io/docs/relations/many-to-many-relations>
- TypeORM — Eager and Lazy Relations:
  <https://typeorm.io/docs/relations/eager-and-lazy-relations>
- TypeORM — Select using Query Builder:
  <https://typeorm.io/docs/query-builder/select-query-builder>
- TypeORM — Logging: <https://typeorm.io/docs/logging>
- TypeORM — Migrations, Setup: <https://typeorm.io/docs/migrations/setup/>
- PostgreSQL 18 — Constraints:
  <https://www.postgresql.org/docs/18/ddl-constraints.html>
- NestJS — Database: <https://docs.nestjs.com/techniques/database>

These pages are free and were consulted for this chapter. No text from a paid
course is reproduced.
