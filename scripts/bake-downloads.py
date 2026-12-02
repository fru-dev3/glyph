#!/usr/bin/env python3
"""Bake the family download total into every page, so the number on screen keeps growing.

GitHub's counts are lossy: a rolling release that replaces Glyph-Jot.dmg gives the new asset a
count of 0, and a repo that went private answers 404 to a visitor's browser. So the true total is
kept in a ledger (scripts/downloads-ledger.json: the highest count ever seen for each asset id,
plus `carried`, what was counted before the ledger began) and never goes down.

Each page gets two numbers: data-floor, the public repos' live total right now, and data-offset,
everything else (private repos, replaced assets, carried). The browser shows
offset + max(live public total, floor), so every new public download moves it.
"""
import glob, json, os, re, subprocess, sys

LEDGER = os.path.join(os.path.dirname(__file__), "downloads-ledger.json")
ATTR = re.compile(r'data-downloads="([^"]+)" data-match="([^"]+)" data-floor="\d+"(?: data-offset="\d+")?')

def assets(repo):
    out = subprocess.run(["gh", "api", f"repos/{repo}/releases", "--paginate",
                          "-q", ".[].assets[] | [.id, .name, .download_count] | @json"],
                         capture_output=True, text=True)
    if out.returncode:
        sys.exit(f"could not read {repo}: pages left as they are")
    return [json.loads(l) for l in out.stdout.splitlines()]

def public(repo):
    out = subprocess.run(["gh", "repo", "view", repo, "--json", "visibility", "-q", ".visibility"],
                         capture_output=True, text=True)
    return out.stdout.strip() == "PUBLIC"

pages = glob.glob("docs/**/index.html", recursive=True)
m = next((m for p in pages for m in [ATTR.search(open(p).read())] if m and "," in m.group(1)), None)
if not m:
    sys.exit("no family total on any page")
repos, rx = [r.strip() for r in m.group(1).split(",")], re.compile(m.group(2).replace("\\\\", "\\"))

ledger = json.load(open(LEDGER)) if os.path.exists(LEDGER) else {"carried": 0, "assets": {}}
live_public = 0
for repo in repos:
    is_public = public(repo)
    for aid, name, count in assets(repo):
        if not rx.search(name):
            continue
        key = str(aid)
        ledger["assets"][key] = max(ledger["assets"].get(key, 0), count)
        if is_public:
            live_public += count
total = ledger["carried"] + sum(ledger["assets"].values())
offset = total - live_public
json.dump(ledger, open(LEDGER, "w"), indent=0, sort_keys=True)

attr = lambda m: f'data-downloads="{m.group(1)}" data-match="{m.group(2)}" data-floor="{live_public}" data-offset="{offset}"'
for path in pages:
    html = open(path).read()
    new = ATTR.sub(lambda m: attr(m) if "," in m.group(1) else m.group(0), html)
    if new != html:
        open(path, "w").write(new)
print(f"family downloads: {total} (public live {live_public} + offset {offset})")
