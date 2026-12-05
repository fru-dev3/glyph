// /rig: Glyph Rig's terminal, playing itself in Herdr. Everything it prints is what the glyph command prints
// (glyph.zsh and spaces/glyph_spaces/fleet.py), on made-up machines: laptop, mini, studio.
// Scenes: a session named at launch, the machines side by side, a fleet in its own tabs, usage across agents.
(() => {
  const { $, $$, sleep, still, player } = window.GlyphNight;
  const css = `
.rg{position:absolute;inset:0;display:grid;grid-template-rows:auto auto minmax(0,1fr);color:#D7E0DA;text-align:left;
  font:max(9px,1.55cqw)/1.5 ui-monospace,"SF Mono",SFMono-Regular,Menlo,monospace;
  background:radial-gradient(90% 70% at 85% -10%,rgba(0,128,0,.16),transparent 60%),radial-gradient(60% 50% at 0% 110%,rgba(0,128,0,.08),transparent 70%),#0C110E}
.rg-top{position:relative;display:flex;align-items:center;height:3.1em;padding:0 1.2em;background:linear-gradient(#1A211D,#151B18);border-bottom:1px solid rgba(0,0,0,.5)}
.rg-dots{display:flex;gap:.55em}.rg-dots i{width:.95em;height:.95em;border-radius:50%;background:#FF5F57;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)}
.rg-dots i:nth-child(2){background:#FEBC2E}.rg-dots i:nth-child(3){background:#28C840}
.rg-title{position:absolute;left:14%;right:14%;text-align:center;font:600 1.02em/1 -apple-system,BlinkMacSystemFont,sans-serif;color:#AEB8B1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rg-title b{color:#E8EDE9;font-weight:600}
.rg-top img{margin-left:auto;width:1.7em;height:1.7em;border-radius:.4em}
.rg-tabs{display:flex;gap:.3em;padding:.45em .7em 0;background:#121815;border-bottom:1px solid rgba(255,255,255,.07);overflow:hidden}
.rg-tab{display:flex;align-items:center;gap:.5em;min-width:0;max-width:34%;padding:.45em .9em .55em;border-radius:.6em .6em 0 0;color:#8A968F;font-size:.92em;white-space:nowrap;transition:background .35s,color .35s;animation:rgtab .5s cubic-bezier(.16,1,.3,1) both}
.rg-tab span{overflow:hidden;text-overflow:ellipsis}.rg-tab:first-child{flex:none}
.rg-tab i{flex:none;width:.6em;height:.6em;border-radius:50%;background:var(--c,#6B756F)}
.rg-tab.on{background:#0C110E;color:#F2F5F3;box-shadow:inset 0 2px 0 #3FA34D}
@keyframes rgtab{from{opacity:0;max-width:0;padding-left:0;padding-right:0}}
.rg-body{position:relative;min-height:0;overflow:hidden;padding:1.1em 1.5em}
.rg-scr{display:flex;flex-direction:column;gap:.12em;height:100%;overflow:hidden}
.rg-ln{white-space:pre;min-height:1.5em;animation:lvin .35s cubic-bezier(.16,1,.3,1) both}
.rg-ln.ty{animation:none}
.rg-tb{border-collapse:collapse;margin:.1em 0 .35em}.rg-tb td{padding:.08em 1.4em .08em 0;white-space:pre}
.rg-tb tr{animation:lvin .35s cubic-bezier(.16,1,.3,1) both}.rg-tb.nt td{padding-right:1.2em}
.rg-p{color:#7EE27E}.rg-path{color:#7FA6E8}.rg-d{color:#77837C}.rg-g{color:#7FD08A}.rg-r{color:#E8857A}.rg-w{color:#F2F5F3;font-weight:600}.rg-h{color:#8A968F;font-weight:600}
.rg-cur{display:inline-block;width:.6em;height:1.15em;vertical-align:-.2em;background:#7EE27E;animation:blink 1s steps(1) infinite}
.rg-mark{position:absolute;left:50%;top:50%;translate:-50% -50%;z-index:3;max-width:calc(100% - 1.6em);box-sizing:border-box;padding:1.5em 1.8em 1.3em;border-radius:1.1em;background:rgba(22,30,25,.92);border:1px solid rgba(126,226,126,.25);
  box-shadow:0 2em 4em rgba(0,0,0,.55),0 0 6em rgba(0,128,0,.22);backdrop-filter:blur(10px);transition:opacity .5s,scale .5s cubic-bezier(.16,1,.3,1)}
.rg-mark.off{opacity:0;scale:.92}
.rg-mark .k{font:600 .9em -apple-system,sans-serif;color:#8A968F;margin-bottom:.9em;letter-spacing:.02em}
.rg-mark .row{display:flex;align-items:flex-start}
.rg-mark .t{display:flex;flex-direction:column;align-items:center;gap:.5em;opacity:0;translate:0 .5em;transition:opacity .35s,translate .45s cubic-bezier(.16,1,.3,1)}
.rg-mark .t.on{opacity:1;translate:0 0}
.rg-mark .t b{white-space:nowrap;font-size:1.25em;font-weight:600;color:#F2F5F3;padding:.15em .35em;border-radius:.35em;background:rgba(255,255,255,.06)}
.rg-mark .t:first-child b{color:#B8F27C;background:rgba(126,226,126,.14)}
.rg-mark .t small{font:600 .85em -apple-system,sans-serif;color:#7E8C83;text-transform:uppercase;letter-spacing:.08em}
.rg-mark .s{font-size:1.25em;color:#4E5A53;padding:.15em .1em;opacity:0;transition:opacity .3s}.rg-mark .s.on{opacity:1}
.rg-tui{display:flex;flex-direction:column;height:100%;animation:lvin .4s cubic-bezier(.16,1,.3,1) both}
.rg-tui .rg-scr{flex:1;min-height:0;height:auto}
.rg-tui .rg-ln{overflow:hidden;text-overflow:ellipsis}
.rg-in{flex:none;margin-top:.5em;padding:.45em .8em;border-radius:.5em;border:1px solid rgba(255,255,255,.14);color:#7E8C83}
.rg-in.cx{border-color:rgba(127,166,232,.3)}
.rg .lv-ptr{width:1.9em;height:1.9em}
.rg.fade .rg-body{opacity:0;transition:opacity .5s}
@container (max-width:620px){
  .rg-body{padding:.7em .9em}
  .rg-tab{font-size:1em;max-width:40%}
  .rg-title{font-size:1.05em}
  .rg-tb td{padding-right:1.1em}
  .rg .wide,.rg .more{display:none}
  .rg-mark{padding:1.1em 1em 1em}
  .rg-mark .t b{font-size:1.05em;padding:.15em .2em}
  .rg-mark .s{font-size:1.05em;padding:.15em 0}
  .rg-mark .t small{font-size:.9em;letter-spacing:.04em}
}`;

  // --- what glyph prints, on made-up machines ---
  const D = "2026-12-04";
  // _glyph_compose: label project agent machine date time, joined by a dot
  const mark = (l, p, a, m, t) => [l, p, a, m, D, t].filter(Boolean).join("·");
  const C = { claude: "#E07A4F", codex: "#7EA6F0", zsh: "#6B756F" };
  const pad = (s, n) => String(s).padEnd(n);
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  // A row of columns: [text, width, class]; padding is computed on the plain text, then coloured.
  const cols = (cs) => cs.map(([t, w, c]) => { const s = w ? pad(t, w) : String(t); return c ? `<span class="${c}">${esc(s)}</span>` : esc(s); }).join("");
  const prompt = '<span class="rg-p">laptop</span> <span class="rg-path">~/code/acme-api</span> <span class="rg-d">%</span> ';

  const mount = (host) => {
    if (!$("style#live-rig")) document.head.insertAdjacentHTML("beforeend", `<style id="live-rig">${css}</style>`);
    let live = host.classList.contains("live") ? host : null;
    if (!live) { live = host.appendChild(document.createElement("div")); live.className = "live"; live.style.cssText = "width:100%;height:100%"; }
    live.innerHTML = `<div class="rg" aria-hidden="true">
      <div class="rg-top"><span class="rg-dots"><i></i><i></i><i></i></span><span class="rg-title"></span><img src="/family/rig-tile.svg" alt=""></div>
      <div class="rg-tabs"></div>
      <div class="rg-body"><div class="rg-scr"></div></div>
      <svg class="lv-ptr" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg></div>`;
    const rg = $(".rg", live), title = $(".rg-title", rg), tabs = $(".rg-tabs", rg), body = $(".rg-body", rg), ptr = $(".lv-ptr", rg);
    let scr = $(".rg-scr", rg);

    // --- small tools ---
    const W = player(live);
    let gen = 0, want = null, hold = false;
    const JUMP = {}, STOP = {}; // STOP: the window was taken off the page (the home's stage drops hidden slides)
    const wait = async (ms) => { const g = gen; for (let t = 0; t < ms; t += 120) { await W(Math.min(120, ms - t)); while (hold) await sleep(150); if (!live.isConnected) throw STOP; if (g !== gen) throw JUMP; } };
    const setTitle = (s) => { title.innerHTML = `herdr &nbsp;·&nbsp; <b>${esc(s)}</b>`; };
    const setTabs = (list, on) => {
      tabs.innerHTML = list.map(([a, s], i) => `<span class="rg-tab${i === on ? " on" : ""}" style="--c:${C[a]};animation:none"><i></i><span>${esc(s)}</span></span>`).join("");
      setTitle(list[on][1]);
    };
    const addTab = (a, s) => { tabs.insertAdjacentHTML("beforeend", `<span class="rg-tab" style="--c:${C[a]}"><i></i><span>${esc(s)}</span></span>`); return tabs.lastElementChild; };
    const focus = (t) => { $$(".rg-tab", tabs).forEach((x) => x.classList.toggle("on", x === t)); setTitle($("span", t).textContent); };
    const screen = () => { body.innerHTML = '<div class="rg-scr"></div>'; scr = $(".rg-scr", body); return scr; };
    const ln = (html, el = scr, cls = "") => { el.insertAdjacentHTML("beforeend", `<div class="rg-ln ${cls}">${html || " "}</div>`); return el.lastElementChild; };
    const type = async (cmd) => {
      const l = ln(prompt + '<span class="rg-w"></span><span class="rg-cur"></span>'); l.classList.add("ty");
      const w = $(".rg-w", l); await wait(450);
      for (const ch of cmd) { w.textContent += ch; await wait(38 + Math.random() * 46); }
      await wait(300); $(".rg-cur", l).remove();
    };
    const idle = () => ln(prompt + '<span class="rg-cur"></span>');
    const point = async (el, click = true) => {
      const L = rg.getBoundingClientRect(), b = el.getBoundingClientRect();
      ptr.style.opacity = 1; ptr.style.translate = `${b.left - L.left + Math.min(b.width * .5, 60)}px ${b.top - L.top + b.height * .55}px`; await wait(950);
      if (click) { ptr.animate([{ scale: 1 }, { scale: .8 }, { scale: 1 }], { duration: 220 }); await wait(220); }
    };
    const hide = () => { ptr.style.opacity = 0; };
    // An agent's own screen inside a Herdr tab: its transcript, its input box.
    const tui = (cx) => { body.innerHTML = `<div class="rg-tui"><div class="rg-scr"></div><div class="rg-in${cx ? " cx" : ""}">&gt; <span class="rg-cur"></span></div></div>`; return $(".rg-scr", body); };

    // --- the tabs a working laptop already has ---
    const base = [["zsh", "acme-api"], ["codex", mark("docs", "website", "codex", "laptop", "0911")]];
    const billing = mark("billing", "acme-api", "claude-code", "laptop", "0948");
    // glyph fleet split: the shared mark leaves the agent out; each tab puts its own label in front.
    const fleetMark = mark("split", "acme-api", "", "laptop", "0951");

    // 1. Named: one bare word, and the session is named before the first token.
    const sNamed = async (end) => {
      setTabs(base, 0); screen();
      ln('<span class="rg-d"># one bare word is your label. anything with a space is a prompt.</span>');
      await type("claude billing");
      const card = document.createElement("div"); card.className = "rg-mark off";
      const parts = billing.split("·"), names = ["label", "project", "agent", "machine", "date", "time"];
      card.innerHTML = `<div class="k">The session's name, set before the first token</div><div class="row">${parts.map((p, i) => `${i ? '<span class="s">·</span>' : ""}<span class="t"><b>${p}</b><small>${names[i]}</small></span>`).join("")}</div>`;
      body.append(card); await wait(60); card.classList.remove("off");
      // glyph renames the Herdr pane it runs in, so this tab now reads as the session
      const tab = $(".rg-tab", tabs), tl = $("span", tab);
      for (let i = 0; i < parts.length; i++) {
        $$(".t", card)[i].classList.add("on"); $$(".s", card)[i - 1]?.classList.add("on");
        tl.textContent = parts.slice(0, i + 1).join("·"); tab.style.setProperty("--c", C.claude); setTitle(tl.textContent); await wait(430);
      }
      if (end) return;
      await wait(1500); card.classList.add("off"); await wait(450); card.remove();
      // Claude Code, now running under that name
      const s = tui();
      ln('<span class="rg-w">&gt; fix the webhook retry in checkout</span>', s); await wait(700);
      for (const l of work.claude) { ln(l, s); await wait(340); }
      await wait(2200);
    };

    // 2. Connected: every machine side by side, as fleet.py prints it (columns aligned as a table).
    const tr = (cells) => `<tr>${cells.map(([t, c]) => `<td${c ? ` class="${c}"` : ""}>${esc(t)}</td>`).join("")}</tr>`;
    // CHIP and CORES are the columns a narrow window lets go of.
    const head = [["MACHINE"], ["ROLE"], ["UP"], ["READING"], ["CHIP", "wide"], ["CORES", "wide"], ["FREE MEM"], ["BOOT DISK"], ["LIVE"], ["SETUP"]].map(([t, w]) => [t, "rg-h" + (w ? " " + w : "")]);
    // --live: every machine answered just now. Sorted up first, then by name.
    const rows = [
      ["laptop", "dev", "Apple M4 Max", "12+4", "21G of 69G", "41% of 2.0T", 3, "ok"],
      ["mini", "hub", "Apple M4 Pro", "10+4", "9G of 26G", "77% of 995G", 1, "1 bad"],
      ["studio", "hub", "Apple M2 Ult", "16+8", "88G of 137G", "63% of 4.0T", 2, "ok"],
    ];
    const row = ([m, r, c, k, f, d, n, s]) => tr([[m, "rg-w"], [r], ["yes", "rg-g"], ["just now"], [c, "wide"], [k, "wide"], [f], [d], [n, "rg-w"], [s, s === "ok" ? "rg-g" : "rg-r"]]);
    const notes = [
      ["auth", "laptop", "claude yes, codex yes  (asked in a login session)"], ["auth", "mini", "claude yes, codex yes  (asked over ssh)"], ["auth", "studio", "claude yes, codex yes  (asked over ssh)"],
      ["can", "laptop", "vault swift-build mac-screen iphone-sim claude-session codex-session"], ["can", "mini", "vault mac-screen iphone-sim claude-session codex-session"],
      ["can", "studio", "vault swift-build mac-screen iphone-sim claude-session codex-session"], ["setup", "mini", "xcode.developer-dir    missing"]];
    const sConnected = async (end) => {
      setTabs(base, 0); screen();
      if (end) ln(prompt + '<span class="rg-w">glyph fleet status --live</span>'); else await type("glyph fleet status --live");
      ln("asking 3 machines..."); if (!end) await wait(1100);
      const t = ln(`<table class="rg-tb">${tr(head)}</table>`).firstChild.tBodies[0];
      for (const r of rows) { t.insertAdjacentHTML("beforeend", row(r)); if (!end) await wait(320); }
      const nt = ln('<table class="rg-tb nt"></table>').firstChild;
      for (const [k, m, x] of notes) {
        // a narrow window keeps auth and setup, and lets the can lines go
        nt.insertAdjacentHTML("beforeend", tr([[k, "rg-d"], [m, "rg-w"], [x]]).replace("  missing", '  <span class="rg-r">missing</span>').replace("<tr>", k === "can" ? '<tr class="more">' : "<tr>"));
        if (!end) await wait(200);
      }
      ln("", scr, "more");
      ln("3 machines, 3 up, readings from ~/.config/glyph/rig");
      ln('<span class="rg-d">glyph fleet status --live    ask every reachable machine now</span>', scr, "more");
      ln('<span class="rg-d">glyph fleet status --machine &lt;id&gt;    one machine in full</span>', scr, "more");
      ln('<span class="rg-d">glyph fleet setup    what each machine still needs before it can work</span>', scr, "more");
      if (end) return;
      idle(); await wait(3600);
    };

    // 3. Managed: one preset, two vendors, two machines. In Herdr each slot is a tab of its own, named.
    const work = {
      claude: ['<span class="rg-d">●</span> Read checkout/retry.ts', '<span class="rg-d">●</span> Edit retry.ts  <span class="rg-g">+12</span> <span class="rg-r">-4</span>', '<span class="rg-d">●</span> Bash npm test', '  <span class="rg-g">✓ 48 passed</span>', '<span class="rg-d">●</span> Bash git diff --stat', '  1 file, <span class="rg-g">+12</span> <span class="rg-r">-4</span>', '<span class="rg-d">●</span> Bash git commit', '  [fix/retry 3f9a2c1] retry with backoff', '<span class="rg-d">●</span> Edit retry.ts  <span class="rg-g">+3</span>  jitter', '  <span class="rg-g">✓ 49 passed</span>', '<span class="rg-d">›</span> Ready for review'],
      codex: ['<span class="rg-w">› review the retry diff</span>', '<span class="rg-d">•</span> backoff caps at 30 s', '<span class="rg-d">•</span> no test for a 429', '<span class="rg-d">•</span> add jitter to the delay', '<span class="rg-d">•</span> log the final failure', '<span class="rg-d">•</span> rest looks right', '  <span class="rg-g">✓ 4 notes left</span>', '<span class="rg-w">› re-review the retry diff</span>', '<span class="rg-d">•</span> jitter added, 429 tested', '  <span class="rg-g">✓ approved</span>'],
    };
    const sManaged = async (end) => {
      setTabs(base, 0); screen();
      ln('<span class="rg-d"># ~/.config/glyph/fleet.conf:  split = claude codex:mini</span>');
      if (end) ln(prompt + '<span class="rg-w">glyph fleet split</span>'); else await type("glyph fleet split");
      if (!end) await wait(400);
      const t1 = addTab("claude", `claude-code · ${fleetMark}`); if (!end) await wait(280);
      const t2 = addTab("codex", `codex @mini · ${fleetMark}`); if (!end) await wait(350);
      if (end) { focus(t2); const s = tui(true); work.codex.forEach((l) => ln(l, s)); return; }
      idle(); await wait(700);
      // the tabs open without taking focus; click into each
      await point(t1); focus(t1); hide();
      let s = tui(); ln('<span class="rg-w">&gt; fix the webhook retry in checkout</span>', s); await wait(500);
      for (const l of work.claude) { ln(l, s); await wait(300); }
      await wait(600);
      await point(t2); focus(t2); hide();
      s = tui(true);
      for (const l of work.codex) { ln(l, s); await wait(360); }
      await wait(2400);
    };

    // 4. Usage: quota and tokens across agents, without guessing.
    const bar = (p) => { const n = Math.round(p * 16 / 100); return `<span class="rg-g">${"█".repeat(n)}</span><span class="rg-d">${"░".repeat(16 - n)}</span>`; };
    const sUsage = async (end) => {
      setTabs(base, 0); screen();
      if (end) ln(prompt + '<span class="rg-w">glyph usage</span>'); else await type("glyph usage");
      ln("glyph usage"); ln("");
      const q = [["codex", "plus", "5h", 38, "2h 14m"], ["codex", "plus", "weekly", 61, "3d 6h"]];
      const qs = q.map(() => ln(""));
      ln(cols([["  "], ["claude", 8], ["-", 7], ["5h/wk", 8], ["quota is server side, add --live", 0, "rg-d"]]));
      ln(cols([["  "], ["agy", 8], ["not exposed", 0, "rg-d"]]));
      ln("");
      ln('<span class="rg-h">  tokens seen locally (transcripts, not billing)</span>');
      const tk = [["claude", "5h", 412e3, 96e3, 8.4e6, 214], ["", "7d", 3.1e6, 880e3, 61e6, 1902]];
      const N = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1000 ? Math.round(n / 1000) + "k" : String(Math.round(n))); // _glyph_n
      const ts = tk.map(() => ln(""));
      ln(cols([["  "], ["codex", 8], ["total", 7], ["1.9M"]]));
      ln("");
      ln('<span class="rg-d">  glyph usage claude | codex | agy   detail</span>', scr, "more");
      ln('<span class="rg-d">  glyph usage --live                 real quota from Anthropic</span>');
      ln('<span class="rg-d">  glyph usage --refresh              rescan now instead of using the cache</span>', scr, "more");
      const steps = end ? [1] : [.1, .25, .4, .55, .7, .85, 1];
      for (const k of steps) {
        // printf "  %-7s %-6s %-7s %s %4s%%  resets in %s"
        q.forEach(([a, plan, w, p, r], i) => { qs[i].innerHTML = `  ${cols([[a, 8], [plan, 7], [w, 8]])}${bar(p * k)} ${String(Math.round(p * k)).padStart(4)}%  resets in ${r}`; });
        tk.forEach(([a, w, i, o, c, n], j) => {
          ts[j].innerHTML = "  " + cols([[a, 8], [w, 7], ["in "], [N(i * k), 8, "rg-w"], ["out "], [N(o * k), 9, "rg-w"], ["cache "], [N(c * k), 9, "rg-w"], [Math.round(n * k) + " calls"]]);
        });
        if (!end) await wait(140);
      }
      if (end) return;
      idle(); await wait(3600);
    };

    const scenes = [sNamed, sConnected, sManaged, sUsage];
    if (still) { sConnected(true); return; }
    live.addEventListener("mouseenter", () => (hold = true));
    live.addEventListener("mouseleave", () => (hold = false));
    ptr.style.translate = "80cqw 80cqh";
    (async () => {
      let i = 0;
      for (;;) {
        if (want !== null) { i = want; want = null; }
        rg.classList.remove("fade"); hide();
        try { await scenes[i](); rg.classList.add("fade"); await wait(500); i = (i + 1) % scenes.length; } catch (e) { if (e === STOP) return; if (e !== JUMP) throw e; }
      }
    })();
    live.rigJump = (n) => { want = n; gen++; };
  };

  (GlyphNight.apps ||= {}).rig = mount;
  if (document.body.dataset.page === "rig") {
    // The page's old terminal is the fallback without JS; the live one takes its place.
    const fill = $(".right .fill");
    if (!fill) return;
    fill.className = "fill"; fill.innerHTML = ""; fill.dataset.ar = "1.6";
    fill.style.position = "relative";
    mount(fill);
    dispatchEvent(new Event("resize"));
  }
})();
