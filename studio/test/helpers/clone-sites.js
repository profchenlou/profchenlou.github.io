// Throwaway copies of the three site repos + a config pointing Site Studio at them.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { SITE_ROOTS } from './sites.js';

const IDS = { koreanstudieslab: 'ksl', hail: 'hail', 'profkwanminlee.github.io': 'kwanminlee' };

export function cloneSites({ basePort = 4700 } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'site-studio-e2e-'));
  const sites = {};
  SITE_ROOTS.forEach((root, i) => {
    const name = path.basename(root);
    const dest = path.join(dir, name);
    execFileSync('git', ['clone', '--quiet', '--local', root, dest]);
    // Same GitHub remote as the real repo, so permission checks behave the same.
    const url = execFileSync('git', ['-C', root, 'remote', 'get-url', 'origin']).toString().trim();
    execFileSync('git', ['-C', dest, 'remote', 'set-url', 'origin', url]);
    // Include uncommitted work from the real folder so tests see the current site.
    const patch = execFileSync('git', ['-C', root, 'diff', 'HEAD', '--binary'], { maxBuffer: 1 << 30 });
    if (patch.length) execFileSync('git', ['-C', dest, 'apply', '--whitespace=nowarn'], { input: patch });
    for (const f of execFileSync('git', ['-C', root, 'ls-files', '--others', '--exclude-standard', '-z']).toString().split('\0').filter(Boolean)) {
      fs.mkdirSync(path.dirname(path.join(dest, f)), { recursive: true });
      fs.copyFileSync(path.join(root, f), path.join(dest, f));
    }
    execFileSync('git', ['-C', dest, 'add', '-A']);
    execFileSync('git', ['-C', dest, '-c', 'user.name=Site Studio Test', '-c', 'user.email=test@localhost', 'commit', '-qm', 'Test baseline', '--allow-empty']);
    sites[IDS[name]] = { path: dest, port: basePort + 1 + i };
  });
  const config = path.join(dir, 'config.json');
  fs.writeFileSync(config, JSON.stringify({ hubPort: basePort, openBrowser: false, sites }, null, 2));
  const data = path.join(dir, 'appdata');
  fs.mkdirSync(data);
  return { dir, config, data, sites, cleanup: () => fs.rmSync(dir, { recursive: true, force: true }) };
}
