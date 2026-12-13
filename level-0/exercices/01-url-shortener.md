# 01 — URL shortener

<!-- parcours-nav:start -->
> **You are here: step 16 of 47 in the path.** Block: Exercises, exercise 01.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Level**: easy.
> **Time**: 45 minutes alone, then read the solution.
> **Method**: 01 to 10 from the [`../design/`](../design/) folder.
> **Status**: exercise and worked solution written.

---

## 1. Problem statement

An association wants to share short links in its emails, posters, and messages.
It wants to:

- turn a long web address into a short address;
- get an immediate redirect when someone opens the short link;
- sometimes choose a custom word, for example `don-2026`;
- set an expiration date;
- see a click counter per link;
- delete a link it created.

The service is public for redirection, but creation requires an account. The
first client is a small association. The service must be able to grow without
being rewritten.

**Out of scope**: public detailed statistics page, QR codes, billing, mobile
apps, encrypted links.

---

## 2. Questions to ask yourself (01 and 02)

Before drawing, answer these questions. Do not skip the ones that seem obvious
to you: they are often the ones that change the architecture.

### 01 — Preliminary study

| Question | Why it matters |
|---|---|
| Who creates the links, who opens them? | Permissions and throughput are not the same |
| What exact problem are we replacing? | A spreadsheet, another service, nothing? |
| What alternatives exist? | Do nothing, an existing service, an internal tool |
| What happens if a short link stops working? | Loss of trust, image, support |
| What personal data is involved? | IP address, browser header, account |
| What is the risk of abuse? | Phishing, spam, bypassing a block |
| What is the budget constraint? | Hosting, storage, bandwidth |
| What is the legal constraint? | Data retention, deletion |

### 02 — Minimal specifications

| Question | Example of expected answer |
|---|---|
| Which functions are mandatory? | Create, redirect, expire, delete, count |
| Which functions are optional? | Custom alias, per-day statistics |
| What are the acceptance criteria? | A valid link redirects in less than one second |
| What is the expected throughput? | See the assumptions in section 3 |
| What availability? | Redirection is more critical than creation |
| Which errors are visible? | Unknown link, expired link, quota exceeded |
| What do we refuse to do? | Open `javascript:` or a local file |

**Rule**: a requirement without an observable criterion is not a requirement,
it is a wish.

---

## 3. Scale estimation

All the figures below are **working assumptions**, chosen to set up a
calculation. They are not a real measurement. The last column says how to
replace them with a real measurement.

### 3.1 Assumptions

| ID | Assumption | Chosen value | How to verify it |
|---|---|---:|---|
| H-01 | New links per day | 1,000,000 | count creations |
| H-02 | Read / write ratio | 100 to 1 | count redirects |
| H-03 | Peak factor | 3 times the average | measure the busiest hour |
| H-04 | Average record size | 500 bytes | measure the table |
| H-05 | Share of the catalog to keep in cache | 10% | measure accesses |
| H-06 | Size of a cache entry | 300 bytes | measure Redis |

### 3.2 Writes

```text
writes per day          = 1,000,000
seconds in a day        = 24 × 60 × 60 = 86,400
average writes/s        = 1,000,000 / 86,400
                        ≈ 11.6
rounded                 ≈ 12 writes/s
peak                    = 12 × 3 = 36 writes/s
```

### 3.3 Reads

```text
redirects per day       = 1,000,000 × 100 = 100,000,000
average reads/s         = 100,000,000 / 86,400
                        ≈ 1,157 reads/s
peak                    = 1,157 × 3 ≈ 3,472 reads/s
```

Order of magnitude to remember: **about 1,200 reads/s on average, 3,500/s at
peak**. That is little for PostgreSQL with a good index and a cache, but it is
already too much for a single unprepared machine.

### 3.4 Code size

A base-62 code uses digits, lowercase, and uppercase letters:
`62` possible symbols per character.

```text
7-character code: 62^7 = 3,521,614,606,208 ≈ 3.5 × 10^12 codes
```

With 1,000,000 new codes per day:

```text
theoretical duration = 3.5 × 10^12 / (1,000,000 × 365)
                     ≈ 9,648 years
```

But codes are drawn at random: two creations can land on the same code. The
expected number of collisions for `N` creations in `M` slots is approximately
`N² / (2M)`:

