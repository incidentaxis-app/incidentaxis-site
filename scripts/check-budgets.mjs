// Size budgets for the landing page. Run from the repo root: node scripts/check-budgets.mjs
// Exit 1 when any budget is exceeded. Budgets exist so page weight never grows silently.
// Budgets last reviewed 2026-12-03.
import { statSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const KB = 1024, MB = 1024 * 1024;
const BUDGETS = {
  pageCodeBytes: 60 * KB,        // index.html (all CSS/JS is inline today)
  firstLoadBytes: 120 * KB,      // index.html + hero poster — what paints before any video
  loopBytes: 3 * MB,             // any single scenario loop
};
let fail = 0;
const size = (p) => (existsSync(p) ? statSync(p).size : null);
const fmt = (n) => (n >= MB ? (n / MB).toFixed(2) + ' MB' : Math.round(n / KB) + ' KB');

const html = size('index.html');
console.log(`index.html: ${fmt(html)} (budget ${fmt(BUDGETS.pageCodeBytes)})`);
if (html > BUDGETS.pageCodeBytes) { console.log('  OVER: page code budget'); fail = 1; }

const hero = size('assets/posters/electric-vehicle-fire-portrait.jpg');
const first = (html ?? 0) + (hero ?? 0);
console.log(`first load before video: ${fmt(first)} (budget ${fmt(BUDGETS.firstLoadBytes)})`);
if (first > BUDGETS.firstLoadBytes) { console.log('  OVER: first-load budget'); fail = 1; }

if (existsSync('loops')) {
  for (const f of readdirSync('loops').filter((x) => x.endsWith('.mp4')).sort()) {
    const s = size(join('loops', f));
    const over = s > BUDGETS.loopBytes;
    console.log(`loops/${f}: ${fmt(s)}${over ? '  OVER loop budget' : ''}`);
    if (over) fail = 1;
  }
}
process.exit(fail);
