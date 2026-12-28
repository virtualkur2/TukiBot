import test from 'node:test';
import assert from 'node:assert';
import tracks from '../src/data/salsa.json' with { type: 'json' };
import salsa, { buildCard } from '../src/commands/salsa.js';

/**
 * Lists the links of a card.
 *
 * @param {any} card The card, as Discord receives it.
 * @returns {string[]} The addresses, in order.
 */
function links(card) {
  return [...card.fields[0].value.matchAll(/\]\((https:[^)]+)\)/g)].map(match => match[1]);
}

test('/salsa answers with a card and a line from Tuki', async () => {
  const replies = [];
  await salsa.execute({ reply: async message => replies.push(message) });

  assert.ok(replies[0].content.trim());
  const card = replies[0].embeds[0].toJSON();
  assert.ok(tracks.some(track => track.titulo === card.title && track.artista === card.description));
});

test('a track with its Spotify address links straight to it', () => {
  const [spotify] = links(buildCard({ titulo: 'T', artista: 'A', spotify: '0123456789abcdefABCDEF' }).toJSON());

  assert.strictEqual(spotify, 'https://open.spotify.com/track/0123456789abcdefABCDEF');
});

test('other links search for the title and artist, safely encoded', () => {
  const card = buildCard({ titulo: 'Tú (en vivo)', artista: 'Los & Más' }).toJSON();
  const query = 'T%C3%BA%20%28en%20vivo%29%20Los%20%26%20M%C3%A1s';

  assert.deepStrictEqual(links(card), [
    `https://open.spotify.com/search/${query}`,
    `https://www.youtube.com/results?search_query=${query}`,
  ]);
});

test('every track is complete, listed once and fits in a card', () => {
  const seen = new Set();
  for (const track of tracks) {
    assert.ok(track.titulo?.trim() && track.artista?.trim(), JSON.stringify(track));
    const key = `${track.titulo}|${track.artista}`.toLowerCase();
    assert.ok(!seen.has(key), `${key} appears twice`);
    seen.add(key);
    if (track.spotify) assert.match(track.spotify, /^[A-Za-z0-9]{22}$/, track.titulo);
    assert.ok(buildCard(track).toJSON().fields[0].value.length <= 1024, track.titulo);
  }
});
