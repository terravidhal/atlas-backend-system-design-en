# 09 — Activity feed

<!-- parcours-nav:start -->
> **You are here: step 24 of 47 in the path.** Block: Exercises, exercise 09.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Level**: difficult.
> **Time**: 45 minutes alone, then read the solution.
> **Method**: 01 to 10 from the [`../design/`](../design/) folder.
> **Status**: exercise and worked solution written.

---

## 1. Problem statement

A small community wants an activity feed: people publish messages, follow others,
and see a personalized feed. The service must:

- display the messages of the people followed, from newest to oldest;
- stay fast when a person follows many accounts;
- handle highly followed accounts, which have far more readers than average;
- allow blocking or hiding an account;
- immediately remove a deleted message from the feed;
- not recompute the whole feed on each open;
- absorb a peak without losing messages;
- grow without being rewritten.

An account can be public or private. A message can be public, restricted to
followers, or private.

**Out of scope**: advertising, recommendation by machine learning, private
messaging, live video broadcast, monetization.

---

## 2. Questions to ask yourself (01 and 02)

### 01 — Preliminary study

| Question | Why it matters |
|---|---|
| Who publishes, who reads? | Write and read throughput are not symmetric |
| How many people followed on average? | The cost of precomputation depends on it |
| Are there highly followed accounts? | They break a naive calculation |
| Is the feed chronological or ranked? | Ranking adds computation and storage |
| What do we see when an account is blocked? | We must filter in the right place |
| What happens to a deleted message? | Removing it from millions of feeds is expensive |
| Do we count views? | Each view can become a write |
| What personal data? | Follows, reads, blocks, content |

### 02 — Minimal specifications

| Question | Expected answer |
|---|---|
| Mandatory function | publish, follow, read a paginated feed |
| Mandatory function | remove a deleted message from the feed |
| Mandatory function | respect blocks and private accounts |
| Mandatory function | absorb a publication peak |
| Optional function | ranking by affinity |
| Acceptance criterion | the feed opens in less than 300 ms at p95 |
| Acceptance criterion | a published message appears in less than 5 s for a normal reader |
| Acceptance criterion | a deleted message disappears from the feed |
| Constraint | a highly followed account does not block other people's publishing |
| Refusal | recomputing the whole feed on each open |

**Rule**: a requirement without an observable criterion is not a requirement.

---

## 3. Scale estimation

The values are **working assumptions**, not a real measurement. The last column
says how to replace them.

### 3.1 Assumptions

| ID | Assumption | Chosen value | How to verify it |
|---|---|---:|---|
| H-01 | Accounts | 20,000,000 | count the table |
| H-02 | Active accounts per day | 8,000,000 | measure logins |
| H-03 | Feed reads per active user per day | 10 | measure the application |
| H-04 | Messages published per day | 2,000,000 | count the table |
| H-05 | Average followers per author | 150 | measure follows |
| H-06 | Peak factor | 3 times the average | measure the busy hour |
| H-07 | Messages per feed page | 20 | product decision |
| H-08 | Very active users cached | 2,000,000 | measurement |
| H-09 | Feed entries cached per user | 200 | measurement |
| H-10 | Size of a feed entry in memory | 100 bytes | Redis measurement |
| H-11 | Average size of a message | 1,000 bytes | measure the database |
| H-12 | "Highly followed account" threshold | 100,000 followers | product decision |
| H-13 | Number of highly followed accounts | 500 | measurement |
| H-14 | Messages per day from these accounts | 5,000 | measurement |
| H-15 | Throughput of a fan-out worker | 2,000 entries/s | benchmark |
| H-16 | Retention of the precomputed feed | 30 days | product decision |

### 3.2 Reads

```text
feed reads per day = 8,000,000 × 10
                   = 80,000,000
average reads/s    = 80,000,000 / 86,400
                   ≈ 926/s
peak               = 926 × 3
                   = 2,778 reads/s
```

### 3.3 Publications

```text
messages per day = 2,000,000
messages/s       = 2,000,000 / 86,400
                 ≈ 23.1/s
peak             = 23.1 × 3
                 ≈ 69/s
```

### 3.4 Cost of write fan-out

If each message is copied into the feed of each follower:

