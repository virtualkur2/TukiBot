// Preloaded with `node -r`: makes Discord reject the login.
const { Client } = require('discord.js');

Client.prototype.login = async () => {
  throw new Error('An invalid token was provided.');
};
