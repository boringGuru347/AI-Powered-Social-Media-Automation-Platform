import crypto from "crypto";
import path from "path";
import { PDFParse } from "pdf-parse";
import GuidelineChunk from "../models/GuidelineChunk.js";
import { generateEmbedding } from "./embeddingService.js";

const chunk_size = 800;
const chunk_overlap = 150;

function createInputError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

// Yeh text parse karta hai from file
async function extractTextFromFile(file) {
  if (!file || !file.buffer || file.buffer.length === 0) throw createInputError("Uploaded file is empty.");
  
  const ext = path.extname(file.originalname || "").toLowerCase();
  const isPdf = file.mimetype === "application/pdf" || ext === ".pdf";
  const isTxt = file.mimetype === "text/plain" || ext === ".txt";

  let rawText = "";

  if (isPdf) {
    const parser = new PDFParse({ data: file.buffer });
    try {
      const result = await parser.getText();
      rawText = result.text || "";
    } 
    catch (error) {
      throw createInputError("Failed to read PDF file. It may be corrupted or encrypted.");
    } 
    finally {
      await parser.destroy();
    }
  } 
  else if (isTxt) rawText = file.buffer.toString("utf-8");
  else throw createInputError("Unsupported file type. Only PDF and TXT files are allowed.");
  
  const cleanedText = rawText.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (cleanedText.length === 0) throw createInputError("No extractable text found in the uploaded document.");
  return cleanedText;
}

// Chunks text by overlapping till 150 characters.
function chunkText(text, chunkSize = chunk_size, overlap = chunk_overlap) {
  const chunks = [];
  const step = chunkSize - overlap;

  if (step <= 0) throw new Error("Chunk size must be greater than overlap.");
  
  for (let start = 0; start < text.length; start += step) {
    const chunk = text.slice(start, start + chunkSize).trim();
    if (chunk.length > 0) chunks.push(chunk);
    if (start + chunkSize >= text.length) break;
  }
  return chunks;
}

// Main function which calls other functions such as chunkText, extractTextFromFile
async function ingestGuidelineDocument({ file, companyId }) {
  if (!companyId) throw createInputError("Company ID is required.");
  
  const extractedText = await extractTextFromFile(file); // See, it is using the above function
  const chunks = chunkText(extractedText, chunk_size, chunk_overlap); // See, it is using the above function

  if (chunks.length === 0) throw createInputError("No usable text chunks could be created from the document.");
  
  const documentId = crypto.randomUUID();
  const documentName = path.basename(file.originalname || "guideline.txt");
  const chunkDocs = [];

  // Har ek chunk keliye embedding generate hogi which will be pushed in chunkDocs
  for (let i = 0; i < chunks.length; ++i) {
    const embedding = await generateEmbedding(chunks[i]);
    chunkDocs.push({
      companyId: companyId,
      documentId: documentId,
      documentName: documentName,
      chunkIndex: i,
      content: chunks[i],
      embedding: embedding
    });
  }
  // aAfter all embeddings are pushed in chunkDocs then all are atomically added in the db.
  await GuidelineChunk.insertMany(chunkDocs);
  return { documentId: documentId, documentName: documentName, chunkCount: chunkDocs.length };
}

export { extractTextFromFile, chunkText, ingestGuidelineDocument };
