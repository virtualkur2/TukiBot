const { REST, Routes } = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');
const { requireEnv } = require('./config');
require('dotenv').config();

let env;
try {
  env = requireEnv(['DISCORD_BOT_TOKEN', 'DISCORD_CLIENT_ID', 'GUILDS']);
}
catch (error) {
  console.error(error.message);
  process.exit(1);
}

const guilds = env.GUILDS.split(',').map(id => id.trim()).filter(Boolean);
const commands = [];
// Grab all the command files from the commands directory you created earlier
const commandsPath = path.join(__dirname, 'commands');
console.log(`Reading commands from: ${commandsPath}`);
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
// Grab the SlashCommandBuilder#toJSON() output of each command's data for deployment
for (const file of commandFiles) {
  const filePath = path.join(commandsPath, file);
  console.log(`filePath: ${filePath}`);
  const command = require(filePath);
  commands.push(command.data.toJSON());
}

// Construct and prepare an instance of the REST module
const rest = new REST({ version: '10' }).setToken(env.DISCORD_BOT_TOKEN);

// and deploy your commands!
(async () => {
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
      console.error(error);
      process.exitCode = 1;
    }
  }
})();