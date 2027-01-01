// Records the games in test/lib/scenarios.js against the reference engine (the original page) into
// test/fixtures/games.json.gz. Run `node test/record.js`. Replaying them is test/replay.test.js.
//
// The recording is the record of how the prototype behaves. Only re-record on purpose, when the designer
// changes the rules, and say so in the commit.
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib');
const E = require('./lib/reference'), P = require('./lib/play'), scenarios = require('./lib/scenarios');

const OUT = path.join(__dirname, 'fixtures/games.json.gz');
// Full states are kept at the start and after every fifth action and the last, enough to see where a difference begins.
const keep = (i, S, a) => i === -1 || i % 5 === 4 || S.over;

const games = scenarios.map((spec, n) => {
  const game = P.play(E, spec), rec = P.replay(E, game, keep);
  return { id: n, name: spec.name, seed: spec.seed, cls: spec.cls, setup: spec.setup ?? [], actions: game.actions, ...rec };
});

if (process.argv.includes('--check')) { // does recording again give the same bytes?
  const old = JSON.parse(zlib.gunzipSync(fs.readFileSync(OUT)));
  const same = JSON.stringify(old) === JSON.stringify(JSON.parse(JSON.stringify(games)));
  console.log(same ? 'Recording again gives identical fixtures.' : 'DIFFERENT: recording is not repeatable'); process.exit(same ? 0 : 1);
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, zlib.gzipSync(JSON.stringify(games), { level: 9 }));

const tally = {};
for (const g of games) { const k = `${g.cls}: ${g.final.over || 'still going'}${g.final.killed ? ' (warlord dead)' : ''}`; tally[k] = (tally[k] || 0) + 1; }
console.log(`${games.length} games, ${games.reduce((n, g) => n + g.actions.length, 0)} actions, ${(fs.statSync(OUT).size / 1e6).toFixed(2)} MB`);
console.log(tally);
