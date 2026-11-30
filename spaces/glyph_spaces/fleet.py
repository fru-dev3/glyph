"""glyph fleet: what this machine is, and how it compares to the others.

`report` collects one machine's facts and writes them where every machine can
read them. `status` lays the machines side by side with Tailscale's word on who
is up. `diff` prints only the configuration that is not the same everywhere.
`setup` prints the named checks that say whether a machine can do the work, as
opposed to merely being switched on.

Three rules hold this file together:

- Every reader is on its own. One that fails adds a line to `errors` and the
  rest of the report still comes out, so a caller never loses a machine over a
  fact that happened to be unreadable.
- Nothing is written outside the report folder. The collector runs on machines
  with a few gigabytes free, so there is no temp file and no scratch copy. The
  one exception is named where it is made, in the signing check, which signs a
  throwaway in a folder it removes and does not run at all when the disk is
  nearly full.
- Nothing is read twice from two places. The agents and their flags are read
  out of glyph.zsh, the machine's roots and profiles out of the spaces map.
"""
import json, os, plistlib, re, shutil, subprocess, sys, tempfile, threading, time
from concurrent import futures

from glyph_spaces import claims, core, macs

HOME = os.path.expanduser("~")
SCHEMA = 1
# Every probe is bounded and they all run at once, so the slowest one is close
# to the whole command's wall time. A reader that runs out of time adds its
# reason to `errors` and the report comes out without it, which is the whole
# budget in one sentence: answer now, say what is missing. GLYPH_FLEET_TIMEOUT
# moves both: 1 gives a faster, thinner report on a loaded machine.
TIMEOUT = float(os.environ.get("GLYPH_FLEET_TIMEOUT") or 2.0)
# For the two that earn more, both asked once and then remembered: the model
# name, and a version from a CLI this machine has not been asked about before.
SLOW = TIMEOUT * 2.5
NETFS = ("smbfs", "afpfs", "nfs", "webdav", "ftp")
PSEUDOFS = ("devfs", "autofs", "map", "lifs", "fdesc")
# ps rows for an agent that is a background service, not somebody's session.
SERVICE_WORDS = ("app-server", "exec-server", "daemon", "mcp", "serve")

ERRORS = []
_LOCK = threading.Lock()


def note(what, why):
    """Record a fact that could not be read. Never raises, never prints."""
    with _LOCK:
        ERRORS.append({"what": what, "why": str(why)[:200]})


def guard(what, fn, *a):
    """Run a reader. A reader that throws becomes an error line, not a crash."""
    try:
        return fn(*a)
    except Exception as e:
        note(what, "%s: %s" % (type(e).__name__, e))
        return None


def run(cmd, timeout=None, strict=False):
    """A command's output, or None. Writes nothing and never raises.

    `strict` means a command that exits non-zero answered nothing: its stderr
    is a complaint, not a version.
    """
    try:
        r = subprocess.run(cmd, capture_output=True, text=True,
                           stdin=subprocess.DEVNULL, timeout=timeout or TIMEOUT)
    except Exception:
        return None
    if strict and r.returncode != 0:
        return None
    return r.stdout if r.stdout else (r.stderr or "")


def read_json(path):
    try:
        with open(os.path.expanduser(path)) as f:
            return json.load(f)
    except Exception:
        return None


def tilde(path):
    """A path with the home folder collapsed, so a report carries no home path."""
    if not path:
        return path
    return "~" + path[len(HOME):] if path.startswith(HOME) else path


def num(text):
    """The first version-shaped number in a line: 2.1.316, v0.46.2, 26.4.0."""
    mo = re.search(r"\d+(?:\.\d+)+[\w.+-]*", text or "")
    return mo.group(0).rstrip(".,)") if mo else None


def state_dir():
    base = os.environ.get("XDG_STATE_HOME") or os.path.join(HOME, ".local", "state")
    return os.environ.get("GLYPH_STATE") or os.path.join(base, "glyph")


def rig_dir():
    """Where the reports live: GLYPH_RIG, else ~/.config/glyph/rig.

    Point GLYPH_RIG at a synced folder, or link ~/.config/glyph/rig to one, and
    every machine's last reading is readable from any of them with no network
    call, the way the spaces map is.
    """
    base = os.environ.get("XDG_CONFIG_HOME") or os.path.join(HOME, ".config")
    return os.path.expanduser(os.environ.get("GLYPH_RIG")
                              or os.path.join(base, "glyph", "rig"))


# --- the shell's own tables -------------------------------------------------

def glyph_zsh():
    """The wrapper this clone installs, or the installed one."""
    for p in (os.path.join(os.path.dirname(core.ROOT), "glyph.zsh"),
              os.path.join(os.environ.get("XDG_CONFIG_HOME")
                           or os.path.join(HOME, ".config"), "glyph", "glyph.zsh")):
        if os.path.exists(p):
            return p
    return None


def _zsh_map(text, name):
    """One `NAME=( key value key value )` table out of glyph.zsh."""
    mo = re.search(r"^%s=\(\s*(.*?)^\)" % re.escape(name), text, re.S | re.M)
    if not mo:
        return {}
    words = re.findall(r'"([^"]*)"|(\S+)', re.sub(r"#.*", "", mo.group(1)))
    flat = [a or b for a, b in words]
    return dict(zip(flat[0::2], flat[1::2]))


def agent_table():
    """Every agent glyph wraps: id, label, auto-approve flag.

    Read out of glyph.zsh, which is where that table is written, plus the
    person's own agents.tsv. Keeping a second copy here is how the two drift.
    """
    path = glyph_zsh()
    agents = {}
    if path:
        with open(path) as f:
            text = f.read()
        flags = _zsh_map(text, "GLYPH_YOLO_FLAG")
        labels = _zsh_map(text, "GLYPH_LABEL")
        for k, v in flags.items():
            agents[k] = {"label": labels.get(k, k), "auto_approve_flag": v or None}
    else:
        note("agents", "glyph.zsh not found, so the agent table is unknown")
    extra = os.environ.get("GLYPH_AGENTS") or os.path.join(HOME, ".config/glyph/agents.tsv")
    if os.path.exists(extra):
        with open(extra) as f:
            for line in f:
                if line.startswith("#") or "\t" not in line:
                    continue
                cols = line.rstrip("\n").split("\t")
                cmd = cols[0].strip()
                if cmd:
                    flag = (cols[1] or None) if len(cols) > 1 else None
                    agents[cmd] = {"label": (cols[2] if len(cols) > 2 else "") or cmd,
                                   "auto_approve_flag": flag}
    return agents


def glyph_version():
    path = glyph_zsh()
    if not path:
        return None
    with open(path) as f:
        mo = re.search(r"^typeset -g GLYPH_VERSION=(\S+)", f.read(), re.M)
    return mo.group(1) if mo else None


# --- finding a binary over plain SSH ----------------------------------------
# `command -v claude` answers nothing in a non-interactive shell: the agents
# are installed in folders a login shell adds to PATH, and glyph itself is a
# zsh function. So every known install folder is checked as well as PATH.
BIN_DIRS = ["~/.local/bin", "/opt/homebrew/bin", "/usr/local/bin", "~/.bun/bin",
            "~/.npm-global/bin", "~/.codex/bin", "/usr/bin", "/opt/homebrew/opt",
            "/usr/local/opt", "~/.cargo/bin", "~/go/bin", "/Applications"]


def find_bin(name):
    for d in os.environ.get("PATH", "").split(":") + [os.path.expanduser(x) for x in BIN_DIRS]:
        p = os.path.join(d, name)
        if os.path.isfile(p) and os.access(p, os.X_OK):
            return p
    return None


# Some answers are slow to get and change only when the machine does: what a
# CLI says its version is, what Apple calls this model. They are kept against
# the thing they describe, which is the difference between a six second report
# and half a second. An upgrade changes the file, which changes the key.
CACHE, _DIRTY = {}, []
CACHE_FILE = "fleet.cache.json"


def cache():
    if not CACHE:
        CACHE.update(read_json(os.path.join(state_dir(), CACHE_FILE)) or {})
        CACHE.setdefault("_", 1)
    return CACHE


def remembered(key, fn):
    c = cache()
    if key in c:
        return c[key]
    got = fn()
    with _LOCK:
        c[key] = got
        _DIRTY.append(key)
    return got


def recently(key, ttl):
    """Whether `key` was remembered less than `ttl` seconds ago.

    `remembered` keeps an answer that cannot change, keyed on the thing that
    would change it. This is for an answer that can: a network call whose
    result is worth not making twice in a minute, but which must not be
    believed for an hour.
    """
    at = cache().get("@" + key)
    return isinstance(at, (int, float)) and (time.time() - at) < ttl


def keep(key):
    c = cache()
    with _LOCK:
        c["@" + key] = time.time()
        _DIRTY.append("@" + key)


def save_cache():
    if not _DIRTY:
        return
    try:
        os.makedirs(state_dir(), exist_ok=True)
        with open(os.path.join(state_dir(), CACHE_FILE), "w") as f:
            json.dump(CACHE, f)
    except Exception as e:
        note("cache", "%s" % e)


def version_of(path, flag="--version"):
    name = os.path.basename(path)
    try:
        st = os.stat(path)
        key = "v %s %d %d" % (os.path.realpath(path), st.st_mtime, st.st_size)
    except OSError:
        key = None
    kept = cache()
    if key and kept.get(key) is not None:
        return kept[key]
    # Not run(): a timeout and a complaint mean different things here, and only
    # one of them is worth remembering. Generous, because a miss happens once
    # per installed version, and they all run at once.
    late, out = False, ""
    try:
        r = subprocess.run([path, flag], capture_output=True, text=True,
                           stdin=subprocess.DEVNULL, timeout=SLOW)
        out = "" if r.returncode else (r.stdout or r.stderr or "")
        if r.returncode and ("No such file" in (r.stderr or "") or r.returncode in (126, 127)):
            note(name, "%s is installed but broken: its launcher points at a file that is gone" % name)
        elif r.returncode:
            note(name, "%s %s exits %d and says no version" % (name, flag, r.returncode))
    except subprocess.TimeoutExpired:
        late = True
        note(name, "%s %s answered nothing inside %.1fs" % (name, flag, SLOW))
    except Exception as e:
        note(name, "%s %s: %s" % (name, flag, e))
    line = (out.strip().splitlines() or [""])[0]
    got = num(line) or (line[:40] or None)
    # An answer is remembered, and so is a refusal: a CLI that exits with a
    # complaint will do the same next time, and waiting for that on every run
    # is the slowest thing this command does. A timeout is not remembered,
    # because that was about how busy the machine was, not about the binary.
    # Either way an upgrade changes the file and so the key, and it is asked
    # again.
    # Only an answer is remembered. A refusal is asked again next run: on 2026-11-30 opencode on the mini
    # had answered 1.3.15 for days while a refusal remembered from one busy moment said "no version".
    if key and not late and got is not None:
        with _LOCK:
            kept[key] = got
            _DIRTY.append(key)
    return got


# --- identity ---------------------------------------------------------------

def sysctls(*names):
    out = run(["sysctl"] + list(names), timeout=1.0) or ""
    got = {}
    for line in out.splitlines():
        if ": " in line:
            k, v = line.split(": ", 1)
            got[k.strip()] = v.strip()
    return got


def machine_block(mid, record):
    s = sysctls("hw.model", "machdep.cpu.brand_string", "kern.boottime")
    vers = run(["sw_vers"], timeout=1.0) or ""
    sw = dict(re.findall(r"^(\w+):\s*(.+)$", vers, re.M))
    boot = re.search(r"sec = (\d+)", s.get("kern.boottime", ""))
    name = run(["scutil", "--get", "ComputerName"], timeout=1.0)
    return {
        "id": mid,
        "name": (name or "").strip() or os.uname().nodename,
        "model": s.get("hw.model"),
        "marketing": marketing_name(),
        "chip": s.get("machdep.cpu.brand_string"),
        "macos": sw.get("ProductVersion"),
        "build": sw.get("BuildVersion"),
        "uptime_s": int(time.time()) - int(boot.group(1)) if boot else None,
        "role": (record or {}).get("role"),
        "tag": (record or {}).get("tag"),
        "profiles": core.profiles(record) if record else None,
        "account_tag": account_tag(claude_email()),
    }


def marketing_name():
    """The name Apple prints for this model, as far as the Mac knows it.

    Apple's own lookup table stopped being shipped around the Intel models, so
    on Apple silicon this is the family (`MacBook Pro`), not the full
    `MacBook Pro (14-inch, 2023)`. The model identifier beside it is exact.

    `system_profiler` is seconds of work on a loaded machine for an answer that
    cannot change, so the answer is kept against the model identifier.
    """
    model = sysctls("hw.model").get("hw.model")
    return remembered("model %s" % model, lambda: _marketing_name(model))


def _marketing_name(model):
    plist = ("/System/Library/PrivateFrameworks/ServerInformation.framework"
             "/Versions/A/Resources/en.lproj/SIMachineAttributes.plist")
    if model and os.path.exists(plist):
        try:
            import plistlib
            with open(plist, "rb") as f:
                e = plistlib.load(f).get(model) or {}
            got = (e.get("_LOCALIZABLE_") or {}).get("marketingModel")
            if got:
                return got
        except Exception:
            pass
    out = run(["system_profiler", "-json", "SPHardwareDataType"],
              timeout=SLOW)
    try:
        return json.loads(out)["SPHardwareDataType"][0].get("machine_name")
    except Exception:
        return None


def claude_email():
    return ((read_json("~/.claude.json") or {}).get("oauthAccount") or {}).get("emailAddress")


def account_tag(email):
    """The short tag for an address, from the person's own accounts.tsv.

    Only the file is read. glyph.zsh derives a tag from the address when the
    file is silent, and guessing it a second way here would make two answers
    for one question.
    """
    if not email:
        return None
    path = os.environ.get("GLYPH_ACCOUNTS") or os.path.join(HOME, ".config/glyph/accounts.tsv")
    if not os.path.exists(path):
        return None
    with open(path) as f:
        for line in f:
            cols = line.rstrip("\n").split("\t")
            if len(cols) > 1 and cols[0].strip().lower() == email.lower():
                return cols[1].strip() or None
    return None


# --- tailscale --------------------------------------------------------------

def tailscale_bin():
    """The app bundle's binary first: a bare `tailscale` on PATH can be a stub
    that answers with a bundle error instead of status, and it is absent from a
    non-interactive PATH anyway."""
    for b in [os.environ.get("GLYPH_TAILSCALE"),
              "/Applications/Tailscale.app/Contents/MacOS/Tailscale",
              "/opt/homebrew/bin/tailscale", "/usr/local/bin/tailscale"]:
        if b and os.access(b, os.X_OK):
            return b
    return find_bin("tailscale")


_TS = {}


def tailscale_status():
    """`tailscale status --json`, read once per run."""
    if "d" in _TS:
        return _TS["d"]
    _TS["d"] = None
    b = tailscale_bin()
    if not b:
        note("tailscale", "no tailscale binary found")
        return None
    # The ordinary budget, not the longer one: whoever is reading this report
    # has its own tailnet view, which is the one `fleet status` uses. A busy
    # machine is better off answering without this than waiting for it.
    out = run([b, "status", "--json"], timeout=SLOW)
    if not out:
        note("tailscale", "tailscale status --json answered nothing")
        return None
    try:
        _TS["d"] = json.loads(out)
    except Exception as e:
        note("tailscale", "status json did not parse: %s" % e)
    return _TS["d"]


def peer_id(node):
    """A node's machine id.

    From DNSName, not HostName: a phone reports its HostName as `localhost`,
    while the tailnet name is unique by construction.
    """
    dns = (node.get("DNSName") or "").rstrip(".")
    return core.token(dns.split(".")[0] if dns else node.get("HostName"))


def peer_row(node, is_self=False):
    dns = (node.get("DNSName") or "").rstrip(".")
    ips = node.get("TailscaleIPs") or []
    seen = node.get("LastSeen")
    if seen and seen.startswith("0001-"):
        seen = None            # never seen, rather than the year one
    return {"dns": dns or None, "ip": ips[0] if ips else None,
            "online": bool(node.get("Online")), "last_seen": seen,
            "os": node.get("OS"), "exit_node": bool(node.get("ExitNode")),
            "self": is_self}


def tailscale_block():
    d = tailscale_status()
    if not d:
        return None
    return peer_row(d.get("Self") or {}, True)


def node_key(node):
    """Something about a node that is the same on every run.

    Its tailnet id first, then its key, then its address. All three are facts
    about the node; the order the peers happen to come out of the status
    object is not.
    """
    return str(node.get("ID") or node.get("PublicKey")
               or (node.get("TailscaleIPs") or [""])[0] or node.get("HostName") or "")


def tailnet():
    """Every node in the tailnet, by machine id.

    Two nodes can normalise to one id: a tailnet holding both `Ben MacBook
    Air` and `Ben-MacBook-Air` has them. The second takes a suffix, and which
    one takes it is decided by the node's own stable id, never by the order
    the peers were iterated in, because an id that moves between runs splits
    one machine's history across two files. Self keeps the bare id, since that
    is the name its own report is written under.
    """
    d = tailscale_status() or {}
    nodes = []
    if d.get("Self"):
        nodes.append((peer_id(d["Self"]), d["Self"], True))
    for p in (d.get("Peer") or {}).values():
        nodes.append((peer_id(p), p, False))
    out = {}
    for base in sorted(set(n[0] for n in nodes)):
        same = sorted((n for n in nodes if n[0] == base),
                      key=lambda n: (not n[2], node_key(n[1])))
        for i, (_, node, is_self) in enumerate(same):
            out[base if not i else "%s-%d" % (base, i)] = peer_row(node, is_self)
    return out


# --- compute ----------------------------------------------------------------

def compute_block(ps):
    s = sysctls("hw.ncpu", "hw.perflevel0.logicalcpu", "hw.perflevel1.logicalcpu",
                "hw.memsize", "vm.swapusage")
    size, pages = core.vm_pages()
    total = int(s.get("hw.memsize") or 0) or None
    free = (pages.get("Pages free", 0) + pages.get("Pages inactive", 0)) * size
    # What Activity Monitor calls pressure: the pages that cannot simply be
    # handed to the next process, over the pages there are.
    held = (pages.get("Pages wired down", 0)
            + pages.get("Pages occupied by compressor", 0)) * size
    swap = re.search(r"used = ([\d.]+)([MGK])", s.get("vm.swapusage", ""))
    mult = {"K": 1024, "M": 1048576, "G": 1073741824}
    cores = int(s.get("hw.ncpu") or 0) or None
    busy = None
    if cores and (ps or {}).get("cpu_total") is not None:
        busy = min(100, round(ps["cpu_total"] / cores))
    return {
        "cores": {"total": cores,
                  "performance": int(s.get("hw.perflevel0.logicalcpu") or 0) or None,
                  "efficiency": int(s.get("hw.perflevel1.logicalcpu") or 0) or None},
        "gpu_cores": gpu_cores(),
        "memory_bytes": total,
        "memory_free_bytes": free or None,
        "memory_pressure_percent": round(100.0 * held / total) if total and held else None,
        "swap_used_bytes": int(float(swap.group(1)) * mult[swap.group(2)]) if swap else None,
        "load": [round(x, 2) for x in os.getloadavg()],
        "busy_percent": busy,
        "thermal": thermal(),
        "battery": battery(),
    }


def gpu_cores():
    out = run(["ioreg", "-rc", "AGXAccelerator", "-d1"], timeout=1.5) or ""
    mo = re.search(r'"gpu-core-count"\s*=\s*(\d+)', out)
    return int(mo.group(1)) if mo else None


def thermal():
    out = run(["pmset", "-g", "therm"], timeout=1.5) or ""
    if "No thermal warning" in out:
        return "nominal"
    mo = re.search(r"CPU_Speed_Limit\s*=\s*(\d+)", out)
    if mo and int(mo.group(1)) < 100:
        return "limited %s percent" % mo.group(1)
    return "nominal" if out else None


