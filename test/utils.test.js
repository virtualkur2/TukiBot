const test = require('node:test');
const assert = require('node:assert');
const { createPicker } = require('../src/utils');

test('hands out every item once before repeating any', () => {
  const items = ['a', 'b', 'c', 'd'];
  const next = createPicker(items);

  for (let round = 0; round < 3; round++) {
    const picked = items.map(() => next());
    assert.deepStrictEqual(picked.sort(), items);
  }
});

test('returns undefined when there is nothing to pick', () => {
  assert.strictEqual(createPicker([])(), undefined);
});
