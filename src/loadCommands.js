const fs = require('node:fs');
const path = require('node:path');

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
      console.log(`[WARNING] El comando en ${filePath} no contiene los campos "data" o "execute"`);
    }
  }
  return commands;
}

module.exports = { loadCommands };
