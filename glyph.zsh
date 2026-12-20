# glyph - Glyph Rig: where your agents run. One Rig that names, connects and
# manages every harness across your Macs. https://glyph.fru.dev/rig
#
#   claude billing   ->  billing·acme-api·claude-code·mbp·2026-09-12·0556
#   agy billing      ->  same name, on the terminal and tmux window
#   codex billing    ->  same
#
# A glyph is an incised mark. This cuts one into every agent session you start,
# so a session list - on your phone, in tmux, across machines - tells you what
# it is, whose project, which machine, and when it began.
#
# Why a shell wrapper: the name must exist before the process starts, so it can
# only come from argv. Plugins and SessionStart hooks run too late.
#
# Knobs:
#   GLYPH_OFF=1       keep the name, drop the machine and time
#   GLYPH_FMT         date(1) format for the stamp (default %Y-%m-%d·%H%M)
#   GLYPH_MACHINE     machine tag, when the hostname does not map well
#   GLYPH_SEP         separator (default ·)
#   GLYPH_YOLO=1      auto-approve tool calls (each agent's own flag; off by default)
#   GLYPH_RC=0        do not add Claude's --remote-control
#   GLYPH_TITLE=0     do not retitle the terminal / tmux window
#   GLYPH_LOG=0       do not record sessions to the local registry
#   GLYPH_DRYRUN=1    print the argv instead of launching
#   GLYPH_STAR=0      never ask to star glyph after an install or update
#   GLYPH_WAKE_AWAKE=0  let the Mac sleep while `glyph wake` waits for a reset
#   GLYPH_WAKE_GRACE  seconds Claude Code gets to continue by itself (default 120)
#
# Already inside a session you started without glyph? `glyph mark [label]`
# applies everything glyph can still reach: the terminal title, the tmux
# window, the registry. Only the agent can rename itself, so it also hands
# you the /rename line to paste.
#   GLYPH_FLEET_BACKEND=auto|herdr|cmux|zellij|wezterm|tmux   fleet workspace backend
#   ~/.config/glyph/names.tsv    "<dir-name>\t<Display Name>" overrides
#   ~/.config/glyph/accounts.tsv "<email>\t<tag>" for the account field (GLYPH_ACCOUNTS)
#   ~/.config/glyph/claims/      areas sessions have taken (GLYPH_CLAIMS)

# The version belongs to this file, not the environment: an in-place reload
# after `glyph update` must report the file it just loaded.
typeset -g GLYPH_VERSION=0.9.1
typeset -g GLYPH_STATE=${GLYPH_STATE:-${XDG_STATE_HOME:-$HOME/.local/state}/glyph}
# This file, so a detached `glyph wake` waiter loads the same glyph that parked it.
typeset -g GLYPH_SELF=${${(%):-%x}:A}

# --- agent adapters ---------------------------------------------------------
# name|yolo flag|name flag|extra flags
# Only Claude Code can name its own session; for everyone else the glyph lands
# on the terminal title, the tmux window, and the registry.
typeset -gA GLYPH_YOLO_FLAG GLYPH_NAME_FLAG GLYPH_EXTRA GLYPH_LABEL
GLYPH_YOLO_FLAG=(
  claude       "--dangerously-skip-permissions"
  agy          "--dangerously-skip-permissions"
  codex        "--dangerously-bypass-approvals-and-sandbox"
  cursor-agent "--force"
  crush        "--yolo"
  cortex       "--dangerously-allow-all-tool-calls"
  hermes       "--yolo"
  opencode     "--dangerously-skip-permissions"
  pi           ""
  omni         ""
)