def battery():
    out = run(["pmset", "-g", "batt"], timeout=1.5) or ""
    mo = re.search(r"(\d+)%; ([a-zA-Z ]+);", out)
    if not mo:
        return None                      # a desktop, which is not an error
    state = mo.group(2).strip()
    cycles = re.search(r'"CycleCount"\s*=\s*(\d+)',
                       run(["ioreg", "-rc", "AppleSmartBattery", "-d1"], timeout=1.5) or "")
    return {"percent": int(mo.group(1)), "charging": state != "discharging",
            "state": state, "cycles": int(cycles.group(1)) if cycles else None}


# --- storage ----------------------------------------------------------------

def volume_roles(roots):
    """Mount point -> the name the spaces map gives what lives there.

    A root that resolves onto an external disk names that disk better than any
    rule could: the map already says this is where the studio or the vault is.
    """
    out = {}
    for key, val in (roots or {}).items():
        if not val:
            continue
        try:
            real = os.path.realpath(os.path.expanduser(val))
        except Exception:
            continue
        if real.startswith("/Volumes/"):
            out["/" + "/".join(real.split("/")[1:3])] = key
    return out


def over_full(volumes, limit=90):
    """Volumes with little room left, in words a person can act on."""
    return ["%s is %d percent full" % (v["mount"], v["used_percent"])
            for v in volumes
            if v.get("used_percent") is not None and v["used_percent"] >= limit]


def boot_name():
    """What the boot volume is called. macOS keeps a link to it in /Volumes."""
    try:
        for n in os.listdir("/Volumes"):
            if os.path.realpath(os.path.join("/Volumes", n)) == "/":
                return n
    except Exception:
        pass
    return None


def storage_block(roots):
    out = run(["mount"], timeout=1.5) or ""
    roles = volume_roles(roots)
    rows, boot_disk = [], None
    parsed = []
    for line in out.splitlines():
        mo = re.match(r"^(.+?) on (.+?) \(([^)]*)\)$", line)
        if not mo:
            continue
        dev, mount, flags = mo.group(1), mo.group(2), mo.group(3).split(", ")
        fs = flags[0]
        if fs in PSEUDOFS or dev.startswith("map "):
            continue
        parsed.append((dev, mount, fs, flags))
        if mount == "/":
            boot_disk = re.match(r"/dev/(disk\d+)", dev)
            boot_disk = boot_disk.group(1) if boot_disk else None
    for dev, mount, fs, flags in parsed:
        # nobrowse is macOS saying this is plumbing, not a disk anyone put
        # there: Preboot, VM, Update, a simulator image. Every volume in one
        # APFS container reports the same free space, so keeping them would
        # repeat the boot disk six times and warn about it six times.
        if "nobrowse" in flags and mount != "/":
            continue
        try:
            st = os.statvfs(mount)
        except Exception:
            continue
        total = st.f_blocks * st.f_frsize
        if not total:
            continue
        free = st.f_bavail * st.f_frsize
        disk = re.match(r"/dev/(disk\d+)", dev)
        if fs in NETFS or "://" in dev or (":" in dev and not dev.startswith("/")):
            kind = "network"
        elif disk and boot_disk and disk.group(1) == boot_disk:
            # ponytail: one internal disk per Mac, which is true of every
            # Apple silicon Mac. A second internal disk would read external.
            kind = "internal"
        elif disk:
            kind = "external"
        else:
            kind = "other"
        role = "boot" if mount == "/" else roles.get(mount)
        name = boot_name() if mount == "/" else os.path.basename(mount)
        rows.append({"mount": mount, "name": name or mount,
                     "device": dev, "fs": fs,
                     "total_bytes": total, "free_bytes": free,
                     "used_percent": round(100.0 * (total - free) / total),
                     "kind": kind, "network": kind == "network",
                     "read_only": "read-only" in flags, "role": role})
    for r in rows:
        if r["kind"] in ("internal", "external"):
            r["solid_state"] = solid_state(r["mount"])
    rows.sort(key=lambda r: (r["kind"] != "internal", r["mount"]))
    return {"volumes": rows, "warnings": over_full(rows)}


def solid_state(mount):
    """True for an SSD, False for a spinning disk, None when diskutil will not say."""
    out = run(["diskutil", "info", "-plist", mount], timeout=3)
    try:
        return plistlib.loads((out or "").encode()).get("SolidState")
    except Exception:
        return None


# --- network ----------------------------------------------------------------

def wifi_link(info):
    """The Wi-Fi link from `system_profiler SPAirPortDataType -json`, or None.

    The network's name is left out when macOS redacts it, which it does for any
    process without location access; the link itself is never redacted.
    """
    for top in (info or {}).get("SPAirPortDataType") or []:
        for i in top.get("spairport_airport_interfaces") or []:
            cur = i.get("spairport_current_network_information")
            if not cur or i.get("spairport_status_information") != "spairport_status_connected":
                continue
            sig = re.findall(r"-?\d+", cur.get("spairport_signal_noise") or "")
            ch = cur.get("spairport_network_channel")
            band = re.search(r"(\d+(?:\.\d+)?)GHz", str(ch or ""))
            width = re.search(r"(\d+)MHz", str(ch or ""))
            name = cur.get("_name")
            return {"interface": i.get("_name"),
                    "ssid": None if not name or "redacted" in name else name,
                    "phy": cur.get("spairport_network_phymode"),
                    "channel": int(re.match(r"\d+", str(ch)).group(0)) if ch and re.match(r"\d+", str(ch)) else None,
                    "band_ghz": float(band.group(1)) if band else None,
                    "width_mhz": int(width.group(1)) if width else None,
                    "rate_mbps": cur.get("spairport_network_rate"),
                    "signal_dbm": int(sig[0]) if len(sig) > 0 else None,
                    "noise_dbm": int(sig[1]) if len(sig) > 1 else None}
    return None


def network_block():
    out = run(["system_profiler", "SPAirPortDataType", "-json"], timeout=30)   # 14 s on a busy mini
    try:
        info = json.loads(out or "")
    except Exception:
        info = None
    return {"wifi": wifi_link(info), "speed": last_speed(core.machine_id())}


def speed_file(mid, when=None):
    return os.path.join(rig_dir(), "history", "%s.%s.speed.jsonl"
                        % (time.strftime("%Y-%m", time.localtime(when)), mid))


def speed_line(nq, wifi, at):
    """One speed test as a history line, from `networkQuality -c -s`."""
    def mbps(v):
        return round(v / 1e6, 1) if isinstance(v, (int, float)) else None
    return {"at": at, "down_mbps": mbps(nq.get("dl_throughput")),
            "up_mbps": mbps(nq.get("ul_throughput")),
            "rtt_ms": round(nq["base_rtt"], 1) if isinstance(nq.get("base_rtt"), (int, float)) else None,
            "interface": nq.get("interface_name"),
            "rate_mbps": (wifi or {}).get("rate_mbps"),
            "signal_dbm": (wifi or {}).get("signal_dbm")}


def last_speed(mid):
    """The newest speed test this machine wrote, this month or last."""
    now = time.time()
    for when in (now, now - 32 * 86400):
        try:
            with open(speed_file(mid, when)) as f:
                lines = [l for l in f.read().splitlines() if l.strip()]
            if lines:
                return json.loads(lines[-1])
        except Exception:
            continue
    return None


# --- backups ----------------------------------------------------------------

def time_machine(dest_out, latest_out):
    """Time Machine's destinations and newest backup, from tmutil's own words."""
    dests = re.findall(r"^Name\s*:\s*(.+)$", dest_out or "", re.M)
    latest = (latest_out or "").strip().splitlines()
    latest = latest[0] if latest else ""
    mo = re.search(r"(\d{4}-\d{2}-\d{2}-\d{6})", latest)
    at = None
    if mo:
        t = time.strptime(mo.group(1), "%Y-%m-%d-%H%M%S")
        at = stamp(time.mktime(t))
    err = None if mo or not latest else latest[:160]
    return {"destinations": dests, "latest": at, "error": err}


def backups_block():
    return {"time_machine": time_machine(run(["tmutil", "destinationinfo"], timeout=5),
                                         run(["tmutil", "latestbackup"], timeout=10))}


def _on(text, yes, no=None):
    """True or False from a tool's own sentence, None when it said neither (or nothing)."""
    t = (text or "").lower()
    if no and no in t:
        return False
    if yes in t:
        return True
    return None


def security(fv, fw, stealth, sip, gk, updates, ssh_open, vnc_open):
    """This Mac's guards, each True, False or None (not read). From the tools' own words, no root.

    fv `fdesetup status`, fw and stealth `socketfilterfw --getglobalstate/--getstealthmode`,
    sip `csrutil status`, gk `spctl --status`, updates the SoftwareUpdate preferences as a dict,
    ssh_open and vnc_open whether ports 22 and 5900 answer on this Mac.
    """
    u = updates or {}

    def flag(k):
        v = u.get(k)
        return None if v is None else str(v).strip() in ("1", "true", "True", "YES")
    return {
        "filevault": _on(fv, "filevault is on", "filevault is off"),
        "firewall": _on(fw, "enabled", "disabled"),
        "stealth": _on(stealth, "stealth mode is on", "stealth mode is off"),
        "sip": _on(sip, "status: enabled", "status: disabled"),
        "gatekeeper": _on(gk, "assessments enabled", "assessments disabled"),
        "auto_updates": flag("AutomaticallyInstallMacOSUpdates"),
        "security_updates": flag("CriticalUpdateInstall"),
        "remote_login": ssh_open,
        "screen_sharing": vnc_open,
    }


def _port_open(port):
    import socket
    try:
        with socket.create_connection(("127.0.0.1", port), timeout=1):
            return True
    except OSError:
        return False


def security_block():
    fw = "/usr/libexec/ApplicationFirewall/socketfilterfw"
    prefs = {}
    for line in (run(["defaults", "read", "/Library/Preferences/com.apple.SoftwareUpdate"], timeout=5) or "").splitlines():
        mo = re.match(r"\s*(\w+)\s*=\s*\"?([^\";]*)\"?;", line)
        if mo:
            prefs[mo.group(1)] = mo.group(2)
    return security(run(["fdesetup", "status"], timeout=5), run([fw, "--getglobalstate"], timeout=5),
                    run([fw, "--getstealthmode"], timeout=5), run(["csrutil", "status"], timeout=5),
                    run(["spctl", "--status"], timeout=5), prefs, _port_open(22), _port_open(5900))


# --- agents and accounts ----------------------------------------------------

def claude_mcp():
    return sorted((read_json("~/.claude.json") or {}).get("mcpServers") or {})


def codex_mcp():
    path = os.path.expanduser("~/.codex/config.toml")
    if not os.path.exists(path):
        return []
    with open(path) as f:
        # The head of each table, not its sub-tables: [mcp_servers.acme.env]
        # is one more line about acme, not a second server.
        return sorted(set(re.findall(r"^\[mcp_servers\.([A-Za-z0-9_-]+)[.\]]",
                                     f.read(), re.M)))


def claude_plugins():
    d = read_json("~/.claude/plugins/installed_plugins.json") or {}
    plugins = d.get("plugins") or {}
    return sum(len(v) if isinstance(v, (list, dict)) else 1 for v in plugins.values())


def claude_account():
    a = (read_json("~/.claude.json") or {}).get("oauthAccount") or {}
    if not a:
        return None
    return {"label": account_tag(a.get("emailAddress")) or a.get("displayName"),
            "name": a.get("displayName"), "email": a.get("emailAddress"),
            "plan": a.get("planDisplayName"), "org_type": a.get("organizationType"),
            "uuid": (a.get("accountUuid") or "")[:8] or None,
            "source": "~/.claude.json oauthAccount"}


def codex_account():
    """What the Codex credential file says, and nothing more.

    The file also holds an API key and refresh tokens. They are never read into
    a report: a report is written to disk and read over the wire.
    """
    a = read_json("~/.codex/auth.json") or {}
    if not a:
        return None
    return {"label": None, "mode": a.get("auth_mode"),
            "last_refresh": a.get("last_refresh"),
            "source": "~/.codex/auth.json auth_mode"}


def claude_usage():
    """The token counts glyph already cached. Percentages are server side.

    Where a window starts and ends is Anthropic's to say and is never written
    to disk, so nothing here guesses it: `glyph usage --live` asks.
    """
    path = os.path.join(state_dir(), "usage.cache")
    if not os.path.exists(path):
        note("usage", "no cached claude token scan yet, run glyph usage")
        return None
    with open(path) as f:
        lines = f.read().splitlines()
    age = int(time.time()) - int(lines[0]) if lines and lines[0].isdigit() else None
    out = {"source": "transcripts", "age_s": age}
    for line in lines[1:]:
        f5 = line.split()
        if len(f5) == 5:
            out["window_%s" % ("5h" if f5[0] == "5h" else "7d")] = {
                "percent": None, "resets_at": None,
                "tokens_in": int(f5[1]), "tokens_out": int(f5[2]),
                "cache": int(f5[3]), "calls": int(f5[4])}
    return out  # counts only; percentages are glyph usage --live, which is not a failure to read


def codex_usage():
    """Codex writes its own rate limits down, so its windows are exact.

    Only the newest few rollouts are read: a session that never hit a limit
    writes none, and reading every one of several thousand files takes seconds.
    """
    root = os.path.expanduser("~/.codex/sessions")
    if not os.path.isdir(root):
        return None
    files = []
    for dirpath, _, names in os.walk(root):
        for n in names:
            if n.endswith(".jsonl"):
                p = os.path.join(dirpath, n)
                try:
                    files.append((os.stat(p).st_mtime, p))
                except OSError:
                    pass
    out = {"source": "~/.codex/sessions"}
    for _, p in sorted(files, reverse=True)[:40]:
        try:
            with open(p, "rb") as f:
                f.seek(max(0, os.stat(p).st_size - 65536))
                tail = f.read().decode("utf-8", "replace")
        except Exception:
            continue
        if '"primary":{' not in tail:
            continue
        for key in ("primary", "secondary"):
            mo = None
            for mo in re.finditer(r'"%s":\{([^}]*)\}' % key, tail):
                pass
            if not mo:
                continue
            blk = mo.group(1)
            pct = re.search(r'"used_percent":([\d.]+)', blk)
            win = re.search(r'"window_minutes":(\d+)', blk)
            rst = re.search(r'"resets_at":(\d+)', blk)
            if not pct or not win:
                continue
            mins = int(win.group(1))
            name = {300: "window_5h", 10080: "window_7d"}.get(mins, "window_%dm" % mins)
            out[name] = {"percent": round(float(pct.group(1))),
                         "window_minutes": mins,
                         "resets_at": stamp(int(rst.group(1))) if rst else None}
        plan = re.search(r'"plan_type":"([^"]*)"', tail)
        if plan:
            out["plan"] = plan.group(1)
        out["at"] = stamp(os.stat(p).st_mtime)
        return out
    note("usage", "no rate limit record in the newest codex sessions")
    return None


ACCOUNTS = {"claude": claude_account, "codex": codex_account}
MCP = {"claude": claude_mcp, "codex": codex_mcp}
USAGE = {"claude": claude_usage, "codex": codex_usage}


# --- whether an agent can be used, not whether it is installed ---------------
# Installed and signed out is the same state as online and useless. Three
# sessions spent an afternoon believing a machine could sign an iOS build; an
# inventory carrying auth state would have said no in one line.
#
# Four rules, and the first two are why this is a probe and not a file read:
#
# - The output is the answer, never the exit code. `agy models` has printed
#   `Please sign in to view available models` and exited 0, the same way
#   `gh auth status` named the right account while its token answered 401.
# - A catalogue call only. Listing models is a lookup; asking a model to answer
#   a prompt spends inference tokens, so nothing here sends one.
# - A probe answers for the session it ran in, not for the machine. agy keeps
#   its credential in the login keychain, which an ssh session cannot open at
#   all, so `no` over ssh means an ssh session cannot drive agy and says
#   nothing about the person at that keyboard. Every row names which session it
#   is, the way the three permissions name the asker.
# - `unknown` is never `yes`, and a negative is never remembered. A positive is
#   kept ten minutes, the bargain `repo.access` already makes, because these
#   are network calls; a machine that cannot be used has to say so every run
#   rather than once and then quietly out of a cache.
AUTH_PROBES = {
    "agy": {"args": ["models"],
            "keychain": "its credential is in the login keychain, which an ssh "
                        "session cannot open"},
}
# What a CLI says when nobody is signed in. Read for the refusal rather than
# against a list of what success looks like: a release changes its greeting far
# more often than it changes the way it says no. Nothing here appears in a
# sentence about being signed in, which `logged in` and a bare `login` both do.
SIGNED_OUT = ("sign in", "sign-in", "signin", "log in", "login required",
              "not authenticated", "unauthenticated", "unauthorized", "401",
              "no credentials", "please authenticate", "not signed in")
AUTH_TTL = 600


def auth_session():
    """Which session a probe is answering for.

    The same distinction `asker` makes about a permission, for the same
    reason: an answer that does not say which session it is about is a new
    wrong answer in place of an old one.
    """
    return "ssh" if os.environ.get("SSH_CONNECTION") else "login"


def ask_agent(path, args, timeout=None):
    """(exit code, everything it printed), or (None, why) when it never
    answered. Both halves, because neither alone is the answer.

    On the ordinary budget rather than the long one, which is the same bargain
    `tailscale_status` makes. `version_of` earns SLOW because a miss happens
    once per installed version and is then remembered; a negative here is
    never remembered, so it is paid on every run and belongs on the short
    clock. A slow link raises both with GLYPH_FLEET_TIMEOUT, and a probe that
    runs out of time is `unknown`, never `no`.
    """
    try:
        r = subprocess.run([path] + list(args), capture_output=True, text=True,
                           stdin=subprocess.DEVNULL, timeout=timeout or TIMEOUT)
    except subprocess.TimeoutExpired:
        return None, ""
    except Exception as e:
        return None, "%s: %s" % (type(e).__name__, e)
    return r.returncode, (r.stdout or "") + (r.stderr or "")


def auth_verdict(code, out, proof, session, keychain=None):
    """(state, detail) from what a CLI printed, and only then from how it exited.

    The text first on purpose. A zero exit with a sign-in message is `no`, and
    a non-zero exit with no message at all is `unknown` rather than `no`,
    because a network that was down proves nothing about a credential.
    """
    lines = [x.strip() for x in (out or "").splitlines() if x.strip()]
    said = lines[-1][:140] if lines else ""
    where = "over ssh" if session == "ssh" else "in a login session"
    if any(w in (out or "").lower() for w in SIGNED_OUT):
        detail = "asked %s, %s says: %s" % (where, proof, said)
        if session == "ssh" and keychain:
            detail += ". That is this ssh session and not the machine: %s, so " \
                      "somebody at its keyboard may be signed in perfectly well" \
                      % keychain
        return "no", detail
    if code == 0 and said:
        return "yes", "asked %s, %s answered: %s" % (where, proof, said)
    if code is None:
        return "unknown", "%s answered nothing inside %.1fs %s%s" \
            % (proof, TIMEOUT, where, ": %s" % said if said else "")
    return "unknown", "%s exited %s %s and said nothing about signing in: %s" \
        % (proof, code, where, said or "nothing at all")


def auth_unknown(session, detail, proof):
    """A row for an agent that could not be asked. Never `yes`."""
    return {"state": "unknown", "detail": detail, "proof": proof,
            "session": session, "at": stamp(time.time())}


def unprobed_auth(aid, session):
    """An agent with no catalogue call to make.

    Claude Code and Codex both write down which account signed in, and the
    report already carries it. That record is not proof: it is the same shape
    as a status naming the right account while its token answers 401. So the
    account block stays where it is and this says unknown, rather than reading
    a file and calling it authentication.
    """
    why = ("a record of a sign-in, not proof: the account block names the login "
           "configured here and nothing exercised its token"
           if aid in ACCOUNTS else
           "nothing on disk says whether %s is signed in" % aid)
    return auth_unknown(session, "%s. No catalogue call is wired up for %s"
                        % (why, aid),
                        "nothing was run: no catalogue call for %s" % aid)


