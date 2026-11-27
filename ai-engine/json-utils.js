
export function parseJsonFromModel(text) {
  if (!text || typeof text !== "string") {
    throw new Error("Model returned an empty response.");
  }

  // Remove Markdown code fences
  let candidate = text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  // Extract JSON object from surrounding explanation
  const first = candidate.indexOf("{");
  const last = candidate.lastIndexOf("}");

  if (first === -1 || last <= first) {
    throw new Error(
      `No JSON object found. Model response: ${candidate.slice(0, 500)}`
    );
  }

  candidate = candidate.slice(first, last + 1);

  try {
    const parsed = JSON.parse(candidate);

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      throw new Error("Expected a JSON object.");
    }

    return parsed;
  } catch (error) {
    throw new Error(
      `Invalid JSON from model: ${error.message}\nModel response:\n${candidate}`
    );
  }
}
