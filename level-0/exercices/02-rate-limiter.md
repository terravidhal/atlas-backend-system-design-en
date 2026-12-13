# 02 — Rate limiter

<!-- parcours-nav:start -->
> **You are here: step 17 of 47 in the path.** Block: Exercises, exercise 02.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Level**: easy.
> **Time**: 45 minutes alone, then read the solution.
> **Method**: 01 to 10 from the [`../design/`](../design/) folder.
> **Status**: exercise and worked solution written.

---

## 1. Problem statement

A public API is starting to receive peaks and abuse. We want a rate limiter
that:

- limits each client according to a policy;
- allows a small legitimate burst;
- responds `429` with a clear wait time when the limit is reached;
- works across several API instances;
- stays available even if the counting component goes down;
- lets an administrator change a policy without redeploying.

The rate limiter is placed in front of the API routes. It does not replace
authentication: it relies on an identity that is already known (account, API
key, IP address).

**Out of scope**: usage-based billing, customer ranking, country blocklist,
network firewall.

---

## 2. Questions to ask yourself (01 and 02)

### 01 — Preliminary study

| Question | Why it matters |
|---|---|
| Who is limited: an account, a key, an IP, a route? | The chosen key changes everything else |
| What abuse do we want to stop? | Burst, brute force, scraping, cost |
| Which legitimate clients make peaks? | We must allow a small burst |
| What happens if the rate limiter goes down? | Availability versus protection |
| What is the useful window? | Second, minute, hour, day |
| How do we warn the client? | Headers, `Retry-After`, documentation |
| Who changes the policies? | Administrator, not developer |
| What personal data is stored? | An API key or an IP are sensitive |

### 02 — Minimal specifications

| Question | Example of expected answer |
|---|---|
| Mandatory function | refuse beyond the quota, with `429` |
| Mandatory function | count atomically across several instances |
| Optional function | different quota per route |
| Acceptance criterion | the 101st request of a 100-request window is refused |
| Acceptance criterion | two instances see the same counter |
| Constraint | added latency below 2 ms (assumption to measure) |
| Constraint | no loss of service if Redis goes down |
| Refusal | no local counter alone, otherwise the limit is wrong |

---

## 3. Scale estimation

The values are **working assumptions**. They are used to size and to set up the
calculations, not to describe a real system.

### 3.1 Assumptions

| ID | Assumption | Chosen value | How to verify it |
|---|---|---:|---|
| H-01 | Peak API throughput | 50,000 requests/s | load test |
| H-02 | Number of instances in front of the API | 4 | inventory |
| H-03 | Default policy | 100 requests/min | product decision |
| H-04 | Allowed small burst | 20 requests | product decision |
| H-05 | Active keys | 2,000,000 | measurement |
| H-06 | Size of a counter state | 100 bytes | Redis measurement |
| H-07 | Replicas per Redis partition | 2 | operations decision |
| H-08 | Share of requests refused at peak | 5% | measurement |

### 3.2 Throughput per instance

```text
requests at peak        = 50,000 /s
instances               = 4
requests per instance   = 50,000 / 4
                        = 12,500 requests/s
```

Each instance must therefore query the shared counter about 12,500 times per
second. That is not free: every network call has a cost.

### 3.3 Token bucket rate

Policy: 100 requests per minute, with a burst of 20.

```text
fill rate            = 100 / 60
                     ≈ 1.67 tokens per second
time for one token   = 1 / 1.67
                     ≈ 0.6 second
```

The bucket can therefore be empty and then refill one token every 0.6 seconds.
When it is empty, `Retry-After` can be rounded to 1 second.

### 3.4 Counter memory

```text
states = 2,000,000
memory = 2,000,000 × 100 bytes
       = 200,000,000 bytes
       ≈ 200 MB
with 2 replicas = 400 MB
```

If the number of keys reaches 10,000,000:

```text
memory = 10,000,000 × 100 bytes = 1,000,000,000 bytes ≈ 1 GB
with 2 replicas ≈ 2 GB
```

