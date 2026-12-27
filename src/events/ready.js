const { ActivityType, Events } = require('discord.js');
const log = require('../logger');

const ready = {
  name: Events.ClientReady,
  once: true,
  execute(client) {
    client.user.setActivity('lo bruja que eres!!!', { type: ActivityType.Watching });
    log.info('Ready', { bot: client.user.tag, servers: client.guilds?.cache.size });
  },
};

module.exports = ready;