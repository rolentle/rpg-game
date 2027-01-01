# Handoff: Continuous keep

Written December 31, 2026. The prototype was built in Claude chat as a single HTML file, and this moves it into a repo.

## What's here

`prototypes/continuous-keep/index.html` is an unmodified copy of the last published version. Kill the warlord, then leave by the road gate.

One continuous map: yard, guardhouse, great hall and an underground sluice. Two classes, rogue and wizard, with three actions a turn. Systems in place:

- sight, light, sound, doors that muffle noise, and a day/night cycle
- fire, water, steam, mud, and materials that burn differently
- ledges, falling objects, lifting and throwing by weight, bodies
- luring: knock, whistle, thrown stones
- temperaments and visible bearing, disguises, routines, overheard talk
- murders versus accidents, with word of mouth between guards

The rules engine sits between `/*ENGINE*/` and `/*END*/` in the page. It has no DOM access. `fresh` makes a state, `targets` lists legal tiles for an action, `act` performs one, and `endTurn` returns the frames of the enemy turn. State is plain JSON.

## Known issues

- **In the page, the UI's own `shut()` hides the engine's `shut(S,x,y)`.** `ui/app.ts` declares `shut` to close the log, and the tile menu's "Go through" label calls `shut(S,x,y)`, so it runs the log closer instead. The label never shows for a shut door, and opening a tile menu closes the log. Found while splitting the page; kept as it was so nothing changed. Rename the UI function and the label starts working, which is a change the designer should see first.
- **Fire spread isn't seeded in the live page.** `endTurn(S, rnd = Math.random)` uses `rnd` for it, and the page passes nothing. Tests pass a seeded generator.
- **Undo stops at the start of the turn.** Ending a turn clears the undo history.
- **Health dots under guards show exact health,** which breaks the observable-labels rule.
- **The uniform and the poisoned wine look too strong.** In earlier bot tests, a uniform cut being spotted on the way in to 0-1%, and the wine killed the warlord in 100 of 100 games. Left alone until the designer has played them.
- **The older test scripts weren't kept.** The recorded games now run knocking, disguise, word of mouth, accidents, fire, the flood and both classes through the engine, and check that every step gives the same result. That catches any change, but asserts nothing about what the result should be. Task 3 is still to write those assertions.

## First tasks

1. **Done:** the page is split into TypeScript modules (`src/engine`, `src/data`, `src/ui`), with no change in behavior. It was checked against 300 recorded games (`test/fixtures/games.json.gz`), which the modules replay exactly, and against the original page in a browser. The UI is two files, `ui/app.ts` and `ui/sprites.ts`; `app.ts` is still the old page script, because its state (`S`, `undo`, `sel`, `view`) is shared by `draw()` and the tap menus. Splitting it further means moving that state into one object first. Types are loose (`any` at the edges). The fixtures can also check a later port.
2. Seed the fire spread.
3. Add tests for knocking, disguise, word of mouth and accidents.
4. Move the map, guards, routines and items into data files.
5. Build one complete mission: goal, preparation, raid, escape, consequence. Settle the first open question below before this.

## Open questions for the designer

Ask these one at a time.

1. What is the player there to do in the next scenario: steal, rescue, frame someone, sabotage, or survive? Something other than assassination would test more of the systems.
2. Once in a guard's uniform, is it still tense, or does it feel already won?
3. Should undo reach back past the start of the turn?
4. Is this for release, or for the designer and friends? That affects when to move engines.

## Engine direction

The designer's earlier plan is a Rust simulation core with a Godot client. The suggestion, not yet decided, is to prove one full mission here first, then port the rules with no graphics and compare them against the recorded games.

Procedural generation and deeper NPC social systems are set aside for now.
