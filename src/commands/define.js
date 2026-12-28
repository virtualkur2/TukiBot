import { EmbedBuilder, SlashCommandBuilder } from 'discord.js';
import { findWord, wordCount } from '../dictionary.js';
import { createPicker } from '../utils/index.js';

const NOTE = 'Recogemos la palabra tal como se usa en la calle. ' +
  'No pretendemos ofender ni menospreciar a nadie.';
const YELLOW = 0xf2c200;
const RED = 0xc0392b;

const nextIntro = createPicker([
  'Pendiente ahí, menol:',
  'Anota ahí:',
  'Te la explico, mi pana:',
  'Esa me la sé:',
  'Párame bolas:',
  'Oído al tambor:',
]);

const nextNotFound = createPicker([
  'Épale, menol, esa palabra no la cargo en la libreta. Pregunta otra, pues.',
  'Coño, el mío, me dejaste en el sitio. Esa no me la sé.',
  '¿Qué es eso, mi pana? Aquí en el barrio nadie habla así.',
  'Tas inventando, menol. Esa vaina no existe en mi diccionario.',
  'Ni idea, convive. Pregúntale al pure de la bodega.',
  'Bájale dos, que esa palabra no me ha llegado todavía.',
]);

/**
 * Lays out a dictionary entry as a Discord card (an "embed").
 *
 * @param {import('../dictionary.js').Entry} entry Entry to show.
 * @returns {EmbedBuilder} The card.
 */
function buildCard({ palabra, tipo, definicion, ejemplo, despectivo }) {
  const card = new EmbedBuilder()
    .setColor(despectivo ? RED : YELLOW)
    .setTitle(palabra[0].toUpperCase() + palabra.slice(1))
    .setDescription(`*${tipo}*\n\n${definicion}`)
    .addFields({ name: 'Así se usa', value: `«${ejemplo}»` })
    .setFooter({ text: `El diccionario de Tuki · ${wordCount} palabras` });
  if (despectivo) card.addFields({ name: 'Nota', value: NOTE });
  return card;
}

/**
 * @type {import('../types.js').Command}
 */
const define = {
  data: new SlashCommandBuilder()
    .setName('define')
    .setDescription(`¿Tas perdido, menol? Me sé ${wordCount} palabras de la calle`)
    .addStringOption(option =>
      option.setName('palabra')
        .setDescription('Una sola palabra')
        .setRequired(true)
        .setMaxLength(50),
    ),
  /**
   * Answers with a card defining the word, or with a street phrase if it is
   * not in the dictionary. What the user typed is never repeated back.
   *
   * @param {import('discord.js').ChatInputCommandInteraction} interaction The slash command received.
   * @returns {Promise<unknown>}
   */
  async execute(interaction) {
    const word = interaction.options.getString('palabra').trim();
    if (/\s/.test(word)) {
      return interaction.reply('Una sola palabra, menol. Tampoco es un discurso.');
    }
    const entry = findWord(word);
    if (!entry) {
      return interaction.reply(nextNotFound());
    }
    return interaction.reply({ content: nextIntro(), embeds: [buildCard(entry)] });
  },
};

export default define;
