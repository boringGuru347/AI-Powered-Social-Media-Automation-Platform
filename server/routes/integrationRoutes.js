import express from "express";
import axios from "axios";
import Integration from "../models/Integration.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/discord", protect, (req, res) => {
  const params = new URLSearchParams({
    client_id: process.env.DISCORD_CLIENT_ID,
    redirect_uri: process.env.DISCORD_REDIRECT_URI,
    response_type: "code",
    scope: "identify webhook.incoming",
    state: req.user._id.toString(),
  });

  const url = `https://discord.com/oauth2/authorize?${params.toString()}`;

  res.status(200).json({
    url,
  });
});

router.get("/discord/callback", async (req, res) => {
  const { code, state } = req.query;

  try {
    const params = new URLSearchParams({
      client_id: process.env.DISCORD_CLIENT_ID,
      client_secret: process.env.DISCORD_CLIENT_SECRET,
      grant_type: "authorization_code",
      code,
      redirect_uri: process.env.DISCORD_REDIRECT_URI,
    });

    const response = await axios.post(
      "https://discord.com/api/oauth2/token",
      params,
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      },
    );

    const webhook = response.data.webhook;

    const existing = await Integration.findOne({
      userId: state,
      platform: "discord",
      "credentials.channelId": webhook.channel_id,
    });

    if (existing) {
      return res.send("Discord channel already connected.");
    }

    const integration = new Integration({
      userId: state,
      platform: "discord",
      name: webhook.name,
      credentials: {
        webhookId: webhook.id,
        webhookToken: webhook.token,
        webhookUrl: webhook.url,
        guildId: webhook.guild_id,
        channelId: webhook.channel_id,
      },
    });

    await integration.save();

    res.redirect("http://localhost:5173/integrations");
    // Later:
    // res.redirect("http://localhost:5173/integrations?success=discord");
  } catch (error) {
    console.error(error.response?.data || error);
    res.status(500).send("OAuth Failed");
  }
});

router.post('/telegram', protect, async (req, res) => {
  const { channelName, botToken, chatId } = req.body;
  const userId = req.user._id;

  if (!channelName || !botToken || !chatId) {
    return res.status(400).json({
      message: "Missing required fields",
    });
  }

  try {
    const response = await axios.get(
      `https://api.telegram.org/bot${botToken}/getMe`,
    );

    const bot = response.data.result;

    const integration = new Integration({
      userId,
      platform: "telegram",
      name: channelName,
      credentials: {
        botToken,
        chatId,
        botId: bot.id,
        botUsername: bot.username,
        botName: bot.first_name,
      },
    });

    await integration.save();

    res.status(201).json({
      message: "Telegram integration added successfully",
      integration,
    });
  } catch (error) {
    console.error(error.response?.data || error);

    res.status(400).json({
      message: "Invalid Telegram Bot Token",
    });
  }
});

router.get("/all", protect, async (req, res) => {
  try {
    const integrations = await Integration.find({
      userId: req.user._id,
    });

    res.status(200).json(integrations);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});

export default router;
