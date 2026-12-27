// Preloaded with `node -r`: replaces the upload to Discord.
const { REST } = require('discord.js');

/**
 * Replaces the upload. It fails for routes that contain `bad-guild`.
 *
 * @param {string} route API route of the request.
 * @returns {Promise<object[]>} An empty list of registered commands.
 */
REST.prototype.put = async (route) => {
  if (route.includes('bad-guild')) throw new Error('Missing Access');
  return [];
};
