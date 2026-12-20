#!/bin/zsh
set -eu
repo=${0:A:h:h}
test_dir=$(mktemp -d)
trap 'command rm -r -- "$test_dir"' EXIT
mkdir -p "$test_dir/bin"
cat > "$test_dir/bin/agy" <<'STUB'
#!/bin/zsh
printf '<%s>\n' "$@"
STUB
cat > "$test_dir/bin/tmux" <<'STUB'
#!/bin/zsh
print -r -- "${(j: :)@}" >> "$GLYPH_TEST_TMUX"
case $1 in new-session|split-window) print -r -- '%1';; esac
STUB
chmod +x "$test_dir/bin/agy" "$test_dir/bin/tmux"
export PATH="$test_dir/bin:$PATH"
export GLYPH_LOG=0 GLYPH_TITLE=0 GLYPH_MACHINE=test GLYPH_FMT=stamp
export GLYPH_STATE="$test_dir/state" GLYPH_TEST_TMUX="$test_dir/tmux.log"
# Point every lookup at the sandbox. Without this the suite reads whatever
# agents.tsv and names.tsv the person running it happens to have, and a
# personal 'cc' label fails an assertion about the shipped default.
export GLYPH_AGENTS="$test_dir/agents-none.tsv" GLYPH_MAP="$test_dir/names-none.tsv"
unset GLYPH_ORDER GLYPH_MACHINE_ORDER GLYPH_SEP 2>/dev/null
unset GLYPH_YOLO GLYPH_DRYRUN GLYPH_OFF TMUX CLAUDECODE GLYPH_AGENT GLYPH_AGENT_FALLBACK
source "$repo/glyph.zsh"
_glyph_project() { print -r -- 'Acme API' }
assert_eq() { [[ $1 == $2 ]] || { print -ru2 -- "FAIL: $3: got [$1], expected [$2]"; exit 1; } }
assert_eq "$(agy billing)" '<>' 'AGY consumes label'
assert_eq "$(agy billing 'fix the retry')" $'<--prompt-interactive>\n<fix the retry>' 'AGY interactive prompt'
assert_eq "$(agy 'fix the retry')" $'<--prompt-interactive>\n<fix the retry>' 'AGY phrase prompt'
assert_eq "$(agy -p 'fix the retry')" $'<-p>\n<fix the retry>' 'AGY print pass-through'
assert_eq "$(agy models)" '<models>' 'AGY management pass-through'
assert_eq "$(GLYPH_YOLO=1 agy billing)" '<--dangerously-skip-permissions>' 'AGY opt-in auto approval'
assert_eq "$(GLYPH_DRYRUN=1 _glyph_launch codex billing)" 'codex' 'Codex consumes label'
assert_eq "$(GLYPH_DRYRUN=1 _glyph_launch claude billing)" "claude -n billing·acme-api·claude-code·test·stamp --remote-control" 'Claude naming'
assert_eq "$(_glyph_compose 'Fix Login' 'Acme API' claude)" 'fix-login·acme-api·claude-code·test·stamp' 'canonical token format'
# The agent segment is never dropped, so every mark has the same field count and
# `glyph ps` lines up. With no agent to name and none owning the shell, the
# honest answer is the shell itself.
assert_eq "$(_glyph_compose 'Fix Login' 'Acme API')" \
  'fix-login·acme-api·shell·test·stamp' 'agent segment falls back to shell'
assert_eq "$(CLAUDECODE=1 _glyph_compose 'Fix Login' 'Acme API')" \
  'fix-login·acme-api·claude-code·test·stamp' 'agent segment read from the environment'
assert_eq "$(GLYPH_AGENT=codex _glyph_compose 'Fix Login' 'Acme API')" \
  'fix-login·acme-api·codex·test·stamp' 'GLYPH_AGENT declares the agent'
assert_eq "$(GLYPH_AGENT_FALLBACK=unknown _glyph_compose 'Fix Login' 'Acme API')" \
  'fix-login·acme-api·unknown·test·stamp' 'fallback is overridable'
assert_eq "$(GLYPH_AGENT=codex glyph name 'Fix Login')" \
  'fix-login·acme-api·codex·test·stamp' 'glyph name carries the agent too'
# The fleet mark is the one place that opts out: each slot prints its own agent
# in front of the shared mark, so a segment here would say it twice.
assert_eq "$(_glyph_compose 'ci' 'Acme API' none)" \
  'ci·acme-api·test·stamp' 'none leaves the segment out'
# GLYPH_ORDER names the fields, so a setup can put the machine before the agent
# without overriding _glyph_compose from outside.
assert_eq "$(GLYPH_ORDER='label project machine agent stamp' _glyph_compose 'Fix Login' 'Acme API' claude)" \
  'fix-login·acme-api·test·claude-code·stamp' 'GLYPH_ORDER reorders the fields'
assert_eq "$(GLYPH_ORDER='label stamp' _glyph_compose 'Fix Login' 'Acme API' claude)" \
  'fix-login·stamp' 'GLYPH_ORDER can leave fields out'
