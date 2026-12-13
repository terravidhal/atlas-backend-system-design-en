# 03 — Merise: CDM, LDM, PDM, business rules, data dictionary

<!-- parcours-nav:start -->
> **You are here: step 8 of 47 in the path.** Block: Design, sheet 03.
> **Difficulty: light** — Node only or read-only.
<!-- parcours-nav:end -->

> **Duration**: 3 h 30 · **Prerequisites**: 01 and 02 · **Deliverable**: a filled Merise
> dossier, copied from `modeles/03-merise.md`.
>
> **Status**: this module is a proposal, to be validated by the decision-maker.

---

## 1. Objective

At the end of this module, you know how to:

- [ ] fill in a **data dictionary**;
- [ ] write **business rules** in plain English;
- [ ] build a **CDM** (conceptual data model) with entities, associations and
      cardinalities;
- [ ] translate a CDM into an **LDM** (logical data model) with primary keys and
      foreign keys;
- [ ] write a **PDM** (physical data model) in SQL for PostgreSQL;
- [ ] link each business rule to a constraint or a test.

**Why this module exists.** The specifications say *what* to do. Merise helps say
*with which data* to do it, without mixing the business rules and the technical choices.
A wrong data model is very expensive: you have to migrate the data, rewrite the
queries and fix the bugs. This module teaches how to lay it down before coding.

**What we do not do yet.** We do not model the processing (MCT, MLT, MPT);
they will come with UML and the sequence diagrams (04). We do not yet choose the
final database (06). We produce a clean relational model, then a PostgreSQL PDM.

---

## 2. Vocabulary

| Word | Simple definition |
|---|---|
| **Merise** | A French-language method for analyzing and designing information systems. It separates the data and the processing, and proposes several levels of models. |
| **Data dictionary** | The list of all the data used by the project, with their type, their size, their rules and their origin. |
| **Business rule** | A rule of the business that always applies. Example: "a tool has a single owner". |
| **Entity** | A business object that has its own existence: a member, a tool, a loan. |
| **Association** | A link between two entities: "a member owns a tool", "a member borrows a tool". |
| **Property** | A datum attached to an entity or an association: name, date, status. |
| **Occurrence** | A concrete value of an entity. Example: member "A" or tool "drill". |
| **Cardinality** | The number of times an occurrence of an entity can take part in an association: `0,1`, `1,1`, `0,n`, `1,n`. |
| **Identifier** | The property that distinguishes one occurrence from another. In a relational database, this becomes a primary key. |
| **CDM** | Conceptual data model: the entities, associations, properties and cardinalities, independently of the database. |
| **LDM** | Logical data model: the tables, columns, primary keys and foreign keys. |
| **PDM** | Physical data model: the real SQL for a given database, with the types, constraints and indexes. |
| **Primary key** | The column or group of columns that identifies a row uniquely. |
| **Foreign key** | A column that references the primary key of another table. |
| **Referential integrity** | The guarantee that a foreign key points to a row that exists. |
| **Normalization** | Organizing the tables to avoid duplicates and inconsistencies. |
| **Denormalization** | Deliberately accepting redundancy to improve a read, after measurement. |

---

## 3. The Merise process for data

```mermaid
flowchart TD
    A["1. Data<br/>dictionary"] --> B["2. Business<br/>rules"]
    B --> C["3. CDM<br/>entities and associations"]
    C --> D["4. LDM<br/>tables, keys, normalization"]
    D --> E["5. PDM<br/>SQL, types, constraints, indexes"]
    E --> F["6. Verification<br/>rules and tests"]
    F -.->|"forgotten rule"| B
```

| Step | Question | Deliverable | Exit criterion |
|---|---|---|---|
| 1 | which data do we handle? | dictionary | each datum has a type and a rule |
| 2 | which rules always apply? | list `BR-xx` | each rule is understandable alone |
| 3 | which entities and which associations? | CDM | each cardinality is justified |
| 4 | which tables and which keys? | LDM | each relation has a foreign key |
| 5 | which SQL for PostgreSQL? | PDM | the script is created without error |
| 6 | which rules are protected? | verification table | each rule has a constraint or a test |

**Important.** Merise also covers the processing (MCT, MLT, MPT). This module only covers
the **data** part. The processing will be seen with UML (04) and DDD (05).

