# B04 — Responses, serialization and errors

<!-- parcours-nav:start -->
> **You are here: step 29 of 47 in the path.** Block: Project B « Equipment lending », chapter B04.
> **Difficulty: medium** — database or Docker.
<!-- parcours-nav:end -->

> **Duration**: 4 to 6 h · **Prerequisites**: B03 completed ·
> **Deliverable**: an API where all responses have the same shape, whose
> password hash never leaves, and whose lists are paginated.

## 1. Objective

By the end of this chapter, you know how to:

- [ ] explain why an API must keep the same response shape everywhere;
- [ ] put a response in a `{ donnees, meta }` envelope;
- [ ] hide a field with `@Exclude` and `@Expose`, then prove it with a test;
- [ ] return all errors in RFC 9457 format;
- [ ] paginate a list with `page` and `taille`;
- [ ] measure the time of a response in a header;
- [ ] write unit and e2e tests against a real PostgreSQL.

**Why this chapter exists.** B03 can create an account, but the response is
built by hand in the controller. If someone ever returns the full entity, the
password hash can leak into the JSON. Errors also have different shapes
depending on where they come from. B04 installs shared rules: an envelope,
serialization that removes sensitive fields, a single error format and
pagination.

```mermaid
flowchart LR
    B03["B03<br/>comptes utilisateurs<br/>validation, Argon2id"] --> B04["B04<br/>réponses, sérialisation<br/>erreurs, pagination"]
    B04 --> B05["B05<br/>authentification<br/>session et garde"]
```

**What we do not do yet.** We do not log anyone in: no session, no cookie, no
guard. The `GET /utilisateurs/{id}` sheet is therefore public for now;
permissions arrive in B05 and B10. We add neither search nor advanced filtering
(B11), and no migration: the schema does not change.

**How to read this chapter.** The folder is already complete and runs on its
own. Read the objective and the tree first, then replay the steps. The files
`utilisateur-reponse.ts`, `filtre-exceptions-http.ts` and the two interceptors
deserve a line-by-line read.

## 2. Tree

```text
B04-reponses-serialisation/
  src/
    main.ts                             démarre Nest, branche la configuration
    app.module.ts                       module racine
    config/
      application.ts                    pipes, intercepteurs et filtre communs
      database.config.ts                lit et valide DATABASE_URL
      data-source.ts                    DataSource pour la CLI et le seed
      validation.ts                     pipe de validation commun
    common/
      serialisation/
        utilisateur-reponse.ts          @Exclude / @Expose, jamais de hash
        utilisateur-reponse.spec.ts     prouve que le hash ne sort pas
      interception/
        enveloppe-reponse.interceptor.ts enveloppe { donnees, meta }
        enveloppe-reponse.interceptor.spec.ts
        temps-reponse.interceptor.ts     en-tête X-Reponse-Temps
        temps-reponse.interceptor.spec.ts
      filtres/
        filtre-exceptions-http.ts        format RFC 9457 unique
        filtre-exceptions-http.spec.ts
    base-de-donnees/
      base-de-donnees.module.ts         branche TypeORM dans Nest
      entites/
        utilisateur.entity.ts           table utilisateur
        materiel.entity.ts              table materiel
        emprunt.entity.ts               table emprunt
    utilisateurs/
      utilisateurs.controller.ts        POST et GET /utilisateurs/:id
      utilisateurs.service.ts           création, unicité, lecture interne
      utilisateurs.service.spec.ts
      dto/creer-utilisateur.dto.ts      corps attendu et validation
      domain/
        depot-utilisateur.ts            contrat du dépôt
        hacheur-mot-de-passe.ts         contrat du hachage
      infrastructure/
        depot-utilisateur.typeorm.ts    adaptateur TypeORM
        hacheur-argon2.ts               implémentation Argon2id
    catalogue/
      catalogue.controller.ts           GET /materiels et /materiels/:id
      catalogue.service.ts              pagination et 404
      catalogue.service.spec.ts
      dto/
        pagination.dto.ts               page et taille validées
        pagination.dto.spec.ts
      domain/
        depot-materiel.ts               contrat du dépôt
        resultat-pagine.ts              forme commune d'une page
      infrastructure/
        depot-materiel.typeorm.ts       adaptateur TypeORM paginé
    sante/                              GET /sante
    seed/
      donnees-demonstration.ts          seed idempotent avec vrai hash
      seed.ts                           commande npm run seed
  migrations/                           les trois migrations de B02 et B03
  test/
    base-de-donnees.e2e-spec.ts         e2e B02 et pagination B04
    utilisateurs.e2e-spec.ts            e2e B03 et sérialisation B04
    support/base-de-test.ts             démarre la base jetable
  docs/
    05-responses-and-errors.md           explications détaillées
    adr/0001-orm.md                     décision TypeORM acceptée
  scripts/postgres-embedded.mjs         option B sans Docker
  docker-compose.yml                    option A avec Docker
  .env.example                          noms des variables, aucune valeur secrète
  openapi.yaml                          contrat d'API du projet B
  package.json                          versions exactes et scripts
  package-lock.json                     verrou des dépendances
  vitest.config.ts                      tests unitaires
  vitest.config.e2e.ts                  tests e2e, exécutés un par un
  tsconfig.json                         configuration TypeScript
  README.md                             démarrage rapide
  GUIDE.md                              ce cours
  LICENSE                               licence MIT
```

