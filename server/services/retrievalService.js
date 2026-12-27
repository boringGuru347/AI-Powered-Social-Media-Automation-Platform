import GuidelineChunk from "../models/GuidelineChunk.js";
import { cosineSimilarity } from "../utils/vectorMath.js";
import { generateEmbedding } from "./embeddingService.js";

const defTopK = 5;
const topK = 5;

async function retrieveRelevantChunks(companyId, articleContent, topK = defTopK) {
  if (!companyId) throw new Error("Company ID is required for retrieval.");
  
  let limit = topK;
  if (!Number.isInteger(limit) || limit < 1) limit = defTopK;
  if (limit > topK) limit = topK;

  // company/user specific find karta hai and mongoose objects mai nahi rakhta but js objects mai lata hai that's why lean()
  const chunks = await GuidelineChunk.find({ companyId: companyId }).lean();

  if (chunks.length === 0) return [];
  const articleEmbedding = await generateEmbedding(articleContent);
  const scoredChunks = [];
  for (let i = 0; i < chunks.length; ++i) {
    const chunk = chunks[i];
    const similarityScore = cosineSimilarity(articleEmbedding, chunk.embedding);
    scoredChunks.push({
      _id: chunk._id,
      documentId: chunk.documentId,
      documentName: chunk.documentName,
      chunkIndex: chunk.chunkIndex,
      content: chunk.content,
      similarityScore: similarityScore,
    });
  }
  scoredChunks.sort(function compareByScore(a, b) {
    return b.similarityScore - a.similarityScore;
  });
  return scoredChunks.slice(0, limit);
}

export { retrieveRelevantChunks };
