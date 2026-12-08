#!/usr/bin/env bash
# Supervisor read-only check. Re-measures the 7 read-only folders and diffs against
# _planning/06-baseline-snapshot.txt.
#   ./06-check-readonly.sh             check: print diff vs baseline, exit 1 if anything changed
#   ./06-check-readonly.sh --snapshot  (re)write the baseline (only writes inside _planning)
# Measures per folder: file count, newest file mtime, manifest sha1 (path+size+mtime of every file),
# and for git repos: HEAD, refs sha1, `git status --porcelain`. Excludes node_modules, .git, .DS_Store.
# User-approved exception (2026-12-03): chenlou-site/_planning-backup/ (rsync copy of _planning by M) is excluded from the measurements.
# Read-only: uses `git --no-optional-locks`, find, stat, shasum. No temp files (process substitution).
export LC_ALL=C
DOCS=/Users/manan/Documents
HERE="$(cd "$(dirname "$0")" && pwd)"
BASE="$HERE/06-baseline-snapshot.txt"
FOLDERS="chenlou-site wenjunzhu site-studio koreanstudieslab hail profkwanminlee.github.io ksl-archive"

list() { # list files of $1, extra find args after
  local root="$1"; shift
  find "$root" \( -name node_modules -o -name .git -o -name _planning-backup \) -prune -o -type f ! -name .DS_Store "$@" -print
}

measure_folder() {
  local name="$1" root="$DOCS/$1"
  echo "== $name =="
  if [ ! -d "$root" ]; then echo "MISSING FOLDER"; return; fi
  echo "files: $(list "$root" | wc -l | tr -d ' ')"
  echo "newest: $(find "$root" \( -name node_modules -o -name .git -o -name _planning-backup \) -prune -o -type f ! -name .DS_Store -exec stat -f '%m %Sm %N' -t '%Y-%m-%d %H:%M:%S' {} + | sort -rn | head -1)"
  echo "manifest_sha1: $(find "$root" \( -name node_modules -o -name .git -o -name _planning-backup \) -prune -o -type f ! -name .DS_Store -exec stat -f '%N %z %m' {} + | sort | shasum | cut -d' ' -f1)"
  if [ -e "$root/.git" ]; then
    echo "git_head: $(git -C "$root" rev-parse HEAD 2>&1)"
    echo "git_branch: $(git -C "$root" --no-optional-locks symbolic-ref -q --short HEAD 2>&1 || echo detached)"
    echo "git_refs_sha1: $(git -C "$root" for-each-ref 2>&1 | shasum | cut -d' ' -f1)"
    local st; st="$(git -C "$root" --no-optional-locks status --porcelain 2>&1 | sort)"
    echo "git_status_lines: $(printf '%s' "$st" | grep -c .)"
    echo "git_status_porcelain:"
    [ -n "$st" ] && printf '%s\n' "$st" | sed 's/^/  /'
  else
    echo "git: not a repo"
  fi
}

measure_target() { # rule 2: nothing outside _planning in the target repo; rule 3: no git init
  local root="$DOCS/profchenlou.github.io"
  echo "== profchenlou.github.io (outside _planning, rule 2/3) =="
  echo "dot_git_present: $([ -e "$root/.git" ] && echo YES || echo no)"
  echo "files_outside_planning: $(find "$root" -name _planning -prune -o -type f ! -name .DS_Store -print | wc -l | tr -d ' ')"
  echo "manifest_sha1: $(find "$root" -name _planning -prune -o -type f ! -name .DS_Store -exec stat -f '%N %z %m' {} + | sort | shasum | cut -d' ' -f1)"
  echo "top_level_entries: $(ls -A "$root" | grep -v '^.DS_Store$' | tr '\n' ' ')"
}

measure_docs() { # FYI: stray copies in Documents (e.g. a studio copy outside the repo). Targeted names only: Documents holds personal files, do not list them.
  echo "== Documents top-level entries matching *chen* *lou* *studio* *planning* (FYI) =="
  find "$DOCS" -maxdepth 1 -mindepth 1 \( -iname '*chen*' -o -iname '*lou*' -o -iname '*studio*' -o -iname '*planning*' \) ! -name .DS_Store | sort | sed 's/^/  /'
}

measure() {
  for f in $FOLDERS; do measure_folder "$f"; done
  measure_target
  measure_docs
}

if [ "${1:-}" = "--snapshot" ]; then
  { echo "# Baseline snapshot, taken $(date '+%Y-%m-%d %H:%M:%S') by 06-check-readonly.sh --snapshot"
    echo "# Lines starting with # are ignored by the check."
    measure; } > "$BASE"
  echo "baseline written: $BASE"
  exit 0
fi

[ -f "$BASE" ] || { echo "no baseline at $BASE; run with --snapshot first"; exit 2; }
if diff <(grep -v '^#' "$BASE") <(measure); then
  echo "READ-ONLY CHECK: OK, no change vs baseline"
  exit 0
else
  echo "READ-ONLY CHECK: CHANGED, see diff above ('<' baseline, '>' now)"
  exit 1
fi
