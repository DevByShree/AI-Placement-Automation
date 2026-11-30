# n8n workflow documentation

## Repository evidence

No n8n workflow JSON or workflow README is present in `workflows/`; the directory contains `Automation.png` only. Consequently, actual node names, credentials, trigger schedule, connections, retries, and execution behavior cannot be verified from this repository.

The root README explicitly says Gmail OAuth integration and the n8n workflow are not connected yet, and refers to `workflows/README.md`, which is absent. Some Settings UI copy describes a Gmail→n8n pipeline; that text is not evidence of an implemented automation.

## Current substitute flow

The implemented entry point is `POST /api/analyze`, which accepts email-like JSON directly. It does not fetch Gmail messages, call n8n, or receive a webhook from a checked-in workflow. See [data flow](DATA_FLOW.md) and [known issues](KNOWN_ISSUES.md).

