# C01 — TypeScript useful for NestJS

<!-- parcours-nav:start -->
> **You are here: step 38 of 47 in the path.** Block: TypeScript and review, chapter C01.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Duration**: 5 to 7 h · **Prerequisites**: B12 completed ·
> **Deliverable**: a self-contained TypeScript workshop, in strict mode, tested
> with Vitest, linking each concept to a real file from A01 to B12.

## 1. Objective

By the end of this chapter, you know how to:

- [ ] explain the difference between an interface and a class at runtime;
- [ ] read and write an interface that describes a response or a DTO;
- [ ] write a generic like `ResultatPagine<T>`;
- [ ] explain what a decorator attaches to a class or a method;
- [ ] tell a decorator apart from a guard that reads the metadata;
- [ ] explain why an interface needs a `Symbol` token and `@Inject`;
- [ ] use `as const`, a union, a type predicate and `never`;
- [ ] choose between `Partial`, `Pick`, `Omit`, `Readonly`, `Record`,
      `ReturnType`, `Awaited` and `Parameters`;
- [ ] explain what `strict` enables in B12's `tsconfig.json`;
- [ ] write a `class-validator` DTO and test it without an HTTP server;
- [ ] run `tsc --noEmit` and Vitest on the folder;
- [ ] complete the four corrected exercises.

**Why this chapter exists.** Chapters A01 to B12 write TypeScript all the time,
but each one focuses on NestJS, TypeORM or tests. A beginner can then copy
`@Inject`, `Partial` or `unknown` without understanding what the compiler
checks. C01 slows down on the types that come back in real code:

- the shape of a response (`UtilisateurVue`, `MaterielReponse`);
- pagination (`ResultatPagine<T>`);
- a role decorator (`@Roles`) and the metadata it sets;
- an injection token (`DEPOT_NOTES`);
- an `unknown` that we check before using it;
- a DTO that `class-validator` rejects at runtime.

These are not "theoretical" types. They are the ones from the files you have
already read in A01 to B12.

```mermaid
flowchart LR
    A["A01 — controller<br/>@Controller, @Get"] --> C01["C01<br/>types, generics,<br/>decorators, strict"]
    A04["A04 — service, repository<br/>@Injectable, @Inject"] --> C01
    B03["B03 — DTO<br/>class-validator"] --> C01
    B05["B05 — session<br/>unknown, narrowing"] --> C01
    B10["B10 — roles<br/>@Roles, metadata"] --> C01
    B12["B12 — final code<br/>base and versions"] --> C01
    C01 --> C02["C02 — review"]
```

**What we do not do yet.** No front end, no HTTP server, no database. We do not
cover advanced conditional types, mapped types, template literal types,
namespaces or TypeScript 7. We do not change any decision from 06/12.

**Decisions validated on December 6, 2026, kept unchanged.**

| Topic | Decision |
|---|---|
| Hashing | Argon2id |
| Session | 8-hour server-side session |
| Cookie | `HttpOnly`, `SameSite=Lax`, `Secure` in production |
| Limiting | 5 attempts per 15-minute window |
| Errors | RFC 9457, `application/problem+json` |
| ORM | TypeORM `1.1.4` |
| Compiler | TypeScript `6.0.3` |
| Schema | `synchronize: false`, versioned migrations |

**How to read this chapter.** The folder is already complete and runs on its
own. Read the objective and the tree first, then replay the steps. The files
`src/01-*` to `src/08-*` are read in order: each one takes a real excerpt from a
previous chapter, then adds one or two tests. The four exercises are in
`src/exercices/` and their corrections are tested.

**Where the starting code comes from.** C01 starts from the **final code of B12**.
It reuses its base (`package.json`, `tsconfig.json`, `vitest.config.ts`,
`oxlint`) and the useful TypeScript excerpts. It does not copy the whole B12 API,
because C01 is a types workshop without PostgreSQL: copying the complete
application would add files that the chapter does not explain. The folder stays
self-contained: no B12 file is read at runtime.

## 2. File tree

```text
C01-typescript-pour-nestjs/
  package.json                          exact versions and scripts
  package-lock.json                     dependency lock
  tsconfig.json                         strict, decorators, NodeNext
  tsconfig.build.json                   compilation without the specs
  vitest.config.ts                      tests and coverage
  .oxlintrc.json                        lint rules
  ci-locale.yml              lint, tests and build in CI
  src/
    demo.ts                             runnable demo
    01-types-interfaces/
      exemple.ts                        Note, UtilisateurVue, MaterielReponse
      exemple.spec.ts                   tests and type checks
    02-generiques/
      exemple.ts                        ResultatPagine<T>, EnveloppeReponse<T>
      exemple.spec.ts
    03-decorateurs/
      exemple.ts                        @Controller, @Roles, SetMetadata
      exemple.spec.ts
    04-classes-injection/
      exemple.ts                        Symbol token, @Inject, Module
      exemple.spec.ts                   Test.createTestingModule, stub
    05-unions-narrowing/
      exemple.ts                        as const, predicate, never, unknown
      exemple.spec.ts
    06-types-utilitaires/
      exemple.ts                        Partial, Pick, Omit, Record, Awaited
      exemple.spec.ts
    07-strict/
      exemple.ts                        null, unknown, field filled later
      exemple.spec.ts
    08-dto-validation/
      exemple.ts                        real DTOs from B12
      exemple.spec.ts
    exercices/
      01-compter-par-etat.ts            solution of exercise 1
      01-compter-par-etat.spec.ts
      02-page-generique.ts              solution of exercise 2
      02-page-generique.spec.ts
      03-roles-metadonnees.ts           solution of exercise 3
      03-roles-metadonnees.spec.ts
      04-dto-recherche.ts               solution of exercise 4
      04-dto-recherche.spec.ts
  docs/
    00-golden-thread.md                     concept -> file -> chapter
  EXERCISES.md                          statements, constraints and hints
  README.md                             quick start
  GUIDE.md                              this course
  LICENSE                               MIT license
```

Each important file is explained in section 4. If a file is not explained here,
it has no place in the chapter.

## 3. The steps — 1 commit = 1 step

### Preparation

The base accepts Node `^22.22.3`, `^24.15.0` or `>=26.0.0`. Node **26.14.0** is
recommended; the verification of this chapter used Node **24.22.1**.

