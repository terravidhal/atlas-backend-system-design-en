# ADR-0004 — Explicit TypeORM relations and many-to-many categories

- **Status**: proposed, to be validated by the decision-maker
- **Date**: 2026-12-06
- **Deciders**: you
- **Superseded by**: none
- **Carried over from**: none

## Context

Since B02, the three business entities (`utilisateur`, `materiel`, `emprunt`)
exist with their foreign keys. Since B08, configuration is validated at startup.
The catalogue can paginate visible equipment, but it cannot display the owner's
name or the categories without extra queries.

B09 must:

- make the links navigable in the code;
- add a many-to-many relation useful to the catalogue;
- avoid loading relations by surprise;
- show and fix the N+1 problem;
- not change the decisions approved on 06/12 (Argon2id, 8-hour session,
  `HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15 minutes, RFC 9457,
  TypeORM 1.1.4, TypeScript 6.0.3, `synchronize: false`).

## Decision

Use the TypeORM relation decorators:

- `@ManyToOne` on `Materiel.proprietaire`, `Emprunt.materiel` and
  `Emprunt.emprunteur`;
- `@OneToMany` on `Utilisateur.materiels`, `Utilisateur.emprunts` and
  `Materiel.emprunts`;
- `@ManyToMany` between `Materiel` and `Categorie`, with `@JoinTable` on
  `Materiel.categories`;
- the inverse side `Categorie.materiels` does not carry `@JoinTable`.

Loading stays **explicit**:

- no `eager: true`;
- `relations: { ... }` in the `FindOptions`;
- `leftJoinAndSelect` in the QueryBuilder;
- a separate filter join to avoid losing unfiltered categories.

The `materiel_categorie` table and the `categorie` table are created by the
migration `1764850400000-AjouterCategoriesEtLiaisons.ts`. The existing
one-to-many foreign keys do not change.

TypeORM's `Relation<T>` type is used for relation properties to avoid circular
import problems with the `design:type` metadata.

The N+1 problem is measured by a TypeORM logger that counts queries. The test
compares a naive load with the corrected load:

| Equipment | Naive | Corrected |
|---|---|---|
| 3 | 10 queries | 2 queries |
| 6 | 19 queries | 2 queries |

This choice is **proposed, to be validated by the decision-maker**. It may be replaced by a new
ADR if the project's constraints change.

## Alternatives considered

### 1. Keep the foreign key columns and write joins by hand — not retained

**Strengths**

- no discovery of the relations API;
- full control over the SQL.

**Why it is not retained**

- the code repeats the same joins in every service;
- the types do not describe the link between objects;
- N+1 returns as soon as a developer forgets a join;
- the tests must know the SQL column names.

### 2. Enable `eager: true` on relations — not retained

**Strengths**

- a relation is always available;
- fewer parameters to write in simple reads.

**Why it is not retained**

- a relation is loaded even when it is not needed;
- the cost of joins becomes invisible in the calling code;
- the behavior differs between `find` and QueryBuilder;
- it hides N+1 instead of teaching it.

### 3. Load relations in several queries (`relationLoadStrategy: 'query'`) — not retained as default

**Strengths**

- avoids very wide joins;
- can be useful for large object graphs.

**Why it is not retained**

- this chapter wants to show an explicit, measurable join;
- `query` mode adds queries per relation and muddies the N+1 measurement;
- it remains available per request if a real case justifies it.

### 4. Create a join entity with two `@ManyToOne` — deferred

A many-to-many with additional columns (order, date added, author) must become a
join entity. The project does not yet have that need. The `materiel_categorie`
table contains only the two keys and a composite primary key.

## Consequences

### Positive

- the catalogue can display the owner and the categories without a query per
  equipment item;
- the category filter uses the join table and stays paginated;
- the cost of relations is visible in the code;
- N+1 is measured and fixed, with a test that fails if the number of queries
  grows;
- the B02 columns remain unchanged, so the previous migrations and existing data
  remain valid.

### Negative

- the entities have circular imports, handled by `Relation<T>`;
- reads must explicitly request their relations;
- a filter join and a loading join are needed to keep all categories in the
  response;
- pagination with joins requires `distinct` and `skip`/`take`;
- the join table adds an index and two foreign keys to maintain.

### Actions

1. B09 adds the relation decorators to the three business entities.
2. B09 adds `Categorie` and migration `0005`.
3. B09 updates the catalogue repository to load relations explicitly and filter by
   category.
4. B09 adds the relations test and the query counter.
5. B09 updates the seed with three categories and their links.
6. B10 will use these relations for permissions and the loan routes.

## References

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
- PostgreSQL 18 — Constraints:
  <https://www.postgresql.org/docs/18/ddl-constraints.html>
