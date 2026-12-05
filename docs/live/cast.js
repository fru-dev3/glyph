// /cast: Glyph Cast's window, playing itself. Drawn from the app (Sources/Capture/Views.swift, HUD.swift):
// the Recordings sidebar, the record page, the bar at the top of the screen while it records, the steps it
// runs when you stop, the transcript with its cleanup buttons, the waveform, and the inspector (Export,
// Frame with the 18 wave wallpapers, Zoom). Five scenes: record, clean up, wallpapers, zoom on clicks, export.
(() => {
  const { $, $$, sleep, still, I } = window.GlyphNight;
  const STOP = {};
  // The wave wallpapers, palette for palette from scripts/make_wallpapers.py (base from, base to, four layers).
  const WP = {
    aurora: ["#7FE3E0", "#6A4BC4", [["#B794F4", "#5B3FB8"], ["#5EEAD4", "#1E7FA8"], ["#F472D0", "#7C2D92"], ["#3B4CCA", "#1B1F6B"]]],
    lagoon: ["#B9F5D0", "#0F7A55", [["#7EE0A8", "#1F9D63"], ["#2FBF71", "#007A3D"], ["#11A05A", "#00552B"], ["#0B6B3A", "#02331A"]]],
    ocean: ["#A5E8FF", "#2563EB", [["#7DD3FC", "#1D74C9"], ["#38BDF8", "#1E40AF"], ["#60A5FA", "#1E3A8A"], ["#1E3A8A", "#0B1640"]]],
    sunset: ["#FFC7A8", "#E8476A", [["#FFB088", "#F0603E"], ["#FF8A65", "#D9363E"], ["#F25A5A", "#A3123A"], ["#B3124A", "#5C0628"]]],
    dusk: ["#F9C6E8", "#5B6CF0", [["#F0A6E0", "#B05BD0"], ["#C4B5FD", "#6D5BD8"], ["#8EA2FF", "#3B4CCA"], ["#3D3BAA", "#191A5C"]]],
    spectrum: ["#5EEAD4", "#F0ABFC", [["#99F6E4", "#14B8A6"], ["#86EFAC", "#16A34A"], ["#93C5FD", "#6366F1"], ["#F0ABFC", "#A21CAF"]]],
    plum: ["#E9C8FF", "#4C1D95", [["#D8B4FE", "#9333EA"], ["#C084FC", "#6B21A8"], ["#A855F7", "#4C1D95"], ["#581C87", "#22073F"]]],
    ember: ["#FF9E7A", "#7A0C2E", [["#FF7A59", "#D3302F"], ["#F43F5E", "#9F1239"], ["#E11D48", "#6B0A27"], ["#7F1D1D", "#2A0610"]]],
    glacier: ["#F4FAFF", "#B9D8F2", [["#FFFFFF", "#CFE3F5"], ["#E3F0FB", "#A9C8E8"], ["#D2E6F7", "#8FB4DB"], ["#BCD5EE", "#7FA3CC"]]],
    rose: ["#FFE4EE", "#F2A7C3", [["#FFF1F6", "#F5B8CF"], ["#FFD3E2", "#EC8DB0"], ["#F9B9CF", "#DB6F98"], ["#EE9DBB", "#C2557F"]]],
    mint: ["#F0FFF6", "#A7E8C5", [["#FFFFFF", "#C9F0DA"], ["#E1F8EA", "#9FDDBB"], ["#C8F1D9", "#7CCBA2"], ["#A9E5C3", "#5DB487"]]],
    forest: ["#1F5C3F", "#04170E", [["#2E8B57", "#0D3B24"], ["#1E6B44", "#072818"], ["#155A38", "#041C10"], ["#0C3B24", "#020D07"]]],
    midnight: ["#1E2A6B", "#05070F", [["#3442A8", "#111847"], ["#27348C", "#0A0F33"], ["#1B2470", "#070A24"], ["#11174D", "#03050F"]]],
    cobalt: ["#1E5BD8", "#0A1440", [["#3B82F6", "#1E3A8A"], ["#2563EB", "#172C6E"], ["#1D4ED8", "#0F1F57"], ["#1E3A8A", "#08112E"]]],
    graphite: ["#3A3F47", "#060708", [["#5B616B", "#1C1F24"], ["#454A52", "#121418"], ["#33373E", "#0B0C0E"], ["#24272C", "#050506"]]],
    obsidian: ["#141414", "#000000", [["#2A2A2A", "#050505"], ["#1F1F1F", "#030303"], ["#171717", "#020202"], ["#0E0E0E", "#000000"]]],
    pearl: ["#FAFAFA", "#C9CCD1", [["#FFFFFF", "#DADDE2"], ["#F2F3F5", "#C8CCD2"], ["#E6E8EB", "#B4B9C0"], ["#D6D9DE", "#A3A9B1"]]],
    slate: ["#94A3B8", "#1E293B", [["#A8B5C8", "#475569"], ["#7C8BA1", "#334155"], ["#5B6B82", "#1E293B"], ["#334155", "#0F172A"]]],
  };
  const EDGES = ["M0 4C50 2 100 30 160 44", "M0 20C55 10 105 46 160 58", "M0 62C45 60 95 46 160 66", "M0 52C45 68 105 76 160 86"];
  const wall = (id) => {
    const [a, b, L] = WP[id];
    let s = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 90' preserveAspectRatio='xMidYMid slice'><defs><linearGradient id='b' x2='1' y2='1'><stop stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient><filter id='s' x='-10%' y='-30%' width='120%' height='160%'><feDropShadow dx='0' dy='-1.2' stdDeviation='2.2' flood-opacity='.35'/></filter>`;
    L.forEach(([c, d], i) => (s += `<linearGradient id='l${i}' x2='.35' y2='1'><stop stop-color='${c}'/><stop offset='1' stop-color='${d}'/></linearGradient>`));
    s += "</defs><rect width='160' height='90' fill='url(#b)'/>";
    L.forEach((_, i) => (s += `<path d='${EDGES[i]}V90H0Z' fill='url(#l${i})' filter='url(#s)'/><path d='${EDGES[i]}' fill='none' stroke='#fff' stroke-opacity='.22' stroke-width='.35'/>`));
    return `url("data:image/svg+xml,${encodeURIComponent(s + "</svg>")}")`;
  };
  const sym = {
    rec: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 15a3 3 0 100-6 3 3 0 000 6",
    search: "M11 18a7 7 0 100-14 7 7 0 000 14M21 21l-5-5",
    gear: "M12 15a3 3 0 100-6 3 3 0 000 6M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z",
    cup: "M4 8h12v5a5 5 0 01-5 5H9a5 5 0 01-5-5zM16 9h1.5a2.5 2.5 0 010 5H16M3 21h14",
    side: "M4 5h16v14H4zM9 5v14",
    wand: "M15 4V2M15 10V8M12 5h-2M20 5h-2M17.8 7.8L19 9M17.8 2.2L19 1M3 21l9-9M12.2 6.2L11 5",
    minus: "M4 7h10M4 12h7M4 17h10M15 14h6",
    scissors: "M6 9a3 3 0 100-6 3 3 0 000 6M6 21a3 3 0 100-6 3 3 0 000 6M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12",
    redact: "M4 6h16M4 12h7M15 12h5M4 18h10",
    wave: "M2 12h2M6 8v8M10 5v14M14 8v8M18 10v4M22 12h0",
    undo: "M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 010 11H11",
    down: "M6 9l6 6 6-6",
    share: "M12 15V3M8 7l4-4 4 4M4 13v6a2 2 0 002 2h12a2 2 0 002-2v-6",
    star: "M4 7h10M4 12h10M4 17h6M18 13l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.5-2.5 1.5.6-2.8-2.1-1.9 2.8-.3z",
    mic: "M12 2a3 3 0 00-3 3v7a3 3 0 006 0V5a3 3 0 00-3-3zM19 10v2a7 7 0 01-14 0v-2M12 19v3",
    pencil: "M17 3l4 4L7 21H3v-4z",
    pause: "M7 4h3v16H7zM14 4h3v16h-3z",
    restart: "M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8M3 3v5h5",
    play: "M7 4l13 8-13 8z",
    check: "M20 6L9 17l-5-5",
    photo: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.5 9.5h.01",
    folder: "M3 6a1 1 0 011-1h5l2 2h9a1 1 0 011 1v10a1 1 0 01-1 1H4a1 1 0 01-1-1z",
    dash: "M4 4h3M10 4h4M17 4h3v3M20 10v4M20 17v3h-3M14 20h-4M7 20H4v-3M4 14v-4M4 7V4",
  };
  const ic = (k, w) => I(sym[k], w);
  const css = `
.lc{position:absolute;inset:0;display:grid;grid-template-columns:22% minmax(0,1fr);grid-template-rows:minmax(0,1fr);font:400 max(1.36cqw,9.6px)/1.35 -apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif;color:#F5F5F7;text-align:left;background:#1E1E1F;-webkit-font-smoothing:antialiased}
.lc svg{display:block}.lc i{font-style:normal}
.lc .sb{display:flex;flex-direction:column;gap:.55em;padding:.75em .7em 0;background:linear-gradient(#2A2A2D,#252527);border-right:1px solid rgba(255,255,255,.07);min-height:0;overflow:hidden}
.lc .wtl{display:flex;align-items:center;gap:.42em;height:1.4em}.lc .wtl i{width:.78em;height:.78em;border-radius:50%;background:#FF5F57}.lc .wtl i:nth-child(2){background:#FEBC2E}.lc .wtl i:nth-child(3){background:#28C840}
.lc .wtl svg{width:1.15em;height:1.15em;margin-left:auto;color:#8E8E93}
.lc .cbrand{display:flex;align-items:center;gap:.6em;font-weight:600;font-size:1.08em;padding:.1em .25em .2em}.lc .cbrand img{width:1.9em;height:1.9em;border-radius:.45em;box-shadow:0 .2em .5em rgba(0,0,0,.4)}
.lc .srch{display:flex;align-items:center;gap:.45em;padding:.38em .6em;border-radius:.5em;background:rgba(255,255,255,.07);color:#8E8E93;font-size:.92em}.lc .srch svg{width:1em;height:1em}
.lc .newr{display:flex;align-items:center;justify-content:center;gap:.45em;height:2.2em;border-radius:.55em;background:linear-gradient(#0E930E,#007800);box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 .2em .5em rgba(0,0,0,.3);font-weight:600}.lc .newr svg{width:1.1em;height:1.1em}
.lc .lab{margin:.35em .3em -.15em;font-size:.82em;font-weight:700;color:#8E8E93}
.lc .rows{flex:1;min-height:0;display:flex;flex-direction:column;gap:.1em}
.lc .row{padding:.38em .55em;border-radius:.5em;transition:background .35s}
.lc .row b{display:block;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lc .row small{display:flex;align-items:center;gap:.35em;font-size:.86em;color:#98989D;white-space:nowrap}
.lc .row small svg{width:1em;height:1em}.lc .row .ok{color:#3DD13D}
.lc .row.on{background:#0B6B0B}.lc .row.on small{color:#CFE8CF}.lc .row.on .ok{color:#fff}
.lc .row.new{display:none}.lc[data-v=proc] .row.new,.lc[data-v=ed] .row.new{display:block;animation:lcin .5s cubic-bezier(.16,1,.3,1)}
.lc .row .bar{height:.28em;margin-top:.3em;border-radius:1em;background:rgba(255,255,255,.18);overflow:hidden}.lc .row .bar i{display:block;height:100%;width:var(--x,0%);background:#7EE27E;border-radius:inherit;transition:width .12s linear}
.lc .spin{width:1em;height:1em;border-radius:50%;border:.14em solid rgba(255,255,255,.2);border-top-color:#F5F5F7;animation:lcspin .8s linear infinite;flex:none}
@keyframes lcspin{to{rotate:360deg}}
.lc .foot{display:flex;align-items:center;gap:.5em;height:2.9em;border-top:1px solid rgba(255,255,255,.08);color:#98989D;font-size:.92em}
.lc .foot>svg{width:1.15em;height:1.15em;margin:0 .35em}.lc .foot span{flex:1;display:flex;align-items:center;gap:.45em}.lc .foot .gd{width:.5em;height:.5em;border-radius:50%;background:#2EAD2E}
.lc .foot .cup{display:grid;place-items:center;width:2em;height:2em;border-radius:50%;background:#008000;color:#fff}.lc .foot .cup svg{width:1em;height:1em}
.lc .det{position:relative;min-width:0;min-height:0}
.lc .pg{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity .5s,visibility 0s .5s}
.lc[data-v=rec] .pg.rec,.lc[data-v=proc] .pg.proc,.lc[data-v=ed] .pg.ed{opacity:1;visibility:visible;transition:opacity .5s}
.lc .rec{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.15em;background:radial-gradient(70% 60% at 50% 30%,rgba(0,128,0,.13),transparent 70%)}
.lc .rec>img{width:4.6em;height:4.6em;border-radius:1em;box-shadow:0 .8em 2em rgba(0,0,0,.5)}
.lc .rec h4{margin:.1em 0 0;font:700 2.3em/1.1 ui-rounded,-apple-system,sans-serif;letter-spacing:-.01em}
.lc .rec p{margin:-.5em 0 0;color:#A1A1A6;font-size:1.04em;text-align:center;line-height:1.4}
.lc .gb{display:grid;grid-template-columns:auto 1fr;gap:.75em 1.2em;align-items:center;width:28em;padding:1em 1.2em;border-radius:.8em;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);font-size:1.05em}
.lc .gb>span{color:#A1A1A6}
.lc .pk{display:inline-flex;align-items:center;gap:.5em;padding:.22em .45em .22em .7em;border-radius:.45em;background:#3A3A3C;box-shadow:inset 0 1px 0 rgba(255,255,255,.08);white-space:nowrap}.lc .pk svg{width:.9em;height:.9em;color:#C7C7CC}
.lc .mrow{display:flex;align-items:center;gap:.8em}
.lc .meter{display:flex;gap:.16em;align-items:center;height:1.3em}.lc .meter i{width:.3em;height:100%;border-radius:.2em;background:rgba(255,255,255,.12)}.lc .meter i.l{background:#3DD13D}
.lc .chk{display:inline-flex;align-items:center;gap:.5em}.lc .chk i{width:1em;height:1em;border-radius:.25em;background:#3A3A3C;box-shadow:inset 0 0 0 1px rgba(255,255,255,.15)}
.lc .go{display:inline-flex;align-items:center;gap:.5em;padding:.6em 1.6em;border-radius:.7em;font-weight:600;font-size:1.3em;background:linear-gradient(#11A011,#007A00);box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 .5em 1.4em rgba(0,128,0,.4);transition:scale .15s}.lc .go svg{width:1.05em;height:1.05em}
.lc .keys{display:flex;gap:1.4em;color:#A1A1A6;font-size:.92em}.lc .keys span{display:flex;align-items:center;gap:.3em}
.lc kbd{display:inline-grid;place-items:center;min-width:1.7em;height:1.7em;padding:0 .2em;border-radius:.35em;background:#3A3A3C;box-shadow:inset 0 -1px 0 rgba(0,0,0,.4);font:600 .9em ui-rounded,-apple-system,sans-serif;color:#F5F5F7}
.lc .rec small{color:#8E8E93;font-size:.88em}
.lc .proc{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1em}
.lc .proc .spin{width:2.4em;height:2.4em;border-width:.22em}
.lc .proc b{font-size:1.6em;font-weight:500;min-height:1.4em;animation:lcin .3s both}
.lc .proc small{color:#98989D;font-size:1em}
.lc .proc ol{display:flex;flex-direction:column;gap:.55em;margin:.6em 0 0;padding:1em 1.4em;list-style:none;border-radius:.8em;background:rgba(255,255,255,.04);box-shadow:inset 0 0 0 1px rgba(255,255,255,.07);min-width:19em}.lc .proc li{display:flex;align-items:center;gap:.7em;color:#6E6E73;transition:color .3s}.lc .proc li>i{display:grid;place-items:center;width:1.25em;height:1.25em;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(255,255,255,.2);color:transparent;transition:background .3s,color .3s,box-shadow .3s}.lc .proc li>i svg{width:.75em;height:.75em}.lc .proc li.now{color:#F5F5F7}.lc .proc li.now>i{box-shadow:inset 0 0 0 .14em #3DD13D;animation:lcpulse 1s ease-in-out infinite}.lc .proc li.on{color:#C7C7CC}.lc .proc li.on>i{background:#1FA51F;box-shadow:none;color:#fff;animation:none}
.lc .ed{display:grid;grid-template-columns:minmax(0,1fr) 31%;grid-template-rows:minmax(0,1fr)}
.lc .main{display:grid;grid-template-rows:auto auto minmax(0,1fr);min-width:0;min-height:0}
.lc .player{position:relative;height:28.5cqw;background:#000;display:grid;place-items:center;overflow:hidden}
.lc .vid{position:relative;height:100%;aspect-ratio:16/9;overflow:hidden}
.lc .wp{position:absolute;inset:0;background-size:cover;background-position:center;transition:opacity .7s}
.lc .scr{position:absolute;left:50%;top:50%;height:calc(100% - 2 * var(--p,13%));aspect-ratio:1.6;translate:-50% -50%;border-radius:var(--r,.5em);overflow:hidden;background:#fff;box-shadow:0 .9em 2em rgba(0,0,0,.45),0 0 0 1px rgba(0,0,0,.15);transition:height .25s,border-radius .25s}
.lc .sshot{position:absolute;inset:0;background:url(/cast/framed.webp) 50% 50%/123.5% 123.5% no-repeat;transform-origin:96.5% 2.7%;transition:scale 1.1s cubic-bezier(.65,0,.25,1)}
.lc .scr .sshot{scale:var(--z,1)}
.lc .ring{position:absolute;left:96.5%;top:2.7%;width:2.2em;height:2.2em;margin:-1.1em;border-radius:50%;border:.2em solid #fff;box-shadow:0 0 0 .12em rgba(0,0,0,.25);opacity:0;pointer-events:none}
.lc .ring.go2{animation:lcring .9s ease-out}
@keyframes lcring{0%{opacity:1;scale:.3}100%{opacity:0;scale:1.6}}
.lc .mptr{position:absolute;z-index:3;left:0;top:0;width:1.2em;height:1.2em;opacity:0;transition:left 1s cubic-bezier(.45,0,.2,1),top 1s cubic-bezier(.45,0,.2,1),opacity .3s;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5))}
.lc .ctl{position:absolute;left:50%;bottom:.55em;translate:-50% 0;display:flex;align-items:center;gap:.6em;width:62%;padding:.35em .8em;border-radius:.7em;background:rgba(30,30,32,.72);backdrop-filter:blur(10px);color:#F5F5F7;font-size:.82em;font-variant-numeric:tabular-nums;opacity:.92}
.lc .ctl svg{width:1em;height:1em}.lc .ctl .tr{flex:1;height:.28em;border-radius:1em;background:rgba(255,255,255,.25);overflow:hidden}.lc .ctl .tr i{display:block;height:100%;width:var(--t,18%);background:#fff;transition:width .3s linear}
.lc .wf{position:relative;height:3.6em;background:#161617;border-top:1px solid rgba(255,255,255,.06);border-bottom:1px solid rgba(255,255,255,.06)}
.lc .wf svg{position:absolute;inset:.35em 0;width:100%;height:calc(100% - .7em)}
.lc .wf .cut{fill:#FF453A;opacity:0;transition:opacity .4s}.lc .wf .cut.on{opacity:.32}
.lc .wf .phd{position:absolute;top:0;bottom:0;left:var(--t,18%);width:2px;background:#3DD13D;box-shadow:0 0 .5em #3DD13D;transition:left .3s linear}
.lc .tx{display:flex;flex-direction:column;min-height:0;overflow:hidden;background:#1E1E1F}
.lc .cb{display:flex;flex-wrap:wrap;gap:.45em;padding:.7em 1em .2em}
.lc .cbtn{display:inline-flex;align-items:center;gap:.4em;height:1.95em;padding:0 .7em;border-radius:.45em;background:#3A3A3C;box-shadow:inset 0 1px 0 rgba(255,255,255,.07);font-size:.92em;font-weight:500;white-space:nowrap;transition:background .3s,color .3s,scale .15s}
.lc .cbtn svg{width:1.05em;height:1.05em}
.lc .cbtn.g{background:linear-gradient(#11A011,#007A00);color:#fff}.lc .cbtn.gray{background:#58585C}
.lc .cbtn em{font-style:normal;padding:0 .45em;border-radius:1em;background:rgba(255,255,255,.12);font-variant-numeric:tabular-nums;font-size:.92em}
.lc .cbtn .ch{width:.8em;height:.8em;margin-left:.1em;padding-left:.35em;border-left:1px solid rgba(255,255,255,.15);box-sizing:content-box;color:#98989D}
.lc .cbtn.on{background:rgba(61,209,61,.2);color:#9CEB9C;box-shadow:inset 0 0 0 1px rgba(61,209,61,.35)}
.lc .press{scale:.92}
.lc .th{display:flex;align-items:center;gap:.7em;padding:.5em 1em .55em;border-bottom:1px solid rgba(255,255,255,.07);white-space:nowrap}
.lc .th b{font-size:1.15em;font-weight:600}.lc .th .sum{color:#98989D;font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis}
.lc .th .fnd{margin-left:auto;display:flex;align-items:center;gap:.35em;padding:.2em .55em;border-radius:.45em;background:rgba(255,255,255,.06);color:#8E8E93;font-size:.9em}.lc .th .fnd svg{width:1em;height:1em}
.lc .words{padding:.6em 1em;font-size:1.12em;line-height:1.75;-webkit-mask:linear-gradient(#000 72%,transparent);mask:linear-gradient(#000 72%,transparent)}
.lc .w{padding:.08em .1em;margin:0 -.04em;border-radius:.25em;transition:color .35s,background .35s,text-decoration-color .35s;text-decoration:line-through transparent 1.5px}
.lc .w.f{color:#FF9466;background:rgba(255,120,80,.15)}
.lc .w.x{color:#7C7C80;background:none;text-decoration-color:#FF453A}
.lc .w.cur{background:rgba(61,209,61,.16);box-shadow:inset 0 -2px 0 #3DD13D}
.lc .gap{display:inline-block;padding:0 .45em;margin:0 .15em;border-radius:1em;border:1px dashed rgba(255,255,255,.35);font-size:.75em;line-height:1.5;font-weight:500;font-variant-numeric:tabular-nums;vertical-align:.1em;transition:color .35s,border-color .35s,text-decoration-color .35s;text-decoration:line-through transparent 1.5px}
.lc .gap.x{color:#7C7C80;border-color:rgba(255,69,58,.55);text-decoration-color:#FF453A}
.lc .insp{position:relative;min-width:0;overflow:hidden;background:#232325;border-left:1px solid rgba(255,255,255,.07);-webkit-mask:linear-gradient(#000 88%,transparent);mask:linear-gradient(#000 88%,transparent)}
.lc .ii{padding:.6em .8em;transition:translate 1s cubic-bezier(.65,0,.25,1)}
.lc .sh{margin:.75em .3em .4em;font-size:.86em;font-weight:600;color:#98989D}.lc .ii>.sh:first-child{margin-top:.2em}
.lc .box{border-radius:.6em;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}
.lc .r{display:flex;align-items:center;justify-content:space-between;gap:.6em;min-height:2.3em;padding:.3em .75em;font-size:.94em;white-space:nowrap}
.lc .r+.r{border-top:1px solid rgba(255,255,255,.06)}
.lc .r .v{color:#98989D;overflow:hidden;text-overflow:ellipsis}
.lc .r.col{flex-direction:column;align-items:stretch;padding:.55em .75em}
.lc .seg3{display:grid;grid-template-columns:repeat(3,1fr);flex:1;padding:.15em;border-radius:.5em;background:rgba(255,255,255,.06)}.lc .seg3 span{text-align:center;padding:.15em 0;border-radius:.38em;font-size:.92em}.lc .seg3 span.on{background:#636366;box-shadow:0 1px 2px rgba(0,0,0,.4)}
.lc .exp{display:flex;align-items:center;justify-content:center;gap:.45em;height:2.25em;border-radius:.5em;background:linear-gradient(#11A011,#007A00);box-shadow:inset 0 1px 0 rgba(255,255,255,.22);font-weight:600;transition:scale .15s}.lc .exp svg{width:1.05em;height:1.05em}
.lc .prog{display:none;flex-direction:column;gap:.35em;font-size:.92em;font-variant-numeric:tabular-nums}.lc .prog .bar{height:.35em;border-radius:1em;background:rgba(255,255,255,.12);overflow:hidden}.lc .prog .bar i{display:block;height:100%;width:var(--x,0%);background:#3DD13D;transition:width .12s linear}
.lc .saved{display:none}.lc .saved .lk{color:#6CC46C;overflow:hidden;text-overflow:ellipsis}
.lc .yt{display:none;align-items:center;justify-content:center;gap:.45em;height:2.1em;margin:.1em .75em .6em;border-radius:.5em;background:#3A3A3C;font-weight:500;font-size:.94em}.lc .yt svg{width:1.05em;height:1.05em}
.lc .ed[data-x=run] .exp{display:none}.lc .ed[data-x=run] .prog{display:flex}
.lc .ed[data-x=done] .saved{display:flex;animation:lcin .45s both}.lc .ed[data-x=done] .yt{display:flex;animation:lcin .45s .15s both}
.lc .cnote{padding:0 .75em .6em;color:#8E8E93;font-size:.82em;white-space:normal;line-height:1.35}
.lc .sw{flex:none;width:2.1em;height:1.25em;border-radius:1em;background:rgba(255,255,255,.16);position:relative;transition:background .3s}.lc .sw::after{content:"";position:absolute;left:.12em;top:.12em;width:1.01em;height:1.01em;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.4);transition:translate .3s cubic-bezier(.34,1.5,.55,1)}
.lc .sw.on{background:#0E9A0E}.lc .sw.on::after{translate:.85em 0}
.lc .sl{position:relative;flex:1;max-width:58%;height:.32em;border-radius:1em;background:rgba(255,255,255,.16)}.lc .sl i{position:absolute;left:0;top:0;bottom:0;width:var(--v,40%);border-radius:inherit;background:#0E9A0E;transition:width .25s}
.lc .sl b{position:absolute;left:var(--v,40%);top:50%;width:1.15em;height:1.15em;margin:-.575em;border-radius:50%;background:#F5F5F7;box-shadow:0 1px 3px rgba(0,0,0,.5);transition:left .25s}
.lc .wgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:.4em;margin-top:.5em}
.lc .wtile{aspect-ratio:16/9;border-radius:.35em;background-size:cover;background-position:center;box-shadow:inset 0 0 0 1px rgba(255,255,255,.18);transition:box-shadow .3s,scale .15s}
.lc .wtile.on{box-shadow:0 0 0 .18em #1FB21F}
.lc .wtile.t{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.1em;background:rgba(255,255,255,.08);font-size:.8em;color:#C7C7CC}.lc .wtile.t svg{width:1.2em;height:1.2em}
.lc .zmore{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s}.lc .zmore>div{overflow:hidden}.lc .zmore.on{grid-template-rows:1fr}
.lc .zv{font-variant-numeric:tabular-nums;color:#F5F5F7}
.lc .screen{position:absolute;inset:0;z-index:4;opacity:0;visibility:hidden;transition:opacity .45s,visibility 0s .45s;background:#000}
.lc[data-v=live] .screen{opacity:1;visibility:visible;transition:opacity .45s}
.lc .screen .sshot{scale:1.004}
.lc .edge{position:absolute;inset:0;box-shadow:inset 0 0 0 .28em #FF3B30;opacity:0;transition:opacity .4s}.lc .screen.on .edge{opacity:1}
.lc .hud{position:absolute;left:50%;top:.9em;translate:-50% -1em;display:flex;align-items:center;gap:.75em;padding:.45em .55em .45em 1em;border-radius:5em;background:rgba(10,10,12,.84);box-shadow:0 0 0 1px rgba(255,255,255,.15),0 .8em 2em rgba(0,0,0,.45);backdrop-filter:blur(12px);color:#fff;white-space:nowrap;opacity:0;transition:opacity .35s,translate .45s cubic-bezier(.34,1.5,.55,1)}
.lc .screen.on .hud{opacity:1;translate:-50% 0}
.lc .hud .dot{width:.85em;height:.85em;border-radius:50%;background:#FF3B30;animation:lcpulse 1.6s ease-in-out infinite}
@keyframes lcpulse{50%{opacity:.35}}
.lc .hud .t{font-weight:600;font-size:1.12em;font-variant-numeric:tabular-nums;min-width:2.4em}
.lc .lvl{display:flex;align-items:center;gap:.14em;height:1.2em}.lc .lvl i{width:.22em;height:calc(var(--h,.2) * 100%);border-radius:.2em;background:#3DD13D;transition:height .12s}
.lc .hud .mic{display:flex;align-items:center;gap:.35em;color:#D1D1D6;font-size:.92em}.lc .hud .mic svg,.lc .hud .ib svg{width:1em;height:1em}
.lc .hud .ib{display:grid;place-items:center;width:1.9em;height:1.9em;border-radius:50%;color:#E5E5EA}
.lc .hud .stop{display:flex;align-items:center;gap:.35em;height:1.9em;padding:0 .8em;border-radius:5em;background:#FF3B30;font-weight:600;transition:scale .15s}.lc .hud .stop i{width:.7em;height:.7em;border-radius:.12em;background:#fff}
.lc .cd{position:absolute;left:50%;top:50%;width:1.7em;height:1.7em;margin:-.85em;display:grid;place-items:center;border-radius:.37em;background:rgba(20,20,22,.78);backdrop-filter:blur(10px);box-shadow:0 .25em .8em rgba(0,0,0,.5);font:700 3.8em/1 ui-rounded,-apple-system,sans-serif;opacity:0}
.lc .cd.on{animation:lccd .75s cubic-bezier(.16,1,.3,1) both}
@keyframes lccd{0%{opacity:0;scale:.6}25%{opacity:1;scale:1}80%{opacity:1;scale:1}100%{opacity:0;scale:1.08}}
.lc .ptr{position:absolute;z-index:9;left:0;top:0;width:1.65em;height:1.65em;opacity:0;transition:translate .9s cubic-bezier(.45,0,.2,1),opacity .3s;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5));pointer-events:none}
.lc .ptr.dn{scale:.86}
.lc.fade .det,.lc.fade .rows{opacity:.0;transition:opacity .6s}
@keyframes lcin{from{opacity:0;translate:0 .6em}}
/* a small window (the 1024px page, the home stage): the same text size, less on screen. The sidebar folds
   away (the app's own sidebar button does that), the record page loses its footnote, the cleanup bar its arrows. */
@container (max-width:760px){.lc .cbtn .ch{display:none}.lc .cb{gap:.4em}}
@container (max-width:620px){
.lc{grid-template-columns:minmax(0,1fr)}.lc .sb{display:none}
.lc .rec{gap:.75em}.lc .rec>img{width:3.4em;height:3.4em;border-radius:.8em}.lc .rec h4{font-size:2em}
.lc .rec p{max-width:34em;padding:0 1.5em;font-size:1em}.lc .rec p br,.lc .rec>small,.lc .keys span+span{display:none}
.lc .gb{width:auto;gap:.55em 1.1em;padding:.8em 1.1em}.lc .go{font-size:1.15em;padding:.5em 1.4em}
.lc .proc{gap:.7em}.lc .proc>small{display:none}.lc .proc b{font-size:1.4em}.lc .proc ol{margin:.2em 0 0;padding:.8em 1.2em;gap:.45em}
.lc .ed{grid-template-columns:minmax(0,1fr) 37%}
.lc .player{height:31cqw}.lc .wf{height:2.6em}
.lc .cb{gap:.4em;padding:.55em .8em .15em}.lc .cbtn .ch,.lc .cbtn.clar{display:none}.lc .cbtn{height:1.9em;padding:0 .6em}
.lc .th{padding:.4em .8em .45em;gap:.5em}.lc .th .rcd,.lc .th .fnd{display:none}
.lc .words{padding:.45em .8em;font-size:1.06em;line-height:1.65}
.lc .ii{padding:.5em .6em}.lc .r{padding:.3em .6em;min-height:2.2em}.lc .r.col{padding:.5em .6em}.lc .sl{max-width:52%}
.lc .r .v{font-size:.92em}.lc .seg3 span{font-size:.88em}
.lc .zv{display:none}
.lc .hud{gap:.6em;padding:.4em .45em .4em .85em}
}
.fill.lived>.view{display:none}
.fill.lived>.live{position:absolute;inset:0}
body[data-page=cast] .seg button[aria-selected=true]::after{animation-duration:var(--dur,6s)}
body[data-page=cast] .seg.hold button::after{animation-play-state:running}
`;
  const words = [
    ["So"], ["um", "f"], ["today"], ["I"], ["want"], ["to"], ["show"], ["you"], ["how"], ["a"], ["meeting"], ["turns"], ["into"], ["notes."], ["1.8s", "g"],
    ["I"], ["open"], ["the", "f"], ["the"], ["Acme"], ["renewal"], ["kickoff,"], ["and"], ["uh", "f"], ["the"], ["summary"], ["is"], ["already"], ["here."],
    ["You", "f"], ["know,", "f"], ["the"], ["decisions"], ["sit"], ["right"], ["under"], ["it."], ["2.4s", "g"],
    ["Then"], ["I"], ["click"], ["Record,"], ["and"], ["like,", "f"], ["it"], ["starts"], ["the"], ["next"], ["one."], ["3.1s", "g"],
    ["The"], ["transcript"], ["sits"], ["right"], ["beside"], ["it,"], ["uh,", "f"], ["with"], ["the"], ["action"], ["items,"], ["and"], ["I"], ["can"], ["search"], ["every"], ["word"], ["later."],
  ];
  const tiles = Object.keys(WP);
  // the waveform: a voice, louder and quieter, with the places Clean up takes out
  let bars = "", seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 200; i++) { const env = .25 + .75 * Math.abs(Math.sin(i / 9) * Math.sin(i / 23 + 1)), h = Math.max(.6, env * (6 + rnd() * 12)); bars += `M${i * 2 + 1} ${20 - h}V${20 + h}`; }
  const cuts = [[22, 8], [64, 34], [110, 6], [148, 14], [190, 40], [262, 12], [330, 7]];

  const mount = (host) => {
    if (!document.getElementById("live-cast")) document.head.insertAdjacentHTML("beforeend", `<style id="live-cast">${css}</style>`);
    const live = host.classList.contains("live") ? host : host.appendChild(Object.assign(document.createElement("div"), { className: "live" }));
    const row = (t, s, extra = "") => `<div class="row ${extra}"><b>${t}</b><small>${s}</small></div>`;
    const sw = (on, c = "") => `<i class="sw ${on ? "on" : ""} ${c}"></i>`;
    live.innerHTML = `<div class="lc" data-v="ed" aria-hidden="true">
      <div class="sb"><div class="wtl"><i></i><i></i><i></i>${ic("side")}</div>
        <div class="cbrand"><img src="/family/cast-tile.svg" alt="">Glyph Cast</div>
        <div class="srch">${ic("search")}Search recordings</div>
        <div class="newr">${ic("rec")}New recording</div>
        <div class="lab">Recordings</div>
        <div class="rows">
          <div class="row new on"><b>Dec 4, 10:32 AM</b><small class="st"></small><div class="bar" hidden><i></i></div></div>
          ${row("Northwind onboarding", `4:12 ${ic("check", 2.6).replace("<svg", '<svg class="ok"')} Exported`)}
          ${row("acme-api quickstart", "3:05")}
          ${row("Globex pricing tour", "7:48")}
          ${row("Release notes 2.4", "5:21")}
          ${row("Nov 28, 4:15 PM", "1:56")}</div>
        <div class="foot">${ic("gear")}<span><i class="gd"></i>Your vault</span><i class="cup">${ic("cup")}</i></div></div>
      <div class="det">
        <div class="pg rec"><img src="/family/cast-tile.svg" alt=""><h4>Record your screen</h4>
          <p>Glyph Cast records the whole display and your voice. When you stop, it cleans the voice,<br>cuts the ums and dead air, and frames the video.</p>
          <div class="gb"><span>Display</span><span><i class="pk">Built-in Retina Display${ic("down", 2.6)}</i></span>
            <span>Microphone</span><span class="mrow"><i class="pk">USB Microphone${ic("down", 2.6)}</i><i class="meter">${"<i></i>".repeat(10)}</i></span>
            <span>System sound</span><span class="chk"><i></i>Record it too</span></div>
          <div class="go">${ic("rec", 2.2)}<span>Start recording</span></div>
          <div class="keys"><span><kbd>⌥</kbd><kbd>⌘</kbd><kbd>R</kbd>&nbsp;start and stop, from any app</span><span><kbd>⌥</kbd><kbd>⌘</kbd><kbd>P</kbd>&nbsp;pause</span></div>
          <small>While you record, a bar at the top of the screen holds the time, your mic and the controls. It stays out of the video.</small></div>
        <div class="pg proc"><i class="spin"></i><b></b><small>Cleaning the voice, transcribing and finding the cuts. About a minute for every ten of recording.</small><ol>${["Lining up the microphone", "Removing background noise", "Leveling the voice", "Transcribing", "Finding pauses and fillers"].map((x) => `<li><i>${ic("check", 3)}</i>${x}</li>`).join("")}</ol></div>
        <div class="pg ed">
          <div class="main">
            <div class="player"><div class="vid"><i class="wp a"></i><i class="wp b"></i>
              <div class="scr"><i class="sshot"></i><i class="ring"></i><svg class="mptr" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg></div>
              <div class="ctl">${ic("play")}<span class="ct">0:24</span><span class="tr"><i></i></span><span class="dur">2:41</span></div></div></div>
            <div class="wf"><svg viewBox="0 0 400 40" preserveAspectRatio="none"><path d="${bars}" stroke="#8FBF95" stroke-width="1.1" stroke-linecap="round" opacity=".85"/>${cuts.map(([x, w]) => `<rect class="cut" x="${x}" y="0" width="${w}" height="40"/>`).join("")}</svg><i class="phd"></i></div>
            <div class="tx">
              <div class="cb"><span class="cbtn g all">${ic("wand")}<span>Clean up everything</span></span>
                <span class="cbtn fil">${ic("minus")}Remove filler words<em>7</em>${ic("down", 2.6).replace("<svg", '<svg class="ch"')}</span>
                <span class="cbtn pau">${ic("scissors")}Shorten pauses<em>3</em>${ic("down", 2.6).replace("<svg", '<svg class="ch"')}</span>
                <span class="cbtn clar">${ic("redact")}Edit for clarity${ic("down", 2.6).replace("<svg", '<svg class="ch"')}</span>
                <span class="cbtn snd">${ic("wave")}Studio Sound${ic("down", 2.6).replace("<svg", '<svg class="ch"')}</span></div>
              <div class="th"><b>Transcript</b><span class="sum"><span class="rcd">2:41 recorded, </span><span class="aft">2:41</span> after cuts</span><span class="fnd">${ic("search")}Find a word</span></div>
              <div class="words">${words.map(([t, k], i) => k === "g" ? `<span class="gap">${t}</span>` : `<span class="w${k ? " f" : ""}" data-i="${i}">${t}</span>`).join(" ")}</div></div>
          </div>
          <div class="insp"><div class="ii">
            <div class="sh">Export</div><div class="box">
              <div class="r">Size<span class="seg3"><span class="on">1080p</span><span>1440p</span><span>4K</span></span></div>
              <div class="r">Save to<span class="v">Movies/Capture/Exports</span></div>
              <div class="r col"><div class="exp">${ic("share")}Export MP4</div><div class="prog"><span>Exporting <b class="pc">0</b>%</span><span class="bar"><i></i></span></div></div>
              <div class="r saved">Saved<span class="lk">2026-12-04 10-32-00.mp4</span></div>
              <div class="yt">${ic("star")}Write title and description</div></div>
            <div class="sh">Clean up</div><div class="box"><div class="r">Clean up automatically${sw(false)}</div>
              <div class="cnote">Removes filler words, shortens pauses and turns on Studio Sound as soon as a recording is ready.</div></div>
            <div class="sh fr">Frame</div><div class="box"><div class="r col">Background<div class="wgrid">${tiles.map((k) => `<i class="wtile" data-w="${k}"></i>`).join("")}<i class="wtile t">${ic("photo")}Desktop</i><i class="wtile t">${ic("folder")}Image</i><i class="wtile t">${ic("dash")}None</i></div></div>
              <div class="r">Padding<span class="sl pad"><i></i><b></b></span></div><div class="r">Corners<span class="sl cor" style="--v:45%"><i></i><b></b></span></div><div class="r">Shadow${sw(true)}</div></div>
            <div class="sh zm">Zoom</div><div class="box"><div class="r">Zoom in where I click${sw(false, "zsw")}</div>
              <div class="zmore"><div><div class="r">Amount<span class="sl zam" style="--v:46%"><i></i><b></b></span><span class="zv">1.8x</span></div></div></div>
              <div class="r">Show clicks${sw(true)}</div></div>
            <div class="sh">Captions and chapters</div><div class="box"><div class="r">Animated captions${sw(false)}</div><div class="r">Chapter titles${sw(false)}</div></div>
          </div></div>
        </div>
      </div>
      <div class="screen"><i class="sshot"></i><i class="ring"></i><i class="edge"></i>
        <div class="hud"><i class="dot"></i><span class="t">0:00</span><span class="lvl">${"<i></i>".repeat(9)}</span><span class="mic">${ic("mic")}USB Microphone</span><i class="ib">${ic("pencil")}</i><i class="ib">${ic("pause")}</i><i class="ib">${ic("restart")}</i><span class="stop"><i></i>Stop</span></div>
        <div class="cd"></div></div>
      <svg class="ptr" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg></div>`;

    const lc = $(".lc", live), q = (s) => $(s, lc), qa = (s) => $$(s, lc);
    const ptr = q(".ptr"), ed = q(".pg.ed"), vid = q(".vid"), scr = q(".scr"), ii = q(".ii"), nrow = q(".row.new"), st = $(".st", nrow), nbar = $(".bar", nrow);
    qa(".wtile[data-w]").forEach((t) => (t.style.backgroundImage = wall(t.dataset.w)));
    const wpA = q(".wp.a"), wpB = q(".wp.b");
    let wpNow = "";
    const setWall = (k, instant) => {
      if (k === wpNow) return; wpNow = k;
      const top = wpB.style.opacity === "1" ? wpA : wpB, back = top === wpA ? wpB : wpA;
      top.style.backgroundImage = wall(k);
      if (instant) { back.style.transition = top.style.transition = "none"; }
      top.style.opacity = "1"; back.style.opacity = "0";
      if (instant) { void top.offsetWidth; back.style.transition = top.style.transition = ""; }
      qa(".wtile[data-w]").forEach((t) => t.classList.toggle("on", t.dataset.w === k));
    };
    const setPad = (v) => { q(".pad").style.setProperty("--v", v * 100 + "%"); vid.style.setProperty("--p", (5 + v * 18).toFixed(1) + "%"); };
    const setCor = (v) => { q(".cor").style.setProperty("--v", v * 100 + "%"); scr.style.setProperty("--r", (v * 1.3).toFixed(2) + "em"); };
    const scrollTo = (sel) => { const max = Math.max(0, ii.offsetHeight - ii.parentElement.offsetHeight * .92); ii.style.translate = sel ? `0 ${-Math.min(max, $(sel, ii).offsetTop - 8)}px` : "0 0"; };
    const mm = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    const fill = (n, txt) => { st.innerHTML = txt; nbar.hidden = n == null; if (n != null) nbar.style.setProperty("--x", n + "%"); };
    const fillers = qa(".w.f"), gaps = qa(".gap");
    const setCut = (on) => {
      fillers.forEach((w) => w.classList.toggle("x", on)); gaps.forEach((g) => g.classList.toggle("x", on));
      qa(".wf .cut").forEach((c) => c.classList.toggle("on", on));
      q(".aft").textContent = on ? "2:18" : "2:41"; q(".dur").textContent = on ? "2:18" : "2:41";
      const all = q(".cbtn.all"); all.classList.toggle("g", !on); all.classList.toggle("gray", on);
      all.innerHTML = on ? `${ic("undo")}<span>Undo clean up</span>` : `${ic("wand")}<span>Clean up everything</span>`;
      ["fil", "pau", "snd"].forEach((c) => q(".cbtn." + c).classList.toggle("on", on));
    };
    const setZoom = (on) => { q(".zsw").classList.toggle("on", on); q(".zmore").classList.toggle("on", on); };
    const setExp = (x) => { ed.dataset.x = x; };
    const setT = (t) => { lc.style.setProperty("--t", t + "%"); q(".ctl .tr i").style.width = t + "%"; q(".wf .phd").style.left = t + "%"; };
    // Where every scene starts from: what the scenes before it left behind.
    const put = (k) => {
      lc.classList.remove("fade"); ptr.style.opacity = 0; qa(".press").forEach((e) => e.classList.remove("press"));
      lc.dataset.v = k === 0 ? "rec" : "ed"; q(".screen").classList.remove("on");
      q(".go span").textContent = "Start recording"; q(".hud .t").textContent = "0:00";
      qa(".row").forEach((r) => r.classList.toggle("on", r === nrow)); q(".proc b").textContent = "";
      fill(null, k >= 2 ? "2:18" : "2:41");
      setCut(k >= 2); setWall(k >= 3 ? "aurora" : "forest", true); setPad(k >= 3 ? .5 : .35); setCor(k >= 3 ? .75 : .45);
      setZoom(k >= 4); scr.style.setProperty("--z", 1); q(".mptr").style.opacity = 0; setExp(""); setT(18); q(".ct").textContent = "0:24";
      qa(".w").forEach((w) => w.classList.remove("cur"));
      ii.style.transition = "none"; scrollTo(k === 3 ? ".fr" : k === 4 ? ".zm" : ""); void ii.offsetWidth; ii.style.transition = "";
    };
    const finalState = () => { put(4); ii.style.translate = "0 0"; setZoom(true); setExp("done"); fill(null, `2:18 ${ic("check", 2.6).replace("<svg", '<svg class="ok"')} Exported`); };
    if (still) { finalState(); return; }

    // the player waits while the window is off screen or the tab hidden; a jump (a tab click) ends a scene at once
    let gen = 0, want = 0, seen = true;
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting)); io.observe(live);
    const wait = async (ms) => {
      const g = gen, end = performance.now() + ms;
      for (;;) {
        await sleep(Math.min(60, Math.max(0, end - performance.now())));
        if (g !== gen || !live.isConnected) throw STOP;
        if (performance.now() >= end && seen && !document.hidden) return;
      }
    };
    const point = async (el, fx = .5, fy = .5, ms = 950) => {
      const L = lc.getBoundingClientRect(), b = el.getBoundingClientRect(), k = lc.offsetWidth / L.width || 1;
      ptr.style.opacity = 1; ptr.style.translate = `${(b.left - L.left + b.width * fx) * k}px ${(b.top - L.top + b.height * fy) * k}px`; await wait(ms);
    };
    const click = async (el, fx, fy) => { await point(el, fx, fy); ptr.classList.add("dn"); el.classList.add("press"); await wait(150); ptr.classList.remove("dn"); el.classList.remove("press"); };
    const drag = async (sl, from, to, set) => {
      await point($("b", sl), .5, .5, 800); ptr.classList.add("dn");
      for (let i = 1; i <= 14; i++) { const v = from + (to - from) * (i / 14); set(v); const L = lc.getBoundingClientRect(), b = sl.getBoundingClientRect(), k = lc.offsetWidth / L.width || 1; ptr.style.transition = "none"; ptr.style.translate = `${(b.left - L.left + b.width * v) * k}px ${(b.top - L.top + b.height / 2) * k}px`; await wait(45); }
      ptr.style.transition = ""; ptr.classList.remove("dn"); await wait(250);
    };
    const meter = qa(".meter i"), lvl = qa(".lvl i");
    let talk = 0;
    const iv = setInterval(() => {
      if (!live.isConnected) return clearInterval(iv);
      if (!seen) return;
      const n = 2 + Math.round(Math.random() * 5 * (talk || .5));
      meter.forEach((m, i) => m.classList.toggle("l", i < n));
      lvl.forEach((l) => l.style.setProperty("--h", (.15 + Math.random() * .85 * (talk || .25)).toFixed(2)));
    }, 140);

    const S = [
      // 0 Record: Start recording, the countdown, the bar at the top while you work, Stop
      async () => {
        await wait(1700); talk = .6;
        const go = q(".go"); await click(go); $("span", go).textContent = "Starting..."; await wait(350);
        ptr.style.opacity = 0; lc.dataset.v = "live";
        const cd = q(".cd");
        for (const n of ["3", "2", "1"]) { cd.textContent = n; cd.classList.remove("on"); void cd.offsetWidth; cd.classList.add("on"); await wait(760); }
        cd.classList.remove("on"); q(".screen").classList.add("on"); talk = 1;
        const t = q(".hud .t"), sshot = q(".screen .sshot");
        let s = 0; const tick = async (ms) => { for (let e = 0; e < ms; e += 250) { await wait(250); if ((e + 250) % 1000 === 0) t.textContent = mm(++s); } };
        const at = async (fx, fy, ms = 1000) => { await point(sshot, fx, fy, 0); await tick(ms); };
        await at(.36, .42); await at(.62, .38); await at(.56, .30, 900);
        await at(.965, .03, 1100); ptr.classList.add("dn"); const rg = q(".screen .ring"); rg.classList.remove("go2"); void rg.offsetWidth; rg.classList.add("go2"); await tick(250); ptr.classList.remove("dn");
        await tick(900);
        const stop = q(".stop"); await point(stop, .45, .5, 0); await tick(1000); stop.classList.add("press"); ptr.classList.add("dn"); await wait(160); stop.classList.remove("press"); ptr.classList.remove("dn");
        talk = 0; ptr.style.opacity = 0; lc.dataset.v = "proc";
        const steps = ["Lining up the microphone", "Removing background noise", "Leveling the voice", "Transcribing", "Finding pauses and fillers"];
        const b = q(".proc b"), lis = qa(".proc li"); lis.forEach((l) => l.classList.remove("on", "now"));
        for (const [i, x] of steps.entries()) { b.textContent = x; b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; fill(null, `<i class="spin"></i>${x}`); lis[i].classList.add("now"); await wait(820); lis[i].classList.replace("now", "on"); }
        await wait(300);
        fill(null, "2:41"); lc.dataset.v = "ed"; await wait(700);
      },
      // 1 Clean up everything: the ums and the long pauses struck through, cut in red on the waveform, the time falls
      async () => {
        await wait(1200);
        for (const w of fillers.slice(0, 2)) { await point(w, .5, .7, 700); }
        const all = q(".cbtn.all"); await click(all, .3, .5); ptr.style.opacity = 0;
        const items = [...fillers, ...gaps], cutsEl = qa(".wf .cut");
        let sec = 161;
        for (const [i, it] of items.entries()) {
          it.classList.add("x"); if (cutsEl[i]) cutsEl[i].classList.add("on");
          const to = Math.round(161 - (23 * (i + 1)) / items.length);
          while (sec > to) { sec--; q(".aft").textContent = mm(sec); await wait(22); }
          await wait(110);
        }
        setCut(true); fill(null, "2:18"); await wait(700);
        // play it: the word being said lit, the cut ones skipped
        const kept = qa(".w:not(.x)").slice(0, 16);
        let t = 4;
        for (const w of kept) { qa(".w.cur").forEach((x) => x.classList.remove("cur")); w.classList.add("cur"); setT(t += 1.3); await wait(260); }
        await wait(500); qa(".w.cur").forEach((x) => x.classList.remove("cur")); await wait(600);
      },
      // 2 Wallpapers: pick one of the 18 waves, then the padding
      async () => {
        await wait(500); scrollTo(".fr"); await wait(1100);
        for (const k of ["ocean", "sunset", "aurora"]) { await click(q(`.wtile[data-w=${k}]`)); setWall(k); await wait(850); }
        await drag(q(".pad"), .35, .5, setPad); await wait(600);
        await drag(q(".cor"), .45, .75, setCor);
        ptr.style.opacity = 0; await wait(1300);
      },
      // 3 Zoom where I click: the preview moves in on the click and rings it
      async () => {
        await wait(500); scrollTo(".zm"); await wait(1100);
        await click(q(".zsw")); setZoom(true); await wait(700); ptr.style.opacity = 0;
        const mp = q(".mptr"), rg = q(".scr .ring");
        mp.style.transition = "none"; mp.style.left = "48%"; mp.style.top = "55%"; void mp.offsetWidth; mp.style.transition = ""; mp.style.opacity = 1;
        await wait(400); mp.style.left = "95.9%"; mp.style.top = "2%"; setT(42); q(".ct").textContent = "1:06"; await wait(1000);
        scr.style.setProperty("--z", 1.8); await wait(900);
        rg.classList.remove("go2"); void rg.offsetWidth; rg.classList.add("go2"); await wait(1800);
        scr.style.setProperty("--z", 1); mp.style.opacity = 0; await wait(1500);
      },
      // 4 Export MP4: the file, framed, counted to 100, and the title and description to write next
      async () => {
        await wait(500); scrollTo(""); await wait(1000);
        await click(q(".exp")); ptr.style.opacity = 0; setExp("run");
        const pc = q(".pc"), pb = q(".prog .bar");
        for (let p = 0; p <= 100; p += 2) { pc.textContent = p; pb.style.setProperty("--x", p + "%"); fill(p, `${ic("share", 2.2)}Exporting ${p}%`); setT(4 + p * .9); await wait(55); }
        setExp("done"); fill(null, `2:18 ${ic("check", 2.6).replace("<svg", '<svg class="ok"')} Exported`);
        await wait(900); await point(q(".yt"), .5, .5); await wait(2600); ptr.style.opacity = 0;
        lc.classList.add("fade"); await wait(700);
      },
    ];
    const TAB = ["framed", "framed", "wallpapers", "zoom", "framed"], JUMP = { framed: 4, wallpapers: 2, zoom: 3 }, LEN = [15, 12, 13, 9, 10.5];
    const tabs = host.closest(".right") ? $$(".seg button", host.closest(".right")) : [];
    const showTab = (k) => tabs.forEach((b) => { const on = b.dataset.k === TAB[k]; b.setAttribute("aria-selected", on); if (on) { b.style.setProperty("--dur", LEN[k] + "s"); b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; } });
    if (tabs.length) tabs[0].parentElement.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-k]"); if (!b || !(b.dataset.k in JUMP)) return;
      e.stopPropagation(); e.stopImmediatePropagation();
      try { window.track?.("cast_view", { view: b.dataset.k }); } catch {}
      want = JUMP[b.dataset.k]; gen++;
    }, true);
    (async () => {
      window.__lvcast = (window.__lvcast || 0) + 1; // live loops, for tests: one per window in the document
      let at = 0;
      for (;;) {
        try {
          for (; at < S.length; at++) { put(at); showTab(at); await S[at](); }
          at = 0;
        } catch (e) {
          if (e !== STOP) throw e;
          if (!live.isConnected) { window.__lvcast--; io.disconnect(); return; }
          at = want; want = 0;
        }
      }
    })();
  };
  (window.GlyphNight.apps ||= {}).cast = mount;
  if (document.body.dataset.page === "cast") {
    const fill = $(".right .fill");
    if (fill) {
      // the page's own turn-taking stops: the window drives the tabs now (the screenshots stay for no-JS)
      try { clearTimeout(vt); } catch {}
      try { window.view = () => {}; } catch {}
      fill.classList.add("lived");
      const box = Object.assign(document.createElement("div"), { className: "live" });
      fill.append(box); fill.dataset.ar = "1.6"; dispatchEvent(new Event("resize"));
      mount(box);
    }
  }
})();
