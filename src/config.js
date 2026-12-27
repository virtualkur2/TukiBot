/**
 * Reads the settings the program cannot run without.
 *
 * @param {string[]} names Names of the required settings.
 * @param {Record<string, string | undefined>} [env] Where to read them from.
 * @returns {Record<string, string>} The values, trimmed, keyed by name.
 * @throws {Error} If any setting is missing or blank. The message names all of them.
 */
function requireEnv(names, env = process.env) {
  /** @type {Record<string, string>} */
  const values = {};
  const missing = [];
  for (const name of names) {
    const value = env[name]?.trim();
    if (value) values[name] = value;
    else missing.push(name);
  }
  if (missing.length) {
    throw new Error(
      `Missing settings: ${missing.join(', ')}. Add them to the .env file in the folder you start the bot from.`,
    );
  }
  return values;
}

module.exports = { requireEnv };
