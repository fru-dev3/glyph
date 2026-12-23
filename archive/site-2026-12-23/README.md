# Retired app pages, 2026-12-23

Glyph Well, Wealth, Life, CRM, Omega and Connect were taken off the site to focus on the core:
Bot, Jot, Ibis, Rig, Time, Arena and Cast. They are paused, not deleted.

Here: each app's pages and pictures, its live demo (`live/`), its rivals data (`rivals/`) and its
entries from `docs/apps.json` and `scripts/compare.json`. Published builds stay on GitHub releases.

To bring one back: move its folder to `docs/<app>`, its demo to `docs/live/` and its rivals file to
`scripts/rivals/`; restore its entries in the two JSON files (and `home.layers` and `home.calc` in
compare.json); restore its icon in `scripts/sync-icons.sh`; remove its redirects from `vercel.json`;
add its slide and tab to `docs/index.html` (see this commit's diff); then run
`python3 scripts/ribbon.py <app> home` and `scripts/ship.sh`.

## Glyph Bot, retired the same day

Glyph Bot's page is in `bot/`, its live window in `live/bot.js`, its rivals in `rivals/bot.json`, and its
entries in `bot-apps.json` and `bot-compare.json`. Its repo, glyph-studio, stays open: every Glyph app is
downloaded from its releases. To bring the page back, undo this commit's changes to `docs/`, `scripts/` and
`vercel.json`.
