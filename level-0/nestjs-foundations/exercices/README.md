# Design exercises — backend

> **Status**: proposed track, to be reviewed by you.
> **Audience**: a beginner who has finished project A "Notebook" and modules C-1 to C-10.
> **Goal**: practice designing a complete backend in 45 minutes, then compare
> your answer with a solution.
> **Folder**: `exercices/`, one file per exercise.

---

## 1. What you will learn

Each exercise follows the method of the [`../../design/`](../../design/) folder:

1. understand the need (C-1);
2. write a small set of specifications (C-2);
3. estimate the scale with explicit assumptions;
4. draw the API and the data model (C-3, C-6);
5. propose an architecture (C-4, C-8);
6. justify the choices and the trade-offs;
7. address security from the design stage (C-7);
8. link the exercise to our code when it exists.

The goal is not to find "the" right answer. The goal is to produce a
**coherent** answer, with visible assumptions and justified decisions.

---

## 2. The track

The ten exercises are written. We do them in order, one per week, alongside
project B.

| No. | Exercise | Level | Main theme | State |
|---|---|---|---|---|
| 01 | [URL shortener](01-url-shortener.md) | easy | massive reads, cache, redirection | written |
| 02 | [Rate limiter](02-rate-limiter.md) | easy | distributed counter, atomicity | written |
| 03 | [Distributed cache](03-distributed-cache.md) | medium | consistency, invalidation, scaling | written |
| 04 | [Login system](04-login-system.md) | medium | sessions, passwords, abuse | written |
| 05 | [Notification service](05-notification-service.md) | medium | durable queue, recovery, idempotency | written |
| 06 | [Scheduled job queue](06-scheduled-job-queue.md) | medium | scheduling, lease, recovery | written |
| 07 | [Payment](07-payment.md) | medium | transactions, idempotency, webhooks | written |
| 08 | [Search and autocomplete](08-search-autocomplete.md) | difficult | inverted index, ranking, freshness | written |
| 09 | [Activity feed](09-activity-feed.md) | difficult | fan-out, cache, deletion | written |
| 10 | [Reservation and ticketing](10-ticketing-reservation.md) | difficult | high concurrency, inventory, payment | written |

The order is progressive. Exercises 01 to 03 are done without a mandatory
distributed database: PostgreSQL and Redis are enough to think. Exercises 04 to
07 add accounts, durable queues, scheduling, and money. The difficult exercises
add three distinct problems: indexing and ranking (08), fan-out and feed caching
(09), and very high concurrency on the inventory (10).

### Why these three difficult exercises

The source list contains more than three difficult cases. We kept the three most
useful for you, covering **three different problems** rather than three variants
of the same one:

- **08, search and autocomplete**: it is the most reused topic from one product to
  another, it links the "search" capstone and the atlas e-commerce, and it shows
  the move from PostgreSQL to a dedicated engine. It is also the exercise where a
  false link in the source list ("Autocomplete" pointing to another topic) would
  have trapped a naive reuse: we therefore verify the sources.
- **09, activity feed**: it links the "feed" capstone, it teaches fan-out, the
  write/read trade-off, and bounded caching, and it makes you think about highly
  followed accounts.
- **10, reservation and ticketing**: it links the "ticketing" capstone, it pushes
  concurrency and transactions to their maximum, and it directly reuses the
  non-overlap rule already written in B2.

Real-time chat was not kept as a separate exercise: delivery and recovery are
already covered in exercise 05, and real-time transport (WebSocket, WebRTC) is
covered by the "chat" and "video" chapters of the atlas. The three retained cases
better cover your product needs.

Reservation and ticketing remain a difficult exercise, not a capstone: the atlas
keeps the complete capstones, with their real measurements.

---

## 3. How to practice: 45 minutes alone, then the solution

The protocol is always the same. Stopwatch in hand.

### Before starting

- Open only the exercise file. Do not read the solution.
- Take a sheet of paper or an empty file.
- Write the date and the exercise number.

### The 45 minutes

| Time | Step | What you write |
|---:|---|---|
| 3 min | Read the statement | Actors, need, what is out of scope |
| 7 min | C-1 and C-2 | Problem, use cases, rules, constraints, acceptance criteria |
| 10 min | Scale | Numbered assumptions, calculations set out, results |
| 10 min | API and data | Routes, HTTP codes, tables, keys, indexes |
| 10 min | Architecture | One diagram, the flows, the components |
| 5 min | Choices, trade-offs, security | Decisions, rejected alternatives, threats |

If you get stuck, do not stop: write "assumption to verify" and continue. An
explicit assumption is better than an invented figure.

### After the 45 minutes

1. Read the whole solution.
2. Compare it with your answer, point by point, with the grid below.
3. Note three gaps: a forgotten item, a calculation error, an unjustified
   decision.
