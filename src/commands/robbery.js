import { SlashCommandBuilder, AttachmentBuilder } from 'discord.js';
import path from 'node:path';
import fs from 'node:fs';
import { createPicker } from '../utils/index.js';
const messageNoGif = 'Mielda menol, me caí con los kilos';
const robberyPath = path.join(import.meta.dirname, '../assets/robbery');
const nextGif = createPicker(fs.readdirSync(robberyPath).filter(file => file.endsWith('.gif')));

/**
 * @type {import('../types.js').Command}
 */
const robbery = {
  data: new SlashCommandBuilder()
    .setName('robar')
    .setDescription('Te tiro un quieto, menol')
    .addUserOption(option =>
      option.setName('source')
        .setDescription('Yunta 1'),
    )
    .addUserOption(option =>
      option.setName('target')
        .setDescription('Yunta 2'),
    ),
  /**
   * Posts a random local robbery GIF, naming the users given in the options.
   *
   * @param {import('discord.js').ChatInputCommandInteraction} interaction The slash command received.
   * @returns {Promise<unknown>}
   */
  async execute(interaction) {
    const source = interaction.options.getUser('source');
    const target = interaction.options.getUser('target');
    const robberyImage = nextGif();
    if (!robberyImage) {
      return interaction.reply(messageNoGif);
    }
    // Uploading a large GIF can take longer than the 3 seconds Discord waits.
    await interaction.deferReply();
    const robberyImageURL = path.join(robberyPath, robberyImage);
    const randomRobberyGif = new AttachmentBuilder(robberyImageURL);
    let message = 'Verga el mío, me caí con los kilos!!!';
    if (target && source) {
      message = `${source} trató de robar a ${target} y no pudo, que bolas!!!`;
    }
    if ((target && !source) || (source && !target)) {
      message = `Quieto ${source ?? target} tas robao!!! Mielda menol, salió mal, pira pira!!!`;
    }
    await interaction.editReply({ files: [randomRobberyGif], content: message });
  },
};

export default robbery;