```text
N = 1,000,000 per day
M = 3.5 × 10^12
expected collisions ≈ (1,000,000)² / (2 × 3.5 × 10^12)
                    = 10^12 / (7.0 × 10^12)
                    ≈ 0.14 per day
```

That is about **one collision every seven days**. This is not a problem if the
database has a uniqueness constraint and the code retries. An 8-character code
would divide this number by 62, but 7 is enough for this volume.

### 3.5 Storage

```text
size per day = 1,000,000 × 500 bytes
             = 500,000,000 bytes
             = 500 MB per day
30 days      = 15,000 MB = 15 GB
365 days     = 182,500 MB ≈ 182 GB
```

Raw clicks cost more than links:

```text
clicks per day = 100,000,000
size of a raw event = 100 bytes
raw volume = 100,000,000 × 100 = 10,000,000,000 bytes = 10 GB per day
```

Conclusion: we do not write one event per click by default. We aggregate per
link and per day:

```text
aggregated rows per day = 1,000,000 at most
aggregated volume = 1,000,000 × 100 bytes = 100 MB per day
```

### 3.6 Cache

```text
codes kept = 10% of 30 days × 1,000,000
           = 3,000,000 codes
memory     = 3,000,000 × 300 bytes
           = 900,000,000 bytes
           ≈ 900 MB, or about 1 GB
```

A machine with 4 GB of memory can keep this cache with margin. These are
assumptions: the real size depends on the average address length and the reuse
rate.

### 3.7 What to measure next

| Measurement | Why |
|---|---|
| redirect latency at peak (p95, p99) | verify the real experience |
| cache hit rate | know whether the cache is useful |
| PostgreSQL queries per second | size the database |
| code collision rate | know whether 7 characters are enough |
| 429 rate | verify that the limit does not block honest users |
| click volume | decide whether aggregation is enough |

---

## 4. API

### 4.1 Routes

| Method | Route | Role | Authentication |
|---|---|---|---|
| `POST` | `/v1/urls` | create a link | account or API key |
| `GET` | `/{code}` | redirect | public |
| `GET` | `/v1/urls/{code}` | read the information | owner |
| `DELETE` | `/v1/urls/{code}` | delete | owner |
| `GET` | `/v1/urls` | list one's links | owner |

### 4.2 Creation

```http
POST /v1/urls
Content-Type: application/json
Authorization: Bearer <token>

{
  "long_url": "https://example.test/a/fairly/long/address",
  "custom_alias": null,
  "expires_at": null
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "code": "aB3xK9q",
  "short_url": "https://short.test/aB3xK9q",
  "long_url": "https://example.test/a/fairly/long/address",
  "created_at": "2026-12-05T10:00:00Z",
  "expires_at": null
}
```

Error responses, in RFC 9457 format:

| Case | Code | `type` |
|---|---:|---|
| Invalid address or forbidden scheme | 400 | `.../invalid-address` |
| Alias already taken | 409 | `.../alias-already-taken` |
| Creation quota exceeded | 429 | `.../too-many-creations` |
| Not authenticated | 401 | `.../authentication-required` |
| Link from another account | 404 | `.../link-not-found` |

### 4.3 Redirect

```http
GET /aB3xK9q
```

```http
HTTP/1.1 302 Found
Location: https://example.test/a/fairly/long/address
Cache-Control: no-store
```

Why `302` and not `301`? Because a `301` is cached by the browser and can stay
for a long time. If the link must be modified, expired, or deleted, a `301`
makes the change difficult. The `302` costs a little more traffic, but it keeps
control. See RFC 9110 on redirects.

`Cache-Control: no-store` is a prudent choice for private links. If the service
decides that redirection is public and immutable, a short cache may be allowed.
This choice must be written down and tested.

### 4.4 Listing and deleting

```http
GET /v1/urls?limit=20&cursor=eyJpZCI6MTIzfQ
```

```json
{
  "items": [
    {
      "code": "aB3xK9q",
      "short_url": "https://short.test/aB3xK9q",
      "clicks_30d": 42,
      "created_at": "2026-12-05T10:00:00Z",
      "expires_at": null
    }
  ],
  "next_cursor": null
}
```

```http
DELETE /v1/urls/aB3xK9q
```

```http
HTTP/1.1 204 No Content
```

