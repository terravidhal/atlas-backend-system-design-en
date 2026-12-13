# 03 — Distributed cache

<!-- parcours-nav:start -->
> **You are here: step 18 of 47 in the path.** Block: Exercises, exercise 03.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Level**: medium.
> **Time**: 45 minutes alone, then read the solution.
> **Method**: 01 to 10 from the [`../design/`](../design/) folder.
> **Status**: exercise and worked solution written.

---

## 1. Problem statement

An online catalog contains product sheets. Reads are much more frequent than
writes. The database is starting to suffer during peak hours. We want a
distributed cache that:

- serves the most requested sheets without touching the database;
- gives the same answer on all API instances;
- stays correct when a sheet is modified or deleted;
- resists the simultaneous expiration of a very popular sheet;
- does not collapse if a cache machine goes down;
- allows measuring the hit rate and the latency.

**Out of scope**: full-text search, recommendation, browser cache, image CDN.

---

## 2. Questions to ask yourself (01 and 02)

### 01 — Preliminary study

| Question | Why it matters |
|---|---|
| What data is read? | Not everything deserves a cache |
| What freshness is acceptable? | Can a sheet be 60 seconds behind? |
| What happens if the cache is wrong? | Wrong price, wrong stock, bad decision |
| Who writes? | An administrator, an import, another service? |
| What is the size of the hot set? | Sizes the memory |
| What data is personal? | Do not mix customers |
| What happens to deleted data? | The cache must forget it |
| What is the cost of a cache miss? | Measures the value of the cache |

### 02 — Minimal specifications

| Question | Example of expected answer |
|---|---|
| Mandatory function | read a sheet by identifier |
| Mandatory function | invalidate after a write |
| Optional function | local cache of a few seconds |
| Acceptance criterion | 95% of reads do not touch the database |
| Acceptance criterion | a deleted sheet is no longer served |
| Constraint | cache latency below 5 ms (assumption to measure) |
| Constraint | a cache outage must not lose data |
| Refusal | the cache is not the source of truth |

---

## 3. Scale estimation

The values are **working assumptions**, not real measurements.

### 3.1 Assumptions

| ID | Assumption | Chosen value | How to verify it |
|---|---|---:|---|
| H-01 | Number of sheets | 10,000,000 | count the table |
| H-02 | Average size of a sheet | 2 KB | measure the values |
| H-03 | Reads at peak | 100,000 /s | load test |
| H-04 | Writes at peak | 5,000 /s | measurement |
| H-05 | Target hit rate | 95% | measurement |
| H-06 | Share of the hot set | 10% | access measurement |
| H-07 | Time to live (TTL) | 60 s | product decision |
| H-08 | Redis partitions | 3 | sizing |
| H-09 | Replicas per partition | 1 | operations decision |
| H-10 | Memory per node | 16 GB | hardware |

### 3.2 Size of the dataset

```text
size = 10,000,000 sheets × 2,000 bytes
     = 20,000,000,000 bytes
     = 20 GB
```

With two copies per sheet (master and replica):

```text
raw memory = 20 GB × 2
           = 40 GB
```

With 3 partitions, each has a master and a replica:

```text
nodes = 3 partitions × 2
      = 6 nodes
total memory = 6 × 16 GB
             = 96 GB
master capacity = 3 × 16 GB
                = 48 GB
```

The 20 GB set fits on the masters with about 2.4 times the necessary size. That
is margin for auxiliary keys, locks, and fragmentation.

### 3.3 Hot set

```text
hot sheets = 10,000,000 × 10%
           = 1,000,000 sheets
hot size   = 1,000,000 × 2,000 bytes
           = 2,000,000,000 bytes
           ≈ 2 GB
with replicas = 4 GB
```

A cache that keeps only the hot set costs much less. But we must first measure
which sheets are hot, otherwise we are guessing.

### 3.4 Hit rate and database load

```text
reads at peak = 100,000 /s

if hit = 90%: database = 100,000 × 10% = 10,000 reads/s
if hit = 95%: database = 100,000 × 5%  =  5,000 reads/s
if hit = 99%: database = 100,000 × 1%  =  1,000 reads/s
```

Each point of hit rate divides the remaining load. This is why we measure the
hit rate, not only the cache latency.

### 3.5 Network throughput

```text
bytes per second = 100,000 reads/s × 2,000 bytes
                 = 200,000,000 bytes/s
                 ≈ 200 MB/s
in bits          = 200 MB/s × 8
                 ≈ 1,600 Mbit/s
                 ≈ 1.6 Gbit/s
```

