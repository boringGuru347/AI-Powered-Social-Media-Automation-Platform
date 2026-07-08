import axios from "axios";

export const publish = async (post, integration) => {
  try {
    await axios.post(
      integration.credentials.webhookUrl,
      {
        content: post.textContent,
      }
    );
    return true;
  } catch (error) {
    console.error(error.response?.data || error);
    return false;
  }
};
