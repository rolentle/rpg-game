// Plays and replays whole games against any engine that has the prototype's API:
// fresh, plan, targets, act, endTurn, whistle, raise, drop, me, SPELL, reach, un, node, gate.
//
// A recorded game is just data: the seed, the class and a list of actions. Each action stores
// a hash of the state that followed it, so a replay needs no bot logic and no randomness of its own.
const crypto = require('node:crypto');
const rng = require('./rng');

const hash = x => crypto.createHash('sha1').update(typeof x === 'string' ? x : JSON.stringify(x)).digest('hex').slice(0, 16);
const MODES = ['move', 'strike', 'shove', 'shoot', 'throw', 'carry', 'place', 'door', 'knock', 'wear', 'poison'];
const allModes = E => [...MODES, ...Object.keys(E.SPELL)];

// One hash of every list of legal targets, so the legal-move rules are checked as well as the results.
const legal = (E, S) => hash(allModes(E).map(m => E.targets(S, m)));

// What the page reads to draw the board and explain it: what each guard is doing, what he can see, the
// odds of a blow, the light, and what the player can see. A hash of all of it, taken from a copy of the state.
function view(E, S0) {
  const S = E.clone(S0), out = { clock: E.clock(S), phase: E.phase(S), roster: E.roster(S), units: [] };
  for (const u of S.units) {
    const v = { id: u.id, intent: E.intent(S, u) };
    if (u.k !== 'you') {
      v.watched = E.watched(S, u);
      v.strike = E.odds(S, 'strike', u); v.shove = E.odds(S, 'shove', u);
      if (u.atk) v.menace = E.menace(S, u);
    }
    out.units.push(v);
  }
  out.bow = S.cls === 'wizard' ? null : E.bowReach(S);
  out.grid = E.MAP.map((row, y) => [...row].map((_, x) => [E.lit(S, x, y, 0), E.lit(S, x, y, 1), E.canSee(S, x, y, 0), E.canSee(S, x, y, 1), E.kindAt(x, y)].map(Number).join('') + E.area(x, y)).join(','));
  return hash(out);
}

// Performs one recorded action. Returns [state, ok, frameHashes]. Ending a turn returns the last frame,
// as the page does.
function apply(E, S, a) {
  if (a.m === 'end') {
    const frames = E.endTurn(S, rng(a.fire));
    return [frames.at(-1), true, frames.map(hash)];
  }
  const ok = a.m === 'whistle' ? E.whistle(S) : a.m === 'raise' ? E.raise(S) : a.m === 'drop' ? E.drop(S) : E.act(S, a.m, a.k);
  return [S, ok];
}

// Starting-state edits a fixture can carry, so that rare situations (a win, a poisoned jug, a duel) can be reached.
// Each is plain data. { op: 'keep'|'drop', ids }, { op: 'move', id, x, y, up }, { op: 'set', path: [...], value }.
function setup(E, S, ops = []) {
  for (const o of ops) {
    if (o.op === 'keep') S.units = S.units.filter(u => u.k === 'you' || o.ids.includes(u.id));
    else if (o.op === 'drop') S.units = S.units.filter(u => !o.ids.includes(u.id));
    else if (o.op === 'move') Object.assign(o.id === 0 ? E.me(S) : S.units.find(u => u.id === o.id), { x: o.x, y: o.y, up: o.up ? 1 : 0 });
    else if (o.op === 'set') { let t = S; for (const k of o.path.slice(0, -1)) t = t[k]; t[o.path.at(-1)] = o.value; }
    else throw new Error('unknown setup op ' + o.op);
  }
}

// A fresh game with its setup applied.
function start(E, game) {
  const S = E.fresh(undefined, game.seed, game.cls);
  E.plan(S, false);
  setup(E, S, game.setup);
  return S;
}

