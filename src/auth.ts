import dotenv from "dotenv";
import { TelegramManager } from "./telegram-client.js";
import fs from "fs";
import path from "path";

dotenv.config();

const API_ID = parseInt(process.env.API_ID || "0");
const API_HASH = process.env.API_HASH || "";

if (!API_ID || !API_HASH) {
  console.error("Set API_ID and API_HASH in .env first");
  console.error("1. Go to https://my.telegram.org");
  console.error("2. Login with phone number");
  console.error("3. Create app → get api_id + api_hash");
  console.error("4. Add to .env");
  process.exit(1);
}

async function main() {
  console.log("Telegram Auth Helper");
  console.log("===================");
  console.log("You'll need:");
  console.log("- Your phone number (with country code)");
  console.log("- The auth code sent to your Telegram");
  console.log("- 2FA password (if enabled)");
  console.log("");

  const telegram = new TelegramManager({
    apiId: API_ID,
    apiHash: API_HASH,
  });

  await telegram.connect();
  const sessionString = await telegram.startAuth();
  await telegram.disconnect();

  console.log("");
  console.log("Auth successful!");
  console.log("");
  console.log("Add this to your .env file:");
  console.log(`SESSION_STRING=${sessionString}`);

  // Optionally save to .env
  const envPath = path.resolve(process.cwd(), ".env");
  if (fs.existsSync(envPath)) {
    let env = fs.readFileSync(envPath, "utf-8");
    if (env.includes("SESSION_STRING=")) {
      env = env.replace(/SESSION_STRING=.*/, `SESSION_STRING=${sessionString}`);
    } else {
      env += `\nSESSION_STRING=${sessionString}`;
    }
    fs.writeFileSync(envPath, env);
    console.log("");
    console.log("Session saved to .env");
  }
}

main().catch(console.error);
