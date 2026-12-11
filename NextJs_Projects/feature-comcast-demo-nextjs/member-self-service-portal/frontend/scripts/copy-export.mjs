// Mirrors the old Vite `build.outDir: '../build'`: backend/app.js serves
// <repo-root>/build, so publish the static export there.
import { cpSync, rmSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'out');
const dest = resolve(root, '..', 'build');
if (!existsSync(out)) throw new Error('out/ not found - run `next build` first');
rmSync(dest, { recursive: true, force: true });
cpSync(out, dest, { recursive: true });
console.log(`Exported static site to ${dest}`);
