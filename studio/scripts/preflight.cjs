// Checks run by the launchers before Chen Lou Studio starts. Plain CommonJS so that it runs (and can
// explain itself) even on a Node.js that is too old for the editor.
//   exit 0  ready            exit 2  Node.js too old or Git missing (message printed)
//   exit 10 the installed parts are missing, from another computer type, or older than package-lock.json
//   --stamp  record that the parts now match (run after a successful npm install)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const dir = path.resolve(__dirname, '..');
const stampFile = path.join(dir, 'node_modules', '.chenlou-studio-installed');
const lock = path.join(dir, 'package-lock.json');
const want = crypto.createHash('sha1').update(fs.existsSync(lock) ? fs.readFileSync(lock) : '').update(`${process.platform}-${process.arch}`).digest('hex');

if (process.argv.includes('--stamp')) {
  fs.writeFileSync(stampFile, want);
  process.exit(0);
}

const major = +process.versions.node.split('.')[0];
if (major < 20) {
  console.log(`\n  Chen Lou Studio needs Node.js 20 or newer; this computer has ${process.version}.\n  Install the LTS version from https://nodejs.org and start Chen Lou Studio again.\n`);
  process.exit(2);
}
try { execFileSync('git', ['--version'], { stdio: 'ignore' }); } catch {
  console.log('\n  Chen Lou Studio needs Git. Install it from https://git-scm.com and start Chen Lou Studio again.\n');
  process.exit(2);
}
let have = '';
try { have = fs.readFileSync(stampFile, 'utf8').trim(); } catch {}
process.exit(have === want ? 0 : 10);
