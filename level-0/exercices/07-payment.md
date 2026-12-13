# 07 — Payment

<!-- parcours-nav:start -->
> **You are here: step 22 of 47 in the path.** Block: Exercises, exercise 07.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Level**: medium.
> **Time**: 45 minutes alone, then read the solution.
> **Method**: 01 to 10 from the [`../design/`](../design/) folder.
> **Status**: exercise and worked solution written.

---

## 1. Problem statement

A marketplace lets sellers receive payments. We want a payment service that:

- creates a payment intent for an order;
- charges a card, a local payment method, or a wallet;
- never debits twice when the client or the network retries;
- handles the strong authentication requested by the customer's bank;
- receives the provider's events and updates the state;
- refunds in full or in part;
- keeps a balanced, auditable ledger, without balances recomputed at random;
- reconciles payments, fees, and refunds every day;
- stays correct even if the provider, the database, or a worker goes down.

**Out of scope**: opening bank accounts, currency conversion, credit, a complex
internal wallet, advanced fraud detection by machine learning.

The service does not store a card number. It delegates the entry to the provider
or to a dedicated component, and keeps only a token and a reference.

---

## 2. Questions to ask yourself (01 and 02)

### 01 — Preliminary study

| Question | Why it matters |
|---|---|
| Who pays whom, and for what? | The money flow and the responsibilities |
| Which payment methods at first? | Each method has its rules and its delays |
| Is the provider unique? | Dependency, failover, contracts |
| Who bears the fraud risk? | The marketplace or the seller |
| When is the money considered received? | Authorization, capture, settlement |
| How long to keep the traces? | Accounting obligations and disputes |
| How do we refund? | Full, partial, fees, delays |
| What happens in a dispute? | Hold, evidence, response time |
| What card data do we touch? | PCI scope and architecture choice |
| What currency and what precision? | Cents are not floating-point numbers |

### 02 — Minimal specifications

| Question | Example of expected answer |
|---|---|
| Mandatory function | create an intent with an amount and a currency |
| Mandatory function | prevent double debit on the same key |
| Mandatory function | record each state change with the source |
| Mandatory function | receive and verify the provider's webhooks |
| Optional function | partial refund |
| Optional function | several providers |
| Acceptance criterion | the same idempotency key produces a single payment |
| Acceptance criterion | the ledger is balanced after each operation |
| Acceptance criterion | a replayed webhook does not change the state twice |
| Constraint | no full card number touches our database |
| Constraint | amounts are integers, in the smallest unit |
| Refusal | a balance modified by an `UPDATE` without a ledger entry |

---

## 3. Scale estimation

The values are **working assumptions**. They are used to set up the
calculations, not to describe a real system.

### 3.1 Assumptions

| ID | Assumption | Chosen value | How to verify it |
|---|---|---:|---|
| H-01 | Payments per day | 5,000,000 | count transactions |
| H-02 | Peak factor | 5 | log measurement |
| H-03 | Average amount | 2,500 smallest units | accounting measurement |
| H-04 | Webhook events per payment | 3 | provider measurement |
| H-05 | Accounting entries per payment | 4 | accounting rule |
| H-06 | Size of an entry | 200 bytes | measure the database |
| H-07 | Accounting retention | 7 years | obligation to validate |
| H-08 | Retention of idempotency keys | 7 days | product decision |
| H-09 | Refund rate | 1% | measurement |
| H-10 | Dispute rate | 0.1% | measurement |
| H-11 | Size of a webhook event | 2 KB | measurement |
| H-12 | Retention of webhooks | 7 days | operations decision |
| H-13 | Reconciliation throughput | 10,000 payments/s | benchmark |
| H-14 | Fee rate | 1.5% | contract assumption, to replace with the real rate |

### 3.2 Average and peak throughput

```text
average throughput = 5,000,000 / 86,400
                   ≈ 57.9 payments/s
throughput at peak = 57.9 × 5
                   ≈ 289 payments/s
```

### 3.3 Webhooks