def auth_block(aid, path):
    """Whether this agent can be used right now, proven by running something.

    A positive is kept against the binary for ten minutes. A negative and an
    unknown are never kept at all.
    """
    probe = AUTH_PROBES.get(aid)
    session = auth_session()
    if not probe:
        return unprobed_auth(aid, session)
    proof = "%s %s" % (aid, " ".join(probe["args"]))
    key = "auth %s %s %s" % (aid, os.path.realpath(path), session)
    if recently(key, AUTH_TTL):
        got = cache().get(key)
        if got:
            return got
    code, out = ask_agent(path, probe["args"])
    state, detail = auth_verdict(code, out, proof, session, probe.get("keychain"))
    row = {"state": state, "detail": detail, "proof": proof,
           "session": session, "at": stamp(time.time())}
    if state == "yes":
        with _LOCK:
            cache()[key] = row
            _DIRTY.append(key)
        keep(key)
    return row


def agents_block():
    table = agent_table()
    found = {}
    for aid in table:
        p = find_bin(aid)
        if p:
            found[aid] = p
    # Every version and every auth probe at once: serially the versions alone
    # are ten seconds, and one agent that hangs must not hold up the rest of
    # the report.
    versions, auths = {}, {}
    if found:
        with futures.ThreadPoolExecutor(max_workers=min(16, 2 * len(found))) as ex:
            jobs = dict((ex.submit(version_of, p), ("version", a))
                        for a, p in found.items())
            jobs.update((ex.submit(auth_block, a, p), ("auth", a))
                        for a, p in found.items())
            for f in futures.as_completed(jobs):
                kind, aid = jobs[f]
                got = guard("%s %s" % (kind, aid), f.result)
                (versions if kind == "version" else auths)[aid] = got
    out = []
    for aid in sorted(table):
        row = {"id": aid, "label": table[aid]["label"],
               "installed": aid in found, "version": versions.get(aid),
               "path": tilde(found.get(aid)),
               "auto_approve_flag": table[aid]["auto_approve_flag"]}
        if aid in found:
            row["auth"] = auths.get(aid) or auth_unknown(
                auth_session(), "the auth probe did not finish, and errors says why",
                "%s, which threw" % aid)
            if aid in ACCOUNTS:
                row["account"] = guard("account %s" % aid, ACCOUNTS[aid])
            if aid in MCP:
                row["mcp_servers"] = guard("mcp %s" % aid, MCP[aid])
            if aid == "claude":
                row["plugins"] = guard("plugins", claude_plugins)
            if aid in USAGE:
                row["usage"] = guard("usage %s" % aid, USAGE[aid])
        out.append(row)
    return out


# --- sessions ---------------------------------------------------------------

def etime_s(text):
    """ps etime, [[dd-]hh:]mm:ss, as seconds."""
    days, _, rest = text.partition("-")
    if not rest:
        rest, days = days, "0"
    parts = [int(x) for x in rest.split(":")]
    while len(parts) < 3:
        parts.insert(0, 0)
    return int(days) * 86400 + parts[0] * 3600 + parts[1] * 60 + parts[2]


def stamp(epoch):
    """An instant as ISO 8601, offset included, with the colon in it.

    `%z` writes -0500 and the strict readers, Swift's among them, want -05:00.
    """
    out = time.strftime("%Y-%m-%dT%H:%M:%S%z", time.localtime(epoch))
    return out[:-2] + ":" + out[-2:] if re.search(r"[+-]\d{4}$", out) else out


def ps_rows(agent_ids):
    """One ps call: the agent processes, and how busy the machine is.

    The busy figure is every process's share added up over the cores, which is
    the number Activity Monitor shows. It comes free with a list we need
    anyway, where asking `top` for it would cost a second.
    """
    out = run(["ps", "-A", "-o", "pid=,%cpu=,rss=,etime=,command="], timeout=2.0) or ""
    rows, cpu_total = [], 0.0
    for line in out.splitlines():
        parts = line.split(None, 4)
        if len(parts) < 5:
            continue
        pid, cpu, rss, et, cmd = parts
        try:
            cpu_total += float(cpu)
        except ValueError:
            pass
        argv = cmd.split()
        base = os.path.basename(argv[0])
        if base not in agent_ids:
            continue
        if len(argv) > 1 and argv[1] in SERVICE_WORDS:
            continue                     # a background service, not a session
        try:
            rows.append({"agent": base, "pid": int(pid), "cpu_percent": float(cpu),
                         "rss_bytes": int(rss) * 1024,
                         "started_at": stamp(time.time() - etime_s(et))})
        except ValueError:
            continue
    return {"agents": rows, "cpu_total": cpu_total if out else None}


def claude_sessions():
    """Claude Code keeps a file per live session: its name, folder and pid."""
    d = os.path.expanduser("~/.claude/sessions")
    rows = []
    if not os.path.isdir(d):
        return rows
    for n in sorted(os.listdir(d)):
        if not n.endswith(".json"):
            continue
        s = read_json(os.path.join(d, n)) or {}
        pid = s.get("pid")
        if not pid:
            continue
        try:
            os.kill(pid, 0)
        except OSError:
            continue
        began = s.get("startedAt")
        if isinstance(began, (int, float)):
            began = stamp(began / 1000.0 if began > 1e11 else began)
        rows.append({"name": s.get("name"), "agent": "claude", "pid": pid,
                     "cwd": tilde(s.get("cwd")), "started_at": began,
                     "status": s.get("status"),
                     "remote_control": bool(s.get("bridgeSessionId"))})
    return rows


def cwds(pids):
    """Each pid's working folder, from one lsof call."""
    if not pids:
        return {}
    out = run(["lsof", "-a", "-d", "cwd", "-Fn", "-p", ",".join(str(p) for p in pids)],
              timeout=2.0) or ""
    got, pid = {}, None
    for line in out.splitlines():
        if line.startswith("p"):
            pid = int(line[1:])
        elif line.startswith("n") and pid:
            got[pid] = line[1:]
    return got


def recent_sessions():
    path = os.path.join(state_dir(), "sessions.tsv")
    if not os.path.exists(path):
        return []
    with open(path) as f:
        lines = f.read().splitlines()[-10:]
    out = []
    for line in lines:
        c = line.split("\t")
        if len(c) >= 5:
            out.append({"at": c[0], "agent": c[1], "mark": c[2], "machine": c[4]})
    return out


def sessions_block(ps):
    live = claude_sessions()
    named = dict((r["pid"], r) for r in live)
    others = [r for r in ps if r["pid"] not in named]
    folders = cwds([r["pid"] for r in others]) if others else {}
    for r in others:
        r["cwd"] = tilde(folders.get(r["pid"]))
        live.append(r)
    for r in live:                       # the numbers ps has, for a claude row too
        got = next((p for p in ps if p["pid"] == r["pid"]), None)
        if got:
            r.setdefault("cpu_percent", got["cpu_percent"])
            r.setdefault("rss_bytes", got["rss_bytes"])
            r.setdefault("started_at", got["started_at"])
        if r.get("name") and "·" in r["name"]:
            r["mark"] = r["name"].split("·")[0]
    # Who owns which area of work, beside the session doing it. Its own reader,
    # guarded like the rest: a claims folder that cannot be read costs the
    # holder on a row, not the row and not the report.
    guard("claims", claims.attach, live)
    return {"live": live, "recent": recent_sessions()}


# --- local inference and backends -------------------------------------------

def http_json(url, port, timeout=0.8):
    """A local service's JSON, or None. The port is knocked on first: a closed
    one answers instantly, while an HTTP call to it waits out its timeout."""
    import socket, urllib.request
    try:
        socket.create_connection(("127.0.0.1", port), 0.3).close()
    except OSError:
        return None
    try:
        with urllib.request.urlopen(url, timeout=timeout) as r:
            return json.load(r)
    except Exception:
        return None


def inference_block():
    tags = http_json("http://127.0.0.1:11434/api/tags", 11434)
    ollama = {"running": tags is not None, "endpoint": "127.0.0.1:11434"}
    if tags:
        ollama["models"] = [{"name": m.get("name"), "size_bytes": m.get("size")}
                            for m in (tags.get("models") or [])]
    lm = http_json("http://127.0.0.1:1234/v1/models", 1234, 0.5)
    return {"ollama": ollama,
            "lmstudio": {"running": lm is not None, "endpoint": "127.0.0.1:1234"}}


BACKENDS = {"herdr": "--version", "tmux": "-V", "zellij": "--version"}
TOOLS = {"node": "--version", "python3": "--version", "uv": "--version",
         "git": "--version", "rustc": "--version", "go": "version"}


def probe_versions(wanted):
    """Several `--version` calls at once.

    None means the tool is not on this machine, which is a difference worth
    showing. `installed` means it is here but would not say which version, so
    that it does not read as missing.
    """
    found = dict((n, find_bin(n)) for n in wanted)
    out = dict((n, None) for n in wanted)
    live = dict((n, p) for n, p in found.items() if p)
    if not live:
        return out
    with futures.ThreadPoolExecutor(max_workers=min(12, len(live))) as ex:
        jobs = dict((ex.submit(version_of, p, wanted[n]), n) for n, p in live.items())
        for f in futures.as_completed(jobs):
            out[jobs[f]] = guard("version %s" % jobs[f], f.result) or "installed"
    return out


# --- spaces -----------------------------------------------------------------

def presets():
    path = os.environ.get("GLYPH_FLEET_CONF") or os.path.join(HOME, ".config/glyph/fleet.conf")
    if not os.path.exists(path):
        return []
    with open(path) as f:
        return re.findall(r"^\s*([A-Za-z0-9_-]+)\s*=", f.read(), re.M)


def spaces_block(record, spaces):
    if record is None:
        return {"presets": presets()}
    roots = record.get("roots") or {}
    mine = [s for s in (spaces or []) if core.wants(record, s)]
    missing = [k for k, v in roots.items()
               if not v or not os.path.isdir(os.path.expanduser(v))]
    return {"profiles": core.profiles(record),
            "spaces": [s["space"] for s in mine],
            "roots": dict((k, tilde(os.path.expanduser(v)) if v else None)
                          for k, v in roots.items()),
            "missing_roots": sorted(missing),
            "tabs": sum(len(s.get("tabs") or []) for s in mine),
            "backend": record.get("backend"),
            "presets": presets()}


# --- setup: whether a machine can do the work, not whether it is switched on -
# Online and useless is a real state. A Mac with 101 MB free, no Apple ID in
# Xcode and a revoked signing certificate answers every question above and
# cannot build anything, and until these checks existed the fleet could not
# tell it from one that can.
#
# Everything here reads. Nothing installs, grants, links, deletes, points
# DEVELOPER_DIR, touches a keychain or takes a lock: provisioning a machine is
# the other half and none of it is in this file. The one thing that writes at
# all is the signing probe, which signs a copy of a system binary inside a
# folder it makes and removes, because that is the only way to see a revoked
# certificate (below).
#
# Three rules, from ten ways a Mac looked ready and was not:
#
# - A check without a proof is not a check. Every one carries the command
#   whose failure it is reporting, so the next person can run it by hand.
# - `unknown` is never `ok`. A check that cannot run, runs out of time or hits
#   a permission wall says so and says why, and `ready` is false while any
#   check is unknown. Silence must not read as health.
# - `human` and `fix` are different fields. `human` is the clicks only a
#   person can do; `fix` is what could be automated later. Naming the clicks
#   exactly is the feature. Implying they were handled is the worst outcome.

# The spec's own order, worst first, which is also the order of the block.
SETUP_ORDER = ("tcc.microphone", "tcc.speech", "tcc.screen-recording",
               "signing.identity", "xcode.appleid", "xcode.devicesupport",
               "xcode.developer-dir", "disk.boot-free", "build.scratch",
               "path.noninteractive", "engine.version", "locks",
               "submodule.glyphcore", "repo.access", "repo.one-account",
               "apps.missing")
# What a reader runs by hand to see the same thing. A check with something
# more exact to say overrides it; a check that never ran still carries it,
# which is what keeps an `unknown` row honest.
SETUP_PROOF = {
    "tcc.microphone": "AVCaptureDevice authorizationStatusForMediaType:AVMediaTypeAudio",
    "tcc.speech": "SFSpeechRecognizer authorizationStatus",
    "tcc.screen-recording": "CGPreflightScreenCaptureAccess()",
    "signing.identity": "codesign a throwaway, then spctl -a -vvv -t exec on it",
    "xcode.appleid": "defaults read com.apple.dt.Xcode DVTDeveloperAccountManagerAppleIDLists",
    "xcode.devicesupport": "ls $(xcode-select -p)/Platforms/iPhoneOS.platform/DeviceSupport",
    "xcode.developer-dir": "xcode-select -p, or DEVELOPER_DIR when it is set",
    "disk.boot-free": "df -k /",
    "build.scratch": "defaults read com.apple.dt.Xcode IDECustomDerivedDataLocation",
    "path.noninteractive": "ssh <machine> 'echo $PATH'",
    "engine.version": "the engine --version, against the one on PATH",
    "locks": "ls -d /tmp/glyph-*.lock*",
    "repo.access": "gh api user --jq .login, then git ls-remote the probe repo",
    "repo.one-account": "gh auth status",
    "submodule.glyphcore": "git submodule status in a worktree",
    "apps.missing": "glyph rig apps, against what the other machines wrote",
}
# Worst first when a reader is shown the list, rather than the fixed order the
# block is written in.
WORST = {"broken": 0, "missing": 1, "unknown": 2, "ok": 3}
# Below this a build dies without mentioning the disk: `ld: write() failed
# errno=28`, or SwiftPM's "Could not resolve package dependencies", and a
# disk-full abort leaves a half-extracted xcframework it then refuses forever.
DISK_FLOOR = float(os.environ.get("GLYPH_FLEET_DISK_FLOOR_GB") or 5) * 1e9
DISK_TIGHT = 20e9
# One per shared resource, per machine, each taken with mkdir and released by
# a trap. A lock with no holder is reported as unknown, never assumed stale.
LOCKS = (("build", "/tmp/glyph-build.lock.d"),
         ("sim", "/tmp/glyph-sim.lock"),
         ("mac-ui", "/tmp/glyph-mac-ui.lock.d"))
REVOKED = "CSSMERR_TP_CERT_REVOKED"


def chk(cid, state, detail, proof=None, human=None, fix=None):
    """One check. `proof` falls back to the command this check is named for."""
    return {"id": cid, "state": state, "detail": detail,
            "proof": proof or SETUP_PROOF.get(cid), "human": human, "fix": fix}


def gbs(n):
    if n is None:
        return "?"
    return "%.1f GB" % (n / 1e9) if n < 1e12 else "%.1f TB" % (n / 1e12)


def free_on(path):
    """Free bytes on the volume holding a path, existing or not yet.

    A folder a build has not made yet still lands on a volume, so the nearest
    parent that does exist is the one asked.
    """
    p = os.path.realpath(os.path.expanduser(path))
    while not os.path.exists(p):
        up = os.path.dirname(p)
        if up == p:
            return None
        p = up
    st = os.statvfs(p)
    return st.f_bavail * st.f_frsize


def on_boot(path):
    """Whether a path sits on the boot volume."""
    try:
        p = os.path.realpath(os.path.expanduser(path))
        while not os.path.exists(p):
            up = os.path.dirname(p)
            if up == p:
                return None
            p = up
        return os.stat(p).st_dev == os.stat("/").st_dev
    except OSError:
        return None


# Folders macOS guards (Documents, Desktop, a removable volume) do not refuse a process without access
# when it runs from launchd: the listing waits on a consent prompt no one on a headless machine will ever
# answer, and the whole report waited with it (five hours, 2026-11-27). So every listing here runs in a
# daemon thread with a ceiling; a folder that does not answer in time is treated as unreadable, and so is
# everything under it for the rest of the run.
LIST_LIMIT = 5.0
_blocked = set()


def bounded_list(path, fn):
    """fn(path) within LIST_LIMIT seconds, else [] and the path remembered as guarded."""
    real = os.path.abspath(path)
    if any(real == b or real.startswith(b + os.sep) for b in _blocked):
        return []
    box = {}

    def go():
        try:
            box["v"] = fn(path)
        except OSError:
            box["v"] = []
    t = threading.Thread(target=go, daemon=True)
    t.start()
    t.join(LIST_LIMIT)
    if t.is_alive():
        _blocked.add(real)
        return []
    return box.get("v", [])


def listnames(path):
    return bounded_list(path, lambda p: sorted(os.listdir(p)))


_TREES = {}


def project_dirs(roots):
    """Every folder up to two deep under this machine's roots, walked once.

    Two checks want the same walk, where a build lands and whether the
    GlyphCore submodule arrived, and one of these machines carries 115
    worktrees. So it is walked once per report and remembered for the run.

    Remembered against the roots it walked, not against the run. A report only
    ever asks about one machine, but a caller that asks twice with different
    roots was handed the first machine's folders, which is the kind of answer
    that looks right and is not.
    """
    key = tuple(sorted(set(v for v in (roots or {}).values() if v)))
    if key in _TREES:
        return _TREES[key]
    out = []
    for val in sorted(set(v for v in (roots or {}).values() if v)):
        base = os.path.expanduser(val)
        out.append(base)
        for a in _subdirs(base):
            out.append(a)
            out.extend(_subdirs(a))
    _TREES[key] = out[:4000]
    return _TREES[key]


def _subdirs(path):
    def scan(p):
        with os.scandir(p) as it:
            return sorted(e.path for e in it
                          if not e.name.startswith(".")
                          and e.is_dir(follow_symlinks=False))
    return bounded_list(path, scan)


def found_under(roots, tail):
    """Every `<folder>/<tail>` that exists under the roots, links included.

    Roots overlap: a machine with `home: ~` and `code: ~/code` reaches
    `~/code/wt/Packages/GlyphCore` down both, which counted one checkout twice
    and printed the same path twice in a check's detail. Each real folder is
    counted once, by its resolved path, keeping the first spelling found so the
    detail still reads the way the map writes it.
    """
    out, seen = [], set()
    for d in project_dirs(roots):
        p = os.path.join(d, tail)
        if not os.path.lexists(p):
            continue
        key = os.path.realpath(p)
        if key in seen:
            continue
        seen.add(key)
        out.append(p)
    return out


# --- the three permissions a shell cannot grant ------------------------------
# Microphone, Speech Recognition and Screen Recording. Three sessions chased
# voice and capture failures as code regressions on a machine where these had
# never been granted. They cannot be granted from a shell: `xcrun simctl
# privacy ... grant speech-recognition` answers `Operation not permitted`. So
# each one detects, names the exact clicks in `human`, and leaves `fix` null.

TCC_SERVICES = (
    ("tcc.microphone", "microphone", "Microphone",
     "nothing here can record and a dictation or meeting check cannot pass"),
    ("tcc.speech", "speech", "Speech Recognition",
     "on-device transcription cannot run, and it fails as if the code were wrong"),
    ("tcc.screen-recording", "screen-recording", "Screen Recording",
     "a Mac screen check cannot pass"),
)


def tcc_main():
    """Print this process's three permissions as JSON. The child of tcc_probe.

    Asked of the frameworks, not of TCC.db, which needs Full Disk Access to
    open and so would answer `unknown` on most machines. Asking is a read:
    `authorizationStatus` never prompts, and the call that would prompt,
    `requestAccess`, is not made here or anywhere in this file.
    """
    import ctypes
    out = {}
    av_words = {0: "never asked", 1: "restricted", 2: "denied", 3: "granted"}
    sf_words = {0: "never asked", 1: "denied", 2: "restricted", 3: "granted"}

    def objc():
        o = ctypes.CDLL("/usr/lib/libobjc.A.dylib")
        o.objc_getClass.restype = ctypes.c_void_p
        o.objc_getClass.argtypes = [ctypes.c_char_p]
        o.sel_registerName.restype = ctypes.c_void_p
        o.sel_registerName.argtypes = [ctypes.c_char_p]
        return o

    def screen():
        cg = ctypes.CDLL("/System/Library/Frameworks/CoreGraphics.framework/CoreGraphics")
        cg.CGPreflightScreenCaptureAccess.restype = ctypes.c_bool
        return "granted" if cg.CGPreflightScreenCaptureAccess() else "not granted"

    def microphone():
        o = objc()
        av = ctypes.CDLL("/System/Library/Frameworks/AVFoundation.framework/AVFoundation")
        send = o.objc_msgSend
        send.restype = ctypes.c_long
        send.argtypes = [ctypes.c_void_p, ctypes.c_void_p, ctypes.c_void_p]
        return av_words.get(send(o.objc_getClass(b"AVCaptureDevice"),
                                 o.sel_registerName(b"authorizationStatusForMediaType:"),
                                 ctypes.c_void_p.in_dll(av, "AVMediaTypeAudio")))

    def speech():
        o = objc()
        ctypes.CDLL("/System/Library/Frameworks/Speech.framework/Speech")
        send = o.objc_msgSend
        send.restype = ctypes.c_long
        send.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
        return sf_words.get(send(o.objc_getClass(b"SFSpeechRecognizer"),
                                 o.sel_registerName(b"authorizationStatus")))

    for name, fn in (("microphone", microphone), ("speech", speech),
                     ("screen-recording", screen)):
        try:
            out[name] = fn()
        except Exception as e:
            out[name] = "unreadable: %s" % type(e).__name__
    print(json.dumps(out))


