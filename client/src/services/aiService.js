import api from "../api/api";

export const generatePost = async ({ prompt, platform }) => {
  const response = await api.post("/generate/text", {
    prompt,
    platform,
  });

  return response.data;
};