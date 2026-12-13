# Data model — Equipment lending between neighbours

> **Status**: proposal, to be validated by the decision-maker.
> **Date**: 4 December 2026.
> **Scope**: the three entities of the core business — user, equipment, loan.
> Photos, reports and audit logs will come later, once their need is clarified.

## 1. Entities

| Entity | Role | Invariants |
|---|---|---|
| `utilisateur` | account that publishes and borrows | unique email, hashed password, valid role and status |
| `materiel` | item published by a user | single owner, non-empty name, state in a closed list |
| `emprunt` | reservation of equipment over a period | consistent dates, no active overlap, valid state transitions |

## 2. ER diagram

```mermaid
erDiagram
    UTILISATEUR ||--o{ MATERIEL : "owns"
    UTILISATEUR ||--o{ EMPRUNT : "borrows"
    MATERIEL ||--o{ EMPRUNT : "concerns"

    UTILISATEUR {
        bigint id PK
        text email UK
        text nom
        text mot_de_passe_hash
        text role
        text statut
        timestamptz cree_le
    }

    MATERIEL {
        bigint id PK
        bigint proprietaire_id FK
        text nom
        text etat
        text description
        timestamptz masque_le
        timestamptz cree_le
    }

    EMPRUNT {
        bigint id PK
        bigint materiel_id FK
        bigint emprunteur_id FK
        date debut_le
        date retour_prevu_le
        date retourne_le
        text statut
        timestamptz cree_le
    }
```

Each relation in the diagram corresponds to a real foreign key:
`materiel.proprietaire_id`, `emprunt.materiel_id` and `emprunt.emprunteur_id`.

## 3. Data dictionary (extract)

| Data | Meaning | Type | Required | Constraint | Example |
|---|---|---|---|---|---|
| `utilisateur.email` | login identifier | text | yes | unique, email format, 254 max | `voisin@exemple.test` |
| `utilisateur.nom` | display name | text | yes | non-empty, 120 max | `Camille` |
| `utilisateur.mot_de_passe_hash` | password fingerprint | text | yes | never in clear | `$argon2id$...` |
| `utilisateur.role` | permissions of the account | text | yes | `membre`, `moderateur`, `admin` | `membre` |
| `utilisateur.statut` | state of the account | text | yes | `actif`, `suspendu` | `actif` |
| `materiel.nom` | name of the equipment | text | yes | non-empty, 120 max | `Perceuse` |
| `materiel.etat` | declared state | text | yes | `neuf`, `bon`, `use` | `bon` |
| `materiel.description` | optional detail | text | no | 2000 max | `With its box.` |
| `materiel.masque_le` | masking date | timestamp | no | `NULL` if visible | `2026-12-04T10:00:00Z` |
| `emprunt.debut_le` | start of the loan | date | yes | before the planned return | `2026-01-10` |
| `emprunt.retour_prevu_le` | planned return | date | yes | after the start | `2026-01-17` |
| `emprunt.retourne_le` | actual return | date | no | filled in at closing | `2026-01-16` |
| `emprunt.statut` | state of the loan | text | yes | closed list | `en_attente` |

## 4. Constraints

| Table | Constraint | Reason | Rule |
|---|---|---|---|
| `utilisateur` | `email UNIQUE` | one account per email | RG-10 |
| `utilisateur` | `CHECK (role IN (...))` | avoid an unknown role | RG-10 |
| `utilisateur` | `CHECK (statut IN (...))` | avoid an unknown status | RG-06 |
| `materiel` | `proprietaire_id NOT NULL REFERENCES utilisateur` | a mandatory owner | RG-01 |
| `materiel` | `CHECK (length(trim(nom)) > 0)` | non-empty name | — |
| `materiel` | `CHECK (etat IN (...))` | state in the list | — |
| `emprunt` | `CHECK (retour_prevu_le > debut_le)` | consistent dates | RG-04 |
| `emprunt` | `CHECK (statut IN (...))` | status in the list | RG-05 |
| `emprunt` | `EXCLUDE USING gist (...)` | no active overlap | RG-03 |

### Why an exclusion constraint

A simple `UNIQUE` on `materiel_id` would forbid **all** loans of the same
equipment, even past ones. The exclusion constraint says: « for the same
equipment, two active periods cannot overlap ». It needs the `btree_gist`
extension, which allows combining equality on `materiel_id` and overlap on a
date range.

