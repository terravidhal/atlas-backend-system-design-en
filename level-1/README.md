# Level 1 — The `atlas-core` golden thread

> **Status**: in preparation. This level is not published yet. Step 0 is
> measured; step 1 has a first published result (health check too strict, E1)
> and a measured but unproven attempt at a health check too lenient (E2), to be
> redone. The rest of its failures is in progress. The following steps will be
> added one by one, when they are measured.

Level 1 takes the same application as level 0 and makes it grow. The project does
not change: `atlas-core/` remains the golden thread. We only add the smallest
building block that fixes a measured bottleneck, then measure again.

## Goal

At the end of level 1, you know how to:

- instrument an API to find where the time goes;
- reduce a measured authorization cost without breaking security;
- place a load balancer and make the service stateless;
- add a cache, replicas, object storage, a durable queue;
- partition, then shard when the measurement justifies it;
- split into services only when the modular monolith is no longer enough;
- deploy on Kubernetes and simulate a multi-region setup;
- stabilize the system with SLOs and a game day.

## What is already proven

Step 0 is measured. Level 0 does not keep its results; the detail is in
[00-step-0-one-machine.md](00-step-0-one-machine.md). Step 1 is **in progress**:
its first published result is the **health check that is too strict** (E1), and
it also contains the **attempt with a health check that is too lenient** (E2),
measured but not proven and to be re-measured, detailed in
[01-load-balancer-and-stateless-service.md](01-load-balancer-and-stateless-service.md)
and summarized in [measurements.md](measurements.md).
We can already claim, with the published numbers:

- the campaign loaded **100,000 tasks** and **10,000 users** and pushed the load
  up to **500 virtual users**;
- the **PostgreSQL pool** is the first saturated ceiling: it saturates at **300
  VU** (10 active connections, up to 33 waiting);
- at **500 VU**, raising the pool from 10 to 20 connections drops the p95 from
  **291 ms to 47 ms**, without saturating the CPU.

- in E1, an API instance that answers `200` in 416 ms and that Docker sees
  healthy is removed from the pool by a check that is too strict (100 ms):
  **0 sessions** served by that instance, **52,886** requests on the other one
  (100 %), p95 **386.57 ms** and **30 `429`** at login (0.057 %).
- in E2, an attempt with a too-lenient probe and a `SIGKILL` showed that a
  killed instance can receive traffic for about **12 s** (**428 failures,
  0.946 %**, **805 `503` + 1 `502`**) before being removed by Docker's DNS
  resolver and not by the probe. This is **not** a proof of the too-lenient
  probe: E2 remains to be measured.

These numbers are dated measurements, not targets. They do not yet prove the
rest of step 1 or steps 2 to 10.

## The eleven steps (0 to 10)

The complete curriculum describes each step in its section 3:
[curriculum/CURRICULUM.md](../curriculum/CURRICULUM.md).

| Step | Topic | State |
|---:|---|---|
| 0 | A single machine | documented in [00-step-0-one-machine.md](00-step-0-one-machine.md) |
| 1 | Load balancer and stateless service | in progress — health check too strict (E1) and E2 attempt (too-lenient probe) not proven, to be redone, in [01-load-balancer-and-stateless-service.md](01-load-balancer-and-stateless-service.md); other failures coming |
| 2 | Cache | coming |
| 3 | Read replicas | coming |
| 4 | Object storage and CDN | coming |
| 5 | Queues, outbox and DLQ | coming |
| 6 | Partitioning, then sharding | coming |
| 7 | Microservices | coming |
| 8 | Kubernetes | coming |
| 9 | Simulated multi-region | coming |
| 10 | Stabilization | coming |

## Exit gate

Level 1 is passed when:

- every building block is justified by a before/after measurement;
- the code compiles and the tests pass;
- the SLOs are defined and held on a reproducible scenario;
- a game day has verified the main failures;
- the documents are clear enough to be replayed without oral explanation.

## Where the code is

The golden-thread code is in [atlas-core/](../atlas-core/README.md). The level 0
chapters remain the reference for the foundations; level 1 documents what changes
from step 0 onward.

## What this level is not

It is not a catalog of technologies to install. No building block comes in
without a measurement that shows the bottleneck it fixes. A level "in
preparation" does not promise a publication date.
