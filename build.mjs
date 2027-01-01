// Builds two things from src/:
//   dist/index.html  the playable page, with the whole game inlined (open it in a browser, no server needed)
//   dist/engine.cjs  the rules engine alone, for the tests (Node, no browser)
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

mkdirSync('dist', { recursive: true });
const common = { bundle: true, target: 'es2022', logLevel: 'warning' };

const page = await build({ ...common, entryPoints: ['src/main.ts'], format: 'iife', write: false });
// "</script" inside the bundle would end the tag early
const js = page.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
writeFileSync('dist/index.html', readFileSync('src/index.html', 'utf8').replace('/*BUNDLE*/', () => js));

await build({ ...common, entryPoints: ['src/engine/index.ts'], format: 'cjs', platform: 'node', outfile: 'dist/engine.cjs' });
