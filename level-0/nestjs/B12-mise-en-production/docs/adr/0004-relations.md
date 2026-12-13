# ADR-0004 — Explicit TypeORM relations and many-to-many categories

- **Status**: proposed, to be validated by the decision-maker
- **Date**: 2026-12-06
- **Decision-makers**: you
- **Replaced by**: none
- **Based on**: none

## Context

Since B02, the three business entities (`utilisateur`, `materiel`, `emprunt`)
exist with their foreign keys. Since B08, the configuration is validated at
startup. The catalog can paginate the visible items, but it cannot display the
owner's name or the categories without extra queries.

B09 must:

- make the links navigable in the code;
- add a many-to-many useful to the catalog;
- avoid loading the relations by surprise;
- show and fix the N+1 problem;
- not change the decisions validated on 06/12 (Argon2id, 8-hour session,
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
- a separate filter join so as not to lose the unfiltered categories.

The `materiel_categorie` table and the `categorie` table are created by the
migration `1764850400000-AjouterCategoriesEtLiaisons.ts`. The existing
one-to-many foreign keys do not change.

The `Relation<T>` type from TypeORM is used for the relation properties to avoid
the circular import problems with the `design:type` metadata.

The N+1 problem is measured by a TypeORM log that counts the queries. The test
compares a naive loading and the fixed loading:

| Items | Naive | Fixed |
|---|---|---|
| 3 | 10 queries | 2 queries |
| 6 | 19 queries | 2 queries |

This choice is **proposed, to be validated by the decision-maker**. It may be replaced by a new
ADR if the project changes constraints.

## Alternatives considered

### 1. Keep the foreign-key columns and write the joins by hand — not chosen

**Strengths**

- no discovery of the relations API;
- total control of the SQL.

**Why it is not chosen**

- the code repeats the same joins in each service;
- the types do not describe the link between objects;
- the N+1 comes back as soon as a developer forgets a join;
- the tests must know the SQL column names.

### 2. Enable `eager: true` on the relations — not chosen

**Strengths**

- a relation is always available;
- fewer parameters to write in the simple reads.

**Why it is not chosen**

- a relation is loaded even when we do not need it;
- the cost of the joins becomes invisible in the calling code;
- the behavior changes between `find` and QueryBuilder;
- it hides the N+1 instead of learning it.

### 3. Load the relations in several queries (`relationLoadStrategy: 'query'`) — not chosen as default

**Strengths**

- avoids very wide joins;
- can be useful for large object graphs.

**Why it is not chosen**

- this chapter wants to show an explicit and measurable join;
- the `query` mode adds queries per relation and blurs the N+1 measurement;
- it remains available per query if a real case justifies it.

### 4. Create a link entity with two `@ManyToOne` — deferred

A many-to-many with additional columns (order, date added, author) must become a
link entity. The project does not yet have this need. The `materiel_categorie`
table contains only the two keys and a composite primary key.

## Consequences

### Positive

- the catalog can display the owner and the categories without a query per
  item;
- the filter by category uses the link table and stays paginated;
- the cost of the relations is visible in the code;
- the N+1 is measured and fixed, with a test that fails if the number of queries
  grows;
- the B02 columns stay unchanged, so the previous migrations and the existing data
  stay valid.

### Negative

- the entities have circular imports, handled by `Relation<T>`;
- the reads must explicitly request their relations;
- a filter join and a loading join are needed to keep all the categories in the
  response;
- pagination with joins requires `distinct` and `skip`/`take`;
- the link table adds an index and two foreign keys to maintain.

### Actions

1. B09 adds the relation decorators to the three business entities.
2. B09 adds `Categorie` and migration `0005`.
3. B09 updates the catalog repository to explicitly load the relations and filter
   by category.
4. B09 adds the relations test and the query counter.
5. B09 updates the seed with three categories and their links.
6. B10 will use these relations for the permissions and the loan routes.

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
