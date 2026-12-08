#!/bin/bash
# Double-click to start Site Studio (macOS). Keep the window open while editing.
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  osascript -e 'display alert "Site Studio needs Node.js" message "Install the LTS version from nodejs.org, then open Site Studio again."' >/dev/null 2>&1
  open "https://nodejs.org/en/download"
  exit 1
fi
if ! command -v git >/dev/null 2>&1; then xcode-select --install; exit 1; fi

# Install the parts Site Studio needs: on the first start, and again whenever an update changed them
# (package-lock.json differs from what was installed last time).
deps() {
  local want stamp=node_modules/.site-studio-installed
  want=$(shasum package-lock.json 2>/dev/null | cut -d' ' -f1)
  [ -f "$stamp" ] && [ "$(cat "$stamp")" = "$want" ] && return 0
  if [ -d node_modules ]; then
    osascript -e 'display dialog "Site Studio was updated and needs to install a few new parts (about a minute, needs the internet)." buttons {"Later", "Install now"} default button "Install now" with title "Site Studio"' >/dev/null 2>&1 || return 0
  fi
  echo "Installing what Site Studio needs (one time)…"
  npm install --omit=dev --no-audit --no-fund && echo "$want" > "$stamp"
}

# Exit code 75 means "updated, start again".
while true; do
  deps
  node server/index.js
  code=$?
  [ "$code" -eq 75 ] || exit "$code"
  echo "Restarting Site Studio after the update…"
  export SITE_STUDIO_NO_OPEN=1
done