4. The next day, redo the exercise in 20 minutes, without looking at the
   solution.

### Self-assessment grid

| Point | Question | Yes / No |
|---|---|---|
| Need | The problem is written without naming a technology | |
| Actors | Each actor has permissions and prohibitions | |
| Scope | What is included and excluded is clear | |
| Assumptions | Each figure is marked as an assumption | |
| Calculations | The divisions and multiplications are set out | |
| Peak | The peak factor is written and justified | |
| API | The routes and HTTP codes are coherent | |
| Data | The keys, indexes, and constraints are named | |
| Diagram | The diagram shows the flows and the components | |
| Trade-offs | Each choice has a rejected alternative | |
| Security | At least five threats have a response | |
| Code | The link with our code is exact or absent | |
| Interview | I can answer the three questions without reading | |

---

## 4. The rules of the folder

- **Plain English.** One idea per sentence. We define a word before using it.
- **No invented figure presented as real.** Every number is a working
  assumption, or the result of a calculation from an assumption.
- **Verified sources.** Each cited link was opened, its HTTP status and its topic
  were checked. See section 6.
- **No copied text.** The
  [ashishps1/awesome-system-design-resources](https://github.com/ashishps1/awesome-system-design-resources)
  list is under GPL-3.0. We may cite its links, never copy its text. A link is
  reused only if its topic really matches.
- **No city or country names** in the examples.
- **No secret** in a document.
- **Decisions are proposed**, not presented as taken by you.

---

## 5. What a good answer looks like

A good answer is not the longest. It:

- clearly says what it does **not** do;
- writes its **assumptions** before its calculations;
- proposes a **small** architecture, then explains when to add a building block;
- names the **bottleneck** and the **measurement** that will confirm it;
- addresses **security** in the negative: who must not be able to do what;
- stays **stable**: if an assumption changes, we know which decision changes too.

---

## 6. Source verification

The links in this folder were opened on **December 5, 2026**. For each one, the
final HTTP status was read and the page title was checked. A link that redirects
to a page unrelated to the topic is not kept.

This verification matters: a list of links can contain errors. For example, a
link announced as "autocomplete" may point to a page that has nothing to do with
it. We therefore never reuse a link on trust: we open it.

The sources common to the exercises:

| Source | Link | Used for |
|---|---|---|
| Awesome System Design Resources | <https://github.com/ashishps1/awesome-system-design-resources> | index of ideas, no copying |
| System Design Primer | <https://github.com/donnemartin/system-design-primer> | vocabulary, estimates |
| System Design 101 | <https://github.com/ByteByteGoHq/system-design-101> | mental models |
| System Design (course) | <https://github.com/karanpratapsingh/system-design> | ordered track |
| InterviewReady Resources | <https://github.com/InterviewReady/system-design-resources> | advanced topics |
| RFC 9110 — HTTP Semantics | <https://www.rfc-editor.org/rfc/rfc9110.html> | methods, codes, redirects |
| RFC 9111 — HTTP Caching | <https://www.rfc-editor.org/rfc/rfc9111.html> | HTTP cache |
| RFC 6585 — Additional HTTP Status Codes | <https://www.rfc-editor.org/rfc/rfc6585.html> | 429 code |
| RFC 9457 — Problem Details | <https://www.rfc-editor.org/rfc/rfc9457.html> | error format |
| OWASP Top 10 API Security 2023 | <https://api-security.owasp.org/editions/2023/en/0x11-t10/> | API risks |
| OWASP ASVS | <https://asvs.owasp.org/> | security verification |
| OpenAPI 3.1.0 | <https://spec.openapis.org/oas/v3.1.0.html> | API contract |

Each exercise adds its own readings, also verified.

---

## 7. Link with our code

The folder links the exercises to the existing code when it is honest. It does
not claim that a component exists if it does not.

| Exercise | Existing code | What we reuse | What is missing |
|---|---|---|---|
| 01 | `nestjs-de-zero` B4 and B5 | RFC 9457 errors, authentication, rate limiter | no URL shortener |
| 02 | `nestjs-de-zero` B5 | login attempt rate limiter | distributed atomic counter |
| 03 | `nestjs-de-zero` B5 | session read on each request | no distributed cache |
| 04 | `nestjs-de-zero` B5 | server sessions, cookie, Argon2id, rate limiter | reset, MFA, session cache |
| 05 | `certifstudio` | batch email send with status | durable queue and automatic recovery |
| 06 | `certifstudio` | cron protected by a secret, bounded batches | durable queue, lease, dead-letter queue |
| 07 | no payment code | — | the whole payment system |
| 08 | `certifstudio` + `nestjs-de-zero` B4 | `%word%` search, `skip`/`take` pagination | search index, outbox, suggestion cache |
| 09 | `nestjs-de-zero` B2, B4, B5 | chronological index, pagination, identity | follows, fan-out outbox, Redis feed |
| 10 | `nestjs-de-zero` B2, B4, B5 | `EXCLUDE` constraint, pagination, identity | atomic inventory, waiting room, orders |

Useful paths for exercise 02:

- `../nestjs-de-zero/B5-authentification/src/auth/auth.service.ts:36` — 15-minute
  window and threshold of 5 attempts;
- `../nestjs-de-zero/B5-authentification/src/auth/auth.service.ts:67` — counting
  before verifying the password;
- `../nestjs-de-zero/B5-authentification/src/auth/auth.service.ts:180` —
  `Retry-After` computation;
- `../nestjs-de-zero/B5-authentification/src/base-de-donnees/entites/tentative-connexion.entity.ts:8`
  — one row per failure, with an email fingerprint;
- `../nestjs-de-zero/B5-authentification/docs/06-authentication.md:218` —
  explanation of the limit and its gaps.

Useful paths for exercise 03:

- `../nestjs-de-zero/B5-authentification/src/auth/auth.service.ts:117` —
  `validerSession` reads the database on each request;
- `../nestjs-de-zero/B5-authentification/src/auth/infrastructure/depot-session.typeorm.ts:30`
  — session read.

Useful paths for exercise 04:

- `../nestjs-de-zero/B5-authentification/src/utilisateurs/infrastructure/hacheur-argon2.ts:15`
  — Argon2id and its parameters;
- `../nestjs-de-zero/B5-authentification/src/auth/auth.service.ts:33` — 8-hour
  session duration;
- `../nestjs-de-zero/B5-authentification/src/auth/auth.service.ts:117` — session
  validation;
- `../nestjs-de-zero/B5-authentification/src/auth/infrastructure/cookies.ts:54`
  — cookie attributes;
- `../nestjs-de-zero/B5-authentification/src/auth/infrastructure/generateur-jeton.ts:6`
  — 32-byte token.

For exercise 05, the code exists in another repository (`certifstudio`):
`lib/certs/send.ts:28` sends the certificates in small batches and records
`emailedAt` (`:73`) or `emailError` (`:40`); `lib/certs/send-limits.ts:2` sets
the batch size to 5. It is a beginning of a queue, not yet a durable queue.

For exercise 06, the same repository shows a cron protected by `CRON_SECRET`:
`app/api/cron/rattrapage/route.ts:9` and `vercel.json:3`. There is not yet a
queue of dated jobs.

Exercise 07 has no corresponding code in our repositories. We link only the
authentication of B5 and, for reconciliation, the scheduled job of exercise 06.

Useful paths for exercise 08:

- `certifstudio/lib/certs/registry-export.ts:15` — `PAGE_SIZE = 50`;
- `certifstudio/lib/certs/registry-export.ts:29` — query truncated to 100
  characters;
- `certifstudio/lib/certs/registry-export.ts:48` to `:52` — `ilike '%q%'` search
  on four columns;
- `certifstudio/lib/certs/registry-export.ts:82` to `:84` — sort and pagination
  by `offset`;
- `../nestjs-de-zero/B4-reponses-serialisation/src/catalogue/infrastructure/depot-materiel.typeorm.ts:24`
  to `:28` — `findAndCount` with `skip` and `take`.

The path of `certifstudio` can vary depending on the machine: the repository is
elsewhere than `system-design`. The paths above are therefore relative to the
`certifstudio` repository, not to this folder.

Useful paths for exercise 09:

- `../nestjs-de-zero/B4-reponses-serialisation/src/catalogue/infrastructure/depot-materiel.typeorm.ts:24`
  to `:28` — offset pagination, to be replaced by a cursor;
- `../nestjs-de-zero/B2-base-de-donnees-orm/migrations/1764850100000-AjouterContraintesEtIndex.ts:29`
  — `materiel_cree_le_idx` index, useful for a chronological sort;
- `certifstudio/lib/certs/registry-export.ts:82` to `:84` — `orderBy` and
  `offset` on a stable registry.

Useful paths for exercise 10:

- `../nestjs-de-zero/B2-base-de-donnees-orm/migrations/1764850100000-AjouterContraintesEtIndex.ts:17`
  to `:22` — `pas_de_chevauchement` constraint (`EXCLUDE USING gist`);
- `../nestjs-de-zero/B2-base-de-donnees-orm/docs/00-data-model.md:109`
  to `:114` — the same rule explained;
- the expiration of reservations reuses [exercise 06](06-scheduled-job-queue.md) ;
- payment idempotency reuses [exercise 07](07-payment.md).

---

## 8. Next step

Open [`01-url-shortener.md`](01-url-shortener.md). Start a 45-minute
stopwatch. Write your answer. Only then read the solution.
