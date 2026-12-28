import test from 'node:test';
import assert from 'node:assert';
import words from '../src/data/venezolanismos.json' with { type: 'json' };
import { findWord, normalize } from '../src/dictionary.js';
import define from '../src/commands/define.js';

/**
 * Runs `/define` and returns what the bot answered.
 *
 * @param {string} word What the user typed.
 * @returns {Promise<string>} The reply.
 */
async function ask(word) {
  const replies = [];
  await define.execute({
    options: { getString: () => word },
    reply: async content => replies.push(content),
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

test('answers with the word, its definition and an example', async () => {
  const reply = await ask('jeva');
  const entry = findWord('jeva');

  assert.ok(reply.startsWith('**Jeva** *('));
  assert.ok(reply.includes(entry.definicion));
  assert.ok(reply.includes(`Ejemplo: «${entry.ejemplo}»`));
  assert.ok(!reply.includes('Nota:'));
});

test('a demeaning word carries a note', async () => {
  assert.match(await ask('argolla'), /Nota: .*no .*ofender/i);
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
    assert.ok((await ask(entry.palabra)).length <= 2000, entry.palabra);
  }
});

test('the command description says how many words there are', () => {
  const { description } = define.data.toJSON();

  assert.ok(description.includes(` ${words.length} `), description);
});
