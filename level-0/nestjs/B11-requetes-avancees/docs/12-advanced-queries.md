# Advanced queries — search, filters, statistics and indexes

> **Date**: December 6, 2026.
> **Scope**: chapter B11. We start from the paginated catalogue of B10 and add a
> search, combinable filters, a sort, statistics and four indexes proven by
> `EXPLAIN`.

## 1. Why a single query

A catalogue page answers several questions at once:

- which items are visible?
- which ones contain this word?
- which ones have this state or this category?
- in what order?
- which page?

If we answer these questions with several `find` calls and then `filter` in
JavaScript, the API loads the whole table just to display ten rows. The cost grows
with the catalogue, not with the page.

`QueryBuilder` builds **one** SQL query. The database does the sorting,
filtering, searching, counting and pagination. The service receives only the page.

```ts
const requete = this.depot
  .createQueryBuilder('materiel')
  .leftJoinAndSelect('materiel.proprietaire', 'proprietaire')
  .leftJoinAndSelect('materiel.categories', 'categorie')
  .where('materiel.masqueLe IS NULL');
```

The aliases (`materiel`, `proprietaire`, `categorie`) are the names used in the
generated SQL. The TypeORM properties (`masqueLe`, `creeLe`) are translated to the
columns (`masque_le`, `cree_le`).

## 2. A filter object, not seven parameters

```ts
export interface FiltresMateriels {
  page: number;
  taille: number;
  categorie?: string;
  q?: string;
  etat?: EtatMateriel;
  tri: TriMateriel;
}
```

The old method `listerVisibles(page, taille, categorie)` becomes
`listerVisibles(filtres)`. Adding `q`, `etat` or `tri` does not break the order of
the arguments and does not force you to modify every caller.

The `ListerMaterielsDto` DTO validates the URL parameters before the service:

- `q`: 2 to 80 characters, cleaned then lowercased;
- `etat`: `neuf`, `bon` or `use`;
- `tri`: `recent` (default) or `nom`;
- `categorie`: slug in lowercase, digits and hyphens.

An unknown parameter or an out-of-list value gives `400`. That is the
`ValidationPipe` of B04 doing its job.

## 3. Search and wildcard escaping

The search compares `lower(nom)` and `lower(description)` to a pattern: `%mot%`.
The word comes from a parameterized value, never from a concatenation.

```ts
const motif = `%${echapperLike(filtres.q)}%`;

requete.andWhere(
  "(lower(materiel.nom) LIKE :motif ESCAPE '\\' " +
    "OR lower(materiel.description) LIKE :motif ESCAPE '\\')",
  { motif },
);
```

