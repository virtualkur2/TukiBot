const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

function deploy(guilds) {
  return spawnSync(
    process.execPath,
    ['-r', path.join(__dirname, 'helpers/fakeRest.js'), path.join(__dirname, '../src/deploy-commands.js')],
    {
      env: { ...process.env, DISCORD_BOT_TOKEN: 'x', DISCORD_CLIENT_ID: '1', GUILDS: guilds, GIPHY_API_KEY: 'x' },
      encoding: 'utf8',
      timeout: 30000,
    },
  );
}

test('deploy succeeds when every server accepts the commands', () => {
  assert.strictEqual(deploy('good-guild').status, 0);
});

test('deploy fails if any server fails, and still tries the rest', () => {
  const result = deploy('bad-guild,good-guild');

  assert.strictEqual(result.status, 1);
  assert.match(result.stdout, /Successfully reloaded/);
});