Per partition, with 3 partitions:

```text
100,000 / 3 ≈ 33,333 operations/s
200 MB/s / 3 ≈ 67 MB/s ≈ 0.53 Gbit/s
```

A 10 Gbit/s network card per node leaves margin, but the internal network and
the replicas must be counted. These are assumptions to verify.

### 3.6 Expirations and invalidations

If all sheets had the same 60-second TTL:

```text
expirations per second = 10,000,000 / 60
                       ≈ 166,667 /s
```

That is a high throughput and above all a risk of avalanche: all the keys expire
at the same time. We add a random variation of ±10%:

```text
TTL between 54 s and 66 s
```

Writes also produce invalidations:

```text
invalidations at peak = 5,000 /s
```

### 3.7 Protection against the request avalanche

A hot sheet can receive 10,000 reads/s. If its key expires, without protection:

```text
requests to the database at the moment of expiration ≈ 10,000
```

With a "single computation" lock (single-flight):

```text
requests that compute = 1
other requests = short wait or old value
```

We therefore go from 10,000 database reads to 1. This is the most useful
protection for hot keys.

### 3.8 Optional Bloom filter

To avoid looking up a sheet that does not exist in the database, we can use a
Bloom filter. Approximate size for 10,000,000 elements and 1% false positives:

```text
m = -n × ln(p) / (ln 2)^2
  = -10,000,000 × ln(0.01) / 0.4805
  ≈ 10,000,000 × 4.605 / 0.4805
  ≈ 95,800,000 bits
  ≈ 12 MB
```

This is not mandatory at first. It is an optimization to measure.

### 3.9 What to measure next

| Measurement | Why |
|---|---|
| cache hit rate | verify the real value |
| cache latency p95 and p99 | compare with the database |
| database reads per second | verify the sizing |
| expirations per second | detect an avalanche |
| hot keys | decide on a local cache |
| memory used and evictions | avoid losing useful data |
| age of the data served | verify freshness |
| Redis error rate | trigger degraded mode |

---

## 4. API

The cache is internal. It does not add a public route. We keep the catalog
routes:

| Method | Route | Role |
|---|---|---|
| `GET` | `/v1/items/{id}` | read a sheet |
| `PUT` | `/v1/items/{id}` | modify a sheet |
| `DELETE` | `/v1/items/{id}` | delete a sheet |
| `GET` | `/v1/cache/stats` | view the hit rate (administration) |

### 4.1 Read

```http
GET /v1/items/42
```

```json
{
  "id": 42,
  "name": "Cordless drill",
  "price_cents": 4990,
  "stock": 12,
  "updated_at": "2026-12-05T10:00:00Z"
}
```

Useful header for diagnosis:

```http
X-Cache: HIT
```

In production, we avoid exposing a header that helps an attacker. We can reserve
it for an internal network or remove it. That is a trade-off.

### 4.2 Write

```http
PUT /v1/items/42
Content-Type: application/json

{
  "name": "Cordless drill",
  "price_cents": 5290,
  "stock": 10
}
```

```http
HTTP/1.1 200 OK
```

After the write, the cached sheet is deleted. The next read reloads it from the
database.

### 4.3 Statistics

```json
{
  "hits": 9500000,
  "misses": 500000,
  "hit_ratio": 0.95,
  "keys": 12000000,
  "memory_used_bytes": 18000000000
}
```

The cache must never be a public API for personal data.

---

## 5. Data model

### 5.1 Source of truth

```sql
CREATE TABLE items (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        text NOT NULL,
  price_cents integer NOT NULL CHECK (price_cents >= 0),
  stock       integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  version     integer NOT NULL DEFAULT 1,
  updated_at  timestamptz NOT NULL DEFAULT now(),
  deleted_at  timestamptz NULL
);

CREATE INDEX items_updated_at_idx ON items (updated_at);
```

`version` increases on each write. It is used to distinguish an old value from a
new one and to prevent a slow read from overwriting a stale value.

### 5.2 Keys in Redis

```text
catalog:item:{id}
```

Value: a serialized string (JSON or binary format) with a header.

```json
{
  "schema": 3,
  "version": 7,
  "updated_at": "2026-12-05T10:00:00Z",
  "data": {
    "id": 42,
    "name": "Cordless drill",
    "price_cents": 5290,
    "stock": 10
  }
}
```

Rules:

