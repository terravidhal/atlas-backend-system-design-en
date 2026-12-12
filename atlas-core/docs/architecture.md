# Architecture — weeks 1 to 5

## 1. Context

```mermaid
flowchart LR
    Client["HTTP client<br/>(curl, test, future frontend)"] --> API["atlas-core<br/>NestJS"]
    API --> PG[("PostgreSQL")]
    API --> Logs["JSON logs<br/>stdout"]
```

The system is deliberately small: one NestJS process, one PostgreSQL database,
logs. No cache, no queue, no broker.

## 2. Containers

```mermaid
flowchart LR
    subgraph Host["Machine (shared lab machine)"]
        subgraph API["API container (NestJS)"]
            HTTP["HTTP controllers"]
            GUARDS["JwtAuthGuard<br/>WorkspaceAccessGuard"]
            SVC["Application services"]
            DOM["Domain"]
            REPO["TypeORM adapters"]
        end
        subgraph DB["PostgreSQL container"]
            TABLES[("users, refresh_tokens,<br/>workspaces, members, tasks")]
        end
        LOGS["JSON stdout"]
    end
    HTTP --> GUARDS --> SVC --> DOM
    SVC --> REPO --> TABLES
    HTTP --> LOGS
```

## 3. Components

```mermaid
flowchart TB
    subgraph App["AppModule"]
        Config["ConfigModule<br/>validated env"]
        Users["UsersModule"]
        Auth["AuthModule<br/>Argon2id, JWT, refresh"]
        Workspaces["WorkspacesModule<br/>members, roles"]
        Tasks["TasksModule<br/>nested tasks"]
        Health["HealthModule"]
        Database["DatabaseModule<br/>TypeORM"]
    end
    Auth --> Users
    Workspaces --> Auth
    Workspaces --> Users
    Tasks --> Auth
    Tasks --> Workspaces
    Auth --> Database
    Workspaces --> Database
    Tasks --> Database
    Health --> Database
    Config -.-> App
```

## 4. Sequence — logging in

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Auth as AuthController
    participant Svc as AuthService
    participant Hash as Argon2id
    participant Users as UsersService
    participant Tokens as RefreshTokenRepository
    Client->>Auth: POST /auth/login {email, password}
    Auth->>Svc: login(email, password)
    Svc->>Users: findByEmail
    Users-->>Svc: user + password_hash
    Svc->>Hash: verify(password, hash)
    Hash-->>Svc: true/false
    Svc->>Tokens: create(refresh hash, family)
    Svc-->>Auth: access JWT + opaque refresh
    Auth-->>Client: 200 {accessToken, refreshToken}
```

## 5. Sequence — reading a protected task

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Jwt as JwtAuthGuard
    participant Ws as WorkspaceAccessGuard
    participant Ctl as TasksController
    participant Svc as TasksService
    participant Repo as TypeOrmTaskRepository
    Client->>Jwt: GET /workspaces/:wid/tasks/:id + Bearer
    Jwt->>Jwt: verify signature, type, expiration
    Jwt->>Ws: authenticated user
    Ws->>Ws: membership in :wid? otherwise 404
    Ws->>Ctl: OK (member)
    Ctl->>Svc: findOne(wid, id)
    Svc->>Repo: findById(id, wid)
    Repo-->>Svc: task or null
    Svc-->>Client: 200 or 404
```

## 6. Sequence — isolation error

```mermaid
sequenceDiagram
    autonumber
    actor Alice
    participant Ws as WorkspaceAccessGuard
    participant Filter as HttpExceptionFilter
    Alice->>Ws: GET /workspaces/<bob-workspace>
    Ws->>Ws: no membership
    Ws-->>Filter: NotFoundException
    Filter-->>Alice: 404 application/problem+json
```

## 7. Dependency rules

- A controller contains no business rule.
- An application service orchestrates the use case; it knows nothing about HTTP.
- The domain depends neither on Nest nor on TypeORM.
- `users` owns the `users` table, `auth` owns the refresh tokens, `workspaces`
  owns the workspaces and the memberships, `tasks` owns the tasks.
- A module does not read another module's tables: it goes through its service or
  an exported guard.
- Every workspace or task route goes through `JwtAuthGuard` **and**
  `WorkspaceAccessGuard`.
- The task repository **always** filters by `workspace_id`, even if the guard has
  already said yes.