```bash
node --version
npm --version
```

We start from the **final code of B12**. If you do not have it, the delivered
folder already contains the base and the excerpts. The steps below show how to
replay it cleanly, with one commit per step. If you follow the folder as is, go
directly to reading the files and to the exercises.

### Step table

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Start from B12 | base, `tsconfig`, Vitest | `npm ci` then `npm run typecheck` | `chore(c1): initialize chapter from b12` |
| 2 | Types and interfaces | `src/01-types-interfaces/` | `npx vitest run src/01-types-interfaces` | `feat(c1): add types and interfaces examples` |
| 3 | Generics | `src/02-generiques/` | `npx vitest run src/02-generiques` | `feat(c1): add generics examples` |
| 4 | Decorators and metadata | `src/03-decorateurs/` | `npx vitest run src/03-decorateurs` | `feat(c1): add decorators and metadata examples` |
| 5 | Classes and injection | `src/04-classes-injection/` | `npx vitest run src/04-classes-injection` | `feat(c1): add classes and injection examples` |
| 6 | Unions and narrowing | `src/05-unions-narrowing/` | `npx vitest run src/05-unions-narrowing` | `feat(c1): add unions and narrowing examples` |
| 7 | Utility types | `src/06-types-utilitaires/` | `npx vitest run src/06-types-utilitaires` | `feat(c1): add utility types examples` |
| 8 | Strict mode | `src/07-strict/` | `npx vitest run src/07-strict` | `feat(c1): add strict mode examples` |
| 9 | DTOs and `class-validator` | `src/08-dto-validation/` | `npx vitest run src/08-dto-validation` | `feat(c1): add dto validation examples` |
| 10 | Corrected exercises | `src/exercices/`, `EXERCISES.md` | `npm test` | `test(c1): add corrected exercises` |
| 11 | Documentation and index | `README.md`, `GUIDE.md`, `../README.md`, `../docs/VERSIONS.md` | `npm run lint && npm test && npm run build` | `docs(c1): add typescript chapter guide` |

Rules for the table:

- one step = one understandable change;
- one verification command = one observable result;
- one commit = one step, with a message in English;
- if a step breaks the project, it is split into two.

### Detail of each step

#### Step 1 — Start from B12

**Goal.** Obtain the base and the versions of the final B12 code, without
depending on PostgreSQL.

**Command.**

```bash
npm ci
npm run typecheck
```

**What changes.** The `package.json` reuses NestJS 12, TypeScript 6.0.3,
`class-validator`, `class-transformer`, `reflect-metadata`, Vitest 5.1.2 and
oxlint. C01 adds no package: it only removes the database and deployment
dependencies that a types workshop does not need.

**Verification.** `npm run typecheck` answers without error.

**Commit.**

```bash
git add C01-typescript-pour-nestjs
git commit -m "chore(c1): initialize chapter from b12"
```

#### Step 2 — Types and interfaces

**Goal.** Read the real interfaces of A04 and B12 and see what they describe.

**What changes.** `src/01-types-interfaces/exemple.ts` reuses `Note`,
`DonneesNote`, `UtilisateurVue`, `UtilisateurDetail`, `MaterielVue`,
`MaterielReponse` and `Probleme`. `exemple.spec.ts` checks that the public view
does not contain the hash.

**Verification.**

```bash
npx vitest run src/01-types-interfaces
```

**Commit.**

```bash
git add src/01-types-interfaces
git commit -m "feat(c1): add types and interfaces examples"
```

#### Step 3 — Generics

**Goal.** Understand `ResultatPagine<T>` and `EnveloppeReponse<T>`.

**What changes.** `src/02-generiques/exemple.ts` adds `paginer<T>`,
`envelopper<T>`, `premier<T>` and `indexerParId<T extends AvecId>`. The tests
prove that the element type is preserved.

**Verification.**

```bash
npx vitest run src/02-generiques
```

**Commit.**

```bash
git add src/02-generiques
git commit -m "feat(c1): add generics examples"
```

#### Step 4 — Decorators and metadata

**Goal.** See that a decorator sets data, and that a guard reads it back.

**What changes.** `src/03-decorateurs/exemple.ts` reuses `@Controller` and
`@Get` from A01, then the `@Roles` decorator from B10/B12. The test uses
`Reflector.getAllAndOverride`: the method wins over the class, the class serves
as fallback.

**Verification.**

```bash
npx vitest run src/03-decorateurs
```

**Commit.**

```bash
git add src/03-decorateurs
git commit -m "feat(c1): add decorators and metadata examples"
```

#### Step 5 — Classes and injection

**Goal.** Understand why an interface needs a token and an `@Inject`.

**What changes.** `src/04-classes-injection/exemple.ts` reuses the notes
repository from A04, its `DEPOT_NOTES` token, `NotesService` and `NotesModule`.
The test mounts a `TestingModule`, then replaces the repository with a stub.

**Verification.**

```bash
npx vitest run src/04-classes-injection
```

**Commit.**

```bash
git add src/04-classes-injection
git commit -m "feat(c1): add classes and injection examples"
```

#### Step 6 — Unions and narrowing

**Goal.** Read `Role`, `EtatMateriel`, the type predicates and an exhaustive
`switch`.

**What changes.** `src/05-unions-narrowing/exemple.ts` reuses `as const`,
`estRole`, `libelleEtat`, `estDoublonEmail(erreur: unknown)` and `sessionDe`.
The tests check narrowing and the error cases.

**Verification.**

```bash
npx vitest run src/05-unions-narrowing
```

**Commit.**

```bash
git add src/05-unions-narrowing
git commit -m "feat(c1): add unions and narrowing examples"
```

#### Step 7 — Utility types

**Goal.** Know how to choose between `Partial`, `Pick`, `Omit`, `Readonly`,
`Record`, `ReturnType`, `Awaited` and `Parameters`.

**What changes.** `src/06-types-utilitaires/exemple.ts` reuses `champsPublics`,
`TITRES`, `ChangementsMateriel` and shows the public view without the hash. The
tests check each type transformation.

**Verification.**

```bash
npx vitest run src/06-types-utilitaires
```

**Commit.**

```bash
git add src/06-types-utilitaires
git commit -m "feat(c1): add utility types examples"
```

#### Step 8 — Strict mode

**Goal.** See what `strict: true` rejects and how we handle `null`,
`undefined` and `unknown`.

