# 08 — Search and autocomplete

<!-- parcours-nav:start -->
> **You are here: step 23 of 47 in the path.** Block: Exercises, exercise 08.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Level**: difficult.
> **Time**: 45 minutes alone, then read the solution.
> **Method**: 01 to 10 from the [`../design/`](../design/) folder.
> **Status**: exercise and worked solution written.

---

## 1. Problem statement

An online catalog sells second-hand items. It wants a search bar that:

- offers suggestions **while** the person types;
- finds an item even with a typo or a missing accent;
- ranks results by relevance, then by popularity;
- filters by category, price, and availability;
- displays the number of results per filter;
- stays fast at peak and supports bots that scan the catalog;
- keeps the index up to date when an item is added, modified, or removed.

Search is public. Creating and modifying items requires a seller account. The
catalog must grow without being rewritten.

**Out of scope**: advertising, personalized recommendation, image search,
automatic translation, grammatical correction of the query.

---

## 2. Questions to ask yourself (01 and 02)

### 01 — Preliminary study

| Question | Why it matters |
|---|---|
| Who searches, who publishes? | Reads are public, writes are controlled |
| What are we searching: a title, a description, a category? | Each field has a different weight |
| Which typos are frequent? | Accents, plurals, typos, synonyms |
| What freshness does the index require? | A sold item must disappear quickly |
| Which filters are essential? | The number of filters changes the cost |
| What happens if the index is behind? | Missing result, wrong price, sold item displayed |
| How do we measure quality? | Clicking the first result, abandonment, reformulation |
| What is the risk of abuse? | Bots, expensive queries, catalog extraction |
| What personal data? | Typed queries, IP address, history |

### 02 — Minimal specifications

| Question | Expected answer |
|---|---|
| Mandatory function | search by text and offer suggestions |
| Mandatory function | tolerate a small typo or an accent |
| Mandatory function | filter and count by facet |
| Mandatory function | index a change in less than one minute |
| Optional function | business synonyms, sort by price |
| Acceptance criterion | a search responds in less than 200 ms at p95 |
| Acceptance criterion | a suggestion responds in less than 100 ms at p95 |
| Acceptance criterion | a removed item no longer appears after the indexing limit |
| Constraint | a query cannot bring the service down |
| Refusal | indexing by writing twice without a recovery mechanism |

**Rule**: a requirement without an observable criterion is not a requirement.

---

## 3. Scale estimation

The values are **working assumptions**. They are used to set up the
calculations, not to describe a real system. The last column says how to replace
them with a measurement.

### 3.1 Assumptions

| ID | Assumption | Chosen value | How to verify it |
|---|---|---:|---|
| H-01 | Items in the catalog | 10,000,000 | count the table |
| H-02 | Full searches per day | 50,000,000 | count the logs |
| H-03 | Suggestions per search | 4 | measure the front end |
| H-04 | Peak factor | 4 times the average | measure the busy hour |
| H-05 | Indexed text size per item | 1,000 bytes | measure a sample |
| H-06 | Inverted index overhead | × 3 | measure the size on disk |
| H-07 | Index copies | 2 | operations choice |
| H-08 | Distinct popular queries | 5,000,000 | count the queries |
| H-09 | Size of a suggestion | 100 bytes | measure Redis |
| H-10 | Share served by the cache | 60% | measure the hit rate |
| H-11 | Items modified per day | 1,000,000 | count the writes |
| H-12 | Results per page | 20 | product decision |

### 3.2 Full searches

```text
searches per day       = 50,000,000
seconds in a day       = 86,400
average searches/s     = 50,000,000 / 86,400
                       ≈ 578.7
rounded                ≈ 579 searches/s
peak                   = 579 × 4
                       = 2,316 searches/s
```

### 3.3 Suggestions

Each full search is preceded by four suggestion calls.

```text
suggestions per day = 50,000,000 × 4
                    = 200,000,000
average suggestions/s = 200,000,000 / 86,400
                      ≈ 2,315/s
peak                  = 2,315 × 4
                      = 9,260/s
```

### 3.4 Total throughput at peak

```text
total at peak = searches + suggestions
              = 2,316 + 9,260
              = 11,576 requests/s
```

With a cache that serves 60% of requests, the search engine sees about:

