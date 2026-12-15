#!/bin/sh
# Start Chen Lou Studio (Linux / macOS terminal).
cd "$(dirname "$0")" || exit 1
command -v node >/dev/null 2>&1 || { echo "Chen Lou Studio needs Node.js 20+: https://nodejs.org"; exit 1; }
command -v git >/dev/null 2>&1 || { echo "Chen Lou Studio needs Git: https://git-scm.com"; exit 1; }
# preflight: 2 = Node.js too old / Git missing, 10 = parts missing, from another computer type or outdated.
# Exit code 75 from the server means "updated, start again".
while true; do
  node scripts/preflight.cjs
  pf=$?
  [ "$pf" -eq 2 ] && exit 1
  if [ "$pf" -eq 10 ]; then
    echo "Installing what Chen Lou Studio needs (needs the internet, about a minute)…"
    npm install --omit=dev --no-audit --no-fund && node scripts/preflight.cjs --stamp || { echo "The installation did not finish. Check the internet connection and start again."; exit 1; }
  fi
  node server/index.js
  code=$?
  [ "$code" -eq 75 ] || exit "$code"
  SITE_STUDIO_NO_OPEN=1; export SITE_STUDIO_NO_OPEN
done