**What changes.** `src/07-strict/exemple.ts` adds `emailOuRepli`,
`lireMessage`, `trouverEmail` and `ExempleChampRempliPlusTard`. The test contains
two `@ts-expect-error`: `tsc` must reject these lines.

**Verification.**

```bash
npx vitest run src/07-strict
npm run typecheck
```

**Commit.**

```bash
git add src/07-strict
git commit -m "feat(c1): add strict mode examples"
```

#### Step 9 — DTOs and `class-validator`

**Goal.** Write a DTO that actually validates input at runtime.

**What changes.** `src/08-dto-validation/exemple.ts` reuses
`CreerUtilisateurDto`, `CreerMaterielDto` and `PaginationDto` from B12. The test
uses `plainToInstance` and `validate` without an HTTP server.

**Verification.**

```bash
npx vitest run src/08-dto-validation
```

**Commit.**

```bash
git add src/08-dto-validation
git commit -m "feat(c1): add dto validation examples"
```

#### Step 10 — Corrected exercises

**Goal.** Prove the four concepts with four small exercises.

**What changes.** `src/exercices/` contains the four solutions and their tests.
`EXERCISES.md` contains the statements and the hints.

**Verification.**

```bash
npm test
```

Actual result: 12 files, 56 tests.

**Commit.**

```bash
git add src/exercices EXERCISES.md
git commit -m "test(c1): add corrected exercises"
```

#### Step 11 — Documentation and index

**Goal.** Link C01 to the path and record the versions.

**What changes.** `README.md`, `GUIDE.md`, `docs/00-golden-thread.md`;
`nestjs/README.md` marks C01 as available; `docs/VERSIONS.md` adds the C01
verification.

**Verification.**

```bash
npm run lint
npm test
npm run build
npm run typecheck
```

**Commit.**

```bash
git add README.md GUIDE.md docs ../README.md ../docs/VERSIONS.md
git commit -m "docs(c1): add typescript chapter guide"
```

## 4. File-by-file explanation

### `package.json`

**Role.** Pin the versions and define the chapter commands.

**The important lines.**

1. `"type": "module"`: the project uses ES modules, like B12. Internal imports
   end with `.js`.
2. `"engines.node"` reuses the base window: `^22.22.3 || ^24.15.0 ||
   >=26.0.0`.
3. `build` runs `tsc -p tsconfig.build.json`, not `nest build`: C01 has no Nest
   application to compile.
4. `test` runs `vitest run`.
5. `typecheck` runs `tsc --noEmit`: it is what actually checks the types,
   including the `expectTypeOf` assertions.
6. `lint` runs `oxlint --type-aware src/`.
7. No version uses `^` or `latest`.

**Remember.** A types chapter must prove two things: that the code runs (Vitest)
and that the types are correct (`tsc`).

**Trap.** Believing that Vitest checks the types. It runs the transpiled
JavaScript; `expectTypeOf` does nothing at runtime. It is `tsc --noEmit` that
reads the type assertions.

### `tsconfig.json`

**Role.** Describe the chapter's TypeScript.

**The important lines.**

1. `"module": "nodenext"` and `"moduleResolution": "nodenext"`: imports must
   include the `.js` extension, even in TypeScript. That is B12's rule.
2. `"experimentalDecorators": true`: enables the legacy decorators used by
   NestJS (`@Controller`, `@Injectable`, `@Inject`).
3. `"emitDecoratorMetadata": true`: TypeScript writes the constructor parameter
   types into `design:paramtypes` metadata. This is what Nest reads to resolve a
   class dependency.
4. `"strict": true`: enables `strictNullChecks`, `noImplicitAny`,
   `strictFunctionTypes`, etc.
5. `"strictPropertyInitialization": false`: the `class-validator` DTOs declare
   `nom!: string` and are filled after `new`. B12 disables this check for the
   same reason.
6. `"types": ["vitest/globals", "node"]`: gives `describe`, `it`, `expect`,
   `vi`, `process` and `Reflect` without an import.

**Remember.** `strict` is not just a style option: it catches forgotten `null`s,
implicitly `any` parameters and uninitialized fields.

**Trap.** Enabling `strict` without `strictPropertyInitialization: false` breaks
all DTOs that use `!`. This is not a DTO error: it is the compiler not knowing
that `ValidationPipe` will fill it.

### `tsconfig.build.json`

**Role.** Compile only the executable code.

**The important lines.**

1. `extends` reuses `tsconfig.json`.
2. `rootDir: "./src"` and `outDir: "./dist"`.
3. `exclude: ["**/*.spec.ts"]`: the tests do not go into `dist/`.
4. `"types": ["node"]`: the demo does not need the Vitest globals.

**Remember.** An executable artifact does not contain the tests.

**Trap.** Leaving `rootDir: "."` produces `dist/src/demo.js` instead of
`dist/demo.js`, and `npm start` no longer finds the file.

### `vitest.config.ts`

**Role.** Tell Vitest which files are tests and which coverage thresholds to
apply.

**The important lines.**

1. `include: ['src/**/*.spec.ts']`: each test stays next to its example.
2. `passWithNoTests: false`: a folder without tests fails, it does not pass
   silently.
3. `coverage.include: ['src/**/*.ts']` and `exclude` of the specs and
   `demo.ts`.
4. Thresholds `85 / 80 / 85 / 85`. The actual measurement is higher: 97.58 %
   statements, 92.64 % branches, 100 % functions, 97.50 % lines.

**Remember.** Coverage is a guard against a silent drop, not a percentage
contest.

**Trap.** Setting `passWithNoTests: true` hides a broken `include` path.

### `src/01-types-interfaces/exemple.ts`

**Role.** Show real interfaces from A04 and B12, and the difference between the
domain shape and the HTTP shape.

**The important lines.**

1. `interface Note` and `DonneesNote` come from A04,
   `src/notes/note.interface.ts`. `DonneesNote` contains only the fields a
   client can send.
2. `UtilisateurVue` and `UtilisateurDetail` come from B12,
   `src/utilisateurs/domain/depot-utilisateur.ts`. `extends` adds the hash in
   the internal view.
3. `MaterielVue` comes from B12, `src/catalogue/domain/depot-materiel.ts`.
   `description: string | null` is a union that says "string or absence".
