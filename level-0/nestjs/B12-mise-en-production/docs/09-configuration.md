# Configuration by environment — notes from chapter B08

> This document complements `GUIDE.md`. It explains why configuration leaves the
> code, how to choose an `.env` file, how to validate the variables at startup
> and how to prevent a secret from reaching Git.

## 1. Why separate configuration from code

An application needs values that change from one machine to another:

- the database address;
- the HTTP port;
- the activation of SQL logs;
- the credentials of an external service.

These values are not business rules. If we write them in the code, we must
modify the code to switch environments, rebuild the image and risk shipping a
development address to production.

The Twelve-Factor App summarizes the rule: **store the configuration in the
environment**. The code becomes identical everywhere; only the variables change.
A good test: the repository could be public without any secret being exposed.

## 2. Three environments, not thirty

B08 accepts exactly three values for `NODE_ENV`:

| Value | Use |
|---|---|
| `development` | development machine, local values, comfortable logs |
| `test` | automated tests, disposable database, no real data |
| `production` | real server, secrets provided by the host |

An unknown value (`dev`, `staging`, `recette`) is refused. It is not a definitive
limit: it is a training choice so that each environment has a predictable
behavior. Adding `staging` later will require a line in `ENVIRONNEMENTS`, a test
and an explicit decision.

A missing `NODE_ENV` counts as `development`. This default is deliberate: a new
machine must not behave like production by accident.

## 3. Order of the `.env` files

For a given environment, the files are read in this order:

```text
.env.<environnement>.local
.env.<environnement>
.env.local
.env
```

The first file that defines a variable wins. We can therefore keep a common
`.env` and override a single setting in `.env.development.local`, without
copying the whole file.

A variable already present in `process.env` keeps its default value. This is what
allows a container or a CI to provide `DATABASE_URL` without writing a file. It
is also the reason why a test can set its URL before the application loads.

> The `.env` file and all the `.env.*` files are ignored by Git. Only
> `.env.example` is versioned. A committed secret stays in the history even
> after its removal: it must be revoked, not only erased.

## 4. A validation schema, not scattered `if`s

The schema lives in `src/config/environnement.ts`. It describes each variable
with `class-validator`:

```ts
@IsIn(ENVIRONNEMENTS)
NODE_ENV: Environnement = 'development';

@Type(() => Number)
@IsInt()
@Min(1)
@Max(65535)
PORT = 3000;

@IsString()
@IsNotEmpty()
DATABASE_URL!: string;
```

`validerEnvironnement()` applies the default values, converts the strings
(`PORT=8080` becomes the number `8080`) and gathers the errors into a readable
message. `ConfigModule.forRoot({ validate })` calls it before startup: if the
function throws an error, Nest does not start.

Why not use Joi? Joi is an excellent library, but it would add one more
dependency. `class-validator` has already been used for the DTOs since B03. The
chapter therefore shows a schema with an already-known tool, without hiding the
concept behind a new package. A project that prefers Joi can replace the
`validate` function without touching the rest of the code.

## 5. Typed configuration and `ConfigService`

After validation, the configuration is grouped by domain:

```ts
export interface Configuration {
  application: { nom: string; environnement: Environnement; port: number };
  baseDeDonnees: { url: string; logging: boolean };
}
```

The code reads `baseDeDonnees.url` instead of `process.env.DATABASE_URL`.
Advantages:

- a typo is detected by TypeScript;
- the module that needs the database does not know the exact variable name;
- the same value can be converted or computed only once;
- the tests can provide an in-memory configuration.

`ConfigService.getOrThrow('baseDeDonnees.url')` throws a clear error if the key
does not exist. We prefer `getOrThrow` to `get` for mandatory values: a silent
`undefined` often produces a bug further away.

## 6. Safe default values

A default value is not neutral. You must choose the one that fails least
dangerously:

| Variable | Default | Why |
|---|---|---|
| `NODE_ENV` | `development` | never enable production by surprise |
| `PORT` | `3000` | documented development port |
| `DATABASE_URL` | none | a URL contains credentials: no default |
| `DATABASE_LOGGING` | `false` | do not write sensitive SQL to the logs by default |

The B05 security thresholds (8-hour session, 5 attempts per 15 minutes) are
**not** environment variables. A misconfigured variable must not be able to
weaken authentication. Changing a threshold remains a code decision, reviewed
and tested.

## 7. Secrets: what is allowed and what is not

Are versioned:

- `.env.example` with variable names and manifestly fake development values
  (`POSTGRES_PASSWORD`);
- the code that reads the variables;
- the tests that use local values.

Are never versioned:

- a real `.env` file;
- a production password;
- an API key;
- a session token;
- a private certificate.

In production, the values come from the server environment or a secrets manager.
B12 takes up this rule: the Docker image contains no secret, and `docker
compose` receives the values through the environment. The choice of a secrets
manager (Vault, the host's secret manager) remains to be made before a real
deployment. The B08 rule is more modest but already useful: **the repository can
be read without any secret being exposed**.

## 8. Testing the validation

The tests in `src/config/environnement.spec.ts` need neither PostgreSQL nor
network. They call `validerEnvironnement()` with a controlled object and check:

- the refusal of a missing mandatory variable;
- the refusal of an unknown `NODE_ENV`;
- the refusal of an out-of-range port;
- the refusal of a malformed URL or a wrong protocol;
- the application of the default values;
- the conversion of strings into numbers and booleans;
- the grouping into `Configuration`.

A test that only checked the happy case would let through exactly what the
chapter wants to prevent: a startup with an incomplete configuration.

## 9. Common errors

| Symptom | Cause | Fix |
|---|---|---|
| `DATABASE_URL est obligatoire` | no `.env` and no environment variable | `cp .env.example .env` |
| `NODE_ENV invalide : "dev"` | value not accepted | write `development` |
| `PORT doit être un entier` | empty value or text | write a number between 1 and 65535 |
| `DATABASE_LOGGING doit valoir true ou false` | value `oui` or `1` | write `true` or `false` |
| `DATABASE_URL doit commencer par postgres://` | MySQL URL or SQLite file | provide a PostgreSQL URL |
| The application listens on another port | `PORT` defined in the shell | an environment variable wins over the file |
| The e2e tests fail on load | `setupFiles` missing | add `test/setup-environnement.ts` |
| `Configuration key ... does not exist` | `getOrThrow` key misspelled | check the name in `Configuration` |
| A `.env` appears in `git status` | incomplete `.gitignore` | check `.env` and `.env.*` |

## 10. Sources

Consulted on December 6, 2026.

- NestJS — Configuration: <https://docs.nestjs.com/techniques/configuration>
- nestjs/config — Configuration module for Nest framework (node.js):
  <https://github.com/nestjs/config>
- The Twelve-Factor App — III. Config: <https://12factor.net/config>
- OWASP — Secrets Management Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html>
- Node.js — Process, `process.env`: <https://nodejs.org/api/process.html#processenv>
- dotenv — Loads environment variables from .env for nodejs projects:
  <https://github.com/motdotla/dotenv>

These pages are free and were consulted for this chapter. No text from a paid
course is reproduced.
