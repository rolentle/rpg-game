const test = require('node:test'), assert = require('node:assert/strict');
const E = require('./engine');
const MODES = ['move', 'move', 'move', 'strike', 'shove', 'shoot', 'throw', 'carry', 'place', 'door', 'knock', 'wear', 'poison'];
const SPELLS = Object.keys(E.SPELL);

// Plays random legal actions. Returns every state it passed through.
function play(seed, cls, turns = 25) {
  const pick = E.rng(seed), fire = E.rng(seed + 1), modes = cls === 'wizard' ? [...MODES, ...SPELLS] : MODES, trail = [];
  let S = E.start(seed, cls);
  for (let t = 0; t < turns && !S.over; t++) {
    for (let i = 0; i < 12 && S.ap > 0 && !S.over; i++) {
      const mode = modes[Math.floor(pick() * modes.length)], opts = E.targets(S, mode);
      if (opts.length) E.act(S, mode, opts[Math.floor(pick() * opts.length)]);
      trail.push(JSON.stringify(S));
    }
    if (!S.over) S = E.end(S, fire);
    trail.push(JSON.stringify(S));
  }
  return { S, trail };
}

for (const cls of ['rogue', 'wizard']) {
  test(`${cls}: same seed and actions replay exactly`, () => {
    for (let s = 0; s < 25; s++) assert.deepEqual(play(s, cls).trail, play(s, cls).trail);
  });
  test(`${cls}: random play never breaks the world`, () => {
    for (let s = 100; s < 160; s++) {
      const { trail } = play(s, cls); let guards = Infinity;
      for (const json of trail) {
        const S = JSON.parse(json), n = S.units.filter(u => u.k !== 'you').length;
        assert.ok(n <= guards, `seed ${s}: a guard appeared from nowhere`); guards = n;
        assert.ok(S.ap >= 0, `seed ${s}: negative actions`);
        const spots = new Set();
        for (const u of S.units) {
          assert.ok(!E.wall(u.x, u.y), `seed ${s}: unit ${u.id} is inside a wall`);
          const k = `${u.x},${u.y},${u.up ? 1 : 0}`;
          assert.ok(!spots.has(k), `seed ${s}: two units share ${k}`); spots.add(k);
        }
      }
    }
  });
}

test('repeating an action from the same state gives the same result', () => {
  for (let s = 0; s < 40; s++) {
    const S = E.start(s), g = S.units.find(u => u.id === 21);
    Object.assign(E.me(S), { x: g.x, y: g.y + 1 });
    const k = E.K(g.x, g.y); assert.ok(E.targets(S, 'strike').includes(k));
    const a = E.clone(S), b = E.clone(S); E.act(a, 'strike', k); E.act(b, 'strike', k);
    assert.deepEqual(a, b);
  }
});

test('line of sight is the same in both directions', () => {
  const S = E.start(1), T = [];
  E.MAP.forEach((row, y) => [...row].forEach((_, x) => { if (!E.wall(x, y)) T.push([x, y]); }));
  for (const p of T) for (const q of T) if (E.under(p[1]) === E.under(q[1])) assert.equal(!!E.clear(S, ...p, ...q), !!E.clear(S, ...q, ...p), `${p} and ${q}`);
});

test('poisoned wine reaches the warlord', () => {
  for (let s = 0; s < 20; s++) {
    let S = E.start(s); const r = E.rng(s); S.objs['14,1'].bad = 1; Object.assign(E.me(S), { x: 1, y: 29 });
    S.units = S.units.filter(u => u.id < 10 || u.id > 19);
    for (let t = 0; t < 50 && !S.killed && !S.over; t++) S = E.end(S, r);
    assert.ok(S.killed, `seed ${s}: he never drank it`);
  }
});