4. `MaterielReponse` comes from B12, `src/catalogue/catalogue.controller.ts`.
   `creeLe` is a `Date` in the domain and an ISO `string` in the response: these
   are two different shapes.
5. `Probleme` comes from B12, `src/common/filtres/filtre-exceptions-http.ts`.
   `erreurs?` and `retry_after_secondes?` are optional.
6. `versVuePublique` copies field by field. It cannot return the hash by
   accident.
7. `versReponse` converts the date with `toISOString()`.

**Remember.** An interface is a compile-time shape. It no longer exists at
runtime: a client can send anything. That is why B03 adds DTOs.

**Trap.** Believing that an interface validates data. It validates nothing.
`UtilisateurVue` does not protect a route; `class-validator` does.

### `src/01-types-interfaces/exemple.spec.ts`

**Role.** Prove the shape and the absence of the hash.

**The important lines.**

1. `expectTypeOf(versVuePublique).parameter(0).toEqualTypeOf<UtilisateurDetail>()`
   checks the signature at compile time.
2. `expect('motDePasseHash' in vue).toBe(false)` checks the behavior at
   runtime.
3. `expectTypeOf<UtilisateurDetail>().toExtend<UtilisateurVue>()` checks
   inheritance.

**Remember.** A good type test checks a signature; a good runtime test checks a
value.

**Trap.** Writing `expectTypeOf` in a file that `tsc` does not read. Here,
`tsconfig.json` includes `src/**/*.ts`, so the tests are checked.

### `src/02-generiques/exemple.ts`

**Role.** Show `ResultatPagine<T>` and `EnveloppeReponse<T>` from B12, then two
generic functions.

**The important lines.**

1. `ResultatPagine<T>` comes from B12,
   `src/catalogue/domain/resultat-pagine.ts`. `T` is the element type.
2. `EnveloppeReponse<T>` comes from B12,
   `src/common/interception/enveloppe-reponse.interceptor.ts`. `T` is the
   content of `donnees`.
3. `paginer<T>` reuses the computation of `CatalogueService.listerMateriels`
   (B12): `Math.ceil(total / taille)`.
4. `envelopper<T>` reuses the shape of B04/B12.
5. `premier<T>(elements: readonly T[]): T | undefined` shows that a generic can
   be constrained by a read-only array.
6. `indexerParId<T extends AvecId>` shows an `extends` constraint: `T` must have
   an `id: number`. It is the same idea as TypeORM's `Repository<Materiel>`,
   which knows the entity it manipulates.

**Remember.** A generic is not for writing `any`. It is for keeping the link
between input and output.

**Trap.** `function identity<T>(x: T): T` is correct; `function
identity(x: any): any` loses the information. The second compiles, but the
caller no longer knows what it receives.

### `src/02-generiques/exemple.spec.ts`

**Role.** Prove that the element type is preserved.

**The important lines.**

1. `const page: ResultatPagine<number> = paginer(...)` checks the assignment.
2. `expectTypeOf(page.elements).toEqualTypeOf<number[]>()` checks the type.
3. `expectTypeOf(enveloppe).toEqualTypeOf<EnveloppeReponse<{ statut: string }>>()`
   checks that `T` is indeed `{ statut: string }`.
4. `expectTypeOf(premier([10, 20])).toEqualTypeOf<number | undefined>()`
   checks the possibly absent return.

**Remember.** A type test reads like a sentence: "this must have exactly this
type".

**Trap.** `toEqualTypeOf` is strict: `{ a: number }` and `{ a?: number }` are not
equal. Use `toExtend` when you only want to check that one type covers another.

### `src/03-decorateurs/exemple.ts`

**Role.** Show a Nest decorator and metadata.

**The important lines.**

1. `import 'reflect-metadata';` must run before the `class-validator`
   decorators. Without it, `Reflect.getMetadata` does not exist.
2. `@Controller('sante')` and `@Get()` come from A01,
   `src/sante/sante.controller.ts`. Nest reads these decorators to build the
   route table.
3. `ROLES_KEY = 'roles'` comes from B12,
   `src/auth/decorators/roles.decorator.ts`. The guard and the decorator must
   use the same key.
4. `Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles)` is a decorator
   factory. `@Roles('admin')` calls `Roles`, which returns the decorator that
   writes the metadata.
5. `@Roles('admin')` on `ControleurAdministration` sets a class rule.
6. `@Roles('admin', 'utilisateur')` on `lireProfil` sets a method rule.

**Remember.** A decorator does not execute the rule. It attaches data.
`GardeRoles` (B12, `src/auth/garde-roles.ts`) reads this data with
`Reflector.getAllAndOverride`.

**Trap.** Believing that `@Roles('admin')` protects the route. Without the
`GardeRoles` guard and without `@UseGuards`, the metadata is useless.

### `src/03-decorateurs/exemple.spec.ts`

**Role.** Reread the metadata the way Nest does.

**The important lines.**

1. `Reflect.getMetadata(ROLES_KEY, cible)` reads the raw value.
2. `new Reflector().getAllAndOverride<Role[]>(ROLES_KEY, [methode, classe])`
   reproduces exactly B12: the method wins, the class serves as fallback.
3. `methodeDe` accesses the method by its name to avoid oxlint's
   `unbound-method` warning.
4. The last test calls the class methods: a decorator does not change the
   behavior of an ordinary class.

**Remember.** Metadata is a value attached to a target (class, method,
property). `Reflector` is only a convenient read.

**Trap.** Reading the metadata on the wrong target. A rule set on the method is
not on the class, and vice versa. `getAllAndOverride` handles both.

### `src/04-classes-injection/exemple.ts`

**Role.** Show why injecting an interface needs a token.

**The important lines.**

1. `DEPOT_NOTES = Symbol('DEPOT_NOTES')` comes from A04,
   `src/notes/depot-notes.ts`. A `Symbol` is unique: two modules can write the
   same text without collision.
2. `interface DepotNotes` describes the contract. It does not exist at runtime.
3. `DepotNotesMemoire implements DepotNotes`: `implements` checks at compile
   time that the class respects the contract, but does not change the class
   type.
4. `NotesService` receives `@Inject(DEPOT_NOTES) private readonly depot:
   DepotNotes`. Without `@Inject`, Nest would find no token: the type is an
   interface, therefore erased.
