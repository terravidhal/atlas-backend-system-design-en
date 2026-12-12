# Sources — "Design before coding" dossier

> **Verification date**: 4 December 2026.
>
> **Rule**: no source, no title, no author, no edition and no figure is invented. Each entry
> was opened or found through its official page, its library record or its publisher. When a
> page blocked verification, this is written.
>
> **Use**: guides C-1 to C-10 cite these sources. The links are gathered here to be
> re-verified before publication.

---

## How to read this dossier

| Status | Meaning |
|---|---|
| **Verified** | page opened and content read, or official page consulted |
| **Verified (metadata)** | title, author, edition or date found through an official page, a catalog or a publisher |
| **Verified indirectly** | the direct page blocked, but the metadata was found elsewhere |
| **Not verified** | the page failed or does not exist; do not rely on it without re-verifying |

Publication dates and versions move. Before publishing a module, reopen the link and check
that the page still responds.

---

## 1. Standards and references

### ISO/IEC/IEEE 29148:2018 — Requirements engineering

- **Title**: *Systems and software engineering — Life cycle processes — Requirements
  engineering*.
- **Edition**: 2nd edition, November 2018. Confirmed in 2024; revision in progress.
- **Link**: <https://www.iso.org/standard/72089.html>
- **Status**: verified (metadata of the official ISO page read on 4 December 2026).
- **Used for**: C-1 (need, stakeholders, requirements) and C-2 (characteristics of a
  requirement, requirements management).
- **What it provides**: a common framework for turning a need into verifiable
  requirements, with quality criteria and information to produce.

### ISO 31000:2018 — Risk management

- **Title**: *Risk management — Guidelines*.
- **Edition**: 2nd edition, February 2018. Confirmed in 2023.
- **Link**: <https://www.iso.org/standard/31000>
- **Status**: verified indirectly (official page blocked to robots, HTTP 403; metadata
  confirmed through the ISO/TC 262 committee page and the search engine).
- **Used for**: C-1, risk register.
- **What it provides**: the principles and the process of risk management:
  identification, analysis, evaluation, treatment, monitoring.

### ISO/IEC 25010:2023 — Product quality model

- **Title**: *Systems and software engineering — Systems and software Quality
  Requirements and Evaluation (SQuaRE) — Product quality model*.
- **Edition**: 2nd edition, November 2023.
- **Link**: <https://www.iso.org/standard/78176.html>
- **Status**: verified (metadata of the official ISO page read on 4 December 2026).
- **Used for**: C-2, non-functional requirements.
- **What it provides**: a reference model for describing, measuring and evaluating the
  quality of a software product.

### IIBA BABOK Guide v3 — Business analysis

- **Title**: *A Guide to the Business Analysis Body of Knowledge (BABOK Guide)*,
  version 3.
- **Publisher**: International Institute of Business Analysis (IIBA).
- **Link**: <https://www.iiba.org/knowledgehub/business-analysis-body-of-knowledge-babok-guide/>
- **Status**: verified (official IIBA page).
- **Used for**: C-1 and C-2.
- **What it provides**: the techniques for analyzing the current state, evaluating
  risks, comparing options, acceptance criteria, user stories, data dictionary and role
  matrix.

### OWASP ASVS 5.0.0 — Application security verification

- **Title**: *OWASP Application Security Verification Standard*.
- **Version**: 5.0.0, published on 30 May 2025.
- **Link**: <https://asvs.owasp.org/>
- **Status**: verified (official OWASP ASVS site).
- **Used for**: C-1 (security feasibility) and C-2 (security requirements).
- **What it provides**: a list of classified security verifications, usable
  to formulate requirements and acceptance criteria.

### OWASP Top 10:2025

- **Title**: *OWASP Top 10:2025*.
- **Version**: 2025 (the 2021 version is replaced).
- **Link**: <https://owasp.org/Top10/>
- **Status**: verified (official OWASP site, 2025 version consulted on 4 December 2026).
- **Used for**: C-1 (security feasibility), C-2 (security requirements) and C-7
  (awareness of web risks).
- **What it provides**: the ten major security risk families of web applications. It is
  not a complete audit method. The 2025 version adds the software supply chain and the
  mishandling of exceptional conditions.

### RFC 9457 — Problem Details for HTTP APIs

- **Title**: *Problem Details for HTTP APIs*.
- **Date**: July 2023.
- **Link**: <https://www.rfc-editor.org/rfc/rfc9457.html>
- **Status**: verified (RFC Editor).
- **Used for**: C-2, when an acceptance criterion touches an error response.
- **What it provides**: a stable format for API errors (`type`, `title`,
  `status`, `detail`, `instance`).

### OpenAPI Specification v3.1.0

- **Title**: *OpenAPI Specification v3.1.0*.
- **Publisher**: OpenAPI Initiative.
- **Date**: 15 February 2021.
- **Link**: <https://spec.openapis.org/oas/v3.1.0.html>
- **Status**: verified (official page of the specification).
- **Used for**: C-2, technical requirement T-01 (API contract).
- **What it provides**: the standard for describing an HTTP API, independent of the
  language and the tools.

### OMG UML 2.5.1 — Unified Modeling Language

- **Title**: *Unified Modeling Language (UML), version 2.5.1*.
- **Publisher**: Object Management Group (OMG).
- **Date**: December 2017 (formal document `formal/17-12-05`).
- **Link**: <https://www.omg.org/spec/UML/2.5.1/>
- **Status**: verified (official OMG page opened on 4 December 2026).
- **Used for**: C-4 (use cases, classes, sequence, activity, states,
  deployment).
- **What it provides**: the official specification of UML diagrams and their
  notation.

---

## 2. Reference books

### Software Requirements — Karl Wiegers and Joy Beatty

- **Title**: *Software Requirements*.
- **Authors**: Karl Wiegers, Joy Beatty.
- **Edition**: 3rd edition, Microsoft Press, 2013. ISBN 978-0-7356-7966-5.
- **Link**: <https://www.microsoftpressstore.com/store/software-requirements-9780735679665>
- **Status**: verified (Microsoft Press publisher page).
- **Used for**: C-1 and C-2.
- **What it provides**: the good practices of requirements development and management:
  business requirements, elicitation, writing, prioritization, validation, change and risk
  management.

### User Stories Applied — Mike Cohn