def tcc_probe():
    """The three permissions, asked in a short-lived child.

    In a child because tcc_main reaches into AVFoundation and Speech through
    ctypes, and a reader that dies there has to cost one line in `errors`
    rather than the whole report. A crash cannot be caught in process.
    """
    code = ("import sys; sys.path.insert(0, %r); "
            "from glyph_spaces import fleet; fleet.tcc_main()" % core.ROOT)
    out = run([sys.executable, "-I", "-c", code], timeout=SLOW, strict=True)
    if not out or "{" not in out:
        return None
    return json.loads(out[out.index("{"):])


def asker():
    """Who a permission would have to be granted to.

    TCC grants to the responsible app, which for a shell is the terminal it
    runs in and over ssh is the ssh service, never python. Saying which is
    half the instruction.
    """
    if os.environ.get("SSH_CONNECTION"):
        return "the ssh service"
    return (os.environ.get("__CFBundleIdentifier")
            or os.environ.get("TERM_PROGRAM") or "the terminal this ran in")


def tcc_verdict(statuses, who):
    """A check per permission. `granted` is the only `ok` there is."""
    out = []
    for cid, key, label, cost in TCC_SERVICES:
        got = (statuses or {}).get(key)
        clicks = ("System Settings, Privacy and Security, %s, turn on %s"
                  % (label, who))
        if got == "granted":
            out.append(chk(cid, "ok", "%s is granted to %s" % (label, who)))
        elif not got:
            out.append(chk(cid, "unknown",
                           "macOS did not say whether %s is granted" % label,
                           human=clicks))
        elif got.startswith("unreadable"):
            out.append(chk(cid, "unknown",
                           "%s could not be read: %s" % (label, got),
                           human=clicks))
        else:
            out.append(chk(cid, "missing",
                           "%s is %s for %s, so %s" % (label, got, who, cost),
                           proof="%s returns %s"
                                 % (SETUP_PROOF[cid], got),
                           human=clicks))
    return out


def tcc_checks():
    statuses = tcc_probe()
    return tcc_verdict(statuses, asker())


# --- signing -----------------------------------------------------------------

def identity_rows(found):
    """(hash, name) for every codesigning identity `security` printed."""
    return re.findall(r'^\s*\d+\)\s+([0-9A-F]{40})\s+"([^"]*)"', found or "", re.M)


def signing_verdict(found, signed, verdict, name):
    """Three texts in, one state out, so the states can be checked anywhere.

    `spctl` rejecting a development signature is not the finding: it rejects
    every one of them, since Gatekeeper wants a notarized Developer ID build.
    The finding is the revocation marker, which is the one thing a revoked
    certificate says out loud and `security find-identity -v` does not: one of
    these machines printed three valid identities while apps signed with one
    of them were being moved to the Trash on launch.
    """
    both = (found or "") + (signed or "") + (verdict or "")
    if REVOKED in both:
        return ("broken",
                "a revoked certificate is in the login keychain. macOS treats a "
                "revoked signature as malware: the app dies on launch and is moved "
                "to the Trash, and nothing in the error says certificate",
                "delete the revoked certificate from the login keychain, and hand "
                "scripts one known-good identity rather than leaving them to pick "
                "with find-identity | grep -v REVOKED | head -1, which selects the "
                "revoked one wherever the marker is absent")
    low = (signed or "").lower()
    if "error" in low or "not found" in low or "no identity" in low:
        return ("broken",
                "codesign refused: %s"
                % (signed or "").strip().splitlines()[0][:140],
                "install a signing certificate, or name the one to use in "
                "GLYPH_SIGN_IDENTITY")
    return ("ok", "%s signed a throwaway and Gatekeeper reported no revocation"
            % name, None)


def sign_probe(identity):
    """Sign a copy of a system binary in a folder made for it, and ask spctl.

    The only thing in this file that writes, and it writes into a temp folder
    it removes again, never beside anything real. It is here because a revoked
    certificate is invisible until something is signed with it: see
    signing_verdict. Skipped on a machine with no room, which disk.boot-free
    knows before this runs.
    """
    tmp = tempfile.mkdtemp(prefix="glyph-sign-")
    try:
        probe = os.path.join(tmp, "probe")
        shutil.copyfile("/bin/echo", probe)
        os.chmod(probe, 0o755)
        signed = run(["codesign", "-f", "-s", identity, probe]) or ""
        verdict = run(["spctl", "-a", "-vvv", "-t", "exec", probe]) or ""
        return signed, verdict
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def signing_check():
    found = run(["security", "find-identity", "-v", "-p", "codesigning"])
    if found is None:
        return [chk("signing.identity", "unknown",
                    "security find-identity answered nothing inside %.1fs" % TIMEOUT)]
    rows = identity_rows(found)
    if not rows:
        return [chk("signing.identity", "missing",
                    "no codesigning identity in the login keychain, so nothing "
                    "local can be built and run",
                    fix="install an Apple Development certificate for the team")]
    want = os.environ.get("GLYPH_SIGN_IDENTITY")
    pick = next((r for r in rows if r[0] == want or r[1] == want), None) if want else None
    if want and not pick:
        pick = (want, want)                  # named but absent: let codesign say so
    if not pick:
        pick = next((r for r in rows if r[1].startswith("Apple Development")), rows[0])
    room = free_on(tempfile.gettempdir())
    if room is not None and room < DISK_FLOOR:
        return [chk("signing.identity", "unknown",
                    "not run: the volume holding the temp folder has %s free, and "
                    "this check has to sign a throwaway" % gbs(room),
                    proof="skipped before %s" % SETUP_PROOF["signing.identity"])]
    signed, verdict = sign_probe(pick[0])
    state, detail, fix = signing_verdict(found, signed, verdict, pick[1])
    return [chk("signing.identity", state,
                "%s. %d identit%s in the keychain" % (detail, len(rows),
                                                      "y" if len(rows) == 1 else "ies"),
                proof="codesign -f -s %s on a throwaway, then spctl -a -vvv -t exec, "
                      "read for %s" % (pick[0][:8], REVOKED),
                fix=fix)]


# --- xcode -------------------------------------------------------------------

def xcode_apps():
    """Every full Xcode on this machine, the external disks included.

    One of these machines keeps Xcode on an external SSD, where a build finds
    it only because something points at it.
    """
    bases = ["/Applications"] + [os.path.join("/Volumes", n, "Applications")
                                 for n in listnames("/Volumes")]
    out, seen = [], set()
    for b in bases:
        for name in listnames(b):
            if not (name.startswith("Xcode") and name.endswith(".app")):
                continue
            d = os.path.join(b, name, "Contents", "Developer")
            try:
                st = os.stat(d)
            except OSError:
                continue
            if (st.st_dev, st.st_ino) in seen:
                continue                     # the same Xcode under two names
            seen.add((st.st_dev, st.st_ino))
            out.append(d)
    return out


def developer_dir():
    """(path, kind): what a build here would use, and what kind of thing it is.

    DEVELOPER_DIR is read, never set. A build also needs this to be a full
    Xcode rather than the Command Line Tools, or the FoundationModels macro
    plugin fails with an error that reads like a source problem.
    """
    want = os.environ.get("DEVELOPER_DIR")
    path = (want or (run(["xcode-select", "-p"], timeout=1.5) or "")).strip()
    if not path:
        return None, None
    if os.path.isdir(os.path.join(path, "Platforms")) and \
            os.path.isfile(os.path.join(path, "usr", "bin", "xcodebuild")):
        return path, "xcode"
    if os.path.isdir(path):
        return path, "tools"
    return path, "gone"


def devdir_check():
    path, kind = developer_dir()
    where = "DEVELOPER_DIR" if os.environ.get("DEVELOPER_DIR") else "xcode-select -p"
    others = xcode_apps()
    if kind == "xcode":
        disk = "an external disk" if not on_boot(path) else "the boot volume"
        return [chk("xcode.developer-dir", "ok",
                    "%s is a full Xcode, on %s, named by %s"
                    % (tilde(path), disk, where))]
    if not path:
        return [chk("xcode.developer-dir", "unknown",
                    "neither DEVELOPER_DIR nor xcode-select said anything")]
    if kind == "gone":
        return [chk("xcode.developer-dir", "broken",
                    "%s names %s, which is not there at all, so every xcrun in a "
                    "build resolves against nothing"
                    % (where, tilde(path)),
                    fix="point it at %s" % (tilde(others[0]) if others
                                            else "a full Xcode, once one is installed"))]
    if not others:
        return [chk("xcode.developer-dir", "missing",
                    "%s names %s, which is not a full Xcode, and there is no Xcode "
                    "on this machine to point at" % (where, tilde(path)),
                    fix="install Xcode, then set DEVELOPER_DIR to its "
                        "Contents/Developer")]
    return [chk("xcode.developer-dir", "broken",
                "%s names %s, the Command Line Tools and not a full Xcode, so a "
                "Swift macro plugin fails with an error that reads like a source "
                "problem. A full Xcode is at %s"
                % (where, tilde(path), tilde(others[0])),
                fix="set DEVELOPER_DIR to %s for builds, which needs no sudo, or "
                    "run xcode-select -s on it once" % tilde(others[0]))]


ASC_KEY_DIRS = ("./private_keys", "~/private_keys", "~/.private_keys",
                "~/.appstoreconnect/private_keys")


def asc_keys():
    """App Store Connect keys where xcodebuild looks for them.

    The way to install on a device with no interactive sign-in:
    -authenticationKeyPath, -authenticationKeyID, -authenticationKeyIssuerID.
    """
    out = []
    for d in ASC_KEY_DIRS:
        p = os.path.expanduser(d)
        out += [os.path.join(p, n) for n in listnames(p)
                if n.startswith("AuthKey_") and n.endswith(".p8")]
    return out


def expected_team():
    """The Apple Developer team a machine should be signed in to, if told.

    Never hardcoded: a team id names somebody, and this repo is public.
    `GLYPH_TEAM`, else a `team` beside the `git` block in the map.
    """
    t = os.environ.get("GLYPH_TEAM")
    if t:
        return t
    try:
        with open(os.path.join(core.map_root(), "machines.json")) as f:
            return json.load(f).get("team")
    except Exception:
        return None


def provisioning_profiles():
    """How many provisioning profiles are on disk.

    An Apple ID in Xcode's account list says a sign-in happened. A profile is
    what a build actually needs, and with none there a signed build stops at
    exit 65 with an account list that looks perfectly healthy.
    """
    n = 0
    for d in ("~/Library/Developer/Xcode/UserData/Provisioning Profiles",
              "~/Library/MobileDevice/Provisioning Profiles"):
        try:
            n += len([f for f in os.listdir(os.path.expanduser(d))
                      if f.endswith((".mobileprovision", ".provisionprofile"))])
        except OSError:
            pass
    return n


def appleid_check():
    out = run(["defaults", "read", "com.apple.dt.Xcode",
               "DVTDeveloperAccountManagerAppleIDLists"], timeout=1.5)
    if out is None:
        return [chk("xcode.appleid", "unknown", "defaults answered nothing")]
    ids = len(re.findall(r"identifier\s*=", out)) if "does not exist" not in out else 0
    keys = asc_keys()
    profiles = provisioning_profiles()
    if ids and profiles:
        return [chk("xcode.appleid", "ok",
                    "%d Apple ID%s signed into Xcode and %d provisioning profile%s"
                    % (ids, "" if ids == 1 else "s",
                       profiles, "" if profiles == 1 else "s"),
                    proof="defaults read com.apple.dt.Xcode "
                          "DVTDeveloperAccountManagerAppleIDLists, and the profiles on disk")]
    if ids and not profiles:
        # An account in Xcode's list is a record that somebody signed in, not a
        # thing that can sign. With no profile, -allowProvisioningUpdates has
        # nothing to work from and a build stops at exit 65, which is the same
        # shape of overstatement as calling an installed agent a usable one.
        return [chk("xcode.appleid", "broken",
                    "%d Apple ID%s in Xcode and no provisioning profile, so a signed "
                    "build stops at exit 65 while the account list looks right"
                    % (ids, "" if ids == 1 else "s"),
                    proof="no files in ~/Library/Developer/Xcode/UserData/Provisioning Profiles",
                    human="Xcode, Settings, Accounts, Download Manual Profiles, or build "
                          "once with -allowProvisioningUpdates at the keyboard")]
    if keys:
        return [chk("xcode.appleid", "ok",
                    "no Apple ID in Xcode, but an App Store Connect key is at %s, "
                    "which is what -authenticationKeyPath needs and wants no "
                    "interactive sign-in" % tilde(keys[0]))]
    team = expected_team()
    return [chk("xcode.appleid", "missing",
                "no Apple ID signed into Xcode and no App Store Connect key on "
                "disk, so -allowProvisioningUpdates has nothing to register a "
                "device with, an iPhone install cannot be signed, and a Mac app "
                "built here dies about 14 ms after launch with no crash report, "
                "which reads as the app being broken rather than unsigned",
                human="Xcode, Settings, Accounts, add the Apple ID%s"
                      % (", team %s" % team if team else ""),
                fix="put an App Store Connect key in ~/.appstoreconnect/private_keys "
                    "and pass -authenticationKeyPath, -authenticationKeyID and "
                    "-authenticationKeyIssuerID, which needs no sign-in")]


def ios_versions(developer):
    """The iOS versions this machine can install to, and where they came from."""
    out = {}
    if developer:
        d = os.path.join(developer, "Platforms", "iPhoneOS.platform", "DeviceSupport")
        for n in listnames(d):
            if n[:1].isdigit():
                out[n.split()[0]] = "xcode"
    for n in listnames(os.path.expanduser("~/Library/Developer/Xcode/iOS DeviceSupport")):
        if n[:1].isdigit():
            out.setdefault(n.split()[0], "attached device")
    return out


def devicesupport_check():
    path, kind = developer_dir()
    full = path if kind == "xcode" else next(iter(xcode_apps()), None)
    got = ios_versions(full)
    if got:
        newest = sorted(got, key=lambda v: [int(x) for x in re.findall(r"\d+", v)])[-1]
        return [chk("xcode.devicesupport", "ok",
                    "%d iOS version%s on this machine, newest %s, from %s"
                    % (len(got), "" if len(got) == 1 else "s", newest,
                       tilde(full) if full else "an attached device"))]
    return [chk("xcode.devicesupport", "missing",
                "no iOS DeviceSupport on this machine, so an install to an iPhone "
                "has nothing to pair against%s"
                % ("" if full else " and there is no full Xcode here either"),
                human="attach the iPhone once and trust it, so Xcode fetches "
                      "support for its iOS version",
                fix="point DEVELOPER_DIR at a full Xcode, which ships the versions "
                    "it knows")]


# --- disk and build output ---------------------------------------------------

def disk_check():
    free = free_on("/")
    if free is None:
        return [chk("disk.boot-free", "unknown", "the boot volume would not answer")]
    if free < DISK_FLOOR:
        return [chk("disk.boot-free", "broken",
                    "%s free on the boot volume. Below about %s a Swift link dies "
                    "with ld: write() failed errno=28 and SwiftPM with Could not "
                    "resolve package dependencies, neither of which mentions the "
                    "disk, and the failed extract leaves an xcframework it then "
                    "refuses forever" % (gbs(free), gbs(DISK_FLOOR)),
                    proof="df -k / says %s available" % gbs(free),
                    fix="move build output to another volume, or free space")]
    note = "" if free >= DISK_TIGHT else ", which is tight for a Swift build"
    return [chk("disk.boot-free", "ok",
                "%s free on the boot volume%s" % (gbs(free), note),
                proof="df -k / says %s available" % gbs(free))]


def derived_data():
    out = run(["defaults", "read", "com.apple.dt.Xcode",
               "IDECustomDerivedDataLocation"], timeout=1.5)
    if out and out.strip() and "does not exist" not in out:
        return os.path.expanduser(out.strip()), "IDECustomDerivedDataLocation"
    return os.path.expanduser("~/Library/Developer/Xcode/DerivedData"), "the default"


def scratch_check(roots):
    where, named = derived_data()
    free = free_on(where)
    if free is None:
        return [chk("build.scratch", "unknown",
                    "could not tell which volume %s is on" % tilde(where))]
    builds = found_under(roots, ".build")
    off = [b for b in builds if on_boot(b) is False]
    census = ""
    if builds:
        census = (", and %d of %d swift build folders under this machine's roots "
                  "resolve off the boot volume" % (len(off), len(builds)))
    boot = on_boot(where)
    volume = "the boot volume" if boot else "another volume"
    if free < DISK_FLOOR:
        return [chk("build.scratch", "broken",
                    "build output goes to %s (%s), on %s with %s free%s"
                    % (tilde(where), named, volume, gbs(free), census),
                    proof="statvfs on %s says %s available" % (tilde(where), gbs(free)),
                    fix="link the build folders to a volume with room, so no "
                        "caller has to remember a flag")]
    return [chk("build.scratch", "ok",
                "build output goes to %s (%s), on %s with %s free%s"
                % (tilde(where), named, volume, gbs(free), census),
                proof="statvfs on %s says %s available" % (tilde(where), gbs(free)))]


# --- the PATH a command over ssh is given ------------------------------------

def noninteractive_path():
    """(PATH, how it was asked for).

    `ssh <machine> 'cmd'` runs the login shell non-interactively: it reads
    /etc/zshenv and ~/.zshenv and nothing else, so a folder added in
    ~/.zprofile or ~/.zshrc is simply not there. In a session that already
    arrived over ssh this process's own PATH is the answer; otherwise the
    shell is asked with the environment stripped to what sshd hands it.
    """
    if os.environ.get("SSH_CONNECTION"):
        return os.environ.get("PATH") or "", "this session's own PATH, over ssh"
    import pwd
    shell = pwd.getpwuid(os.getuid()).pw_shell or "/bin/zsh"
    out = run(["env", "-i", "HOME=%s" % HOME, "PATH=/usr/bin:/bin:/usr/sbin:/sbin",
               "SHELL=%s" % shell, shell, "-c", 'printf %s "$PATH"'],
              timeout=2.0, strict=True)
    return (out or ""), "%s -c with the environment stripped to sshd's" % shell


def path_verdict(got, how, want):
    """Which folders a remote command would not find, of the ones installed."""
    have = set(p for p in (got or "").split(":") if p)
    if not have:
        return chk("path.noninteractive", "unknown",
                   "could not read the PATH a non-interactive shell gets",
                   proof=how)
    gone = [d for d in want if d not in have]
    shown = ":".join(tilde(p) for p in sorted(have))
    if not gone:
        return chk("path.noninteractive", "ok",
                   "a command over ssh finds %s" % ", ".join(tilde(d) for d in want),
                   proof="%s: %s" % (how, shown[:160]))
    return chk("path.noninteractive", "broken",
               "a command over ssh gets none of %s, so a tool installed there is "
               "not found and a chain like xcodegen generate && xcodebuild falls "
               "through without saying why"
               % ", ".join(tilde(d) for d in gone),
               proof="%s: %s" % (how, shown[:160]),
               fix="add the folder in ~/.zshenv, the one file a non-interactive "
                   "shell reads, or set the PATH for remote work rather than "
                   "leaving each caller to export it")


def path_check():
    got, how = noninteractive_path()
    want = [d for d in ("/opt/homebrew/bin", "/usr/local/bin",
                        os.path.join(HOME, ".local", "bin")) if os.path.isdir(d)]
    return [path_verdict(got, how, want)]


# --- the engine, and a stale one on PATH -------------------------------------

