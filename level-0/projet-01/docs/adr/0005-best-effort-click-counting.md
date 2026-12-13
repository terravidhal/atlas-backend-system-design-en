# ADR-0005 — Synchronous, append-only, best-effort click counting

- **Status**: accepted
- **Date**: 2026-11-29
- **Deciders**: you
- **Superseded by**: —

## Context

The system receives about 100,000 redirects per day. The statistics must give the total number of clicks, the first and the last click. A link can become viral and concentrate a lot of writes.

The redirect is the most important action: it must stay fast and available. Counting is analytics, not the reason for the service to exist. It must not turn an analytics write failure into a redirect failure.

Project 1 has no message queue and no cache. These building blocks will come later, only if a measurement justifies them.

## Decision

- Every successful redirect inserts **a row in `clics`** (`lien_id`, `clique_le`).
- The insertion happens **during the request**, after reading the link and before the `302` response.
- Counting is **best-effort**: if the insertion fails, the redirect remains `302`. The failure is logged and counted in a metric.
- There is **no `total_clics` column** in `liens`. The statistics are computed with `COUNT(*)`, `MIN` and `MAX` on `clics`.
- Clicks are **append-only**: no update, no lock on the link row.

## Alternatives considered

1. **`total_clics` counter in `liens`** — rejected: each click would do an `UPDATE` on the same row. A viral link would create a hotspot and locks, and the counter could diverge from the click rows.
2. **Message queue to count asynchronously** — rejected in v1: it is an extra building block, planned for project 3. The current volume does not justify it yet.
3. **Redis counter** — rejected in v1: Redis comes in project 2. The counter would also have to be reconciled with the database.
4. **Count only in the logs** — rejected: the statistics would not be queryable with the API and would depend on the logging tool.

## Consequences

- **Positive**:
  - no contention on the link row;
  - the redirect survives a counting failure;
  - the history is complete and replayable to recompute statistics.
- **Negative**:
  - a database failure at insertion time loses clicks;
  - `COUNT(*)` can become slow on a link with several million clicks;
  - the `clics` table grows by about 36.5 million rows per year and needs a purge or an aggregation.
- **Actions**:
  - index `clics (lien_id, clique_le)` and monitor the query plan of the statistics query;
  - add a `click_insert_failed` metric in step 9;
  - plan a daily aggregation or a cache in project 7, after measurement;
  - keep 24 months of clicks, then aggregate.
