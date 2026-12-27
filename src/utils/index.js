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
  // Returns a function that gives one item per call, in random order,
  // without repeating until all of them have been used.
  createPicker: (items) => {
    let remaining = [];
    return () => {
      if (!remaining.length) remaining = utils.shuffle(items);
      return remaining.pop();
    };
  },
};

module.exports = utils;