```text
requests reaching the engine = 11,576 × (1 - 60%)
                             = 11,576 × 0.40
                             ≈ 4,630 requests/s
```

This figure is an assumption: the suggestion cache is often better than the cache
of full searches. It must be measured separately.

### 3.5 Index size

```text
raw text = 10,000,000 × 1,000 bytes
         = 10,000,000,000 bytes
         = 10 GB
inverted index = 10 GB × 3
               = 30 GB
with 2 copies = 30 GB × 2
              = 60 GB
```

### 3.6 Suggestion dictionary

```text
suggestions = 5,000,000 × 100 bytes
            = 500,000,000 bytes
            = 500 MB
with 2 copies = 1 GB
```

### 3.7 Writes and indexing

```text
items modified/s = 1,000,000 / 86,400
                 ≈ 11.6/s
peak             = 11.6 × 4
                 ≈ 46/s
```

An item change must not block search. We accept a small indexing delay, provided
that it is measured and announced.

### 3.8 Index splitting

```text
size of a primary index = 30 GB / 3 partitions
                        = 10 GB per partition
with 2 copies           = 60 GB total
```

Three partitions are enough for this volume. This is not the only possible split:
we could partition by category or by date, but that creates uneven partitions.

### 3.9 What to measure next

| Measurement | Why |
|---|---|
| search latency p95 and p99 | verify the acceptance criterion |
| suggestion latency | typing must stay fluid |
| cache hit rate | know whether it is really useful |
| indexing delay | sold item still visible or not |
| queries with no results | detect a synonym problem |
| click-through rate on the first result | measure quality |
| CPU cost per query | size the partitions |
| slowest queries | protect the service |

---

## 4. API

### 4.1 Routes

| Method | Route | Role | Access |
|---|---|---|---|
| `GET` | `/v1/search` | search | public |
| `GET` | `/v1/suggest` | suggest while typing | public |
| `POST` | `/v1/search/feedback` | report a click | public, limited |
| `GET` | `/v1/search/status` | indexing delay | administrator |

### 4.2 Search

```http
GET /v1/search?q=wooden%20chair&categorie=furniture&prix_max=5000&page=1&limit=20
```

```json
{
  "requete": "wooden chair",
  "total": 1240,
  "items": [
    {
      "id": "a_123",
      "titre": "Solid wood chair",
      "prix_cents": 4500,
      "categorie": "furniture",
      "disponible": true,
      "score": 12.4,
      "extrait": "Solid <em>wood</em> chair, very good condition"
    }
  ],
  "facettes": {
    "categorie": [
      { "valeur": "furniture", "nombre": 980 },
      { "valeur": "garden", "nombre": 260 }
    ],
    "disponible": [
      { "valeur": true, "nombre": 1100 },
      { "valeur": false, "nombre": 140 }
    ]
  },
  "page": 1,
  "pages": 62,
  "next_cursor": null
}
```

Important points:

- `extrait` contains highlight markup. It must be escaped server-side to avoid an
  HTML injection.
- `page` and `limit` are bounded: maximum page 100, maximum `limit` 50. Deep
  pagination is expensive.
- Facets are computed over the whole result set, not only over the displayed page.

### 4.3 Suggestions

```http
GET /v1/suggest?q=ch&limit=8
```

```json
{
  "items": [
    { "texte": "chair", "type": "category" },
    { "texte": "desk chair", "type": "query" },
    { "texte": "wooden chair", "type": "query" },
    { "texte": "heating", "type": "category" }
  ]
}
```

A suggestion must not trigger a full search. The front end expects a small
response, with a short delay.

### 4.4 Errors

RFC 9457 format:

| Case | Code | `type` |
|---|---:|---|
| Empty query | 400 | `.../empty-query` |
| Query too long | 400 | `.../query-too-long` |
| Too many requests | 429 | `.../too-many-requests` |
| Engine unavailable | 503 | `.../search-unavailable` |

---

## 5. Data model

### 5.1 Source of truth

The source of truth remains PostgreSQL. The search index is a **derived copy**: it
can be rebuilt from the database.

