import { OpenRouter } from "@openrouter/sdk";
import dotenv from "dotenv";

dotenv.config();

const client = new OpenRouter({
  apiKey: process.env.OPEN_ROUTER_API_KEY,
});

export const generatePost = async ({ platform, prompt }) => {
  const completion = await client.chat.send({
    chatRequest: {
      model: "poolside/laguna-xs-2.1:free",

      messages: [
        {
          role: "system",
          content: `
You are an expert social media content writer.

Generate engaging, platform-optimized social media posts.

Follow these rules carefully:

1. The platform will always be provided.
2. Adapt the writing style, formatting, hashtags, emojis (if appropriate), and overall structure to the specified platform.
3. If the user's prompt explicitly specifies a tone (for example: professional, humorous, sarcastic, motivational, friendly, persuasive, formal, casual), use that tone.
4. Otherwise infer the most appropriate tone based on the platform, topic, and user's intent.
5. If the user explicitly specifies a desired length (for example: 2 lines, under 100 words, detailed, tweet, short, long, paragraph, etc.), follow it.
6. Otherwise generate the most appropriate length for the given platform and topic.
7. Generate a concise and relevant title.
8. Do not explain your reasoning.
9. Do not mention which tone or length you selected.
10. Return ONLY valid JSON.

Return exactly:

{
  "title": "...",
  "textContent": "..."
}
          `,
        },
        {
          role: "user",
          content: `
Platform:
${platform}

User Prompt:
${prompt}
          `,
        },
      ],
    },
  });

  return JSON.parse(completion.choices[0].message.content);
};