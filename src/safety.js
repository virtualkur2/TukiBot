const { Events } = require('discord.js');
const log = require('./logger');

/**
 * Logs connection changes and errors, and disconnects cleanly on SIGINT or SIGTERM.
 * An uncaught exception is logged and ends the process with status 1.
 *
 * @param {import('discord.js').Client} client Client to watch and disconnect.
 * @param {NodeJS.Process} [proc] Process to attach to. Replaced in tests.
 * @returns {void}
 */
function registerSafetyHandlers(client, proc = process) {
  // An 'error' event without a listener would stop the process.
  client.on(Events.Error, error => log.error('Discord client error', { error }));
  client.on(Events.Warn, detail => log.warn('Discord warning', { detail }));

  client.on(Events.ShardError, (error, shardId) => log.error('Connection error', { shardId, error }));
  let shuttingDown = false;
  client.on(Events.ShardReconnecting, shardId => {
    // Disconnecting on purpose also emits this event.
    if (!shuttingDown) log.warn('Disconnected, reconnecting', { shardId });
  });
  client.on(Events.ShardResume, shardId => log.info('Reconnected', { shardId }));
  client.on(Events.ShardDisconnect, (event, shardId) =>
    log.warn('Disconnected, will not reconnect', { shardId, code: event.code }));

  proc.on('unhandledRejection', error => log.error('Unhandled rejection', { error }));
  // Log it safely, then stop as Node would: the state may be broken.
  proc.on('uncaughtException', error => {
    log.error('Uncaught exception', { error });
    proc.exit(1);
  });

  // once: a second Ctrl+C still stops the process if disconnecting hangs.
  for (const signal of ['SIGINT', 'SIGTERM']) {
    proc.once(signal, async () => {
      shuttingDown = true;
      log.info('Shutting down', { signal });
      await client.destroy();
      proc.exit(0);
    });
  }
}

module.exports = { registerSafetyHandlers };
