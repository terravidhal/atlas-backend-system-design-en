# 05 — Notification service

<!-- parcours-nav:start -->
> **You are here: step 20 of 47 in the path.** Block: Exercises, exercise 05.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Level**: medium.
> **Time**: 45 minutes alone, then read the solution.
> **Method**: 01 to 10 from the [`../design/`](../design/) folder.
> **Status**: exercise and worked solution written.

---

## 1. Problem statement

Several applications must notify their users: an account created, a password
changed, a certificate ready, a payment received, a deadline approaching. We want
a common **notification service** that:

- sends a message by email, push notification, or SMS;
- does not double a send when the producer retries;
- retries cleanly when a provider goes down;
- respects the user's preferences and quiet hours;
- keeps a trace of the status of each send;
- absorbs a peak without losing messages;
- allows adding a channel or a provider without rewriting the applications;
- handles unsubscribe links and provider feedback.

**Out of scope**: message template design, marketing and campaigns, choosing the
best channel, internal messaging between users.

The service receives an **intent** ("notify this user") and decides how to carry
it out. The applications do not talk directly to the email provider.

---

## 2. Questions to ask yourself (01 and 02)

### 01 — Preliminary study

| Question | Why it matters |
|---|---|
| Who triggers a notification? | A service, an administrator, a scheduled job |
| Which channels are needed at first? | Each channel has its cost and its rules |
| Which notifications are critical? | A login code does not wait like a newsletter |
| What happens if a provider goes down? | Do we need a second provider, or wait? |
| How long to keep the history? | Storage, privacy, support |
| Which preferences can the user change? | Consent, quiet hours, channel |
| How do we know a message arrived? | Provider acknowledgment, webhook, error code |
| What personal data circulates? | Email, number, unsubscribe token |
| Who can send to whom? | A compromised service must not send to everyone |

### 02 — Minimal specifications

| Question | Example of expected answer |
|---|---|
| Mandatory function | accept a request and respond without waiting for the send |
| Mandatory function | send by email, push, or SMS according to the requested channel |
| Mandatory function | do not double a send for the same intent |
| Mandatory function | retry with increasing delay on temporary failure |
| Optional function | second provider for a channel |
| Optional function | quiet hours and message batching |
| Acceptance criterion | an accepted request is sent or fails visibly |
| Acceptance criterion | a producer that replays the same request does not create a second message |
| Constraint | the peak does not block the producer's API |
| Constraint | no full address or secret in the logs |
| Refusal | synchronous send in the producer's request |

---

## 3. Scale estimation

The values are **working assumptions**. They are used to size and to set up the
calculations, not to describe a real system.

### 3.1 Assumptions

| ID | Assumption | Chosen value | How to verify it |
|---|---|---:|---|
| H-01 | Active accounts | 5,000,000 | count the table |
| H-02 | Notifications per user per day | 4 | product measurement |
| H-03 | Peak factor | 5 | log measurement |
| H-04 | Average size of a notification | 500 bytes | measure the database |
| H-05 | Retention period | 30 days | product and legal decision |
| H-06 | Email share | 70% | measurement |
| H-07 | Push share | 25% | measurement |
| H-08 | SMS share | 5% | measurement |
| H-09 | Capacity of an email provider | 500 /s | contract and benchmark |
| H-10 | Duration of an email send | 200 ms | measurement |
| H-11 | Concurrency per email worker | 20 | measured setting |
| H-12 | Temporary failure rate | 2% | measurement |
| H-13 | Lifetime of a deduplication key | 7 days | product decision |
| H-14 | Size of a deduplication key | 100 bytes | measurement |

### 3.2 Daily volume and average throughput

```text
notifications per day = 5,000,000 × 4
                      = 20,000,000
average throughput = 20,000,000 / 86,400
                   ≈ 231.5 notifications/s
```

### 3.3 Throughput at peak

```text
throughput at peak = 231.5 × 5
                   ≈ 1,157 notifications/s
```

### 3.4 Distribution by channel

