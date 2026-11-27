# Placement Automation (JavaScript)

Starter scaffold for a local placement-email intelligence project.

## Requirements
- Node.js 20 or newer (Node 22 recommended)
- npm
- Internet for the first model download
- Enough free disk/RAM for the selected ONNX model

## Setup
```bash
npm install
```

## Test the local AI model
```bash
npm run test:ai
```

The first run downloads the model and can take time. The model must be compatible with
Transformers.js/ONNX Runtime. If loading fails, check the model card and Transformers.js
version before changing the model ID.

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