```text
feed entries per day = 2,000,000 × 150
                     = 300,000,000
average entries/s    = 300,000,000 / 86,400
                     ≈ 3,472/s
peak                 = 3,472 × 3
                     ≈ 10,417 entries/s
```

This is the heart of the problem: **a publication costs 150 writes**, whereas a
read costs only one read. Precomputation is expensive in writes.

### 3.5 Storage of the precomputed feed

```text
entries per day = 300,000,000
size of an entry = 100 bytes (identifier + score + overhead)
volume per day = 300,000,000 × 100
               = 30,000,000,000 bytes
               = 30 GB per day
30 days        = 900 GB
```

This figure shows that we do not keep everything. We bound each user's feed to a
few hundred entries, and recompute the rest on demand.

### 3.6 Cache of active feeds

```text
users in cache = 2,000,000
entries per user = 200
total entries = 2,000,000 × 200
              = 400,000,000
memory = 400,000,000 × 100 bytes
       = 40,000,000,000 bytes
       = 40 GB
```

If we cached all 8,000,000 active users with 500 entries, we would reach 400 GB.
We therefore keep a cache bounded to very active users, and the others pay for a
computation on read.

### 3.7 Highly followed accounts

With 500 accounts having more than 100,000 followers, a single publication can
target millions of feeds.

```text
if an account has 10,000,000 followers
one publication = 10,000,000 writes
at 2,000 writes/s per worker = 5,000 s ≈ 83 minutes
```

Write fan-out for these accounts is therefore unsuitable. We treat them
differently: we do not copy their messages, we **read them on demand** when a
follower opens their feed.

### 3.8 Number of fan-out workers

For normal accounts:

```text
entries at peak = 10,417/s
capacity of a worker = 2,000/s
workers = 10,417 / 2,000
        ≈ 5.2
so 6 workers, plus 1 for failure = 7
```

### 3.9 Delay and backlog

If the workers stop for one minute at peak:

```text
backlog = 10,417 × 60
        ≈ 625,000 entries
recovery time with 1 spare worker = 625,000 / 2,000
                                  ≈ 313 s ≈ 5 minutes
```

This calculation justifies an alert on the age of the oldest message, not only on
the queue size.

### 3.10 Message storage

```text
messages per day = 2,000,000 × 1,000 bytes
                 = 2,000,000,000 bytes
                 = 2 GB per day
30 days          = 60 GB
with index and margin × 1.5 ≈ 90 GB
```

### 3.11 What to measure next

| Measurement | Why |
|---|---|
| feed opening latency (p95, p99) | real experience |
| fan-out delay | feed freshness |
| age of the oldest entry | detect a blockage |
| feed size per user | adjust the bound |
| cache rate | know who pays for the computation |
| followers per author | spot highly followed accounts |
| reads per user | size the cache |
| pending deletions | verify propagation |

---

## 4. API

### 4.1 Routes

| Method | Route | Role | Access |
|---|---|---|---|
| `POST` | `/v1/messages` | publish | account |
| `DELETE` | `/v1/messages/{id}` | delete | author |
| `GET` | `/v1/feed` | read one's feed | account |
| `POST` | `/v1/abonnements/{id}` | follow an account | account |
| `DELETE` | `/v1/abonnements/{id}` | unfollow | account |
| `GET` | `/v1/comptes/{id}/messages` | messages of an account | depending on visibility |
| `POST` | `/v1/blocages/{id}` | block an account | account |

### 4.2 Publish

```http
POST /v1/messages
Authorization: Bearer <token>
Idempotency-Key: 9f2c-2026-12-05-001
Content-Type: application/json

{
  "corps": "Hi, I'm lending out a drill this weekend.",
  "visibilite": "abonnes"
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": "m_01J...",
  "auteur_id": "u_123",
  "cree_le": "2026-12-05T10:00:00Z",
  "visibilite": "abonnes"
}
```

The idempotency key prevents creating two messages if the client retries after a
network interruption.

### 4.3 Read the feed

```http
GET /v1/feed?limit=20&cursor=eyJ0IjoiMjAyNi0xMi0wNVQwOTo1OTowMFoifQ
```

```json
{
  "items": [
    {
      "id": "m_01J...",
      "auteur": { "id": "u_456", "nom": "Camille", "verifie": false },
      "corps": "Hi, I'm lending out a drill this weekend.",
      "cree_le": "2026-12-05T10:00:00Z"
    }
  ],
  "next_cursor": "eyJ0IjoiMjAyNi0xMi0wNVQwOTo1ODowMFoifQ"
}
```

