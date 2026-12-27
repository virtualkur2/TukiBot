// Shared JSDoc types. This file has no runtime code.

/**
 * A slash command, one per file in `commands/`.
 *
 * @typedef {object} Command
 * @property {{ name: string, toJSON: () => object }} data The definition registered with Discord.
 * @property {(interaction: import('discord.js').ChatInputCommandInteraction) => Promise<unknown>} execute
 *   Answers the command.
 */

/**
 * A Discord event handler, one per file in `events/`.
 *
 * @typedef {object} Event
 * @property {string} name The discord.js event name.
 * @property {boolean} [once] Whether to handle only the first occurrence.
 * @property {(...args: any[]) => unknown} execute Handles the event.
 */

module.exports = {};
