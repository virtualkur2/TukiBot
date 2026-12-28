import { EmbedBuilder, SlashCommandBuilder } from 'discord.js';
import { findByPrefix, findWord, showable, wordCount } from '../dictionary.js';
import { createPicker, shuffle } from '../utils/index.js';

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

// The most suggestions, and the longest text for each, that Discord accepts.
const MAX_SUGGESTIONS = 25;
const MAX_SUGGESTION_LENGTH = 100;

const nextWord = createPicker(showable);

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
 * Turns an entry into a suggestion: the word and the start of its meaning.
 *
 * @param {import('../dictionary.js').Entry} entry Entry to offer.
 * @returns {{ name: string, value: string }} What Discord shows, and what it sends back.
 */
function toSuggestion({ palabra, definicion }) {
  const name = `${palabra} · ${definicion}`;
  return {
    name: name.length > MAX_SUGGESTION_LENGTH ? `${name.slice(0, MAX_SUGGESTION_LENGTH - 1)}…` : name,
    value: palabra,
  };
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
        .setDescription('Una sola palabra. Déjala vacía para una al azar')
        .setRequired(false)
        .setAutocomplete(true)
        .setMaxLength(50),
    ),
  /**
   * Answers with a card defining the word, or with a street phrase if it is
   * not in the dictionary. Without a word, it shows a random one. What the
   * user typed is never repeated back.
   *
   * @param {import('discord.js').ChatInputCommandInteraction} interaction The slash command received.
   * @returns {Promise<unknown>}
   */
  async execute(interaction) {
    const word = interaction.options.getString('palabra')?.trim();
    if (/\s/.test(word)) {
      return interaction.reply('Una sola palabra, menol. Tampoco es un discurso.');
    }
    const entry = word ? findWord(word) : nextWord();
    if (!entry) {
      return interaction.reply(nextNotFound());
    }
    return interaction.reply({ content: nextIntro(), embeds: [buildCard(entry)] });
  },
  /**
   * Suggests words while the user types. With nothing typed, the suggestions
   * are random.
   *
   * @param {import('discord.js').AutocompleteInteraction} interaction What is being typed.
   * @returns {Promise<void>}
   */
  async autocomplete(interaction) {
    const typed = interaction.options.getFocused().trim();
    const entries = typed ? findByPrefix(typed) : shuffle(showable);
    await interaction.respond(entries.slice(0, MAX_SUGGESTIONS).map(toSuggestion));
  },
};

export default define;
