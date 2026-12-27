// One JSON object per line. `severity` is the name Google Cloud Logging reads.
const SECRET_SETTINGS = ['DISCORD_BOT_TOKEN', 'GIPHY_API_KEY'];

// Removes URLs, which can carry tokens or keys, and the configured secrets.
function redact(text) {
  let clean = String(text).replace(/https?:\/\/\S+/g, '<url>');
  for (const name of SECRET_SETTINGS) {
    if (process.env[name]) clean = clean.replaceAll(process.env[name], '***');
  }
  return clean;
}

// Keeps only safe properties: errors also carry URLs and request bodies.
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

function write(stream, severity, message, { error, ...fields } = {}) {
  const entry = { severity, time: new Date().toISOString(), message, ...fields };
  if (error !== undefined) entry.error = serializeError(error);
  console[stream](JSON.stringify(entry));
}

module.exports = {
  info: (message, fields) => write('log', 'INFO', message, fields),
  warn: (message, fields) => write('log', 'WARNING', message, fields),
  error: (message, fields) => write('error', 'ERROR', message, fields),
  serializeError,
};
