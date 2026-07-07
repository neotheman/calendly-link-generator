// Registers the /generate-link slash command with Discord (run once, or whenever EVENT_TYPES changes).
require('dotenv').config();
const { REST, Routes, SlashCommandBuilder } = require('discord.js');
const { EVENT_TYPES } = require('../config');

async function main() {
  const { DISCORD_BOT_TOKEN, DISCORD_CLIENT_ID, DISCORD_GUILD_ID } = process.env;
  if (!DISCORD_BOT_TOKEN || !DISCORD_CLIENT_ID || !DISCORD_GUILD_ID) {
    console.error('Missing DISCORD_BOT_TOKEN, DISCORD_CLIENT_ID, or DISCORD_GUILD_ID in .env');
    process.exit(1);
  }

  const command = new SlashCommandBuilder()
    .setName('generate-link')
    .setDescription('Generate a one-time-use Calendly scheduling link')
    .addStringOption((option) => {
      option.setName('type').setDescription('Which link to generate').setRequired(true);
      for (const eventType of EVENT_TYPES) {
        option.addChoices({ name: eventType.label, value: eventType.key });
      }
      return option;
    });

  const rest = new REST().setToken(DISCORD_BOT_TOKEN);

  await rest.put(Routes.applicationGuildCommands(DISCORD_CLIENT_ID, DISCORD_GUILD_ID), {
    body: [command.toJSON()],
  });

  console.log('Registered /generate-link command.');
}

main();