`echapperLike` prefixes the characters `\`, `%` and `_` with a backslash:

```ts
function echapperLike(texte: string): string {
  return texte.replace(/[\\%_]/g, '\\$&');
}
```

Without this escaping, `q=100%` would become `%100%%`, that is, "everything that
contains 100, followed by anything". With `ESCAPE`, the entered `%` stays a
literal character. The integration test proves it: `q=100%` returns only
`Rabais 100%`, not `Rabais 200%`.

**Accepted limitation.** The search does not fold accents: `echelle` does not find
`Échelle`. `lower` changes the case, not the diacritics. A possible evolution is
the `unaccent` extension with an `IMMUTABLE` function and an expression index; it
is not in B11.

## 4. Filters and sort

The category filter uses a **filter** join separate from the loading join:

```ts
requete.innerJoin(
  'materiel.categories',
  'categorie_filtre',
  'categorie_filtre.slug = :categorie',
  { categorie: filtres.categorie },
);
```

If the condition were placed on the loading alias `categorie`, TypeORM would load
only the filtered category. The response would lose the item's other categories.
The test checks that an item filtered on `jardin` also returns `outillage` in
`categories`.

The state filter is a simple equality:

```ts
requete.andWhere('materiel.etat = :etat', { etat: filtres.etat });
```

The sort stays limited to two choices:

```ts
if (filtres.tri === 'nom') {
  requete.orderBy('materiel.nom', 'ASC').addOrderBy('materiel.id', 'ASC');
} else {
  requete
    .orderBy('materiel.creeLe', 'DESC')
    .addOrderBy('materiel.id', 'DESC');
}
```

`id` serves as a tie-breaker. Without it, two rows created at the same millisecond
could change order between two pages.

**TypeORM trap.** Writing `orderBy('lower(materiel.nom)', 'ASC')` fails: TypeORM
reads `lower(materiel` as an alias. To sort on an expression, you must go through
`addSelect` and an alias, or sort on the column and let the collation do its work.
B11 chooses the `nom` column.

## 5. Pagination

```ts
requete.skip((filtres.page - 1) * filtres.taille).take(filtres.taille);
```

`skip` and `take` are preferred to `offset` and `limit`: with joins, TypeORM
builds a subquery that paginates the identifiers, then reloads the relations of
the page. This is the expected behavior since B09.

The total comes from `getManyAndCount()`. It counts the rows **after** the filters,
not only the page. The service computes:

```ts
nombre_pages: Math.ceil(total / filtres.taille)
```

## 6. Indexes and EXPLAIN plans

An index is not decoration. B11 adds four indexes and verifies each one with a
plan. The plans below were obtained on PostgreSQL 18.7, with 20,000 visible items,
after `VACUUM (ANALYZE)`, and with `SET LOCAL enable_seqscan = off` to reveal the
available index. On a small table, a sequential scan can be legitimate.

### 6.1 Catalogue sorted by date

```sql
CREATE INDEX materiel_visible_cree_id_idx
  ON materiel (cree_le DESC, id DESC)
  WHERE masque_le IS NULL;
```

```sql
EXPLAIN (COSTS OFF)
SELECT id FROM materiel
 WHERE masque_le IS NULL
 ORDER BY cree_le DESC, id DESC
 LIMIT 10;
```

```text
Limit
  ->  Index Only Scan using materiel_visible_cree_id_idx on materiel
```

The partial index contains only the visible records. Its order is exactly that of
the `ORDER BY`, so PostgreSQL does not need to sort. `Index Only Scan` means that
the requested columns (`id`, `cree_le`) are in the index.

### 6.2 Filter by state

```sql
CREATE INDEX materiel_visible_etat_cree_idx
  ON materiel (etat, cree_le DESC, id DESC)
  WHERE masque_le IS NULL;
```

```sql
EXPLAIN (COSTS OFF)
SELECT id FROM materiel
 WHERE masque_le IS NULL AND etat = 'bon'
 ORDER BY cree_le DESC, id DESC
 LIMIT 10;
```

```text
Limit
  ->  Index Only Scan using materiel_visible_etat_cree_idx on materiel
        Index Cond: (etat = 'bon'::text)
```

The equality column (`etat`) comes first. The sort columns follow. The index serves
both the filter and the order.

### 6.3 Trigram search

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX materiel_nom_recherche_trgm_idx
  ON materiel USING gin (lower(nom) gin_trgm_ops)
  WHERE masque_le IS NULL;

CREATE INDEX materiel_description_recherche_trgm_idx
  ON materiel USING gin (lower(description) gin_trgm_ops)
  WHERE masque_le IS NULL;
```

```sql
EXPLAIN (COSTS OFF)
SELECT id FROM materiel
 WHERE masque_le IS NULL
   AND (lower(nom) LIKE '%percussion%' ESCAPE '\'
        OR lower(description) LIKE '%percussion%' ESCAPE '\');
```

```text
Bitmap Heap Scan on materiel
  Recheck Cond: (((lower(nom) ~~ '%percussion%'::text) AND (masque_le IS NULL)) OR ((lower(description) ~~ '%percussion%'::text) AND (masque_le IS NULL)))
  ->  BitmapOr
        ->  Bitmap Index Scan on materiel_nom_recherche_trgm_idx
              Index Cond: (lower(nom) ~~ '%percussion%'::text)
        ->  Bitmap Index Scan on materiel_description_recherche_trgm_idx
              Index Cond: (lower(description) ~~ '%percussion%'::text)
```

`pg_trgm` splits the text into groups of three characters. A GIN index can find the
rows that contain the trigrams of the pattern, even when the pattern starts with
`%`. That is what a B-tree index cannot do.

`ILIKE` would work too, but the column is already lowercased by `lower`. Using
`LIKE` on a `lower(...)` expression makes the expression index explicit and
reproducible.

### 6.4 Filter by category

The index existing since B09 serves the join:

```sql
CREATE INDEX materiel_categorie_categorie_id_idx
  ON materiel_categorie (categorie_id);
```

```sql
EXPLAIN (COSTS OFF)
SELECT m.id
  FROM materiel m
  JOIN materiel_categorie mc ON mc.materiel_id = m.id
  JOIN categorie c ON c.id = mc.categorie_id
 WHERE m.masque_le IS NULL AND c.slug = 'outillage';
```

```text
Nested Loop
  Join Filter: (mc.categorie_id = c.id)
  ->  Index Scan using categorie_pkey on categorie c
        Filter: (slug = 'outillage'::text)
  ->  Hash Join
        Hash Cond: (m.id = mc.materiel_id)
        ->  Index Only Scan using materiel_visible_cree_id_idx on materiel m
        ->  Hash
              ->  Index Scan using materiel_categorie_categorie_id_idx on materiel_categorie mc
```

The plan depends on the statistics and the selectivity. Here, the category
contains many items: PostgreSQL chooses to scan the link table through the
`categorie_id` index, then join the items. On a rarer category, it could start
with the category.

### 6.5 Statistics

The statistics do not need a dedicated index. The observed plan for `GROUP BY etat`
uses the partial index of the visible catalogue:

```text
HashAggregate
  Group Key: etat
  ->  Bitmap Heap Scan on materiel
        Recheck Cond: (masque_le IS NULL)
        ->  Bitmap Index Scan on materiel_visible_cree_id_idx
```

The figure is computed by the database. The day the catalogue becomes very large,
an index covering `(etat)` could allow an `Index Only Scan`; it is not added
without measurement.

## 7. SQL statistics

The `statistiques` module separates the contract (`DepotStatistiques`), the service
and the TypeORM adapter.

```ts
export interface StatistiquesMateriels {
  total_visibles: number;
  total_categories: number;
  par_etat: TotalParEtat[];
  par_categorie: TotalParCategorie[];
  sans_categorie: number;
  derniere_publication_le: string | null;
}
```

### Total per state

```ts
const lignes = await this.materiels
  .createQueryBuilder('materiel')
  .select('materiel.etat', 'etat')
  .addSelect('COUNT(*)::int', 'total')
  .where('materiel.masqueLe IS NULL')
  .groupBy('materiel.etat')
  .orderBy('materiel.etat', 'ASC')
  .getRawMany();
```

`COUNT(*)` returns a `bigint` in PostgreSQL. The `::int` cast avoids manipulating
a string in the response.

### Total per category, zeros included

```ts
const lignes = await this.categories
  .createQueryBuilder('categorie')
  .leftJoin(
    'categorie.materiels',
    'materiel',
    'materiel.masqueLe IS NULL',
  )
  .select('categorie.id', 'id')
  .addSelect('categorie.nom', 'nom')
  .addSelect('categorie.slug', 'slug')
  .addSelect('COUNT(materiel.id)::int', 'total')
  .groupBy('categorie.id')
  .addGroupBy('categorie.nom')
  .addGroupBy('categorie.slug')
  .orderBy('categorie.nom', 'ASC')
  .getRawMany();
```

The condition `masqueLe IS NULL` is in the `ON` of the join, not in a `WHERE`. In a
`WHERE`, it would remove the categories without visible items and the response
would lose the zeros.

### Items without a category

```ts
return this.materiels
  .createQueryBuilder('materiel')
  .leftJoin('materiel.categories', 'categorie')
  .where('materiel.masqueLe IS NULL')
  .andWhere('categorie.id IS NULL')
  .getCount();
```

An outer join followed by `categorie.id IS NULL` counts the rows with no link.

### Last publication

```ts
const ligne = await this.materiels
  .createQueryBuilder('materiel')
  .select('MAX(materiel.creeLe)', 'derniere')
  .where('materiel.masqueLe IS NULL')
  .getRawOne();
```

`MAX` returns `NULL` when the visible catalogue is empty. The domain exposes
`null`, not an invented date.

## 8. Common errors

| Symptom | Likely cause | Fix |
|---|---|---|
| `"lower(materiel" alias was not found` | expression passed to `orderBy` | sort on `materiel.nom` or go through `addSelect` |
| The `100%` search returns everything | wildcards not escaped | escape `\`, `%`, `_` and add `ESCAPE` |
| The trigram index is not used | table too small or `enable_seqscan` active | fill the table, `ANALYZE`, or force it for the test |
| The filtered category loses its other categories | condition placed on the loading alias | keep a separate filter join |
| An empty category disappears from the statistics | `WHERE` on the joined table | put the condition in the `ON` |
| `COUNT` arrives as a string | PostgreSQL `bigint` | cast to `::int` |
| The sort changes between two pages | no tie-breaker | add `id` as a second criterion |
| `operator does not exist: text ~~ ...` | index or expression of a different type | align the index expression and the query expression |
| `extension "pg_trgm" is not available` | extension missing from the installation | install `postgresql-contrib` or use `embedded-postgres` |

## 9. Sources

Consulted on December 6, 2026.

- TypeORM — Select using Query Builder:
  <https://typeorm.io/docs/query-builder/select-query-builder>.
- TypeORM — Indexes: <https://typeorm.io/docs/indexes>.
- PostgreSQL 18 — 14.1. Using EXPLAIN:
  <https://www.postgresql.org/docs/18/using-explain.html>.
- PostgreSQL 18 — Chapter 11. Indexes:
  <https://www.postgresql.org/docs/18/indexes.html>.
- PostgreSQL 18 — 11.3. Multicolumn Indexes:
  <https://www.postgresql.org/docs/18/indexes-multicolumn.html>.
- PostgreSQL 18 — 11.8. Partial Indexes:
  <https://www.postgresql.org/docs/18/indexes-partial.html>.
- PostgreSQL 18 — F.35. pg_trgm — support for similarity of text using
  trigram matching: <https://www.postgresql.org/docs/18/pgtrgm.html>.
- PostgreSQL 18 — 9.7. Pattern Matching:
  <https://www.postgresql.org/docs/18/functions-matching.html>.
- PostgreSQL 18 — 9.21. Aggregate Functions:
  <https://www.postgresql.org/docs/18/functions-aggregate.html>.
