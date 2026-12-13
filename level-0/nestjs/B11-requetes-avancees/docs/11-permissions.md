# Permissions, roles and resource ownership

> **Date**: December 6, 2026.
> **Goal**: understand the difference between authentication and authorization,
> then apply two simple rules: a role grants a level of access, ownership grants a
> permission on a specific row.

## 1. Authentication and authorization

**Authentication** answers "who are you?". B05 handles it: a verified password, a
server-side session, an `HttpOnly` cookie.

**Authorization** answers "are you allowed to perform this action?". B10 handles
it. A valid session is not enough: a logged-in user must not modify another
user's equipment.

| Situation | HTTP code | Why |
|---|---|---|
| No cookie, expired session, unknown token | `401` | You must authenticate. Logging in again can change the response. |
| Valid session, insufficient role | `403` | The person is known, but their role does not allow the action. |
| Valid session, not the owner of the resource | `403` | The person is known, but the resource does not belong to them. |
| Resource missing | `404` | There is nothing to modify or read. |

`401` and `403` do not say the same thing. A client that receives `401` can offer
a login; a client that receives `403` must display a refusal, not ask for a
password again.

## 2. Two roles

Project B deliberately keeps few roles:

| Role | Permissions |
|---|---|
| `utilisateur` | publish an item, modify or remove **their own** items, read the catalogue |
| `admin` | the same actions, plus modifying and removing the items of all accounts, and listing the accounts |

A role is a property of the account, stored in `utilisateur.role`. Migration
`0006` replaces the old list (`membre`, `moderateur`, `admin`) with two values and
converts the existing rows. The TypeScript type `Role` mirrors the same list: a
typo shows up at compile time.

The role must not be accepted from a request body. `POST /utilisateurs` ignores a
`role` field thanks to the DTO's strict validation: a client does not choose their
own role.

## 3. A guard that reads a metadata value

NestJS runs guards **before** the controller. A guard can therefore reject the
request without running a single business rule.

`GardeSession` (B05) verifies the cookie and sets `requete.sessionActive`.
`GardeRoles` (B10) reads the metadata set by `@Roles('admin')` and compares the
session's role.

```ts
@Get()
@UseGuards(GardeSession, GardeRoles)
@Roles('admin')
lister(@Query() pagination: ListerUtilisateursDto) {
  // ...
}
```

The order of `@UseGuards` matters: `GardeSession` first, `GardeRoles` next,
because the second needs the session filled in by the first.

The decorator does not perform the check. It attaches a metadata value:

```ts
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
```

The guard reads it back with `Reflector`:

```ts
const roles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
  contexte.getHandler(),
  contexte.getClass(),
]);
```

`getAllAndOverride` prioritizes the method over the class. A route can therefore
be more precise than its controller.

## 4. Resource ownership

A role says "which level", ownership says "which row". An ordinary user can only
modify the items whose `proprietaire_id` equals their identifier. An administrator
bypasses it.

The check is done **in the service**, after loading the minimum:

```ts
const materiel = await this.depot.trouverPourGestion(id);

if (!materiel) {
  throw new NotFoundException(/* ... */);
}

if (utilisateur.role !== 'admin' &&
    materiel.proprietaireId !== utilisateur.id) {
  throw accesRefuse('Seul le propriétaire ... peut effectuer cette action.');
}
```

Three reasons to put it in the service:

1. all callers go through the same rule (controller, future queue worker,
   script);
2. the controller stays thin;
3. the unit test can verify the rule without HTTP or a database.

The repository receives only a minimal view `MaterielGestion { id,
proprietaireId }`. It does not need the name, the categories or the hash to
decide.

## 5. The 403 refusal in RFC 9457 format

The global filter of B04 turns every `HttpException` into
`application/problem+json`. B10 adds a dedicated type:

```json
{
  "type": "https://exemple.test/problem/acces-refuse",
  "title": "Accès refusé",
  "status": 403,
  "detail": "Seul le propriétaire de ce matériel ou un administrateur peut effectuer cette action.",
  "instance": "/materiels/42"
}
```