```text
email = 1,157 × 70% ≈ 810 /s
push  = 1,157 × 25% ≈ 289 /s
SMS   = 1,157 × 5%  ≈  58 /s
```

### 3.5 Email capacity

With a single provider at 500 sends/s:

```text
need     = 810 /s
capacity = 500 /s
shortfall = 810 - 500 = 310 /s
```

In one minute of peak, the shortfall represents:

```text
310 × 60 = 18,600 messages waiting
```

Two providers at 500/s give 1,000/s, which covers the peak with 190/s of margin.
We can also keep a single provider and accept a queue that drains after the
peak. Both choices have a cost: contract, latency, complexity.

### 3.6 Number of email workers

```text
throughput per worker = concurrency / send duration
                      = 20 / 0.2 s
                      = 100 sends/s
workers needed = 810 / 100
               = 8.1
so 9 workers, plus one for failure
```

This calculation assumes that the provider responds in 200 ms and that the
worker spends all its time sending. We must measure, because template rendering
and attachments also take time.

### 3.7 History storage

```text
per day = 20,000,000 × 500 bytes
        = 10,000,000,000 bytes
        ≈ 10 GB
30 days = 10 GB × 30
        = 300 GB
with index and margin × 1.5 ≈ 450 GB
```

### 3.8 Deduplication keys

```text
keys = 20,000,000 × 7 days
     = 140,000,000
memory = 140,000,000 × 100 bytes
       = 14,000,000,000 bytes
       ≈ 14 GB
```

### 3.9 Retries

```text
temporary failures per day = 20,000,000 × 2%
                           = 400,000
average retry throughput ≈ 400,000 / 86,400
                         ≈ 4.6 /s
```

A 2% rate may seem small, but it represents 400,000 retries per day. Without a
limit, a provider outage turns this figure into millions of attempts.

### 3.10 What to measure next

| Measurement | Why |
|---|---|
| notifications accepted per second | size the API |
| queue depth per channel | detect a delay |
| latency between acceptance and send | respect priorities |
| success rate per provider | choose and alert |
| bounce and complaint rate | protect sending reputation |
| cost per channel | avoid invoice drift |
| size of deduplication keys | predict memory |
| age of the oldest message | detect a blockage |

---

## 4. API

### 4.1 Request a notification

```http
POST /v1/notifications
Authorization: Bearer <service token>
Idempotency-Key: account-123-welcome-2026-12-05
Content-Type: application/json

{
  "utilisateur_id": "123",
  "type": "account.welcome",
  "canaux": ["email", "push"],
  "modele": "welcome",
  "langue": "fr",
  "donnees": {
    "prenom": "Camille"
  },
  "planifie_le": "2026-12-05T09:00:00Z"
}
```

Response:

```http
HTTP/1.1 202 Accepted
Content-Type: application/json

{
  "notification_id": "n_01J...",
  "statut": "en_attente",
  "canaux": ["email", "push"]
}
```

`202` means "accepted, not yet sent". The request does not block the producer.
The `Idempotency-Key` key lets the request be replayed without creating a second
message.

### 4.2 Routes

| Method | Route | Role | Codes |
|---|---|---|---|
| `POST` | `/v1/notifications` | request a send | `202`, `409`, `422` |
| `GET` | `/v1/notifications/{id}` | read the overall status | `200`, `404` |
| `GET` | `/v1/notifications/{id}/livraisons` | read the status per channel | `200`, `404` |
| `POST` | `/v1/notifications/{id}/annulation` | cancel before sending | `202`, `409` |
| `GET` | `/v1/utilisateurs/{id}/preferences` | read preferences | `200` |
| `PUT` | `/v1/utilisateurs/{id}/preferences` | change preferences | `200`, `422` |
| `POST` | `/v1/webhooks/fournisseurs/{nom}` | receive provider feedback | `200`, `401` |
| `POST` | `/v1/desinscriptions` | unsubscribe a recipient | `204` |

### 4.3 Status of a notification

