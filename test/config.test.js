import test from 'node:test';
import assert from 'node:assert';
import { requireEnv } from '../src/config.js';

test('returns the requested settings, trimmed', () => {
  assert.deepStrictEqual(requireEnv(['A', 'B'], { A: ' 1 ', B: '2' }), { A: '1', B: '2' });
});

test('names every missing or blank setting', () => {
  assert.throws(
    () => requireEnv(['A', 'B', 'C'], { B: '  ', C: '3' }),
    { message: /A, B\b/ },
  );
});
