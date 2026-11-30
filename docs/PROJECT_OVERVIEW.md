# Project overview

## Introduction

Placement Automation is a local web application for analyzing placement-related email text and tracking resulting opportunities. The checked-in implementation consists of an Express API, a Gemini-backed classifier/extractor, SQLite persistence, and a React dashboard.

## Problem and objectives

The intended problem is the manual sorting of recruitment emails and tracking of application progress. The current code supports direct submission of email subject/body to an API, classifies the text, extracts evidence-backed placement details, persists non-`OTHER` records, and lets a user update application status.

## Implemented features

- Classify among `JOB_OPPORTUNITY`, `ASSESSMENT`, `INTERVIEW`, `SELECTION`, `REJECTION`, and `OTHER`.
- Extract company, role, package, eligibility, deadline, location, and application URL, with evidence checks.
- Persist records in SQLite; a unique Gmail message ID supports idempotent insertion when supplied.
- List records and update application status through the API.
- Dashboard, opportunity list/detail modal, application tracking, and settings views.

## Not established by source

Gmail OAuth/fetching, a runnable n8n workflow, scheduled/automatic ingestion, and Excel export are not implemented in the checked-in source. The `workflows/` directory contains only `Automation.png`. See [known issues](KNOWN_ISSUES.md).

## Technologies

Node.js/TypeScript, Express 4, `@google/genai`, Google Gemini, `better-sqlite3`, Drizzle ORM, React 19, React Router, Vite, Tailwind CSS, and Recharts. Backend, frontend, and repository setup instructions are in [setup](SETUP_AND_INSTALLATION.md).