# The account field says which login the agent runs under. It is read from
# Claude Code's own config, only when GLYPH_ORDER names it, and worked out from
# the address: initials and trailing digits, with accounts.tsv to overrule it.
mkdir -p "$test_dir/cfg" "$test_dir/cfg2"
print -r -- '{ "oauthAccount": { "emailAddress": "Ben.Carter4@example.com" } }' > "$test_dir/cfg/.claude.json"
print -r -- '{ "oauthAccount": { "emailAddress": "benwork4@example.com" } }' > "$test_dir/cfg2/.claude.json"
export CLAUDE_CONFIG_DIR="$test_dir/cfg" GLYPH_ACCOUNTS="$test_dir/accounts-none.tsv" GLYPH_ME='Ben Carter'
# An address with no dot in it splits after the person's own first name.
assert_eq "$(CLAUDE_CONFIG_DIR="$test_dir/cfg2" glyph account)" 'bw4' 'an unbroken address splits after your own name'
assert_eq "$(CLAUDE_CONFIG_DIR="$test_dir/cfg2" GLYPH_ME=Someone glyph account)" 'b4' 'and stays one word when it is not your name'
assert_eq "$(_glyph_compose 'Fix Login' 'Acme API' claude)" \
  'fix-login·acme-api·claude-code·test·stamp' 'account stays out of the default order'
assert_eq "$(GLYPH_ORDER='label account' _glyph_compose 'Fix Login' 'Acme API' claude)" \
  'fix-login·bc4' 'account falls back to initials and digits'
assert_eq "$(GLYPH_ORDER='label account' _glyph_compose 'Fix Login' 'Acme API' codex)" \
  'fix-login' 'only Claude Code has a known account'
printf '# address\ttag\nben.carter4@example.com\tWork\n' > "$test_dir/accounts.tsv"
assert_eq "$(GLYPH_ACCOUNTS="$test_dir/accounts.tsv" GLYPH_ORDER='account label' _glyph_compose 'Fix Login' 'Acme API' claude)" \
  'work·fix-login' 'accounts.tsv names the account'
assert_eq "$(glyph account)" 'bc4' 'glyph account prints the tag by itself'
assert_eq "$(CLAUDE_CONFIG_DIR="$test_dir/nowhere" GLYPH_ORDER='label account' _glyph_compose 'Fix Login' 'Acme API' claude)" \
  'fix-login' 'no login, no account segment'
unset CLAUDE_CONFIG_DIR GLYPH_ACCOUNTS GLYPH_ME
# agents.tsv may rename an agent, not only add one. The loader used to run
# before GLYPH_LABEL was assigned, so a label set there was wiped a line later.
printf 'claude\t--dangerously-skip-permissions\tcc\n' > "$test_dir/agents.tsv"
GLYPH_AGENTS="$test_dir/agents.tsv" source "$repo/glyph.zsh"
_glyph_project() { print -r -- 'Acme API' }
assert_eq "$(_glyph_compose 'Fix Login' 'Acme API' claude)" \
  'fix-login·acme-api·cc·test·stamp' 'agents.tsv overrides a built-in label'
assert_eq "$(GLYPH_YOLO=1 GLYPH_DRYRUN=1 _glyph_launch claude billing)" \
  'claude --dangerously-skip-permissions -n billing·acme-api·cc·test·stamp --remote-control' \
  'overriding the label keeps the auto-approve flag'
unset GLYPH_AGENTS
source "$repo/glyph.zsh"
_glyph_project() { print -r -- 'Acme API' }
# Adapters with no session-name flag swallow the label into the title only.
for adapter in gemini cursor-agent crush cortex opencode; do
  assert_eq "$(GLYPH_DRYRUN=1 _glyph_launch "$adapter" billing)" "$adapter" "$adapter consumes label"
done
# pi names its own session with -n, like Claude. It must NOT inherit Claude's
# --remote-control: that flag belongs to the agent, not to "has a name flag".
assert_eq "$(GLYPH_DRYRUN=1 _glyph_launch pi billing)" \
  'pi -n billing·acme-api·pi·test·stamp' 'pi names its session, without remote-control'
# Auto-approve reaches every adapter that has a flag for it.
# OpenCode takes the flag only on `opencode run`; the TUI rejects it.
assert_eq "$(GLYPH_YOLO=1 GLYPH_DRYRUN=1 _glyph_launch opencode billing)" \
  'opencode' 'opencode TUI gets no auto-approve flag'
assert_eq "$(GLYPH_YOLO=1 GLYPH_DRYRUN=1 _glyph_launch opencode run 'fix the bug')" \
  "opencode run --dangerously-skip-permissions 'fix the bug'" 'opencode run auto-approve'
assert_eq "$(GLYPH_DRYRUN=1 _glyph_launch opencode run hi)" \
  'opencode run hi' 'opencode run is not a label'
assert_eq "$(GLYPH_YOLO=1 GLYPH_DRYRUN=1 _glyph_launch opencode models)" \
  'opencode models' 'opencode subcommands pass through'
# Every agent's own subcommands survive: none is eaten as a session label.
assert_eq "$(GLYPH_YOLO=1 GLYPH_DRYRUN=1 _glyph_launch codex exec 'fix the bug')" \
  "codex exec --dangerously-bypass-approvals-and-sandbox 'fix the bug'" 'codex exec auto-approve'
assert_eq "$(GLYPH_DRYRUN=1 _glyph_launch codex review)" 'codex review' 'codex review is not a label'
assert_eq "$(GLYPH_YOLO=1 GLYPH_DRYRUN=1 _glyph_launch crush run hi)" \
  'crush run hi' 'crush run passes through (its --yolo is root-only)'
