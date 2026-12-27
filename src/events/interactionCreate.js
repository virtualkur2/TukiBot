const { Events, MessageFlags } = require('discord.js');

// Discord accepts a different call depending on what was already sent.
async function sendError(interaction) {
  const content = 'Mielda menol, no entendí el beta!';
  try {
    if (interaction.replied) {
      await interaction.followUp({ content, flags: MessageFlags.Ephemeral });
    }
    else if (interaction.deferred) {
      await interaction.editReply({ content });
    }
    else {
      await interaction.reply({ content, flags: MessageFlags.Ephemeral });
    }
  }
  catch (error) {
    console.error(error);
  }
}

const interactionCreate = {
  name: Events.InteractionCreate,
  async execute(interaction) {
    if (!interaction.isChatInputCommand()) {
      return;
    }
    const command = interaction.client.commands.get(interaction.commandName);
    if (!command) {
      console.error(`[ERROR] No se encuentra un comando llamado ${interaction.commandName}`);
      return;
    }
    try {
      console.log(`[LOG: ${new Date().toUTCString()}] Comando recibido: ${interaction.commandName}`);
      await command.execute(interaction);
    }
    catch (error) {
      console.error(error);
      await sendError(interaction);
    }
  },
};

module.exports = interactionCreate;