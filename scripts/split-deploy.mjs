/* Moves the files of worker/site/more-files.js from .deploy/site to .deploy/more, for the second static Worker
   (docs/premium-vault.md, "File limit"). Runs after scripts/build-deploy.mjs and scripts/bake-chrome.mjs. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MORE_FILE } from '../worker/site/more-files.js';

const OUT = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), '.deploy');
const SITE = path.join(OUT, 'site'), MORE = path.join(OUT, 'more');
const MAX_FILES = 19500; // of the 20,000 a Worker may hold on the free plan
fs.rmSync(MORE, { recursive: true, force: true });
let left = 0, moved = 0;
for (const e of fs.readdirSync(SITE, { recursive: true, withFileTypes: true })) {
  if (!e.isFile()) continue;
  const full = path.join(e.parentPath ?? e.path, e.name), rel = path.relative(SITE, full).split(path.sep).join('/');
  if (!MORE_FILE.test(rel)) { left++; continue; }
  const dest = path.join(MORE, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.renameSync(full, dest); moved++;
}
fs.copyFileSync(path.join(SITE, '_headers'), path.join(MORE, '_headers'));
if (!moved) throw new Error('split-deploy: nothing to move, is .deploy/site built?');
if (left > MAX_FILES || moved > MAX_FILES) throw new Error(`split-deploy: ${left} and ${moved} files, over ${MAX_FILES}: move another folder (worker/site/more-files.js)`);
console.log(`.deploy/site keeps ${left} files, .deploy/more takes ${moved}`);
