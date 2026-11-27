import { generateText } from "../config/model.js";
import { parseJsonFromModel } from "../utils/json-utils.js";
import classifierprompt from "../prompts/classifier.js"

const ALLOWED_TYPES = ["JOB_OPPORTUNITY", "ASSESSMENT", "INTERVIEW", "SELECTION", "REJECTION", "OTHER"];

export async function classifyEmail({ subject = "", body = "" }) {

  const originalEmail = `
                          Analyze this email.
                          Subject: ${subject}
                          Email body:${body}
                          `;

  const messages = [
    {
      role: "system",
      content: classifierprompt
    },
    {
      role: "user",
      content: originalEmail
    }
  ];

  const raw = await generateText(messages);
  const parsed = parseJsonFromModel(raw);

  const emailType = String(parsed.email_type || "OTHER").trim().toUpperCase();

  return {
    email_type: ALLOWED_TYPES.includes(emailType) ? emailType : "OTHER",
    reason: String(parsed.reason || "No reason provided."),
    raw
  };
}