### 3.5 Load on Redis

```text
operations at peak   = 50,000 /s
partitions           = 3
operations/partition = 50,000 / 3
                     ≈ 16,700 operations/s
```

Capacity assumption to measure: a well-sized Redis instance can serve about
100,000 simple operations per second. With 16,700 operations/s, we keep margin.
This figure must be confirmed by a benchmark on the real hardware; it cannot be
deduced from an article.

### 3.6 Refusals at peak

```text
requests refused = 50,000 × 5%
                 = 2,500 429 responses/s
```

These responses must be produced quickly and without touching the database.
They must not themselves trigger a storm of new attempts.

### 3.7 What to measure next

| Measurement | Why |
|---|---|
| latency added by the rate limiter (p95, p99) | verify the budget |
| Redis operations per second | size the partitions |
| 429 rate per route | detect an overly strict policy |
| Redis error rate | trigger degraded mode |
| number of active keys | predict memory |
| key distribution | detect a hot key |

---

## 4. API

The rate limiter does not necessarily have a public route. It applies to all
routes. We only add a small administration API.

### 4.1 Response headers

On each response:

```http
RateLimit-Limit: 100
RateLimit-Remaining: 37
RateLimit-Reset: 60
```

These headers are readable by the client, but they are not yet a stable standard
at the date of verification. The `429` code and the `Retry-After` header are,
however, defined by the HTTP RFCs. We therefore document the behavior and do not
claim that it is universal.

### 4.2 Refusal response

```http
HTTP/1.1 429 Too Many Requests
Content-Type: application/problem+json
Retry-After: 1

{
  "type": "https://example.test/problem/too-many-requests",
  "title": "Too many requests",
  "status": 429,
  "detail": "The limit of 100 requests per minute has been reached.",
  "instance": "/v1/articles",
  "retry_after_seconds": 1
}
```

### 4.3 Administration

| Method | Route | Role | Permissions |
|---|---|---|---|
| `GET` | `/v1/limits/{scope}/{subject}` | read a policy | administrator |
| `PUT` | `/v1/limits/{scope}/{subject}` | change a policy | administrator |
| `DELETE` | `/v1/limits/{scope}/{subject}` | return to the default | administrator |

```json
{
  "scope": "api_key",
  "subject": "key_123",
  "limit_count": 100,
  "burst": 20,
  "window_seconds": 60
}
```

Administration must itself be limited and logged: otherwise a compromised
administrator can raise all the quotas.

---

## 5. Data model

### 5.1 Hot state in Redis

One key per subject:

```text
rl:{scope}:{subject}
```

Value: a small hash with the remaining tokens and the timestamp of the last
refill.

```text
tokens      = 7.4
last_refill = 1764931200000
```

The calculation must be atomic. We use a Lua script executed by Redis:
read the Redis time, compute the tokens, write, then respond. A `GET` followed
by a `SET` on the application side creates a race between two instances and lets
too many requests through.

Pseudo-script:

```text
read tokens and last_refill
now = Redis time
elapsed = now - last_refill
tokens = min(burst, tokens + elapsed × rate)
if tokens >= 1 then
  tokens = tokens - 1
  allow
else
  refuse
end
write tokens and now
return tokens and delay
```

### 5.2 Configuration in PostgreSQL

```sql
CREATE TABLE rate_limit_policies (
  id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  scope           text NOT NULL,
  subject         text NOT NULL,
  limit_count     integer NOT NULL CHECK (limit_count > 0),
  burst           integer NOT NULL CHECK (burst > 0),
  window_seconds  integer NOT NULL CHECK (window_seconds > 0),
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (scope, subject)
);
```

The database holds the truth of the policies. The instances keep a local copy
with a short TTL, or Redis keeps a copy, to avoid a PostgreSQL read on every
request.

### 5.3 What we do not store

