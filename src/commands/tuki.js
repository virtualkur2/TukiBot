import { SlashCommandBuilder } from 'discord.js';
import { createPicker } from '../utils/index.js';

const saludos = [
  'Háblame',
  'Dígalo',
  'QLQ',
  'Pilas',
  'Pendiente',
  'Activo',
  'Llégate',
  'Tas claro',
  'Oído',
  'Épale',
  'Suéltalo',
  'Qué pasa',
  'Plomo',
];
const nextSaludo = createPicker(saludos);

/**
 * @type {import('../types.js').Command}
 */
const tuki = {
  data: new SlashCommandBuilder()
    .setName('tuki')
    .setDescription('Háblame, diablo'),
  /**
   * Greets the user, without repeating a greeting until all have been used.
   *
   * @param {import('discord.js').ChatInputCommandInteraction} interaction The slash command received.
   * @returns {Promise<void>}
   */
  async execute(interaction) {
    const saludo = nextSaludo();
    await interaction.reply(`${saludo} ${interaction.user}`);
  },
};

export default tuki;