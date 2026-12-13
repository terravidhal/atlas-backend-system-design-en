# ADR-0006 — QueryBuilder, measured indexes and SQL statistics

> **Date**: December 6, 2026.
> **Status**: proposed, to be validated by the decision-maker.
> **Context**: chapter B11, after B10 (permissions) and B09 (relations).

## 1. Context

The B10 catalog reads a page with `find` and a filter join by category. It does
not know how to search for a word, filter by state, sort by name or display
figures. These needs arrive together: a real catalog page often combines search,
filter, sort and pagination in the same query.

Adding an index without a measured query is a classic mistake. An index takes
space, slows down writes and may never be chosen by the planner. B11 must
therefore link each index to a query and an `EXPLAIN` plan.

## 2. Decision

1. **A single repository method**: `listerVisibles(filtres)` receives a
   `FiltresMateriels` object (`page`, `taille`, `categorie`, `q`, `etat`, `tri`).
   Adding a filter does not change the parameter order.
2. **QueryBuilder for the page**: the same query carries the loading joins, the
   filter join by category, the search, the state filter, the sorting and the
   pagination.
3. **Search by parameterized `LIKE`** on `lower(nom)` and `lower(description)`,
   with escaping of the wildcards `%`, `_` and `\`. A search of fewer than two
   characters is refused.
4. **`pg_trgm` and two GIN indexes** for the non-anchored searches (`%word%`).
   The extension is created by migration `0007`.
5. **Two partial B-tree indexes**: `(cree_le DESC, id DESC)` for the recent
   catalog, `(etat, cree_le DESC, id DESC)` for the state filter. The old
   `materiel_visible_idx` index is replaced by the first.
6. **Statistics in SQL**: a `statistiques` module computes the aggregates with
   `GROUP BY` and `COUNT`. The categories without a visible item are kept with a
   total of zero thanks to an outer join.
7. **Each index is verified** by an integration test that reads an
   `EXPLAIN (FORMAT JSON)` plan on a table of 20,000 rows. The test fails if the
   plan does not use the expected index.
8. **`synchronize: false` stays true**: the indexes arrive only through
   migration.

## 3. Rejected alternatives

| Alternative | Why it is not chosen here |
|---|---|
| Stack `find`s and filter in JavaScript | loads the whole table and does not scale |
| Concatenate the search into the SQL | risk of injection and unescaped wildcards |
| `to_tsvector('french', ...)` | useful for word search, but does not handle substrings like `%percussion%` without additional configuration |
| A simple B-tree index on `nom` | useless for a pattern that starts with `%` |
| A GIN index without `pg_trgm` | does not serve `LIKE`; another expression would be needed |
| Compute the statistics in memory | linear cost and wasted memory |
| Add an index "just in case" | space and slower writes without proof of use |
| Sort by `lower(nom)` in `orderBy` | TypeORM misinterprets the expression as an alias; `nom` is enough and the collation decides |

## 4. Consequences

- The search is case-insensitive, but **not accent-insensitive**: `echelle` does
  not find `Échelle`. A later chapter can add `unaccent` with an `IMMUTABLE`
  function and an expression index.
- A one-character search is refused: a trigram needs three characters to be
  useful, and too broad a search would return almost everything.
- The trigram indexes speed up the searches, but weigh down the inserts and
  updates. They are partial (`masque_le IS NULL`) so as not to index the removed
  sheets.
- `pg_trgm` is an extension: the `down` migration drops it. On a database that
  would already use it for another need, this `down` would have to be adapted.
- The `EXPLAIN` test forces `enable_seqscan = off` to prove that the index is
  available. On a small table, the planner can legitimately prefer a sequential
  scan: it is not a defect.
- The sort by name uses the database collation, not `lower(nom)`. Two names that
  differ only by case can therefore have an unexpected order.
- The decisions of 06/12 remain unchanged: Argon2id, 8-hour session,
  `HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15 minutes, RFC 9457,
  TypeORM 1.1.4, TypeScript 6.0.3 and `synchronize: false`.

## 5. References

- TypeORM — Select using Query Builder:
  <https://typeorm.io/docs/query-builder/select-query-builder>.
- TypeORM — Indexes: <https://typeorm.io/docs/indexes>.
- PostgreSQL 18 — 14.1. Using EXPLAIN:
  <https://www.postgresql.org/docs/18/using-explain.html>.
- PostgreSQL 18 — 11.8. Partial Indexes:
  <https://www.postgresql.org/docs/18/indexes-partial.html>.
- PostgreSQL 18 — F.35. pg_trgm — support for similarity of text using
  trigram matching: <https://www.postgresql.org/docs/18/pgtrgm.html>.
- PostgreSQL 18 — 9.7. Pattern Matching:
  <https://www.postgresql.org/docs/18/functions-matching.html>.
- PostgreSQL 18 — 9.21. Aggregate Functions:
  <https://www.postgresql.org/docs/18/functions-aggregate.html>.
