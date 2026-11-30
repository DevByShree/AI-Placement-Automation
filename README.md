# Placement Automation (JavaScript)

Starter scaffold for a local placement-email intelligence project.

## Requirements
- Node.js 20 or newer (Node 22 recommended)
- npm
- Ollama running locally with `qwen2.5:1.5b` installed

## Setup
```bash
npm install
```

## Configure the local AI model

Copy `.env.example` to `.env` and adjust the Ollama endpoint if needed. The default is
`http://localhost:11434`, using the `qwen2.5:1.5b` model.

Pull the model once with `ollama pull qwen2.5:1.5b` if it is not installed.

## Test email analysis through the local AI model
```bash
npx tsx ai-engine/tests/test.ts
```

AI requests are sent only to the configured local Ollama instance; there is no cloud fallback.

## Start the API
```bash
npm run dev
```

Open `http://localhost:3000/api/health`.

## Test email analysis
Send a POST request to `http://localhost:3000/api/analyze` with JSON:
```json
{
  "gmail_message_id": "demo-001",
  "sender": "placements@example.com",
  "subject": "Accenture hiring Associate Software Engineer",
  "body": "Accenture is hiring. Package: 4.5 LPA. Eligibility: B.Tech CSE."
}
```

## Important
- Gmail OAuth integration and n8n workflow are not connected yet; see `workflows/README.md`.
- Never commit `.env`, OAuth credentials, tokens or real personal emails.
- AI output can be wrong. Verify extracted values against the original email before acting.
- The current database uses Gmail message ID for deduplication. For test requests without an ID,
  provide a unique `gmail_message_id`.
