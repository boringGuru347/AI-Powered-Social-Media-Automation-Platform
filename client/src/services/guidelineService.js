import api from "../api/api";

export async function uploadGuideline(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post("/guidelines/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}

export async function getGuidelines() {
  const response = await api.get("/guidelines");
  return response.data;
}

export async function deleteGuideline(documentId) {
  const response = await api.delete(`/guidelines/${documentId}`);
  return response.data;
}