```json
{
  "notification_id": "n_01J...",
  "statut": "partiel",
  "cree_le": "2026-12-05T08:59:59Z",
  "livraisons": [
    {
      "canal": "email",
      "statut": "envoye",
      "tentatives": 1,
      "fournisseur": "mail-a",
      "envoye_le": "2026-12-05T09:00:02Z"
    },
    {
      "canal": "push",
      "statut": "echec_definitif",
      "tentatives": 3,
      "derniere_erreur": "unknown_device"
    }
  ]
}
```

The overall status is `en_attente`, `envoye`, `partiel`, `echec`, or `annule`.
A failure on one channel must not block the other channels.

### 4.4 Provider webhook

The provider sends events: `delivered`, `bounced`, `complained`, `opened`,
`clicked`, `unsubscribed`.

```http
POST /v1/webhooks/fournisseurs/mail-a
Content-Type: application/json
X-Signature: t=1764925200,v1=...

{
  "event_id": "evt_123",
  "type": "delivered",
  "message_id": "msg_456",
  "occurred_at": "2026-12-05T09:00:05Z"
}
```

We verify the signature, ignore an `event_id` already seen, then update the
delivery. A webhook can arrive twice or out of order: the update must be
idempotent and compare timestamps.

---

## 5. Data model

### 5.1 Notifications

```sql
CREATE TABLE notifications (
  id              uuid PRIMARY KEY,
  utilisateur_id  bigint NOT NULL,
  type            text NOT NULL,
  modele          text NOT NULL,
  langue          text NOT NULL,
  donnees         jsonb NOT NULL DEFAULT '{}',
  cle_dedup       text NOT NULL,
  statut          text NOT NULL DEFAULT 'en_attente'
                  CHECK (statut IN ('en_attente', 'envoye', 'partiel',
                                    'echec', 'annule')),
  planifie_le     timestamptz NOT NULL DEFAULT now(),
  cree_le         timestamptz NOT NULL DEFAULT now(),
  UNIQUE (cle_dedup)
);

CREATE INDEX notifications_utilisateur_idx
  ON notifications (utilisateur_id, cree_le DESC);
CREATE INDEX notifications_attente_idx
  ON notifications (statut, planifie_le);
```

The `UNIQUE (cle_dedup)` constraint is the no-duplicate guarantee. The producer
can resend the same request as many times as it wants: only one row is created.

### 5.2 Deliveries

```sql
CREATE TABLE livraisons (
  id                 uuid PRIMARY KEY,
  notification_id    uuid NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
  canal              text NOT NULL CHECK (canal IN ('email', 'push', 'sms')),
  destinataire_hash  text NOT NULL,
  fournisseur        text,
  statut             text NOT NULL DEFAULT 'en_attente'
                     CHECK (statut IN ('en_attente', 'en_cours', 'envoye',
                                       'echec_temporaire', 'echec_definitif',
                                       'annule')),
  tentatives         integer NOT NULL DEFAULT 0,
  prochaine_tentative timestamptz,
  message_fournisseur text,
  erreur_code        text,
  envoye_le          timestamptz,
  livre_le           timestamptz,
  UNIQUE (notification_id, canal)
);

CREATE INDEX livraisons_a_tenter_idx
  ON livraisons (statut, prochaine_tentative);
```

A notification has one row per channel. The recipient is stored as a fingerprint,
not in plaintext, to limit the leak of personal data.

### 5.3 Templates and preferences

```sql
CREATE TABLE modeles (
  cle          text NOT NULL,
  version      integer NOT NULL,
  langue       text NOT NULL,
  sujet        text,
  corps        text NOT NULL,
  actif        boolean NOT NULL DEFAULT false,
  cree_le      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (cle, version, langue)
);

CREATE TABLE preferences (
  utilisateur_id bigint NOT NULL,
  type           text NOT NULL,
  canal          text NOT NULL,
  actif          boolean NOT NULL DEFAULT true,
  heure_debut    time,
  heure_fin      time,
  fuseau         text,
  modifie_le     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (utilisateur_id, type, canal)
);
```

The template is versioned: a text change does not change the history of messages
already sent. We keep the version used in the delivery if support must reread
the content.

