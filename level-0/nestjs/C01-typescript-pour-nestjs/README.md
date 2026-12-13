# Bonus C01 — TypeScript useful for NestJS

This folder is a complete, self-contained TypeScript workshop. It starts from
the base and the final-code versions of **B12**, then isolates the TypeScript
that is actually needed to read and write chapters **A01 to B12**: types and
interfaces, generics, decorators and metadata, classes and injection, unions
and narrowing, utility types, strict mode, DTOs and `class-validator`.

Each concept is shown on a real excerpt from a previous chapter, with the source
file and chapter. The step-by-step guide, the file explanations, the common
errors and the corrected exercises are in [`GUIDE.md`](GUIDE.md). The citation
table is in [`docs/00-golden-thread.md`](docs/00-golden-thread.md) and the
statements are in [`EXERCISES.md`](EXERCISES.md).

## Goal

By the end of this chapter:

- you can read an interface and know that it disappears at runtime;
- you can write a generic that preserves the element type;
- you can explain a decorator, a decorator factory and a metadata entry;
- you can tell a class (an injection token) apart from an interface (no token);
- you can use `as const`, unions, type predicates and `never`;
- you can choose between `Partial`, `Pick`, `Omit`, `Readonly`, `Record`,
  `ReturnType`, `Awaited` and `Parameters`;
- you can explain what `strict` enables and why DTOs use `!`;
- you can write a `class-validator` DTO that rejects invalid input;
- you can run `tsc` in strict mode and Vitest;
- you can complete the four exercises without copy-pasting.

**Why this chapter exists.** A01 to B12 use TypeScript everywhere, but each
chapter focuses on NestJS. C01 slows down on the types that keep coming back:
the shape of a response, a pagination generic, a role decorator, an injection
token, a checked `unknown`, a validated DTO. These are not "theoretical" types:
they are the ones from code already written.

**What we do not do yet.** No front end, no HTTP server to start, no database.
We do not cover advanced conditional types, mapped types, template literal
types or TypeScript 7. We do not change any decision from 06/12.

**How to read this chapter.** The folder is already complete and runs on its
own. Read the goal and the tree, then replay the steps. The files `src/01-*` to
`src/08-*` are read in order. The four exercises are in `src/exercices/` and
their tests already pass.

## Prerequisites

- Node.js **22.22.3 or newer** (Node 26.14.0 is recommended).
- npm, provided with Node.js.
- Having completed chapter **B12**.
- No database, no Docker.

Check your version:

```bash
node --version
npm --version
```

## Quick start

### 1. Install

```bash
npm ci
```

C01 adds no dependency compared with B12: it reuses NestJS 12, TypeScript 6.0.3,
`class-validator`, `class-transformer`, `reflect-metadata`, Vitest 5.1.2 and
oxlint. The actual installation added 83 packages and reported no
vulnerability.

### 2. Check the types and the tests

```bash
npm run typecheck
npm test
```

`npm run typecheck` runs `tsc --noEmit` with `strict: true`. `npm test` runs
Vitest on the examples and the exercises.

### 3. Build and run the demo

```bash
npm run build
npm run start
```

The demo opens no port: it prints a pagination, an envelope, a normalized email,
a state label, an HTTP title, a DTO and a counter. It proves that the code from
the concepts is ordinary TypeScript, compiled to JavaScript.

### 4. Run coverage

```bash
npm run test:cov
```

The thresholds are `85 / 80 / 85 / 85`. The actual measurement from December 7,
2026 is in the "Verification" section.

## What C01 covers

| Concept | C01 file | Real extract |
|---|---|---|
| Types and interfaces | `src/01-types-interfaces/exemple.ts` | A04 `note.interface.ts`, B12 `depot-utilisateur.ts`, `depot-materiel.ts` |
| Generics | `src/02-generiques/exemple.ts` | B12 `resultat-pagine.ts`, `enveloppe-reponse.interceptor.ts` |
| Decorators and metadata | `src/03-decorateurs/exemple.ts` | A01 `sante.controller.ts`, B12 `roles.decorator.ts`, `garde-roles.ts` |
| Classes and injection | `src/04-classes-injection/exemple.ts` | A04 `depot-notes.ts`, `notes.service.ts`, `notes.module.ts` |
| Unions and narrowing | `src/05-unions-narrowing/exemple.ts` | B12 `role.ts`, `depot-materiel.ts`, `utilisateurs.service.ts`, `session.ts` |
| Utility types | `src/06-types-utilitaires/exemple.ts` | B12 `utilisateurs.controller.ts`, `utilisateur-reponse.ts`, `filtre-exceptions-http.ts` |
| Strict mode | `src/07-strict/exemple.ts` | B12 `tsconfig.json`, `utilisateurs.service.ts`, `session.ts` |
| DTOs and `class-validator` | `src/08-dto-validation/exemple.ts` | B12 `creer-utilisateur.dto.ts`, `creer-materiel.dto.ts`, `pagination.dto.ts` |

