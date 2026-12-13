# 10 — Reservation and ticketing

<!-- parcours-nav:start -->
> **You are here: step 25 of 47 in the path.** Block: Exercises, exercise 10.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Level**: difficult.
> **Time**: 45 minutes alone, then read the solution.
> **Method**: 01 to 10 from the [`../design/`](../design/) folder.
> **Status**: exercise and worked solution written.

---

## 1. Problem statement

A venue organizes workshops and shows. It wants to sell seats online. The
service must:

- display an event and the number of seats remaining;
- reserve one or more seats for a limited time;
- turn a reservation into a paid order;
- never sell more seats than the capacity;
- release the seats of an abandoned reservation;
- charge a payment without double debit;
- handle a cancellation and a refund;
- absorb the opening of sales, when everyone arrives at the same time;
- stay fair between buyers;
- limit bots and abusive resale.

Two seat models exist: **general admission** (a category with a number of seats)
and **numbered seating** (a specific seat).

**Out of scope**: event recommendation, loyalty program, peer-to-peer resale
marketplace, physical ticket.

---

## 2. Questions to ask yourself (01 and 02)

### 01 — Preliminary study

| Question | Why it matters |
|---|---|
| Who buys, who organizes? | Different permissions and throughput |
| General admission or numbered seats? | The data model changes |
| How long to hold a seat? | Too short: abandonment; too long: blockage |
| What happens if the payment fails? | We must release the seat |
| How do we prove a ticket is valid? | Unique code, check at entry |
| What personal data? | Name, email, payment method |
| What refund obligations? | Delays, fees, evidence |
| What is the resale risk? | Bots, queues, price |
| How do we define fairness? | First come, lottery, queue |

### 02 — Minimal specifications

| Question | Expected answer |
|---|---|
| Mandatory function | reserve, pay, cancel, refund |
| Mandatory function | never exceed the capacity |
| Mandatory function | release seats after expiration |
| Mandatory function | prevent double debit |
| Optional function | fair queue |
| Acceptance criterion | 0 seats sold beyond the capacity |
| Acceptance criterion | an unpaid reserved seat is released after 10 min |
| Acceptance criterion | a payment replay debits only once |
| Constraint | the opening of sales does not bring the service down |
| Refusal | trusting the price sent by the client |

**Rule**: a requirement without an observable criterion is not a requirement.

---

## 3. Scale estimation

The values are **working assumptions**, not a real measurement. The last column
says how to replace them.

### 3.1 Assumptions

| ID | Assumption | Chosen value | How to verify it |
|---|---|---:|---|
| H-01 | Tickets sold per day | 500,000 | count the orders |
| H-02 | Capacity of a popular event | 100,000 | organizer decision |
| H-03 | Buyers at the opening | 1,000,000 | campaign measurement |
| H-04 | Duration of the arrival at the opening | 2 minutes | measurement |
| H-05 | Throughput admitted by the waiting room | 500 purchases/s | measured setting |
| H-06 | Duration of a reservation | 10 minutes | product decision |
| H-07 | Share of reservations that become orders | 20% | measurement |
| H-08 | Availability reads per purchase | 20 | measurement |
| H-09 | Size of a reservation row | 300 bytes | measure the table |
| H-10 | Latency of the payment provider | 400 ms | measurement |
| H-11 | Share of replayed webhooks | 5% | measurement |
| H-12 | Events on sale simultaneously | 100 | measurement |
| H-13 | Size of a seat in the inventory | 100 bytes | measurement |

### 3.2 Average throughput

```text
tickets per day = 500,000
seconds per day = 86,400
tickets/s on average = 500,000 / 86,400
                     ≈ 5.8 tickets/s
```

### 3.3 Opening of sales

```text
buyers at the opening = 1,000,000
duration = 2 minutes = 120 seconds
arrival requests = 1,000,000 / 120
                 ≈ 8,333 requests/s
```