Each important file is explained in section 4.

## 3. The steps — 1 commit = 1 step

### Preparation

The base accepts Node `^22.22.3`, `^24.15.0` or `>=26.0.0`. Node **26.14.0** is
recommended.

```bash
node --version
npm --version
```

We start from the **final code of B03**. If you do not have it, copy the
`B03-utilisateurs` folder under the name `B04-reponses-serialisation`, without
`node_modules`, `dist`, `coverage`, `.pgdata` or `.env`.

### Step table

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | Start from B03 | the whole folder | `npm ci` | `chore(b4): initialize chapter from b3` |
| 2 | Shape a user without the hash | `src/common/serialisation/utilisateur-reponse.ts`, its test | `npm run test:unit` | `feat(b4): shape user responses without password hash` |
| 3 | Wrap the responses | `src/common/interception/enveloppe-reponse.interceptor.ts`, its test | `npm run test:unit` | `feat(b4): wrap successful responses` |
| 4 | Measure the response time | `src/common/interception/temps-reponse.interceptor.ts`, its test | `npm run test:unit` | `feat(b4): measure response time` |
| 5 | Unify the errors | `src/common/filtres/filtre-exceptions-http.ts`, its test | `npm run test:unit` | `feat(b4): unify error responses` |
| 6 | Paginate the catalog | `src/catalogue/**`, tests | `npm run test:unit` | `feat(b4): paginate equipment list` |
| 7 | Read an account without the hash | `src/utilisateurs/**`, tests | `npm run test:unit` | `feat(b4): expose user detail without hash` |
| 8 | Wire up the configuration | `src/config/application.ts`, `src/main.ts` | `npm run test:e2e` | `feat(b4): register global response configuration` |
| 9 | Update the e2e tests | `test/**` | `npm test` | `test(b4): cover serialization, errors and pagination` |
| 10 | Write the documentation | `docs/`, `README.md`, `GUIDE.md`, `openapi.yaml` | `npm run lint && npm test && npm run build` | `docs(b4): add response chapter guide` |
| 11 | Link the chapter to the course | `../README.md`, `../docs/VERSIONS.md` | review | `docs: list b4 chapter and versions` |

Rules for the table:

- one step = one understandable change;
- one verification command = one observable result;
- one commit = one step, with an English message;
- if a step breaks the project, it is split in two.

### Detail of each step

#### Step 1 — Start from B03

**Goal.** Obtain a project identical to the end of B03 that installs on its own.

**Command.**

```bash
npm ci
```

**What changes.** No new dependency. B04 reuses
`class-transformer@0.5.1` and `class-validator@0.15.1`, already present in B03.

**Verification.**

```bash
npm test
```

The B03 tests still pass. That is the starting point.

**Commit.**

