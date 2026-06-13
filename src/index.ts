import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import dotenv from "dotenv";
import { TelegramManager } from "./telegram-client.js";
import { registerTools } from "./tools/index.js";

dotenv.config();

const API_ID = parseInt(process.env.API_ID || "0");
const API_HASH = process.env.API_HASH || "";
const SESSION_STRING = process.env.SESSION_STRING || "";

if (!API_ID || !API_HASH) {
  console.error("Missing API_ID or API_HASH in .env");
  process.exit(1);
}

if (!SESSION_STRING) {
  console.error("Missing SESSION_STRING in .env. Run: npm run auth");
  process.exit(1);
}

const telegram = new TelegramManager({
  apiId: API_ID,
  apiHash: API_HASH,
  sessionString: SESSION_STRING,
});

const server = new McpServer({
  name: "telegram-mcp",
  version: "1.0.0",
});

registerTools(server, telegram);

async function main() {
  try {
    await telegram.connect();
    const me = await telegram.getMe();
    console.error(`Connected as ${me.firstName} (${me.username || me.id})`);

    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("MCP server running on stdio");
  } catch (error) {
    console.error("Failed to start:", error);
    process.exit(1);
  }
}

main();
