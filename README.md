# Telegram MCP Server

MCP server for Telegram. Read, search, send, forward messages via AI tools.

## Features

- **List chats** — enumerate conversations, groups, channels
- **Read messages** — fetch message history with pagination
- **Search messages** — full-text search across all chats
- **Send messages** — post to any chat by ID or username
- **Forward messages** — relay between chats
- **User info** — get current authenticated account

## Prerequisites

- Node.js >= 18
- Telegram API credentials ([my.telegram.org](https://my.telegram.org))

## Installation

```bash
npm install
```

## Configuration

Create `.env` from example:

```bash
cp .env.example .env
```

| Variable | Required | Description |
|----------|----------|-------------|
| `API_ID` | Yes | Telegram API ID from my.telegram.org |
| `API_HASH` | Yes | Telegram API hash from my.telegram.org |
| `SESSION_STRING` | Yes | Session string (obtained after auth) |
| `PORT` | No | MCP server port (default: 3000) |

### First-time Auth

```bash
npm run auth
```

Follow prompts:
1. Enter phone number (with country code)
2. Enter auth code from Telegram
3. Enter 2FA password (if enabled)

Session string saved to `.env` automatically.

## Usage

### Build

```bash
npm run build
```

### Start Server

```bash
npm start
```

### Development

```bash
npm run dev
```

## MCP Tools

### `telegram_list_chats`

List all chats (conversations, groups, channels).

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `limit` | number | 100 | Max chats to return |

### `telegram_get_me`

Get current user info (no params).

Returns: `id`, `firstName`, `lastName`, `username`, `phone`

### `telegram_read_messages`

Read messages from a chat.

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `chat_id` | string | required | Chat ID or username (e.g., `@channel`) |
| `limit` | number | 20 | Messages to fetch |
| `offset_id` | number | — | Start from message ID (pagination) |

### `telegram_search_messages`

Search messages across all chats.

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `query` | string | required | Search query |
| `limit` | number | 20 | Max results |

### `telegram_send_message`

Send a message to a chat.

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `chat_id` | string | required | Chat ID or username |
| `text` | string | required | Message text |

### `telegram_forward_message`

Forward a message between chats.

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `to_chat_id` | string | required | Target chat |
| `from_chat_id` | string | required | Source chat |
| `message_id` | number | required | Message ID to forward |

## Architecture

```
src/
├── index.ts              # MCP server entry (stdio transport)
├── auth.ts               # First-time auth helper
├── telegram-client.ts    # Telegram client wrapper
└── tools/
    ├── index.ts          # Tool registry
    ├── list.ts           # list_chats, get_me
    ├── read.ts           # read_messages, search_messages
    └── send.ts           # send_message, forward_message
```

## Dependencies

| Package | Purpose |
|---------|---------|
| `@modelcontextprotocol/sdk` | MCP protocol implementation |
| `telegram` | Telegram client (MTProto) |
| `zod` | Input validation |
| `dotenv` | Environment config |

## Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `build` | `tsc` | Compile TypeScript |
| `start` | `node dist/index.js` | Run production server |
| `auth` | `node dist/auth.js` | First-time Telegram auth |
| `dev` | `tsx src/index.ts` | Run development server |

## Revert Guide

Each feature is a separate commit. Revert any part:

```bash
# Revert send tools
git revert 4a6df76

# Revert read tools
git revert 9c01c40

# Revert list tools
git revert 90e4a43

# Revert MCP entry
git revert 64420c9

# Revert auth helper
git revert 4f9c188

# Revert telegram client
git revert 8382fac
```

## License

MIT
