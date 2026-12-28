import test from 'node:test';
import assert from 'node:assert';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

test('a failed login is logged and exits with status 1', () => {
  const result = spawnSync(
    process.execPath,
    ['--import', import.meta.resolve('./helpers/failLogin.js'), path.join(import.meta.dirname, '../src/index.js')],
    {
      env: { ...process.env, DISCORD_BOT_TOKEN: 'x', GIPHY_API_KEY: 'x' },
      encoding: 'utf8',
      timeout: 30000,
    },
  );

  assert.strictEqual(result.status, 1);
  assert.match(result.stderr, /Login failed/);
});