- TTL of 60 seconds, with a variation of ±10%;
- maximum size of a value, for example 100 KB;
- schema version prefix so the format can be changed;
- no data from another customer in the same key.

### 5.3 Computation lock

```text
lock:catalog:item:{id}
```

We set the lock with `SET NX PX 5000` and a random token. We release it with a
Lua script that checks the token, so as not to delete someone else's lock. The
lock is an optimization: if it fails, we wait a little or serve the old value.

### 5.4 Negative cache

```text
catalog:item:{id}:missing
```

When a sheet does not exist, we keep an empty value for 30 seconds. This prevents
a nonexistent identifier from hitting the database in a loop. This key must be
invalidated if the sheet is created.

### 5.5 Event table for invalidation

```sql
CREATE TABLE cache_outbox (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  item_id      bigint NOT NULL,
  event_type   text NOT NULL,
  payload      jsonb NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz NULL
);

CREATE INDEX cache_outbox_pending_idx
  ON cache_outbox (id)
  WHERE published_at IS NULL;
```

The write of the sheet and the invalidation event happen in the same transaction.
A relay reads the unpublished events and sends them. This is the outbox
principle, already present in the NestJS documentation.

### 5.6 Local cache

Each instance can keep a small in-memory cache:

- maximum size: 10,000 entries;
- TTL: 2 seconds;
- invalidation through a publication channel;
- never for very sensitive data.

The local cache reduces Redis calls for very hot keys, but it adds a few seconds
of inconsistency between instances. This trade-off must be written down and
tested.

---

## 6. Architecture diagram

```mermaid
flowchart LR
    C["Client"] --> API["API"]
    API --> L1["Local cache<br/>TTL 2 s"]
    L1 -->|"miss"| R[("Redis<br/>3 partitions<br/>master + replica")]
    R -->|"miss"| DB[("PostgreSQL<br/>source of truth")]

    API -->|"write"| DB
    DB -->|"same transaction"| O[("cache_outbox")]
    RELAY["Outbox relay"] -->|"read the events"| O
    RELAY -->|"delete the key"| R
    RELAY -->|"publish"| PUB["Publication channel"]
    PUB --> L1
```

### 6.1 Read path

1. The API checks the local cache.
2. On a miss, it queries Redis.
3. On a miss, it queries PostgreSQL.
4. It writes the value to Redis with a TTL.
5. It optionally fills the local cache.
6. It responds.

### 6.2 Write path

1. The API writes to PostgreSQL and adds an event in `cache_outbox`, in the same
   transaction.
2. The transaction succeeds: the database is the truth.
3. A relay reads the event.
4. It deletes the Redis key and publishes a message for the local caches.
5. It marks the event as published.
6. If the relay goes down, it resumes on restart; the event stays in the
   database.

### 6.3 Why not write the cache in the transaction?

Because a PostgreSQL transaction and a Redis write are not atomic together. If
the transaction fails after the Redis write, the cache contains a value that does
not exist. We therefore prefer to write the database, then invalidate the cache
after the commit. A small window of inconsistency remains possible; the TTL
bounds it.

---

## 7. Choices and trade-offs

### 7.1 Cache strategies

| Strategy | How it works | Advantage | Drawback |
|---|---|---|---|
| Cache-aside | the application reads the cache, otherwise the database | simple, full control | two calls, risk of a race |
| Read-through | the cache reads the database itself | simpler application | more complex cache |
| Write-through | we write cache and database together | fresh cache | slower write, two systems |
| Write-behind | we write the cache then the database later | fast write | possible loss, complexity |

Proposed choice: **cache-aside** with invalidation after commit. It is simple,
compatible with PostgreSQL as source of truth, and sufficient for a catalog.

### 7.2 Comparison of decisions

| Topic | Proposed choice | Rejected alternative | Reason |
|---|---|---|---|
| Product | Redis | Memcached | structures, Lua, publication, locks |
| Strategy | cache-aside | write-behind | do not risk a lost write |
| Invalidation | delete the key | update the value | avoid races between writers |
| Freshness | TTL 60 s + invalidation | TTL only | bound the delay without waiting |
| Avalanche | jitter on the TTL | fixed TTL | avoid simultaneous expirations |
| Penetration | negative cache | nothing | protect the database from absent identifiers |
| Thundering herd | single-flight lock | nothing | avoid 10,000 database reads |
| Local cache | 2 s L1 | long L1 | limit inconsistency |
| Failure | serve from the database | stop | the database remains the truth |

### 7.3 Consistency and read-after-write

