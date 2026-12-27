const test = require('node:test');
const assert = require('node:assert');
const { DiscordAPIError } = require('discord.js');
const log = require('../src/logger');

/**
 * Collects the lines written to the console during a test.
 *
 * @param {import('node:test').TestContext} t Test context.
 * @param {'log' | 'error'} stream `console` method to replace.
 * @returns {string[]} Filled as lines are written.
 */
function capture(t, stream) {
  const lines = [];
  t.mock.method(console, stream, line => lines.push(line));
  return lines;
}

test('writes one JSON line with severity, time, message and fields', (t) => {
  const lines = capture(t, 'log');

  log.info('Command completed', { command: 'ping', durationMs: 5 });

  const { time, ...entry } = JSON.parse(lines[0]);
  assert.ok(!Number.isNaN(Date.parse(time)));
  assert.deepStrictEqual(entry, {
    severity: 'INFO', message: 'Command completed', command: 'ping', durationMs: 5,
  });
});

test('a Discord error keeps code and status but not the URL or body', (t) => {
  const lines = capture(t, 'error');
  const error = new DiscordAPIError(
    { code: 10062, message: 'Unknown interaction' }, 10062, 404, 'POST',
    'https://discord.com/api/v10/interactions/1/SECRET_TOKEN/callback',
    { files: [], body: { content: 'private text' } },
  );

  log.error('Command failed', { error });

  assert.ok(!lines[0].includes('SECRET_TOKEN'));
  assert.ok(!lines[0].includes('private text'));
  const entry = JSON.parse(lines[0]);
  assert.strictEqual(entry.severity, 'ERROR');
  assert.strictEqual(entry.error.code, 10062);
  assert.strictEqual(entry.error.status, 404);
  assert.match(entry.error.stack, /Unknown interaction/);
});

test('removes URLs and configured secrets from error text', (t) => {
  const lines = capture(t, 'error');
  process.env.GIPHY_API_KEY = 'SECRETKEY123';
  t.after(() => delete process.env.GIPHY_API_KEY);

  log.error('x', { error: new Error('GET https://a.example/?k=1 failed for SECRETKEY123') });

  assert.ok(!lines[0].includes('a.example'));
  assert.ok(!lines[0].includes('SECRETKEY123'));
});
