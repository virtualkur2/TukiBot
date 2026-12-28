const utils = {
  /**
   * Shuffles a copy of an array. The original is not changed.
   *
   * @template T
   * @param {T[]} arr Array to shuffle. Any other value is returned as it is.
   * @returns {T[]} The shuffled copy.
   */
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
  /**
   * Creates a function that returns one item per call, in random order, without
   * repeating until all of them have been used.
   *
   * @template T
   * @param {T[]} items Items to pick from.
   * @returns {() => T | undefined} The picker. It returns `undefined` if there are no items.
   */
  createPicker: (items) => {
    let remaining = [];
    return () => {
      if (!remaining.length) remaining = utils.shuffle(items);
      return remaining.pop();
    };
  },
};

module.exports = utils;
