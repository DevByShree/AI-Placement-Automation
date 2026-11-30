# Setup and installation

This guide reflects checked-in scripts/configuration. It does not install dependencies or alter project files.

## Prerequisites

- Node.js compatible with the project (root README states Node 20+, recommends 22)
- npm
- A Gemini API key for live AI calls

## Dependencies and environment

The repository has separate root and frontend package manifests. The root scripts include `npm run dev` (backend via nodemon/tsx), `npm run start` (compiled output), `npm run typecheck`, and `npm run build`. The frontend manifest provides Vite `dev`, `build`, `preview`, and `typecheck` scripts. Root README's Ollama instructions are stale relative to `ai-engine/config/model.ts`.

Configure environment variables outside source control as appropriate:

```dotenv
PORT=3000
GEMINI_API_KEY=<your-Gemini-key>
GEMINI_MODEL=gemini-2.5-flash-lite
```

`GEMINI_MODEL` is optional in code; the default shown is the code default. The checked-in repository does not include a documented `.env.example` in its file listing. Do not copy secrets into documentation or commit them.

## Database

Database connection opens `database/placements.db` at runtime. The code declares the table using Drizzle but no migration/bootstrap script is present in the inspected files. Confirm database schema initialization for a fresh checkout before relying on first startup; do not assume a migration runs automatically.

## Starting services

From the project root, `npm run dev` starts the backend on `PORT` (default 3000). From `frontend/`, the frontend manifest defines `npm run dev` and Vite config uses port 5173 with `/api` proxied to port 3000. The frontend `index.html` currently points at `/src/main.jsx`, while source is `src/main.tsx`; see [known issues](KNOWN_ISSUES.md).

The AI test examples are `ai-engine/tests/test.ts`, `test-email.ts`, and `test-gemini.ts`; they invoke Gemini when run and may send sample text to the configured provider. No n8n/Gmail setup is actionable from checked-in workflow files. There is no Excel export setup.

