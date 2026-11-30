# Frontend documentation

## React structure and routes

`frontend/src/main.tsx` mounts `App` and imports global CSS. `App.tsx` uses `BrowserRouter`; `/` redirects to `/dashboard`, and routes render `Dashboard`, `Opportunities`, `Applications`, or `Settings`. Unknown paths redirect to the dashboard. `Sidebar.tsx` provides navigation and checks backend reachability by calling `getEmails` on load and every minute.

## API integration

`api.ts` uses optional `VITE_API_URL`, defaulting to same-origin (supported in development by Vite's `/api` proxy to port 3000). `getEmails` calls `GET /api/emails` and maps Drizzle camelCase names to frontend snake_case. `updateEmailStatus` sends JSON to `PATCH /api/emails/:id/status`. No frontend function submits new emails to `/api/analyze`.

## Pages

- **Dashboard**: fetches all records, derives summary statistics and charts (Recharts), and offers refresh/error/loading UI.
- **Opportunities**: lists records not in tracked application statuses, supports search/filter/sort, detail modal, deadline display, and status changes.
- **Applications**: shows records in tracked statuses, stage counts/timeline, search/filter, and status changes.
- **Settings**: displays backend reachability, record count/latest date, and static integration/status descriptions.
- **Sidebar**: collapsible navigation, localStorage preference, responsive collapse, and periodic API reachability check.

## Limits and mismatches

There is no Excel/CSV export in the page/API source, nor an email ingestion UI. Settings labels describe a local Transformers.js AI and Gmail→n8n pipeline, but the server source uses Gemini and repository files contain no Gmail/n8n executable integration. `frontend/index.html` refers to `/src/main.jsx`, while the entry source is `main.tsx`; verify the frontend entry behavior in the installed Vite setup before relying on it. See [known issues](KNOWN_ISSUES.md).

