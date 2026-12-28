import test from 'node:test';
import assert from 'node:assert';

import giphyClient from '../src/giphyClient.js';
import slap from '../src/commands/slap.js';
import robbery from '../src/commands/robbery.js';
import interactionCreate from '../src/events/interactionCreate.js';

/**
 * Builds a stand-in interaction that records the calls made to Discord.
 *
 * @param {string[]} calls Receives the name of each call, in order.
 * @param {{ deferred?: boolean, replied?: boolean }} [state] What was already sent.
 * @returns {any} The stand-in.
 */
function fakeInteraction(calls, state = {}) {
  const record = name => async () => calls.push(name);
  return {
    deferred: false,
    replied: false,
    ...state,
    options: { getUser: () => null },
    reply: record('reply'),
    deferReply: record('deferReply'),
    editReply: record('editReply'),
    followUp: record('followUp'),
  };
}

test('/cachetada defers before asking Giphy', async (t) => {
  const calls = [];
  t.mock.method(giphyClient, 'search', async () => {
    calls.push('search');
    return { data: [{ images: { fixed_height: { url: 'https://example.com/a.gif' } } }] };
  });

  await slap.execute(fakeInteraction(calls));

  assert.deepStrictEqual(calls, ['deferReply', 'search', 'editReply']);
});

test('/cachetada answers when Giphy has no results', async (t) => {
  const calls = [];
  t.mock.method(giphyClient, 'search', async () => ({ data: [] }));

  await slap.execute(fakeInteraction(calls));

  assert.deepStrictEqual(calls, ['deferReply', 'editReply']);
});

test('/robar defers before uploading the GIF', async () => {
  const calls = [];

  await robbery.execute(fakeInteraction(calls));

  assert.deepStrictEqual(calls, ['deferReply', 'editReply']);
});

/**
 * Sends the event handler a command that throws.
 *
 * @param {import('node:test').TestContext} t Test context, used to silence the logs.
 * @param {{ deferred?: boolean, replied?: boolean }} state What was already sent.
 * @param {object} [overrides] Properties that replace those of the stand-in.
 * @returns {Promise<string[]>} The calls made to Discord.
 */
async function runFailingCommand(t, state, overrides = {}) {
  t.mock.method(console, 'log', () => null);
  t.mock.method(console, 'error', () => null);
  const calls = [];
  const command = { execute: async () => { throw new Error('boom'); } };
  await interactionCreate.execute({
    ...fakeInteraction(calls, state),
    isChatInputCommand: () => true,
    commandName: 'x',
    client: { commands: new Map([['x', command]]) },
    ...overrides,
  });
  return calls;
}

test('error before any answer: replies', async (t) => {
  assert.deepStrictEqual(await runFailingCommand(t, {}), ['reply']);
});

test('error after deferring: edits the pending reply', async (t) => {
  assert.deepStrictEqual(await runFailingCommand(t, { deferred: true }), ['editReply']);
});

test('error after replying: sends a follow-up', async (t) => {
  assert.deepStrictEqual(await runFailingCommand(t, { replied: true }), ['followUp']);
});

test('a failing error message does not throw', async (t) => {
  await runFailingCommand(t, {}, {
    reply: async () => { throw new Error('Unknown interaction'); },
  });
});

test('each command is logged with its server, result and duration, without the user', async (t) => {
  const lines = [];
  t.mock.method(console, 'log', line => lines.push(line));
  const command = { execute: async () => null };

  await interactionCreate.execute({
    ...fakeInteraction([]),
    isChatInputCommand: () => true,
    commandName: 'x',
    guildId: '42',
    user: { id: '999' },
    client: { commands: new Map([['x', command]]) },
  });

  assert.strictEqual(lines.length, 1);
  const { time, durationMs, ...entry } = JSON.parse(lines[0]);
  assert.ok(time);
  assert.strictEqual(typeof durationMs, 'number');
  assert.deepStrictEqual(entry, {
    severity: 'INFO', message: 'Command completed', command: 'x', guildId: '42',
  });
});

/**
 * Builds a stand-in for the request Discord sends while the user types.
 *
 * @param {object} command The command being typed.
 * @returns {any} The stand-in.
 */
function fakeAutocomplete(command) {
  return {
    isChatInputCommand: () => false,
    isAutocomplete: () => true,
    commandName: 'x',
    client: { commands: new Map([['x', command]]) },
  };
}

test('suggestions are asked of the command', async () => {
  const calls = [];

  await interactionCreate.execute(fakeAutocomplete({ autocomplete: async () => calls.push('autocomplete') }));

  assert.deepStrictEqual(calls, ['autocomplete']);
});

test('failing suggestions are logged, not thrown', async (t) => {
  t.mock.method(console, 'error', () => null);

  await interactionCreate.execute(fakeAutocomplete({ autocomplete: async () => { throw new Error('boom'); } }));

  assert.strictEqual(console.error.mock.callCount(), 1);
});
