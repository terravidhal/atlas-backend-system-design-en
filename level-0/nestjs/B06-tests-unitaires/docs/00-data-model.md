# Data model — B05 version

> **Date**: December 5, 2026.
> **Origin**: the model was designed in chapter B01, then turned into SQL
> migrations and TypeORM entities in chapter B02. B03 adds case-insensitive
> uniqueness of the email. B05 adds two technical tables for authentication:
> `session_utilisateur` and `tentative_connexion`.

## 1. The three business tables

| Table | Role | Primary key | Main constraints |
|---|---|---|---|
| `utilisateur` | account that publishes and borrows | `id` | email unique (case-insensitive), role and status in a closed list |
| `materiel` | item published by a user | `id` | mandatory owner, non-empty name, state in a list |
| `emprunt` | reservation of an item over a period | `id` | consistent dates, no active overlap |

### The two technical tables of B05

| Table | Role | Primary key | Main constraints |
|---|---|---|---|
| `session_utilisateur` | session opened after login | `id` | `jeton_hash` unique, `utilisateur_id` mandatory, `expire_le` mandatory |
| `tentative_connexion` | counting of login failures | `id` | `cle_email` and `cree_le` indexed |

```mermaid
erDiagram
    UTILISATEUR ||--o{ MATERIEL : "owns"
    UTILISATEUR ||--o{ EMPRUNT : "borrows"
    UTILISATEUR ||--o{ SESSION_UTILISATEUR : "opens"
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

    SESSION_UTILISATEUR {
        bigint id PK
        bigint utilisateur_id FK
        text jeton_hash UK
        timestamptz cree_le
        timestamptz expire_le
    }

    TENTATIVE_CONNEXION {
        bigint id PK
        text cle_email
        timestamptz cree_le
    }
```

Each relation in the diagram corresponds to a real foreign key:
`materiel.proprietaire_id`, `emprunt.materiel_id`,
`emprunt.emprunteur_id` and `session_utilisateur.utilisateur_id`.
`tentative_connexion` deliberately has no foreign key: a failure may concern an
email that has no account.

## 2. Entity / table correspondence

| TypeORM entity | Table | File |
|---|---|---|
| `Utilisateur` | `utilisateur` | `src/base-de-donnees/entites/utilisateur.entity.ts` |
| `Materiel` | `materiel` | `src/base-de-donnees/entites/materiel.entity.ts` |
| `Emprunt` | `emprunt` | `src/base-de-donnees/entites/emprunt.entity.ts` |
| `SessionUtilisateur` | `session_utilisateur` | `src/base-de-donnees/entites/session-utilisateur.entity.ts` |
| `TentativeConnexion` | `tentative_connexion` | `src/base-de-donnees/entites/tentative-connexion.entity.ts` |

In B02, the foreign keys are simple columns (`proprietaireId`,
`materielId`, `emprunteurId`). The relation decorators (`ManyToOne`,
`OneToMany`) arrive in chapter B09, when we learn to navigate from one object to
another.

## 3. Why `bigint`

The identifiers are 64-bit integers. The `pg` driver often returns a `bigint` as
a string, to avoid losing precision beyond `Number.MAX_SAFE_INTEGER`. The
infrastructure explicitly converts it to a number at the domain boundary
(`src/catalogue/infrastructure/depot-materiel.typeorm.ts`). This choice avoids
letting a driver detail leak into the rest of the code.

## 4. Constraints and their purpose

| Table | Constraint | What it prevents | Migration |
|---|---|---|---|
| `utilisateur` | `UNIQUE (email)` | two accounts with the same email written identically | 0001 |
| `utilisateur` | `UNIQUE INDEX (lower(email))` | two accounts with the same email up to case | 0003 |
| `utilisateur` | `CHECK (role IN (...))` | an invented role | 0001 |
| `utilisateur` | `CHECK (statut IN (...))` | an invented status | 0001 |
| `materiel` | `proprietaire_id REFERENCES utilisateur` | an item without an owner | 0001 |
| `materiel` | `CHECK (length(trim(nom)) > 0)` | an empty name | 0001 |
| `materiel` | `CHECK (etat IN (...))` | an invented state | 0001 |
| `emprunt` | `CHECK (retour_prevu_le > debut_le)` | impossible dates | 0001 |
| `emprunt` | `CHECK (statut IN (...))` | an invented status | 0001 |
| `emprunt` | `EXCLUDE USING gist (...)` | two active loans that overlap | 0002 |
| `session_utilisateur` | `UNIQUE (jeton_hash)` | two sessions with the same token | 0004 |
| `session_utilisateur` | `utilisateur_id REFERENCES utilisateur ON DELETE CASCADE` | an orphan session; sessions go away with the account | 0004 |
| `session_utilisateur` | `expire_le NOT NULL` | a session without an end date | 0004 |