- No log of each refused request: too expensive and too personal.
- No password, token, or full address in a Redis key.
- No raw IP address if a fingerprint is enough; but an IP fingerprint can make
  it impossible to find the attacker again. The choice must be written down.

---

## 6. Architecture diagram

```mermaid
flowchart LR
    C["Client"] --> LB["Load balancer"]
    LB --> G1["Gateway 1<br/>rate limiter"]
    LB --> G2["Gateway 2<br/>rate limiter"]
    G1 -->|"Lua script"| R[("Redis<br/>3 partitions<br/>2 replicas")]
    G2 -->|"Lua script"| R
    G1 --> API1["API"]
    G2 --> API2["API"]
    G1 -.->|"local policy cache"| P[("PostgreSQL<br/>policies")]
    G2 -.-> P
    ADMIN["Administrator"] -->|"PUT /v1/limits"| API1
    API1 -->|"write the policy"| P
```

### 6.1 Request path

1. The client calls a route.
2. The gateway identifies the subject: account, API key, or IP.
3. It reads the policy from its local cache.
4. It executes the Lua script on the subject's Redis partition.
5. If the request is allowed, it adds the headers and forwards to the API.
6. Otherwise, it responds `429` with `Retry-After`.

### 6.2 Redis failure

Three possible strategies:

| Strategy | Effect | Risk |
|---|---|---|
| Open (fail-open) | we let requests through | abuse passes during the outage |
| Closed (fail-closed) | we refuse everything | an internal outage becomes a client outage |
| Degraded local | each instance limits with its local counter | the global limit becomes approximate |

The choice depends on the service. For a public read API, we can open and alert.
For account creation or a payment, we can close or switch to a very strict mode.
This is not a single technical decision: it is a product and security decision,
to be written down.

---

## 7. Choices and trade-offs

### 7.1 Algorithms

| Algorithm | Advantage | Drawback | Use |
|---|---|---|---|
| Fixed window | simple, low memory | up to twice the limit at the boundary | first draft |
| Sliding log | precise | memory proportional to requests | low and precise quotas |
| Sliding counter | good trade-off | approximation | general API |
| Token bucket | allows a burst, refills smoothly | two parameters to tune | public API |
| Leaky bucket | regular output | may add waiting | protection of a downstream service |

Proposed choice: **token bucket** with `limit_count` and `burst`. It allows the
legitimate burst and keeps a controlled average throughput.

### 7.2 Comparison of decisions

| Topic | Proposed choice | Rejected alternative | Reason |
|---|---|---|---|
| Location of state | shared Redis | local memory only | the limit must be global |
| Atomicity | Lua script | `GET` then `SET` | avoid the race |
| Identity | API key, else account, else IP | IP only | several clients behind one IP |
| Redis failure | local degraded mode + alert | total stop | availability |
| Policies | PostgreSQL + cache | configuration file | change without redeploying |
| Headers | `RateLimit-*` + `Retry-After` | nothing | help the client wait |
| Multi-region | no at first | multi-region global counter | latency and consistency |

### 7.3 Hot key

A single key can receive 50,000 requests/s. A Redis partition may not be enough.
Measures:

- split the key into sub-counters (`rl:key:123:0` to `rl:key:123:9`) and allow
  `limit / 10` per sub-counter;
- allow a small local cache for very hot clients, with a global budget;
- protect the downstream resource first, for example with a bounded queue.

Every solution makes the limit approximate. We must choose between accuracy and
throughput.

---

## 8. Security (07)

### 8.1 STRIDE threats

| Element | Threat | Response |
|---|---|---|
| Identity | Key impersonation | long key, rotation, revocation |
| IP | Fake IP via a header | trust only the known proxy |
| Counter | Bypass through several keys | per-account quota in addition to the key |
| Administration | Abuse of power | separate role, log, MFA |
| Redis | Direct access | private network, password, TLS, ACL |
| Service | Denial of service | global limit, bounded queue, graceful shutdown |
| Log | Data leak | no full key, no plaintext IP |
| Client | Storm of new attempts | `Retry-After`, no immediate retry |

