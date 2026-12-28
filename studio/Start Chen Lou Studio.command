#!/bin/bash
# Double-click to start Chen Lou Studio (macOS). Keep the window open while editing.
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  osascript -e 'display alert "Chen Lou Studio needs Node.js" message "Install the LTS version from nodejs.org, then open Chen Lou Studio again."' >/dev/null 2>&1
  open "https://nodejs.org/en/download"
  exit 1
fi
# macOS always has a "git" command, but it only works once Apple's command line tools are installed.
if ! git --version >/dev/null 2>&1; then
  xcode-select --install >/dev/null 2>&1
  osascript -e 'display alert "Chen Lou Studio needs Git" message "Choose Install in the window from Apple, wait until it finishes, then open Chen Lou Studio again."' >/dev/null 2>&1
  exit 1
fi

# Install the parts Chen Lou Studio needs: on the first start, and again whenever an update changed them
# or they came from another type of computer (scripts/preflight.cjs: 2 = Node.js too old, 10 = install).
deps() {
  node scripts/preflight.cjs
  local pf=$?
  if [ "$pf" -eq 2 ]; then
    osascript -e 'display alert "Chen Lou Studio needs a newer Node.js" message "Install the LTS version from nodejs.org, then open Chen Lou Studio again."' >/dev/null 2>&1
    open "https://nodejs.org/en/download"
    exit 1
  fi
  [ "$pf" -eq 0 ] && return 0
  if [ -d node_modules ]; then
    osascript -e 'display dialog "Chen Lou Studio was updated and needs to install a few new parts (about a minute, needs the internet)." buttons {"Later", "Install now"} default button "Install now" with title "Chen Lou Studio"' >/dev/null 2>&1 || return 0
  fi
  echo "Installing what Chen Lou Studio needs (one time)…"
  npm install --omit=dev --no-audit --no-fund && node scripts/preflight.cjs --stamp
}

deps
exec node server/index.js
