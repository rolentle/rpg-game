# RPG game

A top-down, turn-based, single-character immersive sim in a high-fantasy setting. Read `HANDOFF.md` for the current state and next tasks.

- `src/`: the game in TypeScript. `src/engine/` is the rules (no browser access), `src/data/` is the map, settings and guard tables, `src/ui/` is the page. `npm run build` bundles it to `dist/index.html` (open it in a browser, no server needed) and `dist/engine.cjs` (for the tests).
- `prototypes/continuous-keep/index.html`: the original one-file prototype. Leave it unchanged: the recorded games come from it, and the split code is checked against it.
- `test/`: `npm test` builds, then runs the engine tests and replays the recorded games. `npm run typecheck` runs `tsc`. Node 22 or later to build; the tests themselves need no packages beyond the dev dependencies.
- `test/fixtures/games.json.gz`: 300 recorded games (seed, actions, a hash of every resulting state). They are the record of how the rules behave. Only run `npm run record` when the designer has asked for a rules change, and say so in the commit.

## Design rules

These come from the designer. Don't trade them away for convenience.

- **Observable labels only.** Never state what an NPC thinks, feels or is like. Show what the player could see or hear: "Pale and shaking", not "Afraid". Hidden facts go in the debug log (lines starting with `\u0001`).
- **Influence, never control.** The player can act on or against NPCs but never commands them.
- **Everything makes sense in the world.** No floating balconies, unreachable archers or unexplained pillars. Every place must be reachable.
- **Guards never appear from nowhere.** The number per map is fixed at the start.
- **Guards know only what they saw, heard or were told.** They don't know where a hidden player is. News travels by shouts and talk.
- **Temperament is learned by watching.** Guards differ, and the game never names how.
- **Rolls are for people.** Anything done to a person can fail. Acting on objects, and falling things, always works.
- **Odds are words with reasons,** not percentages.
- **Undo repeats exactly.** The same action from the same state always gives the same result.
- **Keep micro-decisions down.** An earlier prototype failed because it had too many and the plot didn't advance.

## Interface rules

- Tap a tile to see what can be done there. Actions come first in the controls, debug settings last.
- The log is one line that expands.
- The camera centers on the player and can be dragged. Guards show only when in line of sight.

## Working rules

- Keep rules separate from drawing. The engine must run without a browser, because it may be ported to Godot. `src/engine` and `src/data` must not touch `document`, `window` or the page.
- Randomness in the rules comes from the seed and state. No `Math.random` or clock reads.
- After changing rules, run the whole test suite, and report failures and weak evidence plainly.
- Ask the designer one design question at a time.
- Don't rebalance a mechanic just because it looks strong. Flag it and let the designer play it first.
