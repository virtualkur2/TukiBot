import { EmbedBuilder, SlashCommandBuilder } from 'discord.js';
import tracks from '../data/salsa.json' with { type: 'json' };
import { createPicker } from '../utils/index.js';

/**
 * One song in `data/salsa.json`.
 *
 * @typedef {object} Track
 * @property {string} titulo Name of the song.
 * @property {string} artista Who plays it.
 * @property {string} [spotify] Spotify track ID, if known.
 */

const GREEN = 0x1db954;

const nextTrack = createPicker(tracks);
const nextIntro = createPicker([
  'Súbele volumen, chofer:',
  'Pa\' la camionetica:',
  '¡Sabor, menol!',
  'Esta suena en toda la Baralt:',
  'Agárrate del tubo que viene esta:',
  'Déjala correr, mi pana:',
  'Escúchala, chamita:',
  'Ja, weno:',
  'Vacílate esta pues:',
]);

/**
 * Encodes text for a link inside Discord markdown, where a `)` would end it.
 *
 * @param {string} text Text to encode.
 * @returns {string} The encoded text.
 */
function encode(text) {
  return encodeURIComponent(text).replaceAll('(', '%28').replaceAll(')', '%29');
}

/**
 * Lays out a song as a card with links to hear it. Without a Spotify ID, and
 * always for YouTube, the link is a search, which cannot go stale.
 *
 * @param {Track} track Song to show.
 * @returns {EmbedBuilder} The card.
 */
export function buildCard({ titulo, artista, spotify }) {
  const query = encode(`${titulo} ${artista}`);
  const spotifyLink = spotify ?
    `[Escúchala en Spotify](https://open.spotify.com/track/${spotify})` :
    `[Búscala en Spotify](https://open.spotify.com/search/${query})`;
  const youtubeLink = `[Búscala en YouTube](https://www.youtube.com/results?search_query=${query})`;
  return new EmbedBuilder()
    .setColor(GREEN)
    .setTitle(titulo)
    .setDescription(artista)
    .addFields({ name: 'Dale play', value: `${spotifyLink}\n${youtubeLink}` });
}

/**
 * @type {import('../types.js').Command}
 */
const salsa = {
  data: new SlashCommandBuilder()
    .setName('salsa')
    .setDescription('Una salsa de camionetica, al azar'),
  /**
   * Suggests a random song, without repeating until all have been suggested.
   *
   * @param {import('discord.js').ChatInputCommandInteraction} interaction The slash command received.
   * @returns {Promise<void>}
   */
  async execute(interaction) {
    await interaction.reply({ content: nextIntro(), embeds: [buildCard(nextTrack())] });
  },
};

export default salsa;
