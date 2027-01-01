// Loads the rules engine out of the prototype page, without a browser.
// Once the engine is split into modules, replace this with normal imports.
const fs = require('node:fs'), path = require('node:path');
const page = path.join(__dirname, '../prototypes/continuous-keep/index.html');
const src = fs.readFileSync(page, 'utf8').split('/*ENGINE*/')[1].split('/*END*/')[0];
const names = ['MAP', 'K', 'fresh', 'plan', 'act', 'targets', 'endTurn', 'me', 'clear', 'wall', 'under', 'phase', 'whistle', 'raise', 'SPELL', 'clone'];
const E = new Function(src + `;return{${names.join(',')}}`)();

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