---

## 4. The three levels of model

| Level | Model | What it describes | Depends on the database? |
|---|---|---|---|
| Conceptual | CDM | the business: entities, associations, rules | no |
| Logical | LDM | the tables, the keys, the normalization | little |
| Physical | PDM | the SQL, the types, the indexes, the storage | yes |

```mermaid
flowchart LR
    MCD["CDM<br/>'a member borrows a tool'"] --> MLD["LDM<br/>tables member, tool, loan"]
    MLD --> MPD["PDM<br/>CREATE TABLE, constraints, indexes"]
```

**Remember.** We do not start with the PDM. If you write `CREATE TABLE` before having
understood the entities and the rules, you risk freezing an error into the schema.

---

## 5. Step 1 — The data dictionary

### Goal

List all the data, once, with enough precision to be able to implement and test them.

### The useful columns

| Column | Role |
|---|---|
| **Code** | stable name of the datum, for example `membre.email` |
| **Label** | readable name, for example "email address" |
| **Type** | text, integer, date, boolean, etc. |
| **Size** | maximum length or precision |
| **Required** | yes or no |
| **Rule** | format, uniqueness, allowed values |
| **Origin** | input, computed, import, system |
| **Example** | a generic value, without real personal data |

### Example

| Code | Label | Type | Size | Required | Rule | Origin | Example |
|---|---|---|---|---|---|---|---|
| `membre.id` | member identifier | integer | — | yes | unique | system | `1` |
| `membre.nom` | display name | text | 120 | yes | not empty | input | `Camille` |
| `membre.email` | email address | text | 254 | yes | unique, valid format | input | `camille@example.test` |
| `membre.statut` | account state | text | 20 | yes | `actif` or `suspendu` | system | `actif` |
| `materiel.nom` | tool name | text | 120 | yes | not empty | input | `Perceuse` |
| `materiel.etat` | tool condition | text | 20 | yes | `neuf`, `bon`, `use` | input | `bon` |
| `emprunt.debut_le` | start date | date | — | yes | before the planned return date | input | `2026-01-10` |
| `emprunt.retour_prevu_le` | planned return date | date | — | yes | after the start date | input | `2026-01-17` |

**Trap.** Do not put a real address, a real phone number or a real family name
in an example. Use fictitious and generic values.

### What the dictionary reveals

- two different names for the same datum (`email` and `mail`);
- a datum required in one place and optional in another;
- a date stored as text instead of a date type;
- a computable datum that is duplicated for no reason.

---

## 6. Step 2 — The business rules

### Goal

Write the rules of the business in English, before translating them into constraints. A business
rule must be understandable by a person who does not know SQL.

### Examples for the golden thread

| ID | Business rule | Justification |
|---|---|---|
| BR-01 | a tool belongs to a single member | avoid ownership conflicts |
| BR-02 | a member cannot borrow their own tool | the rule has no business meaning |
| BR-03 | a tool cannot have two ongoing loans | avoid the double loan |
| BR-04 | the planned return date is later than the start date | avoid impossible dates |
| BR-05 | a finished loan cannot be reopened | keep a reliable history |
| BR-06 | a suspended account cannot borrow | apply moderation |

### Not all rules become SQL constraints

This is an essential point. A rule can be protected in several ways:

| Rule | Possible protection | Why |
|---|---|---|
| BR-01 | `NOT NULL` foreign key | the database guarantees that a tool has an owner |
| BR-03 | partial unique index | a single `en_cours` loan per tool |
| BR-04 | `CHECK` constraint | the database refuses an inconsistent date |
| BR-02 | application control or trigger | a PostgreSQL `CHECK` cannot contain a subquery |
| BR-05 | application control | this is a state-transition rule |
| BR-06 | application control | depends on the account status at the time of the action |

**Remember.** The database protects what it can protect. The code protects the rest. Each
rule must have at least one test, even if it is already protected by the database.

---

## 7. Step 3 — The CDM

### Goal

Draw the entities, the associations and the cardinalities, without thinking about the tables.

### The elements of the CDM

- **Entity**: a business object. Example: `MEMBRE`, `MATERIEL`.
- **Association**: a link between entities. Example: `POSSEDER`, `EMPRUNTER`.
- **Property**: a datum carried by an entity or an association.
- **Identifier**: the property that distinguishes the occurrences.
- **Cardinality**: the number of possible participations.

