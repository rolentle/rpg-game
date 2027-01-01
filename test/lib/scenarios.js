// The games to record. Each is a seed, a class, a bot and, where a situation is hard to reach by playing on,
// setup edits to the starting state. Ids: 1-4 guardhouse, 11-14 sluice, 21-24 yard, 30-32 hall (30 is the warlord).
const ALL = [1, 2, 3, 4, 11, 12, 13, 14, 21, 22, 24, 30, 31, 32];
const only = (...ids) => [{ op: 'keep', ids }];
const wine = { op: 'set', path: ['objs', '14,1', 'bad'], value: 1 };
const at = (x, y, id = 0, up = 0) => ({ op: 'move', id, x, y, up });

const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const both = f => ['rogue', 'wizard'].flatMap(cls => f(cls));

module.exports = [
  // Played as a person would, with no help: mostly loses, sometimes gets out.
  ...both(cls => range(24, i => ({ name: 'random', seed: i, cls, policy: 'random', turns: 30 }))),
  ...both(cls => range(10, i => ({ name: 'wander', seed: 100 + i, cls, policy: 'hunt', noise: .3, turns: 40 }))),
  ...both(cls => range(10, i => ({ name: 'lure', seed: 200 + i, cls, policy: 'lure', noise: .1, turns: 40 }))),
  ...both(cls => range(8, i => ({ name: 'caster', seed: 300 + i, cls, policy: 'caster', noise: .15, turns: 40 }))),
  ...both(cls => range(6, i => ({ name: 'hunt', seed: 400 + i, cls, policy: 'hunt', noise: .05, turns: 40 }))),
  ...both(cls => range(6, i => ({ name: 'disguise', seed: 500 + i, cls, policy: 'disguise', noise: .05, turns: 40 }))),
  // The wine kills the warlord while the player waits in the sluice, then he walks out.
  ...both(cls => range(8, i => ({ name: 'wine, guards gone', seed: 600 + i, cls, policy: 'leave', turns: 60, setup: [...only(30, 31), wine, at(1, 29)] }))),
  ...both(cls => range(6, i => ({ name: 'wine, some guards', seed: 650 + i, cls, policy: 'leave', noise: .05, turns: 60, setup: [...only(30, 31, 32, 22, 24), wine, at(1, 29)] }))),
  // Pour the vial by hand at the table in the hall.
  ...both(cls => range(6, i => ({ name: 'poison by hand', seed: 700 + i, cls, policy: 'poison', turns: 50, setup: [...only(30, 31, 32), at(13, 2)] }))),
  // Duels and fights with few guards, so the fight itself is recorded and not just the way there.
  ...both(cls => range(6, i => ({ name: 'duel', seed: 800 + i, cls, policy: 'hunt', turns: 40, setup: only(30) }))),
  ...both(cls => range(6, i => ({ name: 'duel, bodyguard', seed: 850 + i, cls, policy: 'hunt', turns: 40, setup: only(30, 31) }))),
  // Uniform: take a guardhouse man and wear his coat.
  ...both(cls => range(6, i => ({ name: 'uniform', seed: 900 + i, cls, policy: 'disguise', turns: 40, setup: [...only(1, 2, 3, 30, 31), at(6, 7)] }))),
  // Break things: the winch (chandelier), posts (ledge), the sluice gate (flood), the barred door, braziers.
  ...both(cls => [[8, 1, 'winch'], [2, 1, 'post'], [1, 27, 'sluice gate'], [12, 9, 'great door'], [4, 5, 'brazier'], [10, 11, 'brazier, yard'], [5, 24, 'brazier, sluice']]
    .flatMap(([x, y, what], j) => range(3, i => ({ name: 'smash ' + what, seed: 1000 + j * 10 + i, cls, policy: 'smash', noise: .1, turns: 25, setup: [at(x, y), ...(what === 'sluice gate' ? only(11, 12) : [])] })))),
  // Fire and water from a wizard, with guards about.
  ...range(8, i => ({ name: 'wizard in the hall', seed: 1200 + i, cls: 'wizard', policy: 'caster', turns: 30, setup: [...only(30, 31, 32), at(13, 5)] })),
  ...range(6, i => ({ name: 'wizard in the yard', seed: 1250 + i, cls: 'wizard', policy: 'caster', turns: 30, setup: [...only(21, 22, 24), at(8, 13)] })),
  // Bows, and the wave spell with things loose to push.
  ...range(12, i => ({ name: 'archery, yard', seed: 1400 + i, cls: 'rogue', policy: 'sniper', turns: 25, setup: [...only(21, 22, 24), at(8, 14)] })),
  ...range(8, i => ({ name: 'archery, guardhouse', seed: 1420 + i, cls: 'rogue', policy: 'sniper', turns: 25, setup: [...only(1, 2, 3, 4), at(3, 6)] })),
  ...range(8, i => ({ name: 'wave', seed: 1440 + i, cls: 'wizard', policy: 'waver', noise: .1, turns: 30, setup: [...only(2, 3), at(5, 5)] })),
  ...range(6, i => ({ name: 'wave, hall', seed: 1460 + i, cls: 'wizard', policy: 'waver', noise: .1, turns: 30, setup: [...only(32), at(11, 4)] })),
  // Nobody does anything: day and night pass, guards talk, word gets round.
  ...both(cls => range(3, i => ({ name: 'idle', seed: 1300 + i, cls, policy: 'leave', turns: 70, setup: only(1, 2, 3, 4, 21, 22, 24, 30, 31, 32, 11, 12, 13, 14) }))),
];
module.exports.ALL = ALL;
