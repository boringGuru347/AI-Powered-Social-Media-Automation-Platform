import axios from "axios";

async function telegramPublish(post, integration) {
  const { botToken, chatId } = integration.credentials;
  const baseUrl = `https://api.telegram.org/bot${botToken}`;

  try {
    // Only text
    if (post.image.length === 0 && post.video.length === 0) {
      await axios.post(
        `${baseUrl}/sendMessage`,
        {
          chat_id: chatId,
          text: post.textContent,
        },
        { timeout: 15000 },
      );
      return true;
    }

    // Images
    if (post.image.length === 1) {
      const payload = { chat_id: chatId, photo: post.image[0].url };

      if (post.textContent) {
        payload.caption = post.textContent;
      }

      await axios.post(`${baseUrl}/sendPhoto`, payload, { timeout: 15000 });
    } 
    
    else if (post.image.length > 1) {
      const media = post.image.map((image) => ({
        type: "photo",
        media: image.url,
      }));

      if (post.textContent) {
        media[0].caption = post.textContent;
      }

      await axios.post(
        `${baseUrl}/sendMediaGroup`,
        {
          chat_id: chatId,
          media,
        },
        { timeout: 15000 },
      );
    }

    // Videos
    const shouldCaptionVideo = post.image.length === 0 && post.textContent;

    if (post.video.length === 1) {
      const payload = {
        chat_id: chatId,
        video: post.video[0].url,
      };

      if (shouldCaptionVideo) {
        payload.caption = post.textContent;
      }

      await axios.post(`${baseUrl}/sendVideo`, payload, { timeout: 15000 });
    } 
    else if (post.video.length > 1) {
      const media = post.video.map((video) => ({
        type: "video",
        media: video.url,
      }));

      if (shouldCaptionVideo) {
        media[0].caption = post.textContent;
      }

      await axios.post(
        `${baseUrl}/sendMediaGroup`,
        {
          chat_id: chatId,
          media,
        },
        { timeout: 15000 },
      );
    }

    return true;
  } 
  
  catch (error) {
    console.error(error.response?.data || error);
    return false;
  }
}

export { telegramPublish };