This is not the sales throughput: it is the **connection** throughput. The waiting
room reduces it before it reaches the ticketing system.

### 3.4 Waiting room

With an admitted throughput of 500 purchases/s:

```text
time to admit 1,000,000 people = 1,000,000 / 500
                               = 2,000 s
                               ≈ 33 minutes
```

Not everyone buys: many leave before. But this calculation shows that a queue must
be sized and announced, not hidden.

### 3.5 Active reservations

```text
reservations created/s = 500
lifetime = 10 min = 600 s
active reservations ≈ 500 × 600
                    = 300,000
memory ≈ 300,000 × 300 bytes
       = 90,000,000 bytes
       ≈ 90 MB
```

### 3.6 Orders and expirations

```text
orders/s = 500 × 20%
         = 100 orders/s
abandoned reservations/s = 500 - 100
                         = 400 releases/s
```

These 400 releases per second must be reliable: a forgotten seat is a lost seat.

### 3.7 Payments in progress

```text
simultaneous payments = orders/s × latency
                      = 100 × 0.4 s
                      = 40 payments in progress
```

The number of connections to the provider stays low. The hard point is not the
payment, it is the **inventory update**.

### 3.8 Contention on a category

If each transaction locks the category row for 2 ms:

```text
maximum throughput of one row = 1 / 0.002 s
                              = 500 transactions/s
```

At 500 purchases/s, we are exactly at the limit. This calculation is a **latency
assumption**: it must be measured. If it is correct, we must split the inventory
or go through a queue.

### 3.9 Storage

```text
per day = 500,000 × 300 bytes
        = 150,000,000 bytes
        = 150 MB
365 days = 150 MB × 365
         = 54,750 MB
         ≈ 54.75 GB
with index and margin × 2 ≈ 110 GB per year
```

### 3.10 Inventory of an event

```text
seats = 100,000 × 100 bytes
      = 10,000,000 bytes
      = 10 MB per event
100 events = 1,000 MB = 1 GB
```

### 3.11 Replayed webhooks

```text
webhooks/s = 100
duplicates = 100 × 5%
           = 5/s
```

Five duplicates per second are enough to debit a client twice if the processing is
not idempotent. We do not ignore it.

### 3.12 What to measure next

| Measurement | Why |
|---|---|
| seats sold vs capacity | detect overselling |
| reservation expiration rate | adjust the duration |
| inventory update latency | find the bottleneck |
| queue waiting time | fairness and experience |
| payment failure rate | support and refund |
| webhook duplicates | verify idempotency |
| reconciliation discrepancy | missing or extra money |
| attempts per buyer | detect bots |

---

## 4. API

### 4.1 Routes

| Method | Route | Role | Access |
|---|---|---|---|
| `GET` | `/v1/evenements/{id}` | details | public |
| `GET` | `/v1/evenements/{id}/disponibilite` | remaining seats | public |
| `POST` | `/v1/evenements/{id}/file` | enter the waiting room | public |
| `GET` | `/v1/file/{jeton}` | position and admission | public |
| `POST` | `/v1/reservations` | hold seats | account |
| `DELETE` | `/v1/reservations/{id}` | release | owner |
| `POST` | `/v1/commandes` | pay for a reservation | account |
| `GET` | `/v1/commandes/{id}` | read an order | owner |
| `POST` | `/v1/commandes/{id}/annulation` | cancel | owner |
| `POST` | `/v1/webhooks/paiements/{fournisseur}` | payment feedback | signed |

### 4.2 Reserve

```http
POST /v1/reservations
Authorization: Bearer <token>
Idempotency-Key: res-u123-ev456-2026-12-05-01
Content-Type: application/json

{
  "billet_id": "b_789",
  "quantite": 2
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": "r_01J...",
  "billet_id": "b_789",
  "quantite": 2,
  "statut": "en_attente",
  "expire_le": "2026-12-05T10:10:00Z",
  "prix_unitaire_cents": 2500,
  "total_cents": 5000
}
```