assert_eq "$(GLYPH_YOLO=1 GLYPH_DRYRUN=1 _glyph_launch cortex profile)" 'cortex profile' 'cortex profile passes through'
assert_eq "$(GLYPH_DRYRUN=1 _glyph_launch cursor-agent status)" 'cursor-agent status' 'cursor-agent status passes through'
assert_eq "$(GLYPH_DRYRUN=1 _glyph_launch claude logs)" 'claude logs' 'claude logs passes through'
assert_eq "$(GLYPH_DRYRUN=1 _glyph_launch pi list)" 'pi list' 'pi list passes through'
assert_eq "$(GLYPH_YOLO=1 GLYPH_DRYRUN=1 _glyph_launch crush billing)" 'crush --yolo' 'crush TUI keeps auto-approve'
assert_eq "$(GLYPH_YOLO=1 GLYPH_DRYRUN=1 _glyph_launch codex billing)" \
  'codex --dangerously-bypass-approvals-and-sandbox' 'codex auto-approve'
assert_eq "$(GLYPH_YOLO=1 GLYPH_DRYRUN=1 _glyph_launch agy billing)" \
  'agy --dangerously-skip-permissions' 'agy auto-approve'
out=$(GLYPH_DRYRUN=1 glyph fleet pi opencode)
[[ $out == *'pane 2  opencode on local'* ]] || { print -ru2 -- 'FAIL: ad-hoc agents without approval flags'; exit 1; }
export GLYPH_FLEET_CONF="$test_dir/fleet.conf"
export GLYPH_FLEET_BACKEND=tmux
printf 'ci = claude agy codex\nremote = agy:studio\n' > "$GLYPH_FLEET_CONF"
out=$(GLYPH_DRYRUN=1 glyph fleet ci)
[[ $out == *'pane 2  agy on local'* ]] || { print -ru2 -- 'FAIL: preset preview'; exit 1; }
glyph fleet ci
[[ $(< "$GLYPH_TEST_TMUX") == *'agy ci C-m'* ]] || { print -ru2 -- 'FAIL: fleet must send label, not full mark'; exit 1; }
glyph fleet remote
[[ $(< "$GLYPH_TEST_TMUX") == *'ssh -t -- studio'* ]] || { print -ru2 -- 'FAIL: remote fleet command'; exit 1; }
_glyph_slot_command agy '-oProxyCommand=id' remote 2>/dev/null && { print -ru2 -- 'FAIL: ssh flag injection must be rejected'; exit 1; }
[[ ! -e "$GLYPH_STATE/sessions.tsv" ]] || { print -ru2 -- 'FAIL: disabled log wrote state'; exit 1; }
unset GLYPH_FLEET_BACKEND
export HERDR_ENV=1
out=$(GLYPH_DRYRUN=1 glyph fleet ci)
[[ $out == *'backend herdr'* && $out == *'herdr tab'* ]] || { print -ru2 -- 'FAIL: Herdr fleet backend'; exit 1; }
unset HERDR_ENV
export CMUX_SOCKET_PATH=/tmp/cmux-test.sock
out=$(GLYPH_DRYRUN=1 glyph fleet ci)
[[ $out == *'backend cmux'* && $out == *'cmux workspace'* ]] || { print -ru2 -- 'FAIL: cmux fleet backend'; exit 1; }
unset CMUX_SOCKET_PATH
export GLYPH_FLEET_CONF="$test_dir/nested/new-fleet.conf"
GLYPH_DRYRUN=1 glyph fleet init >/dev/null
[[ ! -e $GLYPH_FLEET_CONF ]] || { print -ru2 -- 'FAIL: init dry run wrote config'; exit 1; }
glyph fleet init >/dev/null
assert_eq "$(_glyph_fleet_slots ci)" ' claude agy codex' 'init creates ci'
initial=$(< "$GLYPH_FLEET_CONF")
glyph fleet init >/dev/null
assert_eq "$(< "$GLYPH_FLEET_CONF")" "$initial" 'init is idempotent'
printf 'ci = pi' > "$GLYPH_FLEET_CONF"
glyph fleet init >/dev/null
assert_eq "$(_glyph_fleet_slots ci)" ' pi' 'init keeps customized preset without trailing newline'
assert_eq "$(_glyph_fleet_slots review)" ' claude codex' 'init adds missing preset'
_glyph_star_ask </dev/null >/dev/null
[[ ! -e "$GLYPH_STATE/star" ]] || { print -ru2 -- 'FAIL: star question must not run without a terminal'; exit 1; }

# glyph wake: the reset time comes from the quota, the nudge from the pane.
cat > "$test_dir/bin/herdr" <<'STUB'
#!/bin/zsh
print -r -- "${(j: :)@}" >> "$GLYPH_TEST_HERDR"
[[ "$1 $2" == 'pane read' ]] && print -r -- "${GLYPH_TEST_SCREEN:-}"
exit 0
STUB
chmod +x "$test_dir/bin/herdr"
export GLYPH_TEST_HERDR="$test_dir/herdr.log" GLYPH_WAKE_GRACE=0 GLYPH_WAKE_AWAKE=0
_glyph_claude_live() { print -r -- '{"five_hour":{"utilization":100.0,"resets_at":"2026-09-28T22:39:59.75+00:00"},"seven_day":{"utilization":66.0,"resets_at":"2026-10-01T12:00:00+00:00"},"limits":[{"kind":"weekly_scoped","percent":100,"resets_at":"2026-10-02T12:00:00.18+00:00","scope":{"model":{"display_name":"Fable"}}}]}' }
assert_eq "$(_glyph_wake_until)" 1790942400 'wake waits for the latest limit at 100%, percent included'
_glyph_claude_live() { print -r -- '{"five_hour":{"utilization":88.0,"resets_at":"2026-09-28T22:39:59+00:00"}}' }
assert_eq "$(_glyph_wake_until)" 0 'wake reads a limit under 100% as lifted'
_glyph_claude_live() { return 1 }
_glyph_wake_until >/dev/null && { print -ru2 -- 'FAIL: wake must fail when the quota cannot be read'; exit 1; }
_glyph_claude_live() { print -r -- '{"five_hour":{"utilization":3.0,"resets_at":"2026-09-28T22:39:59+00:00"}}' }

