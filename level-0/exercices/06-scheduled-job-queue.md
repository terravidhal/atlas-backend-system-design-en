# 06 — Scheduled job queue

<!-- parcours-nav:start -->
> **You are here: step 21 of 47 in the path.** Block: Exercises, exercise 06.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Level**: medium.
> **Time**: 45 minutes alone, then read the solution.
> **Method**: 01 to 10 from the [`../design/`](../design/) folder.
> **Status**: exercise and worked solution written.

---

## 1. Problem statement

An application must run jobs later, without blocking the user's request:

- send a reminder 24 hours before a deadline;
- regenerate a report every morning;
- retry a call to an external service after a failure;
- delete data that has reached its expiration;
- recompute a ranking every five minutes;
- catch up on missed jobs after a shutdown.

We want a **scheduled job queue** that:

- accepts a job with an execution date;
- runs each job at least once;
- resumes a job if a worker dies;
- retries temporary failures with an increasing delay;
- places permanent failures in a separate queue;
- handles recurring jobs (every hour, every day);
- does not double a job when the producer retries;
- stays understandable and observable by the team.

**Out of scope**: complex workflow orchestrator, execution of arbitrary
user-provided code, continuous event stream processing.

A job is a **named unit of work** with bounded data, not a full program sent by a
client.

---

## 2. Questions to ask yourself (01 and 02)

### 01 — Preliminary study

| Question | Why it matters |
|---|---|
| Which jobs are one-off, which are recurring? | The model and the scheduler differ |
| What time precision is expected? | To the second, the minute, within the hour? |
| What happens if a job runs twice? | Must the processing be idempotent? |
| How long can a job take? | Sets the lease and the splitting |
| What to do after a shutdown of several hours? | Catch up, ignore, or run once |
| Who can create a job? | A service, an administrator, the user? |
| Which jobs are urgent? | Priority, separate queues |
| How long to keep the history? | Storage and audit |
| What to do with a job that always fails? | Dead-letter queue and alert |

### 02 — Minimal specifications

| Question | Example of expected answer |
|---|---|
| Mandatory function | create a job with an execution date |
| Mandatory function | run at least once, even after a restart |
| Mandatory function | retry a temporary failure with an increasing delay |
| Mandatory function | do not run a cancelled job |
| Optional function | recurring jobs with a time zone |
| Optional function | priority and per-client limit |
| Acceptance criterion | a job created with a past `run_at` runs quickly |
| Acceptance criterion | a worker killed during execution does not lose the job |
| Acceptance criterion | the same idempotency key creates only one job |
| Constraint | no job blocks the queue indefinitely |
| Constraint | the reference time is the database's, not the worker's |
| Refusal | a `sleep` in the API process to wait for the time |

---

## 3. Scale estimation

The values are **working assumptions**. They are used to set up the
calculations, not to describe a real system.

### 3.1 Assumptions

| ID | Assumption | Chosen value | How to verify it |
|---|---|---:|---|
| H-01 | Jobs created per day | 20,000,000 | count the table |
| H-02 | Peak factor | 10 | log measurement |
| H-03 | Average duration of a job | 500 ms | execution measurement |
| H-04 | Concurrency per worker | 50 | measured setting |
| H-05 | Size of a job row | 1 KB | measure the database |
| H-06 | Retention of completed jobs | 30 days | product decision |
| H-07 | Active recurring jobs | 100,000 | inventory |
| H-08 | Temporary failure rate | 1% | measurement |
| H-09 | Maximum attempts | 3 | product decision |
| H-10 | Execution lease | 30 s | p99 measurement |
| H-11 | Reservation batch per cycle | 500 | measured setting |
| H-12 | Polling interval | 100 ms | measured setting |
| H-13 | Size of an execution row | 300 bytes | measurement |
| H-14 | Retention of executions | 90 days | audit decision |

### 3.2 Average and peak throughput

```text
average throughput = 20,000,000 / 86,400
                   ≈ 231.5 jobs/s
throughput at peak = 231.5 × 10
                   ≈ 2,315 jobs/s
```

