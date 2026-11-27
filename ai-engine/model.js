// import { pipeline, env } from "@huggingface/transformers";

// env.allowLocalModels = true;
// // Model files are cached by Transformers.js after the first download.

// const MODEL_ID = process.env.MODEL_ID || "qwen2.5:1.5b";
// let generatorPromise;

// export async function loadModel() {
//   if (!generatorPromise) {
//     generatorPromise = pipeline("text-generation", MODEL_ID, {
//       dtype: "q4"
//     }).catch((error) => {
//       generatorPromise = undefined;
//       throw error;
//     });
//   }
//   return generatorPromise;
// }

// export async function generateText(messages) {
//   const generator = await loadModel();
//   const output = await generator(messages, {
//     max_new_tokens: 350,
//     do_sample: false
//   });

//   const generated = output?.[0]?.generated_text;
//   if (Array.isArray(generated)) {
//     return generated.at(-1)?.content ?? "";
//   }
//   return typeof generated === "string" ? generated : JSON.stringify(generated);
// }



const OLLAMA_URL =
  process.env.OLLAMA_URL || "http://localhost:11434/api/chat";

const MODEL_ID =
  process.env.MODEL_ID || "qwen2.5:1.5b ";

export async function generateText(messages) {
  const response = await fetch(OLLAMA_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL_ID,
      messages,
      stream: false,
      options: {
        temperature: 0,
        num_predict: 350,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Ollama request failed (${response.status}): ${errorText}`
    );
  }

  const data = await response.json();

  console.log(data)

  return data?.message?.content ?? "";
}