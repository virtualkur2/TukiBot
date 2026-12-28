import { Events, MessageFlags } from 'discord.js';
import * as log from '../logger.js';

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
 * Asks a command for its suggestions. These arrive as the user types, so only
 * failures are logged.
 *
 * @param {import('discord.js').AutocompleteInteraction} interaction What is being typed.
 * @returns {Promise<void>}
 */
async function suggest(interaction) {
  const command = interaction.client.commands.get(interaction.commandName);
  try {
    await command?.autocomplete?.(interaction);
  }
  catch (error) {
    log.error('Suggestions failed', { command: interaction.commandName, guildId: interaction.guildId, error });
  }
}

/**
 * @type {import('../types.js').Event}
 */
const interactionCreate = {
  name: Events.InteractionCreate,
  /**
   * Runs the matching command and logs its result and duration.
   * It also passes on requests for suggestions while the user types. Other
   * interactions are ignored.
   *
   * @param {import('discord.js').Interaction} interaction What Discord sent.
   * @returns {Promise<void>}
   */
  async execute(interaction) {
    if (interaction.isAutocomplete?.()) {
      await suggest(interaction);
      return;
    }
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

export default interactionCreate;