```bash
git add B04-reponses-serialisation
git commit -m "chore(b4): initialize chapter from b3"
```

#### Step 2 — Shape a user without the hash

**Goal.** Define a response class that exposes only the public fields.

**What changes.** Creation of `src/common/serialisation/utilisateur-reponse.ts`
and its unit test.

**Verification.**

```bash
npm run test:unit
```

The test builds an object that contains a hash and verifies that the resulting
JSON does not contain it.

**Commit.**

```bash
git add B04-reponses-serialisation/src/common/serialisation
git commit -m "feat(b4): shape user responses without password hash"
```

#### Step 3 — Wrap the responses

**Goal.** Place every successful response in `{ donnees, meta }`.

**What changes.** Creation of `EnveloppeReponseInterceptor` and its test.

**Verification.**

```bash
npm run test:unit
```

**Commit.**

```bash
git add B04-reponses-serialisation/src/common/interception/enveloppe-reponse.interceptor.ts B04-reponses-serialisation/src/common/interception/enveloppe-reponse.interceptor.spec.ts
git commit -m "feat(b4): wrap successful responses"
```

#### Step 4 — Measure the response time

**Goal.** Add the `X-Reponse-Temps` header to every successful response.

**What changes.** Creation of `TempsReponseInterceptor` and its test.

**Verification.**

```bash
npm run test:unit
```

**Commit.**

```bash
git add B04-reponses-serialisation/src/common/interception/temps-reponse.interceptor.ts B04-reponses-serialisation/src/common/interception/temps-reponse.interceptor.spec.ts
git commit -m "feat(b4): measure response time"
```

#### Step 5 — Unify the errors

**Goal.** Return every error in RFC 9457 format, including validation errors and
unknown errors.

**What changes.** Creation of `FiltreExceptionsHttp`, the
`construireProbleme` function and their tests.

**Verification.**

```bash
npm run test:unit
```

**Commit.**

```bash
git add B04-reponses-serialisation/src/common/filtres
git commit -m "feat(b4): unify error responses"
```

#### Step 6 — Paginate the catalog

**Goal.** Replace the full list with a page, with a total.

**What changes.** Addition of `PaginationDto`, `ResultatPagine`, the paginated
repository contract, the TypeORM adapter, the service and the controller.

**Verification.**

```bash
npm run test:unit
```

**Commit.**

```bash
git add B04-reponses-serialisation/src/catalogue
git commit -m "feat(b4): paginate equipment list"
```

#### Step 7 — Read an account without the hash

**Goal.** Add `GET /utilisateurs/{id}` and prove that the hash loaded for
internal reading does not leave.

**What changes.** The `DepotUtilisateur` contract receives `trouverParId`, the
TypeORM repository returns a `UtilisateurDetail`, the service receives
`trouverProfil`, the controller maps to `UtilisateurReponse`.

**Verification.**

```bash
npm run test:unit
```

**Commit.**

```bash
git add B04-reponses-serialisation/src/utilisateurs
git commit -m "feat(b4): expose user detail without hash"
```

#### Step 8 — Wire up the configuration

**Goal.** Use the same configuration in the application and in the tests.

**What changes.** Creation of `configurerApplication`, called by `main.ts`.
It wires the pipe, the three interceptors in the right order and the filter.

**Verification.**

```bash
npm run test:e2e
```

**Commit.**

```bash
git add B04-reponses-serialisation/src/config/application.ts B04-reponses-serialisation/src/main.ts
git commit -m "feat(b4): register global response configuration"
```

#### Step 9 — Update the e2e tests

**Goal.** Adapt the B02 and B03 tests to the envelope, then cover pagination and
errors.

**What changes.** `test/base-de-donnees.e2e-spec.ts` and
`test/utilisateurs.e2e-spec.ts` call `configurerApplication` and read
`reponse.body.donnees`.

**Verification.**

```bash
npm test
```

**Commit.**

```bash
git add B04-reponses-serialisation/test
git commit -m "test(b4): cover serialization, errors and pagination"
```

#### Step 10 — Write the documentation

**Goal.** Make the chapter usable by someone who has never seen the project.

