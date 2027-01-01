// Replays every recorded game (test/fixtures/games.json.gz, from test/record.js) and checks that each
// step gives the same state, the same legal moves and the same display values as when it was recorded.
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib');
const P = require('./lib/play'), reference = require('./lib/reference'), E = require('./lib/subject');

// The rules must take their randomness from the seed. If anything reaches for Math.random, fail loudly.
Math.random = () => { throw new Error('Math.random was called during a replay'); };

const games = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname, 'fixtures/games.json.gz'))));
const keep = (i, S) => i === -1 || i % 5 === 4 || S.over;

// The first place two plain values differ, as a path like units.3.x.
function firstDiff(a, b, at = '') {
  if (a === b) return null;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return `${at || '(state)'}: recorded ${JSON.stringify(a)}, now ${JSON.stringify(b)}`;
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = firstDiff(a[k], b[k], at ? at + '.' + k : k); if (d) return d; }
  return null;
}

// Replays one game. Returns null if it matches, or a sentence saying where it first does not.
function mismatch(engine, g) {
  const r = P.replay(engine, g, keep), label = `game ${g.id} (${g.name}, seed ${g.seed}, ${g.cls})`;
  if (r.start !== g.start || r.legal0 !== g.legal0) return `${label}: the starting state differs`;
  for (let i = 0; i < g.steps.length; i++) {
    const a = g.steps[i], b = r.steps[i];
    for (const f of ['ok', 'h', 'legal', 'v']) if (a[f] !== b[f]) {
      const at = Object.keys(g.full).map(Number).find(j => j >= i);
      const where = at === undefined ? '' : `; first difference by step ${at}: ${firstDiff(g.full[at], r.full[at])}`;
      return `${label}: step ${i} (${JSON.stringify(g.actions[i])}) differs in "${f}"${where}`;
    }
    if (JSON.stringify(a.frames) !== JSON.stringify(b.frames)) return `${label}: step ${i} (enemy turn) differs in its frames`;
  }
  return firstDiff(g.final, r.final) ? `${label}: final state differs: ${firstDiff(g.final, r.final)}` : null;
}

test('the recorded games cover what they are meant to', () => {
  const by = f => games.filter(f).length, over = g => g.final.over;
  assert.ok(games.length >= 250);
  for (const cls of ['rogue', 'wizard']) {
    assert.ok(by(g => g.cls === cls && over(g) === 'won') >= 10, `${cls}: too few wins recorded`);
    assert.ok(by(g => g.cls === cls && over(g) === 'lost') >= 20, `${cls}: too few losses recorded`);
    assert.ok(by(g => g.cls === cls && over(g) === 'out') >= 1, `${cls}: no game that leaves without the warlord dead`);
  }
  const log = g => g.final.log.join('\n');
  for (const [what, re] of [['the chandelier', /chandelier crashes/], ['the flood', /river roars through/], ['poison drunk', /clutches his throat/], ['a uniform', /put on his uniform/], ['a fire', /spills fire|catches/i], ['an arrow', /arrow/i]])
    assert.ok(games.some(g => re.test(log(g))), `no recorded game shows ${what}`);
});

test('every recorded game replays exactly', () => {
  const bad = games.map(g => mismatch(E, g)).filter(Boolean);
  assert.equal(bad.length, 0, `${bad.length} of ${games.length} games differ. First: ${bad[0]}`);
});

test('the recorded games notice a change to the rules', () => {
  // A small edit to one number in the rules: a blade that misses more often. The games must catch it.
  const edit = src => { assert.ok(src.includes('.85;'), 'edit target moved'); return src.replace('.85;', '.80;'); };
  const changed = reference.load(edit);
  assert.ok(games.some(g => mismatch(changed, g)), 'no recorded game noticed the edit');
});
