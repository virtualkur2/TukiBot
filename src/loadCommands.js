const fs = require('node:fs');
const path = require('node:path');
const log = require('./logger');

// Returns every command in the folder that has both `data` and `execute`.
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