**What changes.** Creation of `docs/05-responses-and-errors.md`, update of
`README.md`, `GUIDE.md` and `openapi.yaml`.

**Verification.**

```bash
npm run lint
npm test
npm run build
npm run typecheck
```

**Commit.**

```bash
git add B04-reponses-serialisation/docs B04-reponses-serialisation/README.md B04-reponses-serialisation/GUIDE.md B04-reponses-serialisation/openapi.yaml
git commit -m "docs(b4): add response chapter guide"
```

#### Step 11 — Link the chapter to the course

**Goal.** Update the training index and the versions table.

**What changes.** Root `README.md` marks B04 as available;
`docs/VERSIONS.md` notes the B04 verification.

**Commit.**

```bash
git add README.md docs/VERSIONS.md
git commit -m "docs: list b4 chapter and versions"
```

## 4. File-by-file explanation

### 4.1 The path of a response

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant F as FiltreExceptionsHttp
    participant CI as ClassSerializerInterceptor
    participant EI as EnveloppeReponseInterceptor
    participant TI as TempsReponseInterceptor
    participant CT as Contrôleur

    C->>CT: GET /utilisateurs/4
    CT->>CI: UtilisateurReponse (avec le hash)
    CI->>CI: @Exclude retire le hash
    CI->>EI: objet public
    EI->>EI: ajoute donnees et meta
    EI->>TI: enveloppe
    TI->>TI: ajoute X-Reponse-Temps
    TI-->>C: JSON final
    Note over F: En cas d'erreur, le filtre prend le relais<br/>et produit application/problem+json
