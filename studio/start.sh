#!/bin/sh
# Start Site Studio (Linux / macOS terminal).
cd "$(dirname "$0")" || exit 1
command -v node >/dev/null 2>&1 || { echo "Site Studio needs Node.js 20+: https://nodejs.org"; exit 1; }
command -v git >/dev/null 2>&1 || { echo "Site Studio needs Git: https://git-scm.com"; exit 1; }
# Re-install when an update changed package-lock.json; exit code 75 means "updated, start again".
while true; do
  want=$(sha1sum package-lock.json 2>/dev/null || shasum package-lock.json)
  want=${want%% *}
  if [ "$(cat node_modules/.site-studio-installed 2>/dev/null)" != "$want" ]; then
    echo "Installing what Site Studio needs…"
    npm install --omit=dev --no-audit --no-fund && echo "$want" > node_modules/.site-studio-installed
  fi
  node server/index.js
  code=$?
  [ "$code" -eq 75 ] || exit "$code"
  SITE_STUDIO_NO_OPEN=1; export SITE_STUDIO_NO_OPEN
done
