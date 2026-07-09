import api from "@/api/api";

export async function getIntegrations() {
  const response = await api.get("/integrations/all");
  return response.data;
}

export async function connectDiscord() {
  const response = await api.get("/integrations/discord");

  window.location.href = response.data.url;
}

export async function connectTelegram({
  channelName,
  botToken,
  chatId,
}) {
  const response = await api.post("/integrations/telegram", {
    channelName,
    botToken,
    chatId,
  });

  return response.data;
}