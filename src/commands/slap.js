import { SlashCommandBuilder, AttachmentBuilder } from 'discord.js';
import giphyClient from '../giphyClient.js';
import * as log from '../logger.js';
const slapGifs = { q: 'slap', limit: 100 };

/**
 * @type {import('../types.js').Command}
 */
const slap = {
  data: new SlashCommandBuilder()
    .setName('cachetada')
    .setDescription('Sisa!')
    .addUserOption(option =>
      option.setName('source')
        .setDescription('Yunta 1'),
    )
    .addUserOption(option =>
      option.setName('target')
        .setDescription('Yunta 2'),
    ),
  /**
   * Posts a random slap GIF from Giphy, naming the users given in the options.
   *
   * @param {import('discord.js').ChatInputCommandInteraction} interaction The slash command received.
   * @returns {Promise<unknown>}
   */
  async execute(interaction) {
    // Giphy can take longer than the 3 seconds Discord waits for an answer.
    await interaction.deferReply();
    const slaps = await giphyClient.search('gifs', slapGifs);
    const totalSlaps = slaps.data.length;
    if (!totalSlaps) {
      log.warn('Giphy returned no results', { command: 'cachetada' });
      return interaction.editReply('Mielda menol, no conseguí ni una cachetada.');
    }
    const randomIndex = Math.floor(Math.random() * totalSlaps);
    const randomGif = new AttachmentBuilder(slaps.data[randomIndex].images.fixed_height.url);
    const source = interaction.options.getUser('source');
    const target = interaction.options.getUser('target');
    let message = 'Ja weno!';
    if (source && target) {
      message = `Mielda ${target}, tremenda cachetada te sampó ${source}.`;
    }
    if (source && !target) {
      message = `Agarra ahí ${source}, sóbese...`;
    }
    if (!source && target) {
      message = `Agarra ahí ${target}, sóbese...`;
    }
    await interaction.editReply({ files: [randomGif], content: message });
  },
};

export default slap;
