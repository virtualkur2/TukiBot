const utils = {
  shuffle: (arr) => {
    if (!Array.isArray(arr)) return arr;
    const array = arr.map(e => e);
    if (array.length < 2) return array;
    for (let index = array.length - 1; index > 0; index--) {
      const shuffled_index = Math.floor(Math.random() * (index + 1));
      const tmp = array[index];
      array[index] = array[shuffled_index];
      array[shuffled_index] = tmp;
    }
    return array;
  },
};

module.exports = utils;