wake=$GLYPH_STATE/wake rec=$GLYPH_STATE/wake/w1_p2.pane
mkdir -p "$test_dir/home/.claude/sessions"
print -r -- '{"pid":1,"sessionId":"abc-123","status":"idle"}' > "$test_dir/home/.claude/sessions/$$.json"
: > "$test_dir/t.jsonl"
hookjson="{\"session_id\":\"abc-123\",\"transcript_path\":\"$test_dir/t.jsonl\",\"hook_event_name\":\"StopFailure\",\"error\":\"rate_limit\"}"
park() { print -r -- "$hookjson" | HOME=$test_dir/home HERDR_PANE_ID=w1:p2 HERDR_SOCKET_PATH=/tmp/h.sock glyph wake park }
_glyph_wake_start() { : }                          # the waiter is driven by hand below
print -r -- "$hookjson" | env -u HERDR_PANE_ID -u TMUX_PANE zsh -fc ". ${(q)repo}/glyph.zsh; GLYPH_STATE=${(q)GLYPH_STATE} glyph wake park"
[[ ! -e $rec ]] || { print -ru2 -- 'FAIL: wake parked a session with no pane'; exit 1; }
park
assert_eq "$(sed -n '1p;3,7p' $rec | tr '\n' ' ')" "parked 1 herdr w1:p2 /tmp/h.sock $$ " 'wake parks the pane, socket and session pid'

# Nothing touched it since: continue is typed, then Enter, apart.
( HOME=$test_dir/home _glyph_wake_wait )
assert_eq "$(grep send $GLYPH_TEST_HERDR)" $'pane send-text w1:p2 continue\npane send-keys w1:p2 Enter' 'wake types continue'
assert_eq "$(head -1 $rec)" nudged 'wake marks the pane nudged'
# Limited again straight away: a second try, and after three it stops.
park; assert_eq "$(sed -n 3p $rec)" 2 'a quick second limit counts as another try'
print -rl -- nudged $EPOCHSECONDS 3 herdr w1:p2 > $rec; park
assert_eq "$(head -1 $rec)" gave-up 'wake gives up after three quick limits'

# Slept through the reset: Claude Code asks for Enter, and gets only that.
rm -f $rec $GLYPH_TEST_HERDR; park
( HOME=$test_dir/home GLYPH_TEST_SCREEN='Usage limit has reset · press enter to continue' _glyph_wake_wait )
assert_eq "$(grep send $GLYPH_TEST_HERDR)" 'pane send-keys w1:p2 Enter' 'wake presses enter on a stale prompt'
# Claude Code continued by itself: the transcript moved, so hands off.
rm -f $rec $GLYPH_TEST_HERDR; park
touch -t $(strftime '%Y%m%d%H%M.%S' $(( EPOCHSECONDS + 120 ))) "$test_dir/t.jsonl"
( HOME=$test_dir/home _glyph_wake_wait )
[[ ! -e $rec && ! -e $GLYPH_TEST_HERDR ]] || { print -ru2 -- 'FAIL: wake nudged a session that had continued'; exit 1; }
# The session is gone: nothing is typed into whatever holds the pane now.
: > "$test_dir/t.jsonl"; park
print -r -- '{"sessionId":"someone-else"}' > "$test_dir/home/.claude/sessions/$$.json"
( HOME=$test_dir/home _glyph_wake_wait )
[[ ! -e $rec && ! -e $GLYPH_TEST_HERDR ]] || { print -ru2 -- 'FAIL: wake typed into a closed session'; exit 1; }
# Its process is gone, even if the session file was left behind.
print -rl -- parked $EPOCHSECONDS 1 herdr w1:p2 '' 999999 abc-123 "$test_dir/t.jsonl" > $rec
print -r -- '{"sessionId":"abc-123"}' > "$test_dir/home/.claude/sessions/999999.json"
( HOME=$test_dir/home _glyph_wake_wait )
[[ ! -e $rec && ! -e $GLYPH_TEST_HERDR ]] || { print -ru2 -- 'FAIL: wake typed into a dead session'; exit 1; }
unset GLYPH_WAKE_GRACE GLYPH_WAKE_AWAKE
print -r -- 'PASS: wake reset time, parking, continue, enter, hands-off and give-up'

