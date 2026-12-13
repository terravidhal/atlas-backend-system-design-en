# Step 0 — A single machine

> **Status**: measured, dated and reproducible result. This step is part of
> level 1, in preparation. Level 0 keeps the summary and links here.

Step 0 of level 1 loads a real dataset on a single machine: **10,000 users, 2,000
workspaces, 5,919 memberships and 100,000 tasks**, with a 70 % read / 20 % write
/ 10 % login mix. The goal is to find the first saturated ceiling before adding a
building block.

## Protocol

| Item | Value |
|---|---|
| Date | December 2026 |
| Machine | 8 processors, about 24 GiB, shared |
| Node | 24.22.1 |
| Database | PostgreSQL 18.7 |
| Data | 100,000 tasks, 10,000 users, 2,000 workspaces |
| Mix | 70 % read, 20 % write, 10 % login |

## Results

| Campaign | Load | Main result |
|---|---|---|
| Step 0 | 10 → 150 virtual users, 90 s | 7,416 requests, **0 errors**, p50 7.08 ms, p90 34.36 ms, p95 40.53 ms, max 190.24 ms, average throughput 75.8 req/s |
| Knee 150 VU | plateau at 150 VU | p95 42.2 ms, p99 82.7 ms, API CPU 1.125 core out of 2, pool at 7 active, 0 waiting |
| Knee 300 VU | plateau at 300 VU | p95 40.62 ms, p99 120.67 ms, pool 10/10 active with up to 33 waiting, API CPU 1.695 core out of 2 |
| 500 VU, pool 10 | plateau at 500 VU | throughput ≈ 467 req/s, p95 291 ms, p99 501 ms, up to 298 clients waiting on the pool |
| 500 VU, pool 20 | same load, pool 20 | throughput ≈ 492 req/s, p95 47 ms, p99 261 ms, reduced pool queue |

The "pool 20" comparison is a level 1 measurement experiment: it changed only the
pool size for the campaign. The published level 0 code keeps the default setting.

## What this says

- at 150 VU, nothing is saturated: the API stays at 56 % of its cgroup, the pool
  has free slots;
- at 300 VU, the **PostgreSQL pool** is the first saturated ceiling: 10/10 active
  connections and up to 33 clients waiting;
- at 500 VU, the pool queue carries the p95; going from 10 to 20 connections
  drops the p95 from 291 to 47 ms, without saturating the CPU;
- on the plateau seconds covered by a full access log, the server-side p95 stays
  around **74 ms** and the p99 is carried by a one-to-two-second burst at the
  plateau entry, made of reads and writes waiting on the pool, not logins.

## Variance

Two runs of the same configuration give different percentiles: p95 47 then
84 ms, p99 261 then 138 ms. The **throughput** (about 488–492 req/s at the
plateau) and the **queue size** are, however, stable. The method lesson: you
decide on the saturated resource and the throughput, not on an isolated
percentile.

## What comes next

Step 1 will add a load balancer and a stateless service, after this measurement.
Nothing here is presented as published: level 1 is in preparation.
