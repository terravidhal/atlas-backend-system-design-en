# API, errors, and security

## 1. Responses

All successful responses go through the common envelope from B04:

```json
{
  "donnees": {},
  "meta": {
    "chemin": "/liens",
    "methode": "GET",
    "horodatage": "2026-12-07T10:00:00.000Z"
  }
}
```

Errors use `application/problem+json` (RFC 9457):

```json
{
  "type": "https://exemple.test/problem/lien-introuvable",
  "title": "Ressource introuvable",
  "status": 404,
  "detail": "Aucun lien ne correspond à ce code.",
  "instance": "/abcd1234"
}
```

## 2. Status codes

| Code | When |
|---|---|
| `200` | read, list, update, statistics |
| `201` | creation of an account, a link, or a session |
| `204` | logout, soft delete |
| `302` | redirect to the original URL |
| `400` | invalid body or parameters, rejected URL or expiration |
| `401` | missing or invalid session |
| `403` | valid session but insufficient permission |
| `404` | unknown link, code, or account |
| `409` | alias or email already in use |
| `410` | expired or deleted link |
| `429` | more than 5 login attempts in 15 minutes |
| `503` | database unavailable or code generation impossible |

## 3. Authentication and session

- The password is hashed with Argon2id (`memoryCost` 19 456, `timeCost` 2,
  `parallelism` 1), as in B03.
- A login creates an 8-hour server-side session. The random token goes into an
  `HttpOnly`, `SameSite=Lax` cookie, `Secure` in production.
- Only the token's SHA-256 hash is stored in the database.
- Five failures within a 15-minute window return `429`.
- The failure message is the same for an unknown email, a wrong password, or a
  suspended account.

## 4. Permissions

| Action | Who |
|---|---|
| Create a link | any session; the owner comes from the session |
| Read a link | everyone |
| Update or delete | the owner or an `admin` |
| List accounts | `admin` only |

The service checks ownership before updating. Another user receives `403`, not
`401`: logging in again would change nothing. The rejection does not reveal
whether the resource exists.

## 5. Redirection

- `302` and `Cache-Control: no-store`, never `301`: every click must go back
  through the API to be counted.
- The click is written after the link is resolved. A write error is logged but
  does not block the redirection.
- No IP address, no `browser header`, no cookie is stored.

## 6. Deployment

- Two-stage `Dockerfile`: build with the development dependencies, run with
  `npm ci --omit=dev` and `USER node`.
- `docker compose` waits for PostgreSQL (`service_healthy`) then applies the
  compiled migrations before starting Node.
- `GET /sante` touches nothing; `GET /sante/pret` runs `SELECT 1` and returns
  `503` RFC 9457 if the database does not respond.
- Access logs go to standard output and contain no body, no cookie, no query
  string.
- No real secret is versioned; only `.env.example` is committed.