We round to **2,500 jobs/s** to size with a small margin.

### 3.3 Capacity of a worker

```text
throughput per worker = concurrency / average duration
                      = 50 / 0.5 s
                      = 100 jobs/s
workers needed = 2,500 / 100
               = 25
with failure margin = 30 workers
```

This calculation assumes that the job spends all its time working. If it waits
for an external service, the concurrency must be higher or the duration must be
split.

### 3.4 Reservation capacity in the database

With a cycle every 100 ms and a batch of 500:

```text
reservations per second = 500 / 0.1 s
                        = 5,000 jobs/s
```

The need at peak is 2,500/s. The theoretical capacity is therefore double. But
each reservation is a transaction with a lock: we must measure, because a
`SELECT ... FOR UPDATE SKIP LOCKED` on a large table can cost more than a simple
read.

### 3.5 Job storage

```text
per day = 20,000,000 × 1 KB
        = 20,000,000 KB
        = 20 GB
30 days = 20 GB × 30
        = 600 GB
with index × 1.3 ≈ 780 GB
```

### 3.6 Execution storage

```text
per day = 20,000,000 × 300 bytes
        = 6,000,000,000 bytes
        ≈ 6 GB
90 days = 6 GB × 90
        = 540 GB
```

We can archive old executions and keep only the failures. This is a retention
decision to write down.

### 3.7 Recurring jobs

For 100,000 active schedules:

```text
once per hour  = 100,000 / 3,600
               ≈ 27.8 triggers/s
once per minute = 100,000 / 60
               ≈ 1,667 triggers/s
```

The throughput of recurring jobs therefore depends entirely on the frequency. We
must measure the real distribution, not only the number of schedules.

### 3.8 Retries

```text
temporary failures per day = 20,000,000 × 1%
                           = 200,000
average retry throughput ≈ 200,000 / 86,400
                         ≈ 2.3 /s
```

With 3 attempts at most, the worst case is bounded. Without a limit, a job that
always fails can loop and saturate the queue.

### 3.9 What to measure next

| Measurement | Why |
|---|---|
| latency between `run_at` and start | respect for the schedule |
| queue depth | detect a delay |
| age of the oldest job | alert before the outage |
| duration p50, p95, p99 per type | tune the lease |
| failure rate per type | fix or alert |
| number of jobs expired by lease | workers too slow |
| number of retries | size |
| jobs in the dead-letter queue | human action needed |
| drift between scheduled and actual time | clock or load problem |

---

## 4. API

### 4.1 Create a job

```http
POST /v1/jobs
Authorization: Bearer <service token>
Idempotency-Key: reminder-123-2026-12-06
Content-Type: application/json

{
  "type": "reminder.due",
  "donnees": {
    "emprunt_id": "456"
  },
  "run_at": "2026-12-06T08:00:00Z",
  "priorite": 5,
  "essais_max": 3
}
```

Response:

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "job_id": "j_01J...",
  "statut": "en_attente",
  "run_at": "2026-12-06T08:00:00Z"
}
```

We can also give `delay_seconds` instead of `run_at`. In that case, the server
computes the date with the database time.

### 4.2 Routes

| Method | Route | Role | Codes |
|---|---|---|---|
| `POST` | `/v1/jobs` | create a job | `201`, `409`, `422` |
| `GET` | `/v1/jobs/{id}` | read the state | `200`, `404` |
| `DELETE` | `/v1/jobs/{id}` | cancel before execution | `202`, `409` |
| `POST` | `/v1/jobs/{id}/relance` | relaunch a failed job | `202`, `409` |
| `GET` | `/v1/jobs?statut=echec` | list failures | `200` |
| `POST` | `/v1/schedules` | create a schedule | `201`, `409`, `422` |
| `GET` | `/v1/schedules/{id}` | read a schedule | `200`, `404` |
| `PATCH` | `/v1/schedules/{id}` | modify or disable | `200`, `404` |
| `DELETE` | `/v1/schedules/{id}` | delete | `204`, `404` |
| `GET` | `/v1/dlq` | list the dead-letter queue | `200` |
| `POST` | `/v1/dlq/{id}/remettre` | put back in the queue | `202`, `409` |

### 4.3 Recurring job

```http
POST /v1/schedules
Content-Type: application/json

