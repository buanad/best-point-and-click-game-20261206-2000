// A tiny seeded random source (mulberry32) so a screenshot seed always paints the same stars,
// the same drifting clouds and the same ship position. The game never needs real randomness;
// the seed only stages deterministic scenes.

export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
