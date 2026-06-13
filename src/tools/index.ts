import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { TelegramManager } from "../telegram-client.js";
import { registerReadTools } from "./read.js";
import { registerSendTools } from "./send.js";
import { registerListTools } from "./list.js";

export function registerTools(server: McpServer, telegram: TelegramManager) {
  registerReadTools(server, telegram);
  registerSendTools(server, telegram);
  registerListTools(server, telegram);
}