### The cardinalities

| Cardinality | Meaning |
|---|---|
| `0,1` | zero or one time |
| `1,1` | exactly one time |
| `0,n` | zero or several times |
| `1,n` | one or several times |

### CDM of the golden thread

```mermaid
flowchart LR
    M["MEMBRE"]
    P{"POSSEDER"}
    E{"EMPRUNTER"}
    MAT["MATERIEL"]

    M ---|"0,n"| P
    P ---|"1,1"| MAT
    M ---|"0,n"| E
    E ---|"0,n"| MAT
```

Reading:

- a **member** owns `0,n` tools; a **tool** has exactly `1,1` owner;
- a **member** can have `0,n` loans; a **tool** can be involved in `0,n`
  loans over time.

The rule "a single ongoing loan per tool" is not a simple cardinality: it
depends on the status and the dates. It will be protected by a partial unique index in the PDM.

### The properties of the entities and of the association

| Element | Properties |
|---|---|
| `MEMBRE` | `id`, `nom`, `email`, `statut`, `cree_le` |
| `MATERIEL` | `id`, `nom`, `etat`, `cree_le` |
| `POSSEDER` | no additional property (the link is enough) |
| `EMPRUNTER` | `debut_le`, `retour_prevu_le`, `retourne_le`, `statut` |

**Note on the rendering.** Mermaid draws entities and relations, but not the diamonds
of the Merise notation. The diagram above is a practical rendering of the same entities, the
same associations and the same cardinalities. The official Merise notation uses
rectangles, ellipses and diamonds; the substance remains identical.

### Checking a CDM

- [ ] Each entity has an identifier.
- [ ] Each association links at least two entities.
- [ ] Each cardinality is justified by a rule or a use case.
- [ ] An association can carry properties (such as the dates of a loan).
- [ ] The rules that are not cardinalities are noted separately.

---

## 8. Step 4 — The LDM

### Goal

Transform the CDM into relational tables, with primary keys and foreign
keys. This is where we apply the transformation rules and the normalization.

### The transformation rules

| Situation in the CDM | Translation in the LDM |
|---|---|
| association `1,1` — `0,n` | foreign key from the `1,1` side to the `0,n` side |
| association `1,1` — `1,n` | foreign key from the `1,1` side to the `1,n` side |
| association `0,n` — `0,n` | join table with two foreign keys |
| association carrying properties | dedicated table, or enriched join table |
| entity with a simple identifier | simple primary key |
| entity with a composite identifier | composite primary key, or surrogate key |

In the golden thread:

- `POSSEDER` becomes `materiel.proprietaire_id`, a foreign key to `membre.id`;
- `EMPRUNTER` becomes an `emprunt` table, with `materiel_id`, `emprunteur_id` and the
  dates.

We add a technical `id` to `emprunt`. A composite key `(materiel_id, emprunteur_id,
debut_le)` would also be possible, but a simple `id` makes the references and the tests
easier. This choice is **proposed, to be validated by the decision-maker**.

### LDM of the golden thread

```mermaid
erDiagram
    MEMBRE ||--o{ MATERIEL : "possede"
    MEMBRE ||--o{ EMPRUNT : "emprunte"
    MATERIEL ||--o{ EMPRUNT : "concerne"

    MEMBRE {
        bigint id PK
        text nom
        text email UK
        text statut
        timestamptz cree_le
    }

    MATERIEL {
        bigint id PK
        bigint proprietaire_id FK
        text nom
        text etat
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
    }
```

### Normalization

Normalization avoids repeating the same information in several rows.

| Form | Idea | Example of avoided problem |
|---|---|---|
| **1NF** | atomic values, no repeated groups | a `telephones` column that contains several numbers separated by commas |
| **2NF** | no partial dependency on part of the key | in a table with a composite key, a column that depends only on part of the key |
| **3NF** | no transitive dependency between non-key columns | `emprunt` contains `membre_email`, which depends on `membre_id`, not on the loan |

#### Correction example

Before:

```text
emprunt(id, materiel_id, materiel_nom, emprunteur_id, emprunteur_email, debut_le)
```

Problems:

- the tool name is repeated in each loan;
- if the tool changes name, several rows must be updated;
- the borrower's email is repeated.

