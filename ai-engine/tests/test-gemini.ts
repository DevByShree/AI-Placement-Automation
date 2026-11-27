
import { generateText } from "../config/model.js";

async function test() {
  try {
    console.log("Testing Gemini API...");

    const result = await generateText([
      {
        role: "system",
        content: "You are a helpful AI assistant."
      },
      {
        role: "user",
        content: "Reply with exactly: Gemini API connected successfully"
      }
    ]);

    console.log("\nSUCCESS:", result);

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("\nGEMINI ERROR:", message);
  }
}

test();
