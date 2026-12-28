# TukiBot

A Discord bot with Venezuelan slang, built with [discord.js](https://discord.js.org/) 14.

## Commands

| Command | What it does |
|---|---|
| `/tuki` | Greets you |
| `/ping` | Replies to check the bot is alive |
| `/cachetada [source] [target]` | A slap, with a random GIF from Giphy |
| `/robar [source] [target]` | A robbery attempt, with a random local GIF |
| `/mototaxi` | A random moto taxi ride through Caracas |
| `/salsa` | Suggests a salsa song, with Spotify and YouTube links |
| `/define [palabra]` | Defines a Venezuelan slang word, suggesting words as you type. Without one, shows a random word |

## Requirements

- Node.js 26 or later (with nvm, run `nvm use`)
- A Discord application with a bot user ([Developer Portal](https://discord.com/developers/applications))
- A Giphy API key ([Developer Dashboard](https://developers.giphy.com/dashboard/))

Invite the bot to your server with the `bot` and `applications.commands` scopes.

## Setup

Install the dependencies:

```bash
npm install
```

Create a `.env` file in the project root. It is ignored by git; never commit it.

```ini
DISCORD_BOT_TOKEN=your bot token
DISCORD_CLIENT_ID=your application ID
GUILDS=server ID, or several separated by commas without spaces
GIPHY_API_KEY=your Giphy API key
```

Register the slash commands in your servers. Run this again whenever you add a
command or change its name, description or options:

```bash
npm run deploy
```

Start the bot from the project root, where `.env` is:

```bash
npm start          # run it
npm run start:dev  # restart on file changes
```

## Development

```bash
npm test               # automated tests, no connection to Discord or Giphy
npm run lint           # lint
node test/giphyTest.js # manual check of your Giphy key
```

Code is indented with 2 spaces (see `.editorconfig`).

## Branches

| Branch | Purpose |
|---|---|
| `master` | What is deployed |
| `develop` | New work, until the next release |

For a change, branch from `develop` and open a pull request back into `develop`.
To release, open a pull request from `develop` into `master`. GitHub Actions runs
lint and tests on every pull request.

```
src/
  index.js            starts the bot and loads commands and events
  deploy-commands.js  registers the slash commands
  giphyClient.js      Giphy search
  loadCommands.js     reads commands/, for both of the above
  dictionary.js       looks up words for /define
  logger.js           one JSON log line per event, without tokens or user data
  commands/           one file per command
  events/             one file per Discord event
  utils/              shared helpers
  data/               the Venezuelan dictionary and the salsa list
  assets/             images and GIFs
test/
```

To add a command, create a file in `src/commands/` that exports `data` (a
`SlashCommandBuilder`) and `execute(interaction)`, then run `npm run deploy`.
If it can take more than 3 seconds, call `interaction.deferReply()` first and
answer with `interaction.editReply()`.

## Dictionary

The words are in `src/data/venezolanismos.json`, one entry each, with `palabra`,
`tipo`, `definicion` and `ejemplo`. Two fields are optional: `variantes` for other
forms that find the same entry, and `despectivo` to add a note to a demeaning
word. The definitions were written for this bot.

`/define` shows the number of words in its description. Discord only updates it
when you run `npm run deploy`, so run that after adding words.

## Salsa

The songs for `/salsa` are in `src/data/salsa.json`, with `titulo`, `artista` and,
when known, the `spotify` track ID (the last part of the song's share link).

## License

MIT

Created with the help of Claude Code.
