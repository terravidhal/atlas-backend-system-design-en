# ADR-0003 — RFC 9457 errors and correlated JSON logs

- **Status**: accepted
- **Date**: 2026-12-08
- **Decision maker**: you
- **Superseded by**: —

## Context

An API without a stable error contract breaks its clients. An API without
correlated logs makes support impossible: you do not know which log line
corresponds to which request.

## Decision

1. **Errors**: a global filter always returns `application/problem+json`
   compliant with RFC 9457 (`type`, `title`, `status`, `detail`, `instance`,
   plus `errors` for validation). An unknown error becomes a neutral `500`; the
   detail stays in the logs.
2. **Logs**: a middleware assigns an `X-Request-Id` (incoming if it is sound,
   otherwise generated), returns it to the client, and writes one JSON line per
   request with `method`, `path`, `status`, `durationMs` and `requestId`.
3. **Prohibited**: never a request body, an authorization header, a cookie or a
   password in the logs.

## Alternatives considered

1. **Home-grown error format** — rejected: every client would have to learn one
   more format, and errors would change from one route to another.
2. **Text logs** — rejected: hard to aggregate and correlate.
3. **Log everything for debugging** — rejected: a log must not become a leak of
   personal data or tokens.

## Consequences

- **Positive**: a single error format, usable logs, a request traceable
  end-to-end by its identifier.
- **Negative**: a little shared code to maintain; metrics and traces will have
  to be added later, because logs are not enough.
- **Exit conditions**: none planned; the format and correlation are
  foundations.