```text
events per day = 5,000,000 × 3
               = 15,000,000
average throughput = 15,000,000 / 86,400
                   ≈ 173.6 /s
throughput at peak = 173.6 × 5
                   ≈ 868 /s
```

A webhook peak can arrive after a provider outage, when it resends the late
events. We must plan for a queue that absorbs this catch-up.

### 3.4 Accounting entries

```text
entries per day = 5,000,000 × 4
                = 20,000,000
size per day = 20,000,000 × 200 bytes
             = 4,000,000,000 bytes
             ≈ 4 GB
over 7 years = 4 GB × 365 × 7
             = 10,220 GB
             ≈ 10 TB
```

Ten terabytes raw do not fit comfortably in a single database without thought. We
archive old years, compress, and separate the hot ledger from the historical
ledger. This figure is a sizing assumption, not a forecast.

### 3.5 Idempotency keys

```text
keys = 5,000,000 × 7 days
     = 35,000,000
memory = 35,000,000 × 200 bytes
       = 7,000,000,000 bytes
       ≈ 7 GB
```

### 3.6 Refunds and disputes

```text
refunds per day = 5,000,000 × 1%
                = 50,000
disputes per day = 5,000,000 × 0.1%
                 = 5,000
```

These volumes are lower, but each dispute requires evidence and a response time.
The system must keep the state, the events, and the supporting documents.

### 3.7 Daily reconciliation

```text
payments to reconcile = 5,000,000
read throughput = 10,000 /s
duration = 5,000,000 / 10,000
         = 500 s
         ≈ 8 min 20 s
```

Reconciliation must be idempotent: rerunning it must not correct the same
discrepancy twice.

### 3.8 Example ledger

Payment of 2,500 units, hypothetical fee of 1.5%:

```text
fee = 2,500 × 1.5%
    = 37.5
rounded = 38 units
seller share = 2,500 - 38
             = 2,462 units
```

Entries:

| Account | Side | Amount |
|---|---|---:|
| Collection | debit | 2,500 |
| Amount owed to the seller | credit | 2,462 |
| Fee revenue | credit | 38 |

```text
total debits  = 2,500
total credits = 2,462 + 38
              = 2,500
```

The ledger is balanced. The rounding is a written decision, not a side effect of a
floating-point number.

### 3.9 What to measure next

| Measurement | Why |
|---|---|
| success rate per payment method | quality of the flow |
| creation and confirmation latency | customer experience |
| late webhook rate | health of the provider |
| number of webhook replays | idempotency |
| reconciliation discrepancy | error or fraud |
| age of the oldest unprocessed event | alert |
| number of disputes per seller | risk |
| ledger size | archiving |
| strong authentication failure rate | flow and compliance |

---

## 4. API

### 4.1 Create a payment intent

```http
POST /v1/paiements
Authorization: Bearer <service token>
Idempotency-Key: order-98765-payment-1
Content-Type: application/json

{
  "commande_id": "98765",
  "montant_min": 2500,
  "devise": "EUR",
  "moyen": "carte",
  "retour_url": "https://example.test/order/98765/return"
}
```

Response:

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "paiement_id": "p_01J...",
  "statut": "cree",
  "montant_min": 2500,
  "devise": "EUR",
  "client_secret": "cs_..."
}
```

The `client_secret` is used by the provider's entry component. It contains no card
data and expires quickly.

### 4.2 Routes

| Method | Route | Role | Codes |
|---|---|---|---|
| `POST` | `/v1/paiements` | create an intent | `201`, `409`, `422` |
| `GET` | `/v1/paiements/{id}` | read the state | `200`, `404` |
| `POST` | `/v1/paiements/{id}/confirmer` | request confirmation | `200`, `202`, `402` |
| `POST` | `/v1/paiements/{id}/annuler` | cancel before capture | `200`, `409` |
| `POST` | `/v1/remboursements` | refund | `201`, `409`, `422` |
| `GET` | `/v1/remboursements/{id}` | read a refund | `200`, `404` |
| `POST` | `/v1/webhooks/prestataire/{nom}` | receive an event | `200`, `401` |
| `GET` | `/v1/grand-livre/comptes/{id}/ecritures` | read the entries | `200`, `403` |

The ledger read routes are reserved for accounting and audit roles. A seller sees
only their own movements.

### 4.3 Lifecycle

```mermaid
stateDiagram-v2
    [*] --> cree
    cree --> en_attente_authentification
    cree --> en_traitement
    en_attente_authentification --> en_traitement
    en_attente_authentification --> echoue
    en_traitement --> reussi
    en_traitement --> echoue
    cree --> annule
    en_attente_authentification --> annule
    reussi --> rembourse_partiel
    reussi --> rembourse_total
    rembourse_partiel --> rembourse_total
    reussi --> litige