5. `private readonly depot` is a parameter property: TypeScript creates the
   field and assigns the value.
6. `@Module({ providers: [NotesService, { provide: DEPOT_NOTES, useClass:
   DepotNotesMemoire }] })` comes from A04,
   `src/notes/notes.module.ts`. `useClass` chooses the implementation.

**Remember.** A class is an injection token; an interface is not. For an
interface, you provide an explicit token and `@Inject`.

**Trap.** Writing `constructor(private readonly depot: DepotNotes) {}` without
`@Inject`. Nest then starts with an error "Nest can't resolve dependencies".

### `src/04-classes-injection/exemple.spec.ts`

**Role.** Mount a Nest module without HTTP and replace the repository.

**The important lines.**

1. `Test.createTestingModule({ imports: [NotesModule] }).compile()` mounts
   A04's injection container.
2. `module.get(NotesService)` retrieves the instance.
3. `overrideProvider(DEPOT_NOTES).useValue(fauxDepot)` replaces the
   implementation with a stub.
4. The creation, replacement and deletion tests cover the service.
5. `expectTypeOf<DepotNotesMemoire>().toExtend<DepotNotes>()` checks the
   contract.

**Remember.** Injection lets you test the service rules without a database,
without a network and without an HTTP server.

**Trap.** Forgetting `await` before `compile()`: the module is not ready and
`get` fails.

### `src/05-unions-narrowing/exemple.ts`

**Role.** Show B12's unions and the narrowing that makes them usable.

**The important lines.**

1. `ROLES = ['utilisateur', 'admin'] as const` comes from B12,
   `src/utilisateurs/domain/role.ts`. `as const` keeps the literals.
2. `Role = (typeof ROLES)[number]` turns the array into the union
   `'utilisateur' | 'admin'`.
3. `estRole(valeur: unknown): valeur is Role` is a type predicate. After
   `if (estRole(valeur))`, the compiler knows that `valeur` is a `Role`.
4. `ETATS_MATERIEL` and `TRIS_MATERIEL` come from B12,
   `src/catalogue/domain/depot-materiel.ts`.
5. `libelleEtat` uses an exhaustive `switch`. The `default` assigns the state to
   `never`: if a state is added, the compiler rejects the file.
6. `estDoublonEmail(erreur: unknown)` comes from B12,
   `src/utilisateurs/utilisateurs.service.ts`. We check the shape before
   reading `code` and `constraint`.
7. `RequeteAuthentifiee` has a `sessionActive?` field. `sessionDe` turns this
   possibility into a guarantee, otherwise it throws a clear error.
8. `descriptionAffichable` uses `??` to replace `null`.

**Remember.** A union is not a disguised `any`. The compiler forces you to
handle each case or to check the shape before use.

**Trap.** Using `erreur.message` on an `unknown`: `tsc` rejects it. This is
intentional. Check `instanceof Error`, `typeof` or the object shape.

### `src/05-unions-narrowing/exemple.spec.ts`

**Role.** Prove the branches and the edge cases.

**The important lines.**

1. `estRole('admin')`, `estRole('superadmin')`, `estRole(42)` cover the predicate.
2. `if (estRole(valeur)) { expectTypeOf(valeur).toEqualTypeOf<Role>(); }`
   proves narrowing at compile time.
3. `libelleEtat` is tested on the three states.
4. `estDoublonEmail` is tested with a direct `code`, a nested `driverError`,
   another constraint, `null`, a string and a non-textual code.
5. `sessionDe({})` throws the expected error.

**Remember.** A narrowing is tested with at least one true case and one false
case.

**Trap.** Testing only the happy case. Shape errors are precisely what `unknown`
forces you to handle.

### `src/06-types-utilitaires/exemple.ts`

**Role.** Show the most useful type transformations.

**The important lines.**

1. `Partial<UtilisateurReponse>` comes from B12,
   `src/utilisateurs/utilisateurs.controller.ts`: `champsPublics` builds a
   partial response.
2. `ChangementsMateriel = Partial<Pick<NouveauMateriel, 'nom' | 'etat' |
   'description'>>` expresses the same idea as B12's `ChangementsMateriel`
   interface, `src/catalogue/domain/depot-materiel.ts`: only three fields are
   modifiable, and all are optional.
3. `Record<number, string>` comes from B12,
   `src/common/filtres/filtre-exceptions-http.ts`: `TITRES` associates an HTTP
   code with a title.
4. `Omit<UtilisateurReponse, 'motDePasseHash'>` removes the hash.
5. `Readonly<Pick<VuePublique, 'id' | 'email' | 'nom'>>` freezes a read view.
6. `Awaited<ReturnType<typeof chargerVue>>` unwraps a promise.
7. `Parameters<typeof rechercher>[0]` retrieves the parameter type.

**Remember.** Utility types avoid copying an interface for each variant. They
keep a link with the original shape.

**Trap.** `Omit` does not protect at runtime. If you build an object with the
hash, it is still there; it is `class-transformer` and `@Exclude` (B04) that remove
it before sending.

### `src/06-types-utilitaires/exemple.spec.ts`

**Role.** Check each type transformation.

**The important lines.**

1. `expectTypeOf(champs).toEqualTypeOf<Partial<UtilisateurReponse>>()`.
2. `expectTypeOf<ChangementsMateriel>().toEqualTypeOf<{ nom?: string; etat?:
   string; description?: string | null }>()`.
3. `expectTypeOf<VuePublique>().not.toHaveProperty('motDePasseHash')`.
4. `expectTypeOf<VueChargee>().toEqualTypeOf<UtilisateurVue>()` proves that
   `Awaited` indeed unwrapped the promise.
5. `lecture.nom = 'Autre'` is preceded by a `@ts-expect-error`: `Readonly` must
   reject the assignment.

**Remember.** `@ts-expect-error` is a proof: without the expected error, `tsc`
reports an unused directive. This is exactly the TS2578 error we encountered.

**Trap.** Putting `@ts-expect-error` on the wrong line. The directive only covers
the next line.

### `src/07-strict/exemple.ts`

**Role.** Show what `strict` rejects and how to satisfy it.

**The important lines.**

1. `UtilisateurStrict` has `email?` and `supprimeLe: Date | null`.
2. `emailOuRepli` uses `??` to handle absence.
3. `estSupprime` compares explicitly to `null`.
4. `lireMessage(erreur: unknown)` checks `instanceof Error`, then `typeof`,
   then returns a fallback. No `any`.
