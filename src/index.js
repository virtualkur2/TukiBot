const { Client, GatewayIntentBits, Collection } = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');
const { requireEnv } = require('./config');
const { loadCommands } = require('./loadCommands');
const log = require('./logger');
const { registerSafetyHandlers } = require('./safety');
require('dotenv').config();

let env;
try {
  env = requireEnv(['DISCORD_BOT_TOKEN', 'GIPHY_API_KEY']);
}
catch (error) {
  log.error(error.message);
  process.exit(1);
}


const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

registerSafetyHandlers(client);
log.info('Starting', { node: process.version });

// Register events
for (const file of eventFiles) {
  const filePath = path.join(eventsPath, file);
  const event = require(filePath);
  const handler = (...args) => event.execute(...args);
  if (event.once) {
    client.once(event.name, handler);
  }
  else {
    client.on(event.name, handler);
  }
}


// Register commands
client.commands = new Collection();
for (const command of loadCommands()) {
  client.commands.set(command.data.name, command);
}

// Exit with an error so that a service manager knows to restart the bot.
client.login(env.DISCORD_BOT_TOKEN).catch(error => {
  log.error('Login failed', { error });
  process.exit(1);
});