```

The dispute itself has its own states (`ouvert`, `gagne`, `perdu`, `annule`) in the
`litiges` table. The payment stays in the `litige` state as long as the case is not
closed.

Each transition has a source: API, webhook, reconciliation job, or administrative
action. We never move from one state to another without writing the event that
caused it.

### 4.4 Refund

```http
POST /v1/remboursements
Idempotency-Key: refund-98765-1
Content-Type: application/json

{
  "paiement_id": "p_01J...",
  "montant_min": 1000,
  "raison": "partial_return"
}
```

A partial refund cannot exceed the remaining amount. The constraint is checked
server-side, with a lock on the payment, not only in the interface.

### 4.5 Webhook

```http
POST /v1/webhooks/prestataire/provider-a
Content-Type: application/json
X-Signature: t=1764925200,v1=...

{
  "event_id": "evt_123",
  "type": "payment.succeeded",
  "paiement_id": "p_01J...",
  "montant_min": 2500,
  "devise": "EUR",
  "occurred_at": "2026-12-05T10:00:00Z"
}
```

We verify the signature, bound the age of the timestamp, ignore an `event_id`
already seen, then process the event idempotently. A webhook can arrive before
the API response, twice, or out of order.

---

## 5. Data model

### 5.1 Payment intents

```sql
CREATE TABLE paiements (
  id              uuid PRIMARY KEY,
  commande_id     text NOT NULL,
  vendeur_id      bigint NOT NULL,
  montant_min     bigint NOT NULL CHECK (montant_min > 0),
  devise          char(3) NOT NULL,
  statut          text NOT NULL DEFAULT 'cree'
                  CHECK (statut IN ('cree', 'en_attente_authentification',
                                    'en_traitement', 'reussi', 'echoue',
                                    'annule', 'rembourse_partiel',
                                    'rembourse_total', 'litige')),
  prestataire     text,
  reference_prestataire text,
  cle_idempotence text NOT NULL,
  cree_le         timestamptz NOT NULL DEFAULT now(),
  modifie_le      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (cle_idempotence)
);

CREATE UNIQUE INDEX paiements_reference_idx
  ON paiements (prestataire, reference_prestataire)
  WHERE reference_prestataire IS NOT NULL;