The price comes from the server, never from the client. The idempotency key
returns the same reservation if the request is replayed.

### 4.3 Pay

```http
POST /v1/commandes
Authorization: Bearer <token>
Idempotency-Key: cmd-r_01J-2026-12-05-01
Content-Type: application/json

{
  "reservation_id": "r_01J...",
  "moyen_paiement": "provider_token"
}
```

```http
HTTP/1.1 202 Accepted
Content-Type: application/json

{
  "id": "c_01J...",
  "statut": "en_attente_paiement",
  "montant_cents": 5000
}
```

The payment can be asynchronous. The order is confirmed only after the provider's
signed webhook.

### 4.4 Availability

```http
GET /v1/evenements/ev456/disponibilite
```

```json
{
  "billets": [
    { "id": "b_789", "nom": "Full price", "restantes": 42 },
    { "id": "b_790", "nom": "Reduced price", "restantes": 7 }
  ],
  "mis_a_jour_a": "2026-12-05T10:00:00Z",
  "conseil": "indicative value, confirmed at reservation"
}
```

The displayed availability is **indicative**. It may be slightly wrong because of
the cache. Only the reservation confirms a seat.

### 4.5 Payment webhook

```http
POST /v1/webhooks/paiements/provider-a
Content-Type: application/json
X-Signature: t=1764931200,v1=...

{
  "event_id": "evt_123",
  "type": "payment.succeeded",
  "commande_id": "c_01J...",
  "montant_cents": 5000,
  "occurred_at": "2026-12-05T10:00:05Z"
}
```

We verify the signature, ignore an `event_id` already seen, then confirm the
order. A webhook can arrive twice or out of order.

### 4.6 Errors

| Case | Code | `type` |
|---|---:|---|
| Insufficient seats | 409 | `.../insufficient-seats` |
| Expired reservation | 409 | `.../reservation-expired` |
| Reservation from another account | 404 | `.../reservation-not-found` |
| Invalid price or quantity | 422 | `.../invalid-request` |
| Too many attempts | 429 | `.../too-many-attempts` |
| Payment refused | 402 | `.../payment-refused` |
| Unsigned webhook | 401 | `.../invalid-signature` |

---

## 5. Data model

### 5.1 Events and categories

```sql
CREATE TABLE evenements (
  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nom       text NOT NULL,
  debut_le  timestamptz NOT NULL,
  statut    text NOT NULL DEFAULT 'brouillon'
            CHECK (statut IN ('brouillon', 'en_vente', 'termine', 'annule'))
);

CREATE TABLE categories_billet (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  evenement_id bigint NOT NULL REFERENCES evenements(id) ON DELETE CASCADE,
  nom          text NOT NULL,
  capacite     integer NOT NULL CHECK (capacite >= 0),
  vendus       integer NOT NULL DEFAULT 0 CHECK (vendus >= 0),
  reserves     integer NOT NULL DEFAULT 0 CHECK (reserves >= 0),
  prix_cents   integer NOT NULL CHECK (prix_cents >= 0),
  CHECK (vendus + reserves <= capacite)
);
```

The last constraint is the ultimate guarantee: even if the code makes a mistake,
the database refuses to exceed the capacity.

### 5.2 Reservations

```sql
CREATE TABLE reservations (
  id              uuid PRIMARY KEY,
  billet_id       bigint NOT NULL REFERENCES categories_billet(id),
  utilisateur_id  bigint NOT NULL REFERENCES utilisateurs(id),
  quantite        integer NOT NULL CHECK (quantite BETWEEN 1 AND 10),
  statut          text NOT NULL DEFAULT 'en_attente'
                  CHECK (statut IN ('en_attente', 'confirmee', 'expiree',
                                    'annulee', 'remboursee')),
  cle_idempotence text NOT NULL,
  expire_le       timestamptz NOT NULL,
  cree_le         timestamptz NOT NULL DEFAULT now(),
  UNIQUE (utilisateur_id, cle_idempotence)
);

CREATE INDEX reservations_a_expirer_idx
  ON reservations (expire_le)
  WHERE statut = 'en_attente';
```