### 8.2 Sensitive points

- **IP behind a proxy**: read `X-Forwarded-For` only if the proxy is known and
  configured to overwrite it. Otherwise a client chooses its own IP.
- **Enumeration**: the `429` response must not reveal whether an account exists.
- **Cost**: refusing a request must cost less than serving it.
- **API key**: never log it in plaintext; store a fingerprint.
- **Redis**: do not expose it on the Internet; disable or rename dangerous
  commands; use ACL and TLS if the network is not trusted.
- **Personal data**: an IP is personal data; limit the retention and the purpose.

### 8.3 Negative tests

| Test | Expected result |
|---|---|
| 101 requests in one minute | the 101st receives `429` |
| Two instances, same key | the total does not exceed the limit |
| Redis stopped | announced degraded mode, no infinite loop |
| Forged `X-Forwarded-For` | ignored if the proxy does not guarantee it |
| Policy modified | taken into account without redeploying |
| Unknown key | IP limit or refusal, never unlimited |
| Administrator request without MFA | refusal |
| Lua script with a very large number | bounded time |

---

## 9. Link with our code

The B05 project already contains a simple rate limiter, in
[`../nestjs/B05-authentification/`](../nestjs/B05-authentification/) :

- `src/auth/auth.service.ts:36` defines a 15-minute window;
- `src/auth/auth.service.ts:37` defines a maximum of 5 attempts;
- `src/auth/auth.service.ts:62` computes the start of the window;
- `src/auth/auth.service.ts:67` counts recent failures;
- `src/auth/auth.service.ts:69` refuses beyond the threshold;
- `src/auth/auth.service.ts:89` records a failure;
- `src/auth/auth.service.ts:93` resets after success;
- `src/auth/auth.service.ts:180` computes the `Retry-After` delay;
- `src/base-de-donnees/entites/tentative-connexion.entity.ts:8` stores one row
  per failure with an email fingerprint;
- `src/auth/infrastructure/depot-tentative-connexion.typeorm.ts:17` contains the
  counting, the recording, and the reset.

This rate limiter is a **fixed window per hashed email, stored in PostgreSQL**.
It is suited to login: the volume is low, accuracy matters, and we do not want to
add Redis for this function. Its limits are written in
`docs/06-authentication.md:218`: no per-IP limit, and storage grows with failures.

The exercise generalizes this rate limiter:

| Point | B05 today | Exercise 02 |
|---|---|---|
| Subject | hashed email | API key, account, or IP |
| Storage | PostgreSQL | Redis + PostgreSQL for policies |
| Algorithm | fixed window | token bucket |
| Atomicity | SQL queries | Lua script |
| Failure | the database is already required | degraded mode to decide |

A batch email send, described as an example, sets a batch size (5) and records
the status of each send. This is not a rate limiter: it is a throughput control
to stay under a function's time limit. We do not confuse the two.

---

## 10. Solution

### 10.1 Answer in ten points

1. **Need**: protect the API from bursts and abuse, with a global limit across
   several instances.
2. **Scale**: 50,000 requests/s at peak, 4 instances, so 12,500/s per instance. A
   bucket of 100 requests per minute and a burst of 20 refills at 1.67 tokens/s.
3. **State**: 2,000,000 keys × 100 bytes = 200 MB, 400 MB with two replicas.
4. **Algorithm**: token bucket, because it allows a legitimate burst and keeps an
   average throughput.
5. **Atomicity**: Lua script in Redis, a single round trip, time read on the Redis
   side to avoid clock drift.
6. **API**: `RateLimit-*` headers, `Retry-After`, RFC 9457 error, protected
   administration API.
7. **Data**: Redis for the hot state, PostgreSQL for policies; no request log.
8. **Failure**: local degraded mode with alert, or fail-closed for sensitive
   routes. The decision is written per route.
9. **Security**: trusted IP, key not logged, isolated Redis, per-account quota in
   addition to the key.