A database constraint protects the data **even if another program writes to the
database**. A test protects the behavior of the API. The two are complementary.

## 4 bis. Email uniqueness

Two rules complement each other:

1. `UNIQUE (email)` compares the strings as they are;
2. `UNIQUE INDEX utilisateur_email_normalise_cle ON utilisateur (lower(email))`
   compares the lowercase version.

The application also normalizes the email before insertion (`trim` then
`toLowerCase`). A `POST /utilisateurs` request with `Camille@Exemple.Test`
therefore creates the account `camille@exemple.test`.

The functional index is the last barrier: even if another program writes to the
database without going through the API, it cannot create two accounts that
differ only by case.

## 5. The exclusion constraint

The rule "no two active loans on the same item at the same dates" is not
expressed with a simple `UNIQUE`. A `UNIQUE (materiel_id)` would forbid **all**
loans of the same item, even past ones.

The exclusion constraint combines two conditions:

1. the same `materiel_id`;
2. two date ranges that overlap.

```sql
ALTER TABLE emprunt
  ADD CONSTRAINT pas_de_chevauchement
  EXCLUDE USING gist (
    materiel_id WITH =,
    daterange(debut_le, retour_prevu_le, '[]') WITH &&
  )
  WHERE (statut IN ('en_attente', 'accepte', 'en_cours'));
```

It needs the `btree_gist` extension, which allows using the equality operator in
a GiST index. A `en_attente` request reserves the dates while the lender
answers: this is a design decision of project B.

## 6. Indexes

| Table | Index | Target query |
|---|---|---|
| `materiel` | `materiel_proprietaire_id_idx` | "my items" |
| `materiel` | `materiel_cree_le_idx` | catalog sorted by date |
| `materiel` | `materiel_visible_idx` (partial) | public catalog without hidden sheets |
| `emprunt` | `emprunteur_id` | "my loans" |
| `emprunt` | `materiel_id` | availability of an item |
| `utilisateur` | `utilisateur_email_normalise_cle` (unique) | prevent two accounts with the same email up to case |
| `session_utilisateur` | `session_utilisateur_utilisateur_id_idx` | find and delete the sessions of an account |
| `session_utilisateur` | `session_utilisateur_expire_le_idx` | list the sessions to clean up |
| `tentative_connexion` | `tentative_connexion_cle_email_cree_le_idx` | count recent failures per email |

The index of the exclusion constraint already serves the overlap searches by
item. We do not add an index without a measured query that justifies it.

## 7. Migrations

| Migration | File | Content | Reversible |
|---|---|---|---|
| 0001 | `1764850000000-CreerSchemaInitial.ts` | extension, three tables, keys, `CHECK`, `UNIQUE` | yes |
| 0002 | `1764850100000-AjouterContraintesEtIndex.ts` | exclusion constraint and indexes | yes |
| 0003 | `1764850200000-AjouterEmailNormaliseUtilisateur.ts` | unique index on `lower(email)` | yes |
| 0004 | `1764850300000-AjouterSessionsEtTentatives.ts` | `session_utilisateur` and `tentative_connexion` | yes |

The commands to create, run, revert and inspect migrations are in
[`02-migrations.md`](02-migrations.md).

## 8. Deletion and retention

- An account is not deleted as long as a loan exists. Anonymization is
  considered; the exact duration remains an open question.
- An item with a history is hidden (`masque_le`), not deleted.
- A loan is never deleted: it proves the lending.
- An expired session is deleted along the way during a validation, or by a
  cleanup job to be planned.
- A login attempt is used only for counting: it can be purged after the
  fifteen-minute window.
- The retention durations will be decided before going into service.

## 9. Sources

For the security of sessions and passwords, see
[`06-authentication.md`](06-authentication.md). Consulted on December 4,
2026.

- PostgreSQL 18 — Constraints:
  <https://www.postgresql.org/docs/18/ddl-constraints.html>.
- PostgreSQL 18 — Identity columns:
  <https://www.postgresql.org/docs/18/ddl-identity-columns.html>.
- PostgreSQL 18 — `btree_gist`:
  <https://www.postgresql.org/docs/18/btree-gist.html>.
- PostgreSQL 18 — Range types:
  <https://www.postgresql.org/docs/18/rangetypes.html>.
- PostgreSQL 18 — `CREATE INDEX`:
  <https://www.postgresql.org/docs/18/sql-createindex.html>.
- node-postgres — Data Types:
  <https://node-postgres.com/features/types>.
