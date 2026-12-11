#!/usr/bin/env node
// Verifies WCAG AA contrast of every token pair for every (mode × accent × background) combination: 2 modes × 10 accents × 10 backgrounds = 200 palettes.
// Usage: node tools/contrast-report.mjs [--full]   (default: the 10 curated presets x 2 modes; --full: all accent/background cross-combinations)
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import vm from 'node:vm';
const require = createRequire(import.meta.url); const ts = require('typescript');
const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'libs', 'design-tokens', 'src');
const mods = {}; const load = (n) => { if (mods[n]) return mods[n].exports; const src = fs.readFileSync(path.join(dir, n + '.ts'), 'utf8'); const js = ts.transpileModule(src, { compilerOptions: { module: 'commonjs', target: 'es2020' } }).outputText; const m = { exports: {} }; mods[n] = m; vm.runInNewContext(js, { module: m, exports: m.exports, require: (r) => load(r.replace('./', '')), Math, parseInt, matchMedia: undefined, localStorage: undefined, document: undefined }); return m.exports; };
const { buildTokens, CONTRAST_PAIRS } = load('tokens'); const { PRESETS } = load('presets'); const { contrast } = load('color');
const full = process.argv.includes('--full'); let fails = 0, checks = 0; const worst = {};
const combos = full ? PRESETS.flatMap((a) => PRESETS.map((b) => [a.id, b.id])) : PRESETS.map((p) => [p.id, p.id]);
for (const mode of ['light', 'dark']) for (const [a, b] of combos) {
  const t = buildTokens(mode, a, b);
  for (const [fg, bg, min, label] of CONTRAST_PAIRS) {
    const f = t[fg], g = t[bg]; if (!f || !g || f.startsWith('rgba') || g.startsWith('rgba')) continue; const c = contrast(f, g); checks++;
    const k = label + ' [' + mode + ']'; if (!worst[k] || c < worst[k].c) worst[k] = { c, combo: a + '/' + b, min };
    if (c < min) { fails++; console.log(`FAIL ${mode} ${a}/${b}: ${label} ${fg} on ${bg} = ${c.toFixed(2)} < ${min}`); }
  }
}
console.log('\nWorst ratio per pair (minimum over all palettes):'); for (const [k, v] of Object.entries(worst)) console.log(`  ${v.c >= v.min ? 'ok  ' : 'FAIL'} ${k.padEnd(62)} ${v.c.toFixed(2)} (min ${v.min})  ${v.combo}`);
console.log(`\n${checks} checks over ${combos.length * 2} palettes, ${fails} failures`); process.exit(fails ? 1 : 0);
