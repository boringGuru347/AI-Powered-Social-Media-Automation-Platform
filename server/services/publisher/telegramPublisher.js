import axios from "axios";

export const telegramPublish = async (post, integration) => {
  const { botToken, chatId } = integration.credentials;
  const baseUrl = `https://api.telegram.org/bot${botToken}`;

  try {
    // Only text
    if (post.image.length === 0 && post.video.length === 0) {
      await axios.post(`${baseUrl}/sendMessage`, {
        chat_id: chatId,
        text: post.textContent,
      });

      return true;
    }

    // Images
    if (post.image.length > 0) {
      const media = post.image.map((image, index) => ({
        type: "photo",
        media: image.url,
        ...(index === 0 && post.textContent
          ? { caption: post.textContent }
          : {}),
      }));

      await axios.post(`${baseUrl}/sendMediaGroup`, {
        chat_id: chatId,
        media,
      });
    }

    // Videos
    if (post.video.length > 0) {
      const media = post.video.map((video, index) => ({
        type: "video",
        media: video.url,
        ...(post.image.length === 0 &&
        index === 0 &&
        post.textContent
          ? { caption: post.textContent }
          : {}),
      }));

      await axios.post(`${baseUrl}/sendMediaGroup`, {
        chat_id: chatId,
        media,
      });
    }

    return true;
  } catch (error) {
    console.error(error.response?.data || error);
    return false;
  }
};