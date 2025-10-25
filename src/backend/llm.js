// import { Mistral } from "@mistralai/mistralai";

// const mistral = new Mistral({
//   apiKey: "LJbVias8Dblevoi9CPhvOhn23BppV9tC",
// });

// async function run(prompt) {
//   try {
//     const result = await mistral.chat.complete({
//       model: "mistral-small-latest",
//       messages: [
//         {
//           content: prompt,
//           role: "user",
//         },
//       ],
//     });

//     console.log(result); 
//     return result; 
//   } catch (error) {
//     console.error("Error:", error);
//     return null; 
//   }
// }

// export default run;

// import { pipeline } from "@huggingface/transformers";

// // Initialize once (avoid reloading model every call)
// const generatorPromise = pipeline(
//   "text-generation",
//   "HuggingFaceTB/SmolLM2-135M-Instruct"
// );

// export async function promptLLM(messages) {
//   const generator = await generatorPromise;

//   // Convert messages array to string
//   const prompt = messages.map(m => `${m.role}: ${m.content}`).join("\n") + "\nAssistant:";

//   // Run the generator CHANGE MAX TOKENS WHEN NEEDED
//   const output = await generator(prompt, { max_new_tokens: 1000 });

//   // Return the generated text
//   return output[0].generated_text;
// }

// export default promptLLM

import React, { useEffect } from 'react';
import { CohereClientV2 } from 'cohere-ai';

const cohere = new CohereClientV2({ apiKey: 'o6wravLGPwpZ5lT5EpXKPfMHTS3DjI5I7uU6VsRf' });

async function promptLLM(prompt) {
    try {
      const res = await fetch('https://api.cohere.ai/v2/chat', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer o6wravLGPwpZ5lT5EpXKPfMHTS3DjI5I7uU6VsRf',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'command-a-03-2025',
          messages: [
            { role: 'user', content: prompt }
          ]
        })
      });
      const data = await res.json();
      console.log(data);
      return data;
    } catch (error) {
      console.error('Error fetching from Cohere:', error);
      return null;
    }
  }
  

export default promptLLM;
