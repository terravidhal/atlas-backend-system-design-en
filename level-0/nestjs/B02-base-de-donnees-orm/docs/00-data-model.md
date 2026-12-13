# Data model — B02 version

> **Status**: proposal, to be validated by the decision-maker.
> **Date**: December 4, 2026.
> **Origin**: the model was designed in chapter B01. B02 turns it into SQL
> migrations and TypeORM entities.

## 1. The three tables

| Table | Role | Primary key | Main constraints |
|---|---|---|---|
| `utilisateur` | account that publishes and borrows | `id` | unique email, role and status in a closed list |
| `materiel` | item published by a user | `id` | mandatory owner, non-empty name, state in a list |
| `emprunt` | reservation of an item over a period | `id` | consistent dates, no active overlap |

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

Each relation in the diagram maps to a real foreign key:
`materiel.proprietaire_id`, `emprunt.materiel_id`, and `emprunt.emprunteur_id`.

## 2. Entity / table mapping

| TypeORM entity | Table | File |
|---|---|---|
| `Utilisateur` | `utilisateur` | `src/base-de-donnees/entites/utilisateur.entity.ts` |
| `Materiel` | `materiel` | `src/base-de-donnees/entites/materiel.entity.ts` |
| `Emprunt` | `emprunt` | `src/base-de-donnees/entites/emprunt.entity.ts` |

In B02, foreign keys are plain columns (`proprietaireId`, `materielId`,
`emprunteurId`). The relation decorators (`ManyToOne`, `OneToMany`) arrive in
chapter B09, when we learn to navigate from one object to another.

## 3. Why `bigint`

The identifiers are 64-bit integers. The `pg` driver often returns a `bigint` as
a string, so as not to lose precision beyond `Number.MAX_SAFE_INTEGER`. The
infrastructure converts explicitly to a number at the domain boundary
(`src/catalogue/infrastructure/depot-materiel.typeorm.ts`). This choice avoids
leaking a driver detail into the rest of the code.

## 4. Constraints and their purpose

| Table | Constraint | What it prevents | Migration |
|---|---|---|---|
| `utilisateur` | `UNIQUE (email)` | two accounts with the same email | 0001 |
| `utilisateur` | `CHECK (role IN (...))` | an invented role | 0001 |
| `utilisateur` | `CHECK (statut IN (...))` | an invented status | 0001 |
| `materiel` | `proprietaire_id REFERENCES utilisateur` | an item without an owner | 0001 |
| `materiel` | `CHECK (length(trim(nom)) > 0)` | an empty name | 0001 |
| `materiel` | `CHECK (etat IN (...))` | an invented state | 0001 |
| `emprunt` | `CHECK (retour_prevu_le > debut_le)` | impossible dates | 0001 |
| `emprunt` | `CHECK (statut IN (...))` | an invented status | 0001 |
| `emprunt` | `EXCLUDE USING gist (...)` | two active loans that overlap | 0002 |

A database constraint protects the data **even if another program writes to the
database**. A test protects the API's behavior. The two are complementary.

## 5. The exclusion constraint

The rule "no two active loans on the same item on the same dates" cannot be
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

It needs the `btree_gist` extension, which allows the equality operator to be
used in a GiST index. A request `en_attente` reserves the dates while the lender
answers: this is a design decision, proposed for validation by you.

## 6. Indexes

| Table | Index | Target query |
|---|---|---|
| `materiel` | `materiel_proprietaire_id_idx` | "my equipment" |
| `materiel` | `materiel_cree_le_idx` | catalog sorted by date |
| `materiel` | `materiel_visible_idx` (partial) | public catalog without masked records |
| `emprunt` | `emprunteur_id` | "my loans" |
| `emprunt` | `materiel_id` | availability of an item |

The exclusion constraint's index already serves the overlap lookups by item. We
do not add an index without a measured query that justifies it.

## 7. Migrations

| Migration | File | Content | Reversible |
|---|---|---|---|
| 0001 | `1764850000000-CreerSchemaInitial.ts` | extension, three tables, keys, `CHECK`, `UNIQUE` | yes |
| 0002 | `1764850100000-AjouterContraintesEtIndex.ts` | exclusion constraint and indexes | yes |

The commands to create, run, revert, and inspect the migrations are in
[`02-migrations.md`](02-migrations.md).

## 8. Deletion and retention

- An account is not deleted as long as a loan exists. Anonymization is being
  considered; the exact duration remains an open question.
- An item with a history is masked (`masque_le`), not deleted.
- A loan is never deleted: it proves the loan.
- The retention periods will be decided before going live.

## 9. Sources

Consulted on December 4, 2026.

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