{
  "nom": "daily-report",
  "regle": "FREQ=DAILY;BYHOUR=6;BYMINUTE=0",
  "fuseau": "UTC",
  "type": "report.daily",
  "donnees": {}
}
```

The rule follows the RRULE format of RFC 5545. A classic cron may be enough for
simple cases, but RRULE expresses "the last business day of the month" or "every
two weeks" better.

### 4.4 State of a job

```json
{
  "job_id": "j_01J...",
  "type": "reminder.due",
  "statut": "echec_temporaire",
  "tentatives": 1,
  "essais_max": 3,
  "prochaine_tentative": "2026-12-06T08:01:00Z",
  "derniere_erreur": "provider_timeout"
}
```

### 4.5 Cancellation

A cancellation is possible only if the job has not started. If it is running, we
respond `409` and let the processing finish, or we ask the handler to stop through
a cooperative flag. We do not kill a worker at random in the middle of a write.

---

## 5. Data model

### 5.1 Jobs

```sql
CREATE TABLE jobs (
  id              uuid PRIMARY KEY,
  type            text NOT NULL,
  donnees         jsonb NOT NULL DEFAULT '{}',
  statut          text NOT NULL DEFAULT 'en_attente'
                  CHECK (statut IN ('en_attente', 'en_cours', 'reussi',
                                    'echec_temporaire', 'echec_definitif',
                                    'annule')),
  run_at          timestamptz NOT NULL,
  priorite        smallint NOT NULL DEFAULT 0,
  tentatives      integer NOT NULL DEFAULT 0,
  essais_max      integer NOT NULL DEFAULT 3,
  cle_idempotence text,
  bail_jusqu_a    timestamptz,
  verrou_par      text,
  derniere_erreur text,
  cree_le         timestamptz NOT NULL DEFAULT now(),
  modifie_le      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (cle_idempotence)
);

CREATE INDEX jobs_a_executer_idx
  ON jobs (run_at, priorite DESC)
  WHERE statut IN ('en_attente', 'echec_temporaire');
CREATE INDEX jobs_statut_idx ON jobs (statut);
CREATE INDEX jobs_bail_idx ON jobs (bail_jusqu_a)
  WHERE statut = 'en_cours';
```

The partial index on the jobs to run is important: the table can contain millions
of completed jobs, but the worker reads only the useful rows.

### 5.2 Atomic reservation

```sql
WITH candidates AS (
  SELECT id
  FROM jobs
  WHERE statut IN ('en_attente', 'echec_temporaire')
    AND run_at <= now()
  ORDER BY priorite DESC, run_at
  FOR UPDATE SKIP LOCKED
  LIMIT 500
)
UPDATE jobs
SET statut = 'en_cours',
    tentatives = tentatives + 1,
    verrou_par = $1,
    bail_jusqu_a = now() + interval '30 seconds',
    modifie_le = now()
FROM candidates
WHERE jobs.id = candidates.id
RETURNING jobs.*;
```

`SKIP LOCKED` lets several workers reserve different rows without blocking each
other. This is the heart of a queue in a relational database.

### 5.3 Executions

```sql
CREATE TABLE job_runs (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  job_id      uuid NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  tentative   integer NOT NULL,
  debut       timestamptz NOT NULL DEFAULT now(),
  fin         timestamptz,
  statut      text NOT NULL CHECK (statut IN ('en_cours', 'reussi', 'echec')),
  erreur      text,
  worker      text
);

