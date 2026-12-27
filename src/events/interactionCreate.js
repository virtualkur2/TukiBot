const { Events, MessageFlags } = require('discord.js');
const log = require('../logger');

/**
 * Tells the user that a command failed, with the call Discord accepts for the
 * current state of the interaction. A failure here is logged, not thrown.
 *
 * @param {import('discord.js').ChatInputCommandInteraction} interaction The failed command.
 * @returns {Promise<void>}
 */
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

/**
 * @type {import('../types').Event}
 */
const interactionCreate = {
  name: Events.InteractionCreate,
  /**
   * Runs the matching command and logs its result and duration.
   * Interactions that are not slash commands are ignored.
   *
   * @param {import('discord.js').Interaction} interaction What Discord sent.
   * @returns {Promise<void>}
   */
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