### 5.3 Orders and payments

```sql
CREATE TABLE commandes (
  id              uuid PRIMARY KEY,
  reservation_id  uuid NOT NULL REFERENCES reservations(id),
  utilisateur_id  bigint NOT NULL REFERENCES utilisateurs(id),
  montant_cents   integer NOT NULL CHECK (montant_cents >= 0),
  statut          text NOT NULL DEFAULT 'en_attente_paiement'
                  CHECK (statut IN ('en_attente_paiement', 'payee', 'annulee',
                                    'remboursee', 'echouee')),
  cle_idempotence text NOT NULL,
  cree_le         timestamptz NOT NULL DEFAULT now(),
  UNIQUE (utilisateur_id, cle_idempotence)
);

CREATE TABLE paiements (
  id               uuid PRIMARY KEY,
  commande_id      uuid NOT NULL REFERENCES commandes(id),
  fournisseur      text NOT NULL,
  reference_externe text NOT NULL,
  montant_cents    integer NOT NULL,
  statut           text NOT NULL,
  cree_le          timestamptz NOT NULL DEFAULT now(),
  UNIQUE (fournisseur, reference_externe)
);

CREATE TABLE webhooks_paiement (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  fournisseur text NOT NULL,
  event_id    text NOT NULL,
  type        text NOT NULL,
  charge      jsonb NOT NULL,
  recu_le     timestamptz NOT NULL DEFAULT now(),
  traite_le   timestamptz NULL,
  UNIQUE (fournisseur, event_id)
);
```

The `UNIQUE (fournisseur, event_id)` constraint makes the webhook idempotent: the
same event received twice is processed only once.

### 5.4 Atomic reservation

For a general-admission category, we do not read then write in two steps. We do a
single conditional update:

```sql
UPDATE categories_billet
SET reserves = reserves + $1
WHERE id = $2
  AND capacite - vendus - reserves >= $1
RETURNING id;
```

If the query returns no row, there are not enough seats. Two buyers cannot reserve
the same last seat, because the database serializes the row update.

When the order is paid:

```sql
UPDATE categories_billet
SET reserves = reserves - $1,
    vendus = vendus + $1
WHERE id = $2;
```

When the reservation expires or is cancelled:

```sql
UPDATE categories_billet
SET reserves = reserves - $1
WHERE id = $2;
```

Both updates must be in the same transaction as the reservation status change.

### 5.5 Numbered seats

For a specific seat, a seat cannot be reserved twice.

```sql
CREATE TABLE sieges (
  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  salle_id  bigint NOT NULL,
  rangee    text NOT NULL,
  numero    integer NOT NULL,
  UNIQUE (salle_id, rangee, numero)
);

CREATE TABLE places_reservees (
  siege_id        bigint NOT NULL REFERENCES sieges(id),
  reservation_id  uuid NOT NULL REFERENCES reservations(id),
  statut          text NOT NULL
                  CHECK (statut IN ('reserve', 'vendu', 'libere')),
  PRIMARY KEY (siege_id, reservation_id)
);

CREATE UNIQUE INDEX un_siege_une_place_active
  ON places_reservees (siege_id)
  WHERE statut IN ('reserve', 'vendu');
```

This partial index is the "ticketing" version of the non-overlap rule of project
B, but on a seat and not on a period.

### 5.6 Reliable expiration

A job reads a small batch of expired reservations and processes them in a
transaction:

```sql
SELECT id
FROM reservations
WHERE statut = 'en_attente' AND expire_le < now()
ORDER BY expire_le
LIMIT 100
FOR UPDATE SKIP LOCKED;
```