def engine_paths():
    """(the installed engine, whatever answers to `prevail` on PATH)."""
    engine = os.path.expanduser(os.environ.get("GLYPH_ENGINE")
                                or "~/.local/lib/glyph/prevail")
    return (engine if os.path.exists(engine) else None), find_bin("prevail")


def engine_versions():
    """Both versions. Asked once per binary: version_of keeps the answer
    against the file's own path, size and time, so a second caller is free."""
    engine, onpath = engine_paths()
    return (version_of(engine) if engine else None,
            version_of(onpath) if onpath else None)


def git_expected():
    """Which account this machine must be signed in as, and a repo to prove it.

    Never hardcoded: this is a public repo and the answer is somebody's own.
    `GLYPH_GIT_ACCOUNT` and `GLYPH_GIT_PROBE`, else the spaces map's top level.
    Nothing set means the question cannot be answered, which is `unknown`, not
    `ok`.
    """
    acc = os.environ.get("GLYPH_GIT_ACCOUNT")
    probe = os.environ.get("GLYPH_GIT_PROBE")
    if not (acc and probe):
        try:
            with open(os.path.join(core.map_root(), "machines.json")) as f:
                git = json.load(f).get("git")
        except Exception:
            git = None
        if isinstance(git, dict):
            acc = acc or git.get("account")
            probe = probe or git.get("probe")
    return acc, probe


def git_accounts():
    """Every account `gh` is configured with here, and the active one.

    Read off `hosts.yml` rather than asked of `gh auth status`, which goes to
    the network to validate every token and was a quarter of the whole
    report's time. Whether a token still works is `repo.access`'s question,
    and it asks it properly. This one is only "how many identities are sitting
    on this machine". No token is ever read.
    """
    path = os.path.join(os.environ.get("GH_CONFIG_DIR")
                        or os.path.expanduser("~/.config/gh"), "hosts.yml")
    names, active, inusers = [], None, False
    try:
        with open(path) as f:
            for line in f:
                bare = line.strip()
                if bare.startswith("users:"):
                    inusers = True
                    continue
                if inusers:
                    m = re.match(r"^([A-Za-z0-9][A-Za-z0-9-]*):$", bare)
                    if m:
                        names.append(m.group(1))
                        continue
                    if bare and not line.startswith(" " * 8):
                        inusers = False
                m = re.match(r"^user:\s*([A-Za-z0-9-]+)$", bare)
                if m:
                    active = m.group(1)
    except Exception:
        return [], None
    return names, active


def repo_access_check():
    """Can this machine actually clone a private repo, not does a status say so.

    Three green signals and a broken capability, all seen on one machine in
    one sequence: `gh auth status` named the right account while its token
    answered 401, `gh auth setup-git` completed while a clone still could not
    read a username, and the credential helper was configured correctly with a
    dead token behind it. So the check is the thing itself: ask the host who it
    thinks we are, then list a private repo.
    """
    acc, probe = git_expected()
    if not shutil.which("gh") and not acc:
        return [chk("repo.access", "unknown",
                    "nothing here says which account this machine should be signed in as",
                    proof="set GLYPH_GIT_ACCOUNT and GLYPH_GIT_PROBE, or a git block in the map")]
    if not (acc and probe):
        return [chk("repo.access", "unknown",
                    "no expected account or probe repo is configured, so a clone cannot be judged",
                    proof="set GLYPH_GIT_ACCOUNT and GLYPH_GIT_PROBE, or a git block in the map")]
    # The same bargain as the probe below: a name that answered is remembered
    # briefly, a silence never is.
    wkey = "gh-user:%s" % acc
    who = cache().get(wkey) if recently(wkey, 600) else None
    if not who:
        who = (run(["gh", "api", "user", "--jq", ".login"], timeout=15, strict=True) or "").strip()
        if who:
            with _LOCK:
                cache()[wkey] = who
                _DIRTY.append(wkey)
            keep(wkey)
    if not who:
        return [chk("repo.access", "broken",
                    "the host would not say who this machine is, so its token is dead or absent",
                    proof="gh api user --jq .login",
                    fix="sign in again as %s" % acc)]
    if who != acc:
        return [chk("repo.access", "broken",
                    "signed in as %s, not %s, which reads as a missing repo rather than a "
                    "wrong account" % (who, acc),
                    proof="gh api user --jq .login says %s" % who,
                    fix="sign out and sign in as %s" % acc)]
    # A success is remembered for ten minutes, because this is the slowest
    # reader in the whole report and a token rarely dies inside one. A failure
    # is never remembered: a machine that cannot clone must say so every time,
    # not once and then quietly out of a cache.
    key = "ls-remote:%s:%s" % (acc, probe)
    if recently(key, 600):
        r = "ok"
    else:
        r = run(["git", "ls-remote", probe], timeout=25, strict=True)
        if r is not None:
            keep(key)
    if r is None:
        return [chk("repo.access", "broken",
                    "signed in as %s and still cannot list the probe repo, so the token is "
                    "authenticating and seeing nothing" % who,
                    proof="git ls-remote %s" % probe,
                    fix="refresh the token, then check the credential helper")]
    return [chk("repo.access", "ok", "signed in as %s and the probe repo lists" % who,
                proof="gh api user --jq .login, then git ls-remote %s" % probe)]


def one_account_check():
    """One account on a machine agents drive.

    Two is two chances to commit as the wrong identity, and on a public repo
    that is written into history permanently.
    """
    acc, _ = git_expected()
    names, active = git_accounts()
    if not names:
        return [chk("repo.one-account", "unknown", "gh is not signed in to anything here",
                    proof="gh auth status")]
    extra = [n for n in names if acc and n != acc]
    if not extra:
        return [chk("repo.one-account", "ok", "only %s is signed in here" % (active or names[0]),
                    proof="gh auth status")]
    return [chk("repo.one-account", "missing",
                "%s also signed in here, so a commit can be made as the wrong identity"
                % ", ".join(extra),
                proof="gh auth status",
                human="gh auth logout --hostname github.com --user %s" % extra[0])]


def engine_check():
    engine, onpath = engine_paths()
    ev, pv = engine_versions()
    if not engine:
        return [chk("engine.version", "missing",
                    "no Glyph engine installed%s, so nothing here can be built or "
                    "tested against it"
                    % (", though %s answers to prevail at %s" % (tilde(onpath), pv)
                       if onpath else ""),
                    proof="no file at ~/.local/lib/glyph/prevail",
                    fix="install the engine")]
    same = onpath and os.path.realpath(onpath) == os.path.realpath(engine)
    if onpath and not same and not (ev and pv):
        return [chk("engine.version", "unknown",
                    "the engine is at %s and something else answers to prevail at "
                    "%s, and one of the two would not say its version, so whether "
                    "they are the same build is unknown"
                    % (tilde(engine), tilde(onpath)))]
    if onpath and not same and ev != pv:
        return [chk("engine.version", "broken",
                    "the engine is %s, but anyone typing prevail in a shell gets "
                    "%s from %s" % (ev, pv, tilde(onpath)),
                    proof="%s --version says %s, %s --version says %s"
                          % (tilde(engine), ev, tilde(onpath), pv),
                    fix="point the prevail on PATH at the installed engine")]
    return [chk("engine.version", "ok",
                "the engine is %s%s" % (ev, ", and so is the prevail on PATH"
                                        if same or pv == ev else
                                        ", and nothing else answers to prevail"),
                proof="%s --version says %s" % (tilde(engine), ev))]


# --- the shared-resource locks -----------------------------------------------

def lock_rows():
    """(name, holder) per lock: None when free, "" when held by nobody named."""
    out = []
    for name, path in LOCKS:
        if not os.path.exists(path):
            out.append((name, None))
            continue
        holder = ""
        for p in (os.path.join(path, "holder"), path + ".holder", path):
            if os.path.isfile(p):
                try:
                    with open(p) as f:
                        holder = f.read().strip()[:120]
                except OSError:
                    holder = ""
                if holder:
                    break
        out.append((name, holder))
    return out


def locks_check():
    rows = lock_rows()
    held = [(n, h) for n, h in rows if h is not None]
    blind = [n for n, h in held if not h]
    if blind:
        return [chk("locks", "unknown",
                    "%s %s held with no holder written, and a lock with no holder "
                    "is never assumed stale"
                    % (" and ".join(blind), "is" if len(blind) == 1 else "are"),
                    proof="ls -d %s" % " ".join(p for n, p in LOCKS if n in blind))]
    if not held:
        return [chk("locks", "ok", "all %d locks are free" % len(rows))]
    return [chk("locks", "ok",
                "%s; %s free"
                % ("; ".join("%s held by %s" % (n, h) for n, h in held),
                   " and ".join(n for n, h in rows if h is None) or "nothing else"))]


# --- the GlyphCore submodule -------------------------------------------------

def glyphcore_check(roots):
    paths = [os.path.expanduser(p) for p in
             (os.environ.get("GLYPH_GLYPHCORE") or "").split(":") if p]
    paths += found_under(roots, "Packages/GlyphCore")
    if not paths:
        return [chk("submodule.glyphcore", "unknown",
                    "no Packages/GlyphCore under this machine's roots, so there is "
                    "nothing here to check")]
    bad = []
    for p in paths:
        if os.path.islink(p):
            bad.append((p, "a symbolic link, which git refuses with expected "
                           "submodule path not to be a symbolic link while "
                           "printing the commit it thinks it is on"))
        elif not os.path.isfile(os.path.join(p, "Package.swift")):
            bad.append((p, "empty, so the submodule never arrived"))
    if not bad:
        return [chk("submodule.glyphcore", "ok",
                    "%d GlyphCore checkout%s, all with sources"
                    % (len(paths), "" if len(paths) == 1 else "s"),
                    proof="Package.swift present in each")]
    return [chk("submodule.glyphcore", "broken",
                "%d of %d GlyphCore checkouts cannot be used: %s"
                % (len(bad), len(paths),
                   "; ".join("%s is %s" % (tilde(p), why) for p, why in bad[:3])),
                proof="lstat on %s" % tilde(bad[0][0]),
                fix="copy GlyphCore in rather than linking it, then remove its "
                    ".git file, and read HEAD back afterwards: git reset can print "
                    "could not reset submodule index, exit 0, move the working "
                    "tree and leave HEAD where it was")]


# --- what is installed, and what could install it again ----------------------
# Setting up a new Mac is the question this section answers: what the other
# machines have that this one does not, and which of it can be installed from
# its real source. Never from another machine. A copied app bundle carries the
# signature, the licence and the login of the Mac it came from, cannot update
# itself, and the first thing macOS does with one it does not trust is refuse
# to open it.
#
# Homebrew is the half that can be installed again by name, so it is the half
# worth listing in full. An app no cask installs can only be named, with the
# download left to a person, and saying so is the feature: a silent skip is how
# a machine ends up half set up while every check reads ok.
#
# Everything here is read off the disk. `brew list --versions` is a ruby
# start-up and seconds of work; the Cellar, the Caskroom and each keg's own
# install receipt say the same thing in twelve milliseconds, and the receipt
# says one thing more that matters here: whether a formula was asked for or
# pulled in as a dependency. 132 of this machine's 193 formulae were never
# asked for, and nobody installs a dependency.

BREW_PREFIXES = ("/opt/homebrew", "/usr/local", "~/homebrew")
# The tap a name comes from is only worth a row when it is not the obvious
# one, since `brew install <name>` finds these two without being told.
DEFAULT_TAPS = ("homebrew/core", "homebrew/cask")
APP_DIRS = ("/Applications", "~/Applications")
# An account is a person, always. These are named rather than counted: Rig can
# put 1Password on a machine and must never read as having signed into it.
SIGN_IN = {
    "1password": "open 1Password, sign in to the account, then turn on the "
                 "browser extension and the CLI integration",
    "1password-cli": "run `op signin` once, after the app itself is signed in",
    "google-chrome": "open Chrome and sign in to the profile this machine uses",
    "tailscale": "open Tailscale and sign in, so the machine joins the tailnet",
    "slack": "open Slack and sign in to the workspace",
    "dropbox": "open Dropbox, sign in, and choose which folders sync here",
}


def brew_prefix():
    """Where Homebrew is, or None on a Mac that has none.

    Read off the disk rather than asked of `brew --prefix`, which is a ruby
    start-up for an answer that is one of three paths, and which answers
    nothing at all on the machine this question is really about.
    """
    for p in BREW_PREFIXES:
        d = os.path.expanduser(p)
        if os.path.isdir(os.path.join(d, "Cellar")) or \
                os.path.isfile(os.path.join(d, "bin", "brew")):
            return d
    return None


def keg_row(name, version, tap, asked):
    """One installed thing, with the defaults left out.

    Two hundred of these are read side by side with another machine's two
    hundred, so a row carries what differs and nothing else.
    """
    row = {"name": name, "version": version}
    if tap and tap not in DEFAULT_TAPS:
        row["tap"] = tap
    if asked:
        row["asked"] = True
    return row


def brew_formulae(prefix):
    """Every formula in the Cellar, with its tap, and which ones were asked for.

    `asked` is brew's own `leaves --installed-on-request`, worked out from the
    receipts already being read: a formula somebody installed by name that
    nothing else installed depends on. Both halves are needed. 132 of this
    machine's 193 were never asked for at all, and of the 61 that were, 11 are
    a dependency of something else that was, so installing the other thing
    brings them. 50 names is a list a person recognises; 193 is a wall.
    """
    out, deps = [], set()
    root = os.path.join(prefix, "Cellar")
    for name in listnames(root):
        d = os.path.join(root, name)
        vers = [v for v in listnames(d)
                if not v.startswith(".") and os.path.isdir(os.path.join(d, v))]
        if not vers:
            continue
        v = vers[-1]
        r = read_json(os.path.join(d, v, "INSTALL_RECEIPT.json")) or {}
        out.append(keg_row(name, v, (r.get("source") or {}).get("tap"),
                           r.get("installed_on_request")))
        for x in r.get("runtime_dependencies") or []:
            if isinstance(x, dict) and x.get("full_name"):
                deps.add(x["full_name"].split("/")[-1])
    for row in out:
        if row["name"] in deps:
            row.pop("asked", None)
    return out


def brew_casks(prefix):
    """(the casks, app bundle name -> the cask that installed it).

    The second half is the only certain answer to "did this app come from
    Homebrew": the cask's own receipt lists the bundles it installed, so an app
    is matched to a cask by what brew recorded rather than by its name.
    """
    out, from_cask = [], {}
    root = os.path.join(prefix, "Caskroom")
    for token in listnames(root):
        d = os.path.join(root, token)
        if token.startswith(".") or not os.path.isdir(d):
            continue
        vers = [v for v in listnames(d) if not v.startswith(".")]
        r = read_json(os.path.join(d, ".metadata", "INSTALL_RECEIPT.json")) or {}
        out.append(keg_row(token, vers[-1] if vers else None,
                           (r.get("source") or {}).get("tap"),
                           r.get("installed_on_request", True)))
        for art in r.get("uninstall_artifacts") or []:
            if not isinstance(art, dict):
                continue
            for a in art.get("app") or []:
                if isinstance(a, str):
                    from_cask[a] = token
    return out, from_cask


def cask_names(prefix):
    """Every cask token Homebrew knows here, or None when nothing says.

    `brew search` is a network call, and since Homebrew 4 the cask tap is not
    on disk at all: the names live in its API cache, and that one file is the
    whole answer. A machine that has never asked brew about a cask has no file,
    and then whether a cask exists for an app is unknown rather than no, which
    is why this returns None and not an empty set.
    """
    base = os.environ.get("HOMEBREW_CACHE") or \
        os.path.expanduser("~/Library/Caches/Homebrew")
    path = os.path.join(base, "api", "cask_names.txt")
    if not os.path.isfile(path):
        note("casks", "no cask index at %s, so whether a cask exists for an "
                      "app is unknown here" % tilde(path))
        return None
    with open(path) as f:
        return set(x.strip() for x in f if x.strip())


def app_rows(from_cask, known):
    """Every app in /Applications and ~/Applications: id, name, version, cask.

    `cask` is what could install it again: the cask brew recorded for a bundle
    it installed, else a cask of the same name that Homebrew knows about, since
    an app installed by hand is still one `brew install --cask` away. An app
    with no cask is the half that needs a download, and it says so rather than
    going missing.

    ponytail: the name match is a guess, and the only way this is wrong. A
    cask token is made from the app's own name, so `Google Chrome` finds
    `google-chrome` and a Chrome nobody installed with brew is still
    installable; `Tailscale` misses `tailscale-app` and `zoom.us` misses
    `zoom`, and a miss reads as a download, which is the safe direction. A
    cask of the same name that installs something else would be the unsafe
    one. Reading each cask's own app list would settle it, and that is
    `brew info --cask` once per app or a megabyte of API cache parsed, so
    until one of those is cheap the guess stands and says so here.
    """
    out = []
    for base in APP_DIRS:
        d = os.path.expanduser(base)
        for n in listnames(d):
            if not n.endswith(".app"):
                continue
            # A bundle with no readable Info.plist is a fact about the bundle,
            # not a fact that could not be read, so it is a row and not an
            # error line: the name is the half worth comparing anyway.
            info = {}
            try:
                import plistlib
                with open(os.path.join(d, n, "Contents", "Info.plist"), "rb") as f:
                    info = plistlib.load(f)
            except Exception:
                pass
            name = n[:-4]
            token = core.token(name)
            row = {"id": info.get("CFBundleIdentifier"), "name": name,
                   "version": info.get("CFBundleShortVersionString")
                   or info.get("CFBundleVersion")}
            cask = from_cask.get(n) or (token if known and token in known else None)
            if cask:
                row["cask"] = cask
            out.append(row)
    return out


# Set while a caller has promised to change nothing: `rig plan`, and an apply
# that was refused for want of --yes. Asking Herdr for its plugins makes Herdr
# create ~/.config/herdr/.plugins.lock, which on a machine that did not have
# one already is a plan writing a file. The promise outranks the fact.
WRITES_NOTHING = False


def herdr_block():
    """Herdr's own plugins, asked of Herdr.

    `herdr plugin list --json` is the one machine-readable list it has, and it
    answers without a running server. Its integrations, the per-agent ones it
    installs for Claude, Codex, pi and a dozen more, have `install` and
    `uninstall` and no `list` at all, so which of those a machine has cannot be
    read and is not guessed at here.
    """
    b = find_bin("herdr")
    if not b:
        return None
    out = {"version": version_of(b), "plugins": None}
    if WRITES_NOTHING:
        note("herdr", "not asked for its plugins: it writes a lock file, and this "
                      "run promised to change nothing")
        return out
    got = run([b, "plugin", "list", "--json"], strict=True)
    if not got or "{" not in got:
        note("herdr", "herdr plugin list --json answered nothing")
        return out
    d = json.loads(got[got.index("{"):])
    rows = ((d.get("result") or {}).get("plugins")) or []
    out["plugins"] = sorted(p.get("id") or p.get("name") or "?"
                            for p in rows if isinstance(p, dict))
    return out


_INSTALLED = {}
_INSTALLED_LOCK = threading.Lock()


def installed_block():
    """Everything on this machine that came from somewhere it can come from again.

    Read once per run and kept, because two things ask for it: the reader that
    writes it into the report, and the `apps.missing` check that compares it
    with what the other machines wrote. Reading the same folders twice is how
    one question gets two answers.
    """
    with _INSTALLED_LOCK:
        if "d" not in _INSTALLED:
            _INSTALLED["d"] = _installed()
        return _INSTALLED["d"]


def _installed():
    prefix = brew_prefix()
    casks, from_cask = brew_casks(prefix) if prefix else ([], {})
    known = cask_names(prefix) if prefix else None
    out = {"brew": prefix,
           "casks": casks,
           "formulae": brew_formulae(prefix) if prefix else [],
           "casks_known": len(known) if known else None,
           "apps": guard("apps", app_rows, from_cask, known) or [],
           "herdr": guard("herdr", herdr_block)}
    return out


# --- what the other machines have and this one does not ----------------------
# The set is never this tool's to choose. It is what the other machines already
# have, which their own readings carry, narrowed by a list in the person's own
# config the way `GLYPH_SPACES` and the `git` block already are. Nothing about
# anybody's machine belongs in this repo.

