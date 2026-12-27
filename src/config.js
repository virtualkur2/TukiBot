// Returns the requested settings, or throws naming all the missing ones.
function requireEnv(names, env = process.env) {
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
