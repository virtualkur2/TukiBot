import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadCommands } from '../src/loadCommands.js';

test('loads valid .js commands and skips the rest with a warning', async (t) => {
  t.mock.method(console, 'log', () => null);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'commands-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  // Without this, Node would not treat the files here as ES modules.
  fs.writeFileSync(path.join(dir, 'package.json'), '{ "type": "module" }');
  fs.writeFileSync(path.join(dir, 'good.js'), 'export default { data: { name: "good" }, execute() {} };');
  fs.writeFileSync(path.join(dir, 'bad.js'), 'export default { data: { name: "bad" } };');
  fs.writeFileSync(path.join(dir, 'no-default.js'), 'export const data = { name: "no-default" };');
  fs.writeFileSync(path.join(dir, 'notes.txt'), 'not a command');

  const names = (await loadCommands(dir)).map(command => command.data.name);

  assert.deepStrictEqual(names, ['good']);
  assert.strictEqual(console.log.mock.callCount(), 2);
});