```

The amount is an integer in the smallest unit of the currency. We do not use a
floating-point number for money.

### 5.2 Attempts

```sql
CREATE TABLE tentatives_paiement (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  paiement_id    uuid NOT NULL REFERENCES paiements(id) ON DELETE CASCADE,
  prestataire    text NOT NULL,
  statut         text NOT NULL,
  code_erreur    text,
  reference      text,
  cree_le        timestamptz NOT NULL DEFAULT now()
);
```

An intent can have several attempts: the first is refused, the client tries
another card. The intent keeps the identity of the order, the attempts keep the
history.

### 5.3 Refunds

```sql
CREATE TABLE remboursements (
  id              uuid PRIMARY KEY,
  paiement_id     uuid NOT NULL REFERENCES paiements(id),
  montant_min     bigint NOT NULL CHECK (montant_min > 0),
  statut          text NOT NULL DEFAULT 'en_attente'
                  CHECK (statut IN ('en_attente', 'reussi', 'echoue')),
  reference_prestataire text,
  cle_idempotence text NOT NULL,
  cree_le         timestamptz NOT NULL DEFAULT now(),
  UNIQUE (cle_idempotence)
);
```

### 5.4 Double-entry ledger

```sql
CREATE TABLE ecritures (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  transaction_id uuid NOT NULL,
  compte_id      bigint NOT NULL,
  sens           text NOT NULL CHECK (sens IN ('debit', 'credit')),
  montant_min    bigint NOT NULL CHECK (montant_min > 0),
  devise         char(3) NOT NULL,
  reference      text NOT NULL,
  cree_le        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ecritures_transaction_idx ON ecritures (transaction_id);
CREATE INDEX ecritures_compte_idx ON ecritures (compte_id, cree_le);
```

For each `transaction_id`, the sum of the debits must equal the sum of the credits,
in the same currency. A `CHECK` constraint is not enough to express this rule
across several rows: we write it in the code, verify it by a test and by
reconciliation.

### 5.5 Ledger accounts

```sql
CREATE TABLE comptes_grand_livre (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  type        text NOT NULL CHECK (type IN ('actif', 'passif',
                                            'revenu', 'charge')),
  proprietaire_type text NOT NULL,
  proprietaire_id   bigint,
  devise      char(3) NOT NULL,
  cree_le     timestamptz NOT NULL DEFAULT now()
);
```

We do not store a modifiable "balance" as the source of truth. The balance is the
sum of the entries, or a materialized view recomputed and verified. A balance
column can exist for speed, but it must be derived and reconciled.

### 5.6 Provider events

```sql
CREATE TABLE evenements_paiement (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  prestataire text NOT NULL,
  event_id    text NOT NULL,
  type        text NOT NULL,
  paiement_id uuid,
  recu_le     timestamptz NOT NULL DEFAULT now(),
  traite_le   timestamptz,
  charge      jsonb NOT NULL,
  UNIQUE (prestataire, event_id)
);
```

The `(prestataire, event_id)` uniqueness is the first protection against replay.
The second is the state machine: an event that would move a payment from `reussi`
back to `en_traitement` is ignored or logged as an anomaly.

### 5.7 Outbox

```sql
CREATE TABLE outbox_paiement (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  paiement_id    uuid NOT NULL,
  type_evenement text NOT NULL,
  cree_le        timestamptz NOT NULL DEFAULT now(),
  traite_le      timestamptz
);
```

The business write and the event to publish are in the same transaction. A relay
pushes the event to the queue. Without this box, a payment can be recorded without
the rest of the system being notified.

### 5.8 Disputes

```sql
CREATE TABLE litiges (
  id             uuid PRIMARY KEY,
  paiement_id    uuid NOT NULL REFERENCES paiements(id),
  montant_min    bigint NOT NULL CHECK (montant_min > 0),
  statut         text NOT NULL
                 CHECK (statut IN ('ouvert', 'gagne', 'perdu', 'annule')),
  echeance_reponse timestamptz,
  cree_le        timestamptz NOT NULL DEFAULT now()
);
```

---

## 6. Architecture diagram

```mermaid
flowchart LR
    C["Client"] -->|"create / confirm"| API["Payment API"]
    API -->|"transaction"| PG[("PostgreSQL<br/>payments<br/>ledger<br/>outbox")]
    API -->|"create an intent"| P["Payment provider"]
    P -->|"entry page"| C
    P -->|"signed webhooks"| WH["Webhook API"]
    WH -->|"unique event_id"| PG
    PG -->|"outbox relay"| Q["Event queue"]
    Q --> W1["Accounting worker"]
    Q --> W2["Notification worker"]
    W1 -->|"entries"| PG
    W2 -->|"email / push"| N["Notification service"]
    R["Reconciliation job"] -->|"reads the statement"| P
    R -->|"corrects discrepancies"| PG
    ADM["Accounting team"] -->|"read"| PG
```

### 6.1 Payment path

1. The client requests an intent with an idempotency key.
2. The API verifies the order, the amount, and the seller server-side.
3. It creates the `paiements` row and an outbox row.
4. It calls the provider and returns the `client_secret`.
5. The client enters the card at the provider, not at our site.
6. The provider sends a success or failure webhook.
7. The API verifies the signature and the uniqueness of the event.
8. A worker writes the ledger entries in a transaction.
9. Another worker notifies the seller and the client.
10. Daily reconciliation compares our ledger to the statement.

### 6.2 Failure between the call and the webhook

The client may not receive the response, or the webhook may arrive before it. The
state is reread at the provider, then applied with the same key. A payment is never
considered successful only because the browser said so.

### 6.3 Failure between the webhook and the ledger

The event is first recorded, then processed. If the worker dies after recording but
before the accounting entry, the event remains to be processed. Processing is
idempotent: an entry already present is not replayed.

### 6.4 Reconciliation

Every day, a job reads the provider statement and compares it with our payments.
Three cases:

- everything matches: nothing to do;
- a payment is missing on our side: we create it from the statement;
- an amount or status discrepancy: we alert, we do not correct blindly.

Reconciliation is a safety net, not a replacement for the transaction.

---

## 7. Choices and trade-offs

### 7.1 Card form at our site or at the provider

| Topic | Provider-hosted form | Card form at our site |
|---|---|---|
| PCI scope | reduced | much larger |
| Visual control | limited | full |
| Card data | does not touch our server | passes through our server |
| Complexity | low | high |
| Risk | low | leak and non-compliance |

Proposed choice: **hosted entry or fields tokenized by the provider**. We never
store the full number, the cryptogram, or the card track.

### 7.2 Idempotency

Each creation and each refund carries an idempotency key. The key is unique in the
database. Two identical requests return the same object. On the provider side, we
also transmit a key when it offers one.

### 7.3 State machine

An explicit state machine avoids impossible transitions: a `reussi` payment does
not become `en_traitement` again because an old webhook arrives late. We compare
the timestamp and the event version, and we log the anomalies.

### 7.4 Double-entry ledger

| Topic | Balance column | Ledger |
|---|---|---|
| Audit | weak | complete |
| Correction | difficult | correction entry |
| Performance | fast | sum or materialized view |
| Error | silent | detectable through balance |
| History | lost | kept |

Proposed choice: **double-entry ledger**. A balance column can be added as a
cache, but it is not the source of truth.

### 7.5 Strong or eventual consistency

The debit and the accounting entries must be strongly consistent in the same
transaction. Notifications, dashboards, and emails can be eventually consistent.
We do not mix the two.

### 7.6 Comparison of decisions

| Topic | Proposed choice | Rejected alternative | Reason |
|---|---|---|---|
| Card data | never stored | database with number | PCI and risk |
| Amount | integers in the smallest unit | floating-point number | wrong rounding |
| Idempotency | unique key in the database | server memory | survives restart |
| State | state machine | free `UPDATE` | invalid transitions |
| Accounting | double entry | modified balance | audit and correction |
| Publication | outbox | double write | event loss |
| Webhooks | signature + event_id | trust the body | impersonation and replay |
| Reconciliation | daily + alert | automatic correction | do not mask a discrepancy |
| Provider | one primary, one backup | a single one without a plan | continuity |
| Refund | lock on the payment | check in the interface | race between two refunds |

---

## 8. Security (07)

### 8.1 STRIDE threats

| Element | Threat | Response |
|---|---|---|
| Client | Account impersonation | strong authentication, short session |
| Order | Amount modified by the client | amount computed server-side |
| Payment | Double debit | idempotency key, unique constraint |
| Webhook | Fake event | signature, timestamp, event_id |
| Ledger | Unauthorized entry | accounting role, audit, transaction |
| Seller | Access to another's payments | owner-based access control |
| Data | Card leak | tokenization, never a PAN |
| Service | Denial of service | limit, bounded queue, priority |
| Dispute | Repudiation | evidence, logs, timestamp |
| Provider | Key compromise | vault, rotation, alert |

### 8.2 Sensitive points

- **PCI scope**: we store neither the full number, nor the cryptogram, nor the
  track. Entry happens at the provider. The smallest scope is the safest and the
  cheapest to audit.
- **Amount**: the client does not choose the price. The server rereads the order,
  checks the currency, and computes the fees. An amount sent by the client is an
  intent, not a truth.
- **Idempotency**: a key reused with a different body is a conflict, not a new
  payment. We respond `409` and alert.
- **Webhooks**: signature with the provider secret, short clock tolerance, unique
  `event_id`, conditional update by state.
- **Replay**: an old event must not cancel a recent refund. We compare the version
  and the timestamp.
- **Authorization**: a seller reads only their payments. We check ownership on
  each request, not only the identifier.
- **Race**: two simultaneous refunds can exceed the amount. We lock the payment
  row or use a sum constraint.
- **Secrets**: provider keys, webhook secret, and encryption keys in a vault, with
  rotation and minimal access.
- **Log**: never a card number, cryptogram, session token, or secret. We log
  identifiers and codes.
- **Fraud**: we add limits per account, per tokenized card, and per seller, and
  monitor abnormal patterns. Fraud is not only a model problem: it is also a
  problem of rules and operations.
- **Disputes**: we keep the evidence for the necessary duration, with restricted
  and logged access.
- **Privacy**: payment data and personal data are kept according to distinct
  periods, written down and enforced.

### 8.3 Negative tests

| Test | Expected result |
|---|---|
| Two creations with the same key | a single payment |
| Same key, different body | `409` |
| Webhook without signature | `401` |
| Replayed webhook | no double effect |
| Old webhook after a refund | ignored or logged |
| Negative amount | `422` |
| Unknown currency | `422` |
| Refund greater than the amount | `422` |
| Two simultaneous refunds | the total does not exceed |
| Seller reads another's payment | `403` |
| Client modifies the amount | the server keeps the order price |
| Worker killed after the debit | payment resumed, no double entry |
| Statement with a discrepancy | alert, no blind correction |

---

## 9. Link with our code

There is not yet any payment code in our repositories. We therefore do not claim
to link this exercise to a component that does not exist.

Two existing building blocks are useful to know:

- the authentication of B05, to protect the administration routes and identify the
  operator who refunds:
  [`../nestjs/B05-authentification/src/auth/auth.service.ts:117`](../nestjs/B05-authentification/src/auth/auth.service.ts) ;
- the scheduled job described in [exercise 06](06-scheduled-job-queue.md),
  which shows a daily reminder protected by a secret.

These building blocks do not replace a payment system. A sales webhook is not a
bank card webhook, and a reminder job is not an accounting reconciliation. The
exercise remains a design to validate before any code.

---

## 10. Solution

### 10.1 Answer in ten points

1. **Need**: collect, trace, refund, and reconcile, without double debit and
   without storing a card.
2. **Scale**: 5,000,000 payments per day, 57.9/s on average, 289/s at peak;
   15,000,000 webhooks per day, 868/s at peak.
3. **Ledger**: 20,000,000 entries per day, 4 GB per day, about 10 TB over 7 years;
   archiving and compression needed.
4. **API**: intent, confirmation, cancellation, refund, webhook, ledger read.
   Idempotency key on the writes.
5. **Data**: payments, attempts, refunds, accounts, entries, events, disputes,
   outbox.
6. **State**: explicit state machine, source of each transition, replay ignored.
7. **Accounting**: double entry, integer amounts, verified balance, derived
   balance.
8. **Provider**: hosted entry, tokenization, signed webhooks, idempotency key
   transmitted.
9. **Security**: no PAN, owner-based authorization, server amount, secret vault,
   audit.
10. **Operations**: daily reconciliation, alert on discrepancy, success metrics,
    latency, disputes.

### 10.2 What sets a good answer apart

- It does not store the card and explains why.
- It separates authorization, capture, and settlement.
- It names the idempotency key and the unique constraint.
- It writes the ledger in double entry, not a modified balance.
- It treats the webhook as an untrusted input.
- It describes reconciliation, not only the happy payment.
- It distinguishes strong consistency of the accounting from eventual consistency
  of the notifications.

### 10.3 Common mistakes

| Mistake | Correction |
|---|---|
| Storing the card number | tokenization at the provider |
| Amount as a floating-point number | integer in the smallest unit |
| Trusting the client's amount | server recomputation |
| No idempotency key | unique constraint and stable response |
| Webhook without signature | verify the signature |
| `event_id` ignored | unique constraint |
| Updating the state without a state machine | explicit transitions |
| Balance modified directly | ledger entry |
| Correcting a discrepancy without a trace | alert and correction entry |
| Refund without a lock | race between two refunds |
| Logging the card or the token | mask sensitive data |
| Believing a successful payment is settled | distinguish success, capture, and settlement |

---

## 11. Three interview questions with answers

### Question 1 — How do you prevent a double debit?

**Answer.** I put an idempotency key on the payment creation, with a uniqueness
constraint in the database. If the client or the network retries, the second
request finds the same intent and returns the same result. I also transmit a key
to the provider when it offers one. On the refund side, I lock the payment row and
check the remaining amount before writing. Finally, I make webhook processing
idempotent with a unique `event_id` and a state machine. I assume that a replay
can happen: the system must support it, not only hope for the best.

### Question 2 — Why a double-entry ledger rather than a balance column?

**Answer.** A balance column is fast but it does not say why the balance changed.
In double entry, each operation writes at least two rows, and the sum of the
debits equals the sum of the credits. An error is visible, a correction leaves a
trace, and an audit can reconstruct the history. I can keep a balance column as a
cache or materialized view, but the source of truth remains the entries. For
money, the ability to explain and correct is worth more than the small saving in
reads.

### Question 3 — What do you do if the provider webhook arrives late or twice?

**Answer.** I first record the event with its unique `event_id`. If I have already
seen it, I do not process it a second time. Then I compare the timestamp and the
current state: an old event must not move back a payment that has already
succeeded or been refunded. I log the anomaly instead of applying it. If the
webhook is missing, daily reconciliation rereads the provider statement and
creates the missing event. The webhook speeds up the update, but it is not the
only source of truth.

---

## 12. Readings (links checked on December 5, 2026)

| Source | Link | Why read it |
|---|---|---|
| Stripe — Idempotent requests | <https://docs.stripe.com/api/idempotent_requests> | idempotency key |
| Stripe — Webhooks | <https://docs.stripe.com/webhooks> | reception and signature |
| Stripe — Payment Intents | <https://docs.stripe.com/payments/payment-intents> | lifecycle of an intent |
| Stripe — Lifecycle | <https://docs.stripe.com/payments/paymentintents/lifecycle> | states and transitions |
| Stripe — 3D Secure | <https://docs.stripe.com/payments/3d-secure> | strong authentication |
| Stripe — Refunds | <https://docs.stripe.com/refunds> | full and partial refund |
| Stripe — Disputes | <https://docs.stripe.com/disputes> | contestation and evidence |
| Stripe — Currencies | <https://docs.stripe.com/currencies> | smallest units |
| Stripe — Test cards | <https://docs.stripe.com/testing> | test scenarios |
| Stripe — Designing with idempotency | <https://stripe.com/blog/idempotency> | idempotent API design |
| PCI Security Standards Council — PCI DSS | <https://www.pcisecuritystandards.org/standards/pci-dss/> | scope and requirements |
| EMVCo — 3-D Secure | <https://www.emvco.com/emv-technologies/3-d-secure/> | cardholder authentication |
| Microservices.io — Transactional outbox | <https://microservices.io/patterns/data/transactional-outbox.html> | publish without losing |
| Microservices.io — Saga | <https://microservices.io/patterns/data/saga.html> | distributed transactions |
| PostgreSQL — Transaction Isolation | <https://www.postgresql.org/docs/current/transaction-iso.html> | concurrency and locks |
| OWASP ASVS | <https://asvs.owasp.org/> | security verification |
| RFC 9457 — Problem Details | <https://www.rfc-editor.org/rfc/rfc9457.html> | error format |
| Awesome System Design Resources | <https://github.com/ashishps1/awesome-system-design-resources> | index of ideas, no copying |

<!-- parcours-nav-footer:start -->
---

**Previous step:** [06 — Scheduled job queue](06-scheduled-job-queue.md) · **Next step:** [08 — Search and autocomplete](08-search-autocomplete.md)
<!-- parcours-nav-footer:end -->
