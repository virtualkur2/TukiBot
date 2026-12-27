const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

/**
 * Runs the deploy script with the upload to Discord faked.
 *
 * @param {string} guilds Value of the GUILDS setting.
 * @returns {import('node:child_process').SpawnSyncReturns<string>} Exit status and output.
 */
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