5. `trouverEmail` returns `string | null`: the caller must handle both cases.
6. `ExempleChampRempliPlusTard` declares `nom!: string`. It is the same pattern
   as B12's DTOs, for example `src/catalogue/dto/creer-materiel.dto.ts`.

**Remember.** `strict` moves errors from runtime to compile time. That is
earlier and cheaper.

**Trap.** Putting `!` everywhere to silence the compiler. The `!` is a promise;
if the field is not filled, the error comes back at runtime.

### `src/07-strict/exemple.spec.ts`

**Role.** Prove the strict branches.

**The important lines.**

1. `emailOuRepli` is tested with and without an email.
2. `estSupprime` is tested with `null` and a date.
3. `lireMessage` is tested with `Error`, a string and an arbitrary object;
   `expectTypeOf(lireMessage).parameter(0).toBeUnknown()` checks the signature.
4. `trouverEmail` returns `null` when the identifier is missing.
5. Two `@ts-expect-error` prove that `null` and `42` are not `string`.

**Remember.** A test can prove that a compile error exists. It is useful for a
type rule.

**Trap.** Believing that the test fails at runtime. `vitest` runs the lines and
they pass; it is `tsc` that checks the directive.

### `src/08-dto-validation/exemple.ts`

**Role.** Show the real DTOs from B12 and their decorators.

**The important lines.**

1. `import 'reflect-metadata';` must run before the `class-validator` imports.
2. `CreerUtilisateurDto` comes from B12,
   `src/utilisateurs/dto/creer-utilisateur.dto.ts`. `@Transform` normalizes
   the email before `@IsEmail`.
3. `@Length(1, 120)` and `@MinLength(12)` give the messages in French.
4. `CreerMaterielDto` comes from B12,
   `src/catalogue/dto/creer-materiel.dto.ts`. `@IsOptional` lets absence
   through; `@IsIn(['neuf', 'bon', 'use'])` closes the values.
5. `PaginationDto` comes from B12,
   `src/catalogue/dto/pagination.dto.ts`. `@Type(() => Number)` converts the URL
   text before `@IsInt`.
6. `mot_de_passe!: string`: the `!` is necessary because `strict` is active and
   the class is filled after `new`.

**Remember.** An interface disappears; a DTO remains. `ValidationPipe`
(B03/B12) reads the decorators at runtime and returns a 400 before the service.

**Trap.** Validating an object literal without `plainToInstance`. `validate`
needs an instance of the class to find the decorators. B12 does
`plainToInstance` before `validate` in its tests and `ValidationPipe` does it
for the routes.

### `src/08-dto-validation/exemple.spec.ts`

**Role.** Test the DTOs without HTTP.

**The important lines.**

1. `analyser` does `plainToInstance`, `validate`, then flattens `constraints`.
2. The first test checks the normalization of the email and the name.
3. The second checks two exact error messages.
4. The third checks that an absent description stays `undefined` and that an
   empty description becomes `null`.
5. The fourth checks an unknown state.
6. The last two check the pagination conversion and the bounds.

**Remember.** A DTO is tested without a server: it is an ordinary class plus
decorators.

**Trap.** Forgetting `await` before `validate`: the promise is not resolved and
the errors are never read.

### `src/exercices/01-compter-par-etat.ts`

**Role.** Solution of exercise 1.

**The important lines.**

1. `estEtatMateriel(valeur: string): valeur is EtatMateriel` checks membership
   in `ETATS_MATERIEL`.
2. `Record<EtatMateriel, number>` initializes the three keys to zero.
3. The loop ignores an unknown state instead of crashing.

**Remember.** An exhaustive `Record` and a type predicate make the counter safe.

**Trap.** Initializing only the keys encountered: the result would no longer
have the type `Record<EtatMateriel, number>`.

### `src/exercices/02-page-generique.ts`

**Role.** Solution of exercise 2.

**The important lines.**

1. `pageDe<T>` keeps the element type.
2. `page < 1` and `taille < 1` throw a clear error.
3. `Math.ceil(total / taille)` computes the page count.

**Remember.** A generic function can also validate its parameters.

**Trap.** Dividing by zero when `taille` is `0`: the check is before the
computation.

### `src/exercices/03-roles-metadonnees.ts`

**Role.** Solution of exercise 3.

**The important lines.**

1. `Roles` is a factory that calls `SetMetadata`.
2. `rolesDeMethode` checks that the target is indeed a function before
   `Reflect.getMetadata`.
3. `rolesDeClasse` reads the class metadata.
4. An absent or non-array value returns `[]`.

**Remember.** `Reflect.getMetadata` accepts an object/function target. Checking
the target avoids a runtime error.

**Trap.** Typing the result as `Role[]` without checking: `Reflect` returns
`any`. The `Array.isArray` is the barrier.

### `src/exercices/04-dto-recherche.ts`

**Role.** Solution of exercise 4.

**The important lines.**

1. `RechercheMaterielsDto extends PaginationDto` reuses `page` and `taille`.
2. `q` is optional, normalized, between 2 and 80 characters.
3. `etat` and `tri` use `@IsIn([...ETATS_MATERIEL])` and
   `@IsIn([...TRIS_MATERIEL])`.
4. `tri` is `'recent'` by default.

**Remember.** A DTO can inherit from another DTO: the parent decorators are
kept.

**Trap.** Writing `@IsIn(ETATS_MATERIEL)` without spread: `@IsIn` expects a
mutable array, not a read-only tuple. The spread creates an ordinary array.

### `src/demo.ts`

**Role.** Run a small demo after `npm run build`.

**The important lines.**

1. `paginer` prints the pagination.
2. `envelopper` prints the envelope and its timestamp.
3. `normaliserEmail`, `libelleEtat`, `titreHttp` print simple results.
4. `new CreerMaterielDto()` shows that a DTO is a class.
5. `compterParEtat` prints the solution of exercise 1.

**Remember.** A types chapter can still produce an executable artifact, without
a server.

**Trap.** Running `npm start` before `npm run build`: `dist/demo.js` does not
exist yet.

## 5. Common errors

