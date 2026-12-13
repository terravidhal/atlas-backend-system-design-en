# Merise dossier — [Project name]

> **Status**: draft · **Author**: [name] · **Date**: [YYYY-MM-DD]
> **Project**: [short name] · **Version**: [0.1] · **Based on**: [specifications]
>
> This document is a proposal, to be validated by the decision-maker.

---

## 0. How to use

- Fill in the sections in order: data, rules, CDM, LDM, PDM.
- Remove the brackets `[...]` and the help lines.
- No city or country name in the examples.
- No real personal data in the examples.
- The choices of types and identifiers are marked "proposed, to be validated by the decision-maker".

---

## 1. Scope of the model

| Element | Content |
|---|---|
| Modeled domain | [what the model covers] |
| Out of scope | [what the model does not cover] |
| Source of the rules | [specifications, interviews, documents] |
| Version | [0.1] |
| Date | [YYYY-MM-DD] |

---

## 2. Data dictionary

| Code | Label | Type | Size | Required | Rule | Origin | Example |
|---|---|---|---|---|---|---|---|
| [table.field] | [label] | [text / integer / date / boolean] | [size] | [yes / no] | [format, uniqueness, values] | [input / computed / system] | [fictitious value] |
| [table.field] | [label] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |
| [table.field] | [label] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

### Computed data

| Code | Computation | Depends on | Stored? |
|---|---|---|---|
| [table.field] | [formula] | [fields] | [yes / no] |

---

## 3. Business rules

| ID | Business rule | Justification | Planned protection | Planned test |
|---|---|---|---|---|
| BR-01 | [rule in plain English] | [why] | [constraint / code / trigger] | [test] |
| BR-02 | [rule in plain English] | [why] | [ ] | [ ] |
| BR-03 | [rule in plain English] | [why] | [ ] | [ ] |
| BR-04 | [rule in plain English] | [why] | [ ] | [ ] |

### Rules that cannot be protected by a simple constraint

| Rule | Why the database cannot protect it | Retained protection |
|---|---|---|
| [BR-xx] | [reason] | [code / trigger / procedure] |

---

## 4. CDM — conceptual data model

### 4.1 Entities

| Entity | Role | Identifier | Properties |
|---|---|---|---|
| [ENTITY] | [role] | [id] | [properties] |
| [ENTITY] | [role] | [id] | [properties] |

### 4.2 Associations

| Association | Entity 1 | Cardinality 1 | Entity 2 | Cardinality 2 | Properties |
|---|---|---|---|---|---|
| [ASSOCIATION] | [ENTITY] | [0,1 / 1,1 / 0,n / 1,n] | [ENTITY] | [0,1 / 1,1 / 0,n / 1,n] | [properties] |
| [ASSOCIATION] | [ENTITY] | [ ] | [ENTITY] | [ ] | [ ] |

### 4.3 Diagram

```mermaid
flowchart LR
    A["[ENTITY A]"]
    B["[ENTITY B]"]
    C{"[ASSOCIATION]"}
    A ---|"[cardinality]"| C
    C ---|"[cardinality]"| B
```

### 4.4 Justification of the cardinalities

| Association | Cardinality | Justification |
|---|---|---|
| [ASSOCIATION] | [side 1] | [rule or use case] |
| [ASSOCIATION] | [side 2] | [rule or use case] |

---

## 5. LDM — logical data model

### 5.1 Tables

| Table | Primary key | Foreign keys | Other constraints |
|---|---|---|---|
| [table] | [id] | [column → table.column] | [unique, check] |
| [table] | [id] | [ ] | [ ] |
| [table] | [id] | [ ] | [ ] |

### 5.2 Diagram

```mermaid
erDiagram
    [TABLE_A] ||--o{ [TABLE_B] : "[verb]"

    [TABLE_A] {
        bigint id PK
        text nom
    }

    [TABLE_B] {
        bigint id PK
        bigint table_a_id FK
        date cree_le
    }
```

### 5.3 Normalization

