const test = require('node:test');
const assert = require('node:assert');
const { inspect } = require('node:util');

const FAKE_KEY = 'FAKEKEY1234567890';
process.env.GIPHY_API_KEY = FAKE_KEY;
const giphyClient = require('../src/giphyClient');

test('a failed search does not expose the API key', async (t) => {
  t.mock.method(global, 'fetch', async () => ({
    ok: false,
    status: 403,
    statusText: 'Forbidden',
    json: async () => ({ meta: { msg: 'Forbidden' } }),
  }));

  await assert.rejects(giphyClient.search('gifs', { q: 'slap' }), (error) => {
    // inspect() is what console.error prints
    assert.ok(!inspect(error).includes(FAKE_KEY), 'the error contains the API key');
    assert.match(error.message, /403/);
    return true;
  });
});
