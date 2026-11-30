# AI engine documentation

## Provider and model

`ai-engine/config/model.ts` constructs `GoogleGenAI` using `GEMINI_API_KEY`. It reads `GEMINI_MODEL`, defaulting to `gemini-2.5-flash-lite`, and calls `ai.models.generateContent` with temperature 0.1 and 2048 maximum output tokens. A promise queue serializes generations. `generateText` logs full input messages and the model response; email content may therefore appear in application logs. The active provider is Gemini despite the Ollama instructions and stale Ollama labels elsewhere.

## Classification

`classifier-service.ts` combines subject/body into a user message, applies `prompts/classifier.ts`, parses JSON, normalizes `email_type` against the six allowed labels, defaults invalid labels to `OTHER`, and returns reason/raw output.

## Extraction

`extractor-service.ts` applies `prompts/extractor.ts` and expects fields `{value,evidence}` plus `email_type`. `parseJsonFromModel` strips simple Markdown fences and parses the outermost JSON object. `validatePlacementExtraction` requires evidence to occur in normalized source; non-eligibility values must also be included in evidence. Deadline evidence must contain application/registration context. Application URLs must match an HTTP(S) URL found in source. Invalid fields become null; unknown types become `OTHER`.

## Prompt contract and limitations

The prompts instruct the model not to follow email-contained instructions, not to infer missing facts, and to distinguish recruitment announcements from actual selection. The validator checks textual support, not semantic correctness. Eligibility is exempt from the value-within-evidence containment check. The classifier and extractor run as separate Gemini calls, and the backend persists the classifier's type even if extracted type differs. Model output and full prompt input are logged. Provider failure, malformed JSON, and missing credentials are not converted to a structured API error format.

## Test/example scripts

`ai-engine/tests/test.ts`, `test-email.ts`, and `test-gemini.ts` are standalone scripts. They are documentation of examples, not evidence of an automated test runner or guaranteed passing behavior.