CREATE INDEX job_runs_job_idx ON job_runs (job_id, tentative);
```

This table is used for audit and diagnosis. It must not contain secrets or
unnecessary personal data.

### 5.4 Schedules

```sql
CREATE TABLE schedules (
  id           uuid PRIMARY KEY,
  nom          text NOT NULL,
  regle        text NOT NULL,
  fuseau       text NOT NULL DEFAULT 'UTC',
  type         text NOT NULL,
  donnees      jsonb NOT NULL DEFAULT '{}',
  actif        boolean NOT NULL DEFAULT true,
  prochain_run timestamptz NOT NULL,
  dernier_run  timestamptz,
  rattrapage   text NOT NULL DEFAULT 'une_fois'
               CHECK (rattrapage IN ('ignorer', 'une_fois', 'toutes')),
  cree_le      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX schedules_prochain_run_idx
  ON schedules (prochain_run)
  WHERE actif = true;
```

### 5.5 Outbox

```sql
CREATE TABLE outbox_jobs (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  job_id     uuid NOT NULL,
  cree_le    timestamptz NOT NULL DEFAULT now(),
  traite_le  timestamptz
);
```

If a job is created in the same transaction as a business write, the outbox row
guarantees that the job will be published even if the process goes down just
after the commit.

---

## 6. Architecture diagram

```mermaid
flowchart LR
    P["Business service"] -->|"POST /v1/jobs"| API["Jobs API"]
    API -->|"transaction"| PG[("PostgreSQL<br/>jobs + outbox")]
    SCH["Scheduler<br/>schedules"] -->|"creates jobs"| PG
    PG -->|"outbox relay"| Q["Execution queue"]
    Q --> W1["Worker 1"]
    Q --> W2["Worker 2"]
    Q --> W3["Worker 3"]
    W1 -->|"result"| PG
    W2 -->|"result"| PG
    W3 -->|"result"| PG
    PG -->|"permanent failure"| DLQ["Dead-letter queue"]
    DLQ -->|"manual requeue"| Q
    MON["Dashboards<br/>and alerts"] -.-> PG
    MON -.-> Q
```

### 6.1 Two possible architectures

**Small volume: PostgreSQL is enough.** The `jobs` table is the queue. Workers
reserve with `FOR UPDATE SKIP LOCKED`. We keep a single system to operate, a
single backup, a single transaction. That is the choice proposed at first.

**High volume: a specialized broker.** Redis, SQS, or another broker absorb the
throughput and handle the delays. PostgreSQL keeps the business state and the
outbox. We add a building block when measurement shows that the database is no
longer enough, not before.

### 6.2 Path of a one-off job

1. The service writes the job and an outbox row in its transaction.
2. The relay reads the outbox and pushes the job into the queue.
3. A worker reserves the job, with a 30-second lease.
4. It runs the handler, then writes the result and removes the lease.
5. If the worker dies, the lease expires and another worker resumes the job.
6. On a temporary failure, the job comes back with a future date.
7. After the last attempt, it becomes a permanent failure and goes to the
   dead-letter queue.

### 6.3 Path of a recurring job

1. The scheduler reads the schedules whose `prochain_run` has passed.
2. It creates a job with a stable idempotency key, for example
   `daily-report:2026-12-06`.
3. It computes the next `prochain_run` and writes it in the same transaction.
4. If two schedulers run, the idempotency key and a lock prevent the duplicate.
5. After a shutdown, the catch-up policy decides: ignore, run once, or run all
   missed occurrences.

### 6.4 Clock and time zones

We use the database time to decide that a job is due. Workers may have a slightly
different clock; a job must not run early because a worker is two seconds ahead.
Recurring rules store a time zone explicitly. The switch to daylight saving time
can create an hour that does not exist or that exists twice: a dedicated test
case is needed.

---

## 7. Choices and trade-offs

### 7.1 Database or broker

| Topic | PostgreSQL + `SKIP LOCKED` | Broker (Redis, SQS) |
|---|---|---|
| Setup | simple, already there | new building block |
| Transaction with the business code | yes | no, hence the outbox |
| Throughput | good up to a point | very high |
| Long delays | index on `run_at` | native feature |
| Observation | SQL | broker tools |
| Operations | one backup | one more backup |
| Risk | table that grows | double write |

Proposed choice: **start with PostgreSQL**, then add a broker when measurement
shows that the database is the bottleneck. This is the "smallest building block
first" method.

### 7.2 Polling or notification

| Topic | Polling | Notification (push) |
|---|---|---|
| Latency | depends on the interval | low |
| Load | regular queries even without work | on demand |
| Complexity | low | connection to maintain |
| Failure | the worker retries | reconnection to handle |

Proposed choice: polling at first, with a short interval and a suitable index. A
broker brings notification when the volume justifies it.

### 7.3 At least once or exactly once

As for notifications, we choose **at least once** and make the handler
idempotent. A worker can die after performing the side effect but before writing
"success". The job will be resumed. The handler must therefore:

- check whether the effect has already happened;
- use an idempotency key for the external call;
- write the result in a transaction;
- tolerate a duplicate without producing a double effect.

### 7.4 Priority

A high priority can starve low jobs. We bound the maximum age of a low job or
reserve a share of the capacity. A priority is not a real-time guarantee.

### 7.5 Catch-up after a shutdown

| Policy | Effect | Use |
|---|---|---|
| Ignore | we resume at the next occurrence | periodic report |
| Once | we run once, even if several are missed | synchronization |
| All | we run each missed occurrence | daily calculation |

The choice depends on the business. A missed invoice is not caught up like a
recomputed ranking.

### 7.6 Comparison of decisions

| Topic | Proposed choice | Rejected alternative | Reason |
|---|---|---|---|
| Initial queue | PostgreSQL + `SKIP LOCKED` | broker from the start | smallest building block |
| Reservation | atomic, in batches | read then update | avoid the race |
| Guarantee | at least once + idempotency | advertised exactly once | honesty |
| Lease | 30 s, extended if needed | no lease | resume after failure |
| Retry | increasing delay + jitter | immediate loop | avoid the storm |
| Permanent failure | dead-letter queue + alert | infinite retry | do not block |
| Scheduling | RRULE + time zone | cron without time zone | correct local time |
| Recurring duplicate | stable key | lock only | lock dies with the process |
| Time | database time | worker time | avoid drift |
| Catch-up | policy per type | a single rule | the business decides |

---

## 8. Security (07)

### 8.1 STRIDE threats

| Element | Threat | Response |
|---|---|---|
| API | Fake service that creates a job | authentication, permissions per type |
| Job | Injection in the data | schema per type, validation, no code |
| Worker | Execution of arbitrary code | closed handlers, no dynamic evaluation |
| Network | SSRF through a provided URL | allowlist, no user URL |
| Client | Denial of service through schedules | quota, per-client limit, priority |
| Data | Secret leak in `donnees` | forbid secrets, separate vault |
| Execution | Privilege escalation | worker with minimal permissions |
| Queue | Job replay | idempotency key, audit |
| Schedule | Unauthorized modification | administrator role, log |
| Log | Data leak | no sensitive content, bounded retention |

### 8.2 Sensitive points

- **Arbitrary code**: a job contains a `type` and data, not a script. The worker
  maps the `type` to a known handler. Otherwise, the queue becomes a way to run
  code on the server.
- **SSRF**: if a job fetches a URL, the URL must not allow reaching the internal
  network. We use a domain allowlist and block private addresses.
- **Permissions**: a worker that deletes data does not need administrator
  permissions. We separate roles by job type.
- **Secrets**: we do not put a password, key, or token in `donnees`. The handler
  reads the secret from the vault at execution time.
- **Quota**: a client must not be able to create a million jobs. We limit per
  client, per type, and per period.
- **Cancellation**: a cancelled job must not run. The check is done at
  reservation time and, if possible, just before the side effect.
- **Audit**: we keep who created, modified, cancelled, or relaunched a job.
  Sensitive data is masked.
- **Privacy**: jobs often contain identifiers and addresses. We write the
  retention period and purge personal data after the useful period.
- **Supply chain**: worker handlers and dependencies are updated and verified. A
  compromised worker can do a lot of damage.

### 8.3 Negative tests

| Test | Expected result |
|---|---|
| Two workers reserve at the same time | no job reserved twice |
| Worker killed during the job | resume after the lease |
| Job cancelled just before execution | not run |
| Same idempotency key twice | a single job |
| Duplicate schedule | a single occurrence |
| Job with an unknown type | refused, dead-letter queue, alert |
| Internal URL in the data | refused |
| `run_at` in the past | run quickly |
| Job that fails 3 times | permanent failure, dead-letter queue |
| Saturated queue | alert, no silent loss |
| Time change | dedicated test case |
| Worker with a clock ahead | no early execution |

---

## 9. Link with our code

No public Atlas code implements a durable queue yet. We therefore describe a
scheduled job and a batch send, as an example, to compare what exists and what
is missing.

| Topic | What we observe |
|---|---|
| Schedule | a daily cron at 6 a.m. |
| Scheduled route | a `GET` called by the scheduler |
| Job secret | a dedicated secret in the configuration |
| Catch-up | a reconciliation function for recent sales |
| Batch send | a dedicated send function |
| Batch size | a batch of 5 messages |

What this code does well:

- the job is triggered by an external scheduler, not by a `setInterval` in the
  application;
- the route is protected by a secret;
- the work is bounded by a batch;
- the result is recorded.

What is missing for a real scheduled job queue:

- a durable queue for one-off jobs with a date;
- an atomic reservation and a lease;
- retries with an increasing delay;
- a dead-letter queue;
- an idempotency key for occurrences;
- a catch-up policy after a shutdown;
- a dashboard for depth and age.

The exercise does not replace the existing scheduled job. It shows how to move
from a simple external cron to a queue that accepts dates, resumes after a
failure, and monitors itself.

---

## 10. Solution

### 10.1 Answer in ten points

1. **Need**: run jobs later, at least once, with recovery, retry, and a
   dead-letter queue.
2. **Scale**: 20,000,000 jobs per day, 231.5/s on average, 2,500/s at peak.
3. **Capacity**: 50 simultaneous jobs and 500 ms per job give 100/s per worker, so
   25 workers, and 30 with a margin.
4. **Reservation**: `FOR UPDATE SKIP LOCKED`, in batches of 500, every 100 ms, or
   a theoretical capacity of 5,000/s.
5. **Storage**: 20 GB of jobs per day, 600 GB over 30 days, about 780 GB with
   indexes. Executions add 6 GB per day.
6. **Guarantee**: at least once, idempotent handler, idempotency key.
7. **Recovery**: 30-second lease, extended by the worker; expired lease, job
   resumed by another.
8. **Retry**: increasing delay with jitter, bounded number of attempts,
   dead-letter queue for permanent failures.
9. **Recurring**: RRULE with a time zone, stable key per occurrence, catch-up
   policy per type.
10. **Security and measurement**: closed handlers, no secret in the data, quotas,
    audit, queue depth, age, latency, failure rate.

### 10.2 What sets a good answer apart

- It writes the atomic reservation, not only "a worker takes the job".
- It distinguishes the lease from the job duration.
- It explains why "exactly once" is not an honest promise.
- It handles the case of a worker killed at the wrong moment.
- It separates the scheduler from the workers.
- It chooses a concrete catch-up policy.
- It names the cost of a queue in the database and when to add a broker.

### 10.3 Common mistakes

| Mistake | Correction |
|---|---|
| `sleep` in the API | store the date and return |
| `SELECT` then `UPDATE` without a lock | `FOR UPDATE SKIP LOCKED` |
| No lease | a job stays `en_cours` forever |
| Infinite retry | attempt limit and dead-letter queue |
| Retry without delay | increasing delay and jitter |
| Non-idempotent job | key and effect check |
| A single queue without priority | separate or bound low jobs |
| Scheduler running on each instance without a lock | idempotency key and lock |
| Cron without a time zone | store the time zone |
| Undecided catch-up | policy per type |
| Secret in `donnees` | read the secret at execution time |
| Job type provided by the client executed as-is | closed handlers |
| Table that grows without a purge | archiving and partial index |

---

## 11. Three interview questions with answers

### Question 1 — How do you build a reliable queue with PostgreSQL?

**Answer.** I use a `jobs` table with a partial index on the due jobs. A worker
reserves a batch with `SELECT ... FOR UPDATE SKIP LOCKED`, then updates the rows
to `en_cours` with a lease and a worker identifier, in the same transaction.
`SKIP LOCKED` lets several workers take different rows without blocking each
other. If the worker dies, the lease expires and another worker resumes the job.
I also keep an executions table for diagnosis. I choose this solution at first
because it uses the same database as the business code, so the job can be created
in the same transaction. When measurement shows that the database is the
bottleneck, I add a broker and an outbox.

### Question 2 — How do you handle recurring jobs and duplicates?

**Answer.** The scheduler reads the due schedules and creates a job with a stable
idempotency key, for example the schedule name and the occurrence date. The
uniqueness constraint prevents two schedulers from creating the same occurrence.
I compute and write the next `run_at` in the same transaction as the creation. If
several instances run, I add a database lock, but I do not rely on it alone: the
lock dies if the process dies, whereas the idempotency key remains. For catch-up,
I choose per type: ignore, run once, or run all missed occurrences.

### Question 3 — What happens if a job runs twice?

**Answer.** I assume it can happen, because I promise "at least once". The
handler must be idempotent: it checks whether the effect has already happened, it
uses an idempotency key for external calls, and it writes the result and the end
of the job in a transaction. If the job sends an email, the deduplication key
avoids the duplicate. If it debits an account, the key or a uniqueness constraint
prevents the double debit. If it is not idempotent and cannot become so, I split
it or change the business. I prefer a job that can be replayed safely to an
exactly-once promise that the system cannot keep.

---

## 12. Readings (links checked on December 5, 2026)

| Source | Link | Why read it |
|---|---|---|
| PostgreSQL — SELECT | <https://www.postgresql.org/docs/current/sql-select.html> | `FOR UPDATE SKIP LOCKED` |
| PostgreSQL — Explicit Locking | <https://www.postgresql.org/docs/current/explicit-locking.html> | row locks |
| PostgreSQL — Date/Time Functions | <https://www.postgresql.org/docs/current/functions-datetime.html> | time, intervals, time zones |
| Redis — Sorted Sets | <https://redis.io/docs/latest/develop/data-types/sorted-sets/> | delay queue |
| Redis — Streams | <https://redis.io/docs/latest/develop/data-types/streams/> | queue with acknowledgment |
| Redis — ZADD | <https://redis.io/docs/latest/commands/zadd/> | add a dated job |
| BullMQ | <https://docs.bullmq.io/> | queue and workers |
| BullMQ — Retrying failing jobs | <https://docs.bullmq.io/guide/retrying-failing-jobs> | retries and delays |
| BullMQ — Repeatable jobs | <https://docs.bullmq.io/guide/jobs/repeatable> | recurring jobs |
| Celery | <https://docs.celeryq.dev/en/stable/> | another queue model |
| Kubernetes — CronJob | <https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/> | scheduling in a cluster |
| Amazon EventBridge Scheduler | <https://docs.aws.amazon.com/scheduler/latest/UserGuide/what-is-scheduler.html> | managed scheduling |
| Cloudflare — Cron Triggers | <https://developers.cloudflare.com/workers/configuration/cron-triggers/> | serverless scheduling |
| Amazon SQS — Visibility timeout | <https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html> | lease and recovery |
| Amazon SQS — Dead-letter queues | <https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html> | dead-letter queue |
| Microservices.io — Transactional outbox | <https://microservices.io/patterns/data/transactional-outbox.html> | create the job without losing |
| RFC 5545 — iCalendar | <https://www.rfc-editor.org/rfc/rfc5545.html> | recurrence rules |
| RFC 3339 — Date and Time | <https://www.rfc-editor.org/rfc/rfc3339.html> | timestamp format |
| Google SRE — Handling overload | <https://sre.google/sre-book/handling-overload/> | overload and rejection |
| Awesome System Design Resources | <https://github.com/ashishps1/awesome-system-design-resources> | index of ideas, no copying |

<!-- parcours-nav-footer:start -->
---

**Previous step:** [05 — Notification service](05-notification-service.md) · **Next step:** [07 — Payment](07-payment.md)
<!-- parcours-nav-footer:end -->
