const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

test('a failed login is logged and exits with status 1', () => {
  const result = spawnSync(
    process.execPath,
    ['-r', path.join(__dirname, 'helpers/failLogin.js'), path.join(__dirname, '../src/index.js')],
    {
      env: { ...process.env, DISCORD_BOT_TOKEN: 'x', GIPHY_API_KEY: 'x' },
      encoding: 'utf8',
      timeout: 30000,
    },
  );

  assert.strictEqual(result.status, 1);
  assert.match(result.stderr, /Login failed/);
});
