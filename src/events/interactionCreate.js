const { Events, MessageFlags } = require('discord.js');
const log = require('../logger');

// Discord accepts a different call depending on what was already sent.
async function sendError(interaction) {
  const content = 'Mielda menol, no entendí el beta!';
  try {
    if (interaction.replied) {
      await interaction.followUp({ content, flags: MessageFlags.Ephemeral });
    }
    else if (interaction.deferred) {
      await interaction.editReply({ content });
    }
    else {
      await interaction.reply({ content, flags: MessageFlags.Ephemeral });
    }
  }
  catch (error) {
    log.error('Could not send the error reply', { guildId: interaction.guildId, error });
  }
}

const interactionCreate = {
  name: Events.InteractionCreate,
  async execute(interaction) {
    if (!interaction.isChatInputCommand()) {
      return;
    }
    const command = interaction.client.commands.get(interaction.commandName);
    if (!command) {
      log.error('Unknown command', { command: interaction.commandName, guildId: interaction.guildId });
      return;
    }
    const started = Date.now();
    const context = () => ({
      command: interaction.commandName,
      guildId: interaction.guildId,
      durationMs: Date.now() - started,
    });
    try {
      await command.execute(interaction);
      log.info('Command completed', context());
    }
    catch (error) {
      log.error('Command failed', { ...context(), error });
      await sendError(interaction);
    }
  },
};

module.exports = interactionCreate;