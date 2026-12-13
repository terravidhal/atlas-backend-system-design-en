# Estimates — URL shortener

## 1. Assumptions

| Item | Value | Source / assumption |
|---|---|---|
| Link creations per day | 5,000 | working assumption, order of magnitude of a small service |
| Redirects per day | 100,000 | 20 times more reads than writes |
| Statistics reads per day | 1,000 | 1 per 100 redirects |
| Peak factor | 10 | a traffic peak can multiply the average by 10 |
| Average size of `url_originale` | 200 bytes | assumption; maximum accepted 2,048 bytes |
| Size of a redirect response | 0.5 KB | HTTP headers + `Location`, no body |
| Size of a creation or statistics response | 2 KB | JSON with the link and its counters |
| Size of a `liens` row | 400 bytes | UUID, code, URL, dates, row header and margin |
| Size of a `clics` row | 80 bytes | identifier, foreign key, date, header and margin |
| Index and fill factor | ×2 for `liens`, ×1.5 for `clics` | indexes, bloat and partially filled pages |
| Link retention period | indefinite | logical deletion |
| Click retention period | 24 months | proposal to validate |

## 2. Throughput

Total requests per day: 5,000 + 100,000 + 1,000 = **106,000**.

- **Average**: 106,000 ÷ 86,400 ≈ **1.23 req/s**.
- **Overall peak**: 1.23 × 10 ≈ **12.3 req/s**, rounded to **13 req/s**.
- **Redirect peak**: 100,000 ÷ 86,400 × 10 ≈ **11.6 req/s**.
- **Creation peak**: 5,000 ÷ 86,400 × 10 ≈ **0.58 req/s**.

Bandwidth:

- daily traffic ≈ (100,000 × 0.5 KB) + (5,000 × 2 KB) + (1,000 × 2 KB) ≈ **62 MB per day**;
- average bandwidth ≈ 62 MB ÷ 86,400 ≈ **0.7 KB/s**;
- peak bandwidth ≈ 13 requests/s × 1 KB ≈ **13 KB/s**.

This is very little. The network is not a limiting factor.

## 3. Storage

| Item | Size per row | Rows per year | Total per year (with indexes) |
|---|---|---|---|
| `liens` | 400 bytes | 5,000 × 365 = 1,825,000 | 1.825 M × 400 B × 2 ≈ **1.46 GB** |
| `clics` | 80 bytes | 100,000 × 365 = 36,500,000 | 36.5 M × 80 B × 1.5 ≈ **4.38 GB** |
| **Total** | | | **≈ 5.8 GB per year** |

Over 24 months: about **12 GB**, indexes included. A 20 GB PostgreSQL database leaves a comfortable margin.

The `clics` volume is the main item. That is why the table is append-only, indexed by link and by date, and why purging or aggregating clicks is planned for later.

## 4. Computation

### CPU

- A redirect does one read by unique index (`code`) then one insertion into `clics`.
- A creation does one insertion and, for a custom alias, a uniqueness check.
- At 13 req/s, a single Node.js instance and a single PostgreSQL instance are very far from their limit.
- Estimate: **0.25 useful vCPU** on average, **less than 1 vCPU** at peak.

### Memory

- NestJS API: about 150 to 300 MB with Node.js.
- PostgreSQL: 256 MB of `shared_buffers` is enough for a database of a few gigabytes.
- Recommendation: **1 GB of RAM for the API**, **2 GB for PostgreSQL** if both run on separate machines.

### Database connections

Concurrent connections ≈ throughput × latency:

- redirects: 11.6 × 0.100 s ≈ 1.2 connections;
- creations: 0.58 × 0.200 s ≈ 0.12 connections;
- statistics: 0.01 × 0.150 s ≈ 0.002 connections.

Total: **fewer than 2 concurrent connections**. A pool of 10 connections is more than enough, with margin.

### Hotspot

A viral link can receive a lot of clicks. In v1, each click is an insertion, with no lock on the link row: there is therefore no contention on `liens`. On the other hand, the statistics `COUNT(*)` can become slow for a link with several million rows. The `(lien_id, clique_le)` index allows an index scan, but the response should still be watched. An aggregation or a cache will come in project 7 if the measurement justifies it.

## 5. Conclusion

- The system must hold: **13 req/s at peak**, **about 6 GB per year**, **fewer than 2 concurrent database connections**, **p95 < 100 ms** for the redirect.
- Sufficient architecture: **a stateless NestJS API + a PostgreSQL database**. No cache, no queue, no broker, no microservice.
- Safety margin: the load test will target **20 to 50 req/s**, i.e. 1.5 to 4 times the estimated peak.
- What can wait:
  - a Redis cache for very hot redirects;
  - a queue for asynchronous click counting;
  - a daily aggregation of clicks;
  - read replicas.
- Target cost: **less than 25 USD per month** for a small machine and a managed or local PostgreSQL.