```

### `src/common/serialisation/utilisateur-reponse.ts`

**Role.** Describe what is allowed to leave in a user response.

**The important lines.**

1. `@Exclude()` on the class: everything is excluded by default.
2. `@Expose()` on each public field: only these fields are written.
3. `@Expose({ name: 'cree_le' })`: the JSON keeps the OpenAPI contract name.
4. `motDePasseHash` has no `@Expose`: even when present, it does not leave.
5. The constructor accepts a partial object to build the response.

**Remember.** A list of exclusions becomes wrong as soon as a field is added.
A list of inclusions stays correct: a new field is excluded by default.

**Pitfall.** If the controller returns the TypeORM entity directly, the response
class is not used and the hash can leak. Serialization protects the objects you
give it, not the ones you forget to give it.

### `src/common/interception/enveloppe-reponse.interceptor.ts`

**Role.** Wrap every successful response in `{ donnees, meta }`.

**The important lines.**

1. `switchToHttp().getRequest()` retrieves the path and the method.
2. `suite.handle()` lets the controller produce the data.
3. `map` builds the envelope without modifying the data.
4. `originalUrl ?? url` keeps the query parameters in `meta.chemin`.

**Remember.** An interceptor transforms the output without the controller
knowing about the envelope.

**Pitfall.** If a route uses `@Res()` and writes the response itself, Nest does
not apply the transformation: the envelope does not appear.

### `src/common/interception/temps-reponse.interceptor.ts`

**Role.** Measure the duration and write it in the `X-Reponse-Temps` header.

**The important lines.**

1. `process.hrtime.bigint()` reads a monotonic clock.
2. The measurement stops in `map`, before sending.
3. `setHeader` adds the header without touching the body.

**Remember.** A header suits transport information; the body stays reserved for
data.

**Pitfall.** On an error, this `map` is not executed: the filter produces the
response. That is intended, and that is why we do not promise the header on
errors.

### `src/common/filtres/filtre-exceptions-http.ts`

**Role.** Produce a single error shape, that of RFC 9457.

**The important lines.**

1. `@Catch()` with no argument catches all exceptions.
2. An `HttpException` keeps its status and its message.
3. A `message` array comes from the `ValidationPipe`: it becomes `erreurs`.
4. An unknown error becomes a neutral `500`.
5. The technical detail goes into the logs, never into the response.
6. `.type('application/problem+json')` announces the format to the client.

**Remember.** A client must be able to process all errors with the same code,
without looking at the text.

**Pitfall.** Returning `exception.message` for an unknown error can reveal a SQL
query, a file path or a secret.

### `src/config/application.ts`

**Role.** Wire the same configuration everywhere.

**The important lines.**

1. `creerPipeValidation()` validates the inputs.
2. The order of the interceptors is explained in a comment.
3. `new ClassSerializerInterceptor(reflector)` reads the `@Exclude`/`@Expose`
   metadata.
4. `new FiltreExceptionsHttp()` applies to all routes.

**Remember.** A configuration shared between `main.ts` and the tests prevents a
test from accepting what the application rejects.

**Pitfall.** `Reflector` comes from `@nestjs/core`, not from `@nestjs/common`.

### `src/catalogue/dto/pagination.dto.ts`

**Role.** Validate `page` and `taille`.

**The important lines.**

1. `@Type(() => Number)` converts the URL text into a number.
2. `@IsInt` rejects a non-integer value.
3. `@Min(1)` and `@Max(50)` bound the request.
4. The default values are `page = 1` and `taille = 10`.

**Remember.** A URL is always text: convert before validating.

**Pitfall.** Without `@Type`, the string `"2"` is not an integer and the request
is wrongly rejected.

### `src/catalogue/domain/depot-materiel.ts`

**Role.** Describe what the service expects from the repository, without
TypeORM.

**The important lines.**

1. `listerVisibles(page, taille)` returns a `PageMateriels`.
2. `total` counts all visible rows, not only the page.
3. `trouverVisibleParId` stays unchanged.

**Remember.** The service knows neither `LIMIT` nor `OFFSET`: it requests a
page, the adapter decides how to read it.

**Pitfall.** Using `elements.length` as the total gives a wrong page count from
the second page onward.

### `src/catalogue/infrastructure/depot-materiel.typeorm.ts`

**Role.** Translate the page request into a SQL query.

**The important lines.**

1. `findAndCount` returns the rows and the total.
2. `skip: (page - 1) * taille` skips the previous pages.
3. `take: taille` limits the current page.
4. The order `creeLe DESC, id DESC` makes pagination stable.

**Remember.** A total order (with `id`) prevents a row from changing page
between two requests.

**Pitfall.** A non-deterministic `ORDER BY` can display the same row twice or
miss one.

### `src/catalogue/catalogue.service.ts`

**Role.** Compute pagination and raise `404`.

**The important lines.**

1. The service passes `page` and `taille` to the repository.
2. `nombre_pages = Math.ceil(total / taille)` rounds up.
3. `trouverMateriel` raises `NotFoundException` if the sheet is absent.

**Remember.** The rule "5 items in pages of 2 make 3 pages" belongs to the
service, not the controller.

**Pitfall.** An integer division would truncate the number of pages.

### `test/utilisateurs.e2e-spec.ts`

**Role.** Prove the behavior against a real PostgreSQL.

**The important lines.**

1. `configurerApplication(app)` wires exactly the same configuration as the
   application.
2. `contientCle` traverses the whole JSON, including nested objects.
3. The test looks for `motDePasseHash`, `mot_de_passe_hash`, `$argon2id$` and
   the exact value of the stored hash.
4. Errors are read in `reponse.body` in RFC 9457 format.

**Remember.** A leak test looks at the whole response, not only the first level.

**Pitfall.** Looking only for `body.mot_de_passe_hash` lets a hash hidden in a
sub-object pass.

## 5. Common errors

| Symptom | Probable cause | Fix |
|---|---|---|
| `Reflect.getMetadata is not a function` in a unit test | `reflect-metadata` is not imported | add `import 'reflect-metadata';` at the top of the test |
| `Module "@nestjs/common" has no exported member 'Reflector'` | wrong package | import `Reflector` from `@nestjs/core` |
| The hash still appears | the controller returns the raw entity | return `UtilisateurReponse`, not the entity |
| The response is wrapped twice | two envelope interceptors are wired | wire only one |
| The response is not wrapped | `configurerApplication` is not called | call it in `main.ts` and in the tests |
| The body is an empty object | `excludeExtraneousValues` is enabled without `@Expose` | keep `@Exclude` on the class and `@Expose` on the fields |
| `Cannot find module ... argon2.node` | native binary not installed | `npm rebuild argon2` |
| `GET /materiels?limit=5` returns `400` | the DTO uses `taille`, not `limit` | send `?taille=5` |
| `page=abc` returns `400` | `@IsInt` rejects the conversion | send an integer |
| `GET /materiels` returns a bare array | the old controller is still wired | check `CatalogueController` |
| The `X-Reponse-Temps` header is missing on an error | the interceptor applies only to successes | that is intended; do not promise it on errors |
| `Cannot set headers after they are sent` | a header is set after sending | set the header in `map`, not after `finalize` |
| The e2e test hangs | port `55432` already in use | stop the other run |
| `relation "utilisateur" does not exist` | migrations not run | `npm run migration:run` |

### See the real shape of a validation error

Send an invalid body:

```bash
curl -s -X POST http://localhost:3000/utilisateurs \
  -H 'Content-Type: application/json' \
  -d '{"email":"pas-un-email","nom":"Camille","mot_de_passe":"un-mot-de-passe-de-12-caracteres"}'
