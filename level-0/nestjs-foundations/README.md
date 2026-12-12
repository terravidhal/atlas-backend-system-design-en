# NestJS Foundations

This part of level 0 brings together the practical base: a progressive NestJS
course, system design exercises and a capstone project. The goal is not to read
everything at once, but to write code, test it and measure it.

## The NestJS from scratch course

The [`nestjs-de-zero/`](nestjs-de-zero/README.md) folder contains self-contained
chapters. Each chapter is a complete project: you can enter the folder, run
`npm ci`, read `README.md` then `GUIDE.md`, and run `npm test`.

The recommended order:

| Series | Chapters | What you learn |
|---|---|---|
| A | `A1` to `A5` | first controller, routes, validation, services, splitting into modules |
| B | `B1` to `B12` | design, PostgreSQL, users, responses, authentication, tests, configuration, relations, permissions, queries, production |
| C | `C1` and `C2` | advanced TypeScript, then a full review with a URL shortener |

Each chapter has its own CI and its own tests. You can compare your version with
the provided code, then break something on purpose to see a test fail.

## The system design exercises

The [`exercices/`](exercices/README.md) folder offers ten short, progressive
exercises: URL shortener, rate limiter, distributed cache, login system,
notifications, scheduled job queue, payment, search, activity feed, reservation
and ticketing.

For each one, start by writing the requirements, the volumes and the invariants
before choosing an architecture. The exercises do not ask you to deploy a real
infrastructure: they ask you to **justify** a choice with numbers and to name the
bottleneck.

## The capstone project

The [`projet-01/`](projet-01/README.md) folder contains a complete URL shortener,
with PostgreSQL, migrations, tests and explained architecture choices. It is the
exit project for series A: read its documentation first, then the code, then
redo it without looking.

## Local rules

- All the identifiers present in the `.env.example` files are **local test
  values**. Never reuse them elsewhere.
- A real `.env` file stays ignored by Git. Only `.env.example` is versioned.
- The integration tests use a real PostgreSQL database, not a mock.
- No dependency on an external service is needed to follow the course.

## Verify a chapter

From the chapter folder:

```bash
npm ci
npm run lint
npm run typecheck
npm test
```

If a chapter provides a `docker-compose.yml`, you can start its local database
with `docker compose up -d`, then stop it with `docker compose down -v`.
