# API routes — Equipment lending between neighbours

> **Status**: proposal, to be validated by the decision-maker.
> **Date**: 4 December 2026.
> **Contract**: [`openapi.yaml`](../openapi.yaml) (OpenAPI 3.1).
> **Error format**: RFC 9457, `application/problem+json`.

## 1. Conventions

- Resources are plural: `/utilisateurs`, `/materiels`, `/emprunts`.
- Identifiers are positive integers (PostgreSQL `bigint` type).
- Calendar dates use the `date` format (RFC 3339, section 5.6).
- Timestamps use the `date-time` format (RFC 3339).
- An error always responds with the same `Problem` schema.
- Lists are paginated with `page` and `limit` (maximum 100).
- Actions that change the state of a loan are sub-resources:
  `/emprunts/{id}/acceptation`, `/emprunts/{id}/refus`, `/emprunts/{id}/retour`.
- Authentication uses a session cookie named `session`. The mechanism will be
  built in chapter B05; the contract already describes it.

## 2. Route table

| Method | Route | Auth | Success | Errors | Role |
|---|---|---|---|---|---|
| `GET` | `/sante` | no | `200` | — | check that the API responds |
| `POST` | `/utilisateurs` | no | `201` | `400`, `409` | create an account |
| `POST` | `/sessions` | no | `201` | `400`, `401`, `429` | log in |
| `DELETE` | `/sessions` | session | `204` | `401` | log out |
| `GET` | `/materiels` | no | `200` | `400` | list the catalog |
| `POST` | `/materiels` | session | `201` | `400`, `401`, `403` | publish equipment |
| `GET` | `/materiels/{id}` | no | `200` | `404` | read a listing |
| `POST` | `/emprunts` | session | `201` | `400`, `401`, `403`, `409` | request a loan |
| `GET` | `/emprunts/{id}` | session | `200` | `401`, `403`, `404` | read a loan |
| `POST` | `/emprunts/{id}/acceptation` | session | `200` | `401`, `403`, `404`, `409` | accept |
| `POST` | `/emprunts/{id}/refus` | session | `200` | `401`, `403`, `404`, `409` | refuse |
| `POST` | `/emprunts/{id}/retour` | session | `200` | `401`, `403`, `404`, `409` | declare the return |
| `GET` | `/utilisateurs/moi/emprunts` | session | `200` | `401` | list their own loans |

The moderation routes (`POST /moderation/utilisateurs/{id}/suspension`) and the
report routes will be added to the contract in chapter B10. They exist in the
requirements, not yet in the minimal contract.

## 3. Detail of important cases

### Create an account

```http
POST /utilisateurs
Content-Type: application/json

{
  "email": "voisin@exemple.test",
  "nom": "Camille",
  "mot_de_passe": "un-mot-de-passe-de-12-caracteres-minimum"
}
```

Response `201`:

```json
{
  "id": 1,
  "email": "voisin@exemple.test",
  "nom": "Camille",
  "role": "membre",
  "statut": "actif",
  "cree_le": "2026-12-04T10:00:00Z"
}
```

An email already used returns `409`:

```json
{
  "type": "https://exemple.test/problem/email-deja-utilise",
  "title": "Email déjà utilisé",
  "status": 409,
  "detail": "Un compte existe déjà avec cet email.",
  "instance": "/utilisateurs"
}
```

### Request a loan

```http
POST /emprunts
Content-Type: application/json
Cookie: session=...

{
  "materiel_id": 12,
  "debut_le": "2026-01-10",
  "retour_prevu_le": "2026-01-17"
}
```

- `201`: the request is created with the status `en_attente`.
- `400`: inconsistent dates (return before start).
- `403`: suspended account or equipment belonging to the borrower.
- `409`: overlap with an active loan.

## 4. What is actually implemented in B01

Only the `GET /sante` route exists in the chapter code. The other routes are
**designed** in the contract and will be implemented progressively:

| Chapter | Routes |
|---|---|
| B03 | `POST /utilisateurs` |
| B05 | `POST /sessions`, `DELETE /sessions` |
| B09 | `GET /materiels`, `POST /materiels`, `GET /materiels/{id}` |
| B10 | loans and moderation |

This separation is intentional: the contract is written before the code, then the
code catches up with it. That is the rule of the method.

## 5. Sources

- OpenAPI Specification 3.1.0:
  <https://spec.openapis.org/oas/v3.1.0.html>.
- RFC 9457 — Problem Details for HTTP APIs:
  <https://www.rfc-editor.org/rfc/rfc9457.html>.
- RFC 9110 — HTTP Semantics:
  <https://www.rfc-editor.org/rfc/rfc9110.html>.
- RFC 3339 — Date and Time on the Internet:
  <https://www.rfc-editor.org/rfc/rfc3339.html>.
- Zalando RESTful API Guidelines:
  <https://opensource.zalando.com/restful-api-guidelines/>.
