// Configuration, site profiles, per-user app data and the launch token.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';

export const APP_DIR = path.resolve(import.meta.dirname, '..');

export function appDataDir() {
  const home = os.homedir();
  const dir = process.env.SITE_STUDIO_DATA
    || (process.platform === 'darwin' ? path.join(home, 'Library', 'Application Support', 'Chen Lou Studio')
      : process.platform === 'win32' ? path.join(process.env.APPDATA || path.join(home, 'AppData', 'Roaming'), 'Chen Lou Studio')
        : path.join(process.env.XDG_DATA_HOME || path.join(home, '.local', 'share'), 'chenlou-studio'));
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function loadConfig() {
  const file = process.env.SITE_STUDIO_CONFIG || path.join(APP_DIR, 'config.json');
  const cfg = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
  const sitesDir = cfg.sitesDir || path.resolve(APP_DIR, '..');
  const profiles = fs.readdirSync(path.join(APP_DIR, 'sites')).filter((f) => f.endsWith('.json')).sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(APP_DIR, 'sites', f), 'utf8')));
  const sites = profiles.map((p) => {
    const over = cfg.sites?.[p.id] || {};
    return { ...p, ...over, root: path.resolve(over.path || path.join(sitesDir, p.folder)) };
  });
  return {
    hubPort: cfg.hubPort || 4610,
    // Publishing is on (after connecting GitHub in the editor) unless config.json says "localOnly": true.
    // The older "allowPublish": false is ignored: it came with the template, nobody chose it.
    allowPublish: cfg.localOnly !== true,
    githubClientId: cfg.githubClientId || process.env.CHENLOU_STUDIO_GITHUB_CLIENT_ID || '',
    openBrowser: cfg.openBrowser !== false && !process.env.SITE_STUDIO_NO_OPEN,
    sitesDir,
    sites,
  };
}

// Persisted so a server restart doesn't log the browser out; 0600 because it guards file writes.
export function launchToken() {
  if (process.env.SITE_STUDIO_TOKEN) return process.env.SITE_STUDIO_TOKEN;
  const f = path.join(appDataDir(), 'session-token');
  try { const t = fs.readFileSync(f, 'utf8').trim(); if (t.length >= 32) return t; } catch {}
  const t = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(f, t, { mode: 0o600 });
  return t;
}