`FOR UPDATE SKIP LOCKED` lets several workers process different batches without
blocking each other. Each processed row releases its seats and changes status in
the same transaction.

### 5.7 Outbox

```sql
CREATE TABLE outbox_billetterie (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  type       text NOT NULL,
  charge     jsonb NOT NULL,
  cree_le    timestamptz NOT NULL DEFAULT now(),
  traite_le  timestamptz NULL
);
```

We write the business events there: reservation created, order paid, ticket
issued, refund. A relay sends them to notifications and to audit.

---

## 6. Architecture diagram

```mermaid
flowchart LR
    C["Buyer"] -->|"1. enter"| WR["Waiting room"]
    WR -->|"admitted token"| API["Ticketing API"]
    C -->|"2. reserve"| API
    API -->|"conditional UPDATE"| PG[("PostgreSQL<br/>inventory<br/>reservations<br/>orders")]
    C -->|"3. pay"| API
    API -->|"create payment"| PAY["Payment provider"]
    PAY -->|"signed webhook"| WH["Webhook API"]
    WH -->|"idempotent"| PG
    EXP["Expiration workers"] -->|"SKIP LOCKED"| PG
    PG -->|"outbox relay"| Q["Event queue"]
    Q --> NOTIF["Notifications"]
    Q --> AUDIT["Audit"]
    API -->|"indicative availability"| CACHE[("Short cache")]
    CACHE -.->|"read"| PG
```

### 6.1 Purchase path

1. The buyer enters the waiting room and receives a token.
2. When admitted, they can reserve.
3. The reservation performs a conditional update of the inventory.
4. The reservation has an expiration date, for example 10 minutes.
5. The buyer pays. The order becomes pending payment.
6. The provider sends a signed webhook.
7. The webhook, processed once, confirms the order and turns the reserved seats
   into sold seats.
8. An event goes out through the outbox to send the ticket.

### 6.2 Abandonment path

1. The reservation is not paid before `expire_le`.
2. A worker selects it with `FOR UPDATE SKIP LOCKED`.
3. It releases the seats and moves the reservation to `expiree`.
4. An alert monitors the number of unprocessed expired reservations.

### 6.3 Opening of sales

1. Everyone arrives at the same time.
2. The waiting room limits the admitted throughput.
3. Admitted buyers receive a signed token, valid for a short time.
4. The ticketing system sees only a throughput it can sustain.
5. Without a queue, the database and the payment provider would be overwhelmed.

---

## 7. Choices and trade-offs

### 7.1 Preventing overselling

| Method | Advantage | Drawback |
|---|---|---|
| Read then write | simple | race between two buyers |
| Conditional update | atomic, exact | contention on a hot row |
| Explicit lock | fine control | waits and risk of deadlock |
| Decrement in Redis | very fast | to reconcile with the database |
| Purchase queue | smooths the throughput | waiting and complexity |

Proposed choice: **PostgreSQL conditional update** at first, because it is exact
and simple. We add a queue or split the inventory when measurement shows that the
hot row saturates.

### 7.2 Reservation or direct purchase

| Topic | Temporary reservation | Direct purchase |
|---|---|---|
| Experience | reassuring | stressful |
| Held seats | yes, if abandoned | no |
| Complexity | expiration to handle | simpler |
| Overselling | avoided | to avoid otherwise |

Proposed choice: **temporary reservation**, because the payment takes time and the
buyer must be reassured. The duration must be short and monitored.

### 7.3 General admission or numbered

General admission is simpler: one inventory row per category. Numbered seating
requires one row per seat and a partial unique index. We start with general
admission, and add numbered seating when the need is real.

### 7.4 Waiting room

| Topic | Without a queue | With a queue |
|---|---|---|
| Simplicity | high | medium |
| Fairness | depends on network chance | tunable |
| Protection | weak | strong |
| Waiting | brutal | announced |

