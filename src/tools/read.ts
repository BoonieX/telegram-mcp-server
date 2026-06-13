import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { TelegramManager } from "../telegram-client.js";

export function registerReadTools(server: McpServer, telegram: TelegramManager) {
  server.tool(
    "telegram_read_messages",
    "Read messages from a Telegram chat",
    {
      chat_id: z.string().describe("Chat ID or username (e.g., @channel, user_id)"),
      limit: z.number().optional().default(20).describe("Number of messages to fetch"),
      offset_id: z.number().optional().describe("Message ID to start from (for pagination)"),
    },
    async ({ chat_id, limit, offset_id }) => {
      try {
        const messages = await telegram.getMessages(chat_id, limit, offset_id);
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(messages, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error reading messages: ${error}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.tool(
    "telegram_search_messages",
    "Search messages across all Telegram chats",
    {
      query: z.string().describe("Search query"),
      limit: z.number().optional().default(20).describe("Number of results"),
    },
    async ({ query, limit }) => {
      try {
        const results = await telegram.searchMessages(query, limit);
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(results, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error searching messages: ${error}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