```sql
CREATE TABLE objets (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  titre        text NOT NULL,
  description  text NOT NULL,
  mots_cles    text[] NOT NULL DEFAULT '{}',
  categorie_id bigint NOT NULL REFERENCES categories(id),
  prix_cents   integer NOT NULL CHECK (prix_cents >= 0),
  disponible   boolean NOT NULL DEFAULT true,
  vendeur_id   bigint NOT NULL REFERENCES utilisateurs(id),
  cree_le      timestamptz NOT NULL DEFAULT now(),
  maj_le       timestamptz NOT NULL DEFAULT now(),
  supprime_le  timestamptz NULL
);

CREATE INDEX objets_maj_le_idx ON objets (maj_le);
CREATE INDEX objets_categorie_dispo_idx
  ON objets (categorie_id, disponible)
  WHERE supprime_le IS NULL;
```

### 5.2 Outbox for indexing

Writing to PostgreSQL then to the search engine, without protection, is the
**double write** problem: if the second write fails, the two systems diverge. We
therefore write the indexing order in the same transaction as the modification.

```sql
CREATE TABLE outbox_indexation (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  objet_id   bigint NOT NULL,
  operation  text NOT NULL CHECK (operation IN ('upsert', 'delete')),
  cree_le    timestamptz NOT NULL DEFAULT now(),
  traite_le  timestamptz NULL
);

CREATE INDEX outbox_indexation_a_traiter_idx
  ON outbox_indexation (cree_le)
  WHERE traite_le IS NULL;
```

A relay reads the unprocessed rows and sends them to the engine. Each send is
idempotent: reindexing the same item twice gives the same result.

### 5.3 Search index

The index contains only the useful fields and a version number to ignore a message
older than another.

```text
index objets
  id            key
  titre         text, strong weight
  description   text, medium weight
  mots_cles     text, strong weight
  categorie     keyword
  prix_cents    integer
  disponible    boolean
  maj_le        date
  version       integer
```

The `version` field increases on each modification. An old indexing message must
not overwrite a recent message.

### 5.4 Suggestions

Two possible approaches:

- **in the engine**: a completion field or a prefix analyzer;
- **in Redis**: a sorted set by popularity, per prefix.

To start, we can fill a Redis sorted set with the popular queries:

```text
key    : suggest:{prefix}
type   : sorted set
score  : number of searches over 30 days
member : suggested text
```

We keep only the useful prefixes (1 to 20 characters) and the top 20 suggestions
per prefix. Building **all** the prefixes of all the queries costs too much: we
keep only the prefixes of popular queries.

### 5.5 Quality log

We keep an aggregated log, not each keystroke:

```sql
CREATE TABLE recherche_journal (
  jour        date NOT NULL,
  requete_hash text NOT NULL,
  nb          bigint NOT NULL DEFAULT 0,
  nb_clics    bigint NOT NULL DEFAULT 0,
  nb_zero     bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (jour, requete_hash)
);
```

We store a fingerprint of the query, not the raw text, unless a clear purpose
justifies it. A query may contain personal data.

---

## 6. Architecture diagram

```mermaid
flowchart LR
    C["Browser"] -->|"GET /suggest"| API["Search API"]
    C -->|"GET /search"| API
    API -->|"read suggestions"| SC[("Redis<br/>suggestions")]
    API -->|"read the cache"| RC[("Redis<br/>results")]
    RC -->|"miss"| SE["Search engine"]
    SE -->|"query"| S1["Partition 1"]
    SE -->|"query"| S2["Partition 2"]
    SE -->|"query"| S3["Partition 3"]
    V["Seller account"] -->|"modify an item"| API2["Catalog API"]
    API2 -->|"transaction"| PG[("PostgreSQL<br/>source of truth")]
    PG -->|"outbox relay"| IDX["Indexer"]
    IDX -->|"idempotent upsert"| SE
    IDX -.->|"update"| SC
    API -->|"click event"| Q["Analytics queue"]
    Q --> AGG["Aggregator"]
    AGG -->|"popular suggestions"| SC
```

### 6.1 Search path

1. The browser calls `/v1/suggest` after a short typing delay.
2. The API reads the suggestion cache and responds in less than 100 ms.
3. When the person validates, the browser calls `/v1/search`.
4. The API checks the result cache. On a hit, it responds.
5. Otherwise, it queries the engine, which distributes the query over the
   partitions.
6. It caches the result with a short duration, then responds.
7. The possible click is sent to the analytics queue, without blocking the
   response.