# glyph spaces: the layout engine, against a map that lives in the sandbox.
if command -v python3 >/dev/null 2>&1; then
  map=$test_dir/map; mkdir -p $map/spaces $test_dir/code/acme-api $test_dir/notes $test_dir/zdot
  print -r -- "{\"machines\":{\"laptop\":{\"role\":\"dev\",\"backend\":\"herdr\",\"tag\":\"lt\",\"profiles\":[\"work\"],\"roots\":{\"home\":\"$test_dir\",\"code\":\"$test_dir/code\"}}}}" > $map/machines.json
  cp "$repo/spaces/example/spaces/work.json" "$repo/spaces/example/spaces/ops.json" $map/spaces/
  # ZDOTDIR with no .zshrc: no glyph to ask, so names fall back to tag-mark.
  sp() { GLYPH_SPACES=$map GLYPH_SPACES_MACHINE=laptop ZDOTDIR=$test_dir/zdot python3 "$repo/spaces/glyph-spaces" "$@" }
  rc=0; out=$(sp check) || rc=$?
  assert_eq "$rc" 1 'spaces check fails on a missing folder'
  [[ $out == *'site               MISSING'* && $out == *'2 ok, 1 missing, 1 tabs in other profiles'* ]] \
    || { print -ru2 -- "FAIL: spaces check: $out"; exit 1; }
  out=$(sp names)
  [[ $out == *'lt-work-api'* && $out == *'(no agent)'* && $out != *DUPLICATE* ]] \
    || { print -ru2 -- "FAIL: spaces names: $out"; exit 1; }
  rc=0; out=$(GLYPH_SPACES=$test_dir/none python3 "$repo/spaces/glyph-spaces" check) || rc=$?
  assert_eq "$rc" 2 'spaces says where the map is missing'
  out=$(PATH="$repo/spaces:$PATH" GLYPH_SPACES=$map GLYPH_SPACES_MACHINE=laptop ZDOTDIR=$test_dir/zdot glyph spaces names)
  [[ $out == *'lt-work-api'* ]] || { print -ru2 -- 'FAIL: glyph spaces dispatch'; exit 1; }
  print -r -- 'PASS: spaces check, names, a missing map, and the glyph spaces front door'

  # --space: one space built and the others left alone. Against a Herdr of our
  # own making, which logs every call, so what was touched is a fact rather
  # than a claim. It answers with one workspace no space file describes, the
  # orphan this flag exists to leave exactly where it is.
  mkdir -p $test_dir/code/acme-site $test_dir/spaces-bin
  print -r -- '{"id":"site-and-notes","space":"site","profiles":["work"],"tabs":[{"label":"site","mark":"site-web","path":"{code}/acme-site"}]}' > $map/spaces/site.json
  # Its own bin and its own log, so the wake tests keep the herdr they built.
  cat > "$test_dir/spaces-bin/herdr" <<'STUB'
#!/bin/zsh
print -r -- "${(j: :)@}" >> "$GLYPH_TEST_HERDR_LOG"
case "$1 $2" in
  "workspace list") print -r -- '{"result":{"workspaces":[{"workspace_id":"w-orphan","label":"lt-orphan"}]}}' ;;
  "workspace create") print -r -- '{"result":{"workspace":{"workspace_id":"w-new"}}}' ;;
  "tab list") print -r -- '{"result":{"tabs":[]}}' ;;
  "tab create") print -r -- '{"result":{"tab":{"tab_id":"t-new"}}}' ;;
  "pane list") print -r -- '{"result":{"panes":[]}}' ;;
  *) print -r -- '{"result":{}}' ;;
esac
STUB
  chmod +x "$test_dir/spaces-bin/herdr"
  spacelog=$test_dir/spaces-herdr.log
  sp() { PATH="$test_dir/spaces-bin:$PATH" GLYPH_TEST_HERDR_LOG=$spacelog \
         GLYPH_SPACES=$map GLYPH_SPACES_MACHINE=laptop ZDOTDIR=$test_dir/zdot \
         python3 "$repo/spaces/glyph-spaces" "$@" }
  : > $spacelog
  out=$(sp apply --space site --no-agents)
  [[ $out == *'lt-site'*'built with 1 tabs'* ]] \
    || { print -ru2 -- "FAIL: --space did not build the space it named: $out"; exit 1; }
  log=$(<$spacelog)
  [[ $log == *'--label lt-site'* ]] || { print -ru2 -- "FAIL: --space built nothing: $log"; exit 1; }
  [[ $log != *'lt-work'* ]] \
    || { print -ru2 -- "FAIL: --space touched another space: $log"; exit 1; }
  # The orphan: named by `workspace list` and never closed, renamed or written
  # to. Six agent sessions were living in one of these when this was written.
  [[ $log != *'workspace close'* && $log != *'workspace rename'* && $log != *orphan* ]] \
    || { print -ru2 -- "FAIL: --space moved an orphan workspace: $log"; exit 1; }
  # A name this machine's profiles do not select, and a name that is not there
  # at all. Both refuse, and both say what this machine does take: a narrowed
  # run that quietly matches nothing prints what a finished machine prints.
  rc=0; out=$(sp apply --space ops) || rc=$?
  assert_eq "$rc" 2 '--space refuses a space outside this machine profiles'
  [[ $out == *'does not take ops'* && $out == *'profile hub'* && $out == *'lt-site'* ]] \
    || { print -ru2 -- "FAIL: the refusal must name the profile: $out"; exit 1; }
  rc=0; out=$(sp start --space no-such-space) || rc=$?
  assert_eq "$rc" 2 '--space refuses a space that does not exist'
  [[ $out == *'no space named no-such-space'* && $out == *'site-and-notes'* && $out == *'work'* ]] \
    || { print -ru2 -- "FAIL: a name that does not exist must list the real ones: $out"; exit 1; }
  rc=0; out=$(sp apply --space site --prune) || rc=$?
  assert_eq "$rc" 2 '--prune is refused with --space'
  [[ $out == *'--prune is refused with --space'* ]] \
    || { print -ru2 -- "FAIL: --space with --prune: $out"; exit 1; }
  out=$(sp check --space site)
  [[ $out == *'lt-site  [site-and-notes]'* && $out != *'lt-work'* ]] \
    || { print -ru2 -- "FAIL: check --space: $out"; exit 1; }
  command rm -f $map/spaces/site.json
  print -r -- 'PASS: --space builds one space, refuses a name it does not take or does not have, refuses --prune, and leaves an orphan workspace alone'

  # glyph fleet: report, status and diff go to the collector, a file ssh can
  # run, and the preset launcher keeps the same name. Both have to work, and
  # the function must not call itself.
  cat > "$test_dir/bin/glyph-fleet" <<'STUB'