| Form | Verification | Result |
|---|---|---|
| 1NF | atomic values, no repeated groups | [yes / no, correction] |
| 2NF | no partial dependency | [yes / no, correction] |
| 3NF | no transitive dependency | [yes / no, correction] |

### 5.4 Choice of identifiers

| Table | Chosen identifier | Type | Justification | Status |
|---|---|---|---|---|
| [table] | [id / natural key] | [BIGINT / UUID / text] | [stability, readability, uniqueness] | proposed, to be validated by the decision-maker |

---

## 6. PDM — physical data model

### 6.1 Choice of database

| Element | Choice | Justification |
|---|---|---|
| DBMS | [PostgreSQL] | [relational need, constraints, cost] |
| Version | [version] | [support, features] |
| Encoding | [UTF-8] | [texts] |
| Time zone | [TIMESTAMPTZ] | [dates and times] |

### 6.2 SQL script

```sql
-- Table [table]
CREATE TABLE [table] (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    [column]    [type] [NOT NULL] [DEFAULT ...],
    [column]    [type] [NOT NULL],
    CONSTRAINT [constraint_name] CHECK ([expression])
);

-- Foreign key
ALTER TABLE [table]
    ADD CONSTRAINT [fk_name]
    FOREIGN KEY ([column]) REFERENCES [other_table] ([id]);

-- Justified index
CREATE [UNIQUE] INDEX [index_name]
    ON [table] ([column])
    [WHERE condition];
```

### 6.3 Constraints and rules

| Rule | SQL constraint | Or application protection | Test |
|---|---|---|---|
| [BR-01] | [constraint] | [ ] | [test] |
| [BR-02] | [ ] | [code / trigger] | [test] |
| [BR-03] | [ ] | [ ] | [ ] |

### 6.4 Indexes

| Table | Columns | Type | Target query | Justification |
|---|---|---|---|---|
| [table] | [column] | [btree / unique / partial] | [query] | [measurement or frequent query] |

### 6.5 Volume and retention

| Data | Estimated volume | Estimation method | Retention period |
|---|---|---|---|
| [table] | [to measure] | [assumption / measurement] | [period] |
| [table] | [to measure] | [ ] | [ ] |

**No volume is invented.** The values are assumptions to be measured.

---

## 7. Verification

### 7.1 The script is created

- [ ] The script passes on an empty database.
- [ ] The expected constraints are present.
- [ ] The creation errors are fixed.

### 7.2 The rules are protected

| Rule | Protected by the database | Protected by the code | Tested | Evidence |
|---|---|---|---|---|
| [BR-01] | [yes / no] | [yes / no] | [yes / no] | [test / review] |
| [BR-02] | [ ] | [ ] | [ ] | [ ] |
| [BR-03] | [ ] | [ ] | [ ] | [ ] |

### 7.3 The edge cases

| Case | Expected result | Test |
|---|---|---|
| [null value] | [refusal / acceptance] | [test] |
| [duplicate] | [refusal] | [test] |
| [inconsistent date] | [refusal] | [test] |
| [missing reference] | [refusal] | [test] |

---

## 8. Sources

| Source | Link | Used for |
|---|---|---|
| [title] | [URL] | [section] |
| [title] | [URL] | [section] |

Reminder: the sources must be official or recognized, with a verified link. See
`SOURCES.md`.

---

## 9. Exit checklist

- [ ] The dictionary covers all the data of the scope.
- [ ] Each datum has a type, a size and a rule.
- [ ] Each business rule has a `BR-xx` identifier.
- [ ] The CDM contains the entities, associations, properties and cardinalities.
- [ ] Each cardinality is justified.
- [ ] The LDM contains all the tables, primary keys and foreign keys.
- [ ] The normalization is checked.
- [ ] The PDM is created on an empty database.
- [ ] Each rule is protected by a constraint or by a test.
- [ ] The rules that cannot be protected in the database are documented.
- [ ] The indexes are justified.
- [ ] The choices of types and identifiers are marked "proposed, to be validated by the decision-maker".
- [ ] No city or country name appears in the examples.