### 5.4 Suppression list

```sql
CREATE TABLE suppressions (
  destinataire_hash text NOT NULL,
  canal             text NOT NULL,
  raison            text NOT NULL CHECK (raison IN ('desinscription',
                                                    'rebond',
                                                    'plainte',
                                                    'administratif')),
  cree_le           timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (destinataire_hash, canal)
);
```

A suppression takes priority over any preference. If the user has unsubscribed
from a channel, we no longer write to them on that channel, except for a legal
or clearly defined transactional obligation.

### 5.5 Outbox

```sql
CREATE TABLE outbox_notifications (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  notification_id uuid NOT NULL,
  cree_le        timestamptz NOT NULL DEFAULT now(),
  traite_le      timestamptz
);
```

The notification and the send order are written in the same transaction. A relay
reads the unprocessed rows and pushes them to the queue. Without this box, a
failure between the database write and the send to the queue loses the message.

### 5.6 Provider events

```sql
CREATE TABLE evenements_fournisseur (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  fournisseur    text NOT NULL,
  event_id       text NOT NULL,
  type           text NOT NULL,
  recu_le        timestamptz NOT NULL DEFAULT now(),
  traite_le      timestamptz,
  charge         jsonb NOT NULL,
  UNIQUE (fournisseur, event_id)
);
```

The uniqueness constraint makes the webhook idempotent: the same event received
twice is processed only once.

---

## 6. Architecture diagram

```mermaid
flowchart LR
    P1["Account service"] -->|"POST /v1/notifications"| API["Notification API"]
    P2["Payment service"] -->|"POST /v1/notifications"| API
    API -->|"transaction"| PG[("PostgreSQL<br/>notifications<br/>deliveries<br/>outbox")]
    PG -->|"outbox relay"| QE["Email queue"]
    PG -->|"outbox relay"| QP["Push queue"]
    PG -->|"outbox relay"| QS["SMS queue"]
    QE --> WE["Email workers"]
    QP --> WP["Push workers"]
    QS --> WS["SMS workers"]
    WE --> FE["Email provider A"]
    WE -.->|"backup"| FE2["Email provider B"]
    WP --> FP["Push service"]
    WS --> FS["SMS provider"]
    FE -->|"webhooks"| WH["Webhook API"]
    FE2 -->|"webhooks"| WH
    FS -->|"webhooks"| WH
    WH -->|"idempotent event"| PG
    PREF[("Preferences<br/>and suppressions")] --> API
    QE -->|"permanent failure"| DLQ["Dead-letter queue"]
```

### 6.1 Path of a request

1. A service calls `POST /v1/notifications` with an idempotency key.
2. The API verifies the service authentication and the permissions on the user.
3. It reads the preferences, the suppressions, and the quiet hours.
4. It writes the notification, one delivery per channel, and an outbox row in the
   same transaction.
5. It responds `202` without waiting for the send.
6. The relay pushes each delivery into its channel's queue.
7. A worker takes a message, renders the template, calls the provider, then
   updates the status.
8. The provider webhook confirms the delivery or reports a failure.

### 6.2 Provider outage

| Situation | Response |
|---|---|
| Temporary error (timeout, `5xx`) | retry with increasing delay and jitter |
| Permanent error (invalid address) | `echec_definitif` status, no infinite retry |
| Hard bounce | add to the suppression list |
| Complaint | add to the suppression list, alert |
| Provider unavailable for a long time | switch to the second one, or put on hold |
| Queue saturated | slow down acceptance, alert, do not lose |

### 6.3 Message order

Two notifications for the same user can arrive out of order. If order matters
("password changed" before "login from a new device"), we add an ordering key per
user and process one partition at a time. Otherwise, we accept the disorder and
write it down.

---

## 7. Choices and trade-offs

### 7.1 Synchronous send or queue

| Topic | Synchronous send | Queue |
|---|---|---|
| Latency for the producer | waits for the provider | immediate |
| Loss if the provider goes down | the request fails | the message waits |
| Complexity | low | queue, workers, status |
| Peak | blocks the producer | absorbs |
| Retry | difficult | natural |

