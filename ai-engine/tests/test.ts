import "dotenv/config";
import { classifyEmail } from "../services/classifier-service.js";
import { extractPlacementDetails } from "../services/extractor-service.js";

const sample = {
  subject: "Hiring: Associate Software Engineer - Accenture",
  body: `
          Accenture is hiring Associate Software Engineers.
          Package: 4.5 LPA.
          Eligibility: B.Tech CSE.
          Apply before: 30 November 2026.
        `
};

try {
  console.log("1) Classification");
  console.log(await classifyEmail(sample));

  console.log("\n2) Extraction");
  console.log(await extractPlacementDetails(sample));
} catch (error: unknown) {
  const message = error instanceof Error ? error.message : String(error);

  console.error("\nAI test failed:", message);
  console.error("Check internet access, model compatibility, available RAM and package installation.");
  process.exitCode = 1;
}
