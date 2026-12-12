# Architecture — URL shortener

## 1. Context

The system is alone: it calls no external service in v1. Visitors and API clients go through HTTP. The operator reads logs and metrics, not a business route.

```mermaid
C4Context
    title Context — URL shortener
    Person(client, "API client", "Creates, reads, lists and disables links")
    Person(visiteur, "Visitor", "Opens a short link in a browser")
    Person(exploitant, "Operator", "Monitors errors and latency")
    System(raccourcisseur, "URL shortener", "Creates a link, redirects and counts clicks")
    Rel(client, raccourcisseur, "Calls", "HTTPS/JSON")
    Rel(visiteur, raccourcisseur, "Opens", "HTTPS")
    Rel(exploitant, raccourcisseur, "Observes", "logs and metrics")
```

## 2. Containers

Two deployable containers: the NestJS API and PostgreSQL. No cache, no queue, no broker.

```mermaid
C4Container
    title Containers — URL shortener
    Person(client, "API client", "Creates and manages links")
    Person(visiteur, "Visitor", "Opens a short code")
    Container(api, "API", "NestJS / TypeScript / Node.js", "Exposes /liens and /{code}, validates and enforces the rules")
    ContainerDb(db, "Database", "PostgreSQL", "Stores links and clicks")
    Rel(client, api, "Calls", "HTTPS/JSON")
    Rel(visiteur, api, "Opens", "HTTPS")
    Rel(api, db, "Reads and writes", "SQL")
```

## 3. Components

The API is a modular monolith with a single business context: `liens`. Clicks are part of the same context, not a separate service.

```mermaid
C4Component
    title Components — NestJS API
    Container_Boundary(api, "NestJS API") {
        Component(ctrlLiens, "Links controller", "NestJS", "Routes /liens: HTTP validation, status, Location")
        Component(ctrlRedirect, "Redirect controller", "NestJS", "Route /{code}: resolves and redirects")
        Component(service, "Links service", "TypeScript", "Orchestrates creation, reading, listing, deactivation and counting")
        Component(domain, "Link domain", "TypeScript", "Short code, URL, expiration, status, invariants")
        Component(repoLien, "Link repository", "Interface + SQL adapter", "Link persistence")
        Component(repoClic, "Click repository", "Interface + SQL adapter", "Click insertion and aggregates")
    }
    ContainerDb(db, "PostgreSQL", "PostgreSQL", "liens and clics tables")
    Rel(ctrlLiens, service, "Calls")
    Rel(ctrlRedirect, service, "Calls")
    Rel(service, domain, "Uses")
    Rel(service, repoLien, "Uses")
    Rel(service, repoClic, "Uses")
    Rel(repoLien, db, "Reads and writes", "SQL")
    Rel(repoClic, db, "Writes and reads", "SQL")
```

Step 7 chose a raw SQL driver: `pg` in production and `PGlite` in the tests, both behind the `SqlClient` interface. No ORM: the SQL queries stay visible and the same migration serves everywhere. The domain knows neither NestJS nor PostgreSQL, and the repositories are behind interfaces.

## 4. Sequence — creating a link

```mermaid
sequenceDiagram
    autonumber
    actor Client as API client
    participant API as NestJS API
    participant Dom as Link domain
    participant DB as PostgreSQL

    Client->>API: POST /liens {url_originale, code?, expire_le?}
    API->>API: Validate the DTO and the body size

    alt Invalid data
        API-->>Client: 400 application/problem+json
    else Valid data
        API->>Dom: créer(url_originale, code?, expire_le?)
        Dom->>Dom: Validate the scheme, the format and the expiration

        alt Custom alias provided
            API->>DB: SELECT 1 FROM liens WHERE code = $1
            DB-->>API: free or already taken
        end

        alt Code already taken
            API-->>Client: 409 application/problem+json
        else Code free
            API->>DB: INSERT INTO liens (...) RETURNING id, cree_le
            DB-->>API: id, cree_le
            API-->>Client: 201 Created + Location + Lien
        end
    end
```

## 5. Sequence — redirect and counting

```mermaid
sequenceDiagram
    autonumber
    actor Visiteur as Visitor
    participant API as NestJS API
    participant DB as PostgreSQL

    Visiteur->>API: GET /{code}
    API->>DB: SELECT url_originale, expire_le, supprime_le FROM liens WHERE code = $1
    DB-->>API: link or no row

    alt Unknown code
        API-->>Visiteur: 404 application/problem+json
    else Deleted or expired link
        API-->>Visiteur: 410 application/problem+json
    else Active link
        API->>DB: INSERT INTO clics (lien_id) VALUES ($1)
        alt Click insertion fails
            DB-->>API: error
            API->>API: log + metric, then continue
        else Insertion succeeds
            DB-->>API: OK
        end
        API-->>Visiteur: 302 Found + Location + Cache-Control: no-store
    end
```

Counting is **best-effort**: a click write failure must not prevent a visitor from reaching their destination. The failure is visible in the logs and the metrics.

## 6. Sequence — reading the statistics

```mermaid
sequenceDiagram
    autonumber
    actor Client as API client
    participant API as NestJS API
    participant DB as PostgreSQL

    Client->>API: GET /liens/{id}
    API->>DB: SELECT ... FROM liens WHERE id = $1

    alt Unknown UUID
        DB-->>API: no row
        API-->>Client: 404 application/problem+json
    else Link found
        DB-->>API: link
        API->>DB: SELECT count(*), min(clique_le), max(clique_le) FROM clics WHERE lien_id = $1
        DB-->>API: total, first click, last click
        API-->>Client: 200 Lien + statistics
    end
```

## 7. Notes

### Visible decisions

- A single application container and a single database: see ADR-0001.
- Base36 codes generated server-side, custom alias validated: see ADR-0002.
- `302` redirect with `Cache-Control: no-store`: see ADR-0003.
- OpenAPI 3.1 contract and RFC 9457 errors: see ADR-0004.
- Synchronous best-effort counting, append-only `clics` table: see ADR-0005.
- No authentication or quota in v1: see ADR-0006.

### Points to watch

- The statistics `COUNT(*)` can become slow on a viral link. The index helps, but measurement will be needed.
- A `301` redirect would break the counting. The contract mandates `302`.
- The short code must remain unguessable for generated codes. Custom aliases can be guessable: this is accepted in v1.
- Without authentication, the API must not be exposed publicly. Rate limiting is project 2.
- The public domain and the construction of `url_courte` will come from a configuration variable, not a hard-coded value.