Proposed choice: **queue**, because a notification peak must not slow down
account creation or payment.

### 7.2 One queue per channel or a single queue

| Topic | One queue per channel | A single queue |
|---|---|---|
| Failure isolation | good | a slow channel blocks the others |
| Throughput | tuned per channel | a single setting |
| Operations | more queues | simpler |
| Priority | easy | mixed |

Proposed choice: **one queue per channel**, with dedicated workers. An SMS peak
must not delay transactional emails.

### 7.3 At least once or exactly once

A distributed system does not easily guarantee "exactly once". We choose **at
least once** and make each processing idempotent:

- unique idempotency key per intent;
- unique `event_id` for webhooks;
- state check before sending;
- provider idempotency key when it offers one.

The recipient may receive the same message twice if the failure happens after the
send and before the status is recorded. We reduce this risk, we do not always
eliminate it.

### 7.4 Comparison of decisions

| Topic | Proposed choice | Rejected alternative | Reason |
|---|---|---|---|
| Trigger | API + queue | direct send | peak and recovery |
| Guarantee | at least once + idempotency | advertised exactly once | technical honesty |
| Deduplication | unique key in the database | worker memory | survives restart |
| Retry | increasing delay + jitter | immediate loop | avoid the storm |
| Permanent failure | dead-letter queue | infinite retry | do not block the queue |
| Provider | one primary, one backup | a single one without a plan | continuity |
| Templates | versioned | text modified in place | history and audit |
| Preferences | database + cache | configuration file | immediate change |
| Webhooks | signature + idempotency | trust the IP | possible impersonation |
| Recipient | fingerprint in the database | plaintext address everywhere | privacy |

---

## 8. Security (07)

### 8.1 STRIDE threats

| Element | Threat | Response |
|---|---|---|
| Sender | Domain impersonation | SPF, DKIM, DMARC, dedicated domain |
| Producer | Fake service that sends | service authentication, permissions per type |
| Webhook | Fake provider feedback | signature, timestamp, IP list |
| Message | Phishing content | controlled templates, no user HTML |
| Link | Open redirect | controlled tracking domain, allowlist |
| SMS | Costly mass sending | limit per origin and per type, cost alert |
| Database | Address leak | fingerprints, encryption, restricted access |
| Queue | Message replay | idempotency key, unique `event_id` |
| Log | Data leak | no full address, no content |
| Preferences | Forged unsubscribe | signed link, unguessable token |

### 8.2 Sensitive points

- **Sender impersonation**: a domain without SPF, DKIM, and DMARC can be imitated.
  We configure all three, monitor the reports, and separate transactional and
  marketing domains.
- **Content**: we do not let a user write raw HTML in a template. We escape the
  variables and use a tag allowlist.
- **Links**: a tracking link must not accept an arbitrary URL. Otherwise, the
  service becomes an open redirect used for phishing.
- **Unsubscribe**: the link contains a signed token, not just the email.
  Otherwise, anyone can unsubscribe anyone. We also provide a one-click
  unsubscribe header for the relevant messages.
- **Webhooks**: we verify the signature with the provider's secret, bound the age
  of the timestamp, and ignore an event already processed.
- **SMS**: the cost per message is real. A loop or an abused form can cost a lot.
  We limit per origin, per number, and per type, and we alert on an abnormal
  rise.
- **Attachments**: we bound the size, check the type, and do not trust the file
  name. A signed link with a short duration is better than an attachment when
  possible.
- **Secrets**: provider keys are in a vault, with rotation and minimal access. A
  secret in an environment variable visible to all workers is already a leak.
- **Privacy**: we store a fingerprint of the recipient for the status, and the
  real address only for as long as necessary in an encrypted space. We write the
  retention period.
- **Consent**: we distinguish necessary transactional messages from marketing
  messages. Preferences and suppressions are read before each send, not only at
  account creation.

### 8.3 Negative tests

