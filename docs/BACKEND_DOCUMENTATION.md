# Backend documentation

## Architecture

`backend/server.ts` creates Express, enables permissive `cors()`, parses JSON up to 1 MB, mounts `backend/routes/route.ts` under `/api`, and listens on `PORT` or 3000. Routes call controllers; `gmails.ts` delegates processing and persistence to `emailService.ts` and `emailRepository.ts`.

## Routes

| Method | Path | Behavior |
|---|---|---|
| GET | `/api/health` | Static API liveness payload |
| GET | `/api/emails` | Returns all rows ordered by `createdAt` descending |
| POST | `/api/analyze` | Classifies provided subject/body; extracts and persists non-`OTHER` messages |
| PATCH | `/api/emails/:id/status` | Changes an existing row's application status |

See [API reference](API_REFERENCE.md) for payloads and examples.

## Processing and persistence

`processEmail` converts optional input fields to strings/defaults and rejects a request with neither subject nor body. It invokes `classifyEmail`; if classification is not `OTHER`, it invokes `extractPlacementDetails` and passes a record to `createEmail`. The record's `email_type` comes from classification. `createEmail` inserts with `onConflictDoNothing`; on a duplicate nonempty Gmail ID it returns the existing row ID with `inserted: false`.

`changeApplicationStatus` delegates to `updateEmailStatus`, which checks a fixed list of statuses and runs an update by numeric ID. The controller validates positive integer ID and presence of status, and returns 404 when no rows changed.

## Error behavior

Controllers forward caught exceptions to Express with `next(error)`. There is no project-defined error middleware. The empty email input error sets `statusCode = 400`; invalid status throws an ordinary error in the repository. Exact error body/format is therefore Express default behavior, not a stable application response contract. The AI layer can throw for missing Gemini key, provider failure, empty output, invalid JSON, or unsupported evidence.

## Example analyze request

```json
{
  "gmail_message_id": "demo-001",
  "sender": "placements@example.test",
  "subject": "Hiring: Associate Software Engineer",
  "body": "Example recruitment email text"
}
```

No authentication, authorization, pagination, or filtering middleware is configured in the inspected API.

