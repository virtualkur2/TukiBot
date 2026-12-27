const { SlashCommandBuilder } = require('discord.js');
const { createPicker } = require('../utils');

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

const tuki = {
  data: new SlashCommandBuilder()
    .setName('tuki')
    .setDescription('Háblame, diablo'),
  async execute(interaction) {
    const saludo = nextSaludo();
    await interaction.reply(`${saludo} ${interaction.user}`);
  },
};

module.exports = tuki;