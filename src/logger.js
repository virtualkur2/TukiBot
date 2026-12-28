// One JSON object per line. `severity` is the name Google Cloud Logging reads.
/** @typedef {'INFO' | 'WARNING' | 'ERROR'} Severity */

/**
 * Extra data for an entry. `error` is reduced to its safe properties. Other
 * values are written as they are, so they must not hold secrets or user data.
 *
 * @typedef {{ error?: unknown, [key: string]: unknown }} LogFields
 */

const SECRET_SETTINGS = ['DISCORD_BOT_TOKEN', 'GIPHY_API_KEY'];

/**
 * Removes URLs, which can carry tokens or keys, and the configured secrets.
 *
 * @param {unknown} text Value to clean.
 * @returns {string} The value as text, without them.
 */
function redact(text) {
  let clean = String(text).replace(/https?:\/\/\S+/g, '<url>');
  for (const name of SECRET_SETTINGS) {
    if (process.env[name]) clean = clean.replaceAll(process.env[name], '***');
  }
  return clean;
}

/**
 * Keeps only the safe properties of an error: errors also carry URLs and
 * request bodies.
 *
 * @param {unknown} error Anything that was thrown or rejected.
 * @returns {{ message: string, name?: string, code?: string | number, status?: number, stack?: string }}
 *   A copy that is safe to log.
 */
function serializeError(error) {
  if (!(error instanceof Error)) return { message: redact(error) };
  return {
    name: error.name,
    message: redact(error.message),
    code: error.code,
    status: error.status,
    stack: redact(error.stack),
  };
}

/**
 * Writes one log entry as a line of JSON.
 *
 * @param {'log' | 'error'} stream `console` method to use: stdout or stderr.
 * @param {Severity} severity Level of the entry.
 * @param {string} message What happened.
 * @param {LogFields} [fields] Extra data for the entry.
 * @returns {void}
 */
function write(stream, severity, message, { error, ...fields } = {}) {
  const entry = { severity, time: new Date().toISOString(), message, ...fields };
  if (error !== undefined) entry.error = serializeError(error);
  console[stream](JSON.stringify(entry));
}

module.exports = {
  /**
   * Logs a normal event.
   *
   * @param {string} message What happened.
   * @param {LogFields} [fields] Extra data for the entry.
   * @returns {void}
   */
  info: (message, fields) => write('log', 'INFO', message, fields),
  /**
   * Logs something unexpected that the bot can live with.
   *
   * @param {string} message What happened.
   * @param {LogFields} [fields] Extra data for the entry.
   * @returns {void}
   */
  warn: (message, fields) => write('log', 'WARNING', message, fields),
  /**
   * Logs a failure.
   *
   * @param {string} message What happened.
   * @param {LogFields} [fields] Extra data for the entry.
   * @returns {void}
   */
  error: (message, fields) => write('error', 'ERROR', message, fields),
  serializeError,
};