We use a **cursor**, not a page number. A feed changes constantly: pagination by
`OFFSET` can display the same message twice or skip some.

### 4.4 Delete

```http
DELETE /v1/messages/m_01J...
Authorization: Bearer <token>
```

```http
HTTP/1.1 204 No Content
```

Deletion is logical first: we set a `supprime_le` date. The feed filters deleted
messages and a job removes the cached copies.

### 4.5 Error codes

| Case | Code | `type` |
|---|---:|---|
| Not authenticated | 401 | `.../authentication-required` |
| Message from another account | 404 | `.../message-not-found` |
| Blocked account | 403 | `.../access-denied` |
| Message too long | 422 | `.../message-too-long` |
| Too many publications | 429 | `.../too-many-publications` |

---

## 5. Data model

### 5.1 Accounts, follows, messages

```sql
CREATE TABLE comptes (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nom         text NOT NULL,
  prive       boolean NOT NULL DEFAULT false,
  cree_le     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE abonnements (
  abonne_id   bigint NOT NULL REFERENCES comptes(id) ON DELETE CASCADE,
  suivi_id    bigint NOT NULL REFERENCES comptes(id) ON DELETE CASCADE,
  cree_le     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (abonne_id, suivi_id),
  CHECK (abonne_id <> suivi_id)
);

CREATE INDEX abonnements_suivi_idx ON abonnements (suivi_id);

CREATE TABLE messages (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  auteur_id   bigint NOT NULL REFERENCES comptes(id),
  corps       text NOT NULL,
  visibilite  text NOT NULL CHECK (visibilite IN ('public', 'abonnes', 'prive')),
  cree_le     timestamptz NOT NULL DEFAULT now(),
  supprime_le timestamptz NULL,
  CHECK (length(corps) <= 5000)
);

CREATE INDEX messages_auteur_cree_idx
  ON messages (auteur_id, cree_le DESC)
  WHERE supprime_le IS NULL;
```

### 5.2 Blocks and hides

```sql
CREATE TABLE blocages (
  bloqueur_id bigint NOT NULL REFERENCES comptes(id) ON DELETE CASCADE,
  bloque_id   bigint NOT NULL REFERENCES comptes(id) ON DELETE CASCADE,
  cree_le     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (bloqueur_id, bloque_id)
);
```

A block is read at the moment the feed is built, not only at the follow. Blocking
must immediately remove messages already present.

### 5.3 Outbox for fan-out

```sql
CREATE TABLE outbox_diffusion (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  message_id bigint NOT NULL,
  auteur_id  bigint NOT NULL,
  cree_le    timestamptz NOT NULL DEFAULT now(),
  traite_le  timestamptz NULL
);

CREATE INDEX outbox_diffusion_a_traiter_idx
  ON outbox_diffusion (cree_le)
  WHERE traite_le IS NULL;
```

The message and the fan-out order are written in the same transaction. A relay
reads the unprocessed rows and sends them to the workers.

### 5.4 Precomputed feed

Two choices:

- **Redis**: a sorted set per user, score = date or ranking score. Very fast, but
  memory is expensive.
- **PostgreSQL**: a `fil_entrees (abonne_id, message_id, score)` table. Simpler to
  back up, slower.

Proposed choice: **Redis for the hot feed**, with a PostgreSQL table as a rebuild
log. We keep at most 200 entries per user in memory.

```text
key    : fil:{abonne_id}
type   : sorted set
score  : publication date in milliseconds
member : message_id
bound  : ZREMRANGEBYRANK to keep only the 200 most recent
```

### 5.5 Reading highly followed accounts

We do not copy their messages. We keep a list of the highly followed accounts
that each user follows, and when reading the feed, we merge:

1. the precomputed entries of normal accounts;
2. the latest messages of highly followed accounts, read directly.

This merge keeps the feed fresh without writing millions of rows.

### 5.6 Deletion and tombstones

A deletion must not leave a message visible. We write `supprime_le`, filter on
read, then remove the cache entries. For a widely shared message, we can keep a
**tombstone** for a short time: the read returns "deleted" instead of leaving an
unexplained hole.