def wanted_names():
    """The names a person's own config narrows the set to, or None for all.

    `GLYPH_INSTALL` names them outright, comma separated; otherwise an
    `install` list beside the `git` block in machines.json. Neither is
    required: with nothing set, what the other machines have is the answer.
    """
    got = os.environ.get("GLYPH_INSTALL")
    if not got:
        try:
            with open(os.path.join(core.map_root(), "machines.json")) as f:
                got = json.load(f).get("install")
        except Exception:
            got = None
        if isinstance(got, (list, tuple)):
            got = ",".join(str(x) for x in got)
    if not got:
        return None
    return set(x.strip() for x in str(got).replace("\n", ",").split(",")
               if x.strip())


def cask_for(block, folds):
    """Which cask installs each app in a block, app bundle name -> token.

    An app carries its own cask when the machine that wrote it could tell, and
    a machine whose brew has never fetched the cask index cannot tell at all.
    So the whole fleet's answers are pooled before anything is compared:
    `folds` is every app-to-cask pair any machine knew, and a machine that
    knew none of them still has its Chrome read as `google-chrome` rather than
    as an app nothing can install. Without this one app was two rows, a cask on
    the machine that knew and an app on the machine that did not.
    """
    out = {}
    for r in (block or {}).get("apps") or []:
        got = r.get("cask") or folds.get(r["name"])
        if got:
            out[r["name"]] = got
    return out


def folds_across(blocks):
    """Every app-to-cask pair any machine in the fleet knew."""
    out = {}
    for b in blocks:
        for r in (b or {}).get("apps") or []:
            if r.get("cask"):
                out[r["name"]] = r["cask"]
    return out


def listed(block, kind, folds=None):
    """(name, version, bundle id) for one kind of thing in an `installed` block.

    Two rules, both about not asking for the same thing twice. An app a cask
    installs is counted as that cask, because it is the same thing and the
    cask is the name that installs it again, whichever way it got there this
    time. And a formula nobody asked for is left out: brew pulls a dependency
    in by itself, and 143 of one machine's 193 formulae are a dependency or
    were never asked for.
    """
    block = block or {}
    casks = cask_for(block, folds or {})
    if kind == "cask":
        out = [(r["name"], r.get("version"), None)
               for r in block.get("casks") or []]
        return out + [(casks[r["name"]], r.get("version"), r.get("id"))
                      for r in block.get("apps") or [] if r["name"] in casks]
    if kind == "formula":
        return [(r["name"], r.get("version"), None)
                for r in block.get("formulae") or [] if r.get("asked")]
    return [(r["name"], r.get("version"), r.get("id"))
            for r in block.get("apps") or [] if r["name"] not in casks]


KINDS = ("cask", "formula", "app")


def install_how(kind, name, bundle):
    """(whose job it is, the one line that does it).

    Homebrew is the whole of what can be automated, and it is named by the
    command a person could run themselves. An app no cask knows needs a
    download, and an Apple one needs the App Store: neither is a gap to close
    later, so both say so in the row rather than being left out of it.
    """
    if kind == "formula":
        return "rig", "brew install %s" % name
    if kind == "cask":
        return "rig", "brew install --cask %s" % name
    if (bundle or "").startswith("com.apple."):
        return "you", "from the App Store, or it ships with macOS"
    return "you", "no cask knows it, so download it from its own site"


def install_rows(mine=None, mid=None):
    """What the other machines have and this one does not.

    A row carries how many of them have it, because that is the difference
    between a baseline and somebody's experiment: a name every other machine
    carries is what a new Mac is missing, and one that only one machine has is
    a choice rather than a gap. The check counts only the ones they all have,
    and the view prints those first.
    """
    mid = mid or core.machine_id()
    mine = installed_block() if mine is None else mine
    reps = dict((k, v) for k, v in load_reports().items()
                if k != mid and v.get("installed"))
    folds = folds_across([mine] + [r.get("installed") for r in reps.values()])
    # By name and not by name and kind: one machine's cask is another's
    # formula often enough, and a row saying a machine is missing something it
    # has under the other kind is worse than missing the row.
    have = set(name for kind in KINDS
               for name, _, _ in listed(mine, kind, folds))
    want = wanted_names()
    seen, ids = {}, {}
    for who in sorted(reps):
        for kind in KINDS:
            for name, _, bundle in listed(reps[who].get("installed"), kind, folds):
                if name in have:
                    continue
                if want is not None and name not in want:
                    continue
                seen.setdefault((kind, name), set()).add(who)
                if bundle:
                    ids.setdefault((kind, name), bundle)
    rows = []
    for (kind, name), on in seen.items():
        who, how = install_how(kind, name, ids.get((kind, name)))
        rows.append({"kind": kind, "name": name, "on": sorted(on),
                     "all": len(on) == len(reps), "who": who, "how": how,
                     "sign_in": SIGN_IN.get(name)})
    # Every other machine first, then the most widely installed, then by name,
    # so the top of the list is the baseline and reading stops where it stops
    # mattering.
    rows.sort(key=lambda r: (not r["all"], -len(r["on"]), r["kind"], r["name"]))
    return rows, sorted(reps)


def sign_ins(rows, mine):
    """The accounts a person has to sign into, whether the app is here yet.

    Both halves, on purpose. An app about to be installed needs a sign-in and
    one already installed may still be waiting for one, and this tool cannot
    tell: nothing it can read says whether somebody signed in. So it names
    them and never counts them, which is the same rule the three permissions
    keep.
    """
    out = dict((r["name"], r["sign_in"]) for r in rows if r.get("sign_in"))
    for kind in ("cask", "app"):
        for name, _, _ in listed(mine, kind, folds_across([mine])):
            if name in SIGN_IN:
                out[name] = SIGN_IN[name]
    return sorted(out.items())


def install_check(roots=None):
    """What a new Mac is missing, and whether anything here could install it.

    Homebrew's absence is reported rather than fixed. Installing it is a
    download piped into a shell, a password prompt and the Command Line Tools,
    which is the same class of thing as installing Xcode, and a tool that
    quietly did all three would be the worst version of this.
    """
    mine = installed_block()
    if not mine.get("brew"):
        return [chk("apps.missing", "broken",
                    "no Homebrew on this machine, so nothing can be installed "
                    "from its real source and every app would be a download by "
                    "hand. It is the first thing a new Mac needs",
                    proof="no Cellar and no bin/brew under %s"
                          % ", ".join(BREW_PREFIXES),
                    human="install Homebrew first: it asks for your password "
                          "and installs the Command Line Tools, so it is not "
                          "something this does for you. See https://brew.sh")]
    rows, others = install_rows(mine)
    base = [r for r in rows if r["all"]]
    human = "; ".join("%s: %s" % (n, s) for n, s in sign_ins(base, mine)) or None
    if not others:
        return [chk("apps.missing", "unknown",
                    "nothing says what this machine should have: no other "
                    "machine has written a reading with an installed block "
                    "into %s, and no install list is configured"
                    % tilde(rig_dir()),
                    proof="glyph fleet report on another machine, or set "
                          "GLYPH_INSTALL",
                    human=human)]
    if not base:
        return [chk("apps.missing", "ok",
                    "nothing %s %s is missing here%s"
                    % (" and ".join(others),
                       "have" if len(others) > 1 else "has",
                       ", and %d name%s only one of them has"
                       % (len(rows), "" if len(rows) == 1 else "s")
                       if rows else ""),
                    human=human)]
    rig = [r for r in base if r["who"] == "rig"]
    return [chk("apps.missing", "missing",
                "%d thing%s every other machine has %s missing here, %d of "
                "them installable from Homebrew: %s"
                % (len(base), "" if len(base) == 1 else "s",
                   "is" if len(base) == 1 else "are", len(rig),
                   ", ".join(r["name"] for r in base[:6])
                   + (", and %d more" % (len(base) - 6) if len(base) > 6 else "")),
                proof="glyph rig apps names every one, and where it is installed",
                human=human,
                fix="brew install the %d Homebrew name%s; the rest is a "
                    "download or an account"
                    % (len(rig), "" if len(rig) == 1 else "s"))]

# --- the block ---------------------------------------------------------------

SETUP_JOBS = {
    "tcc": lambda roots: tcc_checks(),
    "signing.identity": lambda roots: signing_check(),
    "xcode.appleid": lambda roots: appleid_check(),
    "xcode.devicesupport": lambda roots: devicesupport_check(),
    "xcode.developer-dir": lambda roots: devdir_check(),
    "disk.boot-free": lambda roots: disk_check(),
    "build.scratch": scratch_check,
    "path.noninteractive": lambda roots: path_check(),
    "engine.version": lambda roots: engine_check(),
    "locks": lambda roots: locks_check(),
    "submodule.glyphcore": glyphcore_check,
    "repo.access": lambda roots: repo_access_check(),
    "repo.one-account": lambda roots: one_account_check(),
    "apps.missing": install_check,
}


def owner(cid):
    """Which job a check id belongs to, for naming the one that did not run."""
    return "tcc" if cid.startswith("tcc.") else cid


def setup_block(record):
    """Every check, concurrently, each one on its own.

    A check that throws is a line in `errors` like any other reader, and its
    row still comes out, as `unknown` with the reason. That is the rule that
    keeps the block honest: a check that did not happen must never be missing
    from the list, because a missing row reads as nothing to report.
    """
    roots = (record or {}).get("roots")
    got = []
    with futures.ThreadPoolExecutor(max_workers=len(SETUP_JOBS)) as ex:
        running = dict((ex.submit(guard, "setup %s" % n, fn, roots), n)
                       for n, fn in SETUP_JOBS.items())
        for f in futures.as_completed(running):
            got.extend(f.result() or [])
    by_id = dict((c["id"], c) for c in got if c.get("id"))
    with _LOCK:
        why = dict((e["what"], e["why"]) for e in ERRORS)
    checks = []
    for cid in SETUP_ORDER:
        checks.append(by_id.get(cid) or chk(
            cid, "unknown", "the check did not run: %s"
            % (why.get("setup %s" % owner(cid)) or "no reason was recorded")))
    return {"ready": all(c["state"] == "ok" for c in checks), "checks": checks}


def worst_first(checks):
    """The checks a reader should see first: broken, missing, unknown, then ok,
    and inside each the spec's own ranking."""
    rank = dict((cid, i) for i, cid in enumerate(SETUP_ORDER))
    return sorted(checks or [], key=lambda c: (WORST.get(c["state"], 9),
                                               rank.get(c["id"], 99)))


def setup_mark(rep, net=None):
    """One cell for the table: whether this machine can do the work.

    A Mac that has never reported is `unknown`, not blank. Blank is for a row
    that is not a Mac at all, a phone the tailnet knows and nothing else,
    where there is no setup block to be missing: the two states looked
    identical in the column and they are not the same thing.
    """
    s = (rep or {}).get("setup")
    if not s:
        return "unknown" if (net or {}).get("os") in (None, "macOS") else "-"
    bad = [c for c in s.get("checks") or [] if c["state"] != "ok"]
    return "ok" if s.get("ready") else "%d bad" % len(bad)


# --- capabilities: what a machine can therefore do ---------------------------
# The checks say what is broken on a machine. A capability says what work it
# can take, which is the half that makes placement possible: given a job that
# needs a Swift build, these are the machines it can go to.
#
# Derived, never probed. Every one is read off checks that already ran in this
# same report, so a capability costs nothing, cannot disagree with the check it
# came from, and nothing is asserted twice. Two rules, the same two the block
# itself keeps:
#
# - A `no` names the checks that caused it, so it leads back to a check with a
#   proof on it rather than being an opinion of its own.
# - `unknown` is never `yes`. A capability resting on a check that could not
#   run is unknown, because a machine that might be able to build is not a
#   machine you hand a build to.

CAPABILITIES = (
    ("vault", ("spaces.root.vault",)),
    ("swift-build", ("xcode.developer-dir", "build.scratch")),
    ("mac-screen", ("tcc.screen-recording",)),
    ("iphone-sim", ("xcode.devicesupport", "xcode.appleid")),
    # One per agent with a probe, generated rather than listed, so wiring a
    # probe wires the capability and the two cannot drift apart. An agent that
    # is installed and signed out can take no work, and until this row existed
    # nothing in the report said so.
) + tuple(("%s-session" % a, ("auth.%s" % a,)) for a in sorted(AUTH_PROBES))
# A check's state, as what it says about being able to do the work. `missing`
# and `broken` are both no: the job fails either way.
CAN = {"ok": "yes", "missing": "no", "broken": "no", "unknown": "unknown"}
# An agent's authentication, as a check's state. `no` is `missing` because
# that is what it is: the credential a job needs is not there to be used.
AUTH_STATE = {"yes": "ok", "no": "missing", "unknown": "unknown"}


def root_check(spaces, key):
    """One of the spaces map's roots, as a check.

    Read off the block the collector already built rather than going near the
    disk again: `spaces` carries the roots and which of them did not resolve.
    It is shaped as a check so a capability resting on a root is traceable the
    same way as one resting on the setup block.
    """
    cid = "spaces.root.%s" % key
    proof = "the %s root in this machine's machines.json entry" % key
    if not spaces or spaces.get("roots") is None:
        return chk(cid, "unknown",
                   "this machine is not in the spaces map, so where it keeps "
                   "the %s is not written down anywhere" % key, proof=proof)
    roots = spaces.get("roots") or {}
    if not roots.get(key):
        return chk(cid, "missing",
                   "this machine's map entry has no %s root" % key, proof=proof)
    if key in (spaces.get("missing_roots") or []):
        return chk(cid, "missing",
                   "the %s root is %s, which is not a folder on this machine"
                   % (key, roots[key]), proof=proof)
    return chk(cid, "ok", "the %s root is %s" % (key, roots[key]), proof=proof)


def auth_check(agents, aid):
    """One agent's authentication, shaped as a check.

    So a capability resting on it leads back to a row with a proof on it, the
    same way one resting on a root of the spaces map does, rather than naming
    an id a reader cannot find anywhere.
    """
    cid = "auth.%s" % aid
    row = next((a for a in (agents or []) if a.get("id") == aid), None)
    if row is None:
        return chk(cid, "unknown",
                   "nothing in this report says whether %s is signed in here" % aid,
                   proof="%s was never asked" % aid)
    if not row.get("installed"):
        return chk(cid, "missing", "%s is not installed here" % aid,
                   proof="no %s in the folders agents install into" % aid)
    auth = row.get("auth") or {}
    return chk(cid, AUTH_STATE.get(auth.get("state"), "unknown"),
               auth.get("detail")
               or "nothing said whether %s is signed in" % aid,
               proof=auth.get("proof"))


def capability_checks(checks, spaces, agents=None):
    """Every check a capability may rest on, by id.

    The setup block's own, plus the spaces map's roots and each agent's
    authentication read as checks, plus an `unknown` row for anything a
    capability names that did not answer at all, so no capability can reach a
    missing key and read it as health.
    """
    by = dict((c["id"], c) for c in (checks or []) if c.get("id"))
    for _, deps in CAPABILITIES:
        for d in deps:
            if d.startswith("spaces.root."):
                by.setdefault(d, root_check(spaces, d.split(".")[-1]))
            elif d.startswith("auth."):
                by.setdefault(d, auth_check(agents, d.split(".", 1)[1]))
            else:
                by.setdefault(d, chk(d, "unknown", "the check did not run"))
    return by


def proven_at(now, deps, agents):
    """When a verdict was last proven: the oldest evidence under it.

    Everything a capability rests on was read in this same report, bar one: an
    authentication kept from a run minutes ago. A verdict leaning on that is
    only as new as the thing it leans on, and something deciding where work
    goes has to be able to tell this morning's failure from last week's.
    """
    stamps = [now]
    for d in deps:
        if not d.startswith("auth."):
            continue
        row = next((a for a in (agents or [])
                    if a.get("id") == d.split(".", 1)[1]), None)
        got = ((row or {}).get("auth") or {}).get("at")
        if got:
            stamps.append(got)
    return max(stamps, key=lambda s: age_s(s) or 0)


def capabilities(checks, spaces, agents=None, taken=None):
    """What this machine can take, from the checks that already answered.

    Every capability is a row, whatever it says. A `no` is the answer most
    worth keeping: no machine here can sign an iOS build today, and a report
    that dropped `iphone-sim` for being irrelevant would leave the next person
    to work that out again. So a `no` stays, names the checks that caused it,
    and carries when it was last proven.

    `from` names the checks that decided it: the ones that are not ok for a
    `no`, the ones that could not answer for an `unknown`, and all of them for
    a `yes`. No detail is repeated here; the check it names carries that.
    """
    by = capability_checks(checks, spaces, agents)
    now = taken or stamp(time.time())
    out = []
    for cid, deps in CAPABILITIES:
        no = [d for d in deps if CAN.get(by[d]["state"], "unknown") == "no"]
        unsure = [d for d in deps if CAN.get(by[d]["state"], "unknown") == "unknown"]
        out.append({"id": cid,
                    "can": "no" if no else ("unknown" if unsure else "yes"),
                    "from": no or unsure or list(deps),
                    "at": proven_at(now, deps, agents)})
    return out


def have_line(inst):
    """One line for what a machine has installed, counts only.

    Two hundred names belong in `glyph rig apps`, where the question is which
    of them is missing somewhere. Here the only useful fact is the size of the
    thing, and whether Homebrew is there to install any of it.
    """
    if not inst:
        return None
    parts = ["%d casks" % len(inst.get("casks") or []),
             "%d formulae" % len(inst.get("formulae") or []),
             "%d apps" % len(inst.get("apps") or [])]
    plugins = ((inst.get("herdr") or {}).get("plugins")) or []
    if plugins:
        parts.append("%d herdr plugins" % len(plugins))
    if not inst.get("brew"):
        parts.append("no homebrew")
    return ", ".join(parts)


SESSION_WORDS = {"ssh": "asked over ssh", "login": "asked in a login session"}


def auth_line(agents):
    """Which agents can be used right now, in one line.

    Every state, a `yes` included, because leaving the usable ones out is how
    `installed` came to read as usable in the first place. The session is said
    once, since one run asks them all from the same place.
    """
    rows = [a for a in (agents or []) if a.get("auth")]
    if not rows:
        return None
    where = set(a["auth"].get("session") for a in rows)
    said = (SESSION_WORDS.get(list(where)[0], "asked somewhere") if len(where) == 1
            else "asked in more than one session")
    return "%s  (%s)" % (", ".join("%s %s" % (a["id"], a["auth"].get("state") or "?")
                                   for a in rows), said)


def can_line(caps):
    """A machine's capabilities in one line: what it can do, with a `?` on what
    is not known. What it cannot do is the absence. None for a report written
    before capabilities existed, so no line is printed for it at all."""
    if caps is None:
        return None
    return " ".join([c["id"] for c in caps if c["can"] == "yes"]
                    + ["%s?" % c["id"] for c in caps if c["can"] == "unknown"]) or "none"


# --- the diff surface -------------------------------------------------------

def launchd_jobs():
    """Services loaded for this login, Apple's own left out.

    `application.*` is left out too: those are windows a running app
    registered, not something installed.
    """
    out = run(["launchctl", "list"], timeout=2.0) or ""
    jobs = {}
    for line in out.splitlines()[1:]:
        c = line.split("\t")
        if len(c) < 3:
            continue
        label = c[2].strip()
        if label.startswith(("com.apple.", "application.", "0x")):
            continue
        jobs["launchd.%s" % label] = "loaded" if c[0].strip() not in ("-", "") else "idle"
    return jobs


def skills():
    d = os.path.expanduser("~/.claude/skills")
    if not os.path.isdir(d):
        return {}
    return dict(("skill.%s" % n, "present") for n in sorted(os.listdir(d))
                if os.path.isdir(os.path.join(d, n)))


