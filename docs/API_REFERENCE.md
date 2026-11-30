# API reference

Base path is `/api`; default backend port is 3000. JSON request parsing is limited to 1 MB. The development Vite proxy forwards `/api` to `http://localhost:3000`.

## `GET /api/health`

Returns `200` with:

```json
{"ok":true,"service":"placement-automation-api","message":"API is running successfully"}
```

## `GET /api/emails`

Returns all stored rows, newest `created_at` first:

```json
{"success":true,"count":1,"emails":[{"id":1,"gmailMessageId":"demo-001","subject":"Hiring","sender":"placements@example.test","receivedAt":null,"emailType":"JOB_OPPORTUNITY","company":"Example Co","role":"Engineer","package":null,"eligibility":null,"deadline":null,"location":null,"applicationUrl":null,"applicationStatus":"NOT_APPLIED","rawBody":"Example email","createdAt":"2026-11-30 10:00:00"}]}
```

Field casing reflects Drizzle's selected row keys. Frontend `api.ts` normalizes several of these to snake_case.

## `POST /api/analyze`

Request fields are optional: `subject`, `body`, `sender`, `gmail_message_id`, `received_at`.

```json
{"gmail_message_id":"demo-001","subject":"Hiring: Engineer","body":"Example recruitment email text","sender":"placements@example.test"}
```

Successful response shape:

```json
{"success":true,"message":"Email analyzed successfully","classification":{"email_type":"JOB_OPPORTUNITY","reason":"Example reason","raw":"<model JSON>"},"details":{"company":"Example Co","role":"Engineer","package":null,"eligibility":null,"deadline":null,"location":null,"application_url":null,"email_type":"JOB_OPPORTUNITY","raw":"<model JSON>"},"saved":{"inserted":true,"id":1}}
```

For classification `OTHER`, `details` and `saved` are null. A request with both subject and body empty is rejected with status code 400 via the default Express error handler. Provider/parse/database errors are forwarded to that default handler; no stable JSON error envelope is implemented.

## `PATCH /api/emails/:id/status`

Body: `{"status":"APPLIED"}`. Allowed values: `NOT_APPLIED`, `APPLIED`, `ASSESSMENT`, `INTERVIEW`, `SELECTED`, `REJECTED`.

Success: `{"success":true,"updated":true,"message":"Application status updated successfully."}`. Invalid/nonpositive/noninteger IDs and missing status return 400 JSON. Unknown IDs return 404 JSON. A present but invalid status throws in the repository and reaches default Express error handling.

No authentication, pagination, query parameters, Excel export, email-fetch endpoint, or delete endpoint is implemented.