### 6.2 Indexing path

1. The seller modifies an item in PostgreSQL.
2. The same transaction writes an `outbox_indexation` row.
3. A relay reads the row and sends an `upsert` to the engine.
4. The engine applies the document if its `version` is more recent.
5. The relay marks the row as processed.
6. If the engine is unavailable, the row remains to be processed and will be
   resumed.

### 6.3 Indexing delay

We measure `now() - max(maj_le)` of the items not yet processed. We expose an
indicator and alert beyond a threshold, for example one minute. A sold item may
stay visible for a few seconds: this is an accepted trade-off, written down and
monitored.

---

## 7. Choices and trade-offs

### 7.1 PostgreSQL alone or a dedicated engine

| Topic | PostgreSQL (full text + trigrams) | Dedicated engine |
|---|---|---|
| Setup | simple, one less database | one more service |
| Relevance | correct | better, tunable |
| Facets | possible but expensive | native |
| Very large volume | limited | designed for it |
| Consistency | same transaction | copy to synchronize |

Proposed choice: **start with PostgreSQL**, because the database already exists
and the initial volume does not justify a second system. We move to the dedicated
engine when a measurement shows that relevance, facets, or latency no longer
hold. This move is prepared from the start with an outbox, so that the
synchronization does not have to be rewritten.

### 7.2 Autocomplete

| Method | Advantage | Drawback |
|---|---|---|
| `LIKE 'prefix%'` | simple | depends on indexes, no tolerance |
| Trigrams | tolerates typos | more memory and computation |
| Prefixes (edge n-gram) | fast | larger index |
| Completion field | very fast | less flexible |
| Redis cache | excellent for the popular | does not cover the novel |

Proposed choice: **cache of popular prefixes + index prefixes** for the rest. We
do not rebuild all possible prefixes.

### 7.3 Ranking

At first: full-text score (BM25 or equivalent), then a small popularity and
freshness bonus. We do not add machine learning without enough click data.

```text
score = text_score + 0.2 × normalized_popularity + 0.1 × freshness
```

These coefficients are **tuning assumptions**, not a truth. We evaluate them with
a set of queries and expected clicks.

### 7.4 Comparison of decisions

| Topic | Proposed choice | Rejected alternative | Reason |
|---|---|---|---|
| Source of truth | PostgreSQL | search engine alone | rebuild the index |
| Synchronization | outbox | direct double write | avoid divergence |
| Pagination | bounded page + cursor | unlimited deep page | cost and memory |
| Suggestions | cache + prefixes | `%word%` on each keystroke | too slow |
| Typo | trigrams or engine | in-house correction | complex and fragile |
| Facets | engine or aggregates | count page by page | wrong total |
| Multi-region | no at first | global replicas | complexity without measurement |

### 7.5 When to change your mind

- If p95 exceeds 200 ms despite the cache, we add a partition or move to the
  dedicated engine.
- If queries with no results exceed a threshold, we add synonyms and typo
  tolerance.
- If indexing falls behind, we add relays or group the messages.
- If bots cost too much, we rate limit and reserve the facets for identified
  clients.

---

## 8. Security (07)

### 8.1 STRIDE threats

| Element | Threat | Response |
|---|---|---|
| Query | Injection into the engine syntax | validate and build the query server-side |
| Query | Very expensive query | bounded length, maximum delay, limited terms |
| Service | Denial of service through suggestions | rate limit per IP and per session |
| Catalog | Mass extraction by a bot | quotas, bounded pagination, detection |
| Result | XSS in the highlighted excerpt | escape the content, mark up only the terms |
| Index | Leak of a masked item | visibility filter in the query |
| Log | Personal queries stored | fingerprint, short retention period |
| Account | Modification of someone else's item | owner check on the API side |
| Cache | Result of another tenant | cache key with tenant identifier |

### 8.2 Sensitive points

- **Query injection**: we never paste user text into a query language. We use the
  engine API, which separates the terms and the syntax.
- **Cost of a query**: a very long query or a wildcard can be expensive. We bound
  the length, the number of terms, and the execution time.
- **Highlighting**: the excerpt is built by the server. We escape the content's
  tags and insert only our own `<em>` tags.
- **Visibility**: a deleted or masked item must be filtered in the query, not only
  in the display. Otherwise it remains findable.
