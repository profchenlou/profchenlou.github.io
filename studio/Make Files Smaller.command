#!/bin/bash
# Double-click: shrink the photos, videos and PDFs of all three websites (Chen Lou Studio must be installed).
cd "$(dirname "$0")" || exit 1
command -v node >/dev/null 2>&1 || { osascript -e 'display alert "Chen Lou Studio needs Node.js" message "Install the LTS version from nodejs.org first."' >/dev/null 2>&1; exit 1; }
[ -d node_modules ] || npm install --omit=dev --no-audit --no-fund
node scripts/optimize.js all
echo
read -r -p "Press Enter to close this window." _
