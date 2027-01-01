// The original rules engine, loaded straight out of the prototype page without a browser.
// This is the reference the recorded games come from. It stays as it was written, so the
// split modules (and any later port) can be checked against it.
const fs = require('node:fs'), path = require('node:path');
const page = path.join(__dirname, '../../prototypes/continuous-keep/index.html');
const src = fs.readFileSync(page, 'utf8').split('/*ENGINE*/')[1].split('/*END*/')[0];
const names = ['MAP', 'K', 'fresh', 'plan', 'act', 'targets', 'endTurn', 'me', 'clear', 'wall', 'under', 'phase', 'whistle', 'raise', 'drop', 'SPELL', 'clone',
  'reach', 'gate', 'un', 'node', 'where', 'aloft', 'stairs', 'high', 'at',
  // what the page reads to draw and to explain things
  'intent', 'watched', 'bowReach', 'odds', 'menace', 'lit', 'canSee', 'clock', 'area', 'roster', 'kindAt'];
const load = (edit = s => s) => new Function(edit(src) + `;return{${names.join(',')}}`)();
module.exports = load();
// A copy with its source edited, for checking that the recorded games notice a change to the rules.
module.exports.load = load;