- **Scraping**: the catalog is public, but a bot can copy it. We rate limit, bound
  pagination, and detect abnormal patterns.
- **Personal data**: a query can reveal an intent. We aggregate and minimize. We
  document the purpose and the duration.
- **Cache**: the key must include the filters and the tenant. Otherwise a private
  result can be served to another client.

### 8.3 Negative tests

| Test | Expected result |
|---|---|
| `q` of 10,000 characters | `400` or truncated query, never a blockage |
| `q` with syntax characters | treated as text |
| 1,000 suggestions in one minute | `429` |
| Deleted item | absent from the results after the delay |
| Item masked from another seller | never returned |
| Content with `<script>` | escaped in the excerpt |
| `limit=100000` | bounded to 50 |
| `page=100000` | refused or bounded |
| Engine stopped | clean `503`, no loop |
| Cache cleared | results remain correct |

---

## 9. Link with our code

There is not yet a search engine in our repositories. However, Certifstudio
already has a registry search, and it shows exactly the tipping point of this
exercise.

| Topic | File | What we find there |
|---|---|---|
| Page size | `lib/certs/registry-export.ts:15` | `PAGE_SIZE = 50` |
| Export limit | `lib/certs/registry-export.ts:17` | `EXPORT_MAX = 50_000` |
| Bounded query | `lib/certs/registry-export.ts:29` | `q` truncated to 100 characters |
| Substring search | `lib/certs/registry-export.ts:48` to `:52` | `ilike '%q%'` on four columns |
| Sort and pagination | `lib/certs/registry-export.ts:82` to `:84` | `orderBy`, `limit`, `offset` |

Why this code is correct **at its scale**: it searches within the certificates of
a single account, with a low volume. A `%word%` search on four columns remains
acceptable when there are a few thousand rows.

Why it is no longer enough at the scale of this exercise: a pattern that starts
with `%` cannot use a classic B-tree index. PostgreSQL must read the rows. With
millions of items, we need either a GIN trigram index (`pg_trgm`), or a full-text
index, or a dedicated engine.

In `nestjs`, the B04 pagination also uses an offset:

- `../nestjs/B04-reponses-serialisation/src/catalogue/infrastructure/depot-materiel.typeorm.ts:24`
  to `:28`: `findAndCount` with `skip` and `take`.

This is simple and readable for a small catalog. A search at large scale prefers
cursor pagination, because `OFFSET` forces the database to scan the previous rows.

To reuse: the RFC 9457 errors of
[`../nestjs/B04-reponses-serialisation/`](../nestjs/B04-reponses-serialisation/),
the authentication and ownership of
[`../nestjs/B05-authentification/`](../nestjs/B05-authentification/),
and the uniqueness constraint of B02 as a model of a database-level guarantee.

What is missing and should be written: a search index, an indexing outbox, an
idempotent relay, a suggestion cache, a quality log.

---

## 10. Solution

### 10.1 Answer in ten points

1. **Need**: search and suggest while typing, tolerate typos, filter, rank, stay
   up to date.
2. **Scale**: 50,000,000 searches and 200,000,000 suggestions per day, or about
   579 searches/s and 2,315 suggestions/s on average, 2,316 and 9,260/s at peak
   with a factor of 4.
3. **Cache**: with 60% hits, the engine sees about 4,630 requests/s at peak. The
   suggestion cache is the first lever.
4. **Index**: 10 GB of text, about 30 GB with the inverted index, 60 GB with two
   copies. Three partitions give 10 GB primary per partition.
5. **Source of truth**: PostgreSQL. The index is a rebuildable copy.
6. **Synchronization**: transactional outbox, idempotent relay, version number to
   ignore an old message.
7. **API**: `/v1/search`, `/v1/suggest`, `/v1/search/feedback`, bounded pagination,
   RFC 9457 errors.
8. **Data**: items, outbox, derived index, popular suggestions, aggregated log. No
   raw keystroke kept by default.
9. **Security**: query built server-side, bounded length and delay, escaped
   excerpts, filtered visibility, anti-bot quotas.
10. **Measurement**: p95 latency, cache rate, indexing delay, queries with no
    result, clicks on the first result.

### 10.2 What sets a good answer apart

