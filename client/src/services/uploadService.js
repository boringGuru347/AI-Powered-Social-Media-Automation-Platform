import api from "@/api/api";

export async function uploadMedia(file) {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post("/upload/media", formData);

  return response.data;
}