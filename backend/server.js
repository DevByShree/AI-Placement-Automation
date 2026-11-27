import "dotenv/config";
import express from "express";
import cors from "cors";
import { classifyEmail } from "../ai-engine/classifier.js";
import { extractPlacementDetails } from "../ai-engine/extractor.js";
import { listEmails, saveEmail, updateStatus } from "../database/db.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "placement-automation-api" });
});

app.get("/api/emails", (_req, res) => {
  res.json(listEmails());
});

app.post("/api/analyze", async (req, res) => {
  try {
    const { subject = "", body = "", sender = "", gmail_message_id = null } = req.body ?? {};
    if (!body.trim() && !subject.trim()) {
      return res.status(400).json({ error: "Provide an email subject or body." });
    }

    const input = { subject, body };
    const [classification, details] = await Promise.all([
      classifyEmail(input),
      extractPlacementDetails(input)
    ]);

    const record = {
      gmail_message_id,
      subject,
      sender,
      received_at: req.body.received_at ?? null,
      email_type: classification.email_type,
      ...details,
      raw_body: body
    };

    const saved = saveEmail(record);
    res.json({ classification, details, saved });
    console.log("analysis request served")

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message || "Email analysis failed." });
  }
});

app.patch("/api/emails/:id/status", (req, res) => {
  try {
    const result = updateStatus(Number(req.params.id), req.body?.status);
    if (!result.changes) return res.status(404).json({ error: "Email record not found." });
    res.json({ updated: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

const port = Number(process.env.PORT || 3000);

app.listen(port, "0.0.0.0", () => {
  console.log(`API running on port http://localhost:${port}`);
});