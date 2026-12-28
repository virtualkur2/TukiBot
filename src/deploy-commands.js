import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import { requireEnv } from './config.js';
import { loadCommands } from './loadCommands.js';
import { serializeError } from './logger.js';

let env;
try {
  env = requireEnv(['DISCORD_BOT_TOKEN', 'DISCORD_CLIENT_ID', 'GUILDS']);
}
catch (error) {
  console.error(error.message);
  process.exit(1);
}

const guilds = env.GUILDS.split(',').map(id => id.trim()).filter(Boolean);
const commands = (await loadCommands()).map(command => command.data.toJSON());

// Construct and prepare an instance of the REST module
const rest = new REST({ version: '10' }).setToken(env.DISCORD_BOT_TOKEN);

// Register the commands in every server, one at a time. A failure is reported
// and sets the exit status to 1, and the remaining servers are still tried.
for (const guildId of guilds) {
  try {
    console.log(`Started refreshing ${commands.length} application (/) commands on GUILD: ${guildId}.`);

    // The put method is used to fully refresh all commands in the guild with the current set

    const data = await rest.put(
      Routes.applicationGuildCommands(env.DISCORD_CLIENT_ID, guildId),
      { body: commands },
    );

    console.log(`Successfully reloaded ${data.length} application (/) commands.`);
  }
  catch (error) {
    // And of course, make sure you catch and log any errors!
    console.error(serializeError(error));
    process.exitCode = 1;
  }
}
