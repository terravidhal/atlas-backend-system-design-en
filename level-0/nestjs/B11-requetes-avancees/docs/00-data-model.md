# Data model — B11 version

> **Date**: December 6, 2026.
> **Origin**: the model was designed in chapter B01, then turned into SQL
> migrations and TypeORM entities in chapter B02. B03 adds case-insensitive email
> uniqueness. B05 adds two technical tables for authentication. B09 adds the
> TypeORM relations and the catalogue's many-to-many: `categorie` and
> `materiel_categorie`. B10 reduces the roles to two values, `utilisateur` and
> `admin`, and adds the ownership rules in the catalogue service. B11 adds no
> table: it adds search and sort indexes, and a statistics computation.

## 1. The business tables

| Table | Role | Primary key | Main constraints |
|---|---|---|---|
| `utilisateur` | account that publishes and borrows | `id` | unique email (case-insensitive), role and status in a closed list |
| `materiel` | object published by a user | `id` | mandatory owner, non-empty name, state in a list |
| `emprunt` | reservation of an item over a period | `id` | consistent dates, no active overlap |
| `categorie` | catalogue classification | `id` | unique name, unique slug |
| `materiel_categorie` | many-to-many link | `(materiel_id, categorie_id)` | foreign keys with `ON DELETE CASCADE` |

### The two technical tables of B05

| Table | Role | Primary key | Main constraints |
|---|---|---|---|
| `session_utilisateur` | session opened after login | `id` | unique `jeton_hash`, mandatory `utilisateur_id`, mandatory `expire_le` |
| `tentative_connexion` | counting of login failures | `id` | `cle_email` and `cree_le` indexed |

### The two roles of B10

| Role | What it can do |
|---|---|
| `utilisateur` | manage their own equipment and read the public catalogue |
| `admin` | manage the equipment of all accounts and list the accounts |

The role does not replace ownership: an administrator bypasses it, an ordinary
user can only act on what they own. The rule is written in the catalogue service,
not in the controller.

