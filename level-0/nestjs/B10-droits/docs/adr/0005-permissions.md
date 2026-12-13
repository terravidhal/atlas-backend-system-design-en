# ADR-0005 — Two roles and ownership checked in the service

> **Date**: December 6, 2026.
> **Status**: proposed, to be validated by the decision-maker.
> **Context**: chapter B10, after B09 (relations) and B05 (server-side session).

## 1. Context

B05 authenticates an account and protects routes with `GardeSession`. But any
valid session can still modify any material. The project needs two levels:

- an ordinary account manages its own items;
- an administrator can act on all items and consult the accounts.

B02's initial model allowed three roles (`membre`, `moderateur`, `admin`). No
business rule uses `moderateur`. Keeping three values complicates the reading
without bringing any real permission.

## 2. Decision

1. **Two roles only**: `utilisateur` and `admin`. Migration `0006` converts
   `membre` and `moderateur` to `utilisateur`, replaces the `CHECK` constraint,
   and changes the default value.
2. **A `@Roles(...)` decorator and a `GardeRoles` guard** read metadata with
   `Reflector`. `GardeRoles` runs after `GardeSession`.
3. **Ownership is checked in the service**, with a minimal view
   `MaterielGestion { id, proprietaireId }`. An administrator bypasses it; an
   ordinary user can only act on their rows.
4. **Refusals are RFC 9457 `403`s** with a dedicated type
   `https://exemple.test/problem/acces-refuse`.
5. **The account list** `GET /utilisateurs` is reserved for admins and never
   returns the password hash.
6. **Deletion of a material is logical**: `masque_le` receives the date, the row
   stays for past loans.

## 3. Alternatives rejected

| Alternative | Why it is not retained here |
|---|---|
| An external policy library | one more dependency for two simple rules; the course first shows the NestJS mechanism |
| Check ownership in the controller | the rule would be duplicated as soon as another caller arrives |
| Check ownership in a guard | the guard would have to load the resource, then the service would reload it; the `404` would arrive before the `403` |
| Keep `membre` and `moderateur` | no permission distinguishes them; three values without real use |
| Physically delete a material | would break the references of past loans |

## 4. Consequences

- The `Role` type and the SQL constraint say the same thing.
- Forgetting `@Roles` on an administration route would make it accessible to any
  logged-in user: the code review must check each route.
- A `403` confirms the existence of the resource. This is accepted for this
  project; a future need for confidentiality could turn some `403`s into `404`s.
- `UtilisateursModule` and `AuthModule` reference each other: both use
  `forwardRef`. A restructuring could remove this cycle later.
- The 06/12 decisions stay unchanged: Argon2id, 8-hour session,
  `HttpOnly`/`SameSite=Lax` cookie, 5 attempts per 15 minutes, RFC 9457, TypeORM
  1.1.4, TypeScript 6.0.3, and `synchronize: false`.

## 5. References

- NestJS — Guards: <https://docs.nestjs.com/guards>.
- NestJS — Authorization: <https://docs.nestjs.com/security/authorization>.
- NestJS — Circular dependency:
  <https://docs.nestjs.com/fundamentals/circular-dependency>.
- OWASP — Authorization Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html>.
- RFC 9457 — Problem Details for HTTP APIs:
  <https://www.rfc-editor.org/rfc/rfc9457.html>.