#!/bin/zsh
print -r -- "collector: ${(j: :)@}"
STUB
  chmod +x "$test_dir/bin/glyph-fleet"
  out=$(CLAUDE_CONFIG_DIR="$test_dir/cfg" GLYPH_ACCOUNTS="$test_dir/none.tsv" \
        GLYPH_ME='Ben Carter' glyph fleet report --json)
  assert_eq "$out" 'collector: report --json --account-tag bc4' \
    'glyph fleet report reaches the collector with the account tag this shell worked out'
  out=$(glyph fleet status --live)
  assert_eq "$out" 'collector: status --live' 'glyph fleet status reaches the collector'
  out=$(glyph fleet diff)
  assert_eq "$out" 'collector: diff' 'glyph fleet diff reaches the collector'
  out=$(glyph fleet setup --machine studio)
  assert_eq "$out" 'collector: setup --machine studio' \
    'glyph fleet setup reaches the collector'
  # glyph rig is the other half, and reaches the same file. The front door is
  # `glyph rig`, not `glyph fleet rig`, so both spellings are checked: the
  # dispatch here, and the collector's own subcommand behind it.
  out=$(glyph rig plan)
  assert_eq "$out" 'collector: rig plan' 'glyph rig plan reaches the collector'
  out=$(glyph rig plan --machine studio)
  assert_eq "$out" 'collector: rig plan --machine studio' \
    'glyph rig plan --machine reaches the collector'
  out=$(glyph rig apply --yes)
  assert_eq "$out" 'collector: rig apply --yes' \
    'glyph rig apply reaches the collector with its confirmation flag'
  # And the real collector refuses an apply that was not confirmed, with the
  # plan printed and nothing changed. Run against a home folder of its own, so
  # the suite cannot touch the machine it runs on.
  rc=0
  out=$(HOME=$test_dir/rig-home GLYPH_SPACES=$map GLYPH_SPACES_MACHINE=laptop \
        GLYPH_RIG=$test_dir/rig-home/rig \
        python3 "$repo/spaces/glyph-fleet" rig apply) || rc=$?
  assert_eq "$rc" 2 'apply with no --yes refuses'
  [[ $out == *'apply needs --yes'* && $out == *'Nothing was changed'* ]] \
    || { print -ru2 -- "FAIL: a refused apply must print the plan: $out"; exit 1; }
  [[ ! -e $test_dir/rig-home/.zshenv ]] \
    || { print -ru2 -- 'FAIL: a refused apply wrote to the home folder'; exit 1; }
  # Capabilities: the report says what a machine can do, not only what is
  # broken on it, and `status` and `setup` both show it. Against a reading
  # written here, not this machine's own, so the states are the ones under test.
  mkdir -p $test_dir/caps-rig/machines
  print -r -- '{"schema":1,"taken":"2026-01-01T00:00:00-05:00","machine":{"id":"laptop","role":"dev"},
   "agents":[{"id":"agy","label":"Antigravity","installed":true,"version":"1.4.12",
     "auth":{"state":"no","session":"ssh","proof":"agy models","at":"2026-01-01T00:00:00-05:00",
      "detail":"asked over ssh, agy models says: Error: Please sign in to view available models"}},
    {"id":"claude","label":"Claude Code","installed":true,"version":"2.1.0",
     "auth":{"state":"unknown","session":"ssh","at":"2026-01-01T00:00:00-05:00",
      "proof":"nothing was run: no catalogue call for claude",
      "detail":"a record of a sign-in, not proof: the account block names the login configured here and nothing exercised its token. No catalogue call is wired up for claude"}}],
   "capabilities":[{"id":"vault","can":"yes","from":["spaces.root.vault"],"at":"2026-01-01T00:00:00-05:00"},
     {"id":"swift-build","can":"no","from":["xcode.developer-dir"],"at":"2026-01-01T00:00:00-05:00"},
     {"id":"mac-screen","can":"unknown","from":["tcc.screen-recording"],"at":"2026-01-01T00:00:00-05:00"},
     {"id":"iphone-sim","can":"yes","from":["xcode.devicesupport","xcode.appleid"],"at":"2026-01-01T00:00:00-05:00"},
     {"id":"agy-session","can":"no","from":["auth.agy"],"at":"2026-01-01T00:00:00-05:00"}],
   "setup":{"ready":false,"checks":[{"id":"xcode.developer-dir","state":"broken","detail":"made up"},
     {"id":"tcc.screen-recording","state":"unknown","detail":"made up"}]}}' \
   > $test_dir/caps-rig/machines/laptop.json
  caps() { GLYPH_RIG=$test_dir/caps-rig GLYPH_TAILSCALE=$test_dir/bin/no-tailscale \
           python3 "$repo/spaces/glyph-fleet" "$@" }
  out=$(caps status)
  [[ $out == *'can      laptop'*'vault iphone-sim mac-screen?'* ]] \
    || { print -ru2 -- "FAIL: status must say what a machine can do: $out"; exit 1; }
  [[ $out != *'swift-build'* ]] \
    || { print -ru2 -- "FAIL: what it cannot do is the absence: $out"; exit 1; }
  rc=0; out=$(caps setup) || rc=$?
  [[ $out == *'CAPABILITY'*'CAN'*'PROVEN'*'FROM'* \
     && $out == *'swift-build    no       '*'xcode.developer-dir'* \
     && $out == *'mac-screen     unknown  '*'tcc.screen-recording'* ]] \
    || { print -ru2 -- "FAIL: setup must name the check behind each one: $out"; exit 1; }
  print -r -- 'PASS: capabilities in the report, one line in status and the deciding checks in setup'

  # Authentication: whether an agent can be used right now, not whether it is
  # installed. Against the same reading, so the states are the ones under
  # test. An answer has to name the session it is about, since agy keeps its
  # credential in the login keychain and so cannot authenticate over ssh at
  # all, and a capability resting on an agent that is not signed in is not yes.
  out=$(caps status)
  [[ $out == *'auth     laptop'*'agy no, claude unknown  (asked over ssh)'* ]] \
    || { print -ru2 -- "FAIL: status must say which agents can be used: $out"; exit 1; }
  rc=0; out=$(caps setup) || rc=$?
  [[ $out == *'AGENT'*'AUTH'*'ASKED'*'PROVEN'*'DETAIL'* \
     && $out == *'agy'*'no       ssh'* && $out == *'Please sign in'* ]] \
    || { print -ru2 -- "FAIL: setup must show what proved each one: $out"; exit 1; }
  [[ $out == *'claude'*'unknown  ssh'*'not proof'* ]] \
    || { print -ru2 -- "FAIL: an account block is not proof of auth: $out"; exit 1; }
  [[ $out == *'agy-session    no       '*'auth.agy'* ]] \
    || { print -ru2 -- "FAIL: a capability on an unauthenticated agent is not yes: $out"; exit 1; }
  out=$(caps status --machine laptop)
  [[ $out == *'AGENT'*'VERSION'*'AUTH'*'ACCOUNT'*'USAGE'* && $out == *'agy'*'1.4.12'*'no'* ]] \
    || { print -ru2 -- "FAIL: the agent table needs an auth column: $out"; exit 1; }
  print -r -- 'PASS: auth per agent, the session each answer is about, and a capability that will not say yes without it'

  # glyph rig apps: what the other machines have installed and this one does
  # not. Against three readings written here, so the answer is the one under
  # test and nothing is read off the machine the suite runs on. The one thing
  # this must never do is copy an app from another Mac, so what is checked is
  # that every installable row is a `brew install` line, that an app no cask
  # knows is named as a download rather than skipped, and that an account is
  # named and never counted.
  mkdir -p $test_dir/apps-rig/machines
  for m in studio air; do
    print -r -- '{"schema":1,"taken":"2026-01-01T00:00:00-05:00",
     "machine":{"id":"'$m'","role":"dev"},
     "installed":{"brew":"/opt/homebrew","casks":[{"name":"obsidian","version":"1"},
        {"name":"1password","version":"8"}],
      "formulae":[{"name":"eza","version":"1","asked":true},
        {"name":"libpng","version":"1"}],
      "apps":[{"id":"com.acme.notes","name":"Acme Notes","version":"1"},
        {"id":"md.obsidian","name":"Obsidian","version":"1","cask":"obsidian"}],
      "herdr":{"version":"0.9.5","plugins":["Agent Metadata","Quick Select"]}}}' \
     > $test_dir/apps-rig/machines/$m.json
  done
  print -r -- '{"schema":1,"taken":"2026-01-01T00:00:00-05:00",
   "machine":{"id":"laptop","role":"dev"},
   "installed":{"brew":"/opt/homebrew","casks":[],"formulae":[],"apps":[],
    "herdr":null}}' > $test_dir/apps-rig/machines/laptop.json
  # GLYPH_SPACES is pointed at the suite's own map, since the install list that
  # narrows the set is the person's own and must not be read off this machine.
  apps() { GLYPH_RIG=$test_dir/apps-rig GLYPH_TAILSCALE=$test_dir/bin/no-tailscale \
           GLYPH_SPACES=$map python3 "$repo/spaces/glyph-fleet" "$@" }
  out=$(apps rig apps --machine laptop)
  [[ $out == *'brew install --cask obsidian'* && $out == *'brew install eza'* ]] \
    || { print -ru2 -- "FAIL: an installable row is a brew line: $out"; exit 1; }
  [[ $out == *'Acme Notes'*'download it from its own site'* ]] \
    || { print -ru2 -- "FAIL: an app no cask knows must be named as a download: $out"; exit 1; }
  [[ $out == *'sign in'*'1password'* ]] \
    || { print -ru2 -- "FAIL: an account must be named: $out"; exit 1; }
  [[ $out != *'libpng'* ]] \
    || { print -ru2 -- "FAIL: a dependency is nothing anybody installs: $out"; exit 1; }
  [[ $out != *'Obsidian '*'app'* ]] \
    || { print -ru2 -- "FAIL: an app a cask installs is counted as that cask: $out"; exit 1; }
  [[ $out == *'apply runs on the machine it changes'* ]] \
    || { print -ru2 -- "FAIL: there is no remote apply: $out"; exit 1; }
  # And the collector carries the block it compares, Herdr's own plugins in it.
  out=$(apps status --machine studio)
  [[ $out == *'have'*'2 casks, 2 formulae, 2 apps, 2 herdr plugins'* ]] \
    || { print -ru2 -- "FAIL: status must say what a machine has: $out"; exit 1; }
  print -r -- 'PASS: glyph rig apps names every brew install, every download and every account, and leaves dependencies out'

  print -r -- 'solo = claude' > "$test_dir/fleet-solo.conf"
  out=$(GLYPH_DRYRUN=1 GLYPH_FLEET_CONF="$test_dir/fleet-solo.conf" glyph fleet solo)
  [[ $out == *'pane 1  claude on local'* ]] \
    || { print -ru2 -- "FAIL: a preset still launches: $out"; exit 1; }
  print -r -- 'PASS: fleet report, status, diff and setup and rig plan and apply reach the collector, an unconfirmed apply refuses, presets still launch'

  # glyph claim, claims and release: the front door hands the collector the
  # session and the pid this shell worked out, the way fleet report hands it
  # the account tag. The stub above is still on PATH, so this is the handover.
  #
  # A suite run from inside an agent session must not read that session's own
  # name and pid, which is what glyph claim asks for first, so this part of it
  # has a home with no sessions in it.
  # Its own home, not the one the wake tests filled with session files.
  mkdir -p "$test_dir/claims-home"
  HOME=$test_dir/claims-home
  unset CLAUDE_PID
  out=$(glyph claim demo-area --branch glyph-claims)
  [[ $out == "collector: claim demo-area --branch glyph-claims --session demo-area·acme-api·shell·test·stamp --pid $$" ]] \
    || { print -ru2 -- "FAIL: glyph claim handover: $out"; exit 1; }
  out=$(glyph claims)
  assert_eq "$out" 'collector: claims' 'glyph claims reaches the collector'
  out=$(glyph release demo-area --force)
  [[ $out == "collector: release demo-area --force --pid $$ --session demo-area·acme-api·shell·test·stamp" ]] \
    || { print -ru2 -- "FAIL: glyph release handover: $out"; exit 1; }
  GLYPH_CLAIM_HELD=()

  # And now against the real collector, in a claims folder of its own: an area
  # is taken once, the second session is refused, and a shell that is killed
  # hands its area back on the way out rather than holding it forever.
  cat > "$test_dir/bin/glyph-fleet" <<STUB