```

You get:

```json
{
  "type": "about:blank",
  "title": "Requête invalide",
  "status": 400,
  "detail": "Le corps de la requête est invalide.",
  "instance": "/utilisateurs",
  "erreurs": ["L'email n'est pas valide."]
}
```

The messages come from `class-validator`. The filter does not rewrite them: it
sorts them into `erreurs`.

### A `@Type` that fails before the tests

`@Type(() => Number)` calls `Reflect.getMetadata` when the class is loaded.
Without `reflect-metadata`, the test file fails before the first test even
runs. The application, for its part, imports `reflect-metadata` in `main.ts`.
This is a difference between an isolated unit test and a complete Nest
application.

## 6. Worked exercise

### Statement

Add an optional `etat` filter to the equipment list:

```text
GET /materiels?page=1&taille=10&etat=bon
```

- `etat` accepts only `neuf`, `bon` or `use`;
- when absent, it filters nothing;
- an unknown value returns `400` in RFC 9457 format;
- pagination and the envelope stay identical;
- a unit test and an e2e test cover the filter.

### Constraints

- [ ] `PaginationDto` validates `etat` with `@IsIn`;
- [ ] `DepotMateriel.listerVisibles` receives the optional state;
- [ ] the TypeORM adapter adds the condition only if `etat` is provided;
- [ ] the service passes the state through as is;
- [ ] no new dependency;
- [ ] `npm run lint`, `npm test` and `npm run build` pass.

### Hint

Build the `where` object with a conditional spread:

```ts
where: {
  masqueLe: IsNull(),
  ...(etat ? { etat } : {}),
}
```

### Solution

**1. The DTO.**

```ts
// src/catalogue/dto/pagination.dto.ts
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';