- **Title**: *User Stories Applied: For Agile Software Development*.
- **Author**: Mike Cohn.
- **Edition**: Addison-Wesley Professional, 2004. ISBN 978-0-321-20568-1.
- **Link**: <https://www.pearson.com/en-us/subject-catalog/p/user-stories-applied-for-agile-software-development/P200000009116/9780321205681>
- **Status**: verified (Pearson publisher page).
- **Used for**: C-2, user stories.
- **What it provides**: the format, the uses and the limits of user stories in agile
  development.

### La méthode Merise — Tardieu, Rochfeld, Colletti

- **Title**: *La méthode Merise*, volume 1: *Principes et outils*.
- **Authors**: Hubert Tardieu, Arnold Rochfeld, René Colletti.
- **Edition**: Éditions d'Organisation, 1983. ISBN 2-7081-0551-5.
- **Link**: <https://www.sudoc.fr/01849692X>
- **Status**: verified (Sudoc record, university bibliographic catalog).
- **Used for**: C-3.
- **What it provides**: the founding work of the Merise method, with the conceptual,
  logical and physical levels.

### Ingénierie des systèmes d'information : Merise deuxième génération

- **Title**: *Ingénierie des systèmes d'information : Merise deuxième génération*.
- **Authors**: Dominique Nanci, Bernard Espinasse, with Bernard Cohen, J.-C.
  Asselborn and Henri Heckenroth.
- **Edition**: 4th edition, Vuibert, 2001. ISBN 2-7117-8674-9.
- **Link**: <https://pageperso.lis-lab.fr/bernard.espinasse/index.php/livre-merise/>
- **Free PDF**: <https://pageperso.lis-lab.fr/bernard.espinasse/wp-content/uploads/2021/12/LivreMerisePDF-total-12sept14.pdf>
- **Status**: verified (author and LIS laboratory page).
- **Used for**: C-3.
- **What it provides**: a complete and updated presentation of Merise, with conceptual,
  logical and physical data modeling. The authors have recovered their rights and offer
  the free download.

### A Relational Model of Data for Large Shared Data Banks — E. F. Codd

- **Title**: *A Relational Model of Data for Large Shared Data Banks*.
- **Author**: Edgar F. Codd.
- **Publication**: *Communications of the ACM*, vol. 13, no. 6, June 1970, p. 377-387.
- **DOI**: <https://doi.org/10.1145/362384.362685>
- **Status**: verified (DOI and ACM record).
- **Used for**: C-3, origin of the relational model.
- **What it provides**: the definition of the relational model, of relations and of
  normalization at the origin of relational databases.

### UML Distilled — Martin Fowler

- **Title**: *UML Distilled: A Brief Guide to the Standard Object Modeling Language*.
- **Author**: Martin Fowler.
- **Edition**: 3rd edition, Addison-Wesley Professional, 2003 (copyright 2004).
  ISBN 978-0-321-19368-1.
- **Link**: <https://www.informit.com/store/uml-distilled-a-brief-guide-to-the-standard-object-9780321193681>
  and author's page: <https://martinfowler.com/books/uml.html>