def config_map(rep, tools):
    """The flat map the app diffs across machines.

    Comparable strings only: no nesting, and no path or address, since a
    difference in where a folder lives is not a difference worth a row.
    """
    cfg = {}
    for a in rep.get("agents") or []:
        if a.get("installed"):
            cfg["tool.%s" % a["id"]] = a.get("version") or "installed"
        for name in a.get("mcp_servers") or []:
            cfg["mcp.%s" % name] = "present"
    for name, v in sorted((tools or {}).items()):
        if v:
            cfg["tool.%s" % name] = v
    cfg["tool.glyph"] = glyph_version() or "unknown"
    # From the setup block, only what a version makes comparable. A state is
    # about one machine's own disk, keychain and permissions, and a row saying
    # `broken` beside `ok` is not a configuration difference anyone can act on
    # from here: `glyph fleet setup` is where those belong.
    ev, pv = guard("engine", engine_versions) or (None, None)
    if ev:
        cfg["setup.engine.version"] = ev
    if pv:
        cfg["tool.prevail"] = pv
    m = rep.get("machine") or {}
    for k in ("macos", "build"):
        if m.get(k):
            cfg["os.%s" % k] = m[k]
    sp = rep.get("spaces") or {}
    if sp.get("profiles"):
        cfg["spaces.profiles"] = ",".join(sp["profiles"])
    if sp.get("backend"):
        cfg["spaces.backend"] = sp["backend"]
    for k, v in os.environ.items():
        if k.startswith("GLYPH_") and v and "/" not in v and len(v) < 40:
            cfg["env.%s" % k] = v
    cfg.update(guard("skills", skills) or {})
    cfg.update(guard("launchd", launchd_jobs) or {})
    return dict(sorted(cfg.items()))


# --- collect ----------------------------------------------------------------

def collect(account_tag_given=None):
    """This machine, as one object. Returns a report whatever fails inside it."""
    t0 = time.time()
    del ERRORS[:]
    mid = core.machine_id()
    record, spaces = None, None
    try:
        machines, spaces = core.load()
        record = machines.get(mid)
        if record is None:
            note("spaces", "no machine %s in the spaces map" % mid)
    except Exception as e:
        note("spaces", "%s" % e)

    table = guard("agents", agent_table) or {}
    got = {}
    # Every reader at once. The process list is one of them rather than a step
    # before them: on a busy machine `ps -A` is a second or two, and the two
    # readers that need it can wait for it while the other eight get on.
    with futures.ThreadPoolExecutor(max_workers=12) as ex:
        procs = ex.submit(guard, "processes", ps_rows, set(table))
        jobs = {
            "machine": lambda: machine_block(mid, record),
            "tailscale": tailscale_block,
            "compute": lambda: compute_block(procs.result() or {}),
            "storage": lambda: storage_block((record or {}).get("roots")),
            "agents": agents_block,
            "sessions": lambda: sessions_block((procs.result() or {}).get("agents") or []),
            "inference": inference_block,
            "backends": lambda: probe_versions(BACKENDS),
            "spaces": lambda: spaces_block(record, spaces),
            "tools": lambda: probe_versions(TOOLS),
            "setup": lambda: setup_block(record),
            "installed": installed_block,
            "network": network_block,
            "backups": backups_block,
            "security": security_block,
            # Glyph Rig's machine tabs (macs.py): power, traffic and ports, displays and sound, settings.
            "power": macs.power_block,
            "traffic": macs.traffic_block,
            "ports": macs.ports_block,
            "displays": macs.displays_block,
            "audio": macs.audio_block,
            "knobs": macs.knobs_block,
        }
        running = dict((ex.submit(guard, name, fn), name) for name, fn in jobs.items())
        for f in futures.as_completed(running):
            got[running[f]] = f.result()
    rep = {"schema": SCHEMA,
           "taken": stamp(time.time()),
           "took_ms": None}
    # Every reader in `jobs` lands in the report, except the ones only used below (tools). A block left
    # off a hand-kept list here was read and dropped (security, 2026-11-27).
    for name in [n for n in jobs if n != "tools"]:
        rep[name] = got.get(name)
    # Derived from two blocks that already answered, so it is worked out after
    # them rather than being a reader of its own: it reads nothing and costs
    # no time. Guarded all the same, so a bug here is a line in `errors`.
    rep["capabilities"] = guard("capabilities", capabilities,
                                (got.get("setup") or {}).get("checks"),
                                got.get("spaces"), got.get("agents"),
                                rep["taken"]) or []
    # What the machine's template asks for, against what the knobs read: drift, never a change.
    rep["template"] = guard("template", macs.template_block, mid, os.path.join(rig_dir(), "templates"),
                            (got.get("knobs") or {}).get("values") or {},
                            bool((got.get("power") or {}).get("has_battery")))
    if not rep.get("machine"):
        rep["machine"] = {"id": mid}
    if account_tag_given and rep.get("machine"):
        rep["machine"]["account_tag"] = account_tag_given
    rep["config"] = guard("config", config_map, rep, got.get("tools")) or {}
    save_cache()
    rep["took_ms"] = int((time.time() - t0) * 1000)
    rep["errors"] = list(ERRORS)
    return rep


# --- reading what every machine wrote ---------------------------------------

def load_reports():
    d = os.path.join(rig_dir(), "machines")
    out = {}
    if not os.path.isdir(d):
        return out
    for n in sorted(os.listdir(d)):
        if not n.endswith(".json"):
            continue
        rep = read_json(os.path.join(d, n))
        if rep:
            out[((rep.get("machine") or {}).get("id")) or n[:-5]] = rep
    return out


def write_report(rep):
    """One file per machine, plus a line of history. Written in place, since a
    machine with a few gigabytes free has no room for a second copy."""
    mid = (rep.get("machine") or {}).get("id") or core.machine_id()
    base = rig_dir()
    mdir, hdir = os.path.join(base, "machines"), os.path.join(base, "history")
    os.makedirs(mdir, exist_ok=True)
    os.makedirs(hdir, exist_ok=True)
    path = os.path.join(mdir, "%s.json" % mid)
    with open(path, "w") as f:
        json.dump(rep, f, indent=2)
        f.write("\n")
    hist = os.path.join(hdir, "%s.%s.jsonl" % (time.strftime("%Y-%m"), mid))
    with open(hist, "a") as f:
        f.write(json.dumps(history_line(rep)) + "\n")
    return path, hist


def history_line(rep):
    """One line a trend can be drawn from later, not the whole report again."""
    c, s = rep.get("compute") or {}, rep.get("storage") or {}
    vols = dict((v["mount"], v.get("free_bytes")) for v in (s.get("volumes") or []))
    return {"at": rep.get("taken"), "took_ms": rep.get("took_ms"),
            "uptime_s": (rep.get("machine") or {}).get("uptime_s"),
            "memory_free_bytes": c.get("memory_free_bytes"),
            "memory_pressure_percent": c.get("memory_pressure_percent"),
            "busy_percent": c.get("busy_percent"), "load": (c.get("load") or [None])[0],
            "free_bytes": vols,
            "live": len(((rep.get("sessions") or {}).get("live")) or []),
            "wifi_rate_mbps": ((rep.get("network") or {}).get("wifi") or {}).get("rate_mbps"),
            "wifi_signal_dbm": ((rep.get("network") or {}).get("wifi") or {}).get("signal_dbm"),
            "errors": len(rep.get("errors") or [])}


def age_s(iso):
    """Seconds since a reading, or None when there is none to read."""
    if not iso:
        return None
    try:
        then = time.mktime(time.strptime(iso[:19], "%Y-%m-%dT%H:%M:%S"))
    except Exception:
        return None
    return max(0, int(time.time() - then))


def age(iso):
    """How long ago a reading was taken, in words."""
    if not iso:
        return "none"
    s = age_s(iso)
    if s is None:
        return "?"
    if s < 90:
        return "just now"
    for n, unit in ((86400, "d"), (3600, "h"), (60, "m")):
        if s >= n:
            return "%d%s" % (s // n, unit)
    return "%ds" % s


def gb(n):
    if not n:
        return "-"
    return "%.0fG" % (n / 1e9) if n < 1e12 else "%.1fT" % (n / 1e12)


# A reading this new is evidence the machine was there when it was taken, and
# nothing in the roster outweighs it.
UP_FRESH_S = float(os.environ.get("GLYPH_FLEET_FRESH_S") or 300)


def up_verdict(rep, net, answered=False):
    """(up, why): whether a machine is reachable, and on what evidence.

    A roster flag is the weakest evidence there is. `tailscale status --json`
    has reported a machine Online false while an ssh session to its tailnet
    address was open, it had just written a full report and nine agents were
    running on it: a direct LAN path with no recent control-plane handshake
    leaves the flag stale. So the flag is believed only where there is nothing
    better, and a machine that just answered is up whatever it says.

    `why` is filled only where the conclusion and the flag disagree, so a
    reader is never left to pick between two answers on one row, and the
    disagreement is said out loud rather than resolved silently.
    """
    net = net or {}
    flag = bool(net.get("online"))
    if answered:
        return True, None if flag else "roster says offline; it answered this run"
    if net.get("self"):
        return True, None if flag else "roster says offline; it is the machine asking"
    seconds = age_s((rep or {}).get("taken"))
    if seconds is not None and seconds <= UP_FRESH_S:
        seen = age(rep.get("taken"))
        return True, (None if flag else "roster says offline; it wrote a reading %s"
                      % (seen if seen == "just now" else "%s ago" % seen))
    return flag, None


# --- commands ---------------------------------------------------------------

def cmd_report(args):
    rep = collect(getattr(args, "account_tag", None))
    if args.json:
        print(json.dumps(rep, indent=2))
        return 0
    try:
        path, hist = write_report(rep)
    except Exception as e:
        print("glyph fleet: could not write the report: %s" % e)
        print("set GLYPH_RIG to a folder you can write to (now %s)" % rig_dir())
        return 2
    m, s = rep.get("machine") or {}, rep.get("storage") or {}
    live = len(((rep.get("sessions") or {}).get("live")) or [])
    agents = [a for a in (rep.get("agents") or []) if a.get("installed")]
    vols = len(s.get("volumes") or [])
    print("%s  %s  %d volume%s, %d agents, %d live, %d ms"
          % (m.get("id"), m.get("name"), vols, "" if vols == 1 else "s", len(agents),
             live, rep.get("took_ms") or 0))
    print("  %s" % tilde(path))
    print("  %s" % tilde(hist))
    setup = rep.get("setup") or {}
    bad = [c for c in worst_first(setup.get("checks")) if c["state"] != "ok"]
    if setup and not bad:
        print("  setup    ready, %d checks" % len(setup.get("checks") or []))
    elif setup:
        print("  setup    not ready: %s  (glyph fleet setup)"
              % ", ".join("%s %s" % (c["id"], c["state"]) for c in bad))
    got = auth_line(rep.get("agents"))
    if got:
        print("  auth     %s" % got)
    got = can_line(rep.get("capabilities"))
    if got:
        print("  can      %s" % got)
    got = have_line(rep.get("installed"))
    if got:
        print("  have     %s" % got)
    for w in s.get("warnings") or []:
        print("  warning  %s" % w)
    for e in rep.get("errors") or []:
        print("  missed   %s: %s" % (e["what"], e["why"]))
    return 0


def ssh_config_hosts():
    """Each Host in ~/.ssh/config, with the address it dials."""
    cfg = os.path.expanduser(os.environ.get("GLYPH_SSH_CONFIG") or "~/.ssh/config")
    out, aliases = {}, []
    if not os.path.exists(cfg):
        return out
    with open(cfg) as f:
        for line in f:
            words = line.replace("=", " ").split()
            if len(words) < 2:
                continue
            if words[0].lower() == "host":
                aliases = [h for h in words[1:] if "*" not in h and "?" not in h]
                for a in aliases:
                    out.setdefault(a, a)
            elif words[0].lower() == "hostname":
                for a in aliases:
                    out[a] = words[1]
    return out


def known_hosts():
    kh = os.path.expanduser(os.environ.get("GLYPH_KNOWN_HOSTS") or "~/.ssh/known_hosts")
    names = set()
    if not os.path.exists(kh):
        return names
    with open(kh) as f:
        for line in f:
            for n in (line.split() or [""])[0].split(","):
                names.add(re.sub(r"\[|\]:\d+", "", n).rstrip("."))
    return names


def ssh_target(mid, record, net):
    """Something ssh can dial for a machine.

    The order is the one `glyph hosts` already follows: an ssh config entry
    wins, then a name ssh has a key for, then the tailnet name. A name that is
    in neither stops on the host key question, and under BatchMode that is a
    refusal rather than a prompt. An entry is matched on its address too, so a
    `Host laptop` that dials this machine's tailnet name or address is found
    and brings its own user with it.
    """
    short = mid.split(".")[0]
    net = net or {}
    addresses = set(x for x in (net.get("dns"), net.get("ip"), short) if x)
    for alias, address in sorted(ssh_config_hosts().items()):
        if alias == short or address.rstrip(".") in addresses:
            return alias
    user = (record or {}).get("user")
    trusted = known_hosts()
    for name in (short, net.get("dns"), net.get("ip")):
        if name and name in trusted:
            return "%s@%s" % (user, name) if user else name
    name = net.get("dns") or short
    return "%s@%s" % (user, name) if user else name


def why_no_answer(got):
    """Why a machine did not answer, in the words of whoever can fix it.

    A new Mac is on the tailnet and refuses ssh, because Remote Login is off
    and nothing on the network can turn it on. "no answer over ssh" sends
    someone hunting for a key or a PATH; the first machine this was tried on
    needed one switch in System Settings. The same applies to a key that was
    never trusted and to a collector that was never installed: each has one
    obvious next step and none of them is a mystery.
    """
    line = (got or "").strip().splitlines()[-1][:160] if (got or "").strip() else ""
    low = line.lower()
    if not line:
        return "no answer over ssh"
    if "operation timed out" in low or "connection refused" in low or "port 22" in low:
        return ("ssh is not answering, so Remote Login is probably off: "
                "System Settings, General, Sharing, Remote Login")
    if "permission denied" in low or "publickey" in low:
        return "ssh refused the key: copy one over with ssh-copy-id, then try again"
    if "host key verification" in low or "known_hosts" in low:
        return "the host key is not trusted yet: ssh to it once by hand to accept it"
    if "could not resolve" in low or "name or service" in low:
        return "the name does not resolve: check it is on the tailnet"
    if "no such file" in low or "command not found" in low:
        return "the collector is not installed there: run install.sh from its own clone"
    return line


def probe_live(ids, machines, net):
    """Ask every reachable machine for a fresh report, all at once."""
    mine = core.machine_id()
    out = {}

    def ask(mid):
        if mid == mine:
            return collect()      # no ssh to oneself
        target = ssh_target(mid, machines.get(mid), net.get(mid))
        # The path is spelled out because ~/.local/bin is not on a
        # non-interactive PATH, and generous because a machine in the middle of
        # a build can take twenty seconds just to open the session.
        got = run(["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=5", target,
                   "~/.local/bin/glyph-fleet report --json"], timeout=45)
        # A login shell may print a banner before the report; take the object
        # and leave the rest, and say so plainly when there is no object at all.
        if not got or "{" not in got:
            note("ssh %s" % mid, why_no_answer(got))
            return None
        return json.loads(got[got.index("{"):])

    with futures.ThreadPoolExecutor(max_workers=max(1, len(ids))) as ex:
        jobs = dict((ex.submit(ask, mid), mid) for mid in ids)
        for f in futures.as_completed(jobs):
            mid = jobs[f]
            try:
                rep = f.result()
            except Exception as e:
                rep = None
                print("  %-16s no answer: %s" % (mid, str(e)[:60]))
            if rep:
                out[mid] = rep
                try:
                    write_report(rep)
                except Exception as e:
                    print("  %-16s read but not saved: %s" % (mid, e))
            elif mid not in out:
                print("  %-16s no answer over ssh" % mid)
    return out


def fold_roster(net, machines, reps):
    """Fold a tailnet node onto the machine it is, when the names differ.

    A tailnet name is renamed freely and a machine's key in the map is not.
    When a Mac is renamed to `laptop-16in-m2-16gb-01`, its node and
    its own readings stopped joining: every Mac appeared twice, once as a
    node that had never reported and once as a machine that was never up, and
    the machine running the command called itself down.

    A node folds onto a known id when the map says so (`"tailnet": "<name>"`),
    or when the known id is the front of the node's name at a hyphen. Two ids
    that are both the front of one name cannot be the same length, so the
    longest is the more specific and wins: `air-2-m5-01` is `air-2`, not
    `air`. A node nothing claims keeps its own name and shows as itself.
    """
    known = set(machines) | set(reps)
    said = {}
    for k, v in (machines or {}).items():
        if isinstance(v, dict) and v.get("tailnet"):
            said[core.token(v["tailnet"])] = k
    out = {}
    for nid, row in (net or {}).items():
        if nid in known:
            out[nid] = row
            continue
        if nid in said:
            out[said[nid]] = row
            continue
        hits = [k for k in known if nid.startswith(k + "-")]
        out[max(hits, key=len) if hits else nid] = row
    return out


def cmd_speed(args):
    """Test this machine's internet speed with macOS's own networkQuality and
    keep the result as a line of history, so a trend can be drawn from it."""
    out = run(["networkQuality", "-c", "-s"], timeout=90, strict=True)
    try:
        nq = json.loads(out or "")
    except Exception:
        print("glyph fleet: networkQuality gave no result (macOS 12 or later, and a network)")
        return 1
    wifi = guard("network", network_block) or {}
    line = speed_line(nq, wifi.get("wifi"), stamp(time.time()))
    if args.json:
        print(json.dumps(line, indent=2))
        return 0
    path = speed_file(core.machine_id())
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "a") as f:
        f.write(json.dumps(line) + "\n")
    print("down %s Mb/s, up %s Mb/s, %s ms  %s"
          % (line["down_mbps"], line["up_mbps"], line["rtt_ms"], tilde(path)))
    return 0


def human_bytes(n):
    """1536 -> "1.5 KB", decimal units as Finder shows them."""
    for unit in ("B", "KB", "MB", "GB", "TB"):
        if abs(n) < 1000 or unit == "TB":
            return ("%d %s" if unit == "B" else "%.1f %s") % (n, unit)
        n /= 1000.0


def du_entries(lines):
    """`du -sk` output lines ("<kb>\t<path>") as [{name, bytes}], biggest first."""
    out = []
    for line in (lines or "").splitlines():
        kb, _, path = line.partition("\t")
        if kb.strip().isdigit() and path:
            out.append({"name": os.path.basename(path.rstrip("/")) or path, "bytes": int(kb) * 1024})
    return sorted(out, key=lambda e: -e["bytes"])


def cmd_du(args):
    """What fills a folder or a drive: each entry at its top, sized, biggest first. Read only.

    Each entry is sized by its own `du -skx` (one file system, so a mount inside is not counted twice),
    all at once, each under the same time limit. An entry still being counted when the limit comes is
    kept with `partial: true` and the size it reached is not known, so it is reported as None.
    """
    root = os.path.abspath(os.path.expanduser(args.path))
    try:
        names = sorted(os.listdir(root))
    except OSError as e:
        print(json.dumps({"path": root, "error": str(e)}) if args.json else "glyph fleet: %s" % e)
        return 1
    if not args.hidden:
        names = [n for n in names if not n.startswith(".")]
    t0 = time.time()

    def size(name):
        out = run(["du", "-skx", os.path.join(root, name)], timeout=args.limit)
        got = du_entries(out)
        return {"name": name, "bytes": got[0]["bytes"] if got else None, "partial": not got,
                "dir": os.path.isdir(os.path.join(root, name))}
    with futures.ThreadPoolExecutor(max_workers=8) as ex:
        entries = list(ex.map(size, names))
    entries.sort(key=lambda e: -(e["bytes"] or -1))
    st = os.statvfs(root)
    rep = {"path": root, "taken": stamp(time.time()), "took_ms": int((time.time() - t0) * 1000),
           "total_bytes": st.f_blocks * st.f_frsize, "free_bytes": st.f_bavail * st.f_frsize,
           "entries": entries[: args.top]}
    if args.json:
        print(json.dumps(rep, indent=2))
        return 0
    for e in rep["entries"]:
        print("%10s  %s%s" % (human_bytes(e["bytes"]) if e["bytes"] is not None else "?", e["name"],
                              "/" if e["dir"] else ""))
    return 0


