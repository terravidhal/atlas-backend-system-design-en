# C01 Exercises

> Four short exercises, each on one concept from the chapter. The solutions
> are in `src/exercices/` and their tests pass with `npm test`.
> Try first without opening the solution file.

## Exercise 1 — count equipment by state

**Statement.** Write `compterParEtat(materiels: readonly MaterielVue[]):
Record<EtatMateriel, number>`. The function counts the visible equipment by
state (`neuf`, `bon`, `use`) and ignores an unknown state instead of crashing.

**Constraints.**

- [ ] use `EtatMateriel` and `ETATS_MATERIEL` from concept 5;
- [ ] do not write `any`;
- [ ] return all three keys, even when the total is zero;
- [ ] add a type predicate `estEtatMateriel`.

**Hint.** A `Record<EtatMateriel, number>` is built with the three keys
initialized to `0`. A type predicate looks like `valeur is EtatMateriel`.

**Solution.** [`src/exercices/01-compter-par-etat.ts`](src/exercices/01-compter-par-etat.ts)

**Verification.**

```bash
npx vitest run src/exercices/01-compter-par-etat.spec.ts
```

## Exercise 2 — a generic page

**Statement.** Write `pageDe<T>(elements, page, taille, total)` that returns a
`ResultatPagine<T>`. The page count is rounded up and invalid values throw a
clear error.

**Constraints.**

- [ ] reuse `ResultatPagine<T>` and `Pagination` from concept 2;
- [ ] reject `page < 1` and `taille < 1`;
- [ ] the element type must be preserved: `pageDe<string>` returns
      `ResultatPagine<string>`;
- [ ] no `any`.

**Hint.** `Math.ceil(total / taille)` gives the page count. The array of
elements is not modified.

**Solution.** [`src/exercices/02-page-generique.ts`](src/exercices/02-page-generique.ts)

**Verification.**

```bash
npx vitest run src/exercices/02-page-generique.spec.ts
```

## Exercise 3 — roles and metadata

**Statement.** Recreate the `@Roles` decorator from B10/B12 and two functions
`rolesDeMethode(prototype, nom)` and `rolesDeClasse(classe)` that read the
metadata. With no rule set, they return an empty array.

**Constraints.**

- [ ] use `SetMetadata` from `@nestjs/common`;
- [ ] export the `ROLES_KEY` key;
- [ ] import `reflect-metadata` before the decorators;
- [ ] an unknown method returns `[]` without crashing.

**Hint.** `Reflect.getMetadata(ROLES_KEY, cible)` returns the value set by
`SetMetadata`. Check that the value is indeed an array before typing it.

**Solution.** [`src/exercices/03-roles-metadonnees.ts`](src/exercices/03-roles-metadonnees.ts)

**Verification.**

```bash
npx vitest run src/exercices/03-roles-metadonnees.spec.ts
```

## Exercise 4 — the search DTO

**Statement.** Write `RechercheMaterielsDto`, which extends `PaginationDto` and
adds `q` (optional, 2 to 80 characters), `etat` (optional, `neuf`, `bon` or
`use`) and `tri` (`recent` by default, or `nom`).

**Constraints.**

- [ ] normalize `q`, `etat` and `tri` to lowercase without spaces;
- [ ] use `@IsOptional`, `@IsString`, `@MinLength`, `@MaxLength`,
      `@IsIn` and `@Transform`;
- [ ] the allowed values come from `ETATS_MATERIEL` and `TRIS_MATERIEL`;
- [ ] an unknown state or sort produces a French message.

**Hint.** `ListerMaterielsDto` from B11/B12 does exactly this. Here, you write
it from the constants of concept 5.

**Solution.** [`src/exercices/04-dto-recherche.ts`](src/exercices/04-dto-recherche.ts)

**Verification.**

```bash
npx vitest run src/exercices/04-dto-recherche.spec.ts
```

## Verify all four exercises at once

```bash
npm test
```

Actual result for the folder: **12 files, 56 tests**.

## What the exercises teach

1. A literal type and a type predicate make a counter safe.
2. A generic avoids duplicating a page shape.
3. A decorator sets data, a guard reads it back: the two are separate.
4. A DTO is a class: its decorators survive compilation and actually protect
   the API.
