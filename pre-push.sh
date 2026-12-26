#!/usr/bin/env bash
#
# Every check that must pass before pushing. The Git pre-push hook runs it, and
# it can be run by hand from anywhere: ./pre-push.sh

set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"

required="$(tr -d '[:space:]v' < .nvmrc)"

node_major() {
  node --version 2>/dev/null | sed -E 's/^v([0-9]+).*/\1/' || true
}

# Git clients do not always load the shell profile, so try nvm before failing.
if [[ "$(node_major)" != "$required" ]]; then
  nvm_script="${NVM_DIR:-$HOME/.nvm}/nvm.sh"

  if [[ -s "$nvm_script" ]]; then
    # nvm is not written for strict mode.
    set +eu
    # shellcheck disable=SC1090
    . "$nvm_script" --no-use
    nvm use "$required" >/dev/null 2>&1
    set -eu
  fi
fi

if [[ "$(node_major)" != "$required" ]]; then
  echo "✗ Node.js $required is required (see .nvmrc) and could not be started." >&2

  if [[ "$(node --version 2>&1)" == *libatomic* ]]; then
    echo "  A system library is missing: sudo apt install libatomic1" >&2
  else
    echo "  Install it with: nvm install $required" >&2
  fi

  exit 1
fi

if ! command -v pnpm >/dev/null; then
  echo "✗ pnpm is required. See https://pnpm.io/installation" >&2
  exit 1
fi

if [[ ! -d node_modules ]]; then
  echo "✗ Dependencies are missing. Run: pnpm install" >&2
  exit 1
fi

run() {
  local name="$1" started=$SECONDS
  shift

  printf '\n▶ %s\n' "$name"

  if ! "$@"; then
    printf '\n✗ %s failed.\n' "$name" >&2
    exit 1
  fi

  printf '✓ %s (%ss)\n' "$name" "$((SECONDS - started))"
}

# Fastest first, so a mistake shows up early.
run "Prettier" pnpm --silent format:check
run "ESLint" pnpm --silent lint
run "TypeScript" pnpm --silent typecheck
run "Tests" pnpm --silent test
run "Migrations" pnpm --silent check:migrations
run "Database tests" pnpm --silent test:db
# With the content of the repository: a check must not depend on the database in
# .env.local, which may be production.
run "Build" env USE_STATIC_CONTENT=true pnpm --silent build

printf '\n✓ All checks passed in %ss.\n' "$SECONDS"