| Test | Expected result |
|---|---|
| Two requests with the same key | a single notification |
| Webhook without signature | `401` |
| Replayed webhook | no double update |
| Webhook with an old timestamp | refused |
| Provider in timeout | retry with delay |
| Provider in permanent error | `echec_definitif`, no loop |
| Address in suppression | no send |
| Email preference disabled | no email send |
| Modified unsubscribe link | refused |
| User content with `<script>` | escaped |
| Peak of 10,000 requests | queue absorbs, API responds |
| Worker killed during the send | message resumed, not lost |

---

## 9. Link with our code

No public Atlas code implements a notification queue yet. We therefore describe
a batch email sending service, as an example, to compare what exists and what is
missing.

| Topic | What we observe |
|---|---|
| Batch size | a batch of 5 messages |
| Sending a batch | a dedicated send function |
| Failure status | the error is recorded |
| Success status | the sending date is recorded |
| Message table | the messages to send are persisted |
| Send column | `emailedAt` |
| Error column | `emailError` |
| Send action | a manual trigger |
| "Resend" button | a manual resend |
| Actual send | an email adapter |
| Daily job | a `GET` protected by a secret |
| Schedule | a daily cron at 6 a.m. |

What this code does well:

- it bounds each batch to stay under a function's time limit;
- it records a status visible to the user;
- it allows a manual resend;
- it protects the scheduled job with a secret.

What is missing for a real notification service:

- a durable queue: today, the request waits for the batch send;
- an automatic retry with increasing delay;
- a dead-letter queue;
- deduplication by idempotency key;
- provider webhooks to know the delivery;
- preferences and a suppression list;
- a rate limit per provider;
- separation of channels.

The exercise does not say that the existing code is bad. It shows the path
between a batch send triggered by the user and a shared service that absorbs a
peak.

---

## 10. Solution

### 10.1 Answer in ten points

1. **Need**: receive an intent, send it through one or more channels, without
   doubling, with recovery and status.
2. **Scale**: 20,000,000 notifications per day, 231.5/s on average, 1,157/s at
   peak; 810 emails/s, 289 push/s, 58 SMS/s.
3. **Capacity**: a provider at 500 emails/s does not cover 810/s. We need a second
   provider, a queue, or both.
4. **Workers**: 200 ms per email and 20 simultaneous sends give 100/s per worker,
   so 9 workers for 810/s, plus one for failure.
5. **Storage**: 10 GB of notifications per day, 300 GB over 30 days, about 450 GB
   with indexes.
6. **Queue**: one queue per channel, absorbing the peak, with a dead-letter queue
   for permanent failures.
7. **Idempotency**: unique key per intent, unique `event_id` for webhooks, state
   checked before sending.
8. **Data**: notifications, deliveries, versioned templates, preferences,
   suppressions, provider events, outbox.
9. **Security**: SPF, DKIM, DMARC, webhook signatures, content escaping,
   controlled links, signed unsubscribe, secrets in a vault.
10. **Measurement**: queue depth, latency, success rate, bounces, complaints, cost
    per channel, age of the oldest message.

### 10.2 What sets a good answer apart

- It separates **acceptance** from **sending**.
- It names the difference between temporary failure and permanent failure.
- It explains idempotency on the producer side and on the provider side.
- It treats webhooks as untrusted inputs.
- It calculates a provider's capacity instead of assuming it is enough.
- It links the topic to the existing code without pretending it already does
  everything.

### 10.3 Common mistakes

| Mistake | Correction |
|---|---|
| Sending in the producer's request | accept, enqueue, respond `202` |
| Infinite retry without delay | increasing delay, jitter, attempt limit |
| A single queue for all channels | isolate slow channels |
| Deduplication in memory | unique key in the database |
| Believing in "exactly once" | at least once + idempotency |
| Trusting the webhook without a signature | verify the signature |
| Storing addresses in plaintext everywhere | fingerprint for the status, encrypted space for the send |
| Forgetting the suppression list | read it before each send |
| Mixing marketing and transactional | separate types, distinct preferences |
| Not measuring queue depth | alert on the age of the oldest message |
| Putting the provider secret in the code | secret vault and rotation |