10. **Measurement**: added latency, Redis operations, 429 rate, hot keys.

### 10.2 What sets a good answer apart

- It does not count in each instance's memory without saying so.
- It explains the race between `GET` and `SET`.
- It distinguishes the rate limiter from overload protection: a per-client rate
  limiter does not replace a bounded queue.
- It chooses a failure behavior, instead of leaving "it depends".
- It names the hot key.

### 10.3 Common mistakes

| Mistake | Correction |
|---|---|
| Local counter alone | the global limit becomes wrong |
| `INCR` then `EXPIRE` in two commands | race and key without expiration; Lua script |
| Fixed window without mentioning the double burst | explain the boundary |
| Limiting by IP only | several clients share an IP |
| Responding `429` without `Retry-After` | the client comes back immediately |
| Trusting `X-Forwarded-For` | IP spoofing |
| Forgetting the Redis outage | either total outage or total abuse |

---

## 11. Three interview questions with answers

### Question 1 — Fixed window or token bucket?

**Answer.** The fixed window is simple and cheap, but it allows up to twice the
limit at the boundary between two windows: 100 requests just before the end, then
100 just after. The sliding log is precise but expensive in memory. The sliding
counter is a good compromise. The token bucket allows a bounded burst and refills
smoothly; it requires two parameters, the average limit and the burst. For a
public API, I choose the token bucket. For a login, a simple fixed window like
the one in B05 is enough.

### Question 2 — How do you make the counting atomic across several instances?

**Answer.** I do not do `GET` then `SET` on the application side: two instances
could read the same value and let two requests through. I execute a Lua script
in Redis. The script reads the Redis time, computes the tokens, decides, writes,
and returns the result in a single atomic operation. This also avoids depending
on the machines' clock. I bound the script's time and monitor its cost.

### Question 3 — What do you do if Redis goes down?

**Answer.** I decide per route. For a public read, I can let requests through
and alert, so as not to turn an internal outage into a total outage. For account
creation or a payment, I prefer to refuse or apply a very strict local limit. In
both cases, I avoid the retry loop: the client receives a reasonable
`Retry-After`. I provide a circuit breaker to avoid querying Redis in a loop when
it is already down. I test this degraded mode, otherwise it exists only on paper.

---

## 12. Readings (links checked on December 5, 2026)

| Source | Link | Why read it |
|---|---|---|
| Stripe — Scaling your API with rate limiters | <https://stripe.com/blog/rate-limiters> | real-world case, several algorithms |
| Cloudflare — rate limiting at scale | <https://blog.cloudflare.com/counting-things-a-lot-of-different-things/> | distributed counting |
| Redis — INCR | <https://redis.io/docs/latest/commands/incr/> | simple counter and limits |
| Redis — Scripting with Lua | <https://redis.io/docs/latest/develop/programmability/eval-intro/> | atomicity |
| RFC 6585 — Additional HTTP Status Codes | <https://www.rfc-editor.org/rfc/rfc6585.html> | 429 code |
| MDN — 429 Too Many Requests | <https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429> | practical usage |
| AWS — Timeouts, retries, and backoff with jitter | <https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter> | avoid the retry storm |
| AWS — Using load shedding to avoid overload | <https://builder.aws.com/content/3Eun1EEyX6p2e3VYNyRLSJzLuMV/using-load-shedding-to-avoid-overload> | shedding and overload |
| OWASP — Denial of Service | <https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html> | availability threats |
| OWASP API Security Top 10 2023 | <https://api-security.owasp.org/editions/2023/en/0x11-t10/> | unrestricted consumption |
| Awesome System Design Resources | <https://github.com/ashishps1/awesome-system-design-resources> | index of ideas, no copying |

<!-- parcours-nav-footer:start -->
---

**Previous step:** [01 — URL shortener](01-url-shortener.md) · **Next step:** [03 — Distributed cache](03-distributed-cache.md)
<!-- parcours-nav-footer:end -->