---

## 6. Architecture diagram

```mermaid
flowchart LR
    A["Author"] -->|"POST /v1/messages"| API["Messages API"]
    API -->|"transaction"| PG[("PostgreSQL<br/>messages<br/>follows<br/>outbox")]
    PG -->|"outbox relay"| Q["Fan-out queue"]
    Q --> W1["Fan-out worker"]
    Q --> W2["Fan-out worker"]
    W1 -->|"bounded ZADD"| R[("Redis<br/>hot feeds")]
    W2 -->|"bounded ZADD"| R
    L["Reader"] -->|"GET /v1/feed"| FAPI["Feed API"]
    FAPI -->|"read the hot feed"| R
    FAPI -->|"merge"| CELEB["Messages of<br/>highly followed accounts"]
    CELEB --> PG
    FAPI -->|"filter blocks<br/>and deletions"| PG
    FAPI -->|"paginated response"| L
    FAPI -.->|"cache miss"| PG
    R -.->|"TTL and bound"| R
```

### 6.1 Publication path

1. The author publishes a message.
2. The same transaction writes the message and an outbox row.
3. The API responds `201` without waiting for the fan-out.
4. The relay pushes the order into the queue.
5. A worker reads the author's followers.
6. For each normal follower, it adds the message identifier to their Redis feed
   and bounds the size.
7. For a highly followed account, it writes nothing: the read will do it.
8. On failure, the message stays in the queue and will be resumed.

### 6.2 Read path

1. The reader requests their feed with a cursor.
2. The API reads the hot feed entries in Redis.
3. It adds the latest messages of highly followed accounts.
4. It filters blocks, unauthorized private accounts, and deleted messages.
5. It returns the page and a cursor.

### 6.3 Deletion

1. The author deletes their message.
2. We set `supprime_le` and write a removal order.
3. The workers remove the entry from the cached feeds.
4. The read filters deleted messages anyway.
5. A purge deletes the data after the legal delay.

---

## 7. Choices and trade-offs

### 7.1 Write or read fan-out

| Topic | Write fan-out | Read fan-out |
|---|---|---|
| Read latency | very low | depends on the number of follows |
| Write cost | high (one per follower) | low |
| Highly followed accounts | explodes | handled naturally |
| Freshness | slow advance | immediate |
| Storage | significant | low |

Proposed choice: **hybrid**. Write fan-out for normal accounts, read fan-out for
highly followed accounts. This is the trade-off that holds both extremes.

### 7.2 Chronological or ranked

| Topic | Chronological | Ranked |
|---|---|---|
| Simplicity | high | low |
| Freshness | immediate | depends on the score |
| Perceived quality | depends on the user | better if well tuned |
| Cost | low | computation and click data |

Proposed choice: **chronological at first**, with a score field ready for later.
We do not add ranking without data and without measurement.

### 7.3 Redis or PostgreSQL for the feed

| Topic | Redis | PostgreSQL |
|---|---|---|
| Speed | very good | good |
| Memory | expensive | disk |
| Backup | to plan | native |
| Rebuild | possible from the database | direct |

Proposed choice: **Redis for the hot feed**, PostgreSQL as source of truth and
rebuild log.

### 7.4 Comparison of decisions

| Topic | Proposed choice | Rejected alternative | Reason |
|---|---|---|---|
| Fan-out | hybrid | all write | highly followed accounts |
| Pagination | cursor | `OFFSET` | moving feed |
| Source of truth | PostgreSQL | Redis alone | durability |
| Queue | durable | process memory | resume after failure |
| Deletion | logical + purge | immediate deletion | consistency and evidence |
| Block | filter on read | remove at follow | immediate effect |
| Cache | bounded per user | unlimited | memory |
| Ranking | chronological | machine learning | no data |

### 7.5 When to change your mind

- If the fan-out delay exceeds the threshold, we add workers or group the writes.
- If reading highly followed accounts costs too much, we cache their latest
  messages.
- If the hot feed costs too much, we reduce its size or keep only active users.
- If blocks are not immediate, we invalidate the feed on each block.

---

## 8. Security (07)

### 8.1 STRIDE threats