Deletion is logical first: we mark the link inactive, then a job erases the data
after a delay. This avoids breaking a link during a backup or a replication.

---

## 5. Data model

### 5.1 Main table

```sql
CREATE TABLE urls (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code        text NOT NULL UNIQUE,
  long_url    text NOT NULL,
  owner_id    bigint NULL REFERENCES utilisateurs(id),
  created_at  timestamptz NOT NULL DEFAULT now(),
  expires_at  timestamptz NULL,
  is_active   boolean NOT NULL DEFAULT true,
  CHECK (code ~ '^[0-9A-Za-z]{4,12}$'),
  CHECK (long_url ~ '^https?://')
);

CREATE INDEX urls_expires_at_idx
  ON urls (expires_at)
  WHERE expires_at IS NOT NULL;

CREATE INDEX urls_owner_created_idx
  ON urls (owner_id, created_at DESC);
```

Why these choices:

- `code` is `UNIQUE`: the database is the last protection against a collision.
- `long_url` has a scheme constraint: we refuse `javascript:`, `data:`, and
  local files as early as the write.
- The partial index on `expires_at` contains only the links that expire. It
  stays small and speeds up the purge job.
- The `(owner_id, created_at DESC)` index serves the list of links for an
  account.

### 5.2 Click counter

```sql
CREATE TABLE url_clicks_daily (
  url_id  bigint NOT NULL REFERENCES urls(id) ON DELETE CASCADE,
  day     date NOT NULL,
  clicks  bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (url_id, day)
);
```

We can add a `url_events` table only if a real need for detail appears. As long
as the need is "how many clicks", the aggregate is enough.

### 5.3 Code and alias

- A generated code is 7 characters in base 62.
- A custom alias is checked against a list of reserved words
  (`api`, `admin`, `v1`, `health`, etc.).
- Creation uses `INSERT ... ON CONFLICT (code) DO NOTHING` or a uniqueness
  constraint and a retry. There must be a maximum number of attempts, for
  example 5, then a 503 error.
- We never reuse a deleted code for a long time: an old shared link could
  otherwise point to new content.

---

## 6. Architecture diagram

```mermaid
flowchart LR
    U["Browser"] -->|"GET /{code}"| EDGE["HTTP cache or CDN"]
    EDGE -->|"miss"| API["NestJS API"]
    API -->|"read the code"| CACHE[("Redis")]
    CACHE -->|"miss"| DB[("PostgreSQL")]
    API -->|"302 Location"| U

    C["Account"] -->|"POST /v1/urls"| API
    API -->|"INSERT + unique constraint"| DB
    API -.->|"remove from cache"| CACHE

    API -.->|"click event"| Q["Message queue"]
    Q --> AGG["Aggregator"]
    AGG -->|"UPSERT of the counter"| DB
```

### 6.1 Read path

1. The browser requests `/{code}`.
2. The HTTP cache or the CDN can answer if the policy allows it.
3. Otherwise the API reads Redis.
4. If Redis does not have the value, the API reads PostgreSQL.
5. The API fills Redis with a short TTL.
6. The API responds `302` with the long address.

### 6.2 Write path

1. The account sends `POST /v1/urls`.
2. The API validates the address, the scheme, and the alias.
3. The API generates a code and attempts the insert.
4. On a collision, it retries with another code.
5. It returns `201` with the short address.

### 6.3 Statistics path

1. The redirect emits a lightweight event, without blocking the response.
2. A queue absorbs the peaks.
3. An aggregator performs an `UPSERT` of the day's counter.
4. If the queue is full, we lose an event rather than slow down the redirect.
   This trade-off must be written down.

---

## 7. Choices and trade-offs

| Topic | Proposed choice | Rejected alternative | Reason |
|---|---|---|---|
| HTTP code | `302` | `301` | keep control over expiration and deletion |
| Generation | random base 62, 7 characters | sequential counter | do not reveal the volume and order of creations |
| Main database | PostgreSQL | key-value from the start | transactions, uniqueness, simple queries |
| Cache | Redis for reads | no cache | absorb repeated reads |
| Statistics | asynchronous aggregate | synchronous write per click | do not double the cost of a redirect |
| Deletion | logical then purge | immediate deletion | avoid broken links during backups |
| Multi-region | no at first | several regions | complexity without a measured need |

