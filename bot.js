require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');
const { generateSingleUseLink, CalendlyError, EVENT_TYPES } = require('./lib/calendly');

const { DISCORD_BOT_TOKEN, DISCORD_ADMIN_ROLE_NAME = 'Admin' } = process.env;

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once('ready', () => {
  console.log(`Bot logged in as ${client.user.tag}`);
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  if (interaction.commandName !== 'generate-link') return;

  const hasRole = interaction.member.roles.cache.some((r) => r.name === DISCORD_ADMIN_ROLE_NAME);
  if (!hasRole) {
    return interaction.reply({ content: `You need the "${DISCORD_ADMIN_ROLE_NAME}" role to use this.`, ephemeral: true });
  }

  const key = interaction.options.getString('type');
  const label = EVENT_TYPES.find((e) => e.key === key)?.label || key;

  await interaction.deferReply({ ephemeral: true });

  try {
    const url = await generateSingleUseLink(key);
    await interaction.editReply(`**${label}**\n${url}`);
  } catch (err) {
    const message = err instanceof CalendlyError ? err.message : 'Something went wrong generating the link.';
    await interaction.editReply(`Error: ${message}`);
  }
});

client.login(DISCORD_BOT_TOKEN);
