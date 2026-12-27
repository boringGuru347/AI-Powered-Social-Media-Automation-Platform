import express from "express";
import axios from "axios"; // yeh use hota hai for Hitting discord and telegram's api
import Integration from "../models/Integration.js"; // Schema for integration
import { protect } from "../middleware/authMiddleware.js";
import crypto from "crypto";
import redis from "../config/redis.js";

const router = express.Router();

async function getURL(req, res) {
  try {
    const state = crypto.randomBytes(32).toString("hex");
    const userId = req.user._id.toString();
    await redis.set(`discord_oauth:${state}`, userId, "EX", 600);
    const params = new URLSearchParams({
      client_id: process.env.DISCORD_CLIENT_ID,
      redirect_uri: process.env.DISCORD_REDIRECT_URI,
      response_type: "code",
      scope: "identify webhook.incoming",
      state: state,
    });
    const url = `https://discord.com/oauth2/authorize?${params.toString()}`;
    return res.status(200).json({ url });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Failed to generate Discord URL" });
  }
}

async function handleDiscordCallback(req, res) {
  const { code, state } = req.query;
  if (!code || !state || typeof state !== "string") {
    return res.status(400).send("Missing OAuth code or state");
  }
  try {
    const redisKey = `discord_oauth:${state}`;
    const userId = await redis.getdel(redisKey);

    if (!userId) {
      return res.status(400).send("Invalid or expired OAuth state");
    }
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
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } },
    );

    const webhook = response.data.webhook;

    const existing = await Integration.findOne({
      userId: userId,
      platform: "discord",
      "credentials.channelId": webhook.channel_id,
    });

    if (existing) {
      return res.send("Discord channel already connected.");
    }

    const integration = new Integration({
      userId: userId,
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
}

async function handleTelegram(req, res) {
  const { channelName, botToken, chatId } = req.body;
  const userId = req.user._id;

  if (!channelName || !botToken || !chatId)
    return res.status(400).json({ message: "Missing required fields" });

  try {
    const existing = await Integration.findOne({ userId: userId, platform: "telegram", "credentials.chatId": chatId});

    if (existing) return res.status(409).json({ message: "Telegram channel already connected" });
    

    const response = await axios.get(`https://api.telegram.org/bot${botToken}/getMe`);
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
        botName: bot.first_name
      }
    });

    await integration.save();

    const safeIntegration = {
      _id: integration._id,
      userId: integration.userId,
      platform: integration.platform,
      name: integration.name,
      createdAt: integration.createdAt
    };

    return res.status(201).json({
      message: "Telegram integration added successfully",
      integration: safeIntegration
    });
  } catch (error) {
    console.error(error.response?.data || error);
    res.status(400).json({ message: "Invalid Telegram Bot Token" });
  }
}

async function getAllIntegrations(req, res) {
  try {
    const integrations = await Integration.find({ userId: req.user._id }).select("-credentials");
    res.status(200).json(integrations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error" });
  }
}

router.get("/discord", protect, getURL); // generates a Discord authorization URL that allows crossPost to connect a user's Discord account
router.get("/discord/callback", handleDiscordCallback);
router.post("/telegram", protect, handleTelegram);
router.get("/all", protect, getAllIntegrations);

export default router;
