const { SlashCommandBuilder } = require('discord.js');

/**
 * @type {import('../types').Command}
 */
const ping = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Ja weno'),
  /**
   * Replies at once, to check that the bot is alive.
   *
   * @param {import('discord.js').ChatInputCommandInteraction} interaction The slash command received.
   * @returns {Promise<void>}
   */
  async execute(interaction) {
    await interaction.reply('Ay vaaaale, este quiere pinga.');
  },
};

module.exports = ping;
