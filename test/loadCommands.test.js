const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { loadCommands } = require('../src/loadCommands');

test('loads valid .js commands and skips the rest with a warning', (t) => {
  t.mock.method(console, 'log', () => null);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'commands-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, 'good.js'), 'module.exports = { data: { name: "good" }, execute() {} };');
  fs.writeFileSync(path.join(dir, 'bad.js'), 'module.exports = { data: { name: "bad" } };');
  fs.writeFileSync(path.join(dir, 'notes.txt'), 'not a command');

  const names = loadCommands(dir).map(command => command.data.name);

  assert.deepStrictEqual(names, ['good']);
  assert.strictEqual(console.log.mock.callCount(), 1);
});