### 7.1 When to change your mind

- If redirections exceed the measured capacity of PostgreSQL despite the cache,
  we move the code table to a key-value store.
- If latency comes from network distance, we add an edge cache.
- If statistics cost too much, we sample or aggregate more.
- If abuse increases, we add domain verification and a blocklist before
  creation.

Every change must be triggered by a measurement, not by fear.

---

## 8. Security (07)

### 8.1 STRIDE threats

| Element | Threat | Response |
|---|---|---|
| Creation | Account impersonation | authentication, API key, per-account quota |
| Creation | Injection of a malicious address | `http`/`https` scheme only, blocklist |
| Redirect | Open redirect to a phishing site | domain analysis, reporting, expiration |
| Redirect | Code enumeration | random codes, no sequence |
| Statistics | Information leak | aggregated counter, no public IP address |
| Service | Denial of service through mass creations | quota, CAPTCHA, rate limiting |
| Deletion | Deleting someone else's link | owner check, 404 response |
| Log | Leak of a secret or personal data | no full address in the logs |

### 8.2 Open redirect

An open redirect lets an attacker use the service's trusted domain to send
users to a malicious site. Measures:

- accept only `http` and `https`;
- refuse credentials in the address (`https://user:pass@...`);
- refuse local or private addresses if an analyzer opens them;
- check the domain against a reputation list;
- provide a report button;
- expire inactive links.

See the OWASP sheet on unvalidated redirects.

### 8.3 SSRF and link analysis

If the service visits the address to check that it responds, it may be led to
reach an internal service. Measures:

- analyze in an isolated environment;
- refuse private addresses, the loopback, and cloud metadata;
- maximum timeout and maximum response size;
- limited and controlled redirect following.

See the OWASP sheet on preventing SSRF.

### 8.4 Abuse and phishing

- creation quota per account and per IP address;
- email verification before public creation;
- domain blocklist;
- keeping a creation trace to respond to reports;
- emergency deletion procedure;
- visible contact page.

### 8.5 Personal data

- The IP address and browser header may be personal data.
- We aggregate per day and per link; we do not keep the full IP address.
- We set a retention period and a purge.
- We document the purpose and the legal basis.

### 8.6 Negative tests

| Test | Expected result |
|---|---|
| `long_url` = `javascript:alert(1)` | 400 |
| `long_url` = `file:///etc/passwd` | 400 |
| alias `admin` | 409 or 400 depending on the list |
| unknown code | 404 |
| expired code | 410 or 404 depending on the policy |
| deletion by another account | 404 |
| 1,000 creations in one minute | 429 |
| code with `../` | 400 or 404 |

---

## 9. Link with our code

There is no URL shortener in our repositories. We therefore reuse the
conventions already written:

- RFC 9457 error format comes from
  [`../nestjs/B04-reponses-serialisation/`](../nestjs/B04-reponses-serialisation/) ;
- authentication and ownership come from
  [`../nestjs/B05-authentification/`](../nestjs/B05-authentification/) ;
- creation limiting can reuse the idea of the rate limiter from B05, but not its
  storage: B05 counts in PostgreSQL, whereas a per-account quota at high
  throughput requires an atomic counter in Redis (see exercise 02).

What is missing and should be written: URL validation, blocklist, code
generation, redirect cache, click aggregation.

---

## 10. Solution

### 10.1 Answer in ten points

1. **Need**: create, redirect, expire, delete, count. Redirection is the
   critical path; creation can be slower.
2. **Scale**: 1,000,000 creations per day and 100,000,000 redirects per day, or
   about 12 writes/s and 1,200 reads/s on average, 36 and 3,500/s at peak with a
   factor of 3.
3. **Code**: 7 characters in base 62 give 3.5 × 10^12 combinations. The expected
   number of collisions is about 0.14 per day; a unique constraint and five
   attempts are enough.
4. **API**: `POST /v1/urls`, `GET /{code}`, `DELETE /v1/urls/{code}`. RFC 9457
   errors. `302` to keep control.
5. **Data**: a `urls` table with `code UNIQUE`, an aggregated table
   `url_clicks_daily`. No raw event by default.
6. **Architecture**: API, Redis for reads, PostgreSQL as source of truth, queue
   for statistics. The cache is optional at first, but it becomes necessary if
   measurement shows that PostgreSQL is suffering.
