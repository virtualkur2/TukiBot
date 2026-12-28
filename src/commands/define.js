import { SlashCommandBuilder } from 'discord.js';
import { findWord, wordCount } from '../dictionary.js';
import { createPicker } from '../utils/index.js';

const NOTE = 'Nota: recogemos la palabra tal como se usa en la calle. ' +
  'No pretendemos ofender ni menospreciar a nadie.';

const nextNotFound = createPicker([
  'Épale, menol, esa palabra no la cargo en la libreta. Pregunta otra, pues.',
  'Coño, el mío, me dejaste en el sitio. Esa no me la sé.',
  '¿Qué es eso, mi pana? Aquí en el barrio nadie habla así.',
  'Tas inventando, menol. Esa vaina no existe en mi diccionario.',
  'Ni idea, convive. Pregúntale al pure de la bodega.',
  'Bájale dos, que esa palabra no me ha llegado todavía.',
]);

/**
 * Lays out a dictionary entry as a Discord message.
 *
 * @param {import('../dictionary.js').Entry} entry Entry to show.
 * @returns {string} The message, in Discord markdown.
 */
function format({ palabra, tipo, definicion, ejemplo, despectivo }) {
  const title = palabra[0].toUpperCase() + palabra.slice(1);
  const lines = [`**${title}** *(${tipo})*`, definicion, `*Ejemplo: «${ejemplo}»*`];
  if (despectivo) lines.push('', NOTE);
  return lines.join('\n');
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
   * Answers with the definition of a word, or with a street phrase if it is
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
    return interaction.reply(entry ? format(entry) : nextNotFound());
  },
};

export default define;