# Caches that rebuild themselves: the only things `clean` may empty. Each is a folder under the home
# folder; its contents go, the folder stays. Anything else, however large, is never touched here: user
# data is moved by a person, never cleaned by a tool. (id, path, what it is, a process that means "busy")
CACHES = (
    ("npm", "~/.npm/_cacache", "npm's download cache", "npm"),
    ("npx", "~/.npm/_npx", "npx's installed tools", "npx"),
    ("uv", "~/.cache/uv", "uv's package cache", "uv"),
    ("pip", "~/Library/Caches/pip", "pip's download cache", "pip"),
    # Only the downloads: the rest of Homebrew's cache holds its api/ index (cask_names.txt), which the
    # apps reader needs; emptying the whole folder on 2026-11-29 left "casks: no cask index" behind.
    ("homebrew", "~/Library/Caches/Homebrew/downloads", "Homebrew's downloads", "brew"),
    ("yarn", "~/Library/Caches/Yarn", "Yarn's package cache", "yarn"),
    ("go-build", "~/Library/Caches/go-build", "Go's build cache", "go"),
    ("node-gyp", "~/Library/Caches/node-gyp", "node-gyp's headers", "node-gyp"),
    ("electron", "~/Library/Caches/electron", "Electron's downloads", None),
    ("playwright", "~/Library/Caches/ms-playwright", "Playwright's browsers", "playwright"),
    ("puppeteer", "~/.cache/puppeteer", "Puppeteer's browsers", None),
    ("hf-xet", "~/.cache/huggingface/xet", "Hugging Face's chunk cache (models stay)", None),
    ("xcode-derived", "~/Library/Developer/Xcode/DerivedData", "Xcode's build products", "xcodebuild"),
    ("simulator-caches", "~/Library/Developer/CoreSimulator/Caches", "the Simulator's caches", "simctl"),
)


def busy(proc):
    """True when a process named `proc` runs now: its cache is in use and is left alone."""
    return bool(proc) and bool(run(["pgrep", "-x", proc], timeout=5).strip())


def cmd_clean(args):
    """The caches that rebuild themselves, sized; with --apply, the named ones emptied.

    Only ids from CACHES are accepted, so whatever asks (a person, an app, a model) can never name a path.
    A cache whose tool is running is skipped. Without --apply nothing changes."""
    known = {c[0]: c for c in CACHES}
    want = [i for i in (args.apply or "").split(",") if i]
    bad = [i for i in want if i not in known]
    if bad:
        print(json.dumps({"error": "not a cache: %s" % ", ".join(bad)}) if args.json else "glyph fleet: not a cache: %s" % ", ".join(bad))
        return 2
    out = []
    for cid, path, what, proc in CACHES:
        full = os.path.expanduser(path)
        if not os.path.isdir(full) or os.path.islink(full):
            continue
        got = du_entries(run(["du", "-skx", full], timeout=60))
        size = got[0]["bytes"] if got else None
        row = {"id": cid, "path": path, "what": what, "bytes": size, "busy": busy(proc)}
        if cid in want:
            if row["busy"]:
                row["skipped"] = "%s is running" % proc
            else:
                for name in os.listdir(full):
                    p = os.path.join(full, name)
                    try:
                        if os.path.isdir(p) and not os.path.islink(p):
                            shutil.rmtree(p, ignore_errors=True)
                        else:
                            os.unlink(p)
                    except OSError:
                        pass
                left = du_entries(run(["du", "-skx", full], timeout=60))
                row["freed"] = max(0, (size or 0) - (left[0]["bytes"] if left else 0))
        out.append(row)
    out.sort(key=lambda r: -(r["bytes"] or 0))
    rep = {"taken": stamp(time.time()), "applied": want, "caches": out,
           "total_bytes": sum(r["bytes"] or 0 for r in out), "freed_bytes": sum(r.get("freed", 0) for r in out)}
    if args.json:
        print(json.dumps(rep, indent=2))
        return 0
    for r in out:
        print("%10s  %-18s %s%s" % (human_bytes(r["bytes"] or 0), r["id"], r["what"],
                                    "  (busy)" if r["busy"] else "  freed %s" % human_bytes(r["freed"]) if "freed" in r else ""))
    return 0


def cmd_status(args):
    net = guard("tailscale", tailnet) or {}
    try:
        machines, _ = core.load()
    except Exception:
        machines = {}
    reps = load_reports()
    net = fold_roster(net, machines, reps)
    ids = sorted(set(list(reps) + list(net) + list(machines)))
    if args.machine:
        ids = [m for m in ids if m == args.machine]
        if not ids:
            print("unknown machine: %s" % args.machine)
            return 2
    answered = set()
    if args.live:
        # Every Mac, flag or no flag. Skipping the ones the roster calls
        # offline and then reporting them down on the strength of that same
        # flag is circular: the probe is the evidence that settles it, and it
        # costs one connect timeout, in parallel, to ask a machine that is
        # genuinely off.
        mac = [m for m in ids if (net.get(m) or {}).get("os") in (None, "macOS")]
        print("asking %d machines..." % len(mac))
        fresh = probe_live(mac, machines, net)
        answered = set(fresh)
        reps.update(fresh)
    if args.machine and len(ids) == 1:
        return show_machine(ids[0], reps.get(ids[0]), net.get(ids[0]),
                            machines.get(ids[0]), ids[0] in answered)
    if not reps and not net:
        print("no readings in %s and no tailnet." % tilde(rig_dir()))
        print("run: glyph fleet report")
        return 1

    up = dict((mid, up_verdict(reps.get(mid), net.get(mid), mid in answered))
              for mid in ids)

    def sort_key(mid):
        return (not up[mid][0], age(((reps.get(mid) or {}).get("taken"))) == "none", mid)

    # Wide enough for the longest id, the way the diff table already is. A
    # fixed 16 truncated a 28-character tailnet name to something that read as
    # another machine's id with a collision suffix on it, which is two
    # different machines looking identical in the one column that names them.
    w = max(16, max(len(m) for m in ids))
    print("%-*s %-5s %-4s %-9s %-12s %-6s %-11s %-12s %-5s %s"
          % (w, "MACHINE", "ROLE", "UP", "READING", "CHIP", "CORES", "FREE MEM",
             "BOOT DISK", "LIVE", "SETUP"))
    for mid in sorted(ids, key=sort_key):
        rep, n = reps.get(mid) or {}, net.get(mid) or {}
        m = rep.get("machine") or {}
        c = rep.get("compute") or {}
        cores = c.get("cores") or {}
        boot = next((v for v in ((rep.get("storage") or {}).get("volumes") or [])
                     if v.get("role") == "boot"), {})
        mem = "-"
        if c.get("memory_bytes"):
            mem = "%s of %s" % (gb(c.get("memory_free_bytes")), gb(c["memory_bytes"]))
        disk = "-"
        if boot.get("total_bytes"):
            disk = "%d%% of %s" % (boot["used_percent"], gb(boot["total_bytes"]))
        live = (rep.get("sessions") or {}).get("live")
        print("%-*s %-5s %-4s %-9s %-12s %-6s %-11s %-12s %-5s %s"
              % (w, mid,
                 (m.get("role") or (machines.get(mid) or {}).get("role") or "-")[:5],
                 "yes" if up[mid][0] else "no",
                 age(rep.get("taken")),
                 (m.get("chip") or n.get("os") or "-")[:12],
                 "%s+%s" % (cores.get("performance") or "-", cores.get("efficiency") or "-")
                 if cores.get("total") else "-",
                 mem, disk, len(live) if live is not None else "-",
                 setup_mark(rep, n)))
    for mid in sorted(ids):
        # Installed is not usable, and this column is the difference. A row
        # read off a machine's own ssh probe says so, because an answer that
        # does not name the session it is about is a new wrong answer.
        got = auth_line((reps.get(mid) or {}).get("agents"))
        if got:
            print("auth     %-*s %s" % (w, mid, got))
    for mid in sorted(ids):
        got = can_line((reps.get(mid) or {}).get("capabilities"))
        if got:
            print("can      %-*s %s" % (w, mid, got))
    for mid in sorted(ids):
        # The conclusion is in the column; the evidence it was reached on
        # belongs where a reader can get at it rather than nowhere.
        if up[mid][1]:
            print("reach    %-*s %s" % (w, mid, up[mid][1]))
    for mid in sorted(ids):
        # Online is not the same as able to do the work, and the row above
        # cannot tell them apart, so every check that is not ok gets a line.
        for c in worst_first(((reps.get(mid) or {}).get("setup") or {}).get("checks")):
            if c["state"] != "ok":
                print("setup    %-*s %-22s %s" % (w, mid, c["id"], c["state"]))
    for mid in sorted(ids):
        for warn in ((reps.get(mid) or {}).get("storage") or {}).get("warnings") or []:
            print("warning  %-*s %s" % (w, mid, warn))
    for mid in sorted(ids):
        n = net.get(mid) or {}
        # Only where the verdict is down too. A machine the roster calls
        # offline that answered a minute ago already has its `reach` line, and
        # a `last seen` beside it would be the contradiction over again.
        if not up[mid][0] and n.get("last_seen"):
            seen = age(n["last_seen"])
            print("offline  %-*s last seen %s" % (w, mid, seen if seen == "just now" else seen + " ago"))
    print("")
    print("%d machines, %d up, readings from %s"
          % (len(ids), sum(1 for m in ids if up[m][0]), tilde(rig_dir())))
    print("glyph fleet status --live    ask every reachable machine now")
    print("glyph fleet status --machine <id>    one machine in full")
    print("glyph fleet setup    what each machine still needs before it can work")
    return 0


def show_machine(mid, rep, net, record, answered=False):
    if not rep:
        print("%s  no reading in %s" % (mid, tilde(rig_dir())))
        if net:
            print("  tailscale  %s, %s" % (net.get("os") or "?",
                                           "online" if net.get("online") else "offline"))
        print("  run: glyph fleet status --machine %s --live" % mid)
        return 1
    m, c = rep.get("machine") or {}, rep.get("compute") or {}
    print("%s  %s" % (m.get("name") or mid, m.get("id")))
    print("  model      %s  %s  %s" % (m.get("marketing") or "-", m.get("model") or "-",
                                       m.get("chip") or "-"))
    print("  macos      %s (%s)" % (m.get("macos") or "-", m.get("build") or "-"))
    print("  role       %s, tag %s, profiles %s" % (m.get("role") or "-", m.get("tag") or "-",
                                                    ",".join(m.get("profiles") or []) or "-"))
    print("  uptime     %s, read %s" % (age(stamp(time.time() - (m.get("uptime_s") or 0))),
                                        age(rep.get("taken"))))
    reach, why = up_verdict(rep, net, answered)
    print("  reach      %s%s" % ("up" if reach else "down", "  (%s)" % why if why else ""))
    if net:
        print("  tailscale  %s  %s  %s" % (net.get("dns") or "-", net.get("ip") or "-",
                                           "online" if net.get("online") else "offline"))
    cores = c.get("cores") or {}
    print("  compute    %s cores (%s performance, %s efficiency), %s gpu, load %s, busy %s%%"
          % (cores.get("total"), cores.get("performance"), cores.get("efficiency"),
             c.get("gpu_cores"), (c.get("load") or ["-"])[0], c.get("busy_percent")))
    print("  memory     %s free of %s, pressure %s%%, swap %s"
          % (gb(c.get("memory_free_bytes")), gb(c.get("memory_bytes")),
             c.get("memory_pressure_percent"), gb(c.get("swap_used_bytes")) ))
    b = c.get("battery")
    if b:
        print("  battery    %s%%, %s, %s cycles" % (b.get("percent"), b.get("state"),
                                                    b.get("cycles")))
    print("")
    print("  %-28s %-9s %-7s %-8s %s" % ("VOLUME", "KIND", "ROLE", "FREE", "USED"))
    for v in ((rep.get("storage") or {}).get("volumes") or []):
        print("  %-28s %-9s %-7s %-8s %s%%" % (v["mount"][:28], v.get("kind") or "-",
                                               v.get("role") or "-", gb(v.get("free_bytes")),
                                               v.get("used_percent")))
    print("")
    # AUTH beside ACCOUNT, and the two say different things: the account is the
    # login that is configured, and auth is whether it can be used right now.
    print("  %-14s %-10s %-6s %-20s %s"
          % ("AGENT", "VERSION", "AUTH", "ACCOUNT", "USAGE"))
    for a in rep.get("agents") or []:
        if not a.get("installed"):
            continue
        acc = a.get("account") or {}
        who = acc.get("label") or acc.get("name") or acc.get("mode") or "-"
        u = a.get("usage") or {}
        w5 = (u.get("window_5h") or {}).get("percent")
        use = "%s%% of the 5h window" % w5 if w5 is not None else (u.get("source") or "-")
        print("  %-14s %-10s %-6s %-20s %s"
              % (a["id"], a.get("version") or "?",
                 (a.get("auth") or {}).get("state") or "-", who, use))
    live = (rep.get("sessions") or {}).get("live") or []
    print("")
    for s in live:
        print("  live  %-46s %-7s %s" % ((s.get("name") or s.get("agent") or "?")[:46],
                                         s.get("pid"), s.get("cwd") or "-"))
    if not live:
        print("  no agent sessions running")
    got = have_line(rep.get("installed"))
    if got:
        print("")
        print("  have    %s  (glyph rig apps for what is missing)" % got)
    inf = (rep.get("inference") or {}).get("ollama") or {}
    if inf.get("running"):
        print("")
        print("  ollama  %s" % ", ".join(m["name"] for m in (inf.get("models") or [])[:8]))
    setup = rep.get("setup") or {}
    if setup:
        print("")
        print("  setup      %s" % ("ready" if setup.get("ready")
                                   else "not ready"))
        for c in worst_first(setup.get("checks")):
            print("  %-8s %-22s %s" % (c["state"], c["id"], (c.get("detail") or "")[:90]))
        show_capabilities(rep.get("capabilities"), "  ")
        show_human(setup.get("checks"), "  ", mid)
    for w in ((rep.get("storage") or {}).get("warnings") or []):
        print("  warning  %s" % w)
    for e in rep.get("errors") or []:
        print("  missed   %s: %s" % (e["what"], e["why"]))
    return 0


def show_auth(agents, pad=""):
    """Whether each agent can be used right now, and what proved it.

    Apart from the checks because it is a different question, and under the
    ids the capability table uses, so an `auth.agy` in a `from` leads here
    rather than nowhere. ASKED is a column and not a footnote: an agent whose
    credential is in the login keychain cannot authenticate over ssh at all,
    so a row read off an ssh run is that session's answer and not the
    machine's.
    """
    rows = [(a["id"], a["auth"]) for a in (agents or []) if a.get("auth")]
    if not rows:
        return
    print("")
    print("%s%-14s %-8s %-6s %-9s %s"
          % (pad, "AGENT", "AUTH", "ASKED", "PROVEN", "DETAIL"))
    for aid, auth in rows:
        print("%s%-14s %-8s %-6s %-9s %s"
              % (pad, aid, auth.get("state") or "?", auth.get("session") or "?",
                 age(auth.get("at")), (auth.get("detail") or "")[:76]))
    if any(a.get("session") == "ssh" for _, a in rows):
        print("%sasked over ssh, so these answer for that session: an agent whose "
              "credential is in the login" % pad)
        print("%skeychain cannot authenticate there at all, and the person at that "
              "keyboard may be signed in" % pad)


def show_capabilities(caps, pad=""):
    """What the machine can take, which checks said so, and when.

    Every capability is a row, a `no` included: the day somebody signs into
    Xcode, three failures clear at once, and a list that printed only the
    `yes` rows could not say that it happened. Nothing a check already said is
    repeated; the ids in FROM are where a `no` leads back to.
    """
    if not caps:
        return
    print("")
    print("%s%-14s %-8s %-9s %s" % (pad, "CAPABILITY", "CAN", "PROVEN", "FROM"))
    for c in caps:
        print("%s%-14s %-8s %-9s %s" % (pad, c["id"], c["can"], age(c.get("at")),
                                        ", ".join(c.get("from") or [])))


def show_human(checks, pad="", where="that machine"):
    """The clicks nobody here can do, kept apart from everything else.

    Separate on purpose. The three permissions cannot be granted from a
    shell, so naming the exact clicks is the whole of what this can do about
    them, and printing them among the automatable fixes would read as though
    something had been handled.
    """
    human = [c for c in worst_first(checks)
             if c.get("human") and c["state"] != "ok"]
    if not human:
        return
    print("")
    print("%sonly a person can do these, at the keyboard of %s:" % (pad, where))
    for c in human:
        print("%s  %-22s %s" % (pad, c["id"], c["human"]))


def config_diff(reps):
    """Rows for the config keys that are not the same on every machine.

    Each row is (key, {machine: value}, the odd machine out or None).
    """
    ids = sorted(reps)
    rows = []
    keys = set()
    for rep in reps.values():
        keys |= set((rep.get("config") or {}).keys())
    for key in sorted(keys):
        vals = dict((mid, (reps[mid].get("config") or {}).get(key)) for mid in ids)
        if len(set(vals.values())) == 1:
            continue
        odd = None
        counted = {}
        for mid, v in vals.items():
            counted.setdefault(v, []).append(mid)
        alone = [mids for mids in counted.values() if len(mids) == 1]
        if len(counted) == 2 and len(alone) == 1 and len(ids) > 2:
            odd = alone[0][0]
        elif len(ids) == 2:
            odd = next((mid for mid, v in vals.items() if v is None), None)
            odd = next(m for m in ids if m != odd) if odd else None
        rows.append((key, vals, odd))
    return rows


def cmd_diff(args):
    reps = load_reports()
    if len(reps) < 2:
        print("%d machine reading in %s. two is the fewest a diff can use."
              % (len(reps), tilde(rig_dir())))
        print("run glyph fleet report on the other machine, or: glyph fleet status --live")
        return 1
    ids = sorted(reps)
    rows = config_diff(reps)
    w = max(20, max(len(m) for m in ids) + 2)
    print("%-38s %s" % ("KEY", "".join("%-*s" % (w, m) for m in ids)))
    for key, vals, odd in rows:
        line = "%-38s %s" % (key[:38], "".join("%-*s" % (w, (vals[m] or "-")[:w - 1])
                                               for m in ids))
        print("%s%s" % (line, "  only %s" % odd if odd and sum(
            1 for v in vals.values() if v) == 1 else ("  %s differs" % odd if odd else "")))
    print("")
    print("%d of %d keys differ across %d machines"
          % (len(rows), len(set().union(*[set((r.get("config") or {}).keys())
                                          for r in reps.values()])), len(ids)))
    return 0


def cmd_setup(args):
    """What each machine still needs before it can take work.

    Reads the last report rather than asking: `glyph fleet report` on the
    machine, or `glyph fleet status --live`, is what refreshes one. Worst
    first, and the clicks a person has to do are kept apart from the rest.
    """
    reps = load_reports()
    if args.machine:
        reps = dict((k, v) for k, v in reps.items() if k == args.machine)
        if not reps:
            print("no reading for %s in %s" % (args.machine, tilde(rig_dir())))
            print("run: glyph fleet status --machine %s --live" % args.machine)
            return 2
    with_setup = dict((k, v) for k, v in reps.items() if v.get("setup"))
    if not with_setup:
        print("%d machine reading in %s, none of them with a setup block."
              % (len(reps), tilde(rig_dir())))
        print("run glyph fleet report on each machine, or: glyph fleet status --live")
        return 1
    for mid in sorted(with_setup):
        setup = with_setup[mid]["setup"]
        checks = worst_first(setup.get("checks"))
        bad = [c for c in checks if c["state"] != "ok"]
        print("%s  %s  read %s" % (mid, "ready" if setup.get("ready")
                                   else "not ready, %d of %d checks"
                                        % (len(bad), len(checks)),
                                   age(with_setup[mid].get("taken"))))
        for c in checks:
            print("  %-8s %-22s %s" % (c["state"], c["id"], c.get("detail") or ""))
            if c["state"] != "ok" and c.get("proof"):
                print("           %-22s proof: %s" % ("", c["proof"]))
            if c["state"] != "ok" and c.get("fix"):
                print("           %-22s fix: %s" % ("", c["fix"]))
        show_auth(with_setup[mid].get("agents"))
        show_capabilities(with_setup[mid].get("capabilities"))
        show_human(checks, "", mid)
        print("")
    return 0 if all(r["setup"].get("ready") for r in with_setup.values()) else 1
