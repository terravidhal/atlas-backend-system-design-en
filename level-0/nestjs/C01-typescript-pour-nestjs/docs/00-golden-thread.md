# Golden thread — each concept comes from a real file in A01 to B12

> This file links each C01 concept to a real file from the previous chapters.
> The paths are relative to the root of `nestjs/`.
> C01 does not read these files at runtime: it copies the useful excerpts into
> `src/`, so that it stays a self-contained folder.

## 1. Concept table

| Concept | Source file | Chapter | What we look at |
|---|---|---|---|
| Types and interfaces | `A04-services-depot-injection/src/notes/note.interface.ts` | A04 | `Note`, `DonneesNote` |
| Types and interfaces | `B12-mise-en-production/src/utilisateurs/domain/depot-utilisateur.ts` | B12 | `UtilisateurVue`, `UtilisateurDetail` |
| Types and interfaces | `B12-mise-en-production/src/catalogue/domain/depot-materiel.ts` | B12 | `MaterielVue`, `FiltresMateriels` |
| Types and interfaces | `B12-mise-en-production/src/catalogue/catalogue.controller.ts` | B12 | `MaterielReponse` |
| Types and interfaces | `B12-mise-en-production/src/common/filtres/filtre-exceptions-http.ts` | B12 | `Probleme` |
| Generics | `B12-mise-en-production/src/catalogue/domain/resultat-pagine.ts` | B12 | `ResultatPagine<T>` |
| Generics | `B12-mise-en-production/src/common/interception/enveloppe-reponse.interceptor.ts` | B12 | `EnveloppeReponse<T>` |
| Generics | `B12-mise-en-production/src/catalogue/infrastructure/depot-materiel.typeorm.ts` | B02, B12 | `Repository<Materiel>` |
| Decorators and metadata | `A01-premier-controleur/src/sante/sante.controller.ts` | A01 | `@Controller`, `@Get` |
| Decorators and metadata | `A04-services-depot-injection/src/notes/notes.service.ts` | A04 | `@Injectable`, `@Inject` |
| Decorators and metadata | `B12-mise-en-production/src/auth/decorators/roles.decorator.ts` | B10, B12 | `SetMetadata`, `@Roles` |
| Decorators and metadata | `B12-mise-en-production/src/auth/garde-roles.ts` | B10, B12 | `Reflector.getAllAndOverride` |
| Classes and injection | `A04-services-depot-injection/src/notes/depot-notes.ts` | A04 | `Symbol` token, repository interface |
| Classes and injection | `A04-services-depot-injection/src/notes/notes.module.ts` | A04 | `provide`, `useClass` |
| Classes and injection | `B12-mise-en-production/src/utilisateurs/utilisateurs.module.ts` | B12 | `forwardRef`, providers |
| Classes and injection | `B12-mise-en-production/src/auth/auth.service.ts` | B12 | injection of four contracts |
| Unions and narrowing | `B12-mise-en-production/src/utilisateurs/domain/role.ts` | B10, B12 | `as const`, `Role`, `estRole` |
| Unions and narrowing | `B12-mise-en-production/src/catalogue/domain/depot-materiel.ts` | B11, B12 | `EtatMateriel`, `TriMateriel` |
| Unions and narrowing | `B12-mise-en-production/src/utilisateurs/utilisateurs.service.ts` | B03, B12 | `estDoublonEmail(erreur: unknown)` |
| Unions and narrowing | `B12-mise-en-production/src/auth/domain/session.ts` | B05, B12 | `RequeteAuthentifiee`, `sessionDe` |
| Utility types | `B12-mise-en-production/src/utilisateurs/utilisateurs.controller.ts` | B12 | `Partial<UtilisateurReponse>` |
| Utility types | `B12-mise-en-production/src/common/serialisation/utilisateur-reponse.ts` | B04, B12 | `Partial` in the constructor |
| Utility types | `B12-mise-en-production/src/common/filtres/filtre-exceptions-http.ts` | B04, B12 | `Record<number, string>` |
| Utility types | `B12-mise-en-production/src/catalogue/domain/depot-materiel.ts` | B12 | `ChangementsMateriel` |
| Strict | `B12-mise-en-production/tsconfig.json` | B12 | `strict: true`, `strictPropertyInitialization: false` |
| Strict | `B12-mise-en-production/src/utilisateurs/utilisateurs.service.ts` | B03, B12 | `unknown`, shape check |
| Strict | `B12-mise-en-production/src/auth/domain/session.ts` | B05, B12 | optional field then guarantee |
| DTOs and class-validator | `B12-mise-en-production/src/utilisateurs/dto/creer-utilisateur.dto.ts` | B03, B12 | `@Transform`, `@IsEmail`, `@Length` |
| DTOs and class-validator | `B12-mise-en-production/src/catalogue/dto/creer-materiel.dto.ts` | B09, B12 | `@IsOptional`, `@IsIn` |
| DTOs and class-validator | `B12-mise-en-production/src/catalogue/dto/pagination.dto.ts` | B04, B12 | `@Type`, `@IsInt`, `@Min`, `@Max` |

## 2. What C01 adds without copying it

C01 copies the excerpts into `src/`, with comments that indicate the source file
and chapter. It adds three things missing from the previous chapters:

1. **type** tests with `expectTypeOf`, which prove a signature at compile time;
2. a minimal workshop that runs without PostgreSQL and without Docker;
3. four exercises whose solutions are tested.

## 3. What C01 does not do

- It does not replace reading A01 to B12: it rereads them through a TypeScript
  lens.
- It does not modify any decision from 06/12: Argon2id, 8-hour session,
  `HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15 minutes, RFC 9457,
  TypeORM `1.1.4`, TypeScript `6.0.3`, `synchronize: false`.
- It adds no npm dependency: it reuses the versions of B12.
