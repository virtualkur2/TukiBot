const { GiphyFetch } = require('@giphy/js-fetch-api');

const apiKey = process.env.GIPHY_API_KEY;
const gf = new GiphyFetch(apiKey);

const giphyClient = {
  /**
   * Searches Giphy.
   *
   * @param {'gifs' | 'stickers'} type Kind of content.
   * @param {{ q: string, limit?: number }} query `q` is the search term. Other
   *   properties are passed to Giphy as search options.
   * @returns {Promise<import('@giphy/js-fetch-api').GifsResult>} The results, in `data`.
   * @throws {Error} If the request fails. The message never contains the API key.
   */
  async search(type, { q, ...options }) {
    try {
      return await gf.search(q, { ...options, type });
    }
    catch (error) {
      // The SDK error carries the request URL, which includes the API key,
      // so only its status and message are passed on.
      const message = apiKey ? error.message.replaceAll(apiKey, '***') : error.message;
      // No `cause` on purpose: it would put the key back in the logs.
      // eslint-disable-next-line preserve-caught-error
      throw new Error(`Giphy search failed (status ${error.status}): ${message}`);
    }
  },
};

module.exports = giphyClient;
