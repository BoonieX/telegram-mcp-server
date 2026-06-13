import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { TelegramManager } from "../telegram-client.js";

export function registerSendTools(server: McpServer, telegram: TelegramManager) {
  server.tool(
    "telegram_send_message",
    "Send a message to a Telegram chat",
    {
      chat_id: z.string().describe("Chat ID or username (e.g., @channel, user_id)"),
      text: z.string().describe("Message text to send"),
    },
    async ({ chat_id, text }) => {
      try {
        const result = await telegram.sendMessage(chat_id, text);
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error sending message: ${error}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.tool(
    "telegram_forward_message",
    "Forward a message from one chat to another",
    {
      to_chat_id: z.string().describe("Target chat ID or username"),
      from_chat_id: z.string().describe("Source chat ID or username"),
      message_id: z.number().describe("Message ID to forward"),
    },
    async ({ to_chat_id, from_chat_id, message_id }) => {
      try {
        const result = await telegram.forwardMessage(to_chat_id, from_chat_id, message_id);
        return {
          content: [
            {
              type: "text" as const,
              text: `Message forwarded successfully`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error forwarding message: ${error}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
