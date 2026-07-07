# Calendly One-Time-Use Link Generator

Generates single-use Calendly scheduling links on demand, using Calendly's
native single-use link feature (`max_event_count: 1`) — not a custom
workaround. Ships with:

- A small web UI, gated by a shared API key, for generating links by hand.
- A Discord bot exposing a `/generate-link` slash command, gated by a Discord role.
- A plain HTTP API any other service (in any language) can call — see [INTEGRATION.md](INTEGRATION.md).

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and fill in:
   - `CALENDLY_PAT` — a Calendly Personal Access Token (Settings → Integrations → API and Webhooks). Requires a paid Calendly plan (Standard+).
   - `API_KEY` — any strong random string, used to authenticate requests to this service.
   - Discord fields, only if you're running the bot (see below).
3. Copy `config.example.js` to `config.js` and add your event types. Run `node scripts/list-event-types.js` after setting `CALENDLY_PAT` to list your Calendly event types and their URIs.

## Running the web tool

```
npm run dev
```
Visit `http://localhost:3000`, enter the `API_KEY` value as the passcode.

## Running the Discord bot

1. Create a Discord Application + Bot at discord.com/developers/applications.
2. Add its token/IDs to `.env` (`DISCORD_BOT_TOKEN`, `DISCORD_CLIENT_ID`, `DISCORD_GUILD_ID`).
3. Register the slash command: `npm run register-commands`
4. Start it: `npm run bot`

On Windows, `Start Bot.bat` / `Stop Bot.bat` / `Restart Bot.bat` are provided
for running the bot without a terminal.

## Integrating with another bot/service

See [INTEGRATION.md](INTEGRATION.md) for the HTTP API contract and an example
Go client.