| Element | Threat | Response |
|---|---|---|
| Account | Identity impersonation | authentication, session, token |
| Message | Publishing on behalf of another | author check |
| Message | HTML or script injection | escaping, no raw HTML |
| Feed | Leak of a private account | visibility filter on read |
| Feed | Bypass of a block | two-way filter |
| Service | Spam and bots | publication limit, verification |
| Service | Mass extraction of the feed | quotas, bounded pagination |
| Deletion | Deleted message still visible | filter + cache removal |
| Web | CSRF on actions | anti-CSRF token, suitable cookie |
| Log | Leak of private content | no content in the logs |

### 8.2 Sensitive points

- **Visibility**: a "followers" message must only go out to an authorized
  follower. The filter must be in the query, not only in the interface.
- **Blocking**: if A blocks B, B must not see A and A must not see B. We filter in
  both directions.
- **HTML**: the message body is text. If we allow a rich format, we use a tag
  allowlist and escape the rest.
- **Deletion**: the cache may keep a copy. The read must filter, and a removal
  order must clean the cache. We measure the disappearance delay.
- **Spam**: a limit per account and per IP, account verification, and detection of
  repetitive patterns. We do not block a legitimate account that publishes a lot
  once.
- **Extraction**: the feed is private, but an account can follow many people and
  copy. We bound pagination and detect abnormal rhythms.
- **Personal data**: follows, blocks, and reads are sensitive. We limit retention
  and access. We do not put private content in the logs.
- **CSRF**: actions such as follow, block, or delete go through authenticated
  requests. We protect them with a token or a `SameSite` cookie.

### 8.3 Negative tests

| Test | Expected result |
|---|---|
| Read another's feed | refused or filtered |
| Message from a private account not followed | absent |
| Blocked account | absent in both directions |
| Deleted message | absent after the delay |
| Message with `<script>` | escaped |
| 1,000 publications in one minute | `429` |
| Forged cursor | refused or ignored |
| `limit=100000` | bounded |
| Following oneself | refused |
| Publication replay with the same key | a single message |
| Worker stopped | resumed without loss |

---

## 9. Link with our code

There is not yet an activity feed in our repositories. Two already-written
building blocks show the starting point and the limit.

**Offset pagination in B04**:

- `../nestjs/B04-reponses-serialisation/src/catalogue/infrastructure/depot-materiel.typeorm.ts:24`
  to `:28`: `findAndCount` with `skip` and `take`.
- `../nestjs/B02-base-de-donnees-orm/migrations/1764850100000-AjouterContraintesEtIndex.ts`
  creates the `materiel_cree_le_idx` index, which serves a chronological sort.

An activity feed that constantly changes cannot use `OFFSET` without the risk of a
duplicate or a hole. We keep the idea of the date index, but move to a cursor.

**Sorted list in Certifstudio**:

- `lib/certs/registry-export.ts:82` to `:84`: `orderBy(issuedAt desc)` with
  `limit(PAGE_SIZE)` and `offset`. `PAGE_SIZE = 50` (`:15`).

This is a good model for a stable registry. For a feed, the same query would cost
more on each deep page, and the content would move between two pages.

**Identity and permissions**: we reuse the authentication and session of
[`../nestjs/B05-authentification/`](../nestjs/B05-authentification/).
The ownership check of a message follows the same principle as the check of a
resource in B05.

What is missing and should be written: the follows table, the fan-out outbox, the
workers, the bounded Redis feed, the merge of highly followed accounts, the
propagation of deletions and blocks.

---

## 10. Solution

### 10.1 Answer in ten points

1. **Need**: publish, follow, read a personalized feed, remove a deleted message,
   respect blocks and private accounts.
2. **Scale**: 80,000,000 reads and 2,000,000 messages per day, or about 926 reads/s
   and 23 messages/s on average, 2,778 and 69/s at peak.
3. **Fan-out**: 150 followers on average give 300,000,000 entries per day, or about
   3,472/s and 10,417/s at peak. This is the dominant cost.
4. **Hybrid**: write fan-out for normal accounts, read fan-out for highly followed
   accounts. An account with 10,000,000 followers cannot be copied.
5. **Cache**: 2,000,000 users × 200 entries × 100 bytes = 40 GB. We do not cache
   everyone.
6. **API**: idempotent publication, cursor-paginated feed, logical deletion,
   follow and block routes.
7. **Data**: accounts, follows, messages, blocks, outbox. Redis for the hot feed,
   PostgreSQL as source of truth.
