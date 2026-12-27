const fs = require('node:fs');
const path = require('node:path');
const log = require('./logger');

/**
 * Loads every `.js` file in a folder that exports both `data` and `execute`.
 * Other `.js` files are skipped with a warning.
 *
 * @param {string} [dir] Absolute path of the folder.
 * @returns {import('./types').Command[]} The commands found.
 */
function loadCommands(dir = path.join(__dirname, 'commands')) {
  const commands = [];
  for (const file of fs.readdirSync(dir).filter(name => name.endsWith('.js'))) {
    const filePath = path.join(dir, file);
    const command = require(filePath);
    if ('data' in command && 'execute' in command) {
      commands.push(command);
    }
    else {
      log.warn('Command file skipped: it needs `data` and `execute`', { file });
    }
  }
  return commands;
}

module.exports = { loadCommands };