A user who modifies a sheet and then reads it back may go through an instance
that still has the old value. Measures:

- invalidate before responding to the write, then wait for confirmation;
- use a version token and refuse an older value;
- for the user's own writes, read directly from the database for a few seconds;
- accept a bounded delay and document it.

There is no single answer: it depends on what the user must see immediately.

### 7.4 Placement and scaling

- Keys are distributed by consistent hashing or by a stable hash function.
- When a partition is added, some keys move: we plan for a warm-up and for
  monitoring of misses.
- Replicas serve reads only if the application accepts a slight replication lag.
- A hot key can exceed a partition: we add a local cache or split the key into
  sub-keys.

---

## 8. Security (07)

### 8.1 STRIDE threats

| Element | Threat | Response |
|---|---|---|
| Key | Key injection through user input | fixed prefix, validation, no raw concatenation |
| Value | Cache poisoning | write only from the database, not from the client |
| Authorization | Access decision cached for too long | short TTL, invalidation on revocation |
| Private data | Mixing between customers | per-customer key, isolation, access control |
| Redis | Direct access | private network, TLS, ACL, password |
| Memory | Exhaustion through large values | maximum size, `maxmemory`, eviction |
| Service | Cache-miss storm | lock, negative cache, rate limiting |
| Deletion | Deleted data still served | invalidation on deletion, TTL |

### 8.2 Cache poisoning

The cache must never accept a value sent directly by the client. It is filled
only from the database or from a trusted service. Keys are built with validated
identifiers, never with free text. Deserialization must be safe: no format that
executes code.

See the OWASP sheet on cache poisoning.

### 8.3 Personal data and authorization

- Do not put a personalized response in a shared key.
- Do not cache an authorization decision for long.
- Invalidate when a permission is removed, an account is closed, or data is
  deleted.
- Set a retention period in the cache and in the backups.
- Do not log the full value.

### 8.4 Redis

- private network only;
- TLS if the network is not trusted;
- ACL with a limited application user;
- dangerous commands disabled or renamed;
- explicit `maxmemory` and eviction policy;
- monitoring of memory and evictions;
- backup only if the cache contains data we are willing to restore. A pure cache
  can often be rebuilt.

### 8.5 Negative tests

| Test | Expected result |
|---|---|
| Sheet deleted then read again | 404, not the old value |
| Price modified then read again | new value after invalidation |
| User A reads B's key | refusal |
| Key with special characters | validated or refused |
| 10 MB value | refused |
| Redis stopped | the database responds, with latency |
| Hot key expired | a single database read |
| Permission revocation | immediate effect, no cache |

---

## 9. Link with our code

There is no distributed cache in our repositories. The most direct link is the
session validation of B05:

- `../nestjs/B05-authentification/src/auth/auth.service.ts:117` —
  `validerSession` reads the database on each request;
- `../nestjs/B05-authentification/src/auth/infrastructure/depot-session.typeorm.ts:30`
  — the read is done by token fingerprint.

We could cache the session to avoid this read. But we would then have to
invalidate on logout and on expiration, and never serve a revoked session. The
current code deletes the session in the database on logout; a poorly invalidated
cache would extend a closed session. That is exactly the security trade-off of
this exercise.

Today, we do not add it: the volume is low and the database is enough. A cache is
justified by a measurement, not by a whim.

A batch email sending service, described as an example, does not use a
distributed cache either: it records the status in the database. That is another
topic: a work queue, not a cache.

---

## 10. Solution

### 10.1 Answer in ten points

1. **Need**: reduce database reads without losing the truth.
2. **Scale**: 10,000,000 sheets × 2 KB = 20 GB; 100,000 reads/s at peak; 5,000
   writes/s.
3. **Hit rate**: 95% leaves 5,000 reads/s to the database; 90% leaves 10,000. The
   hit rate is the central measurement.
4. **Memory**: 20 GB of data, 40 GB with two copies; 3 partitions × 2 nodes ×
   16 GB = 96 GB raw, 48 GB usable on the masters.
5. **Strategy**: cache-aside, Redis, TTL 60 s with variation, invalidation after
   commit.
6. **Consistency**: outbox for invalidation, sheet version, negative cache,
   single-flight lock.
7. **Network**: 200 MB/s at peak, or 1.6 Gbit/s, spread over 3 partitions.
8. **Failures**: replicas, cache rebuild, service from the database if Redis goes
   down.
9. **Security**: validated keys, cache not fed by the client, private data
   isolated, closed Redis, revocation invalidated.