Proposed choice: **waiting room** for popular events, not for all. We enable it
when measurement shows that the opening exceeds the capacity.

### 7.5 Payment

| Topic | Synchronous | Asynchronous with webhook |
|---|---|---|
| Simplicity | high | medium |
| Resilience | depends on the request | recovery possible |
| Confirmation | immediate | after webhook |
| Idempotency | to handle | to handle too |

Proposed choice: **asynchronous with a signed webhook**, because a payment can
take time and a webhook can be replayed. We never confirm on the browser response
alone.

### 7.6 Comparison of decisions

| Topic | Proposed choice | Rejected alternative | Reason |
|---|---|---|---|
| Inventory | conditional `UPDATE` | read then write | avoid the race |
| Price | computed server-side | client price | fraud |
| Reservation | 10 minutes | 30 minutes | release the seats |
| Expiration | workers + `SKIP LOCKED` | a single sweep | scaling |
| Payment | idempotent webhook | trust the browser response | reliability |
| Queue | conditional waiting room | queue for everyone | cost and complexity |
| Availability cache | indicative, short | source of truth | avoid overselling |
| Seats | partial unique index | application check | database guarantee |

### 7.7 When to change your mind

- If the inventory row saturates, we split by category or add a queue.
- If reservations expire too often, we lengthen the duration a little or improve
  the payment.
- If bots dominate, we strengthen the queue, the verification, and the quotas.
- If refunds are too slow, we automate the reconciliation.

---

## 8. Security (07)

### 8.1 STRIDE threats

| Element | Threat | Response |
|---|---|---|
| Queue | Forged admission token | signed token, short duration |
| Purchase | Bot that empties the inventory | quotas, verification, queue |
| Price | Price modified by the client | price recomputed server-side |
| Order | Access to another's order | owner check |
| Payment | Double debit | idempotency key, unique webhook |
| Webhook | Fake successful payment | signature, timestamp, bounded replay |
| Inventory | Overselling through a race | conditional update |
| Refund | Repeated request | idempotency, checked status |
| Reservation | Abusive holding of seats | quota per account, short expiration |
| Service | Denial of service at the opening | waiting room, rate limit |
| Data | Personal data leak | minimization, restricted access |
| Payment | Forbidden card storage | never a card number at our site |

### 8.2 Sensitive points

- **Price**: the client sends a ticket identifier, not a price. The server reads
  the price from the database. Otherwise, a client pays one cent.
- **Overselling**: the guarantee is in the database, not in the interface. The
  `vendus + reserves <= capacite` constraint and the conditional update protect
  even in case of an application bug.
- **Double debit**: the idempotency key is unique per user and per intent. The
  webhook has a unique `event_id`. We check the state before changing it.
- **Webhook**: we verify the signature with the provider's secret, bound the age
  of the timestamp, and ignore an event already processed.
- **Bots**: a waiting room, a limit per account and per address, account
  verification, and detection of mass purchases. We do not block a family that
  buys four seats.
- **Cards**: we never store the card number. We use the provider's tokenization
  and respect its compliance scope.
- **Refund**: a refund request is idempotent. We check the order status before
  calling the provider.
- **Personal data**: name, email, and purchase history are sensitive. We limit
  retention and access. We do not put this data in the logs.
- **CSRF**: actions that modify an order are authenticated and protected by a
  token or a `SameSite` cookie.
- **Audit**: each order status change leaves a trace, without sensitive payment
  data.

### 8.3 Negative tests

| Test | Expected result |
|---|---|
| 101 reservations for 100 seats | the 101st receives `409` |
| Two simultaneous purchases on the last seat | only one succeeds |
| Price modified on the client side | ignored, server price |
| Order from another account | `404` |
| Replayed webhook | no double debit |
| Webhook without signature | `401` |
| Webhook with a different amount | refused and alerted |
| Reservation unpaid after 10 min | seats released |
| Two expiration workers | no double processing |
| 1,000 reservations per minute | `429` |
| Forged queue token | refused |
| Refund requested twice | a single refund |

