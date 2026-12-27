/**
 * Compute cosine similarity between two vectors.
 * Returns a value between -1 and 1 (typically 0 to 1 for normalized embeddings).
 * Higher = more similar.
 */
export function cosineSimilarity(vectorA, vectorB) {
  if (!vectorA || !vectorB || vectorA.length !== vectorB.length) return 0;
  let dotProduct = 0, magnitudeA = 0, magnitudeB = 0;
  for (let i = 0; i < vectorA.length; i++) {
    dotProduct += vectorA[i] * vectorB[i];
    magnitudeA += vectorA[i] * vectorA[i];
    magnitudeB += vectorB[i] * vectorB[i];
  }
  magnitudeA = Math.sqrt(magnitudeA);
  magnitudeB = Math.sqrt(magnitudeB);
  if (magnitudeA === 0 || magnitudeB === 0) return 0;
  return dotProduct / (magnitudeA * magnitudeB);
}
/**
 * Normalize a vector to unit length.
 */
function calculateMagnitude(vector) {
    let sum = 0;
    for (let val of vector) sum += val * val;
    return Math.sqrt(sum);
}

export function normalizeVector(vector) {
  const magnitude = calculateMagnitude(vector);
  if (magnitude === 0) return vector;
  return vector.map(val => val / magnitude);
}