// Plays `actions` from a fresh game. `keep(stepIndex, state)` decides which states are stored in full.
function replay(E, game, keep = () => false) {
  let S = start(E, game);
  const out = { start: hash(S), legal0: legal(E, S), steps: [], full: {} };
  if (keep(-1, S)) out.full[-1] = JSON.parse(JSON.stringify(S));
  game.actions.forEach((a, i) => {
    let ok, frames;
    [S, ok, frames] = apply(E, S, a);
    out.steps.push({ ok, h: hash(S), legal: legal(E, S), ...(frames ? { frames } : {}), ...(a.m === 'end' || i % 5 === 4 || S.over ? { v: view(E, S) } : {}) });
    if (keep(i, S, a)) out.full[i] = JSON.parse(JSON.stringify(S));
  });
  out.final = S;
  return out;
}

// ---- bots: they only choose actions. What they choose is then fixed in the fixture. ----

const near = (E, S, x, y) => Math.abs(E.me(S).x - x) + Math.abs(E.me(S).y - y);
const lord = S => S.units.find(u => u.k === 'lord');
const guards = S => S.units.filter(u => u.k === 'sword' && u.hp > 0);

// The legal move that gets closest to (gx, gy), by the engine's own walking distances.
function toward(E, S, gx, gy) {
  const opts = E.targets(S, 'move');
  if (!opts.length) return null;
  const d = E.reach({ ...S, units: [] }, { x: gx, y: gy, k: 'sword' }, 120), p = E.me(S);
  const score = k => d[k] ?? 999;
  let best = null;
  for (const k of opts) if (!best || score(k) < score(best)) best = k;
  return score(best) < (d[E.node(p.x, p.y, E.aloft(S, p))] ?? 999) ? { m: 'move', k: best } : null;
}

function randomAct(E, S, r, modes) {
  const m = modes[Math.floor(r() * modes.length)];
  if (m === 'whistle' || m === 'raise' || m === 'drop') return { m };
  const opts = E.targets(S, m);
  return opts.length ? { m, k: opts[Math.floor(r() * opts.length)] } : null;
}

const can = (E, S, m, k) => E.targets(S, m).includes(k);
const GATE = [8, 18];
const goExit = (E, S) => can(E, S, 'move', '8,18') ? { m: 'move', k: '8,18' } : toward(E, S, 8, 17);