# Any agent not listed above can be declared in ~/.config/glyph/agents.tsv as
#   <command><TAB><auto-approve flag><TAB><label>
# so a new CLI works without waiting for a Glyph release. Blank flag is fine.
_glyph_load_extra_agents() {
  local f=${GLYPH_AGENTS:-$HOME/.config/glyph/agents.tsv} line cmd flag lbl
  [[ -r $f ]] || return 0
  while IFS=$'\t' read -r cmd flag lbl; do
    [[ -z $cmd || $cmd == \#* ]] && continue
    # This name is used to define a shell function, so refuse anything that
    # could close that definition and open something else.
    if [[ $cmd != ${cmd//[^A-Za-z0-9_.-]/} ]]; then
      print -ru2 -- "glyph: ignoring agent '$cmd' in $f, name must be [A-Za-z0-9_.-]"
      continue
    fi
    GLYPH_YOLO_FLAG[$cmd]=$flag
    [[ -n $lbl ]] && GLYPH_LABEL[$cmd]=$lbl
  done < "$f"
}
GLYPH_NAME_FLAG=( claude "-n"  pi "-n" )

# Each agent's own subcommands, read from its --help. A first word on this list
# is passed through as typed, never taken for a session label. Agents not
# listed (and agents.tsv extras) fall back to GLYPH_SUBCMDS_DEFAULT.
typeset -g GLYPH_SUBCMDS_DEFAULT="mcp auth login logout plugin plugins install update upgrade doctor agents setup-token daemon import export config resume fork queue archive unarchive delete session sessions ls migrate-rollouts migrate-installer"
typeset -gA GLYPH_SUBCMDS GLYPH_YOLO_SUB GLYPH_YOLO_SUB_ONLY
GLYPH_SUBCMDS=(
  claude       "agents attach auth auto-mode doctor gateway import install logs mcp plugin purge respawn rm setup-token stop ultrareview update"
  agy          "agent agents changelog help install mcp mic-serve models plugin plugins remote-control update"
  codex        "agents exec e review login logout mcp plugin app-server remote-control app completion update doctor sandbox debug apply a resume queue archive delete migrate-rollouts unarchive fork cloud exec-server features help"
  cursor-agent "install-shell-integration uninstall-shell-integration login logout mcp plugin worker status models about update create-chat generate-rule agent ls resume help"
  crush        "completion dirs help login logs models projects run stats update-providers"
  cortex       "mcp profile skill ctx resume update versions worktree connections search analyst agents attach airflow completion"
  opencode     "completion acp mcp attach run debug providers auth agent upgrade uninstall serve web models stats export import github pr session plugin plug db"
  pi           "install remove uninstall update list config"
)
# A one-shot subcommand that takes the auto-approve flag after it.
GLYPH_YOLO_SUB=( opencode run  codex exec )
# Agents whose interactive start rejects the flag: only GLYPH_YOLO_SUB gets it.
GLYPH_YOLO_SUB_ONLY=( opencode 1 )

# Remote Control is Claude's, not a property of "has a name flag". Keeping it in
# its own table stops a second naming agent inheriting a flag it cannot parse.
typeset -gA GLYPH_RC_FLAG
GLYPH_RC_FLAG=( claude "--remote-control" )
GLYPH_LABEL=(
  claude "claude-code"  agy "agy"
  codex "codex"  cursor-agent "cursor"  crush "crush"
  cortex "cortex"  hermes "hermes"  omni "omni"  opencode "opencode"  pi "pi"
)

# Last, so agents.tsv can override a label as well as add one. Called before
# this table was assigned, its labels were written and then wiped a line later.
_glyph_load_extra_agents

# --- pieces of the mark -----------------------------------------------------
_glyph_token() {
  local value=${1:-}
  value=${(L)value}
  print -r -- "$value" | command sed -E 's/[^a-z0-9]+/-/g; s/^-+//; s/-+$//'
}

_glyph_machine() {
  local h=${GLYPH_MACHINE:-}
  if [[ -n $h ]]; then _glyph_token "$h"; return; fi
  local os=$(command uname -s 2>/dev/null)
  if [[ $os == Darwin ]] && command -v scutil >/dev/null 2>&1; then
    h=$(command scutil --get ComputerName 2>/dev/null)
  fi
  [[ -n $h ]] || h=$(command hostname 2>/dev/null)
  [[ -n $h ]] || h=$(command hostname -s 2>/dev/null)
  _glyph_token "$h"
}

_glyph_project() {
  local dir=${1:-$PWD} root slug line
  root=$(command git -C "$dir" rev-parse --show-toplevel 2>/dev/null) || return 0
  slug=${root:t}
  local map=${GLYPH_MAP:-$HOME/.config/glyph/names.tsv}
  if [[ -r $map ]]; then
    line=$(command grep -m1 -E "^${slug}"$'\t' "$map" 2>/dev/null)
    [[ -n $line ]] && { _glyph_token "${line#*$'\t'}"; return 0; }
  fi
  _glyph_token "$slug"
}

# The agent segment. An explicit name wins, then GLYPH_AGENT for a launcher that
# knows what it started, then whatever owns this shell. A shell no agent owns is
# still an answer, so the segment is never dropped: a mark with a fixed number of
# fields is one that sorts, and one `glyph ps` can line up in a column. Pass
# `none` to leave it out. Only the fleet mark wants that, because there each slot
# prints its own agent in front of the shared mark.
_glyph_agent_segment() {
  local agent=${1:-}
  [[ $agent == none ]] && return 0
  [[ -n $agent ]] || agent=${GLYPH_AGENT:-}
  [[ -n $agent ]] || agent=$(_glyph_current_agent) || agent=""
  [[ -n $agent ]] || agent=${GLYPH_AGENT_FALLBACK:-shell}
  _glyph_token "${GLYPH_LABEL[$agent]:-$agent}"
}

# The account segment: which login the agent runs under, short enough to read
# in a session list (ben.carter4@example.com is too long, bc4 is not). The tag is
# worked out from the address: the initial of each word before the @, then its
# trailing digits. benwork4 has no dot to split on, so when an address opens
# with your own first name, as the computer has it (GLYPH_ME says otherwise),
# that name is the first word: ben + work, bw4. A line in accounts.tsv
# overrides an address the rule gets wrong. Only Claude Code is verified: it
# keeps the login in .claude.json. The name is cut at launch, so a /login
# inside a running session leaves the old tag until the next launch.
_glyph_account() {
  local agent=${1:-${GLYPH_AGENT:-}} email tag="" w
  [[ -n $agent ]] || agent=$(_glyph_current_agent) || return 0
  [[ $agent == claude ]] || return 0
  email=$(_glyph_session_field "${CLAUDE_CONFIG_DIR:-$HOME}/.claude.json" emailAddress)
  [[ -n $email ]] || return 0
  email=${(L)email}
  local map=${GLYPH_ACCOUNTS:-$HOME/.config/glyph/accounts.tsv}
  [[ -r $map ]] && tag=$(command awk -F'\t' -v e="$email" 'tolower($1) == e { print $2; exit }' "$map" 2>/dev/null)
  if [[ -z $tag ]]; then
    local lp=${email%%@*}
    local num=${lp##*[^0-9]}
    local stem=$(_glyph_token "${lp%$num}")
    local me=${GLYPH_ME:-$(command id -F 2>/dev/null)}   # macOS; elsewhere the login
    me=$(_glyph_token "${${me:-${USER:-}}%% *}")
    (( ${#me} >= 3 )) && [[ $stem != *-* && $stem == $me?* ]] && stem=$me-${stem#$me}
    for w in ${(s:-:)stem}; do tag+=${w[1]}; done
    tag+=$num
  fi
  _glyph_token "$tag"
}

# Field order. The default is the order the mark has always had; naming the
# fields lets a setup put the one it scans for where it reads best, without
# overriding this function from outside and hoping the override survives.
# `account` is a sixth field the default leaves out; name it to get it.
typeset -g GLYPH_ORDER_DEFAULT="label project agent machine stamp"

_glyph_compose() {
  local g=$1 pj=$2 agent=${3:-} sep=${GLYPH_SEP:-·}
  local -A field
  field[label]=""; field[project]=""; field[agent]=""
  field[machine]=""; field[stamp]=""; field[account]=""
  [[ -n $g ]] && field[label]=$(_glyph_token "$g")
  [[ -n $pj && ${(L)pj} != ${(L)g} ]] && field[project]=$(_glyph_token "$pj")
  field[agent]=$(_glyph_agent_segment "$agent")
  [[ " ${GLYPH_ORDER:-$GLYPH_ORDER_DEFAULT} " == *" account "* ]] \
    && field[account]=$(_glyph_account "$agent")
  if [[ -z ${GLYPH_OFF:-} ]]; then
    field[machine]=$(_glyph_machine)
    field[stamp]=$(command date +${GLYPH_FMT:-%Y-%m-%d${sep}%H%M})
  fi
  local -a parts
  local name
  for name in ${=${GLYPH_ORDER:-$GLYPH_ORDER_DEFAULT}}; do
    [[ -n ${field[$name]:-} ]] && parts+=("${field[$name]}")
  done
  print -r -- "${(pj:$sep:)parts}"
}

# Which agent owns this shell, when the agent says so in the environment.
# Only Claude Code is verified; pass the name explicitly for anything else.
_glyph_current_agent() {
  [[ -n ${CLAUDECODE:-} ]] && { print -r -- claude; return 0; }
  return 1
}

# The session file Claude Code keeps for this shell, if there is one.
_glyph_claude_session() {
  local pid=${CLAUDE_PID:-$PPID}
  [[ -n $pid && -r $HOME/.claude/sessions/$pid.json ]] || return 1
  print -r -- "$HOME/.claude/sessions/$pid.json"
}

# A bare number out of that file (pid), without needing jq.
_glyph_session_num() {
  command sed -n "s/.*\"$2\"[[:space:]]*:[[:space:]]*\\([0-9][0-9]*\\).*/\\1/p" "$1" 2>/dev/null | head -1
}

# "name" out of that file, without needing jq.
_glyph_session_field() {
  command sed -n "s/.*\"$2\"[[:space:]]*:[[:space:]]*\"\\([^\"]*\\)\".*/\\1/p" "$1" 2>/dev/null | head -1
}

# Records what it actually reached in GLYPH_TITLE_DID, and returns 0 only if
# that is something. `glyph mark` reports exactly this and nothing more.
typeset -g GLYPH_TITLE_DID=""
_glyph_title() {
  GLYPH_TITLE_DID=""
  [[ ${GLYPH_TITLE:-1} == 1 ]] || return 1
  # Straight to the controlling terminal: the escape must not land in stdout,
  # where a pipe or a redirect would capture it as garbage. The subshell keeps
  # the "device not configured" error quiet when there is no terminal at all.
  ( printf '\033]2;%s\007\033]1;%s\007' "$1" "$1" > /dev/tty ) 2>/dev/null \
    && GLYPH_TITLE_DID="terminal"
  # Herdr sets no TMUX, so the tmux branch below never fires inside it. Its own
  # pane label is the only surface an agent cannot overwrite with an OSC title,
  # which is why codex and agy showed nothing here before.
  if [[ -n ${HERDR_PANE_ID:-} ]] && command -v herdr >/dev/null 2>&1; then
    command herdr pane rename "$HERDR_PANE_ID" "$1" >/dev/null 2>&1 \
      && GLYPH_TITLE_DID="${GLYPH_TITLE_DID:+$GLYPH_TITLE_DID }herdr"
  fi
  if [[ -n ${TMUX:-} ]]; then
    # Without these two, the agent's own OSC title renames the window straight
    # back and the name we just set lasts about a second.
    command tmux set-window-option allow-rename off >/dev/null 2>&1
    command tmux set-window-option automatic-rename off >/dev/null 2>&1
    command tmux rename-window "$1" 2>/dev/null \
      && GLYPH_TITLE_DID="${GLYPH_TITLE_DID:+$GLYPH_TITLE_DID }tmux"
  fi
  [[ -n $GLYPH_TITLE_DID ]]
}

_glyph_log() {
  [[ ${GLYPH_LOG:-1} == 1 ]] || return 0
  [[ -z ${GLYPH_DRYRUN:-} ]] || return 0   # a dry run must leave no trace
  command mkdir -p "$GLYPH_STATE" 2>/dev/null || return 0
  printf '%s\t%s\t%s\t%s\t%s\n' \
    "$(command date +%Y-%m-%dT%H:%M:%S)" "$1" "$2" "$PWD" "$(_glyph_machine)" \
    >> "$GLYPH_STATE/sessions.tsv" 2>/dev/null
  return 0
}

# --- the wrapper ------------------------------------------------------------
# $1 is the agent command; the rest is the user's argv.
_glyph_launch() {
  emulate -L zsh
  local agent=$1; shift
  local -a pre
  local given="" proj="" yolo=${GLYPH_YOLO_FLAG[$agent]:-}

  _glyph_run() {
    if [[ -n ${GLYPH_DRYRUN:-} ]]; then print -r -- "$agent" ${(q-)@}; return 0; fi
    command "$agent" "$@"
  }

  # Subcommands manage the agent or run it once: never decorate, never a label.
  # A one-shot subcommand (opencode run, codex exec) still gets auto-approve.
  local subs="$GLYPH_SUBCMDS_DEFAULT ${GLYPH_SUBCMDS[$agent]:-}"
  if [[ -n ${1:-} && " $subs " == *" $1 "* ]]; then
    if [[ $1 == ${GLYPH_YOLO_SUB[$agent]:-} && -n ${GLYPH_YOLO:-} && -n $yolo && " $* " != *" $yolo "* ]]; then
      local sub=$1; shift
      _glyph_run "$sub" "$yolo" "$@"
    else
      _glyph_run "$@"
    fi
    return
  fi
  # OpenCode's TUI rejects its auto-approve flag and prints help instead.
  [[ -n ${GLYPH_YOLO_SUB_ONLY[$agent]:-} ]] && yolo=""
  # Non-interactive runs pass straight through.
  if [[ " $* " == *" -p "* || " $* " == *" --print "* || " $* " == *" --headless "* ]]; then
    _glyph_run "$@"; return
  fi

  [[ -n ${GLYPH_YOLO:-} && -n $yolo && " $* " != *" $yolo "* ]] && pre+=("$yolo")
  proj=$(_glyph_project "$PWD")

  local nameflag=${GLYPH_NAME_FLAG[$agent]:-}
  local -a cargs; cargs=("$@")   # never call this `argv`: in zsh that IS $@
  local i

  # An explicit -n / --name: stamp the value in place (Claude only).
  if [[ -n $nameflag ]]; then
    for (( i = 1; i <= $#cargs; i++ )); do
      if [[ $cargs[i] == (-n|--name) && -n ${cargs[i+1]:-} ]]; then
        cargs[i+1]=$(_glyph_compose "$cargs[i+1]" "$proj" "$agent")
        [[ -n ${GLYPH_RC_FLAG[$agent]:-} && ${GLYPH_RC:-1} == 1 \
           && " $* " != *" --remote-control "* && " $* " != *" --rc "* ]] \
          && pre+=("${GLYPH_RC_FLAG[$agent]}")
        _glyph_title "$cargs[i+1]"; _glyph_log "$agent" "$cargs[i+1]"
        _glyph_run $pre "${cargs[@]}"; return
      fi
    done
    if [[ " $* " == *" --remote-control "* || " $* " == *" --rc "* ]]; then
      _glyph_run $pre "$@"; return
    fi
  fi

  # A bare first argument is the label - but only a single bare word. Anything
  # containing whitespace is a prompt ("fix the login bug") and is left alone.
  if [[ -n ${1:-} && ${1:-} != -* && ${1:-} != *[[:space:]]* ]]; then
    given=$1; shift
  fi

  # AGY rejects positional prompts; interactive prompts need its explicit flag.
  if [[ $agent == agy && -n ${1:-} && ${1:-} != -* ]]; then
    set -- --prompt-interactive "$@"
  fi

  local mark=$(_glyph_compose "$given" "$proj" "$agent")
  if [[ -n $mark ]]; then
    [[ -n $nameflag ]] && pre+=("$nameflag" "$mark")
    _glyph_title "$mark"; _glyph_log "$agent" "$mark"
  fi
  [[ -n ${GLYPH_RC_FLAG[$agent]:-} && ${GLYPH_RC:-1} == 1 ]] && pre+=("${GLYPH_RC_FLAG[$agent]}")

  _glyph_run $pre "$@"
}

# Define a wrapper for each agent that is actually installed.
for _g_agent in ${(k)GLYPH_YOLO_FLAG}; do
  # Belt and braces: the built-in table is safe, but a name reaching eval is
  # worth checking at the point of use as well as on the way in.
  [[ -n $_g_agent && $_g_agent == ${_g_agent//[^A-Za-z0-9_.-]/} ]] || continue
  if command -v "$_g_agent" >/dev/null 2>&1; then
    # A shell that copied the wrappers but not the _glyph_* helpers (Claude
    # Code's command snapshot drops underscore functions) runs the agent
    # unmarked instead of failing with "command not found: _glyph_launch".
    _g_body="if (( \$+functions[_glyph_launch] )); then _glyph_launch ${(q)_g_agent} \"\$@\"; else command ${(q)_g_agent} \"\$@\"; fi"
    eval "${_g_agent//-/_}() { $_g_body }"
    [[ $_g_agent == *-* ]] && eval "function ${_g_agent}() { $_g_body }"
  fi
done
unset _g_agent _g_body

# glyph itself: a tiny front door.
# ---- usage: what is left, and when it comes back -------------------------
# Codex writes its own rate limits to disk, so that part is exact and free.
# Claude does not: token counts here are read back out of the transcripts,
# and the real quota needs --live. Nothing is guessed.

_glyph_bar() {
  local p=${1%%.*} i n out=""
  (( p < 0 )) && p=0; (( p > 100 )) && p=100
  n=$(( (p * 16 + 50) / 100 ))
  for (( i = 0; i < 16; i++ )); do (( i < n )) && out+="█" || out+="░"; done
  print -rn -- "$out"
}
_glyph_dur() {
  local s=$1
  (( s <= 0 )) && { print -rn -- "now"; return }
  local d=$(( s / 86400 )) h=$(( (s % 86400) / 3600 )) m=$(( (s % 3600) / 60 ))
  if (( d )); then print -rn -- "${d}d ${h}h"
  elif (( h )); then print -rn -- "${h}h ${m}m"
  else print -rn -- "${m}m"; fi
}
_glyph_n() {
  local n=$1
  if   (( n >= 1000000000 )); then printf '%.1fG' $(( n / 1000000000.0 ))
  elif (( n >= 1000000 ));    then printf '%.1fM' $(( n / 1000000.0 ))
  elif (( n >= 1000 ));       then printf '%.0fk' $(( n / 1000.0 ))
  else printf '%d' $n; fi
}
_glyph_win_name() {
  case $1 in
    300) print -rn -- "5h" ;; 10080) print -rn -- "weekly" ;; 1440) print -rn -- "daily" ;;
    "")  print -rn -- "?" ;;
    *)   if (( $1 % 1440 == 0 )); then print -rn -- "$(( $1 / 1440 ))d"
         else print -rn -- "$(( $1 / 60 ))h"; fi ;;
  esac
}

_glyph_codex_line() {
  # Only a record that actually carries a window: a session that has not hit a
  # limit writes "primary":null, and plenty of recent ones do, so walking the
  # newest few files is not enough. One grep over all of them, newest match
  # wins. Roughly 3s over 3000 rollouts, and the result is cached upstream.
  local files=(~/.codex/sessions/**/*.jsonl(N)) hit
  (( $#files )) || return 1
  hit=$(LC_ALL=C command grep -l '"primary":{' $files 2>/dev/null \
        | command xargs ls -t 2>/dev/null | command head -1)
  [[ -n $hit ]] || return 1
  command grep '"primary":{' "$hit" 2>/dev/null | command tail -1
}
_glyph_codex_window() {
  local blk=$(print -r -- "$1" | command sed -n "s/.*\"$2\":{\([^}]*\)}.*/\1/p")
  [[ -n $blk ]] || return 1
  local pct=$(print -r -- "$blk" | command sed -n 's/.*"used_percent":\([0-9.]*\).*/\1/p')
  local win=$(print -r -- "$blk" | command sed -n 's/.*"window_minutes":\([0-9]*\).*/\1/p')
  local rst=$(print -r -- "$blk" | command sed -n 's/.*"resets_at":\([0-9]*\).*/\1/p')
  [[ -n $pct ]] || return 1
  print -r -- "$pct|$win|$rst"
}

# Both windows in one pass. grep does the heavy lifting: it drops 690MB of
# transcript to the ~28k lines that carry a token count before awk sees any
# of it, which is the difference between 40 seconds and 6. Cached either way.
_glyph_claude_scan() {
  local cache=$GLYPH_STATE/usage.cache ttl=${GLYPH_USAGE_TTL:-600} now=$(command date +%s)
  if [[ -r $cache ]]; then
    local stamp=$(command head -1 "$cache" 2>/dev/null)
    [[ $stamp == <-> ]] && (( now - stamp < ttl )) && { command tail -n +2 "$cache"; return 0 }
  fi
  local files=(~/.claude/projects/*/*.jsonl(Nm-7))
  (( $#files )) || { print -r -- "5h 0 0 0 0"; print -r -- "7d 0 0 0 0"; return 0 }
  [[ -t 2 ]] && print -ru2 -- "glyph: reading $#files transcripts, a few seconds..."
  local c5=$(command date -u -v-5H +%Y-%m-%dT%H:%M:%S 2>/dev/null || command date -u -d '5 hours ago' +%Y-%m-%dT%H:%M:%S)
  local c7=$(command date -u -v-7d +%Y-%m-%dT%H:%M:%S 2>/dev/null || command date -u -d '7 days ago' +%Y-%m-%dT%H:%M:%S)
  local out
  out=$(LC_ALL=C command grep -h '"output_tokens":' $files 2>/dev/null | LC_ALL=C command awk -v c5="$c5" -v c7="$c7" '
    { if (!match($0,/"timestamp":"[^"]+"/)) next
      ts=substr($0,RSTART+13,RLENGTH-14); if (ts<c7) next
      i=o=cr=cw=0
      if (match($0,/"input_tokens":[0-9]+/))                 i=substr($0,RSTART+15,RLENGTH-15)
      if (match($0,/"output_tokens":[0-9]+/))                o=substr($0,RSTART+16,RLENGTH-16)
      if (match($0,/"cache_read_input_tokens":[0-9]+/))     cr=substr($0,RSTART+26,RLENGTH-26)
      if (match($0,/"cache_creation_input_tokens":[0-9]+/)) cw=substr($0,RSTART+30,RLENGTH-30)
      if (i+o+cr+cw==0) next
      I7+=i;O7+=o;C7+=cr+cw;n7++
      if (ts>=c5){I5+=i;O5+=o;C5+=cr+cw;n5++} }
    END{printf "5h %d %d %d %d\n7d %d %d %d %d\n",I5,O5,C5,n5,I7,O7,C7,n7}')
  [[ -n $out ]] || { print -r -- "5h 0 0 0 0"; print -r -- "7d 0 0 0 0"; return 0 }
  if command mkdir -p "$GLYPH_STATE" 2>/dev/null; then
    { print -r -- "$now"; print -r -- "$out" } > "$cache" 2>/dev/null
  fi
  print -r -- "$out"
}

# The real quota, from the same endpoint Claude Code itself calls. Opt-in:
# the only part of glyph that touches the network.
# Run a command, killing it after $1 seconds. macOS ships no timeout(1).
_glyph_timeout() {
  local s=$1 p w rc; shift
  "$@" & p=$!
  ( command sleep $s; kill $p ) >/dev/null 2>&1 & w=$!
  wait $p; rc=$?
  kill $w 2>/dev/null
  return $rc
}

_glyph_claude_live() {
  local blob at host out
  # The Keychain, else the file Claude Code keeps where there is none (Linux)
  # or it is locked (an ssh session). A locked Keychain can hold security
  # forever, and `glyph wake` must never hang on it, so it gets ten seconds.
  blob=$(_glyph_timeout 10 command security find-generic-password -s "Claude Code-credentials" -w 2>/dev/null) \
    || blob=$(command cat "$HOME/.claude/.credentials.json" 2>/dev/null) || return 1
  at=$(print -r -- "$blob" | command sed -n 's/.*"accessToken":"\([^"]*\)".*/\1/p')
  [[ -n $at ]] || return 1
  # The token goes in over stdin, never on the command line: anything in argv
  # is readable by every other process on the machine via ps.
  for host in ${GLYPH_CLAUDE_API:-https://api.anthropic.com} https://code.claude.com; do
    out=$(printf 'header = "Authorization: Bearer %s"\nheader = "anthropic-beta: oauth-2025-04-20"\nurl = "%s/api/oauth/usage?at_wall=1&skip_spend=1"\n' \
            "$at" "$host" \
          | command curl -fsS --max-time 12 --config - 2>/dev/null) || continue
    [[ -n $out ]] && { print -r -- "$out"; unset at blob; return 0 }
  done
  unset at blob
  return 1
}

glyph-usage() {
  emulate -L zsh
  setopt local_options no_nomatch
  local want="" live=0 asjson=0 a
  for a in "$@"; do
    case $a in
      --live) live=1 ;;
      --json) asjson=1 ;;
      --refresh) command rm -f "$GLYPH_STATE/usage.cache" 2>/dev/null ;;
      claude|codex|agy) want=$a ;;
      *) print -ru2 -- "glyph usage [claude|codex|agy] [--live] [--json] [--refresh]"; return 1 ;;
    esac
  done
  local now=$(command date +%s)
  local cline=$(_glyph_codex_line) cprim="" csec="" cplan="" ctot=""
  if [[ -n $cline ]]; then
    cprim=$(_glyph_codex_window "$cline" primary)
    csec=$(_glyph_codex_window "$cline" secondary)
    cplan=$(print -r -- "$cline" | command sed -n 's/.*"plan_type":"\([^"]*\)".*/\1/p')
    ctot=$(print -r -- "$cline" | command sed -n 's/.*"total_token_usage":{[^}]*"total_tokens":\([0-9]*\).*/\1/p')
  fi
  local scan=("${(@f)$(_glyph_claude_scan)}")
  local t5=(${=scan[1]}) t7=(${=scan[2]})

  if (( asjson )); then
    print -r -- "{\"codex\":{\"plan\":\"${cplan}\",\"primary\":\"${cprim}\",\"secondary\":\"${csec}\",\"total_tokens\":${ctot:-0}},"
    print -r -- " \"claude\":{\"h5\":{\"in\":${t5[2]:-0},\"out\":${t5[3]:-0},\"cache\":${t5[4]:-0},\"calls\":${t5[5]:-0}},"
    print -r -- "            \"d7\":{\"in\":${t7[2]:-0},\"out\":${t7[3]:-0},\"cache\":${t7[4]:-0},\"calls\":${t7[5]:-0}}},"
    print -r -- " \"agy\":null}"
    return 0
  fi

  local w pct win rst
  if [[ $want == codex ]]; then
    print -r -- "codex"
    [[ -n $cline ]] || { print -r -- "  no rate limit record in ~/.codex/sessions yet"; return 0 }
    print -r -- "  plan            ${cplan:-unknown}"
    for w in "$cprim" "$csec"; do
      [[ -n $w ]] || continue
      pct=${w%%|*}; rst=${w##*|}; win=${${w#*|}%%|*}
      print -r -- ""
      print -r -- "  window          $(_glyph_win_name $win)  (${win}m)"
      print -r -- "  used            $(_glyph_bar $pct)  ${pct}%"
      print -r -- "  resets in       $(_glyph_dur $(( rst - now )))  ($(command date -r $rst '+%a %d %b %H:%M' 2>/dev/null))"
    done
    local cred=$(print -r -- "$cline" | command sed -n 's/.*"balance":"\([^"]*\)".*/\1/p')
    print -r -- ""
    [[ -n $cred ]] && print -r -- "  credits         $cred"
    [[ -n $ctot ]] && print -r -- "  session tokens  $(_glyph_n $ctot)"
    return 0
  fi

  if [[ $want == agy ]]; then
    print -r -- "agy"
    print -r -- "  Antigravity exposes no quota. No token counts in its transcripts,"
    print -r -- "  no usage flag on the CLI. Nothing to read, so nothing is guessed."
    return 0
  fi

  if [[ $want == claude ]]; then
    print -r -- "claude"
    local lbl t
    for lbl in 5h 7d; do
      [[ $lbl == 5h ]] && t=($t5) || t=($t7)
      print -r -- ""
      print -r -- "  window          $lbl"
      print -r -- "  calls           ${t[5]:-0}"
      print -r -- "  input           $(_glyph_n ${t[2]:-0})"
      print -r -- "  output          $(_glyph_n ${t[3]:-0})"
      print -r -- "  cache           $(_glyph_n ${t[4]:-0})"
    done
    print -r -- ""
    if (( live )); then
      local j=$(_glyph_claude_live)
      if [[ -n $j ]]; then print -r -- "  quota  $j"
      else print -r -- "  quota  unavailable: not signed in, offline, or the endpoint moved"; fi
    else
      print -r -- "  Counts are what your transcripts recorded, not what you are billed."
      print -r -- "  Where each window starts and ends is decided server side and is never"
      print -r -- "  written to disk, so glyph will not guess it. Add --live for the real"
      print -r -- "  percentages and reset times."
    fi
    return 0
  fi

  print -r -- "glyph usage"
  print -r -- ""
  if [[ -n $cprim ]]; then
    for w in "$cprim" "$csec"; do
      [[ -n $w ]] || continue
      pct=${w%%|*}; rst=${w##*|}; win=${${w#*|}%%|*}
      printf "  %-7s %-6s %-7s %s %4s%%  resets in %s\n" \
        codex "${cplan:--}" "$(_glyph_win_name $win)" "$(_glyph_bar $pct)" "${pct%%.*}" "$(_glyph_dur $(( rst - now )))"
    done
  else
    printf "  %-7s %s\n" codex "no rate limit record in ~/.codex/sessions yet"
  fi
  if (( live )); then
    local j=$(_glyph_claude_live)
    [[ -n $j ]] && printf "  %-7s %s\n" claude "$j" \
                || printf "  %-7s %s\n" claude "quota unavailable"
  else
    printf "  %-7s %-6s %-7s %s\n" claude "-" "5h/wk" "quota is server side, add --live"
  fi
  printf "  %-7s %s\n" agy "not exposed"
  print -r -- ""
  print -r -- "  tokens seen locally (transcripts, not billing)"
  printf "  %-7s %-6s in %-7s out %-8s cache %-8s %s calls\n" \
    claude 5h "$(_glyph_n ${t5[2]:-0})" "$(_glyph_n ${t5[3]:-0})" "$(_glyph_n ${t5[4]:-0})" "${t5[5]:-0}"
  printf "  %-7s %-6s in %-7s out %-8s cache %-8s %s calls\n" \
    ""     7d "$(_glyph_n ${t7[2]:-0})" "$(_glyph_n ${t7[3]:-0})" "$(_glyph_n ${t7[4]:-0})" "${t7[5]:-0}"
  [[ -n $ctot ]] && printf "  %-7s %-6s %s\n" codex "total" "$(_glyph_n $ctot)"
  print -r -- ""
  print -r -- "  glyph usage claude | codex | agy   detail"
  print -r -- "  glyph usage --live                 real quota from Anthropic"
  print -r -- "  glyph usage --refresh              rescan now instead of using the cache"
}

# ---- wake: continue what a usage limit stopped ----------------------------
# Claude Code continues a session by itself when a usage limit resets, with two
# gaps: it will not wait when the reset is more than 24 hours out (the weekly
# limit), and a Mac that slept through the reset wakes to "press enter to
# continue". glyph covers both. A StopFailure hook parks the pane, one waiter
# per machine sleeps until Anthropic says the limit has lifted, and a parked
# session nothing has touched since gets Enter, or "continue". A session Claude
# Code already resumed is left alone. glyph types into the pane, so the session
# has to be in Herdr or tmux, and still open. Codex has no such hook.
#
# A record is one file per pane, one field per line:
#   state at tries backend pane herdr-socket claude-pid session-id transcript

zmodload -F zsh/datetime b:strftime p:EPOCHSECONDS 2>/dev/null
zmodload -F zsh/stat b:zstat 2>/dev/null
zmodload -F zsh/system b:zsystem 2>/dev/null

_glyph_wake_dir() { print -r -- "$GLYPH_STATE/wake" }
_glyph_wake_log() {
  print -r -- "$(strftime '%m-%d %H:%M' $EPOCHSECONDS) $*" >> "$(_glyph_wake_dir)/log" 2>/dev/null
}

# The hook. Claude Code passes the failure as JSON on stdin; the pane comes
# from the environment the session was started in.
_glyph_wake_park() {
  emulate -L zsh
  local in=$(command cat) dir=$(_glyph_wake_dir) backend pane sid tp pid="" f
  if [[ -n ${HERDR_PANE_ID:-} ]]; then backend=herdr pane=$HERDR_PANE_ID
  elif [[ -n ${TMUX_PANE:-} ]]; then backend=tmux pane=$TMUX_PANE
  else return 0; fi                              # nowhere to type into later
  sid=$(print -r -- "$in" | command sed -n 's/.*"session_id"[[:space:]]*:[[:space:]]*"\([A-Za-z0-9-]*\)".*/\1/p')
  tp=$(print -r -- "$in" | command sed -n 's/.*"transcript_path"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p')
  if [[ -n $sid ]]; then
    for f in $HOME/.claude/sessions/<->.json(N); do
      command grep -q "\"sessionId\"[[:space:]]*:[[:space:]]*\"$sid\"" "$f" 2>/dev/null \
        && { pid=${f:t:r}; break }
    done
  fi
  command mkdir -p "$dir" 2>/dev/null || return 0
  local rec=$dir/${pane//[^A-Za-z0-9]/_}.pane tries=1 r
  if [[ -r $rec ]]; then
    r=("${(@f)$(<$rec)}")
    # Parked again within half an hour of a nudge: that nudge came too early.
    [[ $r[1] == nudged && $r[2] == <-> && $r[3] == <-> ]] \
      && (( EPOCHSECONDS - r[2] < 1800 )) && tries=$(( r[3] + 1 ))
  fi
  if (( tries > 3 )); then
    _glyph_wake_log "$pane: limited again straight after 3 nudges, leaving it for you"
    print -rl -- gave-up $EPOCHSECONDS $tries $backend "$pane" >| "$rec"
    return 0
  fi
  print -rl -- parked $EPOCHSECONDS $tries $backend "$pane" "${HERDR_SOCKET_PATH:-}" \
    "$pid" "$sid" "$tp" >| "$rec"
  _glyph_wake_log "$pane: parked at the usage limit"
  _glyph_wake_start
}

_glyph_wake_start() {
  # Detached with every stream closed: Claude Code reads the hook's stdout
  # until it closes, so a child still holding it would stall the hook. Start
  # one every time; a second waiter finds the lock taken and exits.
  nohup zsh -fc ". ${(q)GLYPH_SELF} && _glyph_wake_wait" \
    </dev/null >>"$(_glyph_wake_dir)/log" 2>&1 &!
}

_glyph_wake_parked() {                           # records still waiting
  local rec st
  for rec in "$(_glyph_wake_dir)"/*.pane(N); do
    read -r st < "$rec" 2>/dev/null && [[ $st == parked ]] && print -r -- "$rec"
  done
}

# Until when the account is limited, as an epoch: the latest reset among the
# limits at 100%, or 0 when none is. Fails when Anthropic cannot be asked.
_glyph_wake_until() {
  emulate -L zsh
  local j c u r t=0 rb='}'
  j=$(_glyph_claude_live) || return 1
  for c in ${(ps:$rb:)j}; do                     # one window per piece
    # Windows say utilization; the limits[] list says percent, and is the only
    # place a per-model weekly cap shows up.
    [[ $c =~ '"(utilization|percent)": *([0-9.]+)' ]] || continue
    u=$match[2]
    [[ $c =~ '"resets_at": *"([0-9T:-]+)' ]] || continue
    (( u >= 100 )) || continue
    TZ=UTC strftime -r -s r '%Y-%m-%dT%H:%M:%S' "$match[1]" 2>/dev/null || continue
    (( r > t )) && t=$r
  done
  print -r -- $t
}

_glyph_wake_wait() {
  emulate -L zsh
  local dir=$(_glyph_wake_dir) t rec
  : >> "$dir/.lock"
  zsystem flock -t 5 "$dir/.lock" 2>/dev/null || return 0
  # Keep the Mac from idling to sleep while a session waits. A closed lid
  # still sleeps; GLYPH_WAKE_AWAKE=0 lets it.
  [[ ${GLYPH_WAKE_AWAKE:-1} == 1 ]] && command -v caffeinate >/dev/null 2>&1 \
    && { command caffeinate -i -w $$ &! }
  while [[ -n $(_glyph_wake_parked) ]]; do
    if ! t=$(_glyph_wake_until); then
      _glyph_wake_log "cannot read the quota (glyph usage --live), asking again in 10m"
      command sleep 600; continue
    fi
    if (( t > EPOCHSECONDS )); then
      _glyph_wake_log "limited until $(strftime '%a %d %b %H:%M' $t)"
      # A loop, not one long sleep: a sleeping Mac stops the clock sleep counts.
      while (( EPOCHSECONDS < t )); do command sleep 60; done
      continue                                   # ask again, do not assume
    fi
    # Lifted. Claude Code's own continue goes first; this picks up what it left.
    command sleep ${GLYPH_WAKE_GRACE:-120}
    for rec in ${(f)"$(_glyph_wake_parked)"}; do _glyph_wake_nudge "$rec"; done
  done
}

# read | enter | type <text>, in whichever multiplexer holds the pane.
_glyph_wake_pane() {
  case $1:$3 in
    herdr:read)  command herdr pane read "$2" --source visible --lines 30 ;;
    herdr:enter) command herdr pane send-keys "$2" Enter ;;
    herdr:type)  command herdr pane send-text "$2" "$4" ;;
    tmux:read)   command tmux capture-pane -p -t "$2" ;;
    tmux:enter)  command tmux send-keys -t "$2" Enter ;;
    tmux:type)   command tmux send-keys -t "$2" -l "$4" ;;
    *) return 1 ;;
  esac
}

_glyph_wake_nudge() {
  emulate -L zsh
  local rec=$1 r why="" did="" screen
  local -a mt
  r=("${(@f)$(<$rec)}")
  local at=$r[2] tries=$r[3] backend=$r[4] pane=$r[5] sock=$r[6] pid=$r[7] sid=$r[8] tp=$r[9]
  # Only a session that is still open and that nothing has touched since.
  if [[ -n $pid ]] && ! { kill -0 $pid 2>/dev/null && command grep -q \
       "\"sessionId\"[[:space:]]*:[[:space:]]*\"$sid\"" "$HOME/.claude/sessions/$pid.json" 2>/dev/null }; then
    why="session closed"
  elif [[ -n $tp ]] && zstat -A mt +mtime -- "$tp" 2>/dev/null && (( mt[1] > at + 30 )); then
    why="already continued"
  fi
  if [[ -n $why ]]; then
    _glyph_wake_log "$pane: $why"; command rm -f -- "$rec"; return 0
  fi
  [[ -n $sock ]] && local -x HERDR_SOCKET_PATH=$sock
  screen=$(_glyph_wake_pane $backend "$pane" read 2>/dev/null)
  if [[ ${screen:l} == *"press enter to continue"* ]]; then
    _glyph_wake_pane $backend "$pane" enter >/dev/null 2>&1 && did="pressed enter"
  else
    # Text and Enter apart: sent together, Enter can arrive as part of a paste.
    _glyph_wake_pane $backend "$pane" type continue >/dev/null 2>&1 && command sleep 0.5 \
      && _glyph_wake_pane $backend "$pane" enter >/dev/null 2>&1 && did="sent continue"
  fi
  if [[ -n $did ]]; then
    _glyph_wake_log "$pane: $did"
    print -rl -- nudged $EPOCHSECONDS $tries $backend "$pane" >| "$rec"
  else
    _glyph_wake_log "$pane: could not reach the pane"; command rm -f -- "$rec"
  fi
}

glyph-wake() {
  emulate -L zsh
  local dir=$(_glyph_wake_dir) settings=$HOME/.claude/settings.json rec r
  case ${1:-} in
    park)   _glyph_wake_park; return 0 ;;
    cancel) command rm -f -- "$dir"/*.pane(N); print -r -- "nothing is waiting now"; return 0 ;;
    hook)
      print -r -- "Add this to $settings, beside any hooks already there:"
      print -r -- ""
      print -r -- '  "hooks": {'
      print -r -- '    "StopFailure": [{'
      print -r -- '      "matcher": "rate_limit",'
      print -r -- "      \"hooks\": [{ \"type\": \"command\", \"command\": \"zsh -fc '. ~/.config/glyph/glyph.zsh && glyph wake park'\" }]"
      print -r -- '    }]'
      print -r -- '  }'
      return 0 ;;
    "") ;;
    *) print -ru2 -- "glyph wake [hook|cancel]"; return 1 ;;
  esac
  print -r -- "glyph wake"
  print -r -- ""
  if command grep -qs 'glyph wake park' "$settings"; then
    print -r -- "  hook     on, in $settings"
  else
    print -r -- "  hook     off: glyph wake hook prints what to add"
  fi
  if [[ -e $dir/.lock ]] && ! ( zsystem flock -t 0 "$dir/.lock" ) 2>/dev/null; then
    print -r -- "  waiter   running"
  else
    print -r -- "  waiter   not running"
  fi
  for rec in "$dir"/*.pane(N); do
    r=("${(@f)$(<$rec)}")
    printf '  %-8s %-26s %s  try %s\n' "$r[1]" "$r[5]" "$(strftime '%a %d %b %H:%M' ${r[2]:-0})" "$r[3]"
  done
  [[ -r $dir/log ]] && { print -r -- ""; command tail -5 "$dir/log" | command sed 's/^/  /' }
  return 0
}

# Asked once, after an install or an update, and only at a terminal. The answer
# is remembered either way, so it never comes back. Starring goes through gh,
# which already holds the person's GitHub login; without it glyph prints the
# link instead. GLYPH_STAR=0 skips the question.
_glyph_star_ask() {
  local repo=fru-dev3/glyph mark=$GLYPH_STATE/star ans
  [[ ${GLYPH_STAR:-1} == 0 || -e $mark || ! -t 0 || ! -t 1 ]] && return 0
  local gh=0
  command -v gh >/dev/null 2>&1 && command gh auth status >/dev/null 2>&1 && gh=1
  command mkdir -p "$GLYPH_STATE" 2>/dev/null
  # Already starred: nothing to ask.
  if (( gh )) && command gh api "/user/starred/$repo" --silent >/dev/null 2>&1; then
    print -r -- starred >| "$mark" 2>/dev/null; return 0
  fi
  read -r "ans?If Glyph Rig has been useful, would you like to star it? [Y/n] " || return 0
  case ${ans:l} in
    ''|y|yes)
      if (( gh )) && command gh api -X PUT "/user/starred/$repo" --silent >/dev/null 2>&1; then
        print -r -- "starred $repo. thank you."
      else
        print -r -- "star it here: https://github.com/$repo  thank you."
      fi
      print -r -- yes >| "$mark" 2>/dev/null ;;
    *) print -r -- no >| "$mark" 2>/dev/null ;;
  esac
  return 0
}

# --- claims -------------------------------------------------------------------
# One session owns an area of work, so another does not start the same thing.
# The atomic part and the shared state are the collector's; this works out who
# is asking and hands the area back on the way out.
typeset -ga GLYPH_CLAIM_HELD=()

# Called from the TERM trap and again from zshexit, so it has to be safe twice:
# releasing an area nothing holds is a no-op that says so.
_glyph_claim_hand_back() {
  local a
  for a in $GLYPH_CLAIM_HELD; do
    command glyph-fleet release "$a" --pid $$ >/dev/null 2>&1
  done
  GLYPH_CLAIM_HELD=()
}

# "<pid>\t<session name>" for whoever is asking. An agent that owns this shell
# holds a claim itself, by its own name and pid, so the claim outlives the one
# shell that took it: a tool call is a new shell every time. A plain shell
# holds its own, under the mark the label would have produced.
_glyph_claim_who() {
  local sess="" pid=$$ sf
  if sf=$(_glyph_claude_session); then
    sess=$(_glyph_session_field "$sf" name)
    pid=$(_glyph_session_num "$sf" pid)
  fi
  [[ -n $sess ]] || sess=$(_glyph_compose "${1:-}" "$(_glyph_project "$PWD")")
  [[ -n $pid ]] || pid=$$          # a session file with no pid in it answers nothing
  printf '%s\t%s\n' "$pid" "$sess"
}

_glyph_claim() {
  # The first word that is not an option: the area, wherever --branch sits.
  local area=${${@:#-*}[1]:-}
  local who=$(_glyph_claim_who "$area") pid sess
  pid=${who%%$'\t'*}; sess=${who#*$'\t'}
  command glyph-fleet claim "$@" --session "$sess" --pid "$pid" || return
  [[ $pid == $$ ]] || return 0
  # Only a claim this shell holds itself can this shell hand back. A trap set
  # with the trap builtin inside a function is local to the function, so the
  # handler is a TRAPTERM function, which is not; an existing one is left alone.
  GLYPH_CLAIM_HELD+=("$area")
  (( $+functions[TRAPTERM] )) || TRAPTERM() { _glyph_claim_hand_back }
  (( $+functions[TRAPHUP] ))  || TRAPHUP()  { _glyph_claim_hand_back }
  autoload -Uz add-zsh-hook && add-zsh-hook zshexit _glyph_claim_hand_back
}

glyph() {
  case ${1:-help} in
    ls|log)
      [[ -r $GLYPH_STATE/sessions.tsv ]] || { print -r -- "no sessions recorded yet"; return 0; }
      command tail -${2:-20} "$GLYPH_STATE/sessions.tsv" | command awk -F'\t' \
        '{printf "%-20s %-13s %-52s %s\n", $1, $2, $3, $5}' ;;
    agents)
      local a
      for a in ${(ok)GLYPH_YOLO_FLAG}; do
        command -v "$a" >/dev/null 2>&1 \
          && printf "%-14s %-14s %s\n" "$a" "${GLYPH_LABEL[$a]}" "${GLYPH_YOLO_FLAG[$a]:-(no yolo flag)}"
      done ;;
    name) shift; _glyph_compose "${1:-}" "$(_glyph_project "$PWD")" ;;
    account) _glyph_account "${2:-claude}" ;;
    doctor)
      local ok=0 bad=0
      # Always returns 0: a bare (( n++ )) is false when n is 0, which would
      # make every `_gd ok ... || _gd ...` fire both branches.
      _gd() { printf '  %-4s %s\n' "$1" "$2"
              if [[ $1 == ok ]]; then (( ok++ )); else (( bad++ )); fi
              return 0 }
      print -r -- "glyph doctor"
      print -r -- ""
      local dfile=${XDG_CONFIG_HOME:-$HOME/.config}/glyph/glyph.zsh
      if [[ -r $dfile ]]; then
        if [[ -L $dfile ]]; then _gd ok "wrapper: $dfile -> ${dfile:A}"
        else _gd ok "wrapper: $dfile"; fi
      else
        _gd FAIL "wrapper missing at $dfile, re-run install.sh"
      fi
      # version on disk vs version in this shell
      local onfile=$(command sed -n 's/^typeset -g GLYPH_VERSION=\(.*\)$/\1/p' "${dfile:A}" 2>/dev/null | head -1)
      # older builds wrote ${GLYPH_VERSION:-x}; take the default out of it
      [[ $onfile == '${GLYPH_VERSION:-'*'}' ]] && onfile=${${onfile#*:-}%\}}
      if [[ -z $onfile ]]; then _gd warn "cannot read the version out of the file"
      elif [[ $onfile == $GLYPH_VERSION ]]; then _gd ok "version: $GLYPH_VERSION, shell matches disk"
      else _gd warn "version: shell has $GLYPH_VERSION, disk has $onfile. run: exec zsh"; fi
      # the source line
      # A startup file may source glyph through a wrapper of its own rather than naming
      # glyph.zsh, so look for the word in any of them, and believe a shell that already has
      # the function over a string match. Grepping ~/.zshrc for the literal "glyph.zsh" called
      # a perfectly good install broken, which is worse than not checking at all.
      local startup=("$HOME/.zshrc" "$HOME/.zshenv" "$HOME/.zprofile" "$HOME/.zlogin") f sourced=""
      for f in $startup; do
        command grep -qi 'glyph' "$f" 2>/dev/null && { sourced=${f:t}; break; }
      done
      if [[ -n $sourced ]]; then
        _gd ok "~/$sourced loads it"
      elif [[ $(whence -w glyph 2>/dev/null) == *function ]]; then
        _gd ok "loaded in this shell, though no startup file names it"
      else
        _gd FAIL "no startup file loads glyph, so new shells will not have it"
      fi
      # wrappers actually defined
      local w defined=() missing=()
      for w in ${(ok)GLYPH_YOLO_FLAG}; do
        command -v "$w" >/dev/null 2>&1 || continue
        if [[ $(whence -w "$w" 2>/dev/null) == *function ]]; then defined+=("$w"); else missing+=("$w"); fi
      done
      (( $#defined )) && _gd ok "wrapped: ${(j:, :)defined}"
      (( $#missing )) && _gd FAIL "on PATH but NOT wrapped: ${(j:, :)missing} (run: exec zsh)"
      (( $#defined || $#missing )) || _gd warn "no known agent CLI found on PATH"
      # where fleet would open
      local be=$(_glyph_fleet_backend 2>/dev/null)
      [[ -n $be ]] && _gd ok "fleet backend: $be" || _gd warn "no fleet backend detected"
      # writable state
      if command mkdir -p "$GLYPH_STATE" 2>/dev/null && [[ -w $GLYPH_STATE ]]; then
        _gd ok "registry: $GLYPH_STATE"
      else
        _gd warn "registry not writable: $GLYPH_STATE (glyph ls will stay empty)"
      fi
      # config files, all optional
      local c
      for c in fleet.conf agents.tsv names.tsv; do
        [[ -r ${XDG_CONFIG_HOME:-$HOME/.config}/glyph/$c ]] && _gd ok "config: $c"
      done
      # this shell
      [[ -n ${CLAUDECODE:-} ]] && _gd ok "running inside Claude Code, so 'glyph mark --send' works here"
      print -r -- ""
      if (( bad )); then print -r -- "$ok ok, $bad to look at"; return 1
      else print -r -- "$ok ok, nothing to fix"; fi ;;
    ps)
      # What is running right now, as opposed to `ls`, which is a log of
      # launches glyph itself performed.
      shift
      local psfix=0
      [[ ${1:-} == --fix ]] && psfix=1
      local d=$HOME/.claude/sessions f pid nm src br cwd kind rc n=0 fixable=0
      printf "%-8s %-46s %-6s %-4s %-7s %s\n" AGENT NAME NAMED RC PID CWD
      for f in $d/*.json(N); do
        pid=$(_glyph_session_num "$f" pid)
        [[ -n $pid ]] || continue
        command kill -0 "$pid" 2>/dev/null || continue
        nm=$(_glyph_session_field "$f" name)
        src=$(_glyph_session_field "$f" nameSource)
        br=$(_glyph_session_field "$f" bridgeSessionId)
        cwd=$(_glyph_session_field "$f" cwd)
        if [[ $nm == *${GLYPH_SEP:-·}* ]]; then kind=glyph
        elif [[ $src == user ]]; then kind=user
        else kind=auto; fi
        [[ -n $br ]] && rc=on || rc=off
        [[ $kind == glyph && $rc == on ]] || (( fixable++ ))
        printf "%-8s %-46s %-6s %-4s %-7s %s\n" \
          claude "${nm:-(unnamed)}" "$kind" "$rc" "$pid" "${cwd/#$HOME/~}"
        (( n++ ))
      done
      (( n )) || { print -r -- "no live Claude sessions"; return 0; }
      print -r -- ""
      print -r -- "$n live, $fixable without a glyph name or without Remote Control"
      if (( psfix )); then
        print -r -- ""
        print -r -- "glyph cannot type into another session's pane from here."
        print -r -- "in each one that needs it, run:  glyph mark <label> --send"
      elif (( fixable )); then
        print -r -- "run 'glyph mark <label> --send' inside one to fix it"
      fi ;;
    mark)
      # Name a session that is already open. Sets everything glyph can still
      # reach from outside the agent, and prints the one line only the agent
      # itself can run.
      shift
      local mksend=0 mkargs=()
      local a
      for a in "$@"; do
        [[ $a == --send ]] && { mksend=1; continue; }
        mkargs+=("$a")
      done
      local mklabel=${mkargs[1]:-} mkagent=${mkargs[2]:-} mkmark mksf mkcur
      [[ -n $mkagent ]] || mkagent=$(_glyph_current_agent) || mkagent=""
      mkmark=$(_glyph_compose "$mklabel" "$(_glyph_project "$PWD")" "$mkagent")
      if [[ -n ${GLYPH_DRYRUN:-} ]]; then
        print -r -- "$mkmark"
        print -r -- "  dry run: nothing set, nothing recorded"
        return 0
      fi
      _glyph_title "$mkmark"
      print -r -- "$mkmark"
      [[ $GLYPH_TITLE_DID == *terminal* ]] && print -r -- "  set the terminal title"
      [[ $GLYPH_TITLE_DID == *herdr* ]]    && print -r -- "  renamed the Herdr pane"
      [[ $GLYPH_TITLE_DID == *tmux* ]]     && print -r -- "  renamed the tmux window"
      [[ -n ${TMUX:-} ]] && command tmux set-option -p @label "$mkmark" >/dev/null 2>&1
      _glyph_log "mark" "$mkmark"
      [[ ${GLYPH_LOG:-1} == 1 ]] && print -r -- "  recorded it in glyph ls"
      local mkbridge=""
      if mksf=$(_glyph_claude_session); then
        mkcur=$(_glyph_session_field "$mksf" name)
        # A quoted id means the bridge is up; `null` leaves this empty.
        mkbridge=$(_glyph_session_field "$mksf" bridgeSessionId)
        print -r -- ""
        print -r -- "this Claude session is still called '${mkcur:-unnamed}'"
        [[ -n $mkbridge ]] && print -r -- "Remote Control is already on"
      fi
      print -r -- ""
      print -r -- "an agent can only rename itself. paste this into it:"
      print -r -- "  /rename $mkmark"
      if [[ -n $mksf && -z $mkbridge ]]; then
        print -r -- "  /remote-control"
        print -r -- "    (the second one turns on Remote Control, which a launch"
        print -r -- "     would have done for you. it cannot be set from out here.)"
      fi
      if (( mksend )); then
        print -r -- ""
        if [[ -z ${CLAUDECODE:-} ]]; then
          print -ru2 -- "glyph: --send only works from inside an agent session."
          print -ru2 -- "       from a plain shell it would type into the shell itself."
          return 1
        fi
        local sent=""
        if [[ -n ${HERDR_PANE_ID:-} ]] && command -v herdr >/dev/null 2>&1; then
          command herdr pane send-text "$HERDR_PANE_ID" "/rename $mkmark" >/dev/null 2>&1 \
            && command herdr pane send-keys "$HERDR_PANE_ID" Enter >/dev/null 2>&1 \
            && sent=herdr
          if [[ -n $sent && -z $mkbridge ]]; then
            command sleep 1
            command herdr pane send-text "$HERDR_PANE_ID" "/remote-control" >/dev/null 2>&1 \
              && command herdr pane send-keys "$HERDR_PANE_ID" Enter >/dev/null 2>&1
          fi
        elif [[ -n ${TMUX_PANE:-} ]]; then
          command tmux send-keys -t "$TMUX_PANE" "/rename $mkmark" C-m 2>/dev/null && sent=tmux
          if [[ -n $sent && -z $mkbridge ]]; then
            command sleep 1
            command tmux send-keys -t "$TMUX_PANE" "/remote-control" C-m 2>/dev/null
          fi
        fi
        if [[ -n $sent ]]; then
          print -r -- "sent it into this pane over $sent. watch the prompt above."
        else
          print -ru2 -- "glyph: no pane to send to (need Herdr or tmux). paste it by hand."
          return 1
        fi
      fi ;;
    version) print -r -- "glyph ${GLYPH_VERSION}" ;;
    update)
      local dest=${XDG_CONFIG_HOME:-$HOME/.config}/glyph/glyph.zsh
      # Follow a symlink and write the file it points at. Installs that link
      # ~/.config/glyph/glyph.zsh into a synced folder must keep the link.
      [[ -L $dest ]] && dest=${dest:A}
      # Trust model: HTTPS to GitHub, and that is all. The zsh -n check below
      # only proves the file parses, it is not a signature. Point
      # GLYPH_UPDATE_URL somewhere you trust, or update by hand.
      local url=${GLYPH_UPDATE_URL:-https://raw.githubusercontent.com/fru-dev3/glyph/main/glyph.zsh}
      local tmp
      tmp=$(command mktemp "${TMPDIR:-/tmp}/glyph.update.XXXXXX") || return 1
      print -r -- "fetching $url"
      if ! command curl -fsSL "$url" -o "$tmp"; then
        print -ru2 -- "glyph: download failed"; command rm -f "$tmp"; return 1
      fi
      if ! command zsh -n "$tmp" 2>/dev/null; then
        print -ru2 -- "glyph: refusing to install, the downloaded file does not parse"
        command rm -f "$tmp"; return 1
      fi
      if [[ -r $dest ]] && command cmp -s "$tmp" "$dest"; then
        command rm -f "$tmp"; print -r -- "already up to date (${GLYPH_VERSION})"; return 0
      fi
      command mkdir -p "${dest:h}"
      [[ -r $dest ]] && command cp "$dest" "$dest.bak"
      command mv "$tmp" "$dest" || return 1
      print -r -- "updated $dest"
      [[ -r $dest.bak ]] && print -r -- "previous version kept at $dest.bak"
      # Load the new file into this shell straight away. zsh has already copied
      # the body of the function we are running, so redefining it here is safe.
      if source "$dest" 2>/dev/null; then
        print -r -- "loaded in this shell, now ${GLYPH_VERSION}"
        print -r -- "other open shells keep the old one until you run: exec zsh"
        _glyph_star_ask
      else
        print -ru2 -- "glyph: could not load the new file, reload with: exec zsh"
        return 1
      fi ;;
    hosts)
      local h line ts
      print -r -- "ssh config (~/.ssh/config)"
      for h in ${(f)"$(_glyph_ssh_hosts)"}; do printf '  %-22s %s\n' "$h" "ssh host"; done
      if ts=$(_glyph_tailscale_bin); then
        print -r -- "tailscale"
        for line in ${(f)"$(_glyph_tailscale_peers)"}; do
          printf '  %-22s %-38s %s\n' "${line%%$'\t'*}" "${${line#*$'\t'}%%$'\t'*}" "${line##*$'\t'}"
        done
      else
        print -r -- "tailscale: not detected"
      fi
      print -r -- "use any of these after a colon, e.g. glyph fleet cloud with codex:mini" ;;
    fleet) shift; glyph-fleet "$@" ;;
    claim|claims|release)
      local csub=$1; shift
      if ! command -v glyph-fleet >/dev/null 2>&1; then
        print -ru2 -- "glyph $csub runs from a clone of the repo:"
        print -ru2 -- "  git clone https://github.com/fru-dev3/glyph && cd glyph && source ./install.sh"
        return 1
      fi
      case $csub in
        claim) _glyph_claim "$@" ;;
        claims) command glyph-fleet claims "$@" ;;
        release)
          local rwho=$(_glyph_claim_who "${${@:#-*}[1]:-}")
          command glyph-fleet release "$@" \
            --pid "${rwho%%$'\t'*}" --session "${rwho#*$'\t'}" ;;
      esac ;;
    rig) shift; glyph-fleet rig "$@" ;;
    usage) shift; glyph-usage "$@" ;;
    wake) shift; glyph-wake "$@" ;;
    spaces)
      # The layout: which workspaces and tabs each machine opens, built in
      # Herdr. Python, in spaces/ of a clone; install.sh puts it on PATH.
      shift
      if command -v glyph-spaces >/dev/null 2>&1; then command glyph-spaces "$@"
      else
        print -ru2 -- "glyph spaces runs from a clone of the repo:"
        print -ru2 -- "  git clone https://github.com/fru-dev3/glyph && cd glyph && source ./install.sh"
        return 1
      fi ;;
    presets)
      local conf=$(_glyph_fleet_conf)
      [[ -r $conf ]] && command grep -E "^[[:space:]]*[a-zA-Z0-9_-]+[[:space:]]*=" "$conf" \
        || print -r -- "no presets yet: write them to $conf" ;;
    *) print -r -- "Glyph Rig ${GLYPH_VERSION}: where your agents run. https://glyph.fru.dev/rig

glyph ls [n]   recent sessions
glyph agents   installed agents and their auto-approve flags
glyph name [x] print the mark this directory would produce
glyph account  the tag of the login Claude Code is signed into right now
glyph mark [x] name a session that is already open, as far as glyph can reach
glyph mark [x] --send  and type the /rename into the agent for you
glyph ps       every agent session running right now, named or not
glyph doctor   check the install and say what is wrong
glyph usage    tokens and quota across agents [claude|codex|agy] [--live]
glyph wake     continue sessions a usage limit stopped, at the reset [hook|cancel]
glyph claim    take an area of work so no other session starts it [--branch <b>]
glyph claims   who owns what right now, across machines
glyph release  give an area back [--force]
glyph spaces   your workspaces and tabs per machine, built in Herdr [check|names|apply|start|remark]
glyph fleet report  collect this machine: disks, memory, agents, accounts
glyph fleet status  every machine side by side [--live] [--machine <id>]
glyph fleet diff    the configuration that is not the same everywhere
glyph fleet setup   what a machine still needs before it can work [--machine <id>]
glyph rig plan      what would change to make this machine able to work; writes nothing
glyph rig apps      what the other machines have installed and this one does not [--machine <id>]
glyph rig apply     do the automatable part of that plan [--yes]
glyph fleet init create example fleets without replacing existing presets
glyph fleet [p] launch a preset of agents, each in its own marked tmux pane
glyph presets  list the presets in ~/.config/glyph/fleet.conf
glyph hosts    machines you can put after a colon in a fleet slot
glyph update   fetch the latest glyph.zsh from GitHub
glyph version  print the installed version" ;;
  esac
}

# --- remote slots -------------------------------------------------------------
# A slot may name a machine: <agent>:<host>. The host can be
#   * an ssh config Host entry        (Host mini ...)
#   * a Tailscale machine, short name (mini -> mini.tailnet.ts.net)
#   * any hostname, IP or user@host
# Resolution never guesses over an explicit ssh config entry.
_glyph_tailscale_bin() {
  local b
  # The macOS app bundle binary is tried first: a bare `tailscale` on PATH can be
  # a stub that aborts with a bundle-identifier error instead of printing status.
  for b in ${GLYPH_TAILSCALE:-} /Applications/Tailscale.app/Contents/MacOS/Tailscale \
           /opt/homebrew/bin/tailscale /usr/local/bin/tailscale tailscale; do
    [[ -n $b ]] || continue
    command -v "$b" >/dev/null 2>&1 || continue
    command "$b" status --json 2>/dev/null | command head -c 1 | command grep -q '{' \
      && { print -r -- "$b"; return 0 }
  done
  return 1
}

_glyph_ssh_hosts() {                      # Host entries from ~/.ssh/config
  local cfg=${GLYPH_SSH_CONFIG:-$HOME/.ssh/config}
  [[ -r $cfg ]] || return 0
  command awk 'tolower($1)=="host"{for(i=2;i<=NF;i++) if($i !~ /[*?]/) print $i}' "$cfg" 2>/dev/null
}

_glyph_tailscale_peers() {                # "<short>\t<magicdns>\t<online>"
  local ts; ts=$(_glyph_tailscale_bin) || return 0
  command "$ts" status --json 2>/dev/null | command python3 -c '
import sys,json
try: d=json.load(sys.stdin)
except Exception: raise SystemExit
def row(p):
    dns=(p.get("DNSName") or "").rstrip(".")
    if not dns: return
    print("\t".join([dns.split(".")[0],dns,"online" if p.get("Online") else "offline"]))
for p in (d.get("Peer") or {}).values(): row(p)
' 2>/dev/null
}

_glyph_known_hosts() {                    # names already trusted by ssh
  local kh=${GLYPH_KNOWN_HOSTS:-$HOME/.ssh/known_hosts}
  [[ -r $kh ]] || return 0
  command awk '{split($1,a,","); for(i in a){gsub(/\[|\]:[0-9]+/,"",a[i]); print a[i]}}' \
    "$kh" 2>/dev/null
}

_glyph_resolve_host() {                   # short name -> something ssh can dial
  local want=$1 host line
  [[ -n $want ]] || return 1
  # 1. an explicit ssh config Host always wins
  for host in ${(f)"$(_glyph_ssh_hosts)"}; do
    [[ $host == $want ]] && { print -r -- "$want"; return 0 }
  done
  # 2. a name ssh already trusts. Prefer it over MagicDNS: the tailnet FQDN is
  #    usually absent from known_hosts, and the pane would stall on the
  #    "continue connecting (yes/no)?" prompt.
  for host in ${(f)"$(_glyph_known_hosts)"}; do
    [[ $host == $want ]] && { print -r -- "$want"; return 0 }
  done
  # 3. a Tailscale machine, matched on the short name
  for line in ${(f)"$(_glyph_tailscale_peers)"}; do
    [[ ${line%%$'\t'*} == $want ]] && { print -r -- "${${line#*$'\t'}%%$'\t'*}"; return 0 }
  done
  # 4. take it literally: hostname, IP or user@host
  print -r -- "$want"
}

# The command a pane runs for one slot, local or remote. Every backend uses this
# so SSH is not tied to any one workspace tool.
_glyph_slot_command() {
  local agent=$1 machine=$2 preset=$3 target remote_script remote_cmd
  if [[ $machine == local ]]; then
    print -r -- "${(q)agent} ${(q)preset}"
    return 0
  fi
  target=$(_glyph_resolve_host "$machine")
  if [[ -z $target || $target == -* ]]; then
    print -ru2 -- "glyph: refusing invalid ssh target: $target"
    return 1
  fi
  # An interactive remote zsh loads the remote Glyph wrapper, which adds that
  # agent's own flags. Fall back to a login shell instead of closing the pane.
  remote_script="cd ${(q)PWD} 2>/dev/null; ${(q)agent} ${(q)preset} || exec \$SHELL -l"
  remote_cmd="zsh -ic ${(q)remote_script}"
  print -r -- "ssh -t -- ${(q)target} ${(q)remote_cmd}"
}

# --- fleet: several marked agents at once ------------------------------------
# A preset is a line in ~/.config/glyph/fleet.conf:
#
#   default = claude agy codex
#   review  = claude claude:mini
#   pair    = claude:mini agy
#
# Each slot is <agent>[:<machine>]. A machine is an ssh host, or "local".
# Every pane is launched through the same wrapper, so every pane carries the
# mark - and the pane border shows it.
_glyph_fleet_conf() { print -r -- "${GLYPH_FLEET_CONF:-$HOME/.config/glyph/fleet.conf}"; }

_glyph_fleet_slots() {              # $1 = preset name -> slots on stdout
  local conf=$(_glyph_fleet_conf) line
  [[ -r $conf ]] || return 1
  line=$(command grep -m1 -E "^[[:space:]]*$1[[:space:]]*=" "$conf" 2>/dev/null) || return 1
  line=${line#*=}
  print -r -- "${line%%\#*}"
}

_glyph_fleet_init() {
  emulate -L zsh
  local conf=$(_glyph_fleet_conf) preset body note added=0 wrote_header=0

  # name|slots|what it is for. Only presets whose agents you have installed will
  # launch; the rest are here as a starting point to edit.
  local -a examples=(
    'solo|claude|one agent, named. the everyday case'
    'review|claude codex|two vendors on the same diff, for a second opinion'
    'duo|claude agy|Anthropic and Google side by side'
    'ci|claude agy codex|the three-up bench: Claude, AGY, Codex'
    'bench|claude codex agy cursor-agent|everything local, one pane each'
    'pair|claude cursor-agent|a terminal agent beside an editor-native one'
    'deep|claude cortex|a coding agent next to a warehouse-native one'
    'light|crush opencode|lightweight runners for cheap, quick passes'
    'split|claude codex:studio|one local, one on a remote box'
    'spread|claude claude:studio|the same agent on two machines'
    'cloud|claude:studio codex:studio|both agents on the remote box'
  )

  if [[ -n ${GLYPH_DRYRUN:-} ]]; then
    print -r -- "would add up to $#examples presets to $conf:"
    for line in $examples; do
      printf '  %-11s %s\n' "${line%%|*}" "${${line#*|}%%|*}"
    done
    return 0
  fi

  command mkdir -p "${conf:h}" || return 1
  command touch "$conf" || return 1
  if [[ ! -s $conf ]]; then
    printf '%s\n%s\n' '# glyph fleets: <name> = <agent>[:<ssh-host>] ...' \
                       '# launch one with: glyph fleet <name>' >> "$conf" || return 1
    wrote_header=1
  fi

  local line
  for line in $examples; do
    preset=${line%%|*}
    body=${${line#*|}%%|*}
    note=${line##*|}
    if ! command grep -qE "^[[:space:]]*${preset}[[:space:]]*=" "$conf"; then
      printf '\n# %s\n%s = %s\n' "$note" "$preset" "$body" >> "$conf" || return 1
      (( added += 1 ))
    fi
  done

  print -r -- "fleet config: $conf ($added presets added; existing definitions kept)"
  print -r -- "see them all:  glyph presets"
  print -r -- "start one:     glyph fleet review"
  print -r -- "presets with a host after ':' (split, spread, cloud) are examples -"
  print -r -- "replace 'studio' with one of your own SSH hosts before using them."
}

_glyph_fleet_backend() {
  case ${GLYPH_FLEET_BACKEND:-auto} in
    herdr|cmux|zellij|wezterm|tmux) print -r -- "$GLYPH_FLEET_BACKEND" ;;
    auto)
      [[ -n ${HERDR_ENV:-} ]] && { print -r -- herdr; return; }
      [[ -n ${CMUX_SOCKET_PATH:-} || -n ${CMUX_WORKSPACE_ID:-} ]] && { print -r -- cmux; return; }
      [[ -n ${ZELLIJ_SESSION_NAME:-} ]] && { print -r -- zellij; return; }
      [[ -n ${WEZTERM_PANE:-} ]] && { print -r -- wezterm; return; }
      print -r -- tmux ;;
    *) print -ru2 -- "glyph: unknown fleet backend '$GLYPH_FLEET_BACKEND' (use auto, herdr, cmux, zellij, wezterm or tmux)"; return 1 ;;
  esac
}

_glyph_fleet_herdr() {
  local preset=$1 mark=$2; shift 2
  [[ -n ${GLYPH_DRYRUN:-} ]] || command -v herdr >/dev/null 2>&1 || { print -ru2 -- 'glyph: Herdr backend needs herdr'; return 1; }
  local slot agent machine label tab_output tab_id pane_id command_text plist entry
  for slot in "$@"; do
    agent=${slot%%:*}; machine=${slot#*:}
    [[ $machine == $slot ]] && machine=local
    label="${GLYPH_LABEL[$agent]:-$agent} · $mark"
    [[ $machine == local ]] || label="${GLYPH_LABEL[$agent]:-$agent} @$machine · $mark"
    if [[ -n ${GLYPH_DRYRUN:-} ]]; then
      print -r -- "herdr tab  $label  ($agent $preset)"
      continue
    fi

    tab_output=$(command herdr tab create --cwd "$PWD" --label "$label" --no-focus 2>/dev/null) || return 1
    tab_id=$(print -r -- "$tab_output" | command sed -n 's/.*"tab_id":"\([^"]*\)".*/\1/p')
    [[ -n $tab_id ]] || { print -ru2 -- 'glyph: could not read Herdr tab id'; return 1; }

    # A fresh Herdr tab already owns one shell pane. Run the agent IN that pane.
    # `herdr agent start --tab` would add a second pane, leaving every tab with
    # an idle shell sitting next to the agent.
    plist=$(command herdr pane list 2>/dev/null) || return 1
    pane_id=""
    plist=${plist//\},\{/$'\n'}
    for entry in ${(f)plist}; do
      if [[ $entry == *"\"tab_id\":\"$tab_id\""* ]]; then
        pane_id=${${entry##*\"pane_id\":\"}%%\"*}
        break
      fi
    done
    [[ -n $pane_id ]] || { print -ru2 -- "glyph: could not find the pane for Herdr tab $tab_id"; return 1; }

    command_text=$(_glyph_slot_command "$agent" "$machine" "$preset")
    command herdr pane run "$pane_id" "$command_text" >/dev/null || return 1
  done
}

_glyph_fleet_cmux() {
  local preset=$1 mark=$2; shift 2
  [[ -n ${GLYPH_DRYRUN:-} ]] || command -v cmux >/dev/null 2>&1 || { print -ru2 -- 'glyph: cmux backend needs cmux'; return 1; }
  local slot agent machine label command_text
  for slot in "$@"; do
    agent=${slot%%:*}; machine=${slot#*:}
    [[ $machine == $slot ]] && machine=local
    [[ $machine == local ]] || label="$label @$machine"
    label="${GLYPH_LABEL[$agent]:-$agent} · $mark"
    command_text="zsh -lic ${(q)$(_glyph_slot_command "$agent" "$machine" "$preset")}"
    if [[ -n ${GLYPH_DRYRUN:-} ]]; then
      print -r -- "cmux workspace  $label  ($command_text)"
    else
      command cmux new-workspace --command "$command_text" >/dev/null || return 1
      command cmux log --source glyph --level info -- "$label" >/dev/null 2>&1 || true
    fi
  done
}

_glyph_fleet_zellij() {
  local preset=$1 mark=$2; shift 2
  [[ -n ${GLYPH_DRYRUN:-} ]] || command -v zellij >/dev/null 2>&1 || { print -ru2 -- 'glyph: zellij backend needs zellij'; return 1; }
  local slot agent machine label command_text
  for slot in "$@"; do
    agent=${slot%%:*}; machine=${slot#*:}
    [[ $machine == $slot ]] && machine=local
    [[ $machine == local ]] || label="$label @$machine"
    label="${GLYPH_LABEL[$agent]:-$agent} · $mark"
    command_text=$(_glyph_slot_command "$agent" "$machine" "$preset")
    if [[ -n ${GLYPH_DRYRUN:-} ]]; then
      print -r -- "zellij pane  $label  (zellij run --cwd $PWD --name $label -- zsh -lic $command_text)"
    else
      command zellij run --cwd "$PWD" --name "$label" -- zsh -lic "$command_text" >/dev/null || return 1
    fi
  done
}

_glyph_fleet_wezterm() {
  local preset=$1 mark=$2; shift 2
  [[ -n ${GLYPH_DRYRUN:-} ]] || command -v wezterm >/dev/null 2>&1 || { print -ru2 -- 'glyph: wezterm backend needs wezterm'; return 1; }
  local slot agent machine label command_text
  for slot in "$@"; do
    agent=${slot%%:*}; machine=${slot#*:}
    [[ $machine == $slot ]] && machine=local
    [[ $machine == local ]] || label="$label @$machine"
    label="${GLYPH_LABEL[$agent]:-$agent} · $mark"
    command_text=$(_glyph_slot_command "$agent" "$machine" "$preset")
    if [[ -n ${GLYPH_DRYRUN:-} ]]; then
      print -r -- "wezterm tab  $label  (wezterm cli spawn --cwd $PWD -- zsh -lic $command_text)"
    else
      command wezterm cli spawn --cwd "$PWD" -- zsh -lic "$command_text" >/dev/null || return 1
    fi
  done
}

glyph-fleet() {
  emulate -L zsh
  # report, status and diff are the collector in spaces/, an executable file so
  # that `ssh laptop glyph-fleet report --json` works where a shell function
  # cannot be reached. `command` skips this function, which is what keeps the
  # one name working both here and over ssh.
  case ${1:-} in
    report|status|diff|setup|rig|speed)
      if ! command -v glyph-fleet >/dev/null 2>&1; then
        print -ru2 -- "glyph fleet $1 runs from a clone of the repo:"
        print -ru2 -- "  git clone https://github.com/fru-dev3/glyph && cd glyph && source ./install.sh"
        return 1
      fi
      # The account tag is this shell's to work out: it reads the person's own
      # accounts file and glyph's own rules. Handing it over beats a second set
      # of rules in Python for the two to disagree about.
      local tag=""
      [[ $1 == report ]] && tag=$(_glyph_account claude)
      if [[ -n $tag ]]; then command glyph-fleet "$@" --account-tag "$tag"
      else command glyph-fleet "$@"; fi
      return ;;
  esac
  if [[ ${1:-} == init ]]; then _glyph_fleet_init; return; fi
  [[ ${1:-} == -- ]] && shift
  local preset=${1:-default}; shift 2>/dev/null
  local -a slots
  if [[ $preset == *:* || ${+GLYPH_YOLO_FLAG[${preset%%:*}]} == 1 ]]; then
    slots=("$preset" "$@")          # slots given directly on the command line
    preset="ad-hoc"
  else
    slots=(${=$(_glyph_fleet_slots "$preset")}) || true
    if (( ! $#slots )); then
      print -ru2 -- "glyph: no preset '$preset' in $(_glyph_fleet_conf)"
      return 1
    fi
  fi

  command -v tmux >/dev/null 2>&1 || { print -ru2 -- "glyph: fleet needs tmux"; return 1; }

  # `none`: each slot prints its own agent in front of this shared mark.
  local mark=$(_glyph_compose "$preset" "$(_glyph_project "$PWD")" none)
  local backend=$(_glyph_fleet_backend) || return 1
  local session="glyph-${preset}-$(command date +%H%M%S)"
  local n=$#slots i agent machine cmd label
  local -a panes

  if [[ -n ${GLYPH_DRYRUN:-} ]]; then
    print -r -- "backend $backend  session $session  ($n panes)  mark: $mark"
    for i in {1..$n}; do
      agent=${slots[i]%%:*}; machine=${slots[i]#*:}
      [[ $machine == $slots[i] ]] && machine=local
      print -r -- "  pane $i  $agent on $machine"
    done
    [[ $backend == herdr ]] && _glyph_fleet_herdr "$preset" "$mark" "${slots[@]}"
    [[ $backend == cmux ]] && _glyph_fleet_cmux "$preset" "$mark" "${slots[@]}"
    [[ $backend == zellij ]] && _glyph_fleet_zellij "$preset" "$mark" "${slots[@]}"
    [[ $backend == wezterm ]] && _glyph_fleet_wezterm "$preset" "$mark" "${slots[@]}"
    return 0
  fi

  [[ $backend == herdr ]] && { _glyph_fleet_herdr "$preset" "$mark" "${slots[@]}"; _glyph_log "fleet:$preset" "$mark"; return; }
  [[ $backend == cmux ]] && { _glyph_fleet_cmux "$preset" "$mark" "${slots[@]}"; _glyph_log "fleet:$preset" "$mark"; return; }
  [[ $backend == zellij ]] && { _glyph_fleet_zellij "$preset" "$mark" "${slots[@]}"; _glyph_log "fleet:$preset" "$mark"; return; }
  [[ $backend == wezterm ]] && { _glyph_fleet_wezterm "$preset" "$mark" "${slots[@]}"; _glyph_log "fleet:$preset" "$mark"; return; }

  panes[1]=$(command tmux new-session -d -s "$session" -c "$PWD" -PF '#{pane_id}')
  for (( i = 2; i <= n; i++ )); do
    panes[i]=$(command tmux split-window -t "$session" -c "$PWD" -PF '#{pane_id}')
    command tmux select-layout -t "$session" tiled >/dev/null 2>&1
  done
  command tmux select-layout -t "$session" tiled >/dev/null 2>&1
  command tmux set-option -t "$session" pane-border-status top >/dev/null 2>&1
  # #{@label}, not #{pane_title}: an agent sets its own OSC title and would
  # overwrite anything we put in pane_title.
  command tmux set-option -t "$session" pane-border-format ' #{pane_index} · #{@label} ' >/dev/null 2>&1

  for (( i = 1; i <= n; i++ )); do
    agent=${slots[i]%%:*}; machine=${slots[i]#*:}
    [[ $machine == $slots[i] ]] && machine=local
    label="${GLYPH_LABEL[$agent]:-$agent}"
    [[ $machine == local ]] || label="$label @$machine"
    cmd=$(_glyph_slot_command "$agent" "$machine" "$preset")
    command tmux set-option -p -t "$panes[i]" @label "$label · $mark" >/dev/null 2>&1
    command tmux send-keys -t "$panes[i]" "$cmd" C-m
  done

  # split-window focuses each new pane, so without this you land in the last
  # slot and the earlier ones only surface as you exit your way back.
  command tmux select-pane -t "$panes[1]" >/dev/null 2>&1

  # tmux defaults `mouse off`, so clicking another pane does nothing at all.
  # Scoped to this session, so a global preference elsewhere is untouched.
  [[ ${GLYPH_FLEET_MOUSE:-1} == 1 ]] \
    && command tmux set-option -t "$session" mouse on >/dev/null 2>&1

  _glyph_log "fleet:$preset" "$mark"
  if [[ -n ${TMUX:-} ]]; then command tmux switch-client -t "$session"
  else command tmux attach -t "$session"; fi
}
