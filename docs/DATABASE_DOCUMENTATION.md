# Database documentation

## Engine and location

`database/db.ts` opens `database/placements.db` relative to the module directory using `better-sqlite3`, enables SQLite WAL mode, and wraps the connection with Drizzle. The schema is declared in `database/schema.ts`. No migration or schema-creation command/file was found in the repository; successful first-run table initialization is not established by the inspected source.

## Table: `emails`

| Column | SQLite type | Constraints/default |
|---|---|---|
| `id` | integer | auto-increment primary key |
| `gmail_message_id` | text | unique, nullable |
| `subject` | text | not null, default empty string |
| `sender` | text | not null, default empty string |
| `received_at` | text | nullable |
| `email_type` | text | not null, default `OTHER` |
| `company`, `role`, `package`, `eligibility`, `deadline`, `location`, `application_url` | text | nullable |
| `application_status` | text | not null, default `NOT_APPLIED` |
| `raw_body` | text | nullable |
| `created_at` | text | not null, default `CURRENT_TIMESTAMP` |

There are no declared foreign keys or related tables. The unique Gmail ID is the only declared business uniqueness constraint; SQLite permits multiple null values under this unique constraint.

## Data operations

`createEmail` maps API snake_case fields to schema camelCase columns and ignores conflicts. `findAllEmails` returns every row newest-created first. `updateEmailStatus` updates by integer primary key after allowlist validation. Raw email body is persisted in `raw_body`.

