
import Database from "better-sqlite3";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const db = new Database(path.join(__dirname, "placements.db"));

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS emails (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    gmail_message_id TEXT UNIQUE,
    subject TEXT NOT NULL DEFAULT '',
    sender TEXT NOT NULL DEFAULT '',
    received_at TEXT,
    email_type TEXT NOT NULL DEFAULT 'OTHER',
    company TEXT,
    role TEXT,
    package TEXT,
    eligibility TEXT,
    deadline TEXT,
    location TEXT,
    application_url TEXT,
    application_status TEXT NOT NULL DEFAULT 'NOT_APPLIED',
    raw_body TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

export function saveEmail(record) {
  const stmt = db.prepare(`
    INSERT INTO emails (
      gmail_message_id, subject, sender, received_at, email_type,
      company, role, package, eligibility, deadline, location,
      application_url, raw_body
    ) VALUES (
      @gmail_message_id, @subject, @sender, @received_at, @email_type,
      @company, @role, @package, @eligibility, @deadline, @location,
      @application_url, @raw_body
    )
    ON CONFLICT(gmail_message_id) DO NOTHING
  `);

  const result = stmt.run({
    gmail_message_id: record.gmail_message_id ?? null,
    subject: record.subject ?? "",
    sender: record.sender ?? "",
    received_at: record.received_at ?? null,
    email_type: record.email_type ?? "OTHER",
    company: record.company ?? null,
    role: record.role ?? null,
    package: record.package ?? null,
    eligibility: record.eligibility ?? null,
    deadline: record.deadline ?? null,
    location: record.location ?? null,
    application_url: record.application_url ?? null,
    raw_body: record.raw_body ?? null
  });

  let id = result.lastInsertRowid;

  if (result.changes === 0 && record.gmail_message_id) {
    const existing = db.prepare(
      "SELECT id FROM emails WHERE gmail_message_id = ?"
    ).get(record.gmail_message_id);

    id = existing?.id ?? null;
  }

  return {
    inserted: result.changes === 1,
    id
  };
}

export function listEmails() {
  return db.prepare(
    "SELECT * FROM emails ORDER BY created_at DESC"
  ).all();
}

export function updateStatus(id, status) {
  const allowed = [
    "NOT_APPLIED",
    "APPLIED",
    "ASSESSMENT",
    "INTERVIEW",
    "SELECTED",
    "REJECTED"
  ];

  if (!allowed.includes(status)) {
    throw new Error("Invalid application status.");
  }

  return db.prepare(
    "UPDATE emails SET application_status = ? WHERE id = ?"
  ).run(status, id);
}

export default db;