export class PaginationDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'Le numéro de page doit être un entier.' })
  @Min(1, { message: 'Le numéro de page doit être au moins 1.' })
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'La taille de page doit être un entier.' })
  @Min(1, { message: 'La taille de page doit être au moins 1.' })
  @Max(50, { message: 'La taille de page ne doit pas dépasser 50.' })
  taille: number = 10;

  @IsOptional()
  @IsIn(['neuf', 'bon', 'use'], {
    message: 'L’état doit être neuf, bon ou use.',
  })
  etat?: 'neuf' | 'bon' | 'use';
}
```

**2. The repository contract.**

```ts
// src/catalogue/domain/depot-materiel.ts
export interface DepotMateriel {
  listerVisibles(
    page: number,
    taille: number,
    etat?: string,
  ): Promise<PageMateriels>;
  trouverVisibleParId(id: number): Promise<MaterielVue | null>;
}
```

**3. The TypeORM adapter.**

```ts
// src/catalogue/infrastructure/depot-materiel.typeorm.ts
async listerVisibles(
  page: number,
  taille: number,
  etat?: string,
): Promise<PageMateriels> {
  const [lignes, total] = await this.depot.findAndCount({
    where: {
      masqueLe: IsNull(),
      ...(etat ? { etat } : {}),
    },
    order: { creeLe: 'DESC', id: 'DESC' },
    skip: (page - 1) * taille,
    take: taille,
  });

  return { elements: lignes.map(versVue), total };
}
```

**4. The service.**

```ts
// src/catalogue/catalogue.service.ts
const { elements, total } = await this.depot.listerVisibles(
  pagination.page,
  pagination.taille,
  pagination.etat,
);
```

**5. The unit test.**

```ts
// src/catalogue/catalogue.service.spec.ts
it('transmet l’état au dépôt', async () => {
  const depot = new DepotMaterielFake([perceuse]);
  const espion = vi.spyOn(depot, 'listerVisibles');
  const service = new CatalogueService(depot);

  await service.listerMateriels({
    page: 1,
    taille: 10,
    etat: 'bon',
  } as PaginationDto);

  expect(espion).toHaveBeenCalledWith(1, 10, 'bon');
});
```

**6. The e2e test.**

```ts
// test/base-de-donnees.e2e-spec.ts
it('GET /materiels filtre par état', async () => {
  const reponse = await request(app.getHttpServer()).get(
    '/materiels?etat=neuf',
  );

  expect(reponse.status).toBe(200);
  expect(reponse.body.donnees.elements).toHaveLength(1);
  expect(reponse.body.donnees.elements[0].nom).toBe('Machine à raclette');
});

it('GET /materiels refuse un état inconnu', async () => {
  const reponse = await request(app.getHttpServer()).get(
    '/materiels?etat=cassé',
  );

  expect(reponse.status).toBe(400);
  expect(reponse.body.erreurs).toContain(
    'L’état doit être neuf, bon ou use.',
  );
});
```

### Verification

```bash
npm run lint
npm test
npm run build
```

Expected result: everything passes, and the response keeps the envelope and the
pagination.

### What the exercise teaches

A filter is validated in the same place as pagination, then passed to the
repository. The adapter adds the SQL condition only when it exists. The rest of
the chain (envelope, errors) does not change: that is the point of having shared
rules.

## 7. Going further

- **NestJS — Interceptors** — <https://docs.nestjs.com/interceptors> — the
  lifecycle of an interceptor and the execution order.
- **NestJS — Serialization** — <https://docs.nestjs.com/techniques/serialization>
  — `ClassSerializerInterceptor`, `@Exclude` and `@Expose`.
- **RFC 9457 — Problem Details for HTTP APIs** —
  <https://www.rfc-editor.org/rfc/rfc9457.html> — the `type`, `title`,
  `status`, `detail` and `instance` fields.

## 8. Exit checklist

- [ ] The folder runs on its own with `npm ci && npm run start:dev`.
- [ ] PostgreSQL starts with Docker Compose or `npm run db:start`.
- [ ] `npm run migration:show` shows the three migrations.
- [ ] All successful responses have the `{ donnees, meta }` envelope.
- [ ] No response contains `mot_de_passe`, `mot_de_passe_hash` or
      `$argon2id$`.
- [ ] All errors have the `application/problem+json` type.
- [ ] `GET /materiels` accepts `page` and `taille` and returns `pagination`.
- [ ] Invalid `page` and `taille` values return `400`.
- [ ] `X-Reponse-Temps` is present on a successful response.
- [ ] `npm run lint` passes.
- [ ] `npm test` passes (unit and e2e tests).
- [ ] `npm run build` passes.
- [ ] `npm run typecheck` passes.
- [ ] Each step has its English commit.
- [ ] Each important file is explained.
- [ ] Common errors have a symptom, a cause and a fix.
- [ ] The exercise has a statement, a hint, a solution and a verification.
- [ ] Versions are exact and `package-lock.json` is committed.
- [ ] No secret, no real `.env` file.
- [ ] No city or country name in the examples.
- [ ] Sources are cited and free.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [B03 — User accounts, validation and hashing](../B03-utilisateurs/GUIDE.md) · **Next step:** [B05 — Authentication from scratch](../B05-authentification/GUIDE.md)
<!-- parcours-nav-footer:end -->
