import express from "express";
import multer from "multer";
import path from "path";
import { protect } from "../middleware/authMiddleware.js";
import GuidelineChunk from "../models/GuidelineChunk.js";
import { ingestGuidelineDocument } from "../services/ingestionService.js";

const router = express.Router();
const max_file_size = 5 * 1024 * 1024; // 5 MB

function fileFilter(req, file, callback) {
  const ext = path.extname(file.originalname || "").toLowerCase();
  const isPdf = file.mimetype === "application/pdf" || ext === ".pdf";
  const isTxt = file. mimetype === "text/plain" || ext === ".txt";

  if (isPdf || isTxt) callback(null, true);
  else {
    const error = new Error("Unsupported file type. Only PDF and TXT files are allowed.");
    error.statusCode = 400;
    callback(error, false);
  }
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: max_file_size },
  fileFilter: fileFilter,
});

function handleFileUploadMiddleware(req, res, next) {
  const singleUpload = upload.single("file");
  singleUpload(req, res, function onUploadDone(err) {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ message: "File exceeds the 5 MB limit." });
      }
      return res.status(err.statusCode || 400).json({ message: err.message });
    }
    next();
  });
}

async function handleUploadGuideline(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: "Please upload a PDF or TXT file." });
  }

  try {
    const companyId = req.user._id;
    const result = await ingestGuidelineDocument({
      file: req.file,
      companyId: companyId,
    });

    return res.status(201).json({
      message: "Guideline document uploaded and processed successfully.",
      document: result,
    });
  } catch (error) {
    console.error("[Guidelines] Upload error:", error);
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
      message: statusCode === 400 ? error.message : "Failed to process guideline document.",
    });
  }
}

async function handleListGuidelines(req, res) {
  try {
    const companyId = req.user._id;
    const docs = await GuidelineChunk.aggregate([
      { $match: { companyId: companyId } },
      {
        $group: {
          _id: "$documentId",
          documentName: { $first: "$documentName" },
          chunkCount: { $sum: 1 },
          createdAt: { $min: "$createdAt" },
        },
      },
      { $sort: { createdAt: -1 } },
    ]);

    const documents = [];
    for (let i = 0; i < docs.length; ++i) {
      documents.push({
        documentId: docs[i]._id,
        documentName: docs[i].documentName,
        chunkCount: docs[i].chunkCount,
        createdAt: docs[i].createdAt,
      });
    }

    return res.status(200).json({ documents: documents });
  } catch (error) {
    console.error("[Guidelines] List error:", error);
    return res.status(500).json({ message: "Failed to fetch guideline documents." });
  }
}

async function handleDeleteGuideline(req, res) {
  const { documentId } = req.params;
  if (!documentId || typeof documentId !== "string") {
    return res.status(400).json({ message: "Document ID is required." });
  }

  try {
    const companyId = req.user._id;
    const result = await GuidelineChunk.deleteMany({
      companyId: companyId,
      documentId: documentId,
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Guideline document not found." });
    }

    return res.status(200).json({
      message: "Guideline document deleted successfully.",
      deletedChunks: result.deletedCount,
    });
  } catch (error) {
    console.error("[Guidelines] Delete error:", error);
    return res.status(500).json({ message: "Failed to delete guideline document." });
  }
}

router.post("/upload", protect, handleFileUploadMiddleware, handleUploadGuideline);
router.get("/", protect, handleListGuidelines);
router.delete("/:documentId", protect, handleDeleteGuideline);

export default router;
