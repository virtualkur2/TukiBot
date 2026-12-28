import { ActivityType, Events } from 'discord.js';
import * as log from '../logger.js';

/**
 * @type {import('../types.js').Event}
 */
const ready = {
  name: Events.ClientReady,
  once: true,
  /**
   * Sets the bot status and logs that the bot is ready.
   *
   * @param {import('discord.js').Client<true>} client The logged in client.
   * @returns {void}
   */
  execute(client) {
    client.user.setActivity('lo bruja que eres!!!', { type: ActivityType.Watching });
    log.info('Ready', { bot: client.user.tag, servers: client.guilds?.cache.size });
  },
};

export default ready;