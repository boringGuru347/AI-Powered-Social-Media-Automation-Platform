import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const models = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];

function getPlatformInstructions(platform) {
  if (platform === "discord") return "- Keep each post under 1500 characters.\n- Use conversational tone and clean Discord markdown (bold, bullets).\n- Use 0 to 2 hashtags.";  
  if (platform === "telegram") return "- Aim for 100 to 300 words per post.\n- Lead with a bold headline and clear bullet points.\n- Use 1 to 3 relevant hashtags.";
  return "- Keep posts concise, clear, and engaging for the target platform.";
}

function buildPrompt(articleContent, guidelineChunks, platform) {
  let guidelinesText = "No company brand guidelines were uploaded. Follow general best practices and the platform instructions below.";

  if (Array.isArray(guidelineChunks) && guidelineChunks.length > 0) {
    const formattedChunks = [];
    for (let i = 0; i < guidelineChunks.length; ++i) {
      const chunk = guidelineChunks[i];
      formattedChunks.push(`[Guideline ${i + 1} - ${chunk.documentName}]\n${chunk.content}`);
    }
    guidelinesText = formattedChunks.join("\n\n");
  }

  return `
You are an expert social media content writer.
Convert the article below into a cohesive thread of 3 to 5 posts for ${platform}.

COMPANY BRAND GUIDELINES:
${guidelinesText}

PLATFORM INSTRUCTIONS (${platform}):
${getPlatformInstructions(platform)}

RULES:
1. First post hooks the reader; middle posts expand key ideas; final post ends with a clear call-to-action.
2. Follow the company brand guidelines if provided.
3. Return ONLY valid JSON matching this exact structure:
{
  "posts": [
    {
      "order": 1,
      "content": "Post text here",
      "characterCount": 120,
      "hashtags": ["#Example"]
    }
  ],
  "threadSummary": "1 to 2 sentence summary of the thread"
}

ARTICLE:
${articleContent}
`.trim();
}

function validateGeneratedThread(parsed) {
  if (!parsed || typeof parsed !== "object") throw new Error("LLM returned an invalid response structure.");
  if (!Array.isArray(parsed.posts) || parsed.posts.length === 0) throw new Error("LLM response is missing a non-empty posts array.");
  
  const normalizedPosts = [];
  for (let i = 0; i < parsed.posts.length; ++i) {
    const post = parsed.posts[i];
    if (!post || typeof post.content !== "string" || post.content.trim().length === 0) throw new Error(`Generated post ${i + 1} is missing valid content.`);
    
    const content = post.content.trim();
    const hashtags = Array.isArray(post.hashtags) ? post.hashtags : [];

    normalizedPosts.push({ order: i + 1, content: content, characterCount: content.length, hashtags: hashtags });
  }
  const threadSummary = typeof parsed.threadSummary === "string" ? parsed.threadSummary.trim() : "";

  return { posts: normalizedPosts, threadSummary: threadSummary };
}

async function generateSocialThread({ articleContent, guidelineChunks = [], platform = "discord" }) {
  const normalizedPlatform = String(platform).toLowerCase();
  const prompt = buildPrompt(articleContent, guidelineChunks, normalizedPlatform);
  const startTime = Date.now();
  let lastError = null;

  for (let i = 0; i < models.length; ++i) {
    const model = models[i];
    try {
      const response = await ai.models.generateContent({ model: model, contents: prompt, config: {  responseMimeType: "application/json" }});

      let rawText = response && response.text ? response.text.trim() : "";
      if (rawText.length === 0) throw new Error("Gemini returned an empty response.");
      
      if (rawText.startsWith("```")) rawText = rawText.replace(/^```json\n?/, "").replace(/^```\n?/, "").replace(/```$/, "").trim();
      
      const parsed = JSON.parse(rawText);
      const thread = validateGeneratedThread(parsed);

      return {
        thread: thread,
        metadata: {
          model: model,
          generationTimeMs: Date.now() - startTime,
          postCount: thread.posts.length,
          guidelinesApplied: guidelineChunks.length,
        },
      };
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Failed to generate content from Gemini.");
}

export { generateSocialThread };