## The four exercises

| # | Exercise | Concept | Solution |
|---|---|---|---|
| 1 | Count equipment by state | unions, `Record`, type predicate | `src/exercices/01-compter-par-etat.ts` |
| 2 | Build a generic page | generics, `ResultatPagine<T>` | `src/exercices/02-page-generique.ts` |
| 3 | Recreate `@Roles` and read the metadata | decorators, `Reflect` | `src/exercices/03-roles-metadonnees.ts` |
| 4 | Write the search DTO | DTOs, `class-validator` | `src/exercices/04-dto-recherche.ts` |

The statements, constraints and hints are in [`EXERCISES.md`](EXERCISES.md). The
tests for the four solutions are run by `npm test`.

## Useful commands

| Command | What it does |
|---|---|
| `npm run typecheck` | checks the types with `tsc --noEmit` |
| `npm run lint` | analyzes `src/` with oxlint |
| `npm test` | runs the 12 test files |
| `npm run test:unit` | alias for `npm test` |
| `npm run test:cov` | tests and coverage with thresholds |
| `npm run build` | compiles `src/` into `dist/` |
| `npm run start` | runs the compiled demo |
| `npm run demo` | same as `npm run start` |
| `npm run format` | formats `src/` with Prettier |

## Structure

```text
C01-typescript-pour-nestjs/
  package.json                          exact versions and scripts
  package-lock.json                     dependency lock
  tsconfig.json                         strict, decorators, NodeNext
  tsconfig.build.json                   compilation without the specs
  vitest.config.ts                      tests and coverage
  src/
    demo.ts                             runnable demo
    01-types-interfaces/
      exemple.ts                        real interfaces from A04 and B12
      exemple.spec.ts                   tests and type checks
    02-generiques/
      exemple.ts                        ResultatPagine<T>, EnveloppeReponse<T>
      exemple.spec.ts
    03-decorateurs/
      exemple.ts                        @Roles, SetMetadata, @Controller
      exemple.spec.ts
    04-classes-injection/
      exemple.ts                        Symbol token, @Inject, Module
      exemple.spec.ts                   Test.createTestingModule and a stub
    05-unions-narrowing/
      exemple.ts                        as const, type predicate, never
      exemple.spec.ts
    06-types-utilitaires/
      exemple.ts                        Partial, Pick, Omit, Record, Awaited
      exemple.spec.ts
    07-strict/
      exemple.ts                        unknown, null, field set later
      exemple.spec.ts
    08-dto-validation/
      exemple.ts                        real DTOs from B12
      exemple.spec.ts
    exercices/
      01-compter-par-etat.ts            solution 1
      01-compter-par-etat.spec.ts
      02-page-generique.ts              solution 2
      02-page-generique.spec.ts
      03-roles-metadonnees.ts           solution 3
      03-roles-metadonnees.spec.ts
      04-dto-recherche.ts               solution 4
      04-dto-recherche.spec.ts
  docs/
    00-golden-thread.md                     concept -> file -> chapter
  EXERCISES.md                          statements and hints
  README.md                             this file
  GUIDE.md                              the step-by-step course
  LICENSE                               MIT license
```

## Versions

The versions are pinned and verified. C01 adds no package to the B12 base.

| Tool or package | Version |
|---|---|
| Node.js used for verification | `24.22.1` |
| TypeScript | `6.0.3` |
| Vitest | `5.1.2` |
| `@nestjs/common` | `12.6.3` |
| `@nestjs/core` | `12.6.3` |
| `@nestjs/testing` | `12.6.3` |
| `class-validator` | `0.15.1` |
| `class-transformer` | `0.5.1` |
| `reflect-metadata` | `0.2.2` |
| `rxjs` | `7.8.2` |
| `oxlint` | `1.96.0` |
| `oxlint-tsgolint` | `7.0.2009` |
| `prettier` | `3.10.2` |