---

## 9. Link with our code

The closest rule already exists in project B "Equipment lending". It prevents two
active loans from overlapping on the same equipment.

- `../nestjs/B02-base-de-donnees-orm/migrations/1764850100000-AjouterContraintesEtIndex.ts:17`
  to `:22`: constraint `pas_de_chevauchement`, `EXCLUDE USING gist` on
  `daterange(debut_le, retour_prevu_le, '[]') WITH &&`, limited to active
  statuses.
- `../nestjs/B02-base-de-donnees-orm/docs/00-data-model.md:109`
  to `:114`: the same rule explained.

This constraint answers the same question as ticketing: **two active reservations
cannot occupy the same resource**. Here, the resource is an equipment item over a
period. In ticketing, the resource is a seat, without a period, or a specific
seat.

| Topic | Project B (loan) | Exercise 10 (ticketing) |
|---|---|---|
| Resource | an equipment item | a seat category or a seat |
| Conflict | two overlapping periods | two active reservations |
| Guarantee | `EXCLUDE USING gist` | `CHECK` + conditional `UPDATE`, partial unique index |
| Expiration | expected return date | `expire_le` + workers |
| Payment | none | order, webhook, refund |

Other reusable building blocks:

- the expiration of reservations reuses the idea of the dated job queue of
  [exercise 06](06-scheduled-job-queue.md) ;
- payment and webhook idempotency reuses [exercise 07](07-payment.md) ;
- pagination and RFC 9457 errors come from
  [`../nestjs/B04-reponses-serialisation/`](../nestjs/B04-reponses-serialisation/) ;
- identity and ownership control come from
  [`../nestjs/B05-authentification/`](../nestjs/B05-authentification/).

What is missing and should be written: the atomic inventory, the waiting room,
the expiring reservations, the orders, the payment webhooks, the reconciliation,
and the refunds.

---

## 10. Solution

### 10.1 Answer in ten points

1. **Need**: reserve, pay, cancel, refund, without ever exceeding the capacity and
   without double debit.
2. **Scale**: 500,000 tickets per day on average, 1,000,000 buyers at the opening
   in 2 minutes, or 8,333 arrival requests/s, reduced by a queue to 500
   purchases/s.
3. **Reservations**: 500 per second for 10 minutes give about 300,000 active
   reservations, or 90 MB.
4. **Conversion**: 20% give 100 orders/s and 400 releases/s. The releases must be
   reliable.
5. **Inventory**: atomic conditional update, `vendus + reserves <= capacite`
   constraint, partial unique index for the seats.
6. **Expiration**: workers with `FOR UPDATE SKIP LOCKED`, bounded batches, a single
   transaction per batch.
7. **Payment**: asynchronous, signed webhook, unique `event_id`, idempotency key
   on the order side.
8. **Fairness**: waiting room for popular events, signed token and short duration,
   measured admitted throughput.
9. **Security**: server price, owner check, webhook signatures, anti-bot quotas, no
   stored card, status audit.
10. **Measurement**: overselling, expirations, contention, waiting time, payment
    failures, duplicates, reconciliation.

### 10.2 What sets a good answer apart

- It prevents overselling **in the database**, not only in the code.
- It distinguishes reservation, order, and payment.
- It explains expiration with `SKIP LOCKED`.
- It makes the payment idempotent on both sides: order and webhook.
- It treats the waiting room as a measured protection.
- It never stores a card number.

### 10.3 Common mistakes

