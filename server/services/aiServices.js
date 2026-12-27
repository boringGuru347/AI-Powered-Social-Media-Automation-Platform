import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function generatePost({ platform, prompt }){
  const systemInstruction = `
You are an expert social media content writer.

Generate engaging, platform-optimized social media posts.

Follow these rules carefully:

1. The platform will always be provided.
2. Adapt the writing style, formatting, hashtags, emojis (if appropriate), and overall structure to the specified platform.
3. If the user's prompt explicitly specifies a tone (for example: professional, humorous, sarcastic, motivational, friendly, persuasive, formal, casual), use that tone.
4. Otherwise infer the most appropriate tone based on the platform, topic, and user's intent.
5. If the user explicitly specifies a desired length (for example: 2 lines, under 100 words, detailed, tweet, short, long, paragraph, etc.), follow it.
6. Otherwise generate the most appropriate length for the given platform and topic.
7. Generate a concise and relevant title.
8. Do not explain your reasoning.
9. Do not mention which tone or length you selected.
10. Return ONLY valid JSON adhering to the schema.
`;

  const userContent = `Platform:\n${platform}\n\nUser Prompt:\n${prompt}`;

  // Use fast, high-throughput gemini-3.5-flash-lite with fallback to gemini-3.8-flash
  const models = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];
  let lastError;

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [{ text: userContent }],
          },
        ],
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: "object",
            properties: {
              title: {
                type: "string",
                description: "A concise and relevant title for the post",
              },
              textContent: {
                type: "string",
                description: "The platform-optimized post content",
              },
            },
            required: ["title", "textContent"],
          },
        },
      });

      let rawText = response.text?.trim() || "";
      if (rawText.startsWith("```")) {
        rawText = rawText
          .replace(/^```json\n?/, "")
          .replace(/^```\n?/, "")
          .replace(/```$/, "")
          .trim();
      }

      return JSON.parse(rawText);
    } catch (err) {
      lastError = err;
      console.warn(`[aiServices] Model ${model} error:`, err.message);
    }
  }

  throw lastError;
};

export {generatePost}