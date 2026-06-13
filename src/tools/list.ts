import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { TelegramManager } from "../telegram-client.js";

export function registerListTools(server: McpServer, telegram: TelegramManager) {
  server.tool(
    "telegram_list_chats",
    "List all Telegram chats (conversations, groups, channels)",
    {
      limit: z.number().optional().default(100).describe("Maximum number of chats to return"),
    },
    async ({ limit }) => {
      try {
        const chats = await telegram.getChats(limit);
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(chats, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error listing chats: ${error}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  server.tool(
    "telegram_get_me",
    "Get current user info (who am I)",
    {},
    async () => {
      try {
        const me = await telegram.getMe();
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify({
                id: me.id?.toString(),
                firstName: me.firstName,
                lastName: me.lastName,
                username: me.username,
                phone: me.phone,
              }, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error getting user info: ${error}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