After:

```text
membre(id, nom, email, statut)
materiel(id, proprietaire_id, nom, etat)
emprunt(id, materiel_id, emprunteur_id, debut_le, retour_prevu_le, retourne_le, statut)
```

The name and the email now live in a single place. This is 3NF.

### Natural key or surrogate key?

- **Natural key**: a business datum that already identifies the object, for example the email
  of a member.
- **Surrogate key**: a technical identifier, for example `id`.

We propose here a technical `id`, plus a uniqueness constraint on the email. Why?
The email can change, and a primary key should not change. This choice is **proposed,
to be validated by the decision-maker**.

### Checking an LDM

- [ ] Each table has a primary key.
- [ ] Each foreign key points to a primary key or a unique key.
- [ ] Each relation of the CDM is found in a foreign key or a join table.
- [ ] The repeated data have been moved into their own table.
- [ ] The business rules are noted with their future protection.

---

## 9. Step 5 — The PDM

### Goal

Write the real SQL for PostgreSQL, with the types, the constraints and the indexes. The PDM
is specific to a given database: a PostgreSQL PDM is not a MySQL PDM.

### Type choices

| Data | Proposed type | Why |
|---|---|---|
| identifier | `BIGINT GENERATED ALWAYS AS IDENTITY` | simple, stable, suitable for a small project |
| name, email | `TEXT` | PostgreSQL manages the length with constraints if needed |
| state, status | `TEXT` + `CHECK` | readable and verifiable |
| date | `DATE` | a date without time |
| timestamp | `TIMESTAMPTZ` | date and time with time zone |
| boolean | `BOOLEAN` | clear |

The choice of `BIGINT` rather than `UUID` is **proposed, to be validated by the decision-maker**. A `UUID` can
be useful for public identifiers or distributed systems, but it is less
simple to read for a beginner.

### PDM script

```sql
CREATE TABLE membre (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nom         TEXT   NOT NULL,
    email       TEXT   NOT NULL UNIQUE,
    statut      TEXT   NOT NULL DEFAULT 'actif'
                       CHECK (statut IN ('actif', 'suspendu')),
    cree_le     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE materiel (
    id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    proprietaire_id  BIGINT NOT NULL REFERENCES membre (id),
    nom              TEXT   NOT NULL,
    etat            TEXT   NOT NULL
                      CHECK (etat IN ('neuf', 'bon', 'use')),
    cree_le          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE emprunt (
    id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    materiel_id       BIGINT NOT NULL REFERENCES materiel (id),
    emprunteur_id     BIGINT NOT NULL REFERENCES membre (id),
    debut_le          DATE   NOT NULL,
    retour_prevu_le   DATE   NOT NULL,
    retourne_le       DATE,
    statut            TEXT   NOT NULL DEFAULT 'en_cours'
                       CHECK (statut IN ('en_cours', 'termine', 'annule')),
    CHECK (retour_prevu_le > debut_le)
);

-- Only one ongoing loan per tool.
CREATE UNIQUE INDEX un_emprunt_en_cours_par_materiel
    ON emprunt (materiel_id)
    WHERE statut = 'en_cours';
```

### What this script protects

| Rule | Protection |
|---|---|
| BR-01 single owner | `proprietaire_id BIGINT NOT NULL REFERENCES membre (id)` |
| BR-03 no double loan | partial unique index `WHERE statut = 'en_cours'` |
| BR-04 consistent dates | `CHECK (retour_prevu_le > debut_le)` |
| BR-06 suspended account | not protected by this script: application control |
| BR-02 not their own tool | not protected by a `CHECK`: application control or trigger |
| BR-05 loan not reopened | application control: state-transition rule |

**Why is BR-02 not a `CHECK`?** Because a PostgreSQL `CHECK` cannot
contain a subquery. It cannot read `materiel.proprietaire_id` from the `emprunt`
table. This rule is therefore protected in the application service, with a test, or in a
trigger if we want a guarantee at the database level.

### Index

An index speeds up certain reads, but slows down writes and takes space. We
do not add an index "just in case". We add it after a measurement or for an identified
frequent query.

The foreign keys `materiel.proprietaire_id`, `emprunt.materiel_id` and
`emprunt.emprunteur_id` are natural candidates for joins. PostgreSQL creates
an index automatically for a primary key or a uniqueness constraint, but not for
a foreign key. Check the documentation of your version and measure before adding an
index.