#!/bin/zsh
exec python3 "$repo/spaces/glyph-fleet" "\$@"
STUB
  chmod +x "$test_dir/bin/glyph-fleet"
  export GLYPH_CLAIMS="$test_dir/claims"
  out=$(glyph claim mac-screen-check --branch glyph-claims)
  [[ $out == 'claimed  mac-screen-check'* ]] \
    || { print -ru2 -- "FAIL: a first claim: $out"; exit 1; }
  rc=0; out=$(GLYPH_MACHINE=test zsh -c "
    source '$repo/glyph.zsh'
    _glyph_project() { print -r -- 'Acme API' }
    glyph claim mac-screen-check") || rc=$?
  assert_eq "$rc" 1 'a second session is refused'
  [[ $out == *'is claimed'* && $out == *'held     ok'* ]] \
    || { print -ru2 -- "FAIL: the refusal names the holder: $out"; exit 1; }
  out=$(glyph claims)
  [[ $out == *'AREA'*'HOLDER'*'MACHINE'*'HELD'* && $out == *'mac-screen-check'*' ok'* ]] \
    || { print -ru2 -- "FAIL: glyph claims table: $out"; exit 1; }
  out=$(glyph release mac-screen-check)
  assert_eq "$out" 'released  mac-screen-check' 'the holder may give it back'

  # The trap. A killed shell runs its TERM trap once the command it is sitting
  # in returns, so the area comes back without anyone having to notice.
  cat > "$test_dir/holder.zsh" <<STUB
source '$repo/glyph.zsh'
_glyph_project() { print -r -- 'Acme API' }
glyph claim killed-area >/dev/null
print -r -- \$\$ > "$test_dir/holder.pid"
sleep 0.4
STUB
  GLYPH_MACHINE=test zsh "$test_dir/holder.zsh" &
  for i in 1 2 3 4 5 6 7 8 9 10; do
    [[ -r $test_dir/holder.pid ]] && break
    command sleep 0.1
  done
  [[ -d $test_dir/claims/killed-area.claim.d ]] \
    || { print -ru2 -- 'FAIL: the holder never took the area'; exit 1; }
  command kill -TERM "$(<$test_dir/holder.pid)"
  wait
  [[ ! -d $test_dir/claims/killed-area.claim.d ]] \
    || { print -ru2 -- 'FAIL: a killed shell kept its claim'; exit 1; }
  unset GLYPH_CLAIMS
  print -r -- 'PASS: claims taken once, refused twice, listed, released, and handed back on a kill'
fi
print -r -- 'PASS: one-command fleet init, custom config path, existing definitions, repeat runs and dry run'
print -r -- 'PASS: AGY labels, prompts, print mode, management commands and opt-in flags'
print -r -- 'PASS: all nine adapter labels, local/SSH fleet construction and pi/OpenCode ad-hoc fleets'