`instance` is the real path of the request. The client can handle all errors with
the same code: `title`, `status`, `detail` and `instance` are always present. The
detail reveals neither the hash, nor the email, nor the existence of an account.

## 6. Why a `404` before a `403`?

When the resource does not exist, the service returns `404`. When it exists but
belongs to someone else, it returns `403`.

Some systems prefer to return `404` in both cases to avoid confirming the
existence of a resource. This is a trade-off: here, the identifiers are not secret
and an explicit `403` helps the client. The rule is written and tested; it may
change if the confidentiality need increases.

## 7. Logical deletion

`DELETE /materiels/:id` does not delete the row. It fills `masque_le` with today's
date. The public catalogue has already filtered `masque_le IS NULL` since B09. Past
loans therefore keep a valid reference.

The controller responds `204`, without a body. A subsequent read returns `404`.

## 8. Listing the accounts

`GET /utilisateurs` is reserved for administrators. Two guards apply: session then
role. The response is paginated and contains only `UtilisateurVue`, never
`motDePasseHash`.

```json
{
  "donnees": {
    "elements": [
      { "id": 1, "email": "camille@exemple.test", "role": "utilisateur" }
    ],
    "pagination": { "page": 1, "taille": 10, "total": 2, "nombre_pages": 1 }
  },
  "meta": { "chemin": "/utilisateurs", "methode": "GET" }
}
```

## 9. Testing refusals

A permissions test must prove **the refusal**, not only success:

- without a session: `401`;
- with a session of insufficient role: `403` and `application/problem+json`;
- with a valid session but not the owner: `403`;
- with the owner: success;
- with an administrator: success on another user's resource;
- after a refusal, the data has not changed in the database.

The unit tests cover the guard and the service with doubles. The integration tests
replay the same cases against a real PostgreSQL, with real sessions and real HTTP
requests.

## 10. Common errors

| Symptom | Likely cause | Fix |
|---|---|---|
| `403` although the user is the owner | identifiers compared as text and as number | convert the `bigint`s at the repository boundary |
| `401` instead of `403` | `GardeRoles` runs before `GardeSession` | put `GardeSession` first in `@UseGuards` |
| All routes return `403` | metadata read on the wrong target | check `ROLES_KEY` and `getAllAndOverride` |
| `Nest can't resolve dependencies of GardeSession` | the module that uses the guard does not import `AuthModule` | import `AuthModule` or use `forwardRef` |
| `GET /materiels/mes` returns `400` | static route declared after `:id` | declare the static route before the parameterized route |
| A user modifies another user's item | check only in the controller or missing | check ownership in the service |
| The `membre` role violates the constraint | migration `0006` not applied | `npm run migration:run` |
| The account list contains the hash | the repository returns the full entity | return `UtilisateurVue` then `UtilisateurReponse` |

## 11. Sources

Consulted on December 6, 2026.

- NestJS — Guards: <https://docs.nestjs.com/guards> — guards, metadata,
  `Reflector` and roles.
- NestJS — Authorization: <https://docs.nestjs.com/security/authorization> —
  policies, `401` and `403` refusals, row-by-row checks.
- NestJS — Circular dependency:
  <https://docs.nestjs.com/fundamentals/circular-dependency> — `forwardRef`
  between modules.
- OWASP — Authorization Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html>
  — least privilege, deny by default, rule testing.
- OWASP ASVS 5.0.0: <https://asvs.owasp.org/> — access control requirements.
- RFC 9457 — Problem Details for HTTP APIs:
  <https://www.rfc-editor.org/rfc/rfc9457.html> — error format.
- MDN — 403 Forbidden:
  <https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403> —
  difference between `401` and `403`.
- PostgreSQL 18 — `ALTER TABLE`:
  <https://www.postgresql.org/docs/18/sql-altertable.html> — adding and
  replacing a `CHECK` constraint.
- TypeORM — Relations: <https://typeorm.io/docs/relations/relations> — review of
  loading and relation columns.

The explanations and the code are original. No paid course is used.