A request with the status `en_attente` counts as active: it reserves the dates
while the lender responds. This is a design choice, proposed for validation.
Question Q-05 (lifetime of a request) must be settled before going live.

## 5. PostgreSQL overview

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE utilisateur (
    id                 BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email              TEXT   NOT NULL UNIQUE,
    nom                TEXT   NOT NULL CHECK (length(trim(nom)) > 0),
    mot_de_passe_hash  TEXT   NOT NULL,
    role               TEXT   NOT NULL DEFAULT 'membre'
                       CHECK (role IN ('membre', 'moderateur', 'admin')),
    statut             TEXT   NOT NULL DEFAULT 'actif'
                       CHECK (statut IN ('actif', 'suspendu')),
    cree_le            TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE materiel (
    id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    proprietaire_id  BIGINT NOT NULL REFERENCES utilisateur (id),
    nom              TEXT   NOT NULL CHECK (length(trim(nom)) > 0),
    etat             TEXT   NOT NULL CHECK (etat IN ('neuf', 'bon', 'use')),
    description      TEXT,
    masque_le        TIMESTAMPTZ,
    cree_le          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE emprunt (
    id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    materiel_id       BIGINT NOT NULL REFERENCES materiel (id),
    emprunteur_id     BIGINT NOT NULL REFERENCES utilisateur (id),
    debut_le          DATE   NOT NULL,
    retour_prevu_le   DATE   NOT NULL,
    retourne_le       DATE,
    statut            TEXT   NOT NULL DEFAULT 'en_attente'
                       CHECK (statut IN (
                         'en_attente', 'accepte', 'refuse',
                         'annule', 'en_cours', 'termine', 'litige'
                       )),
    cree_le           TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (retour_prevu_le > debut_le)
);

-- Two active loans cannot overlap on the same equipment.
ALTER TABLE emprunt
    ADD CONSTRAINT pas_de_chevauchement
    EXCLUDE USING gist (
        materiel_id WITH =,
        daterange(debut_le, retour_prevu_le, '[]') WITH &&
    )
    WHERE (statut IN ('en_attente', 'accepte', 'en_cours'));
```

The SQL above is a **design overview**, not yet a migration. Versioned
migrations arrive in chapter B02.

## 6. Indexes

| Table | Columns | Type | Targeted query |
|---|---|---|---|
| `utilisateur` | `email` | unique B-tree | login, uniqueness |
| `materiel` | `proprietaire_id` | B-tree | « my equipment » |
| `materiel` | `cree_le` | B-tree | catalog sorted by date |
| `materiel` | `(masque_le)` partial `WHERE masque_le IS NULL` | B-tree | public catalog |
| `emprunt` | `emprunteur_id` | B-tree | « my loans » |
| `emprunt` | `materiel_id` | B-tree | availability of an equipment item |

The exclusion index in section 5 already serves the overlap searches by
equipment. We do not create an additional index without a measured query that
justifies it.

## 7. Planned migrations

| Number | Description | Reversible? |
|---|---|---|
| 0001 | create `utilisateur`, `materiel`, `emprunt` with keys, `CHECK` and `UNIQUE` | yes |
| 0002 | add `btree_gist`, the exclusion constraint and the indexes | yes |
| 0003 | add the photo, report and audit log tables (later) | yes |

## 8. Deletion and history

- **Account**: real deletion forbidden as long as a loan exists. Anonymisation
  is considered; the exact duration remains question Q-01.
- **Equipment**: logical deletion via `masque_le` when it has a history. Real
  deletion is only possible without a loan.
- **Loan**: never deleted, because it proves the loan. Retention duration to be
  decided (Q-01).
- **Audit log**: append only, duration to be decided (Q-02).

## 9. Sources

- PostgreSQL — Constraints:
  <https://www.postgresql.org/docs/current/ddl-constraints.html>.
- PostgreSQL — `btree_gist`:
  <https://www.postgresql.org/docs/current/btree-gist.html>.
- PostgreSQL — Range types:
  <https://www.postgresql.org/docs/current/rangetypes.html>.
- ISO 8601-1:2019 — dates and times:
  <https://www.iso.org/standard/70907.html>.
- RFC 3339 — timestamps:
  <https://www.rfc-editor.org/rfc/rfc3339.html>.
