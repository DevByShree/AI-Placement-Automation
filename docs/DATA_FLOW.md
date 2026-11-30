# Data flow

## Implemented lifecycle

1. A caller submits `subject`, `body`, and optional sender/ID/date to `POST /api/analyze`.
2. `processEmail` converts optional fields to strings and requires at least a subject or body.
3. `classifyEmail` sends a classification prompt and email text to Gemini; its JSON response is parsed and label-normalized.
4. If the result is `OTHER`, processing ends without extraction or database insertion.
5. Otherwise `extractPlacementDetails` sends a second prompt to Gemini. JSON is parsed, evidence checked, and unsupported fields nulled.
6. The backend constructs a record, using classifier email type and validated extracted fields, then Drizzle inserts into SQLite. Duplicate non-null Gmail IDs are ignored.
7. The React pages call `GET /api/emails` and render dashboard/opportunity/application views. Status changes call `PATCH /api/emails/:id/status` and update SQLite.

Gmail acquisition, n8n, and Excel export are not steps in the implemented lifecycle.

## Sequence diagram

```mermaid
sequenceDiagram
  participant Caller
  participant API as Express API
  participant Service as Email service
  participant Gemini
  participant Validator
  participant Repo as Repository
  participant DB as SQLite
  participant UI as React dashboard
  Caller->>API: POST /api/analyze (email JSON)
  API->>Service: processEmail(input)
  Service->>Gemini: classify prompt + subject/body
  Gemini-->>Service: classification JSON
  alt type is OTHER
    Service-->>API: classification, null details/saved
  else recruitment-related type
    Service->>Gemini: extraction prompt + subject/body
    Gemini-->>Service: fields with evidence
    Service->>Validator: validate evidence and fields
    Validator-->>Service: normalized extracted details
    Service->>Repo: createEmail(record)
    Repo->>DB: insert (ignore unique-ID conflict)
    DB-->>Repo: inserted flag and row ID
    Repo-->>Service: saved result
  end
  Service-->>API: result
  API-->>Caller: JSON response
  UI->>API: GET /api/emails
  API->>Repo: findAllEmails()
  Repo->>DB: select rows
  DB-->>UI: rows through API response
  UI->>API: PATCH /api/emails/:id/status
  API->>Repo: update status
  Repo->>DB: update row
```