### Checking a PDM

- [ ] The script is created without error on an empty database.
- [ ] Each rule protected by the database has a named or identifiable constraint.
- [ ] Each rule not protected by the database has a planned application test.
- [ ] The types match the data dictionary.
- [ ] The indexes are justified by a query or a measurement.
- [ ] The table and column names are consistent.

---

## 10. Complete example — from dictionary to SQL

```mermaid
flowchart TD
    D["Dictionary<br/>membre, materiel, emprunt"] --> R["Rules<br/>BR-01 to BR-06"]
    R --> MCD["CDM<br/>POSSEDER, EMPRUNTER"]
    MCD --> MLD["LDM<br/>3 tables, 3 foreign keys"]
    MLD --> MPD["PDM<br/>CREATE TABLE + partial index"]
    MPD --> V["Verification<br/>constraints and tests"]
```

| Rule | Nature | Protection | Test |
|---|---|---|---|
| BR-01 | ownership | `NOT NULL` foreign key | integrity test |
| BR-02 | business prohibition | application service or trigger | e2e test |
| BR-03 | temporal uniqueness | partial unique index | integration test |
| BR-04 | date consistency | `CHECK` | integration test |
| BR-05 | state transition | application service | unit test |
| BR-06 | access control | application service | e2e test |

**Remember.** The PDM is not the end of the work. It is a model to verify with
tests. An untested constraint can be bypassed by a migration or an import.

---

## 11. Common mistakes

| Symptom | Probable cause | Correction |
|---|---|---|
| A column contains several values | a list was stored in a field | create a separate table (1NF) |
| The member name is repeated in `emprunt` | it was not normalized | move the name into `membre` (3NF) |
| No primary key | the identifier was forgotten | add a primary key to each table |
| A foreign key points to a non-unique column | the target is not a candidate key | fix the target or add a uniqueness constraint |
| Two ongoing loans for the same tool | the rule is not protected | add a partial unique index |
| A `CHECK` contains a subquery | PostgreSQL forbids it | move the rule into the code or a trigger |
| The dates are stored as text | the wrong type was chosen | use `DATE` or `TIMESTAMPTZ` |
| An index is added everywhere | we optimize without measurement | measure, then add the useful index |
| The CDM and the LDM do not match | one was modified without the other | update both and check the cardinalities |

---

## 12. Exercise

### Statement

Take up the 01/02 exercise (the book club that lends books). Produce:

1. a data dictionary for `membre`, `livre` and `pret`;
2. four business rules;
3. a CDM with the entities, the loan association and the cardinalities;
4. an LDM with the primary and foreign keys;
5. a PostgreSQL PDM with the main constraints;
6. a table linking each rule to its protection or its test.

### Constraints

- [ ] No city or country name.
- [ ] No real personal data in the examples.
- [ ] Each table has a primary key.
- [ ] Each rule has a protection or a test.
- [ ] The choices of types and identifiers are marked "proposed, to be validated by the decision-maker".

### Hint

Start with the rules. The rule "a book cannot have two ongoing loans" is
protected like rule BR-03 of the golden thread: a partial unique index on the book, limited
to the ongoing loans.

### Correction — excerpt

````markdown
## Data dictionary
| Code | Label | Type | Required | Rule |
|---|---|---|---|---|
| membre.id | identifier | integer | yes | unique |
| membre.email | email address | text | yes | unique |
| livre.id | identifier | integer | yes | unique |
| livre.titre | title | text | yes | not empty |
| pret.debut_le | start date | date | yes | before the planned return |
| pret.retour_prevu_le | planned return date | date | yes | after the start |

## Business rules
| ID | Rule |
|---|---|
| BR-01 | a book has a single owner |
| BR-02 | a member cannot borrow their own book |
| BR-03 | a book cannot have two ongoing loans |
| BR-04 | the planned return date is later than the start date |

## LDM
- `membre(id, nom, email, statut)`
- `livre(id, proprietaire_id, titre, etat)`
- `pret(id, livre_id, emprunteur_id, debut_le, retour_prevu_le, retourne_le, statut)`

