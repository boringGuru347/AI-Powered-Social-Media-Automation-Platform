import api from "@/api/api";

export const getPosts = async () => {
  const response = await api.get("/posts");
  return response.data;
};

export const createPost = async (post) => {
  const response = await api.post("/posts", post);
  return response.data;
};

export const updatePost = async ({
  postId,
  fields,
  deleteImages = [],
  deleteVideos = [],
}) => {
  const response = await api.put("/posts", {
    postId,
    fields,
    deleteImages,
    deleteVideos,
  });

  return response.data;
};

export const getPostById = async (postId) => {
  const response = await api.get(`/posts/${postId}`);
  return response.data;
};

export const deletePost = async (postId) => {
  const response = await api.delete("/posts", {
    data: {
      postId,
    },
  });

  return response.data;
};