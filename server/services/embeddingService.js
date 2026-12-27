import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const embedding_model = "gemini-embedding-001";

async function generateEmbedding(text) {
  if (!text || typeof text !== "string" || text.trim().length === 0) throw new Error("Text must be a non-empty string");

  const response = await ai.models.embedContent({ model: embedding_model, contents: text.trim() });

  if ( !response || !response.embeddings || !response.embeddings[0] || !Array.isArray(response.embeddings[0].values)) throw new Error("Failed to generate embedding from Gemini API");
  return response.embeddings[0].values;
}
export { generateEmbedding };