---

## 11. Three interview questions with answers

### Question 1 — How do you avoid sending the same notification twice?

**Answer.** The producer sends an idempotency key that describes the intent, for
example "welcome to account 123". The service has a uniqueness constraint on this
key: the second request finds the first notification and returns the same
identifier. On the worker side, I check the delivery state before calling the
provider, and I use the provider's idempotency key when it offers one. I cannot
guarantee zero duplicates in all failure cases, but I greatly reduce the risk. If
a duplicate arrives, the message must remain understandable and the unsubscribe
link must work.

### Question 2 — What do you do when the email provider goes down?

**Answer.** I distinguish temporary errors from permanent errors. For a timeout
or a `5xx`, I retry with an increasing delay and some randomness, up to a limit.
For an invalid address or a hard bounce, I mark the permanent failure and add the
recipient to the suppression list. If the outage lasts, I switch to a second
provider if the contract and the sending reputation allow it. I monitor the queue
depth and the age of the oldest message. Finally, I do not let a permanent
failure block the queue: it goes to a dead-letter queue with an alert.

### Question 3 — Why one queue per channel rather than a single queue?

**Answer.** Because a slow channel must not delay the others. An SMS peak or a
push provider outage must not prevent sending a login code by email. One queue
per channel lets us tune the number of workers, the rate limit, and the retries
separately. The cost is slightly heavier operations: more queues, more dashboards.
I choose this cost because the consequences of a delay on a critical message are
more serious. If the volume is small and the channels are few, a single queue with
priorities may be enough; I reassess with the measurements.

---

## 12. Readings (links checked on December 5, 2026)

| Source | Link | Why read it |
|---|---|---|
| Amazon SES — overview | <https://docs.aws.amazon.com/ses/latest/dg/Welcome.html> | email sending and limits |
| Amazon SES — quotas | <https://docs.aws.amazon.com/ses/latest/dg/quotas.html> | capacity and throughput |
| Twilio — Programmable Messaging | <https://www.twilio.com/docs/messaging> | SMS and statuses |
| Twilio — security | <https://www.twilio.com/docs/usage/security> | signatures and best practices |
| Firebase Cloud Messaging | <https://firebase.google.com/docs/cloud-messaging> | push notifications |
| SendGrid — documentation | <https://docs.sendgrid.com/> | transactional email and webhooks |
| Google — sender guidelines | <https://support.google.com/mail/answer/81126> | reputation and best practices |
| RFC 5321 — SMTP | <https://www.rfc-editor.org/rfc/rfc5321.html> | sending protocol |
| RFC 5322 — message format | <https://www.rfc-editor.org/rfc/rfc5322.html> | headers and body |
| RFC 7208 — SPF | <https://www.rfc-editor.org/rfc/rfc7208.html> | authenticate the domain |
| RFC 6376 — DKIM | <https://www.rfc-editor.org/rfc/rfc6376.html> | message signature |
| RFC 7489 — DMARC | <https://www.rfc-editor.org/rfc/rfc7489.html> | authentication policy |
| RFC 8058 — one-click unsubscribe | <https://www.rfc-editor.org/rfc/rfc8058.html> | unsubscribe |
| Microservices.io — Transactional outbox | <https://microservices.io/patterns/data/transactional-outbox.html> | write and publish without losing |
| Amazon SQS — overview | <https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html> | durable queue |
| Amazon SNS — overview | <https://docs.aws.amazon.com/sns/latest/dg/welcome.html> | multi-channel broadcast |
| BullMQ | <https://docs.bullmq.io/> | queue and workers |
| Awesome System Design Resources | <https://github.com/ashishps1/awesome-system-design-resources> | index of ideas, no copying |

<!-- parcours-nav-footer:start -->
---

**Previous step:** [04 — Login system](04-login-system.md) · **Next step:** [06 — Scheduled job queue](06-scheduled-job-queue.md)
<!-- parcours-nav-footer:end -->