const POLICIES = {
  // Anything legal, as the existing test does, plus whistle, guard and putting a body down.
  random: (E, S, r) => randomAct(E, S, r, [...allModes(E), 'move', 'move', 'move', 'whistle', 'raise', 'drop']),
  // Walk to the warlord and cut him down, then leave by the road.
  hunt: (E, S, r) => {
    if (S.killed) return goExit(E, S);
    const l = lord(S); if (!l) return null;
    const k = E.node(l.x, l.y, E.aloft(S, l));
    if (can(E, S, 'strike', k)) return { m: r() < .2 && can(E, S, 'shove', k) ? 'shove' : 'strike', k };
    return toward(E, S, l.x, l.y);
  },
  // Put the vial in the warlord's wine, get clear, wait for him to drink it, then leave.
  poison: (E, S, r) => {
    if (S.killed) return goExit(E, S);
    if (S.vial) { const w = E.targets(S, 'poison'); if (w.length) return { m: 'poison', k: w[0] }; return toward(E, S, 13, 1) || toward(E, S, 14, 2); }
    return r() < .3 ? randomAct(E, S, r, ['move', 'throw', 'knock', 'whistle']) : null;
  },
  // Take a guard from behind, wear his uniform, then walk to the warlord and strike.
  disguise: (E, S, r) => {
    if (S.killed) return goExit(E, S);
    if (!S.units.find(u => u.k === 'you').garb) {
      const g = guards(S).sort((a, b) => near(E, S, a.x, a.y) - near(E, S, b.x, b.y))[0];
      if (S.bodies.some(b => !b.bare && b.k === 'sword')) {
        const w = E.targets(S, 'wear'); if (w.length) return { m: 'wear', k: w[0] };
        const b = S.bodies.find(b => !b.bare && b.k === 'sword'); return toward(E, S, b.x, b.y);
      }
      if (!g) return null;
      const k = E.node(g.x, g.y, E.aloft(S, g));
      return can(E, S, 'strike', k) ? { m: 'strike', k } : toward(E, S, g.x, g.y);
    }
    return POLICIES.hunt(E, S, r);
  },
  // A wizard's fire: hurl a fireball at whoever is nearest, soak with drench, and push with wave.
  caster: (E, S, r) => {
    if (S.killed) return goExit(E, S);
    for (const m of Object.keys(E.SPELL)) { const o = E.targets(S, m); if (o.length && r() < .6) return { m, k: o[Math.floor(r() * o.length)] }; }
    return r() < .5 ? POLICIES.hunt(E, S, r) : randomAct(E, S, r, ['move', 'move', 'throw', 'door']);
  },
  // Make noise and see who comes: whistle, knock, throw stones, then fall back.
  lure: (E, S, r) => {
    if (S.killed) return goExit(E, S);
    return randomAct(E, S, r, ['whistle', 'knock', 'throw', 'throw', 'move', 'move', 'door', 'raise']) || POLICIES.hunt(E, S, r);
  },
  // Loose off arrows, as a rogue does, at whatever can be shot.
  sniper: (E, S, r) => {
    const o = E.targets(S, 'shoot');
    return o.length && r() < .8 ? { m: 'shoot', k: o[Math.floor(r() * o.length)] } : randomAct(E, S, r, ['move', 'move', 'move', 'door', 'whistle']);
  },
  // A wizard's wave: shove whatever is loose (tables, bodies, stones), and keep moving.
  waver: (E, S, r) => {
    const o = E.targets(S, 'wave');
    return o.length && r() < .7 ? { m: 'wave', k: o[Math.floor(r() * o.length)] } : randomAct(E, S, r, ['move', 'move', 'strike', 'carry', 'place', 'throw']);
  },
  // Wait for someone else's work to finish (wine, fire, a flood), then leave by the road.
  leave: (E, S) => S.killed ? goExit(E, S) : null,
  // Hit whatever can be broken next to you: posts, the winch, the sluice gate, the barred door, braziers.
  smash: (E, S, r) => {
    if (S.killed) return goExit(E, S);
    const objs = ['strike', 'strike', 'shove'].map(m => [m, E.targets(S, m).filter(k => !k.endsWith(',up') && S.objs[k])]).find(([, o]) => o.length);
    return objs ? { m: objs[0], k: objs[1][Math.floor(r() * objs[1].length)] } : null;
  },
  // Stand still and let them come.
  wait: () => null,
};
POLICIES.wait.patient = true;
POLICIES.poison.patient = true;
POLICIES.leave.patient = true;

// Plays a game with a bot. `noise` is the chance each action is replaced by a random one, for variety.
function play(E, spec) {
  const r = rng(spec.pseed ?? spec.seed * 7 + 1), pick = POLICIES[spec.policy], noise = spec.noise ?? 0;
  const game = { ...spec, actions: [] };
  let S = start(E, spec);
  for (let t = 0; t < (spec.turns ?? 30) && !S.over; t++) {
    for (let i = 0; i < 12 && S.ap > 0 && !S.over; i++) {
      let a = r() < noise ? randomAct(E, S, r, [...allModes(E), 'move', 'move', 'whistle', 'raise', 'drop']) : pick(E, S, r);
      // Blocked by a guard, or nothing sensible to do: most bots shove or cut their way on, or step aside.
      if (!a && !pick.patient && r() < .85) a = randomAct(E, S, r, ['move', 'move', 'strike', 'strike', 'shove', 'door']);
      if (!a) break;
      const [S2, ok] = apply(E, S, a);
      S = S2;
      if (!ok && a.m !== 'whistle' && a.m !== 'raise' && a.m !== 'drop') break; // a bot that cannot act ends its turn
      game.actions.push(a);
    }
    if (S.over) break;
    const a = { m: 'end', fire: (spec.seed + t) * 31 + 5 };
    [S] = apply(E, S, a);
    game.actions.push(a);
  }
  return game;
}

module.exports = { hash, replay, play, apply, start, setup, view, POLICIES, allModes };
