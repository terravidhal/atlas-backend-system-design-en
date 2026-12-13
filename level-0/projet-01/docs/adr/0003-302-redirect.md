# ADR-0003 — Temporary 302 redirect rather than permanent 301

- **Status**: accepted
- **Date**: 2026-11-29
- **Deciders**: you
- **Superseded by**: —

## Context

Every opening of a short link must go through the API for three reasons: count the click, check the expiration and check the deactivation. A permanent redirect (`301` or `308`) is cached by the browser and by proxies. Once cached, it can bypass the server for weeks, and the click is no longer counted.

The project must also be able to return `410 Gone` after expiration or deletion. A permanent redirect does not allow this without cache invalidation.

## Decision

Use **`302 Found`** for the redirect, with the **`Cache-Control: no-store`** header. The response contains `Location: url_originale` and no body.

## Alternatives considered

1. **`301 Moved Permanently`** — rejected: browser and proxy cache, counting lost, expiration and deletion unreliable.
2. **`308 Permanent Redirect`** — rejected: same permanence problem, with the method preserved as well, which we do not need for a `GET`.
3. **`307 Temporary Redirect`** — possible, but `302` is the behavior expected by clients and browsers for a `GET`. `307` would be useful if the method had to be preserved on a `POST`, which is not the case here.
4. **HTML page with `meta refresh`** — rejected: worse for API clients, harder to test, and no clear HTTP semantics.

## Consequences

- **Positive**:
  - every click reaches the API and can be counted;
  - expiration and deactivation take effect immediately;
  - the contract is simple and testable with `curl -i`.
- **Negative**:
  - the server carries all the redirect traffic;
  - a future CDN would have to rely on its edge logs, not on a classic HTTP cache;
  - `302` does not tell search engines that the original link has definitely changed, which is acceptable for a shortener.
- **Actions**:
  - check `Cache-Control: no-store` in the e2e tests;
  - never replace `302` with `301` without reviewing the counting;
  - measure the redirect throughput before considering a cache.
