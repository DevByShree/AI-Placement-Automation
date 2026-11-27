
import { generateText } from "../model.js";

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

  } catch (error) {
    console.error("\nGEMINI ERROR:", error.message);
  }
}

test();
