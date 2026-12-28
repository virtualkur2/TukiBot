import words from './data/venezolanismos.json' with { type: 'json' };

/**
 * One definition in `data/venezolanismos.json`.
 *
 * @typedef {object} Entry
 * @property {string} palabra The word, in lower case.
 * @property {string} tipo Kind of word, such as "adjetivo".
 * @property {string} definicion What it means.
 * @property {string} ejemplo A sentence that uses it.
 * @property {string[]} [variantes] Other forms that find the same entry.
 * @property {boolean} [despectivo] Whether it demeans a group, and needs a note.
 */

/**
 * Puts a word in the form used to compare it: no capitals, accents or
 * surrounding spaces. The `ñ` is a letter of its own, so it is kept.
 *
 * @param {string} word Word as typed.
 * @returns {string} The comparable form.
 */
export function normalize(word) {
  return word
    .trim()
    .toLowerCase()
    // Phone keyboards type a curly apostrophe.
    .replaceAll('’', '\'')
    // Splits "á" into "a" and its accent, to drop every accent but the one in "ñ".
    .normalize('NFD')
    .replace(/[\u0300-\u0302\u0304-\u036f]/g, '')
    .normalize('NFC');
}

/** @type {Map<string, Entry>} */
const index = new Map();
for (const entry of words) {
  for (const form of [entry.palabra, ...entry.variantes ?? []]) {
    index.set(normalize(form), entry);
  }
}

/** How many words the dictionary defines, not counting their variants. */
export const wordCount = words.length;

/**
 * Looks a word up in the dictionary.
 *
 * @param {string} word Word as typed.
 * @returns {Entry | undefined} Its entry, or `undefined` if it is not there.
 */
export function findWord(word) {
  return index.get(normalize(word));
}
