import api from "../api/api";

export const generatePost = async ({ prompt, platform }) => {
  const response = await api.post("/generate/text", {
    prompt,
    platform,
  });

  return response.data;
};

export const generateBrandThread = async ({ articleContent, platform, topK = 5 }) => {
  const response = await api.post("/generate/brand-thread", {
    articleContent,
    platform,
    topK,
  });

  return response.data;
};