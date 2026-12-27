const { GiphyFetch } = require('@giphy/js-fetch-api');
// const API_URL = 'https://api.giphy.com/v1';

const gf = new GiphyFetch(process.env.GIPHY_API_KEY);

const giphyClient = {
  search: (type, { q, ...options }) => gf.search(q, { ...options, type }),
};
// const giphyClient = {
// 	async search(type, options) {
// 		const url = new URL(`${API_URL}/${type}/search`);
// 		url.search = new URLSearchParams({ ...options, api_key: process.env.GIPHY_API_KEY });
// 		const response = await fetch(url);
// 		if (!response.ok) {
// 			throw new Error(`Giphy search failed: ${response.status} ${response.statusText}`);
// 		}
// 		return response.json();
// 	},
// };

module.exports = giphyClient;
