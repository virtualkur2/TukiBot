import test from 'node:test';
import assert from 'node:assert';
import words from '../src/data/venezolanismos.json' with { type: 'json' };
import { findWord, normalize } from '../src/dictionary.js';
import define from '../src/commands/define.js';

/**
 * Runs `/define` and returns what the bot answered.
 *
 * @param {string} word What the user typed.
 * @returns {Promise<any>} The reply: a string, or a message with a card.
 */
async function ask(word) {
  const replies = [];
  await define.execute({
    options: { getString: () => word },
    reply: async message => replies.push(message),
  });
  assert.strictEqual(replies.length, 1);
  return replies[0];
}

test('finds a word whatever its capitals, accents or surrounding spaces', () => {
  for (const typed of ['chévere', 'CHEVERE', '  Chévere ']) {
    assert.strictEqual(findWord(typed)?.palabra, 'chévere', typed);
  }
});

test('keeps ñ apart from n', () => {
  assert.strictEqual(findWord('ñapa')?.palabra, 'ñapa');
  assert.strictEqual(findWord('napa'), undefined);
});

test('finds a word by its variants and with a phone apostrophe', () => {
  assert.strictEqual(findWord('chama')?.palabra, 'chamo');
  assert.strictEqual(findWord('na’guara')?.palabra, 'na\'guara');
});

/**
 * Runs `/define` for a word that exists and returns its card.
 *
 * @param {string} word What the user typed.
 * @returns {Promise<any>} The card, as Discord receives it.
 */
async function card(word) {
  return (await ask(word)).embeds[0].toJSON();
}

test('answers with a card: word, kind, definition, example and word count', async () => {
  const shown = await card('jeva');
  const entry = findWord('jeva');

  assert.strictEqual(shown.title, 'Jeva');
  assert.strictEqual(shown.description, `*${entry.tipo}*\n\n${entry.definicion}`);
  assert.deepStrictEqual(shown.fields, [{ name: 'Así se usa', value: `«${entry.ejemplo}»` }]);
  assert.strictEqual(shown.footer.text, `El diccionario de Tuki · ${words.length} palabras`);
});

test('a line from Tuki goes above the card', async () => {
  assert.ok((await ask('jeva')).content.trim());
});

test('a demeaning word has a note and another colour', async () => {
  const demeaning = await card('argolla');

  assert.match(demeaning.fields.at(-1).value, /no .*ofender/i);
  assert.notStrictEqual(demeaning.color, (await card('jeva')).color);
});

test('an unknown word gets a street phrase that does not repeat what was typed', async () => {
  const reply = await ask('@everyone');

  assert.ok(reply);
  assert.ok(!reply.includes('@everyone'));
  assert.ok(!reply.includes('**'));
});

test('more than one word is rejected', async () => {
  assert.match(await ask('chamo chévere'), /una sola palabra/i);
});

test('every entry is complete, fits in a message and can be found', async () => {
  const seen = new Set();
  for (const entry of words) {
    for (const field of ['palabra', 'tipo', 'definicion', 'ejemplo']) {
      assert.ok(entry[field]?.trim(), `${entry.palabra}: missing ${field}`);
    }
    for (const form of [entry.palabra, ...entry.variantes ?? []]) {
      const key = normalize(form);
      assert.ok(!seen.has(key), `${form} appears twice`);
      assert.ok(!/\s/.test(key), `${form} is not a single word`);
      seen.add(key);
    }
    const shown = await card(entry.palabra);
    // Discord's limits for a card.
    assert.ok(shown.description.length <= 4096, entry.palabra);
    assert.ok(shown.fields.every(field => field.value.length <= 1024), entry.palabra);
  }
});

test('the command description says how many words there are', () => {
  const { description } = define.data.toJSON();

  assert.ok(description.includes(` ${words.length} `), description);
});
