const test = require('node:test');
const assert = require('node:assert');
const { requireEnv } = require('../src/config');

test('returns the requested settings, trimmed', () => {
  assert.deepStrictEqual(requireEnv(['A', 'B'], { A: ' 1 ', B: '2' }), { A: '1', B: '2' });
});

test('names every missing or blank setting', () => {
  assert.throws(
    () => requireEnv(['A', 'B', 'C'], { B: '  ', C: '3' }),
    { message: /A, B\b/ },
  );
});
