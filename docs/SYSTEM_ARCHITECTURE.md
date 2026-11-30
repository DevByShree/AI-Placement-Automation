# System architecture

## Components

- **React/Vite frontend** (`frontend/src`) renders routes and calls `/api/emails` and `/api/emails/:id/status`.
- **Express API** (`backend/server.ts`, `backend/routes/route.ts`) exposes health, list, analyze, and status-update routes.
- **Email service** (`backend/services/emailService.ts`) validates that some subject/body exists, calls classifier and extractor, then persists eligible records.
- **AI engine** (`ai-engine/`) sends prompts to Gemini through `@google/genai`; parses JSON and validates extraction evidence.
- **SQLite/Drizzle** (`database/`) stores one `emails` table in `database/placements.db`.
- **External/manual input**: the analyze route accepts JSON. No Gmail client or n8n runtime definition is present.

## Architecture diagram

```mermaid
flowchart LR
  User[User or external caller] -->|POST email JSON| API[Express API]
  UI[React dashboard] -->|GET/PATCH| API
  API --> Service[Email service]
  Service --> Classifier[Gemini classifier]
  Service --> Extractor[Gemini extractor]
  Classifier --> Gemini[Google Gemini API]
  Extractor --> Gemini
  Extractor --> Validator[Evidence and field validator]
  Service --> Repo[Email repository / Drizzle]
  Repo --> SQLite[(SQLite database)]
  API -->|GET records| UI
  API -->|PATCH status| Repo
```

The diagram deliberately does not include Gmail, n8n, or Excel: no executable integration for those components is present.

## Request lifecycle

`POST /api/analyze` calls `processEmail`. Empty subject and body produce a 400-class error. Otherwise it classifies the message. `OTHER` is returned without extraction or insertion. Every other classification is extracted and stored. The stored email type is taken from the classifier, while the extraction response's email type is independently validated. SQLite conflicts on the unique Gmail message ID are ignored.