The complete list is in [`../docs/VERSIONS.md`](../docs/VERSIONS.md).

## Verification

Commands replayed in this folder on **December 7, 2026**, with Node
**24.22.1**:

```text
npm ci               : 83 paquets ajoutés, 0 vulnérabilité
npm run lint         : OK, aucun avertissement
npm run typecheck    : OK
npm test             : 12 fichiers, 56 tests passés
npm run test:cov     : 97,58 % statements (121/124), 92,64 % branches (63/68),
                       100 % functions (54/54), 97,50 % lines (117/120)
npm run build        : OK
npm run start        : démonstration exécutée, sortie réelle ci-dessous
```

Thresholds in `vitest.config.ts`: `85 / 80 / 85 / 85`. They are met.

Actual output of `npm run start`:

```text
Page : {"page":1,"taille":2,"total":3,"nombre_pages":2}
Enveloppe : {"donnees":{"statut":"ok"},"meta":{"chemin":"/sante","methode":"GET","horodatage":"2026-12-07T08:47:59.673Z"}}
Email normalisé : camille@exemple.test
État : Bon état
Titre HTTP 503 : Service indisponible
DTO : 3 champ(s) initialisé(s)
Compteur : {"neuf":0,"bon":1,"use":0}
```

The tests cover:

- reading interfaces and the absence of the hash in the public view;
- generic pagination and envelope;
- the metadata of `@Roles`, with the method taking priority over the class;
- injecting a repository through a `Symbol` token and replacing it in a test;
- unions, exhaustive `switch` and narrowing of `unknown`;
- `Partial`, `Pick`, `Omit`, `Readonly`, `Record`, `ReturnType`, `Awaited` and
  `Parameters`;
- strict mode, including two compile errors deliberately expected by
  `@ts-expect-error`;
- the real `class-validator` DTOs from B12 and their French errors;
- the four exercises.

## Sources

Consulted on December 7, 2026.

- TypeScript — Everyday Types:
  <https://www.typescriptlang.org/docs/handbook/2/everyday-types.html>
- TypeScript — Generics:
  <https://www.typescriptlang.org/docs/handbook/2/generics.html>
- TypeScript — Decorators:
  <https://www.typescriptlang.org/docs/handbook/decorators.html>
- TypeScript — Narrowing:
  <https://www.typescriptlang.org/docs/handbook/2/narrowing.html>
- TypeScript — Utility Types:
  <https://www.typescriptlang.org/docs/handbook/utility-types.html>
- TypeScript — Classes:
  <https://www.typescriptlang.org/docs/handbook/2/classes.html>
- TypeScript — TSConfig `strict`:
  <https://www.typescriptlang.org/tsconfig/strict.html>
- NestJS — Providers: <https://docs.nestjs.com/providers>
- NestJS — Custom decorators:
  <https://docs.nestjs.com/custom-decorators>
- class-validator — README:
  <https://github.com/typestack/class-validator>
- Vitest — `expectTypeOf`: <https://vitest.dev/api/expect-typeof>

The explanations and code are original. No paid course is used.

## Decisions

- C01 starts from the final code of B12 and reuses its exact versions.
- C01 depends on neither PostgreSQL, nor Docker, nor an HTTP server.
- The excerpts from A01 to B12 are copied into `src/`, with their origin in a
  comment: the folder stays self-contained.
- `strict: true` is kept; `strictPropertyInitialization` stays `false` as in
  B12, because the DTOs are filled at runtime.
- The type tests use `expectTypeOf` and are also checked by `tsc --noEmit`.
- The decisions from 06/12 remain unchanged: Argon2id, 8-hour session,
  `HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15 minutes, RFC 9457,
  TypeORM `1.1.4`, TypeScript `6.0.3` and `synchronize: false`.

## What C01 does not do

- No front end.
- No HTTP route to start.
- No database.
- No advanced conditional type, mapped type or template literal type.
- No move to TypeScript 7.
- No change to chapters A01 to B12.

## License

MIT. See [`LICENSE`](LICENSE).
