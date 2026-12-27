// Preloaded with `node -r`: replaces the upload to Discord.
const { REST } = require('discord.js');

REST.prototype.put = async (route) => {
  if (route.includes('bad-guild')) throw new Error('Missing Access');
  return [];
};
