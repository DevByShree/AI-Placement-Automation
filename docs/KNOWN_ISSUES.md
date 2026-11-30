# Known issues and gaps

Findings below are based on source inspection; runtime behavior has not been executed or tested.

## Implemented-flow gaps

- **No Gmail ingestion:** no OAuth flow, Gmail API client use, or fetch/sync code was found. `googleapis` is declared but unused in inspected source.
- **No executable n8n workflow:** `workflows/` contains only `Automation.png`; the referenced `workflows/README.md` is absent.
- **No Excel export:** no export route, library integration, or frontend export action was found.
- **README/UI drift:** root README describes Ollama and local-only processing, while active AI code calls Google Gemini. Settings and sidebar describe Transformers.js/local AI and Gmail+n8n, which do not match implementation.
- **Frontend entry mismatch:** `frontend/index.html` points at `/src/main.jsx`; the source entry file is `frontend/src/main.tsx`.
- **Fresh database setup is unclear:** `database/schema.ts` declares a Drizzle schema, but no migration or table initialization script is present in the file inventory. `db.ts` opens the SQLite file but does not create the `emails` table itself.

## Runtime/API risks

- **Model key required at module load:** `ai-engine/config/model.ts` throws immediately if `GEMINI_API_KEY` is absent. Since email service imports AI services, backend startup may fail without it, even for health/list requests.
- **No structured error middleware:** errors use Express default handling; invalid status, provider errors, and parsing failures lack a consistent JSON contract. Empty input sets `statusCode` on a custom error, which should be verified against deployed Express behavior.
- **Permissive CORS and no authentication:** all origins are accepted, and no API authentication/authorization is configured. Risk depends on network exposure.
- **Sensitive content in logs/storage:** Gemini input and output are logged; extracted email body is stored as `raw_body`. Avoid using sensitive real email content without an appropriate retention/access policy.
- **No request schema validation:** arbitrary request shapes are accepted and coerced. TypeScript interfaces do not validate runtime input.
- **Evidence validation is limited:** checks are textual; eligibility bypasses value-in-evidence containment. A textually supported result can still be semantically wrong.
- **Duplicate handling returns existing ID only when a nonempty Gmail ID is provided.** Requests without that ID can create duplicates.
- **Classification/extraction can disagree:** database type uses classifier output, while returned `details.email_type` comes from extractor output.

## Packaging/configuration concerns

- Root `start` points to `dist/backend/server.js`; actual build output depends on root TypeScript `rootDir`/`outDir`, and no build was run to verify the path.
- Root `vite.config.ts` uses Vite and React plugin, but Vite/plugin dependencies are declared in the nested frontend manifest rather than root `package.json`. Normal usage likely requires installing/running the frontend package separately.
- `frontend/src/api.ts` normalizes database key casing, but response typing and `rawBody`/`raw_body` use mixed naming. Consumers should account for both representations.
- Duplicate `ClassificationResponse` declaration exists in `ai-engine/type.ts`.

## Unverified

No build, typecheck, server launch, Gemini call, browser interaction, database bootstrap, or workflow execution was run during this read-only analysis. The presence of test scripts does not establish that they pass.

