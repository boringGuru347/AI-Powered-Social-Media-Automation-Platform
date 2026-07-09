import { discordPublish } from "./publisher/discordPublisher.js";
import { telegramPublish } from "./publisher/telegramPublisher.js";

const publishers = {
  discord: discordPublish,
  telegram: telegramPublish,
};

export const publish = async (post, integration) => {
  const publisher = publishers[integration.platform];

  if (!publisher) {
    throw new Error(`Unsupported platform: ${integration.platform}`);
  }

  const success = await publisher(post, integration);

  if (!success) {
    throw new Error(`${integration.platform} publish failed`);
  }
};