- It starts with PostgreSQL and explains **when** to add a dedicated engine.
- It shows the cost of suggestions, often forgotten.
- It addresses double writes with an outbox, not with hope.
- It bounds pagination and query time.
- It escapes the highlighting.
- It measures quality, not only latency.

### 10.3 Common mistakes

| Mistake | Correction |
|---|---|
| Querying the database on each keystroke | cache and prefix index |
| Pasting the query into the engine syntax | engine API, separated terms |
| Writing to the database then to the index without an outbox | double write, divergence |
| Counting facets on the displayed page | wrong total |
| Allowing `limit=100000` | bound the size |
| Keeping the raw text of each query | fingerprint and aggregate |
| Forgetting visibility in the query | masked item still findable |
| Believing the index is always up to date | measure the delay and expose it |

---

## 11. Three interview questions with answers

### Question 1 — Is PostgreSQL enough, or do we need a dedicated search engine?

**Answer.** I start with PostgreSQL, because it offers full text and trigrams, and
the database is already there. This avoids operating a second system and
synchronizing two sources too early. I move to a dedicated engine when a
measurement justifies it: insufficient relevance, facets that are too expensive,
latency beyond the budget, or a volume the database can no longer hold. To avoid
rewriting the synchronization on the day of the move, I prepare an outbox and an
idempotent relay from the start. The dedicated engine is therefore not a starting
choice, it is a response to a measurement.

### Question 2 — How do you build a fast and up-to-date autocomplete?

**Answer.** I separate two cases. For popular prefixes, I fill a cache with the
best suggestions, built from aggregated searches. For the novel, I use a prefix
index in the engine. I bound the length, the number of suggestions, and the
response time, and I add a small delay on the browser side so as not to send a
request per keypress. Freshness has a cost: the more often I rebuild, the more I
consume. I measure the delay and announce it rather than promise an impossible
real time.

### Question 3 — How do you keep the index consistent with the database?

**Answer.** I never write to the database then to the index without protection.
The modification and the indexing order are written in the same transaction, in an
outbox table. A relay reads the unprocessed orders and sends an idempotent
`upsert` to the engine. Each document carries a version number: an old message
must not overwrite a recent message. The relay can replay a message without harm.
I monitor the indexing delay and can rebuild the whole index from the database if
necessary. The database remains the source of truth.

---

## 12. Readings (links checked on December 5, 2026)

| Source | Link | Why read it |
|---|---|---|
| PostgreSQL — Full Text Search | <https://www.postgresql.org/docs/current/textsearch.html> | text search without an external engine |
| PostgreSQL — Controlling Text Search | <https://www.postgresql.org/docs/current/textsearch-controls.html> | ranking, queries, highlighting |
| PostgreSQL — pg_trgm | <https://www.postgresql.org/docs/current/pgtrgm.html> | typo tolerance and `%word%` |
| PostgreSQL — GIN Indexes | <https://www.postgresql.org/docs/current/gin.html> | index suited to text and arrays |
| Elasticsearch — search-as-you-type | <https://www.elastic.co/guide/en/elasticsearch/reference/current/search-as-you-type.html> | prefix completion |
| Elasticsearch — Reference | <https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html> | index, analyzers, queries |
| Apache Lucene Core | <https://lucene.apache.org/core/> | inverted index and search |
| Algolia — Documentation | <https://www.algolia.com/doc/> | managed search, suggestions |
| Meilisearch — Documentation | <https://www.meilisearch.com/docs> | open-source engine, typo tolerance |
| Typesense — Documentation | <https://typesense.org/docs/> | open-source engine, facets |
| Redis — Sorted sets | <https://redis.io/docs/latest/develop/data-types/sorted-sets/> | suggestions ranked by popularity |
| OWASP API Security Top 10 2023 | <https://api-security.owasp.org/editions/2023/en/0x11-t10/> | resource and access abuse |
| Awesome System Design Resources | <https://github.com/ashishps1/awesome-system-design-resources> | index of ideas, no copying |
| System Design Primer | <https://github.com/donnemartin/system-design-primer> | vocabulary and estimates |

<!-- parcours-nav-footer:start -->
---

**Previous step:** [07 — Payment](07-payment.md) · **Next step:** [09 — Activity feed](09-activity-feed.md)
<!-- parcours-nav-footer:end -->
