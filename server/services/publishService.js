import { discordPublish } from "./publisher/discordPublisher.js";
import { telegramPublish } from "./publisher/telegramPublisher.js";
import Integration from '../models/Integration.js';

const publishers = { discord: discordPublish, telegram: telegramPublish};

async function publish(post, integrationArr) {
  const result = post.posted;
  // -1 -> Platform is not supported or integration was deleted
  // 0 -> Supported but failed to post
  // 1 -> Supported and posted successfully

  const integrations = await Integration.find({
    _id: { $in: integrationArr },
  });

  const integrationMap = new Map();
  for (let i = 0; i < integrations.length; ++i) {
    integrationMap.set(integrations[i]._id.toString(), integrations[i]);
  }

  for (let i = 0; i < integrationArr.length; ++i) {
    if (result[i] == 0) {
      const integration = integrationMap.get(integrationArr[i].toString());
      if (!integration) {
        result[i] = -1;
        post.posted = result;
        post.markModified("posted");
        await post.save();
        continue;
      }

      const publisher = publishers[integration.platform];
      if (!publisher) {
        result[i] = -1;
        post.posted = result;
        post.markModified("posted");
        await post.save();
        continue;
      }

      const success = await publisher(post, integration);
      if (!success) {
        result[i] = 0;
        continue;
      }

      result[i] = 1;
      post.posted = result;
      post.markModified("posted");
      await post.save();
    }
  }

  return result;
}
export { publish };