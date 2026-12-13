# ADR-0003 — Configuration per environment and startup validation

- **Status**: proposed, to be validated by the decision-maker
- **Date**: 2026-12-06
- **Deciders**: you
- **Superseded by**: none
- **Carried over from**: none

## Context

Since B02, the code reads `process.env.DATABASE_URL` directly. Since B05, the
cookie reads `process.env.NODE_ENV`. These accesses work, but they raise three
problems:

1. a missing variable produces a late error, sometimes on the first SQL call,
   with a message that does not say what to fix;
2. default values are scattered and untested;
3. there is no single rule for choosing a `.env` file based on the environment.

B08 must make configuration readable, validated and safe, without changing the
API behavior or the security decisions of B05.

## Decision

Use **`@nestjs/config@12.1.1`** with:

- `ConfigModule.forRoot({ isGlobal: true })`;
- a file order of `.env.<environment>.local`, `.env.<environment>`, `.env.local`,
  `.env`;
- a `validate` function that applies a `class-validator` schema and throws an
  error if a required variable is missing or a value is invalid;
- a typed configuration per domain (`application`, `baseDeDonnees`) loaded by a
  `configuration()` factory;
- safe default values: `NODE_ENV=development`, `PORT=3000`,
  `DATABASE_LOGGING=false`, and **no** default value for `DATABASE_URL`;
- an `.env.example` file as the only versioned environment file.

This choice is **proposed, to be validated by the decision-maker**. It may be replaced by a new
ADR if the project's constraints change.

## Alternatives considered

### 1. Keep `process.env` directly — not retained

**Strengths**

- no new dependency;
- immediate reads, without abstraction.

**Why it is not retained**

- no centralized validation;
- no testable default values;
- variable names scatter across all modules;
- it is easy to forget a required variable.

### 2. Use Joi for the schema — not retained for B08

**Strengths**

- highly readable declarative schema;
- customizable messages;
- documented integration with `@nestjs/config`.

**Why it is not retained**

- Joi adds one more dependency;
- `class-validator` has already been present since B03 for DTOs;
- the chapter wants to show that a schema can be built with an already-known
  tool, without hiding the concept behind a new package.

A project that prefers Joi can replace the `validate` function without touching
the rest of the code: that is the benefit of isolating the schema in
`src/config/environnement.ts`.

### 3. An external secrets manager — deferred to B12

Vault, AWS Secrets Manager or Parameter Store are good solutions in production.
They require infrastructure, authentication and a rotation procedure that have
no place in a local configuration chapter. B08 prepares the ground: the code
already reads environment variables, so a manager will be able to inject them
without changing the modules.

## Consequences

### Positive

- a missing variable stops startup with a precise message;
- default values are centralized and tested;
- the code reads typed keys, not scattered strings;
- real `.env` files stay out of Git;
- CI and the host can provide values via `process.env`.

### Negative

- `@nestjs/config` is an additional dependency;
- validation runs when `AppModule` loads, which requires a preparation file in
  the integration and e2e tests;
- an environment variable already defined wins over the `.env` file, which can
  be surprising at first;
- security thresholds are not configurable: this is intentional.

### Actions

1. B08 adds `@nestjs/config@12.1.1`.
2. B08 adds `src/config/environnement.ts`, `configuration.ts` and their tests.
3. B08 wires `ConfigModule` in `AppModule`, `ConfigService` in `main.ts` and
   `BaseDeDonneesModule`.
4. B08 adds `test/setup-environnement.ts` for the suites that import `AppModule`.
5. B12 will choose how to provide secrets in production and document rotation.

## References

Consulted on December 6, 2026.

- NestJS — Configuration: <https://docs.nestjs.com/techniques/configuration>
- nestjs/config — Configuration module for Nest framework (node.js):
  <https://github.com/nestjs/config>
- The Twelve-Factor App — III. Config: <https://12factor.net/config>
- OWASP — Secrets Management Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html>
