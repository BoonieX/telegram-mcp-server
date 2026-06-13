import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions";
import readline from "readline";

export interface TelegramConfig {
  apiId: number;
  apiHash: string;
  sessionString?: string;
}

export class TelegramManager {
  private client: TelegramClient;
  private session: StringSession;

  constructor(config: TelegramConfig) {
    this.session = new StringSession(config.sessionString || "");
    this.client = new TelegramClient(this.session, config.apiId, config.apiHash, {
      connectionRetries: 5,
    });
  }

  async connect(): Promise<void> {
    await this.client.connect();
  }

  async disconnect(): Promise<void> {
    await this.client.disconnect();
  }

  async startAuth(): Promise<string> {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    await this.client.start({
      phoneNumber: async () =>
        new Promise((resolve) =>
          rl.question("Phone number: ", resolve)
        ),
      password: async () =>
        new Promise((resolve) =>
          rl.question("Password (2FA): ", resolve)
        ),
      phoneCode: async () =>
        new Promise((resolve) =>
          rl.question("Auth code: ", resolve)
        ),
      onError: (err) => console.log("Auth error:", err),
    });

    rl.close();
    return this.session.save();
  }

  async getMe() {
    return this.client.getMe();
  }

  async getChats(limit = 100) {
    const dialogs = await this.client.getDialogs({ limit });
    return dialogs.map((dialog) => ({
      id: dialog.id?.toString(),
      name: dialog.name || "Unknown",
      type: dialog.isChannel ? "channel" : dialog.isGroup ? "group" : "private",
      lastMessage: dialog.message?.message || "",
      lastDate: dialog.date ? new Date(dialog.date * 1000).toISOString() : null,
    }));
  }

  async getMessages(chatId: string, limit = 20, offsetId?: number) {
    const entity = await this.client.getEntity(chatId);
    const messages = await this.client.getMessages(entity, {
      limit,
      offsetId,
    });

    return messages.map((msg) => ({
      id: msg.id,
      text: msg.message || "",
      date: msg.date ? new Date(msg.date * 1000).toISOString() : null,
      fromId: msg.senderId?.toString(),
      replyTo: msg.replyToMsgId,
    }));
  }

  async searchMessages(query: string, limit = 20) {
    const result = await this.client.getMessages(undefined, {
      limit,
      search: query,
    });

    return result.map((msg) => ({
      id: msg.id,
      text: msg.message || "",
      date: msg.date ? new Date(msg.date * 1000).toISOString() : null,
      chatId: msg.chatId?.toString(),
    }));
  }

  async sendMessage(chatId: string, text: string) {
    const entity = await this.client.getEntity(chatId);
    const result = await this.client.sendMessage(entity, { message: text });
    return {
      id: result.id,
      text: result.message,
      date: result.date ? new Date(result.date * 1000).toISOString() : null,
    };
  }

  async forwardMessage(chatId: string, fromChatId: string, messageId: number) {
    const toEntity = await this.client.getEntity(chatId);
    const fromEntity = await this.client.getEntity(fromChatId);
    const result = await this.client.forwardMessages(toEntity, {
      messages: [messageId],
      fromPeer: fromEntity,
    });
    return result;
  }
}
