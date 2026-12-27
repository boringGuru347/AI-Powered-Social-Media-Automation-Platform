import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { generatePost } from "../services/aiServices.js";
import { retrieveRelevantChunks } from "../services/retrievalService.js";
import { generateSocialThread } from "../services/contentGenerationService.js";

const router = express.Router();

async function handleGenerateText(req, res) {
  const prompt = req.body.prompt;
  const platform = req.body.platform;
  try {
    const response = await generatePost({ platform, prompt });
    return res.status(200).json(response);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server Error" });
  }
}

async function handleGenerateBrandThread(req, res) {
  try {
    const { articleContent, platform = "discord", topK = 5 } = req.body;

    if (!articleContent || typeof articleContent !== "string") return res.status(400).json({ success: false, error: "Article content is required and must be a string." });
    
    const trimmedContent = articleContent.trim();
    if (trimmedContent.length < 50) return res.status(400).json({ success: false, error: "Article content must be at least 50 characters long." });
    
    const validPlatforms = ["discord", "telegram"];
    const normalizedPlatform = String(platform).toLowerCase();
    if (!validPlatforms.includes(normalizedPlatform)) return res.status(400).json({ success: false, error: `Invalid platform '${platform}'. Must be one of: ${validPlatforms.join(", ")}.`});

    const companyId = req.user._id;
    const retrievedGuidelines = await retrieveRelevantChunks( companyId, trimmedContent, topK);

    const generationResult = await generateSocialThread({
      articleContent: trimmedContent,
      guidelineChunks: retrievedGuidelines,
      platform: normalizedPlatform
    });

    return res.status(200).json({
      success: true,
      thread: generationResult.thread,
      retrievedGuidelines: retrievedGuidelines,
      metadata: generationResult.metadata
    });
  } catch (error) {
    console.error("[BrandThread] Error in /brand-thread route:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to generate brand thread.",
    });
  }
}

router.post("/text", protect, handleGenerateText);
router.post("/brand-thread", protect, handleGenerateBrandThread);

export default router;
