// Manual check of the Giphy search: node test/giphyTest.js
require('dotenv').config();
const giphyClient = require('../src/giphyClient');

giphyClient.search('gifs', { q: 'slap', limit: 100 })
  .then(({ data }) => {
    console.log(`${data.length} results`);
    console.log(data[0].images.fixed_height.url);
  })
  .catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
