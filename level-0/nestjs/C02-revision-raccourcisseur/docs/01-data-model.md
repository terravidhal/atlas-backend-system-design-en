# Data model

## 1. Entities

| Entity | Purpose | Invariants |
|---|---|---|
| `utilisateur` | An account | unique email (case-insensitive), role `utilisateur` or `admin`, status `actif` or `suspendu` |
| `lien` | A short code and its URL | unique code in the format `^[0-9a-z]{4,12}$`, not reserved; absolute `http`/`https` URL without credentials; future expiration |
| `clic` | A successful redirect | always references an existing link, never modified, no personal data |
| `etiquette` | A tag | unique name and slug |
| `lien_etiquette` | Many-to-many join | composite primary key `(lien_id, etiquette_id)` |
| `session_utilisateur` | Server-side session | only the token's SHA-256 hash is stored |
| `tentative_connexion` | Failed login | only a hash of the email is stored |

The status of a link (`ACTIF`, `EXPIRE`, `SUPPRIME`) is not stored: it is
computed on read from `expire_le` and `supprime_le`.

## 2. Diagram

```mermaid
erDiagram
    UTILISATEUR ||--o{ LIEN : "crée"
    LIEN ||--o{ CLIC : "reçoit"
    LIEN }o--o{ ETIQUETTE : "rangé par"
    UTILISATEUR ||--o{ SESSION_UTILISATEUR : "ouvre"
    UTILISATEUR ||--o{ TENTATIVE_CONNEXION : "subit"

    UTILISATEUR {
        bigint id PK
        text email UK
        text nom
        text mot_de_passe_hash
        text role
        text statut
        timestamptz cree_le
    }
    LIEN {
        uuid id PK
        bigint proprietaire_id FK
        varchar code UK
        text url_originale
        timestamptz expire_le
        timestamptz supprime_le
        timestamptz cree_le
    }
    CLIC {
        bigint id PK
        uuid lien_id FK
        timestamptz clique_le
    }
    ETIQUETTE {
        bigint id PK
        text nom UK
        text slug UK
    }
```

## 3. Main constraints

| Table | Constraint | Reason |
|---|---|---|
| `lien` | `code UNIQUE` | two links do not share a code |
| `lien` | `code ~ '^[0-9a-z]{4,12}$'` | stable, unambiguous format |
| `lien` | `code NOT IN (...)` | do not hide an API route |
| `lien` | `char_length(url_originale) BETWEEN 1 AND 2048` | bound the storage |
| `lien` | `url_originale ~* '^https?://'` | reject `javascript:`, `data:`, `ftp:` |
| `lien` | `url_originale !~* '^[a-z]+://[^/?#]*@'` | reject credentials in the URL |
| `lien` | `expire_le IS NULL OR expire_le > cree_le` | a past expiration at creation is rejected |
| `clic` | `lien_id REFERENCES lien(id) ON DELETE CASCADE` | no orphaned click |
| `session_utilisateur` | `jeton_hash UNIQUE` | one token, one session |
| `utilisateur` | unique index `lower(email)` | one email = one account |

## 4. Indexes and targeted queries

| Index | Targeted query |
|---|---|
| `lien_visible_cree_idx` (partial `supprime_le IS NULL`) | list by descending date |
| `lien_supprime_cree_idx` (partial `supprime_le IS NOT NULL`) | deletion history |
| `lien_code_recherche_trgm_idx` (GIN `lower(code)`) | `%word%` search in the code |
| `lien_url_recherche_trgm_idx` (GIN `lower(url_originale)`) | `%word%` search in the URL |
| `lien_etiquette_etiquette_id_idx` | all links of a tag |
| `clic_lien_date_idx` | statistics for a link and counting |
| `utilisateur_email_normalise_cle` | case-insensitive uniqueness |

The trigram indexes use the `pg_trgm` extension, provided with PostgreSQL 18.

## 5. Migrations

| Number | Description | Reversible |
|---|---|---|
| `1765000000000` | initial schema: utilisateur, lien, clic and base indexes | yes |
| `1765000100000` | unique index `lower(email)` | yes |
| `1765000200000` | sessions and login attempts | yes |
| `1765000300000` | tags and join table | yes |
| `1765000400000` | `utilisateur` and `admin` roles | yes |
| `1765000500000` | `pg_trgm`, search and list indexes | yes |

`synchronize: false`: the schema changes only through migration.