| Symptom | Likely cause | Fix |
|---|---|---|
| `TypeError: Reflect.getMetadata is not a function` | `reflect-metadata` is not imported before `class-validator` | add `import 'reflect-metadata';` first |
| `TS2578: Unused '@ts-expect-error' directive` | the directive does not cover the failing line | place it just before the faulty assignment |
| `TS2540: Cannot assign to 'nom' because it is a read-only property` | `Readonly` does its job | keep the error and prove it with `@ts-expect-error` |
| `TS2345: Argument of type 'unknown' is not assignable to parameter of type 'Object'` | `Reflect.getMetadata` receives an `unknown` | check `typeof cible === 'function'` before the call |
| `TS2564: Property 'nom' has no initializer` | `strictPropertyInitialization` is active | initialize, or use `!` for a DTO filled after `new` |
| `TS18048: 'x' is possibly 'undefined'` | `strictNullChecks` is active | test `undefined` or use `??` |
| `TS7006: Parameter 'x' implicitly has an 'any' type` | `noImplicitAny` is active | write the parameter type |
| `Cannot find module './exemple.js'` | the import lacks the `.js` extension in NodeNext | add `.js`, even in TypeScript |
| `error TS1479: ... is a CommonJS module` | ESM/CJS mix | keep `"type": "module"` and NodeNext |
| `No test files found` | wrong `include` path or file outside `src/` | check `vitest.config.ts` |
| `Avoid referencing unbound methods` | a method is passed without its `this` | capture the method by its name or use `vi.fn` |
| `Coverage for branches ... does not meet threshold` | branches are not tested | add a false-case test or an invalid value |

### The real `Reflect.getMetadata is not a function`

The first run of `src/08-dto-validation/exemple.spec.ts` failed:

```text
TypeError: Reflect.getMetadata is not a function
 ❯ node_modules/src/decorators/type.decorator.ts:15:44
```

Cause: `class-validator` uses `Reflect.getMetadata` when loading the class,
before `reflect-metadata` is executed. Fix: add `import 'reflect-metadata';`
first in `exemple.ts` and in `src/exercices/04-dto-recherche.ts`. Verification:
`npm test` passes again.

### The real `Unused '@ts-expect-error' directive`

In `src/06-types-utilitaires/exemple.spec.ts`, the directive was placed before
the `const lecture` declaration, whereas the error occurred on the assignment
`lecture.nom = 'Autre'`:

```text
src/06-types-utilitaires/exemple.spec.ts(87,5): error TS2578: Unused '@ts-expect-error' directive.
src/06-types-utilitaires/exemple.spec.ts(89,13): error TS2540: Cannot assign to 'nom' because it is a read-only property.
```

Fix: move the directive just before the assignment. It is a real error
encountered while writing the chapter.

### The real `unknown` and `Reflect`

In `src/exercices/03-roles-metadonnees.ts`, `Reflect.getMetadata` received an
`unknown`:

```text
src/exercices/03-roles-metadonnees.ts(19,48): error TS2345: Argument of type 'unknown' is not assignable to parameter of type 'Object'.
```

Fix: check that the target is a function before the call.

```ts
if (typeof methode !== 'function') {
  return [];
}
```

This also avoids a runtime error when the method name does not exist.

### Why `strictPropertyInitialization` is `false`

B12 keeps `strict: true` but disables `strictPropertyInitialization`. The DTOs
declare `nom!: string` and are filled by `plainToInstance` or by
`ValidationPipe` after `new`. The compiler cannot know that. The `!` is an
explicit promise, not a general workaround.

### Why `expectTypeOf` is not enough with Vitest

`expectTypeOf` does nothing at runtime. Vitest transpiles and runs the file, but
does not check the types. It is `npm run typecheck` that reads the assertions.
Both commands are necessary:

```bash
npm run typecheck
npm test
```

## 6. Corrected exercises

### Exercise 1 — count equipment by state

#### Statement

Write `compterParEtat(materiels: readonly MaterielVue[]):
Record<EtatMateriel, number>`. The function counts the equipment by state
(`neuf`, `bon`, `use`) and ignores an unknown state.

#### Constraints

- [ ] use `EtatMateriel` and `ETATS_MATERIEL` from concept 5;
- [ ] do not write `any`;
- [ ] return all three keys, even when the total is zero;
- [ ] add a type predicate `estEtatMateriel`.

#### Hint

A `Record<EtatMateriel, number>` is built with the three keys initialized to
`0`. A type predicate looks like `valeur is EtatMateriel`.

#### Correction

```ts
import type { MaterielVue } from '../01-types-interfaces/exemple.js';
import {
  ETATS_MATERIEL,
  type EtatMateriel,
} from '../05-unions-narrowing/exemple.js';

export function estEtatMateriel(valeur: string): valeur is EtatMateriel {
  return (ETATS_MATERIEL as readonly string[]).includes(valeur);
}

export function compterParEtat(
  materiels: readonly MaterielVue[],
): Record<EtatMateriel, number> {
  const compteur: Record<EtatMateriel, number> = {
    neuf: 0,
    bon: 0,
    use: 0,
  };

  for (const materiel of materiels) {
    if (estEtatMateriel(materiel.etat)) {
      compteur[materiel.etat] += 1;
    }
  }

  return compteur;
}
```

#### Verification

```bash
npx vitest run src/exercices/01-compter-par-etat.spec.ts
```

Expected result: 2 tests passed.

#### What the exercise teaches

An exhaustive `Record` and a type predicate make a counter safe: an unknown value
cannot be counted by accident.

### Exercise 2 — a generic page

#### Statement

Write `pageDe<T>(elements, page, taille, total)` that returns a
`ResultatPagine<T>`. The page count is rounded up and invalid values throw a
clear error.

#### Constraints

- [ ] reuse `ResultatPagine<T>` and `Pagination` from concept 2;
- [ ] reject `page < 1` and `taille < 1`;
- [ ] preserve the element type;
- [ ] no `any`.

#### Hint

`Math.ceil(total / taille)` gives the page count. The array of elements is not
modified.

#### Correction

```ts
import type {
  Pagination,
  ResultatPagine,
} from '../02-generiques/exemple.js';

export function pageDe<T>(
  elements: T[],
  page: number,
  taille: number,
  total: number,
): ResultatPagine<T> {
  if (page < 1) {
    throw new Error('Le numéro de page doit être au moins 1.');
  }

  if (taille < 1) {
    throw new Error('La taille de page doit être au moins 1.');
  }

  const pagination: Pagination = {
    page,
    taille,
    total,
    nombre_pages: Math.ceil(total / taille),
  };

  return { elements, pagination };
}
```