7. **Trade-offs**: `301` is faster but less controllable; a sequential counter is
   simple but reveals the volume; a key-value store is faster but adds a database
   to operate.
8. **Security**: refuse dangerous schemes, owner check, quota, blocklist,
   minimization of personal data.
9. **Operations**: measure p95 and p99, cache hit rate, queries per second, and
   collisions. Purge expired links.
10. **What would change the design**: a latency measurement, a rise in abuse, or
    a click volume that makes aggregation insufficient.

### 10.2 What sets a good answer apart

- It writes its assumptions before its calculations.
- It does not put Redis everywhere: it explains when it becomes useful.
- It addresses open redirect and SSRF, not only the password.
- It chooses `302` and justifies it, instead of copying a choice.
- It says what it does not do: multi-region, real-time statistics, QR codes.

### 10.3 Common mistakes

| Mistake | Correction |
|---|---|
| Using a sequential counter without thinking | it reveals the volume and allows enumeration |
| Choosing `301` to "go fast" | we lose control over expiration |
| Writing one event per click | storage explodes; aggregate |
| Adding a cache without an invalidation policy | deleted links stay active |
| Forgetting the uniqueness constraint | collisions become bugs |
| Accepting any URL | open redirect and phishing |

---

## 11. Three interview questions with answers

### Question 1 — How do you generate a unique code without collisions?

**Answer.** I generate a random 7-character code in base 62. The database has a
`UNIQUE` constraint on `code`. I attempt the insert; if it fails because of a
duplicate, I generate a new code, with a maximum of five attempts. With
3.5 × 10^12 combinations and 10^6 creations per day, the expected number of
collisions is about 0.14 per day: the attempts are enough. I avoid a sequential
counter because it reveals the volume and allows links to be enumerated. I can
also use a distributed identifier encoded in base 62, but that adds a dependency
and a visible time prefix.

### Question 2 — Why 302 rather than 301?

**Answer.** A `301` is a permanent redirect: the browser and caches can keep it
for a long time. A `302` is temporary: the client comes back to the service
every time. Since I want to be able to expire, modify, or delete a link, and
count clicks, I choose `302`. The cost is a little more traffic. If a link is
truly immutable and public, I can allow a short cache with `Cache-Control`, but
that is an explicit decision.

### Question 3 — How do you sustain 3,500 redirects per second at peak?

**Answer.** First with a unique index on `code` and a simple query. Then with
Redis as cache-aside: most redirects do not touch PostgreSQL. If the load
increases further, I add an edge cache for public links, then I can move the
code catalog to a key-value store. I measure p95 latency, the cache hit rate,
and queries per second before each addition. I do not go multi-region without
measurement: it adds consistency to manage and costs.

---

## 12. Readings (links checked on December 5, 2026)

| Source | Link | Why read it |
|---|---|---|
| RFC 9110 — HTTP Semantics | <https://www.rfc-editor.org/rfc/rfc9110.html> | methods, codes, redirects |
| RFC 3986 — URI | <https://www.rfc-editor.org/rfc/rfc3986.html> | structure of an address |
| MDN — HTTP redirects | <https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Redirections> | difference between 3xx codes |
| OWASP — Unvalidated Redirects and Forwards | <https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html> | open redirect |
| OWASP — SSRF Prevention | <https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html> | dangerous address analysis |
| PostgreSQL — Constraints | <https://www.postgresql.org/docs/current/ddl-constraints.html> | uniqueness, foreign keys, `CHECK` |
| PostgreSQL — CREATE INDEX | <https://www.postgresql.org/docs/current/sql-createindex.html> | partial index and cost |
| Redis — Strings | <https://redis.io/docs/latest/develop/data-types/strings/> | caching simple values |
| RFC 9457 — Problem Details | <https://www.rfc-editor.org/rfc/rfc9457.html> | error format |
| Awesome System Design Resources | <https://github.com/ashishps1/awesome-system-design-resources> | index of ideas, no copying |

<!-- parcours-nav-footer:start -->
---

**Previous step:** [Exercises block guide](GUIDE.md) · **Next step:** [02 — Rate limiter](02-rate-limiter.md)
<!-- parcours-nav-footer:end -->
