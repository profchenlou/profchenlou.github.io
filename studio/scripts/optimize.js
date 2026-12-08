// Make every website's photos, videos and PDFs smaller (same as Site → "Make files smaller").
// Run: node scripts/optimize.js [ksl|hail|kwanminlee|all] [--dry-run]
import fs from 'node:fs';
import { loadConfig } from '../server/config.js';
import { optimizeSite, tools } from '../server/optimize.js';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const want = args.find((a) => !a.startsWith('--')) || 'all';
const mb = (n) => `${(n / 1e6).toFixed(1)} MB`;

const t = await tools();
const missing = [!t.sharp && 'photos', !t.ffmpeg && 'videos', !t.gs && !t.gsWasm && 'PDFs'].filter(Boolean);
if (missing.length) console.log(`Missing tools for ${missing.join(', ')}: run "npm install" in the Site Studio folder (the launcher does this for you).`);

for (const site of loadConfig().sites.filter((s) => want === 'all' || s.id === want)) {
  if (!fs.existsSync(site.root)) { console.log(`- ${site.name}: not on this computer (${site.root}), skipped`); continue; }
  console.log(`\n${site.name} (${site.root})${dryRun ? ' [dry run: nothing is written]' : ''}`);
  const r = await optimizeSite(site.root, { dryRun, onProgress: ({ done, total, current }) => current && process.stdout.write(`\r  ${done + 1}/${total} ${current.slice(0, 70).padEnd(70)}`) });
  process.stdout.write('\r' + ' '.repeat(90) + '\r');
  for (const x of r.results.filter((x) => x.to)) console.log(`  ${x.rel}${x.renamed ? ` -> ${x.to}` : ''}: ${mb(x.before)} -> ${mb(x.after)}`);
  for (const x of r.errors) console.log(`  ! ${x.rel}: ${x.error}`);
  console.log(`  ${r.changed} of ${r.checked} files smaller: ${mb(r.before)} -> ${mb(r.after)}`);
}
console.log('\nDone. Open Site Studio and press Publish to put the smaller files on the websites.');