#### Verification

```bash
npx vitest run src/exercices/02-page-generique.spec.ts
```

Expected result: 3 tests passed.

#### What the exercise teaches

A generic is not limited to lists of `string`. It keeps the type of any element,
and it can still validate its parameters.

### Exercise 3 — roles and metadata

#### Statement

Recreate the `@Roles` decorator from B10/B12 and two functions
`rolesDeMethode(prototype, nom)` and `rolesDeClasse(classe)` that read the
metadata. With no rule set, they return an empty array.

#### Constraints

- [ ] use `SetMetadata` from `@nestjs/common`;
- [ ] export `ROLES_KEY`;
- [ ] import `reflect-metadata` before the decorators;
- [ ] an unknown method returns `[]` without crashing.

#### Hint

`Reflect.getMetadata(ROLES_KEY, cible)` returns the value set by
`SetMetadata`. Check that the value is indeed an array before typing it.

#### Correction

```ts
import 'reflect-metadata';
import { SetMetadata } from '@nestjs/common';
import type { Role } from '../05-unions-narrowing/exemple.js';

export const ROLES_KEY = 'roles';

export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

export function rolesDeMethode(
  prototype: object,
  nomMethode: string,
): Role[] {
  const methode = (prototype as Record<string, unknown>)[nomMethode];

  if (typeof methode !== 'function') {
    return [];
  }

  const roles = Reflect.getMetadata(ROLES_KEY, methode);

  return Array.isArray(roles) ? (roles as Role[]) : [];
}

export function rolesDeClasse(classe: object): Role[] {
  const roles = Reflect.getMetadata(ROLES_KEY, classe);

  return Array.isArray(roles) ? (roles as Role[]) : [];
}
```

#### Verification

```bash
npx vitest run src/exercices/03-roles-metadonnees.spec.ts
```

Expected result: 3 tests passed.

#### What the exercise teaches

A decorator sets data; a separate function reads it back. It is the separation
that makes `GardeRoles` testable without mounting an HTTP application.

### Exercise 4 — the search DTO

#### Statement

Write `RechercheMaterielsDto`, which extends `PaginationDto` and adds `q`
(optional, 2 to 80 characters), `etat` (optional, `neuf`, `bon` or `use`) and
`tri` (`recent` by default, or `nom`).

#### Constraints

- [ ] normalize `q`, `etat` and `tri` to lowercase without spaces;
- [ ] use `@IsOptional`, `@IsString`, `@MinLength`, `@MaxLength`,
      `@IsIn` and `@Transform`;
- [ ] the allowed values come from `ETATS_MATERIEL` and `TRIS_MATERIEL`;
- [ ] an unknown state or sort produces a French message.

#### Hint

`ListerMaterielsDto` from B11/B12 does exactly this. Here, you write it from the
constants of concept 5.

#### Correction

```ts
import 'reflect-metadata';
import { Transform } from 'class-transformer';
import {
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { PaginationDto } from '../08-dto-validation/exemple.js';
import {
  ETATS_MATERIEL,
  type EtatMateriel,
  TRIS_MATERIEL,
  type TriMateriel,
} from '../05-unions-narrowing/exemple.js';

export class RechercheMaterielsDto extends PaginationDto {
  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsString({ message: 'La recherche doit être une chaîne.' })
  @MinLength(2, {
    message: 'La recherche doit contenir au moins 2 caractères.',
  })
  @MaxLength(80, {
    message: 'La recherche ne doit pas dépasser 80 caractères.',
  })
  q?: string;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsIn([...ETATS_MATERIEL], {
    message: "L'état doit valoir neuf, bon ou use.",
  })
  etat?: EtatMateriel;

  @IsOptional()
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsIn([...TRIS_MATERIEL], {
    message: 'Le tri doit valoir recent ou nom.',
  })
  tri: TriMateriel = 'recent';
}
```

#### Verification

```bash
npx vitest run src/exercices/04-dto-recherche.spec.ts
```

Expected result: 4 tests passed.

#### What the exercise teaches

A DTO can inherit from another DTO. `@IsIn` needs an ordinary array: the spread
`[...ETATS_MATERIEL]` turns the read-only tuple into one.

### Verify all four exercises at once

```bash
npm test
```

Actual result: **12 files, 56 tests**.

## 7. Going further

- **TypeScript — Everyday Types** —
  <https://www.typescriptlang.org/docs/handbook/2/everyday-types.html> — the
  basic types, interfaces, unions and literals.
- **TypeScript — Generics** —
  <https://www.typescriptlang.org/docs/handbook/2/generics.html> — how to
  write a function or an interface that keeps the type of its elements.
- **NestJS — Providers** — <https://docs.nestjs.com/providers> — dependency
  injection, classes as tokens and interfaces that disappear at compile time.

## 8. Exit checklist

- [ ] The folder runs on its own with `npm ci && npm test`.
- [ ] `npm run typecheck` passes (`tsc --noEmit`, `strict: true`).
- [ ] `npm run lint` passes, without warning.
- [ ] `npm run test:unit` passes (12 files, 56 tests).
- [ ] `npm run test:cov` meets the thresholds `85 / 80 / 85 / 85`:
      statements 97.58 %, branches 92.64 %, functions 100 %, lines 97.50 %.
- [ ] `npm run build` compiles `src/` into `dist/`.
- [ ] `npm run start` runs the demo.
- [ ] Each concept cites a real file from A01 to B12.
- [ ] The four exercises have a statement, a hint, a solution and a test.
- [ ] Each step has its commit in English if you replay the chapter.
- [ ] Each important file is explained.
- [ ] Common errors have a symptom, a cause and a fix.
- [ ] The versions are exact and the `package-lock.json` is committed.
- [ ] No secret, no real `.env` file.
- [ ] No front end, no database, no Docker.
- [ ] The sources are cited and free.
- [ ] The validated decisions of 06/12 are kept unchanged.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [B12 — Going to production](../B12-mise-en-production/GUIDE.md) · **Next step:** [C02 — Final review: the URL shortener](../C02-revision-raccourcisseur/GUIDE.md)
<!-- parcours-nav-footer:end -->