## PDM — excerpt
```sql
CREATE TABLE pret (
    id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    livre_id         BIGINT NOT NULL REFERENCES livre (id),
    emprunteur_id    BIGINT NOT NULL REFERENCES membre (id),
    debut_le         DATE   NOT NULL,
    retour_prevu_le  DATE   NOT NULL,
    retourne_le      DATE,
    statut           TEXT   NOT NULL DEFAULT 'en_cours'
                      CHECK (statut IN ('en_cours', 'termine', 'annule')),
    CHECK (retour_prevu_le > debut_le)
);

CREATE UNIQUE INDEX un_pret_en_cours_par_livre
    ON pret (livre_id)
    WHERE statut = 'en_cours';
```

## Verification
| Rule | Protection | Test |
|---|---|---|
| BR-01 | `NOT NULL` foreign key | integrity |
| BR-02 | application control | e2e |
| BR-03 | partial unique index | integration |
| BR-04 | `CHECK` | integration |
````

### What the exercise teaches

A data model is built in three stages: the data, the rules, then the
tables. If you start with SQL, you will forget rules. If you stop at the CDM, you will not
know whether the constraints are really protected.

---

## 13. Exit checklist

- [ ] The data dictionary covers all the data of the scope.
- [ ] Each datum has a type, a size and a rule.
- [ ] Each business rule has a `BR-xx` identifier.
- [ ] The CDM contains the entities, associations, properties and cardinalities.
- [ ] Each cardinality is justified.
- [ ] The LDM contains all the tables, primary keys and foreign keys.
- [ ] The normalization is checked (1NF, 2NF, 3NF).
- [ ] The PDM is a SQL script that is created on an empty database.
- [ ] Each rule is protected by a constraint or by a test.
- [ ] The rules that cannot be protected in the database are documented as such.
- [ ] The indexes are justified by a query or a measurement.
- [ ] The choices of types and identifiers are marked "proposed, to be validated by the decision-maker".
- [ ] No city or country name appears in the examples.
- [ ] The sources are cited and present in `SOURCES.md`.

---

## 14. Sources

- **Hubert Tardieu, Arnold Rochfeld and René Colletti** — *La méthode Merise*, volume 1:
  *Principes et outils*, Éditions d'Organisation, 1983, ISBN 2-7081-0551-5. Library
  record: <https://www.sudoc.fr/01849692X>. Founding work of the method.
- **Dominique Nanci and Bernard Espinasse**, with Bernard Cohen, J.-C. Asselborn and
  Henri Heckenroth — *Ingénierie des systèmes d'information: Merise deuxième génération*,
  4th edition, Vuibert, 2001, ISBN 2-7117-8674-9. Author page and free PDF:
  <https://pageperso.lis-lab.fr/bernard.espinasse/index.php/livre-merise/>. Chapters on
  conceptual, logical and physical data modeling.
- **French Wikipedia** — "Merise (informatique)".
  <https://fr.wikipedia.org/wiki/Merise_(informatique)>. Overview of the conceptual,
  logical and physical levels. To be completed with the works above, because the article
  itself signals a lack of sources.
- **Edgar F. Codd** — "A Relational Model of Data for Large Shared Data Banks",
  *Communications of the ACM*, vol. 13, no. 6, June 1970, p. 377-387.
  DOI: <https://doi.org/10.1145/362384.362685>. Origin of the relational model.
- **PostgreSQL** — *Documentation 19: Constraints*.
  <https://www.postgresql.org/docs/current/ddl-constraints.html>. `CHECK`,
  `NOT NULL`, `UNIQUE` constraints, primary keys and foreign keys.
- **PostgreSQL** — *Documentation 19: CREATE TABLE*.
  <https://www.postgresql.org/docs/current/sql-createtable.html>. Syntax of the constraints
  and keys.
- **PostgreSQL** — *Documentation 19: Partial Indexes*.
  <https://www.postgresql.org/docs/current/indexes-partial.html>. Partial unique index
  used for the rule "a single ongoing loan per tool".

All the explanations of this module are original. The sources serve to verify the
notions, not to copy passages.

<!-- parcours-nav-footer:start -->
---

**Previous step:** [02 — Specifications: functional, technical, constraints, acceptance criteria, user stories](02-specifications.md) · **Next step:** [04 — UML and C4: drawing the system before coding it](04-uml-c4.md)
<!-- parcours-nav-footer:end -->
