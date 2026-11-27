import "dotenv/config";
import { classifyEmail } from "../classifier.js";
import { extractPlacementDetails } from "../extractor.js";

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
} catch (error) {

  console.error("\nAI test failed:", error.message);
  console.error("Check internet access, model compatibility, available RAM and package installation.");
  process.exitCode = 1;
}
