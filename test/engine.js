// The rules engine, from the TypeScript modules in src/engine (built to dist/ by `npm run build`).
const E = require('./lib/modules');

// Small seeded generator. Pass one to endTurn, or fire spread falls back to Math.random.
E.rng = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
E.start = (seed, cls = 'rogue') => { const S = E.fresh(undefined, seed, cls); E.plan(S, false); return S; };
E.end = (S, rnd) => E.endTurn(S, rnd).at(-1);
module.exports = E;
