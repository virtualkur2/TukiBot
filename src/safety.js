const { Events } = require('discord.js');

function registerSafetyHandlers(client, proc = process) {
  // An 'error' event without a listener would stop the process.
  client.on(Events.Error, error => console.error('[ERROR] Discord client:', error));
  proc.on('unhandledRejection', error => console.error('[ERROR] Unhandled rejection:', error));

  // once: a second Ctrl+C still stops the process if disconnecting hangs.
  for (const signal of ['SIGINT', 'SIGTERM']) {
    proc.once(signal, async () => {
      console.log(`Received ${signal}, disconnecting...`);
      await client.destroy();
      proc.exit(0);
    });
  }
}

module.exports = { registerSafetyHandlers };
