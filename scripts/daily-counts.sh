#!/usr/bin/env bash
#
# Run once a day from cron: bake the real download total and stars into every page, commit,
# push and ship, so counts a visitor cannot read live (private repos, replaced assets) still move.
# --force ships even with no change (to test the whole path). Skips when the tree has anyone's uncommitted work: never ship what is not committed.
#
set -euo pipefail
cd "$(dirname "$0")/.."

[ -z "$(git status --porcelain)" ] || { echo "$(date): tree not clean, skipped"; exit 0; }
git pull -q --ff-only

node scripts/fetch-stargazers.mjs || true
python3 scripts/bake-downloads.py

changed=$(git status --porcelain)
if [ -n "$changed" ]; then
  git add docs scripts/downloads-ledger.json
  git commit -q -m "Counts: daily bake of downloads and stars"
  git push -q
fi
if [ -n "$changed" ] || [ "${1:-}" = "--force" ]; then   # --force: ship anyway, to test the path
  ./scripts/ship.sh
  git checkout -q -- docs   # anything ship.sh re-baked a second later waits for tomorrow
else
  echo "$(date): no change"
fi