10. **Measurement**: hit rate, p95 latency, database reads, evictions, hot keys,
    data age.

### 10.2 What sets a good answer apart

- It says that the cache is not the source of truth.
- It calculates memory and network, not only the number of reads.
- It addresses invalidation and the race between read and write.
- It protects hot keys and absent identifiers.
- It explains why it does not put a local cache everywhere.
- It links the revocation of a permission to invalidation.

### 10.3 Common mistakes

| Mistake | Correction |
|---|---|
| Updating the cache in the database transaction | two non-atomic systems; invalidate after commit |
| Same TTL everywhere | add a random variation |
| Negative cache without expiration | created sheets stay invisible |
| Local cache without invalidation | long inconsistency between instances |
| Relying on Redis as durable storage | the database remains the truth |
| Ignoring hot keys | a partition saturates |
| Caching an authorization for too long | ineffective revocation |

---

## 11. Three interview questions with answers

### Question 1 — Cache-aside or write-through?

**Answer.** For a catalog, I choose cache-aside: the application reads the
cache, and on a miss reads the database then fills the cache. The write goes
first to the database, then the cache is invalidated after the commit.
Write-through makes the cache fresher but slows down each write and does not
solve the atomicity between the two systems. Write-behind is faster but can lose
a write. I choose simplicity and safety, then I measure.

### Question 2 — How do you avoid serving stale data after a write?

**Answer.** I write first to PostgreSQL, with a version number, then I add an
invalidation event in an outbox table in the same transaction. A relay deletes
the Redis key after the commit and publishes a message for the local caches. I
keep a short TTL as a safety net. A slow read that started before the write could
rewrite an old value: the version and the deletion after commit reduce this
window. For a user who has just written, I can read directly from the database
for a few seconds.

### Question 3 — What do you do when a very hot key expires?

**Answer.** Without protection, all instances will query the database at the same
time. I use a single-flight lock: a single request recomputes the value, the
others wait briefly or receive the old value. I also add a variation on the TTL
to avoid simultaneous expirations, and a small local cache for the hottest keys.
For an absent identifier, a short negative cache avoids the loop on the database.
I measure the number of database reads per key to verify that the protection
works.

---

## 12. Readings (links checked on December 5, 2026)

| Source | Link | Why read it |
|---|---|---|
| RFC 9111 — HTTP Caching | <https://www.rfc-editor.org/rfc/rfc9111.html> | cache and freshness principles |
| RFC 5861 — stale-while-revalidate | <https://www.rfc-editor.org/rfc/rfc5861.html> | serve an old value during refresh |
| Microsoft — Cache-Aside Pattern | <https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside> | strategy and pitfalls |
| AWS — Caching Best Practices | <https://aws.amazon.com/caching/best-practices/> | general best practices |
| Redis — Client-side caching | <https://redis.io/docs/latest/develop/clients/client-side-caching/> | local cache and invalidation |
| Redis — Replication | <https://redis.io/docs/latest/operate/oss_and_stack/management/replication/> | replicas |
| Redis — High availability with Sentinel | <https://redis.io/docs/latest/operate/oss_and_stack/management/sentinel/> | failover |
| Redis — Key eviction | <https://redis.io/docs/latest/develop/reference/eviction/> | memory and eviction |
| Redis — Persistence | <https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/> | what can be restored |
| Redis — Distributed Locks | <https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/> | single-flight lock |
| USENIX — Scaling Memcache at Facebook | <https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala> | large real cache |
| NestJS — Caching | <https://docs.nestjs.com/techniques/caching> | implementation on the NestJS side |
| OWASP — Cache Poisoning | <https://community.owasp.org/attacks/Cache_Poisoning> | poisoning |
| Redis — Security | <https://redis.io/docs/latest/operate/oss_and_stack/management/security/> | cache protection |
| Redis — ACL | <https://redis.io/docs/latest/operate/oss_and_stack/management/security/acl/> | accounts and permissions |
| OWASP ASVS | <https://asvs.owasp.org/> | security verification |
| OWASP API Security Top 10 2023 | <https://api-security.owasp.org/editions/2023/en/0x11-t10/> | API risks |
| Awesome System Design Resources | <https://github.com/ashishps1/awesome-system-design-resources> | index of ideas, no copying |

<!-- parcours-nav-footer:start -->
---

**Previous step:** [02 — Rate limiter](02-rate-limiter.md) · **Next step:** [04 — Login system](04-login-system.md)
<!-- parcours-nav-footer:end -->
