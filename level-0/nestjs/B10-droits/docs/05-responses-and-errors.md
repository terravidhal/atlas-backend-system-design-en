# Responses, errors, and pagination

> **Date**: December 5, 2026.
> **Goal**: explain how a NestJS API shapes its responses, hides sensitive
> fields, always returns a readable error, and paginates a list.

## 1. The problem

An API that sometimes responds `{ "id": 4 }`, sometimes `[{ "id": 4 }]`,
sometimes plain text, forces every client to write a special case. One error in
French, another in English, a `409` in text and a `400` in an object make the
handling even more fragile.

B04 fixes three rules:

1. a successful response **always** has the same envelope;
2. an error **always** has the same format, described by RFC 9457;
3. a field added by mistake to an object **never** comes out by accident.

## 2. The response envelope

```json
{
  "donnees": { "id": 4, "nom": "Camille" },
  "meta": {
    "chemin": "/utilisateurs/4",
    "methode": "GET",
    "horodatage": "2026-12-05T10:00:00.000Z"
  }
}
```

- `donnees` contains what the controller returns;
- `meta` contains information about the request, not about the business data.

A paginated list keeps the same envelope:

```json
{
  "donnees": {
    "elements": [{ "id": 1, "nom": "Perceuse" }],
    "pagination": {
      "page": 1,
      "taille": 10,
      "total": 3,
      "nombre_pages": 1
    }
  },
  "meta": { "chemin": "/materiels", "methode": "GET", "horodatage": "..." }
}
```

```mermaid
flowchart LR
    A["Controller<br/>returns the data"] --> B["ClassSerializerInterceptor<br/>removes non-exposed fields"]
    B --> C["EnveloppeReponseInterceptor<br/>adds donnees and meta"]
    C --> D["TempsReponseInterceptor<br/>adds X-Reponse-Temps"]
    D --> E["JSON sent to the client"]
```

The order matters. On the response path, Nest runs the interceptors in the
reverse order of their declaration. We therefore declare `Temps`, then
`Enveloppe`, then `ClassSerializer`: serialization happens first, and the
envelope contains only clean fields.

## 3. Never let the hash out

The password is hashed in B03. The hash remains a secret: it must not appear in a
response, even partially.

Two barriers are in place:

1. the domain manipulates a view without the hash (`UtilisateurVue`) for the
   usual uses;
2. the response class removes any non-exposed field, even if someone adds it
   later.

```ts
@Exclude()
export class UtilisateurReponse {
  @Expose() id!: number;
  @Expose() email!: string;
  @Expose() nom!: string;
  @Expose() role!: string;
  @Expose() statut!: string;
  @Expose({ name: 'cree_le' }) creeLe!: string;

  // Present in the object, never in the JSON.
  motDePasseHash?: string;
}
```

```mermaid
flowchart LR
    A["PostgreSQL row<br/>mot_de_passe_hash"] --> B["UtilisateurDetail<br/>(internal)"]
    B --> C["UtilisateurReponse<br/>with the hash in the object"]
    C --> D["@Exclude / @Expose"]
    D --> E["JSON without the hash"]
```

The unit test deliberately builds an object that contains the hash, then checks
that `instanceToPlain` does not keep it. The e2e test creates an account, reads
the record, and scans the whole JSON for `motDePasseHash`, `mot_de_passe_hash`,
and the string `$argon2id$`.

**Takeaway.** Serialization is not the only protection: it is the last one. We
also avoid loading or transmitting the hash when it is not necessary.

## 4. A single error format

RFC 9457 describes a "problem details" object:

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

- `type`: identifier of the problem type. `about:blank` is the default value
  provided by the RFC;
- `title`: readable summary, stable for a given status;
- `status`: HTTP code, repeated in the body;
- `detail`: explanation for this precise request;
- `instance`: requested path;
- `erreurs`: list of validation messages, only for a `400`.

```mermaid
flowchart TD
    A["Exception raised"] --> B{"HttpException?"}
    B -->|yes| C["Keep the status<br/>and the message"]
    B -->|no| D["Neutral 500<br/>detail hidden from the client"]
    C --> E["Add type, title,<br/>status, detail, instance"]
    D --> E
    E --> F["Content-Type:<br/>application/problem+json"]
```

An unexpected error never shows its technical message to the client. The server
keeps it in its logs. A leak of a stack trace or an SQL query is useful
information for an attacker.

Since B05, a `429` response can add an extension field `retry_after_secondes`. RFC
9457 allows these extra fields:

```json
{
  "type": "https://exemple.test/problem/trop-de-tentatives",
  "title": "Trop de tentatives",
  "status": 429,
  "detail": "Trop d'essais de connexion. Réessaie dans 15 minutes.",
  "instance": "/sessions",
  "retry_after_secondes": 900
}
```

## 5. Simple pagination

A list without a limit can become very heavy. We therefore ask for two numbers:

- `page`, starting at 1;
- `taille`, between 1 and 50 (10 by default).

```text
GET /materiels?page=2&taille=2
```

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant CT as CatalogueController
    participant S as CatalogueService
    participant D as DepotMaterielTypeOrm
    participant DB as PostgreSQL

    C->>CT: GET /materiels?page=2&taille=2
    CT->>S: listerMateriels({ page: 2, taille: 2 })
    S->>D: listerVisibles(2, 2)
    D->>DB: SELECT ... LIMIT 2 OFFSET 2<br/>+ COUNT
    DB-->>D: 1 row, total 3
    D-->>S: elements, total
    S-->>CT: elements + pagination
    CT-->>C: JSON envelope
```

`findAndCount` does two things in one call: it returns the rows of the page and
the total number of matching rows. The service computes
`nombre_pages = ceil(total / taille)`.

Pagination by `page` and `taille` is easy to understand. It has a known limit:
if rows are inserted while you scroll through the pages, the same row can appear
twice. The advanced chapters will explain cursor-based pagination, which is more
stable for large volumes.

## 6. What the chapter does not do yet

- B05 adds authentication and two protected routes (`DELETE /sessions` and
  `GET /sessions/moi`). The record `GET /utilisateurs/{id}` remains public: the
  permissions by role and by owner arrive in B10;
- no search or filter: the advanced queries arrive in B11;
- no cursor-based pagination;
- no `suivant` and `precedent` links in the response: the numbers are enough for
  this level.

## 7. Sources

Consulted on December 5, 2026.

- NestJS — Interceptors: <https://docs.nestjs.com/interceptors>
- NestJS — Exception filters: <https://docs.nestjs.com/exception-filters>
- NestJS — Serialization: <https://docs.nestjs.com/techniques/serialization>
- NestJS — Validation: <https://docs.nestjs.com/techniques/validation>
- class-transformer — repository and documentation:
  <https://github.com/typestack/class-transformer>
- class-validator — repository and documentation:
  <https://github.com/typestack/class-validator>
- RFC 9457 — Problem Details for HTTP APIs:
  <https://www.rfc-editor.org/rfc/rfc9457.html>
- RFC 9110 — HTTP Semantics (status codes):
  <https://www.rfc-editor.org/rfc/rfc9110.html>
- OWASP ASVS 5.0.0: <https://asvs.owasp.org/>
- OWASP API Security Top 10 — Broken Object Property Level Authorization:
  <https://owasp.org/API-Security/editions/2023/en/0xa3-broken-object-property-level-authorization/>
- OWASP — Error Handling Cheat Sheet:
  <https://cheatsheetseries.owasp.org/cheatsheets/Error_Handling_Cheat_Sheet.html>