```mermaid
erDiagram
    UTILISATEUR ||--o{ MATERIEL : "owns"
    UTILISATEUR ||--o{ EMPRUNT : "borrows"
    UTILISATEUR ||--o{ SESSION_UTILISATEUR : "opens"
    MATERIEL ||--o{ EMPRUNT : "concerns"
    MATERIEL }o--o{ CATEGORIE : "classifies"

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

    CATEGORIE {
        bigint id PK
        text nom UK
        text slug UK
        timestamptz cree_le
    }

    MATERIEL_CATEGORIE {
        bigint materiel_id PK, FK
        bigint categorie_id PK, FK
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
`emprunt.emprunteur_id`, `session_utilisateur.utilisateur_id`,
`materiel_categorie.materiel_id` and `materiel_categorie.categorie_id`.
`tentative_connexion` deliberately has no foreign key: a failure can
concern an email that has no account.

## 2. Entity / table mapping

| TypeORM entity | Table | File |
|---|---|---|
| `Utilisateur` | `utilisateur` | `src/base-de-donnees/entites/utilisateur.entity.ts` |
| `Materiel` | `materiel` | `src/base-de-donnees/entites/materiel.entity.ts` |
| `Emprunt` | `emprunt` | `src/base-de-donnees/entites/emprunt.entity.ts` |
| `Categorie` | `categorie` | `src/base-de-donnees/entites/categorie.entity.ts` |
| `SessionUtilisateur` | `session_utilisateur` | `src/base-de-donnees/entites/session-utilisateur.entity.ts` |
| `TentativeConnexion` | `tentative_connexion` | `src/base-de-donnees/entites/tentative-connexion.entity.ts` |

A TypeORM entity does not create the table: `synchronize: false` remains the rule.
The schema comes solely from the migrations.

## 3. The relations of B09

### One-to-many

| Relation | Key-owning side | Inverse side |
|---|---|---|
| Utilisateur → Materiel | `Materiel.proprietaire` (`@ManyToOne`) | `Utilisateur.materiels` (`@OneToMany`) |
| Utilisateur → Emprunt | `Emprunt.emprunteur` (`@ManyToOne`) | `Utilisateur.emprunts` (`@OneToMany`) |
| Materiel → Emprunt | `Emprunt.materiel` (`@ManyToOne`) | `Materiel.emprunts` (`@OneToMany`) |

These relations reuse the `proprietaire_id`, `emprunteur_id` and
`materiel_id` columns created in B02. No schema migration is needed for these
three links.

### Many-to-many

`Materiel.categories` carries `@JoinTable`. `Categorie.materiels` is the inverse
side and does not carry `@JoinTable`. The join table is `materiel_categorie`.

```ts
@ManyToMany(() => Categorie, (categorie) => categorie.materiels)
@JoinTable({
  name: 'materiel_categorie',
  joinColumn: { name: 'materiel_id', referencedColumnName: 'id' },
  inverseJoinColumn: { name: 'categorie_id', referencedColumnName: 'id' },
})
categories!: Relation<Categorie[]>;
```

### Loading

No relation is `eager`. A read loads only what it requests:

```ts
const materiel = await depot.findOne({
  where: { id: 1 },
  relations: { proprietaire: true, categories: true },
});
```

The catalogue repository uses `leftJoinAndSelect` for the page and a separate
filter join for the category. This separation avoids losing unfiltered categories
in the response.

## 4. Why `bigint`

Identifiers are 64-bit integers. The `pg` driver often returns a `bigint` as a
string, to avoid losing precision beyond `Number.MAX_SAFE_INTEGER`. The
infrastructure explicitly converts to a number at the domain boundary
(`src/catalogue/infrastructure/depot-materiel.typeorm.ts`).
This choice avoids leaking a driver detail into the rest of the code.

## 5. Constraints and their purpose

| Table | Constraint | What it prevents | Migration |
|---|---|---|---|
| `utilisateur` | `UNIQUE (email)` | two accounts with the same email written identically | 0001 |
| `utilisateur` | `UNIQUE INDEX (lower(email))` | two accounts with the same email differing only by case | 0003 |
| `utilisateur` | `CHECK (role IN ('utilisateur', 'admin'))` | an invented role | 0006 |
| `utilisateur` | `CHECK (statut IN (...))` | an invented status | 0001 |
| `materiel` | `proprietaire_id REFERENCES utilisateur` | equipment with no owner | 0001 |
| `materiel` | `CHECK (length(trim(nom)) > 0)` | an empty name | 0001 |
| `materiel` | `CHECK (etat IN (...))` | an invented state | 0001 |
| `emprunt` | `CHECK (retour_prevu_le > debut_le)` | impossible dates | 0001 |
| `emprunt` | `CHECK (statut IN (...))` | an invented status | 0001 |
| `emprunt` | `EXCLUDE USING gist (...)` | two active overlapping loans | 0002 |
| `categorie` | `UNIQUE (nom)` and `UNIQUE (slug)` | two identical categories | 0005 |
| `categorie` | `CHECK (slug ~ '^[a-z0-9-]+$')` | a slug with invalid URL characters | 0005 |
| `materiel_categorie` | `PRIMARY KEY (materiel_id, categorie_id)` | the same pair twice | 0005 |
| `materiel_categorie` | `REFERENCES ... ON DELETE CASCADE` | an orphaned link | 0005 |
| `session_utilisateur` | `UNIQUE (jeton_hash)` | two sessions with the same token | 0004 |
| `session_utilisateur` | `utilisateur_id REFERENCES utilisateur ON DELETE CASCADE` | an orphaned session; sessions leave with the account | 0004 |
| `session_utilisateur` | `expire_le NOT NULL` | a session with no end date | 0004 |

A database constraint protects the data **even if another program writes to the
database**. A test protects the API's behavior. The two are complementary.

## 6. Email uniqueness

Two rules complement each other:

1. `UNIQUE (email)` compares the strings as they are;
2. `UNIQUE INDEX utilisateur_email_normalise_cle ON utilisateur (lower(email))`
   compares the lowercase version.

The application also normalizes the email before insertion (`trim` then
`toLowerCase`). A `POST /utilisateurs` request with `Camille@Exemple.Test`
therefore creates the account `camille@exemple.test`.

## 7. The exclusion constraint

The rule "no two active loans of the same equipment on the same dates" cannot be
expressed with a simple `UNIQUE`. A `UNIQUE (materiel_id)` would forbid **all**
loans of the same equipment, even past ones.

```sql
ALTER TABLE emprunt
  ADD CONSTRAINT pas_de_chevauchement
  EXCLUDE USING gist (
    materiel_id WITH =,
    daterange(debut_le, retour_prevu_le, '[]') WITH &&
  )
  WHERE (statut IN ('en_attente', 'accepte', 'en_cours'));
