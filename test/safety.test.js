const test = require('node:test');
const assert = require('node:assert');
const { EventEmitter } = require('node:events');
const { Events } = require('discord.js');
const { registerSafetyHandlers } = require('../src/safety');

function setup(t) {
  t.mock.method(console, 'log', () => null);
  t.mock.method(console, 'error', () => null);
  const calls = [];
  const client = new EventEmitter();
  client.destroy = async () => calls.push('destroy');
  const proc = new EventEmitter();
  proc.exit = code => calls.push(`exit ${code}`);
  registerSafetyHandlers(client, proc);
  return { client, proc, calls };
}

test('a client error is logged instead of thrown', (t) => {
  const { client } = setup(t);
  client.emit(Events.Error, new Error('boom'));
  assert.strictEqual(console.error.mock.callCount(), 1);
});

test('an unhandled rejection is logged', (t) => {
  const { proc } = setup(t);
  proc.emit('unhandledRejection', new Error('boom'));
  assert.strictEqual(console.error.mock.callCount(), 1);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  test(`${signal} disconnects before exiting`, async (t) => {
    const { proc, calls } = setup(t);
    proc.emit(signal);
    await new Promise(setImmediate);
    assert.deepStrictEqual(calls, ['destroy', 'exit 0']);
  });
}

test('closing the connection during shutdown is not reported as a problem', async (t) => {
  const { client, proc } = setup(t);
  client.destroy = async () => client.emit(Events.ShardReconnecting, 0);

  proc.emit('SIGINT');
  await new Promise(setImmediate);

  const messages = console.log.mock.calls.map(call => JSON.parse(call.arguments[0]).message);
  assert.deepStrictEqual(messages, ['Shutting down']);
});
