# Data model — tasks, accounts and workspaces

## 1. Entities

| Entity | Role | Invariants |
|---|---|---|
| `users` | an account | normalized and unique email, non-empty Argon2id hash |
| `refresh_tokens` | a rotating session | unique SHA-256 hash, family, expiration, revocation |
| `workspaces` | the tenant | non-empty name (1–200), existing owner |
| `workspace_members` | a membership | role `owner` or `member`, unique (workspace, user) pair |
| `tasks` | a golden-thread task | title 1–200, description ≤ 5000 or `null`, status among `todo`, `in_progress`, `done`, `workspace_id` for tasks created since week 5 |

## 2. ER diagram

```mermaid
erDiagram
    USERS ||--o{ REFRESH_TOKENS : "owns"
    USERS ||--o{ WORKSPACES : "owns"
    USERS ||--o{ WORKSPACE_MEMBERS : "belongs to"
    WORKSPACES ||--o{ WORKSPACE_MEMBERS : "contains"
    WORKSPACES ||--o{ TASKS : "contains"

    USERS {
        uuid id PK
        varchar email UK
        varchar password_hash
        timestamptz created_at
        timestamptz updated_at
    }

    REFRESH_TOKENS {
        uuid id PK
        uuid user_id FK
        uuid family_id
        char token_hash UK
        timestamptz expires_at
        timestamptz revoked_at
        uuid replaced_by_id
        timestamptz created_at
    }

    WORKSPACES {
        uuid id PK
        varchar name
        uuid owner_id FK
        timestamptz created_at
        timestamptz updated_at
    }

    WORKSPACE_MEMBERS {
        uuid workspace_id PK, FK
        uuid user_id PK, FK
        varchar role
        timestamptz created_at
    }

    TASKS {
        uuid id PK
        uuid workspace_id FK
        varchar title
        text description
        varchar status
        timestamptz created_at
        timestamptz updated_at
    }
```

## 3. Constraints

| Table | Constraint | Reason |
|---|---|---|
| `users` | `pk_users` (id) | stable identifier provided by the domain |
| `users` | `uq_users_email` | two accounts cannot share an address |
| `refresh_tokens` | `uq_refresh_tokens_token_hash` | a hash can belong to only one token |
| `refresh_tokens` | `fk_refresh_tokens_user` | cascade delete with the account |
| `workspaces` | `fk_workspaces_owner` | the owner must exist |
| `workspace_members` | `pk_workspace_members` | only one membership per pair |
| `workspace_members` | `chk_workspace_members_role` | only `owner` and `member` are accepted |
| `tasks` | `chk_tasks_status` | forbids an unknown status, even in direct SQL |
| `tasks` | `fk_tasks_workspace` | a task points to a real workspace |

## 4. Indexes

| Table | Columns | Type | Target query |
|---|---|---|---|
| `tasks` | `created_at DESC, id DESC` | B-tree | historical list (week 1) |
| `tasks` | `workspace_id, created_at DESC, id DESC` | B-tree | paginated list **within a workspace** |
| `refresh_tokens` | `token_hash` | unique B-tree | find a presented refresh token |
| `refresh_tokens` | `family_id` | B-tree | revoke a whole family |
| `refresh_tokens` | `user_id` | B-tree | a user's sessions |
| `workspaces` | `owner_id` | B-tree | owned workspaces |
| `workspace_members` | `user_id` | B-tree | a user's workspaces |

## 5. Migrations

| Number | Description | Reversible |
|---|---|---|
| `1765000000000` | creation of `tasks`, status constraint, index | yes (`drop`) |
| `1765000000001` | `users`, `refresh_tokens`, `workspaces`, `workspace_members`, `tasks.workspace_id` | yes (`drop`) |

## 6. Deletion and history

- **Hard** deletion for now (`DELETE`).
- Deleting a workspace deletes its memberships and its tasks (`ON DELETE CASCADE`).
- Deleting a user deletes its refresh tokens, its workspaces and its memberships.
- Expired refresh tokens are not yet cleaned up automatically.
- Dates are stored as `timestamptz` (UTC on the server side).
