// First, so that the settings in .env exist before any other module runs.
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Client, GatewayIntentBits, Collection } from 'discord.js';
import { requireEnv } from './config.js';
import { loadCommands } from './loadCommands.js';
import * as log from './logger.js';
import { registerSafetyHandlers } from './safety.js';

let env;
try {
  env = requireEnv(['DISCORD_BOT_TOKEN', 'GIPHY_API_KEY']);
}
catch (error) {
  log.error(error.message);
  process.exit(1);
}


const eventsPath = path.join(import.meta.dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

registerSafetyHandlers(client);
log.info('Starting', { node: process.version });

// Register events
for (const file of eventFiles) {
  const filePath = path.join(eventsPath, file);
  const { default: event } = await import(pathToFileURL(filePath).href);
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
for (const command of await loadCommands()) {
  client.commands.set(command.data.name, command);
}

// Exit with an error so that a service manager knows to restart the bot.
client.login(env.DISCORD_BOT_TOKEN).catch(error => {
  log.error('Login failed', { error });
  process.exit(1);
});
