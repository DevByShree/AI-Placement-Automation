# Project structure

The listing below excludes dependency trees and generated/build output. `workflows/Automation.png` is an image artifact, not an executable n8n workflow.

```text
.
├── ai-engine/
│   ├── config/model.ts
│   ├── prompts/{classifier.ts,extractor.ts}
│   ├── services/{classifier-service.ts,extractor-service.ts}
│   ├── tests/{test.ts,test-gemini.ts,test-email.ts}
│   ├── utils/{json-utils.ts,placement-extraction.validator.ts}
│   └── type.ts
├── backend/
│   ├── controllers/{health.ts,gmails.ts}
│   ├── repositories/emailRepository.ts
│   ├── routes/route.ts
│   ├── services/emailService.ts
│   ├── server.ts
│   └── type.ts
├── database/{db.ts,schema.ts}
├── frontend/
│   ├── index.html
│   ├── package.json, package-lock.json, tsconfig.json, vite.config.ts
│   └── src/{App.tsx,api.ts,index.css,main.tsx,type.ts,
│       components/Sidebar.tsx,
│       pages/{Dashboard.tsx,Opportunities.tsx,Applications.tsx,Settings.tsx}}
├── workflows/Automation.png
├── package.json, package-lock.json, tsconfig.json, vite.config.ts
└── README.md
```

## Important files

- `backend/server.ts`: Express setup, JSON body limit, CORS, port, and API mounting.
- `backend/routes/route.ts`: route declarations.
- `backend/services/emailService.ts`: classification/extraction orchestration and status service.
- `backend/repositories/emailRepository.ts`: Drizzle persistence and status validation.
- `database/schema.ts`, `database/db.ts`: table definition and SQLite connection/path.
- `ai-engine/config/model.ts`: Gemini client, model selection, serialized generation queue.
- `ai-engine/prompts/`: classifier and extraction instructions.
- `ai-engine/utils/`: model JSON parsing and extraction validation.
- `frontend/src/api.ts`: frontend HTTP calls and database-key casing normalization.
- `frontend/src/App.tsx`: client-side route table.

The project root README describes Ollama, while the active `model.ts` uses Gemini. `workflows/README.md` mentioned by the root README is not present.