- **Status**: verified (InformIT publisher page and author's page).
- **Used for**: C-4.
- **What it provides**: a short and practical presentation of the main UML diagrams and
  their uses.

### Domain-Driven Design — Eric Evans

- **Title**: *Domain-Driven Design: Tackling Complexity in the Heart of Software*.
- **Author**: Eric Evans.
- **Edition**: Addison-Wesley, 2003. ISBN 978-0-321-12521-7.
- **Link**: <https://openlibrary.org/isbn/9780321125217>
- **Status**: verified (Open Library record, taken from `atlas/SOURCES.md`).
- **Used for**: C-5.
- **What it provides**: the founding work of DDD: ubiquitous language, entities,
  value objects, aggregates, repositories, contexts and context map.

### Implementing Domain-Driven Design — Vaughn Vernon

- **Title**: *Implementing Domain-Driven Design*.
- **Author**: Vaughn Vernon.
- **Edition**: Addison-Wesley, 2013. ISBN 978-0-321-83457-7.
- **Link**: <https://www.google.com/books/edition/Implementing_Domain_driven_Design/aVJsAQAAQBAJ>
- **Status**: verified (Google Books record and Pearson publisher excerpt).
- **Used for**: C-5.
- **What it provides**: putting DDD into practice: subdomains, contexts,
  aggregates, domain events, hexagonal architectures.

### Learning Domain-Driven Design — Vlad Khononov

- **Title**: *Learning Domain-Driven Design*.
- **Author**: Vlad Khononov.
- **Edition**: O'Reilly Media, 2021. ISBN 978-1-0981-0013-1.
- **Link**: <https://openlibrary.org/isbn/9781098100131>
- **Status**: verified (Open Library record, taken from `atlas/SOURCES.md`).
- **Used for**: C-5.
- **What it provides**: a modern entry point to DDD, with the cases where it must not
  be applied.

### NoSQL Distilled — Sadalage and Fowler

- **Title**: *NoSQL Distilled: A Brief Guide to the Emerging World of Polyglot
  Persistence*.
- **Authors**: Pramod J. Sadalage, Martin Fowler.
- **Edition**: Addison-Wesley Professional, 2012. ISBN 978-0-321-82662-6.
- **Link**: <https://www.informit.com/store/nosql-distilled-a-brief-guide-to-the-emerging-world-9780321826626>
- **Status**: verified (InformIT publisher page).
- **Used for**: C-6.
- **What it provides**: the NoSQL models, the CAP theorem and the notion of polyglot
  persistence.

### Designing Data-Intensive Applications, 2nd edition

- **Title**: *Designing Data-Intensive Applications*.
- **Authors**: Martin Kleppmann, Chris Riccomini.
- **Edition**: O'Reilly Media, March 2026. ISBN 978-1-0981-1906-5 (paperback).
- **Link**: <https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html>
- **Status**: verified (official author's page, taken from `atlas/SOURCES.md`).
- **Used for**: C-6.
- **What it provides**: the trade-offs of data systems: models, replication,
  partitioning, transactions, consistency.

### Database Internals — Alex Petrov

- **Title**: *Database Internals*.
- **Author**: Alex Petrov.
- **Edition**: O'Reilly Media, 2019. ISBN 978-1-4920-4034-7.
- **Link**: <https://openlibrary.org/isbn/9781492040347>
- **Status**: verified (Open Library record, taken from `atlas/SOURCES.md`).
- **Used for**: C-6.
- **What it provides**: the internal operation of databases: storage, indexes,
  logs, replication, consensus.

---

## 3. Articles and official documentation

### Bill Wake — INVEST in Good Stories, and SMART Tasks

- **Title**: "INVEST in Good Stories, and SMART Tasks".
- **Author**: Bill Wake.
- **Date**: 17 August 2003.
- **Link**: <https://xp123.com/invest-in-good-stories-and-smart-tasks/>
- **Status**: verified (author's article).
- **Used for**: C-2, quality of a user story.
- **What it provides**: the six INVEST criteria: Independent, Negotiable, Valuable,
  Estimable, Small, Testable.

### Ron Jeffries — Card, Conversation, Confirmation

- **Title**: "Essential XP: Card, Conversation, Confirmation".
- **Author**: Ron Jeffries.
- **Link**: <https://ronjeffries.com/xprog/articles/expcardconversationconfirmation/>
- **Status**: verified (author's article).
- **Used for**: C-2, the three components of a story.
- **What it provides**: a story is not a complete document; it is a card,
  a conversation and a confirmation through examples or tests.

### Cucumber — Gherkin Reference

- **Title**: *Gherkin Reference*.
- **Publisher**: Cucumber.
- **Link**: <https://cucumber.io/docs/gherkin/reference/>
- **Status**: verified (official documentation).
- **Used for**: C-2, acceptance criteria.
- **What it provides**: the `Feature`, `Scenario`, `Given`, `When`, `Then`,
  `And`, `But` syntax, and the executable examples.

### Agile Business Consortium — MoSCoW Prioritization

- **Title**: "What is MoSCoW Prioritization?".
- **Publisher**: Agile Business Consortium.
- **Link**: <https://www.agilebusiness.org/resource/what-is-moscow-prioritization/>
- **Status**: verified (official page).
- **Used for**: C-2, prioritization.
- **What it provides**: the definition of the Must, Should, Could, Won't levels and the
  prioritization rules.

### Scrum Guides — The Scrum Guide 2020

- **Title**: *The Scrum Guide*.
- **Authors**: Ken Schwaber, Jeff Sutherland.
- **Date**: November 2020.
- **Link**: <https://scrumguides.org/scrum-guide.html>
- **Status**: verified (official site).
- **Used for**: C-2, Definition of Done and the notion of increment.
- **What it provides**: a formal definition of "done" and of the increment, usable by a
  team.

### PostgreSQL — Documentation 19

- **Pages used**:
  - *Constraints*: <https://www.postgresql.org/docs/current/ddl-constraints.html>
  - *CREATE TABLE*: <https://www.postgresql.org/docs/current/sql-createtable.html>
  - *Partial Indexes*: <https://www.postgresql.org/docs/current/indexes-partial.html>
- **Status**: verified (official PostgreSQL documentation).
- **Used for**: C-3, PDM and constraints.
- **What it provides**: the syntax and behavior of `CHECK`,
  `NOT NULL`, `UNIQUE` constraints, primary keys, foreign keys and partial indexes.

### French Wikipedia — Merise (informatique)

- **Title**: "Merise (informatique)".
- **Link**: <https://fr.wikipedia.org/wiki/Merise_(informatique)>
- **Status**: verified (page consulted), but the article itself flags a lack of
  sources.
- **Used for**: C-3, overview of the conceptual, logical and physical levels.
- **What it provides**: a quick entry point. The works of Tardieu and of
  Nanci/Espinasse remain the main references.

### C4 model — Simon Brown

- **Title**: *The C4 model for visualising software architecture*.
- **Author**: Simon Brown.
- **Link**: <https://c4model.com/>
- **Status**: verified (official site opened on 4 December 2026).
- **Used for**: C-4, context, container, component and code levels.
- **What it provides**: the definition of the four levels, the deployment and dynamic
  diagrams, and notation advice.

### InfoQ — The C4 Model for Software Architecture

- **Title**: "The C4 Model for Software Architecture".
- **Author**: Simon Brown.
- **Date**: 25 June 2018.
- **Link**: <https://www.infoq.com/articles/C4-architecture-model/>
- **Status**: verified (article opened on 4 December 2026).
- **Used for**: C-4.
- **What it provides**: a synthetic presentation of the four levels and the C4
  notation.

### Mermaid — diagram documentation

- **Title**: *Diagram syntax*.
- **Publisher**: Mermaid.
- **Links**: <https://mermaid.js.org/syntax/classDiagram.html> and neighboring pages
  (sequence, states, flow, C4, entity-relationship).
- **Status**: verified (official documentation opened on 4 December 2026).
- **Used for**: C-4 and all the Mermaid diagrams of the dossier.
- **What it provides**: the exact syntax of the diagrams rendered in the guides.

### PlantUML — language reference

- **Title**: *PlantUML Language Reference Guide*.
- **Publisher**: PlantUML.
- **Link**: <https://plantuml.com/>
- **Status**: verified (official site).
- **Used for**: C-4, full UML notation (use cases, deployment).
- **What it provides**: the syntax of the UML diagrams that Mermaid does not cover
  entirely.

### EventStorming — official site

- **Title**: *EventStorming*.
- **Publisher**: Avanscoperta / Alberto Brandolini.
- **Link**: <https://www.eventstorming.com/>
- **Status**: verified (official site opened on 4 December 2026).
- **Used for**: C-5.
- **What it provides**: the presentation of the workshop formats and the resources.

### Introducing EventStorming — Alberto Brandolini

- **Title**: *Introducing EventStorming: An act of Deliberate Collective Learning*.
- **Author**: Alberto Brandolini.
- **Edition**: Leanpub, version of 26 August 2021 (book in progress).
- **Link**: <https://leanpub.com/introducing_eventstorming>
- **Status**: verified (Leanpub page and author's page).
- **Used for**: C-5.
- **What it provides**: the workshop method, the building blocks and the running order.

### Martin Fowler — Ubiquitous Language

- **Title**: "Ubiquitous Language".
- **Author**: Martin Fowler.
- **Date**: 31 October 2006.
- **Link**: <https://martinfowler.com/bliki/UbiquitousLanguage.html>
- **Status**: verified (author's article).
- **Used for**: C-5.
- **What it provides**: the definition of the ubiquitous language and its link with the
  domain model.

### Martin Fowler — Bounded Context

- **Title**: "Bounded Context".
- **Author**: Martin Fowler.
- **Date**: 15 January 2014.
- **Link**: <https://martinfowler.com/bliki/BoundedContext.html>
- **Status**: verified (author's article).
- **Used for**: C-5.
- **What it provides**: a short and precise explanation of the most
  important boundary of DDD.

### Microsoft Learn — Use Domain Analysis to Model Microservices

- **Title**: *Use Domain Analysis to Model Microservices*.
- **Publisher**: Microsoft Learn (Azure Architecture Center).
- **Date**: updated on 30 May 2026.
- **Link**: <https://learn.microsoft.com/en-us/azure/architecture/microservices/model/domain-analysis>
- **Status**: verified (page opened on 4 December 2026).
- **Used for**: C-5.
- **What it provides**: core, supporting and generic subdomains, contexts and context
  map, relations between contexts.

### Microsoft Learn — Tactical Domain-Driven Design

- **Title**: *Tactical Domain-Driven Design*.
- **Publisher**: Microsoft Learn (Azure Architecture Center).
- **Link**: <https://learn.microsoft.com/en-us/azure/architecture/microservices/model/tactical-domain-driven-design>
- **Status**: verified (page opened on 4 December 2026).
- **Used for**: C-5.
- **What it provides**: entities, aggregates and domain services.

### Microsoft Learn — Understand Data Models

- **Title**: *Understand Data Models*.
- **Publisher**: Microsoft Learn (Azure Architecture Center).
- **Date**: updated on 25 November 2026.
- **Link**: <https://learn.microsoft.com/en-us/azure/architecture/guide/technology-choices/data-store-overview>
- **Status**: verified (page opened on 4 December 2026).
- **Used for**: C-6.
- **What it provides**: definitions and comparison of the relational, document,
  key-value, columns, graph, time series and vector models, with choice heuristics.

### PostgreSQL — JSON Types

- **Title**: *Documentation: JSON Types*.
- **Link**: <https://www.postgresql.org/docs/current/datatype-json.html>
- **Status**: verified (official PostgreSQL documentation).
- **Used for**: C-6.
- **What it provides**: the `json` and `jsonb` types, GIN index, document design.

### PostgreSQL — Index Types

- **Title**: *Documentation: Index Types*.
- **Link**: <https://www.postgresql.org/docs/current/indexes-types.html>
- **Status**: verified (official PostgreSQL documentation).
- **Used for**: C-6.
- **What it provides**: B-tree, GIN, GiST indexes and their uses.

### PostgreSQL — Full Text Search

- **Title**: *Documentation: Full Text Search*.
- **Link**: <https://www.postgresql.org/docs/current/textsearch.html>
- **Status**: verified (official PostgreSQL documentation).
- **Used for**: C-6.
- **What it provides**: native text search with `tsvector` and `tsquery`, without a
  separate engine.

### PostGIS — Documentation

- **Title**: *PostGIS Documentation*.
- **Link**: <https://postgis.net/docs/>
- **Status**: verified (official PostGIS documentation, taken from `atlas/SOURCES.md`).
- **Used for**: C-6.
- **What it provides**: geographic types, spatial indexes and distance queries
  in PostgreSQL.

### Redis — official repository

- **Title**: *redis/redis*.
- **Link**: <https://github.com/redis/redis>
- **Status**: verified (official GitHub repository, taken from `atlas/SOURCES.md`).
- **Used for**: C-6.
- **What it provides**: example of an in-memory key-value database, used for cache
  and sessions.

### MongoDB — Data Modeling

- **Title**: *Data Modeling in MongoDB*.
- **Link**: <https://www.mongodb.com/docs/manual/data-modeling/>
- **Status**: verified (official MongoDB documentation).
- **Used for**: C-6.
- **What it provides**: document model, embedding, referencing, the "data
  accessed together is stored together" principle.

### Apache Cassandra — Documentation

- **Title**: *Cassandra Documentation*.
- **Link**: <https://cassandra.apache.org/doc/latest/>
- **Status**: verified (official Apache Cassandra documentation).
- **Used for**: C-6.
- **What it provides**: column model, query-driven modeling, distributed
  architecture.

### Neo4j — Graph database concepts

- **Title**: *Graph database concepts*.
- **Link**: <https://neo4j.com/docs/getting-started/appendix/graphdb-concepts/>
- **Status**: verified (official Neo4j documentation).
- **Used for**: C-6.
- **What it provides**: nodes, relations, properties, traversal.

### TimescaleDB — Documentation

- **Title**: *TimescaleDB Documentation*.
- **Link**: <https://docs.timescale.com/>
- **Status**: verified (official documentation).
- **Used for**: C-6.
- **What it provides**: PostgreSQL extension for time series: hypertables, continuous
  aggregates, compression, retention.

### pgvector — vector search for PostgreSQL

- **Title**: *Open-source vector similarity search for Postgres*.
- **Link**: <https://github.com/pgvector/pgvector>
- **Status**: verified (official repository).
- **Used for**: C-6.
- **What it provides**: exact and approximate search, HNSW and IVFFlat indexes.

### Milvus — What is Milvus

- **Title**: *What is Milvus*.
- **Link**: <https://milvus.io/docs/overview.md>
- **Status**: verified (official Milvus documentation).
- **Used for**: C-6.
- **What it provides**: vector database, ANN search, filtering and hybrid search.

### Gilbert and Lynch — Brewer's conjecture (CAP)

- **Title**: "Brewer's conjecture and the feasibility of consistent, available,
  partition-tolerant web services".
- **Authors**: Seth Gilbert, Nancy Lynch.
- **Publication**: *ACM SIGACT News*, vol. 33, no. 2, June 2002, p. 51-59.
- **DOI**: <https://doi.org/10.1145/564585.564601>
- **Status**: verified (DOI and ACM record).
- **Used for**: C-6.
- **What it provides**: the formal statement of the CAP theorem and its consequences.

---

## 3 bis. Sources added for C-7, C-8 and C-9

### NIST SP 800-63B-4 — Authentication and authenticator management

- **Title**: *Digital Identity Guidelines: Authentication and Authenticator Management*.
- **Edition**: NIST Special Publication 800-63B-4, July 2025.
- **Link**: <https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-63b-4.pdf>
- **Status**: verified (official NIST page, PDF consulted on 4 December 2026).
- **Used for**: C-7, authentication and passwords.
- **What it provides**: minimum password length, blocking of compromised passwords,
  removal of composition rules and periodic change, MFA, session management.

### NIST SP 800-218 — Secure Software Development Framework (SSDF) 1.1

- **Title**: *Secure Software Development Framework (SSDF) Version 1.1: Recommendations
  for Mitigating the Risk of Software Vulnerabilities*.
- **Edition**: NIST Special Publication 800-218, February 2022.
- **Link**: <https://csrc.nist.gov/pubs/sp/800/218/final>
- **Status**: verified (official NIST CSRC page).
- **Used for**: C-7 and C-9, secure development practices.
- **What it provides**: four groups of practices (prepare the organization, protect
  the software, produce well-secured software, respond to vulnerabilities) usable with
  any life cycle.

### Regulation (EU) 2016/679 — GDPR

- **Title**: *Règlement (UE) 2016/679 du Parlement européen et du Conseil du 27 avril
  2016 relatif à la protection des personnes physiques à l'égard du traitement des
  données à caractère personnel* (GDPR).
- **Date**: 27 April 2016; applicable since 25 May 2018.
- **Link**: <https://eur-lex.europa.eu/eli/reg/2016/679/oj>
- **Status**: verified (EUR-Lex, official text).
- **Used for**: C-7, personal data.
- **What it provides**: the principles of article 5, protection by design and by
  default (article 25), security of processing (article 32), data breach
  (articles 33 and 34), impact assessment (article 35).

### CNIL — Les six grands principes du RGPD

- **Title**: *Les six grands principes du RGPD*.
- **Publisher**: CNIL.
- **Link**: <https://www.cnil.fr/fr/comprendre-le-rgpd/les-six-grands-principes-du-rgpd>
- **Status**: verified (official CNIL page, consulted on 4 December 2026).
- **Used for**: C-7, teaching of the principles.
- **What it provides**: purpose, minimization, rights of individuals, retention
  period, security and accountability, explained simply.

### CNIL — Les durées de conservation des données

- **Title**: *Les durées de conservation des données*.
- **Publisher**: CNIL.
- **Link**: <https://www.cnil.fr/fr/les-durees-de-conservation-des-donnees>
- **Status**: verified (official CNIL page, updated on 2 April 2026).
- **Used for**: C-7, lifecycle and purge.
- **What it provides**: active base, intermediate archiving, definitive archiving,
  methods for setting a duration and erasing or anonymizing.

### OWASP — Threat Modeling Cheat Sheet

- **Title**: *Threat Modeling Cheat Sheet*.
- **Publisher**: OWASP Cheat Sheet Series.
- **Link**: <https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html>
- **Status**: verified (official OWASP documentation, consulted on 4 December 2026).
- **Used for**: C-7, threat modeling method.
- **What it provides**: the four questions, data flow modeling, the
  choice of a technique, STRIDE, the responses and the validation.

### OWASP — Secrets Management Cheat Sheet

- **Title**: *Secrets Management Cheat Sheet*.
- **Publisher**: OWASP Cheat Sheet Series.
- **Link**: <https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html>
- **Status**: verified (official OWASP documentation, consulted on 4 December 2026).
- **Used for**: C-7, secrets.
- **What it provides**: lifecycle, centralization, least privilege, rotation,
  audit, CI/CD integration and encrypted storage.

### OWASP — Password Storage Cheat Sheet

- **Title**: *Password Storage Cheat Sheet*.
- **Publisher**: OWASP Cheat Sheet Series.
- **Link**: <https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html>
- **Status**: verified (official OWASP documentation, consulted on 4 December 2026).
- **Used for**: C-7, password storage.
- **What it provides**: Argon2id as the first choice, scrypt, bcrypt for existing
  systems, PBKDF2 if necessary, a unique salt and minimal parameters.

### Microsoft Learn — STRIDE

- **Title**: *Threats - Microsoft Threat Modeling Tool*.
- **Publisher**: Microsoft Learn.
- **Link**: <https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats>
- **Status**: verified (official Microsoft page, updated on 25 August 2022).
- **Used for**: C-7, STRIDE.
- **What it provides**: the official description of the six STRIDE categories and their
  link with the security properties.

### Saltzer and Schroeder — The Protection of Information in Computer Systems

- **Title**: "The Protection of Information in Computer Systems".
- **Authors**: Jerome H. Saltzer, Michael D. Schroeder.
- **Publication**: *Proceedings of the IEEE*, vol. 63, no. 9, September 1975,
  p. 1278-1308.
- **DOI**: <https://doi.org/10.1109/PROC.1975.9939>
- **Readable version**: <https://web.mit.edu/Saltzer/www/publications/protection>
- **Status**: verified (IEEE DOI and author's page at MIT).
- **Used for**: C-7, secure design principles.
- **What it provides**: least privilege, defense in depth, fail safe, complete
  mediation, economy of mechanism, separation of privileges and open design.

### Martin Fowler — Monolith First

- **Title**: "Monolith First".
- **Author**: Martin Fowler.
- **Date**: 3 June 2015.
- **Link**: <https://martinfowler.com/bliki/MonolithFirst.html>
- **Status**: verified (author's article).
- **Used for**: C-8, choice of the monolith at the start.
- **What it provides**: the observation that successful microservices often start
  from a monolith, and the argument for progressive splitting.

### Martin Fowler — Microservice Premium

- **Title**: "Microservice Premium".
- **Author**: Martin Fowler.
- **Date**: 13 May 2015.
- **Link**: <https://martinfowler.com/bliki/MicroservicePremium.html>
- **Status**: verified (author's article).
- **Used for**: C-8, cost of services.
- **What it provides**: the productivity cost of microservices and the rule "do not
  consider them without a system too complex for a monolith".

### Martin Fowler — Microservice Trade-Offs

- **Title**: "Microservice Trade-Offs".
- **Author**: Martin Fowler.
- **Date**: 1 July 2015.
- **Link**: <https://martinfowler.com/articles/microservice-trade-offs.html>
- **Status**: verified (author's article).
- **Used for**: C-8, trade-offs.
- **What it provides**: benefits, costs and conditions of a split into services.

### Microsoft Learn — Architecture Styles

- **Title**: *Architecture Styles*.
- **Publisher**: Microsoft Learn (Azure Architecture Center).
- **Link**: <https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/>
- **Status**: verified (official page, consulted on 4 December 2026).
- **Used for**: C-8, comparison of the styles.
- **What it provides**: N-tier, web-queue-worker, microservices, event-driven, big
  data and big compute, with dependencies and suited domains.

### Microsoft Learn — Microservices Architecture Style

- **Title**: *Microservices Architecture Style*.
- **Publisher**: Microsoft Learn (Azure Architecture Center).
- **Link**: <https://learn.microsoft.com/en-us/azure/architecture/guide/architecture-styles/microservices>
- **Status**: verified (official page, updated on 30 June 2025).
- **Used for**: C-8, components and challenges of microservices.
- **What it provides**: autonomous services, bounded context, orchestration,
  observability, anti-patterns.

### Microsoft Learn — Cost Optimization

- **Title**: *Design review checklist for Cost Optimization*.
- **Publisher**: Microsoft Learn (Azure Well-Architected Framework).
- **Link**: <https://learn.microsoft.com/en-us/azure/well-architected/cost-optimization/checklist>
- **Status**: verified (official page, consulted on 4 December 2026).
- **Used for**: C-8, cost model.
- **What it provides**: a culture of financial responsibility, cost model, cost
  collection, alerts, optimization of components and environments.

### Microsoft Learn — Get the best rates from providers

- **Title**: *Architecture strategies for getting the best rates from providers*.
- **Publisher**: Microsoft Learn (Azure Well-Architected Framework).
- **Link**: <https://learn.microsoft.com/en-us/azure/well-architected/cost-optimization/get-best-rates>
- **Status**: verified (official page, consulted on 4 December 2026).
- **Used for**: C-8, commitment and billing models.
- **What it provides**: consumption, commitment, reservations, licenses and discounts.

### AWS — Savings Plans

- **Title**: *What are Savings Plans?*.
- **Publisher**: Amazon Web Services.
- **Link**: <https://docs.aws.amazon.com/savingsplans/latest/userguide/what-is-savings-plans.html>
- **Status**: verified (official documentation, consulted on 4 December 2026).
- **Used for**: C-8, commitment.
- **What it provides**: 1- or 3-year commitment, discounts, payment options,
  no cancellation during the duration.

### AWS — Reserved Instances

- **Title**: *Reserved Instances for Amazon EC2 overview*.
- **Publisher**: Amazon Web Services.
- **Link**: <https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-reserved-instances.html>
- **Status**: verified (official documentation, consulted on 4 December 2026).
- **Used for**: C-8, renewal and expiry.
- **What it provides**: 1- or 3-year commitment, no automatic renewal,
  return to the pay-as-you-go price on expiry.

### AWS — Data Transfer

- **Title**: *Amazon EC2 On-Demand Pricing — Data Transfer*.
- **Publisher**: Amazon Web Services.
- **Link**: <https://aws.amazon.com/ec2/pricing/on-demand/>
- **Status**: verified (official page, consulted on 4 December 2026).
- **Used for**: C-8, hidden costs.
- **What it provides**: free inbound traffic, billed outbound traffic, transfers
  between zones and regions, monthly allowance.

### OVHcloud — Domain names

- **Title**: *Domain name: Choose, buy a domain name*.
- **Publisher**: OVHcloud.
- **Link**: <https://www.ovhcloud.com/en/domains/>
- **Status**: verified (official page, consulted on 4 December 2026).
- **Used for**: C-8, introductory price and renewal price.
- **What it provides**: display of the creation price, the renewal price and the
  restoration fees depending on the extension.

### Hetzner — Cloud pricing

- **Title**: *Cloud pricing*.
- **Publisher**: Hetzner.
- **Link**: <https://www.hetzner.com/cloud/prices/>
- **Status**: verified (official page, consulted on 4 December 2026).
- **Used for**: C-8, hourly billing and monthly ceiling.
- **What it provides**: hourly price, monthly ceiling price, included traffic, no
  minimum duration, billing of stopped servers.

### HashiCorp — Vault Documentation

- **Title**: *Vault Documentation*.
- **Publisher**: HashiCorp.
- **Link**: <https://developer.hashicorp.com/vault/docs>
- **Status**: verified (official documentation, consulted on 4 December 2026).
- **Used for**: C-7 and C-8, secret management.
- **What it provides**: centralized storage, access control, rotation, audit,
  on-demand credential generation.

### The Twelve-Factor App

- **Title**: *The Twelve-Factor App*.
- **Author**: Adam Wiggins.
- **Last update**: 2017.
- **Link**: <https://12factor.net/>
- **Status**: verified (official site, consulted on 4 December 2026).
- **Used for**: C-8, configuration, stateless processes, dev/prod parity.
- **What it provides**: twelve factors for a deployable and scalable application.

### Agile Alliance — Agile manifesto and principles

- **Title**: *Manifesto for Agile Software Development* and *12 Principles Behind the
  Agile Manifesto*.
- **Date**: 2001.
- **Links**: <https://agilealliance.org/agile101/the-agile-manifesto/> and
  <https://agilealliance.org/agile101/12-principles-behind-the-agile-manifesto>
- **Status**: verified (official pages, consulted on 4 December 2026).
- **Used for**: C-9, values and principles.
- **What it provides**: the four values and the twelve principles.

### Martin Fowler — Test Pyramid

- **Title**: "Test Pyramid".
- **Author**: Martin Fowler.
- **Date**: 1 May 2012.
- **Link**: <https://martinfowler.com/bliki/TestPyramid.html>
- **Status**: verified (author's article).
- **Used for**: C-9, test strategy.
- **What it provides**: many unit tests, some service tests, few interface tests, and
  the notion of subcutaneous tests.

### Ham Vocke / Martin Fowler — The Practical Test Pyramid

- **Title**: "The Practical Test Pyramid".
- **Author**: Ham Vocke.
- **Date**: 26 February 2018.
- **Link**: <https://martinfowler.com/articles/practical-test-pyramid.html>
- **Status**: verified (article published on martinfowler.com).
- **Used for**: C-9, putting it into practice.
- **What it provides**: test levels, contract tests, the "ice-cream" anti-pattern,
  balance between speed and trust.

### Martin Fowler — On the Diverse And Fantastical Shapes of Testing

- **Title**: "On the Diverse And Fantastical Shapes of Testing".
- **Author**: Martin Fowler.
- **Date**: 2 June 2021.
- **Link**: <https://martinfowler.com/articles/2021-test-shapes.html>
- **Status**: verified (author's article).
- **Used for**: C-9, limits of the pyramid.
- **What it provides**: comparison of pyramid, honeycomb and trophy, and critique of
  blurred categories.

### ISO/IEC/IEEE 29119-1:2022 — General testing concepts

- **Title**: *Software and systems engineering — Software testing — Part 1: General
  concepts*.
- **Edition**: 2nd edition, January 2022.
- **Link**: <https://www.iso.org/standard/81291.html>
- **Status**: verified (official ISO page, consulted on 4 December 2026).
- **Used for**: C-9, testing concepts.
- **What it provides**: common vocabulary and concepts of the 29119 series.

### ISO/IEC/IEEE 29119-2:2021 — Test processes

- **Title**: *Software and systems engineering — Software testing — Part 2: Test
  processes*.
- **Edition**: 2nd edition, October 2021.
- **Link**: <https://www.iso.org/standard/79428.html>
- **Status**: verified (official ISO page, consulted on 4 December 2026).
- **Used for**: C-9, process and risk-based approach.
- **What it provides**: governance, management and dynamic test processes,
  usable with any life cycle.

### ISO/IEC/IEEE 29119-3:2021 — Test documentation

- **Title**: *Software and systems engineering — Software testing — Part 3: Test
  documentation*.
- **Edition**: 2nd edition, October 2021.
- **Link**: <https://www.iso.org/standard/79429.html>
- **Status**: verified (official ISO page, consulted on 4 December 2026).
- **Used for**: C-9, test documents.
- **What it provides**: documentation templates produced by the test processes.

### Adam Shostack — Threat Modeling: Designing for Security

- **Title**: *Threat Modeling: Designing for Security*.
- **Author**: Adam Shostack.
- **Edition**: Wiley, 2014. ISBN 978-1-118-80999-0.
- **Link**: <https://openlibrary.org/isbn/9781118809990>
- **Status**: verified (Open Library record, taken from `atlas/SOURCES.md`).
- **Used for**: C-7.
- **What it provides**: a concrete threat modeling method, STRIDE, attack trees,
  prioritization and remediation.

### Ross Anderson — Security Engineering, 3rd edition

- **Title**: *Security Engineering: A Guide to Building Dependable Distributed Systems*.
- **Author**: Ross J. Anderson.
- **Edition**: 3rd edition, Wiley, 2020. ISBN 978-1-119-64278-7.
- **Link**: <https://openlibrary.org/isbn/9781119642787>
- **Status**: verified (Open Library record, taken from `atlas/SOURCES.md`).
- **Used for**: C-7.
- **What it provides**: threat models, access control, cryptography, network and system
  security, the human factor.

### Sam Newman — Building Microservices, 2nd edition

- **Title**: *Building Microservices*.
- **Author**: Sam Newman.
- **Edition**: 2nd edition, O'Reilly Media, 2021. ISBN 978-1-4920-3402-5.
- **Link**: <https://samnewman.io/books/building_microservices_2nd_edition>
- **Status**: verified (author's page, taken from `atlas/SOURCES.md`).
- **Used for**: C-8.
- **What it provides**: splitting, communication, workflows, tests, deployment,
  observability, security, resilience.

### Sam Newman — Monolith to Microservices

- **Title**: *Monolith to Microservices*.
- **Author**: Sam Newman.
- **Edition**: O'Reilly Media, 2019. ISBN 978-1-4920-4784-1.
- **Link**: <https://openlibrary.org/isbn/9781492047841>
- **Status**: verified (Open Library record, taken from `atlas/SOURCES.md`).
- **Used for**: C-8.
- **What it provides**: progressive migration, seams, strangler fig, data migration
  and stop signals.

### Neal Ford, Mark Richards, Pramod Sadalage, Zhamak Dehghani — Software Architecture: The Hard Parts

- **Title**: *Software Architecture: The Hard Parts*.
- **Authors**: Neal Ford, Mark Richards, Pramod Sadalage, Zhamak Dehghani.
- **Edition**: O'Reilly Media, 2021. ISBN 978-1-4920-8689-5.
- **Link**: <https://openlibrary.org/isbn/9781492086895>
- **Status**: verified (Open Library record, taken from `atlas/SOURCES.md`).
- **Used for**: C-8.
- **What it provides**: splitting trade-offs, data ownership, contracts,
  workflows and distributed transactions.

---

## 3 ter. Sources added for C-10

These references complete the previous sections for the complete dossier: date format,
HTTP semantics, PostgreSQL constraints and risks specific to APIs.

### RFC 3339 — Date and Time on the Internet: Timestamps

- **Title**: *Date and Time on the Internet: Timestamps*.
- **Authors**: G. Klyne, C. Newman.
- **Date**: July 2002. Proposed standard; updated by RFC 9557.
- **Link**: <https://www.rfc-editor.org/rfc/rfc3339.html>
- **Status**: verified (RFC Editor, page opened on 4 December 2026; publication date
  24 July 2002).
- **Used for**: C-10, `date-time` format of the OpenAPI contract and timestamps of
  the logs.
- **What it provides**: a profile of ISO 8601 for Internet timestamps, with an
  explicit time zone. JSON Schema and OpenAPI rely on this format for `date-time`.

### RFC 9110 — HTTP Semantics

- **Title**: *HTTP Semantics* (STD 97).
- **Authors**: R. Fielding (ed.), M. Nottingham (ed.), J. Reschke (ed.).
- **Date**: June 2022.
- **Link**: <https://www.rfc-editor.org/rfc/rfc9110.html>
- **Status**: verified (RFC Editor, page opened on 4 December 2026; publication
  6 June 2022).
- **Used for**: C-10, methods, status codes and response semantics.
- **What it provides**: the reference definition of HTTP methods, status codes and
  common headers. It replaces several earlier RFCs (7230 to 7235).

### ISO 8601-1:2019 — Representation of dates and times

- **Title**: *Date and time — Representations for information interchange — Part 1:
  Basic rules*.
- **Edition**: 1st edition, February 2019; confirmed in 2024; amendment 1 in 2022.
- **Link**: <https://www.iso.org/standard/70907.html>
- **Status**: verified (metadata of the official ISO page read on 4 December 2026).
- **Used for**: C-10, choice of the format of dates and timestamps.
- **What it provides**: the basic rules for representing dates, times, durations and
  intervals unambiguously.

### OWASP API Security Top 10:2023

- **Title**: *OWASP API Security Top 10 — 2023*.
- **Edition**: second edition, published in 2023.
- **Link**: <https://owasp.org/API-Security/editions/2023/en/0x11-t10>
- **Status**: verified (official OWASP site, page opened on 4 December 2026).
- **Used for**: C-10, review of the risks specific to APIs.
- **What it provides**: ten API risk categories, including object-level authorization
  (API1) and uncontrolled consumption of resources (API4). It is an awareness
  document, not a complete audit method; ASVS remains the reference for verifiable
  requirements.

### PostgreSQL 19 — Constraints

- **Title**: *PostgreSQL 19 Documentation — 5.5. Constraints*.
- **Edition**: PostgreSQL 19 documentation, consulted on 4 December 2026.
- **Link**: <https://www.postgresql.org/docs/current/ddl-constraints.html>
- **Status**: verified (official PostgreSQL page, section 5.5).
- **Used for**: C-10, `CHECK`, `UNIQUE` constraints, foreign keys and exclusion
  constraints.
- **What it provides**: the real behavior of PostgreSQL constraints, notably
  the impossibility for a `CHECK` to read another table and the use of exclusion
  constraints to prevent overlapping periods.

### OWASP Cheat Sheet Series — index

- **Title**: *OWASP Cheat Sheet Series*.
- **Publisher**: OWASP Foundation.
- **Link**: <https://cheatsheetseries.owasp.org/>
- **Status**: verified (official OWASP site, consulted on 4 December 2026).
- **Used for**: C-10, password, session and secret policies.
- **What it provides**: the index of the practical sheets, including *Password Storage*,
  *Session Management* and *Secrets Management*, already cited in section 3 bis.

### Google SRE Book — Site Reliability Engineering

- **Title**: *Site Reliability Engineering: How Google Runs Production Systems*.
- **Authors**: Betsy Beyer, Chris Jones, Jennifer Petoff, Niall Richard Murphy.
- **Edition**: O'Reilly Media / Google, 2016. ISBN 978-1-4919-2912-4.
- **Link**: <https://sre.google/sre-book/table-of-contents/> (free).
- **Status**: verified (official Google page, consulted on 4 December 2026).
- **Used for**: C-10, SLI/SLO, alerting and incident management.
- **What it provides**: the vocabulary of reliability and the practices of
  monitoring, on-call and error budget.

### Grafana k6 — Documentation

- **Title**: *Grafana k6 Documentation*.
- **Publisher**: Grafana Labs.
- **Link**: <https://grafana.com/docs/k6/latest/>.
- **Status**: verified (official documentation, consulted on 4 December 2026).
- **Used for**: C-10, load tests and measurement before optimization.
- **What it provides**: writing scenarios, thresholds and interpretation
  of load results.

### OpenTelemetry — Documentation

- **Title**: *OpenTelemetry Documentation*.
- **Publisher**: OpenTelemetry Authors / CNCF.
- **Link**: <https://opentelemetry.io/docs/>.
- **Status**: verified (official documentation, consulted on 4 December 2026).
- **Used for**: C-10, traces, metrics and logs.
- **What it provides**: the concepts of API, SDK, collector and context
  propagation.

### Introducing EventStorming — book page

- **Title**: *Introducing EventStorming: An act of Deliberate Collective Learning*.
- **Author**: Alberto Brandolini.
- **Link**: <https://www.eventstorming.com/book/>.
- **Status**: verified (official page of the EventStorming site, consulted on
  4 December 2026).
- **Used for**: C-10, reference of the book in addition to the Leanpub page.
- **What it provides**: the presentation of the book and of the workshop method.

### Module → main sources mapping

| Module | Main sources |
|---|---|
| C-1 | ISO/IEC/IEEE 29148; ISO 31000; IIBA BABOK; Wiegers and Beatty |
| C-2 | ISO/IEC/IEEE 29148; ISO/IEC 25010; OWASP ASVS; RFC 9457; OpenAPI 3.1; Cohn |
| C-3 | Codd; Tardieu, Rochfeld and Colletti; Nanci and Espinasse; PostgreSQL |
| C-4 | OMG UML 2.5.1; Fowler, *UML Distilled*; C4 model; Mermaid; PlantUML |
| C-5 | Evans; Vernon; Khononov; Brandolini; Fowler (bounded context, ubiquitous language); Microsoft Learn |
| C-6 | DDIA; *Database Internals*; *NoSQL Distilled*; PostgreSQL, MongoDB, Cassandra, Neo4j, TimescaleDB, pgvector, Milvus documentation |
| C-7 | OWASP ASVS; OWASP Top 10:2025; OWASP API Security Top 10:2023; OWASP Cheat Sheets; NIST SP 800-63B-4; NIST SP 800-218; GDPR; CNIL; Shostack; Anderson |
| C-8 | Fowler (*Monolith First*, *Microservice Premium*); Microsoft Learn; *Software Architecture: The Hard Parts*; Newman; AWS; OVHcloud; Hetzner; Twelve-Factor |
| C-9 | Agile Alliance; Scrum Guide 2020; Cohn; Wake; Jeffries; Cucumber; Fowler (*Test Pyramid*); ISO/IEC/IEEE 29119; NIST SSDF |
| C-10 | All the previous ones, plus RFC 3339; RFC 9110; ISO 8601-1; PostgreSQL Constraints; SRE Book; OpenTelemetry; k6 |

---

## 4. Sources not retained or not verified

| Source | Observed problem | Decision |
|---|---|---|
| Open Library — record for *User Stories Applied* | page blocked by a human verification during consultation | replaced by the Pearson publisher page |
| Commercial pages of some books | changing content and prices | not used as a reference |
| Undated blog articles | impossible to verify freshness | not retained |
| Excerpts from paid courses | forbidden by the project rule | not used |

---

## 5. How to re-verify a source

1. **Standard**: open the official page of the organization (ISO, IEEE, RFC Editor) and check
   the number, the title, the edition and the date.
2. **Book**: check the record of a university library (Sudoc, Open Library)
   or the publisher's page, then cross-check the ISBN.
3. **Article**: open the page, read the title, the author and the date. If the page blocks,
   look for an official version or a DOI.
4. **Documentation**: open the page of the version used, not only the
   "latest" page.
5. **Figure**: never copy a figure without its source, its date and its context.

---

## 6. Freshness rules

- A standard remains valid until its revision: check its status on the official site.
- A book more than five years old remains useful for concepts, not for the syntax of a
  tool.
- Living documentation must be consulted in the version of the project.
- A blog article must be dated and linked to a real problem.
- An unverified source must not become the main reference of a module.

---

## 7. A closing word

Sources provide the vocabulary and the rules. The project provides the context. The value
comes from the meeting of the two: a real need, written rules, modeled data, then tests
that prove everything holds.

Choose a source, read it, apply it to your project, then verify what you wrote.
