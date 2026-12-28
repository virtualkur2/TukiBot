// Preloaded with `node -r`: makes Discord reject the login.
const { Client } = require('discord.js');

/**
 * Replaces the login so that it fails.
 *
 * @returns {Promise<never>} Always rejects.
 */
Client.prototype.login = async () => {
  throw new Error('An invalid token was provided.');
};
