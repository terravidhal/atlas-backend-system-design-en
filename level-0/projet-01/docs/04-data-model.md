# Data model — URL shortener

## 1. Entities

| Entity | Role | Aggregate | Invariants |
|---|---|---|---|
| `LIEN` | A short code and its original URL | `Lien` | The code is unique, in the `0-9a-z` format, 4 to 12 long, not reserved; the URL is absolute in `http` or `https`, without credentials; the expiration is in the future |
| `CLIC` | A successful redirect to a link | `Lien` | A click always references an existing link; it is never modified; it contains no personal data |
| `LIEN` + `CLIC` | The read history of a link | `Lien` | Link deletion is logical; clicks remain readable |

The status (`ACTIF`, `EXPIRE`, `SUPPRIME`) is not stored: it is computed at read time from `expire_le` and `supprime_le`. This avoids an update job and guarantees that expiration is always correct.

## 2. ER diagram

```mermaid
erDiagram
    LIEN ||--o{ CLIC : "receives"

    LIEN {
        uuid id PK
        varchar code UK
        text url_originale
        timestamptz cree_le
        timestamptz expire_le
        timestamptz supprime_le
    }

    CLIC {
        bigint id PK
        uuid lien_id FK
        timestamptz clique_le
    }
```

## 3. Constraints

| Table | Constraint | Reason |
|---|---|---|
| `liens` | `code` `UNIQUE` | Two links cannot share the same short code |
| `liens` | `code ~ '^[0-9a-z]{4,12}$'` | Avoids ambiguous characters, uppercase and too-short codes |
| `liens` | `code NOT IN ('liens', 'sante', 'docs', 'api')` | Avoids collisions with the API routes |
| `liens` | `char_length(url_originale) BETWEEN 1 AND 2048` | Bounds the size and storage cost |
| `liens` | `url_originale ~* '^https?://'` | Forbids `javascript:`, `data:`, `ftp:` and relative URLs |
| `liens` | `url_originale !~* '^[a-z]+://[^/?#]*@'` | Forbids credentials in the URL |
| `liens` | `expire_le IS NULL OR expire_le > cree_le` | An expiration in the past at creation is refused |
| `clics` | `lien_id REFERENCES liens(id) ON DELETE CASCADE` | No orphan click |
| `clics` | `clique_le NOT NULL DEFAULT now()` | A click always has a date |

The format and scheme constraints are also checked by the NestJS DTOs. The database remains the last protection: a direct write or an application bug cannot break these rules.

## 4. Indexes

| Table | Columns | Type | Target query |
|---|---|---|---|
| `liens` | `code` | unique B-tree (via `UNIQUE`) | `SELECT ... WHERE code = $1` for the redirect and duplicate detection |
| `liens` | `(cree_le DESC, id DESC)` | B-tree | `GET /liens` with date sort and pagination |
| `clics` | `(lien_id, clique_le DESC)` | B-tree | Statistics of a link: `COUNT(*)`, `MIN`, `MAX` |
| `clics` | `(clique_le)` | B-tree | Purge or aggregation of clicks by date |

The redirect is the most frequent path: it fits in a single access by unique index. The counting reads a covering index for the link.

## 5. Target queries

### Redirect

```sql
SELECT id, url_originale, expire_le, supprime_le
FROM liens
WHERE code = $1;
```

Then, if the link is active:

```sql
INSERT INTO clics (lien_id) VALUES ($1);
```

### Statistics

```sql
SELECT
  count(*) AS total_clics,
  min(clique_le) AS premier_clic_le,
  max(clique_le) AS dernier_clic_le
FROM clics
WHERE lien_id = $1;
```

At 36.5 million clicks per year, this query remains bounded by the `(lien_id, clique_le)` index. For a viral link with several million rows, a daily aggregation or a denormalized counter will be studied in project 7, with a before/after measurement.

### Paginated list

```sql
SELECT id, code, url_originale, cree_le, expire_le, supprime_le
FROM liens
WHERE ($3::text IS NULL OR code = $3)
ORDER BY cree_le DESC, id DESC
LIMIT $1 OFFSET $2;
```

Pagination by `OFFSET` is acceptable for small volumes. Cursor-based pagination will be introduced in project 7, when the volume grows.

## 6. Migrations

| Number | Description | Reversible? |
|---|---|---|
| `0001` | Creation of the `liens` and `clics` tables, the constraints and the indexes | Yes, with data loss |

The file [`../migrations/0001-init.sql`](../migrations/0001-init.sql) matches this document exactly.

## 7. Deletion and history

- **Real or logical deletion**: logical. `DELETE /liens/{id}` fills `supprime_le`. The link and its clicks remain in the database.
- **Data to keep**: the link, its code, its original URL, its creation date, its expiration date, its deletion date and the clicks.
- **Data not to keep**: the IP address, the `browser header`, cookies and any visitor identifier. No personal data is needed for counting.
- **Retention period**: links indefinitely, clicks 24 months in v1. A purge or a daily aggregation will come when the volume justifies it.
- **Permissions**: a deleted code returns `410 Gone`, not `404`, to indicate that the link existed. The code stays reserved and cannot be reused.

## 8. What the model deliberately refuses

- No `utilisateurs` (users) table in v1: no authentication.
- No `total_clics` column in `liens`: it would create a hotspot and a risk of inconsistency. Counting is done at read time.
- No generic event table: clicks are the only event of the project.
- No partitioning: 36.5 million rows per year fit in a normal PostgreSQL table with a good index.