| Mistake | Correction |
|---|---|
| Reading the inventory then writing | conditional `UPDATE` |
| Trusting the client's price | server price |
| Confirming on the browser response | signed webhook |
| Forgetting to release expired seats | workers + alert |
| Webhook without a uniqueness constraint | unique `event_id` |
| A single expiration worker | `SKIP LOCKED` and several workers |
| Caching availability as truth | indicative cache, the reservation decides |
| Allowing 50 seats per account | quota and short expiration |
| Storing the card number | provider tokenization |
| Refunding without checking the status | idempotency and state |

---

## 11. Three interview questions with answers

### Question 1 — How do you prevent overselling when 1,000 people target the last seat?

**Answer.** I do not read the inventory then write: two transactions could read
the same value. I do a conditional update in a single statement: I add the
reserved quantity only if the capacity minus the sales and the reservations allows
it. The database serializes the row update, so only one transaction succeeds. I
also add a `vendus + reserves <= capacite` constraint, which protects even in case
of a bug. If the row becomes a bottleneck, I split the inventory by category or
add a queue. The guarantee stays in the database, not in the interface.

### Question 2 — How do you handle abandoned reservations without losing seats?

**Answer.** Each reservation has a short expiration date, for example 10 minutes.
Workers read a small batch of expired reservations with `FOR UPDATE SKIP LOCKED`,
which lets several workers process different batches without blocking each other.
In the same transaction, they return the seats and change the status. I monitor the
number of unprocessed expired reservations and the age of the oldest. I make the
operation idempotent: if a worker dies after releasing the seats but before
committing, the transaction is rolled back, so nothing is lost. If it commits, the
status prevents a second processing.

### Question 3 — How do you make the payment idempotent and how do you reconcile it?

**Answer.** On the client side, the order creation carries a unique idempotency
key: a replay returns the same order. On the provider side, the webhook carries a
unique `event_id`: a replay is ignored. I verify the signature and the age of the
timestamp, then compare the expected amount with the received amount. The order is
confirmed only after this check. For reconciliation, I regularly compare the
payments in our database with the provider statement, and I alert on any
discrepancy. A successful payment without a confirmed order is an incident, not a
detail. I never trust the browser response alone.

---

## 12. Readings (links checked on December 5, 2026)

| Source | Link | Why read it |
|---|---|---|
| PostgreSQL — Transaction Isolation | <https://www.postgresql.org/docs/current/transaction-iso.html> | isolation levels and anomalies |
| PostgreSQL — Explicit Locking | <https://www.postgresql.org/docs/current/explicit-locking.html> | locks, `FOR UPDATE`, `SKIP LOCKED` |
| PostgreSQL — Constraints | <https://www.postgresql.org/docs/current/ddl-constraints.html> | `CHECK`, uniqueness, exclusion |
| Stripe — Idempotent requests | <https://stripe.com/docs/api/idempotent_requests> | idempotency key on the payment side |
| Microservices.io — Transactional outbox | <https://microservices.io/patterns/data/transactional-outbox.html> | write and publish without losing |
| Queue-it — Blog | <https://queue-it.com/blog/> | waiting room and sales peaks |
| OWASP API Security Top 10 2023 | <https://api-security.owasp.org/editions/2023/en/0x11-t10/> | business flows and resources |
| RFC 9110 — HTTP Semantics | <https://www.rfc-editor.org/rfc/rfc9110.html> | methods, codes, idempotency |
| SeatGeek — ChairNerd | <https://chairnerd.seatgeek.com/> | ticketing and inventory |
| Booking.com Tech Blog | <https://blog.booking.com/> | reservation and concurrency |
| Awesome System Design Resources | <https://github.com/ashishps1/awesome-system-design-resources> | index of ideas, no copying |
| System Design Primer | <https://github.com/donnemartin/system-design-primer> | vocabulary and estimates |

<!-- parcours-nav-footer:start -->
---

**Previous step:** [09 — Activity feed](09-activity-feed.md) · **Next step:** [B01 — Designing the « Equipment lending between neighbours » project](../nestjs/B01-conception/GUIDE.md)
<!-- parcours-nav-footer:end -->