8. **Reliability**: durable queue, idempotent workers, resume after failure, alert
   on the age of the oldest message.
9. **Security**: visibility and blocks filtered on read, escaped content,
   anti-spam quotas, CSRF, log minimization.
10. **Measurement**: feed latency, fan-out delay, cache size, followers per author,
    disappearance delay of a deleted message.

### 10.2 What sets a good answer apart

- It calculates the cost of fan-out instead of saying "we precompute".
- It names the highly followed accounts problem and proposes the hybrid.
- It chooses a cursor, not `OFFSET`.
- It treats deletion and blocking as read filters.
- It bounds the cache and explains who pays for the computation.
- It measures the delay, not only the throughput.

### 10.3 Common mistakes

| Mistake | Correction |
|---|---|
| Precomputing everything for everyone | hybrid, bound, targeted cache |
| Copying a message to 10,000,000 followers | read fan-out |
| `OFFSET` pagination | cursor |
| Relying on the cache alone as the source | PostgreSQL source of truth |
| Forgetting to filter private accounts | filter in the query |
| Deleting only in the database | remove from the cache + filter |
| An in-memory queue | durable queue |
| No alert on the delay | age of the oldest message |
| Keeping all content in the logs | minimize |

---

## 11. Three interview questions with answers

### Question 1 — Write or read fan-out?

**Answer.** Both, depending on the account. For a normal account, I precompute the
feed of its followers: reading becomes very fast. For a highly followed account, I
do not precompute, because a publication would create millions of writes. I read
its latest messages on demand and merge them with the precomputed feed. I measure
the fan-out delay and the read latency to adjust the threshold. This threshold is
not a sacred constant: it depends on the write cost, the memory, and the number of
followers. The hybrid avoids both extremes.

### Question 2 — How do you rank the feed and keep it fresh?

**Answer.** I start chronological, because it is simple and predictable. I store a
score ready for future ranking, but I do not add machine learning without data.
Freshness comes from the fan-out: a normal message is copied into the feeds by
workers, with a small measured delay. A message from a highly followed account is
read on demand, so it is immediate. I monitor the age of the oldest message in the
queue. If the delay grows, I add workers or group the writes. I do not promise a
real time that the queue cannot hold.

### Question 3 — How do you make a deleted message disappear from all feeds?

**Answer.** I first set a deletion date in the source of truth, then write a
removal order. The read filters deleted messages anyway: even if a copy remains in
a cache, it is not displayed. The workers then remove the entry from the cached
feeds. For a widely shared message, I can write a tombstone to explain the
removal. I measure the delay between the deletion and the effective
disappearance. Deleting in the database alone is not enough, and the cache alone
is not enough either: we need both the filter and the cleanup.

---

## 12. Readings (links checked on December 5, 2026)

| Source | Link | Why read it |
|---|---|---|
| Microsoft — Materialized View Pattern | <https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view> | precompute a view to read fast |
| Microsoft — CQRS Pattern | <https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs> | separate read and write |
| PostgreSQL — Materialized Views | <https://www.postgresql.org/docs/current/rules-materializedviews.html> | materialized view in the database |
| Redis — Sorted sets | <https://redis.io/docs/latest/develop/data-types/sorted-sets/> | sorted and bounded feed in memory |
| Apache Kafka — Introduction | <https://kafka.apache.org/intro> | durable queue and fan-out |
| RFC 9111 — HTTP Caching | <https://www.rfc-editor.org/rfc/rfc9111.html> | HTTP cache and freshness |
| AWS Builder Center — Caching challenges and strategies | <https://aws.amazon.com/builders-library/caching-challenges-and-strategies/> | cache strategies |
| Awesome System Design Resources | <https://github.com/ashishps1/awesome-system-design-resources> | index of ideas, no copying |
| System Design Primer | <https://github.com/donnemartin/system-design-primer> | vocabulary and estimates |
| System Design 101 | <https://github.com/ByteByteGoHq/system-design-101> | mental models |

<!-- parcours-nav-footer:start -->
---

**Previous step:** [08 — Search and autocomplete](08-search-autocomplete.md) · **Next step:** [10 — Reservation and ticketing](10-ticketing-reservation.md)
<!-- parcours-nav-footer:end -->
