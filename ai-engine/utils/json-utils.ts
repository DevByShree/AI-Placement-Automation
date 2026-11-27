export function parseJsonFromModel<T = Record<string, unknown>>(
  text: string
): T {

  if (!text || typeof text !== "string") {
    throw new Error("Model returned an empty response.");
  }

  let candidate = text.replace(/```json/gi, "").replace(/```/g, "").trim();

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
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      throw new Error("Expected a JSON object.");
    }
    return parsed;
  } catch (error: unknown) {

    const message = error instanceof Error ? error.message : String(error);

    throw new Error(
      `Invalid JSON from model: ${message}\nModel response:\n${candidate}`
    );
  }

}