```

It needs the `btree_gist` extension, which allows using the equality operator in a
GiST index. A `en_attente` request reserves the dates while the lender responds:
this is a design decision of project B.

## 8. Indexes

| Table | Index | Target query |
|---|---|---|
| `materiel` | `materiel_proprietaire_id_idx` | "my equipment" |
| `materiel` | `materiel_cree_le_idx` | catalogue sorted by date |
| `materiel` | `materiel_visible_cree_id_idx` (partial) | public catalogue sorted by date, stable order |
| `materiel` | `materiel_visible_etat_cree_idx` (partial) | filter by state then sort by date |
| `materiel` | `materiel_nom_recherche_trgm_idx` (GIN, partial) | `%mot%` search in the name |
| `materiel` | `materiel_description_recherche_trgm_idx` (GIN, partial) | `%mot%` search in the description |
| `emprunt` | `emprunteur_id` | "my loans" |
| `emprunt` | `materiel_id` | availability of an item |
| `utilisateur` | `utilisateur_email_normalise_cle` (unique) | prevent two accounts with the same email differing only by case |
| `categorie` | `categorie_nom_cle`, `categorie_slug_cle` (unique) | filter by slug, avoid duplicates |
| `materiel_categorie` | primary key `(materiel_id, categorie_id)` | list the categories of an item |
| `materiel_categorie` | `materiel_categorie_categorie_id_idx` | list the equipment of a category |
| `session_utilisateur` | `session_utilisateur_utilisateur_id_idx` | find and delete the sessions of an account |
| `session_utilisateur` | `session_utilisateur_expire_le_idx` | list the sessions to clean up |
| `tentative_connexion` | `tentative_connexion_cle_email_cree_le_idx` | count recent failures per email |

The exclusion constraint's index already serves overlap lookups by equipment. No
index is added without a measured query that justifies it.

## 9. Migrations

| Migration | File | Content | Reversible |
|---|---|---|---|
| 0001 | `1764850000000-CreerSchemaInitial.ts` | extension, three tables, keys, `CHECK`, `UNIQUE` | yes |
| 0002 | `1764850100000-AjouterContraintesEtIndex.ts` | exclusion constraint and indexes | yes |
| 0003 | `1764850200000-AjouterEmailNormaliseUtilisateur.ts` | unique index on `lower(email)` | yes |
| 0004 | `1764850300000-AjouterSessionsEtTentatives.ts` | `session_utilisateur` and `tentative_connexion` | yes |
| 0005 | `1764850400000-AjouterCategoriesEtLiaisons.ts` | `categorie` and `materiel_categorie` | yes |
| 0006 | `1764850500000-AjouterRolesAdminEtUtilisateur.ts` | `utilisateur` and `admin` roles, conversion of old values | yes |
| 0007 | `1764850600000-AjouterIndexRechercheEtStatistiques.ts` | `pg_trgm`, search, sort and filter indexes | yes |

B11 enables `pg_trgm` for the two GIN indexes. Migration `0007` replaces
`materiel_visible_idx`, which covered only `cree_le`, with a composite index
`(cree_le DESC, id DESC)`. `down` recreates the old index and removes the
extension.

The commands to create, run, revert and inspect migrations are in
[`02-migrations.md`](02-migrations.md).

## 10. Deletion and retention

- An account is not deleted while a loan exists. Anonymization is considered; the
  exact duration remains an open question.
- Equipment with a history is hidden (`masque_le`), not deleted.
- A loan is never deleted: it proves the lending.
- A category can be deleted: the `materiel_categorie` rows leave with it thanks to
  `ON DELETE CASCADE`.
- An expired session is deleted in passing during a validation, or by a cleanup
  task to be planned.
- A login attempt only serves counting: it can be purged after the fifteen-minute
  window.
- Retention durations will be decided before going live.

## 11. Sources

Consulted on December 6, 2026.

- PostgreSQL 18 — Constraints:
  <https://www.postgresql.org/docs/18/ddl-constraints.html>.
- TypeORM — Relations: <https://typeorm.io/docs/relations/relations>.
- TypeORM — Many-to-many relations:
  <https://typeorm.io/docs/relations/many-to-many-relations>.
- TypeORM — Migrations, Setup: <https://typeorm.io/docs/migrations/setup/>.
- PostgreSQL 18 — 14.1. Using EXPLAIN:
  <https://www.postgresql.org/docs/18/using-explain.html>.
- PostgreSQL 18 — F.35. pg_trgm — support for similarity of text using
  trigram matching: <https://www.postgresql.org/docs/18/pgtrgm.html>.
