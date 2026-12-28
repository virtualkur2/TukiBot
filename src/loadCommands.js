import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as log from './logger.js';

/**
 * Loads every `.js` file in a folder whose default export has both `data`
 * and `execute`.
 * Other `.js` files are skipped with a warning.
 *
 * @param {string} [dir] Absolute path of the folder.
 * @returns {Promise<import('./types.js').Command[]>} The commands found.
 */
export async function loadCommands(dir = path.join(import.meta.dirname, 'commands')) {
  const commands = [];
  for (const file of fs.readdirSync(dir).filter(name => name.endsWith('.js'))) {
    const filePath = path.join(dir, file);
    const { default: command } = await import(pathToFileURL(filePath).href);
    if (command && 'data' in command && 'execute' in command) {
      commands.push(command);
    }
    else {
      log.warn('Command file skipped: it needs `data` and `execute`', { file });
    }
  }
  return commands;
}
