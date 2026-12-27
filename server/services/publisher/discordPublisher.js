import axios from "axios";

async function discordPublish(post, integration){
  try {
    const embeds = [];
    for (const image of post.image) {
      embeds.push({
        image: {
          url: image.url,
        },
      });
    }
    let content = post.textContent || "";
    if (post.video.length > 0) {
      content += "\n\nVideos:\n";
      content += post.video.map((video) => video.url).join("\n");
    }

    await axios.post(
      integration.credentials.webhookUrl,
      {
        content,
        embeds,
      },
      { timeout: 15000 },
    );

    return true;
  } catch (error) {
    console.error(error.response?.data || error);
    return false;
  }
};

export { discordPublish };