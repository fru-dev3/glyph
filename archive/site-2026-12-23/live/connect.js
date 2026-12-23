// /connect: Glyph Connect's window, playing itself (the real sidebar: Reach, Connections, Tools, Activity, Tags,
// Needs you; the real pages, in the dark appearance). Four scenes, one per tab: a lapsed sign-in fixed on Reach,
// the write tools picked out on Connections, Mailbox's writes cleared from sync, one tool cut from chat on Tools.
(() => {
  const G = window.GlyphNight;
  if (!G) return;
  const { $, $$, sleep, still, I } = G;
  const ID = "connect";
  const OR = "#D9782F"; // the app's warm "needs you" colour, kept orange (never gold)
  const css = `
.cx-live{position:absolute;inset:0;container-type:size;border-radius:16px;overflow:hidden;background:#242322;box-shadow:0 0 0 1px rgba(255,255,255,.12),0 40px 90px rgba(0,0,0,.55),0 0 120px rgba(0,128,0,.25)}
.cx{position:absolute;inset:0;display:grid;grid-template-columns:21% minmax(0,1fr);font:1.45cqw/1.4 -apple-system,BlinkMacSystemFont,"SF Pro Text",sans-serif;color:#F2F1EF;text-align:left;--or:${OR}}
.cx svg{flex:none}
.cx .mono{font-family:ui-monospace,"SF Mono",Menlo,monospace;font-size:.94em}
.cx-side{margin:.55em 0 .55em .55em;padding:.7em .65em .6em;border-radius:1em;background:#1B1A19;box-shadow:0 0 0 1px rgba(255,255,255,.07),0 .6em 1.6em rgba(0,0,0,.35);display:flex;flex-direction:column;gap:.5em;min-height:0}
.cx-tl{display:flex;align-items:center;gap:.42em;margin:0 0 .35em .15em}.cx-tl i{width:.78em;height:.78em;border-radius:50%;background:#FF5F57}.cx-tl i:nth-child(2){background:#FEBC2E}.cx-tl i:nth-child(3){background:#28C840}
.cx-tl svg{margin-left:auto;width:1.25em;height:1.25em;color:#A9A6A2}
.cx-brand{display:flex;align-items:center;gap:.55em;font-weight:700;font-size:1.05em;white-space:nowrap;padding:0 .1em}.cx-brand img{width:1.65em;height:1.65em;border-radius:.42em}
.cx-brand svg{margin-left:auto;width:1.05em;height:1.05em;color:#A9A6A2}
.cx-srch{display:flex;align-items:center;gap:.45em;padding:.42em .7em;border-radius:.65em;background:rgba(255,255,255,.07);color:#8F8C88;font-size:.95em}.cx-srch svg{width:1em;height:1em}
.cx-nav{position:relative;display:flex;flex-direction:column;gap:.12em}
.cx-nav .hl{position:absolute;left:0;right:0;top:0;height:2.2em;border-radius:.6em;background:rgba(255,255,255,.12);transition:translate .55s cubic-bezier(.45,0,.2,1)}
.cx-nav b{position:relative;display:flex;align-items:center;gap:.65em;height:2.2em;padding:0 .7em;border-radius:.6em;font-weight:500;transition:scale .15s}.cx-nav b svg{width:1.1em;height:1.1em;color:#CFCCC8}
.cx-nav b.press{scale:.95}
.cx-h{margin:.7em .5em .1em;color:#8F8C88;font-size:.84em;font-weight:600}
.cx-ny{display:flex;flex-direction:column}.cx-ny b{display:grid;grid-template-rows:1fr;transition:grid-template-rows .5s,opacity .4s}.cx-ny b>span{min-height:0;overflow:hidden;display:flex;align-items:center;gap:.65em;padding:.35em .7em;font-weight:500}
.cx-ny b.gone{grid-template-rows:0fr;opacity:0}
.cx-o{flex:none;width:.95em;height:.95em;border-radius:50%;border:.13em solid var(--or);box-sizing:border-box}
.cx-o.g{border:0;background:#2FA22F}.cx-o.f{border:0;background:var(--or);position:relative}.cx-o.f::after{content:"!";position:absolute;inset:0;display:grid;place-items:center;color:#1B1A19;font-size:.7em;font-weight:900}
.cx-o.d{border:.13em dotted #8F8C88}.cx-k svg{width:.95em;height:.95em;transition:rotate .4s}
.cx-o.x{border-color:#8F8C88;position:relative}.cx-o.x::after{content:"";position:absolute;left:50%;top:-.05em;bottom:-.05em;width:.12em;margin-left:-.06em;background:#8F8C88;rotate:45deg}
.cx-foot{margin-top:auto;display:flex;align-items:center;gap:.45em;color:#A9A6A2;font-size:.82em;padding:0 .3em}.cx-foot i{width:.55em;height:.55em;border-radius:50%;background:#2FA22F;box-shadow:0 0 .6em #2FA22F}
.cx-main{position:relative;min-width:0;overflow:hidden;padding:2.1em 2.2em 1em 2.2em;transition:opacity .45s}
.cx-main.out{opacity:0}
.cx-in{animation:cxin .55s cubic-bezier(.16,1,.3,1) both}
@keyframes cxin{from{opacity:0;translate:0 .9em;scale:.985}}
.cx-top{display:flex;align-items:center;gap:1em;margin-bottom:1em}
.cx-t{flex:1;min-width:0;font-size:2.15em;font-weight:700;letter-spacing:-.01em;line-height:1.15;white-space:nowrap}
.cx-t.s{font-size:1.85em}
.cx-go{flex:none;padding:.5em 1.1em;border-radius:999px;background:linear-gradient(#1A9A1A,#008000);font-weight:600;box-shadow:0 .4em 1em rgba(0,128,0,.35)}
.cx-tiles{display:grid;grid-template-columns:repeat(5,1fr);gap:.8em;margin-bottom:1.2em}
.cx-tile{padding:.6em 1em .7em;border-radius:.8em;background:rgba(255,255,255,.045);box-shadow:inset 0 0 0 1px rgba(255,255,255,.05)}
.cx-tile b{display:block;font-size:2.4em;font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums;font-family:ui-rounded,-apple-system,sans-serif;transition:color .4s}
.cx-tile small{color:#A9A6A2;font-size:.92em;white-space:nowrap}
.cx-k{margin:.2em 0 .45em;color:#A9A6A2;font-size:.82em;font-weight:700;letter-spacing:.09em;text-transform:uppercase;display:flex;justify-content:space-between}
.cx-k span{letter-spacing:0;text-transform:none;font-weight:500;font-size:1.1em}
.cx-clp{display:grid;grid-template-rows:1fr;transition:grid-template-rows .6s cubic-bezier(.45,0,.2,1),opacity .45s,margin .6s}.cx-clp>div{min-height:0;overflow:hidden}
.cx-clp.gone{grid-template-rows:0fr;opacity:0;margin-bottom:0!important}
.cx-need{margin-bottom:.75em}
.cx-card{padding:.75em 1em .7em;border-radius:.9em;background:rgba(217,120,47,.07);box-shadow:inset 0 0 0 1px rgba(217,120,47,.4)}
.cx-card .r1{display:flex;align-items:center;gap:.6em}.cx-card .r1 b{font-size:1.12em}.cx-card .r1 em{margin-left:auto;font-style:normal;color:#A9A6A2;font-size:.92em}
.cx-card p{margin:.3em 0 0;color:#CFCCC8}
.cx-card .key{margin:.5em 0 0;padding:.45em .8em;border-radius:.5em;background:rgba(255,255,255,.06);color:#E6E4E1}
.cx-card .act{display:flex;justify-content:flex-end;margin-top:.15em}
.cx-card .act b{padding:.3em .8em;border-radius:.5em;color:var(--or);font-weight:500;background:rgba(217,120,47,.1);transition:scale .15s,background .3s}
.cx-card .act b.press{scale:.92}
.cx-card .act b .dots{display:inline-flex;gap:.18em;margin-left:.4em}.cx-card .act b .dots i{width:.32em;height:.32em;border-radius:50%;background:currentColor;animation:cxdot 1s infinite}.cx-card .act b .dots i:nth-child(2){animation-delay:.15s}.cx-card .act b .dots i:nth-child(3){animation-delay:.3s}
@keyframes cxdot{50%{opacity:.25}}
.cx-open{display:flex;gap:.8em;margin:.2em 0 1em}
.cx-oc{width:13.5em;padding:.6em .9em .65em;border-radius:.8em;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(255,255,255,.05)}
.cx-oc .r1{display:flex;align-items:center;gap:.5em}.cx-oc b{font-size:1.05em}
.cx-oc small{display:block;color:#A9A6A2;font-size:.9em;line-height:1.45}.cx-oc small.w{color:var(--or)}.cx-oc small.d{font-size:.8em;color:#8F8C88}
.cx-oc.new{box-shadow:inset 0 0 0 1px rgba(80,200,80,.5),0 0 1.4em rgba(0,160,0,.25);animation:cxin .6s cubic-bezier(.16,1,.3,1) both}
.cx-more{display:flex;align-items:center;gap:.4em;color:#A9A6A2;font-size:.95em}.cx-more svg{width:.9em;height:.9em}
.cx-sbar{display:flex;align-items:center;gap:.8em;margin-bottom:.75em}
.cx-sbar .f{flex:1;display:flex;align-items:center;gap:.55em;padding:.55em 1em;border-radius:999px;background:rgba(255,255,255,.07);color:#8F8C88}.cx-sbar .f svg{width:1.05em;height:1.05em}
.cx-sbar .mic{display:grid;place-items:center;width:2.3em;height:2.3em;border-radius:50%;background:rgba(0,128,0,.16);color:#3DBB3D}.cx-sbar .mic svg{width:1.1em;height:1.1em}
.cx-sbar small{color:#A9A6A2}
.cx-chips{display:flex;flex-wrap:nowrap;gap:.4em;margin-bottom:.8em}
.cx-chips b{white-space:nowrap;padding:.32em .75em;border-radius:999px;background:rgba(255,255,255,.08);font-weight:500;font-size:.88em;transition:background .3s,color .3s,scale .15s}.cx-chips b span{color:#A9A6A2;margin-left:.35em;transition:color .3s}
.cx-chips b.on{background:rgba(0,160,0,.26);color:#B8F0B8;box-shadow:inset 0 0 0 1px rgba(80,200,80,.5)}.cx-chips b.on span{color:#9CEB9C}
.cx-chips b.press,.cx-row.press{scale:.95}
.cx-list{display:flex;flex-direction:column}
.cx-sec{display:grid;grid-template-rows:1fr;transition:grid-template-rows .55s cubic-bezier(.45,0,.2,1),opacity .4s}.cx-sec>div{min-height:0;overflow:hidden}.cx-sec.gone{grid-template-rows:0fr;opacity:0}
.cx-row{display:grid;grid-template-columns:1.6em minmax(0,1fr) auto;align-items:start;padding:.22em .6em .26em .2em;border-radius:.6em;transition:background .3s,scale .15s}
.cx-row .cx-o{margin-top:.28em}
.cx-row b{display:block;font-weight:600}.cx-row small{display:block;color:#A9A6A2;font-size:.92em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cx-row small i{font-style:normal;margin-left:.6em}.cx-row small i.w{color:var(--or)}
.cx-row em{font-style:normal;color:#A9A6A2;font-size:.92em}
.cx-row.q b{font-weight:400;color:#A9A6A2}.cx-row.hov{background:rgba(255,255,255,.07)}
.cx-back{display:flex;align-items:center;gap:.3em;color:#3DBB3D;font-size:.95em;margin:-.6em 0 .5em}.cx-back svg{width:.9em;height:.9em}
.cx-ah{display:flex;align-items:baseline;gap:1em}.cx-ah .cx-t{flex:1}.cx-ah span{display:flex;align-items:center;gap:.4em;color:#3DBB3D}
.cx-sub{color:#E6E4E1;font-size:1.08em;margin:.15em 0 .3em}
.cx-meta{color:#A9A6A2;font-size:.92em;margin-bottom:.15em}
.cx-mast{display:flex;align-items:center;gap:1em;margin:.9em 0 1em;padding:.75em 1em;border-radius:.9em;background:rgba(255,255,255,.05);font-weight:600;font-size:1.08em}
.cx-tg{position:relative;flex:none;width:3.1em;height:1.65em;border-radius:999px;background:rgba(255,255,255,.14);transition:background .35s,scale .15s;box-shadow:inset 0 1px 2px rgba(0,0,0,.35)}
.cx-tg::after{content:"";position:absolute;left:.17em;top:.17em;width:1.31em;height:1.31em;border-radius:50%;background:#EDEBE8;box-shadow:0 .1em .3em rgba(0,0,0,.4);transition:translate .35s cubic-bezier(.34,1.5,.5,1)}
.cx-tg.on{background:#1F8A1F}.cx-tg.on.s{background:var(--or)}.cx-tg.on::after{translate:1.45em 0}
.cx-tg.press{scale:.9}
.cx-mast .cx-tg{width:2.9em;height:1.55em}.cx-mast .cx-tg::after{width:1.21em;height:1.21em}.cx-mast .cx-tg.on::after{translate:1.35em 0}
.cx-tt{display:grid;grid-template-columns:minmax(0,1fr) 6.5em 6.5em;align-items:center;row-gap:.25em}
.cx-tt .hd{font-weight:600;font-size:.95em;text-align:center}
.cx-tt .bk{font-weight:700;font-size:1.05em;margin-top:.55em}.cx-tt .bk span{font-weight:400;color:var(--or);font-size:.88em;margin-left:.7em}
.cx-tt .an{text-align:center;font-size:.85em;color:#3DBB3D;margin-top:.55em}.cx-tt .an i{font-style:normal;color:#5E5B57;margin:0 .45em}.cx-tt .an b{font-weight:400;padding:.1em .3em;border-radius:.3em;transition:background .3s}.cx-tt .an b.press{background:rgba(61,187,61,.22)}
.cx-tt .tn{padding:.25em 0}.cx-tt .c{display:flex;justify-content:center}
.cx-tags{display:flex;gap:.45em;flex-wrap:wrap;margin-top:.3em}.cx-tags b{padding:.3em .85em;border-radius:999px;background:rgba(255,255,255,.08);font-weight:500;font-size:.93em}.cx-tags b.on{background:#1F8A1F}
.cx-trow{display:grid;grid-template-columns:9em minmax(0,1fr) 6.5em 6.5em;align-items:center;padding:.48em 0;border-bottom:1px solid rgba(255,255,255,.05);border-radius:.5em}
.cx-trow small{margin-left:.6em;color:#A9A6A2;font-size:.85em}.cx-trow small.w{color:var(--or)}
.cx-trow .c{display:flex;justify-content:center}
.cx-trow.gone{display:none}
.cx-toast{position:absolute;left:50%;bottom:1.4em;translate:-50% 0;max-width:86%;padding:.65em 1.3em;border-radius:999px;background:rgba(52,50,48,.92);box-shadow:0 0 0 1px rgba(0,128,0,.45),0 .8em 2em rgba(0,0,0,.45);backdrop-filter:blur(10px);white-space:nowrap;font-size:.98em;animation:cxtoast .5s cubic-bezier(.16,1,.3,1) both}
@keyframes cxtoast{from{opacity:0;translate:-50% 1em}}
.cx-ptr{position:absolute;z-index:5;left:0;top:0;width:1.7em;height:1.7em;opacity:0;transition:translate .9s cubic-bezier(.45,0,.2,1),opacity .3s;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5));pointer-events:none}
.cx-ptr.tap::before{content:""}
.cx-ring{position:absolute;z-index:4;width:2.4em;height:2.4em;margin:-1.2em 0 0 -1.2em;border-radius:50%;border:.15em solid rgba(156,235,156,.9);animation:cxring .55s ease-out forwards;pointer-events:none}
@keyframes cxring{from{scale:.3;opacity:1}to{scale:1.3;opacity:0}}
.cx.still *{animation:none!important;transition:none!important}
/* small windows (the hero at 1024 wide is about 470px): bigger type, less on screen, never smaller text */
@container (max-width:620px){
.cx{font-size:2.05cqw;grid-template-columns:25% minmax(0,1fr)}
.cx-side{margin:.45em 0 .45em .45em;padding:.6em .5em .5em;gap:.4em}
.cx-brand{font-size:.95em;gap:.4em}.cx-brand svg,.cx-tl svg{display:none}.cx-srch{padding:.35em .55em}.cx-foot{padding:0 .1em}
.cx-nav b{gap:.5em;padding:0 .5em;height:2em}.cx-nav .hl{height:2em}
.cx-ny b>span{padding:.3em .5em;gap:.5em}
.cx-h{margin:.5em .5em 0}
.cx-main{padding:1.1em 1.1em .6em 1.2em}
.cx-top{margin-bottom:.7em;gap:.6em}.cx-t{font-size:1.6em}.cx-t.s{font-size:1.25em;white-space:normal}
.cx-go{padding:.4em .8em;font-size:.9em}
.cx-tiles{gap:.4em;margin-bottom:.7em}.cx-tile{padding:.4em .55em .45em}.cx-tile b{font-size:1.6em}.cx-tile small{font-size:.85em;white-space:normal;line-height:1.15;display:block}
.cx-k{font-size:.82em;margin:.1em 0 .3em}
.cx-need{margin-bottom:.5em}.cx-card{padding:.5em .7em}.cx-card .key,.cx-more,.cx-oc small.d{display:none}
.cx-card .act{margin-top:-1.35em}.cx-card p{margin-right:7.5em}
.cx-open{margin:.1em 0 0;gap:.5em}.cx-oc{width:auto;flex:1;padding:.45em .6em .5em}
.cx-sbar{margin-bottom:.5em}.cx-sbar .f{padding:.4em .8em}.cx-sbar .mic{width:2em;height:2em}
.cx-chips{margin-bottom:.5em;gap:.3em}.cx-chips b{font-size:.85em;padding:.28em .6em}.cx-chips [data-f="mcp"],.cx-chips [data-f="api"],.cx-chips [data-f="has write tools"],.cx-chips [data-f="not connected"]{display:none}
.cx-row{padding:.12em .4em .14em .1em}.cx-row small{font-size:.88em}.cx-row.q small{display:none}
.cx-sec[data-s="o"]{display:none}
.cx-back{margin:-.3em 0 .3em}.cx-sub{font-size:1em}.cx-meta+.cx-meta{display:none}
.cx-mast{margin:.5em 0 .6em;padding:.5em .8em;font-size:1em}
.cx-tt{grid-template-columns:minmax(0,1fr) 5.8em 5.8em}.cx-tt .an i{margin:0 .3em}.cx-tt .bk span{display:none}.cx-tt .bk,.cx-tt .an{margin-top:.3em}.cx-tt .tn{padding:.12em 0}
.cx-tg{width:2.6em;height:1.4em}.cx-tg::after{width:1.1em;height:1.1em;top:.15em;left:.15em}.cx-tg.on::after{translate:1.2em 0}
.cx-k.wg,.cx-tags{display:none}
.cx-trow{grid-template-columns:5em minmax(0,1fr) 4.6em 4.6em;padding:.3em 0}
.cx-toast{font-size:.9em;bottom:.8em;padding:.5em 1em;max-width:94%}
}
`;
  const P = {
    side: "M3 5h18v14H3zM9 5v14",
    gear: "M12 15a3 3 0 100-6 3 3 0 000 6M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z",
    search: "M11 18a7 7 0 100-14 7 7 0 000 14M21 21l-5-5",
    reach: "M12 12h.01M8.5 8.5a5 5 0 000 7M15.5 8.5a5 5 0 010 7M5.6 5.6a9 9 0 000 12.8M18.4 5.6a9 9 0 010 12.8",
    conn: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
    tools: "M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.8-3.8a6 6 0 01-7.9 7.9l-6.9 6.9a2.1 2.1 0 01-3-3l6.9-6.9a6 6 0 017.9-7.9z",
    act: "M3 5h18v14H3zM7 9h10M7 13h10M7 17h6",
    tag: "M9 4L7 20M17 4l-2 16M4 9h16M3 15h16",
    mic: "M12 3a3 3 0 00-3 3v6a3 3 0 006 0V6a3 3 0 00-3-3zM5 11a7 7 0 0014 0M12 18v3",
    left: "M15 18l-6-6 6-6", right: "M9 6l6 6-6 6",
  };
  const tg = (on, s, k = "") => `<i class="cx-tg${on ? " on" : ""}${s ? " s" : ""}"${k ? ` data-t="${k}"` : ""}></i>`;
  const nav = [["reach", P.reach, "Reach"], ["connections", P.conn, "Connections"], ["tools", P.tools, "Tools"], ["activity", P.act, "Activity"], ["tags", P.tag, "Tags"]];

  function mount(host) {
    if (!document.getElementById("live-" + ID)) { const s = document.createElement("style"); s.id = "live-" + ID; s.textContent = css; document.head.append(s); }
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    const box = document.createElement("div");
    box.className = "cx-live"; box.setAttribute("aria-hidden", "true");
    box.innerHTML = `<div class="cx${still ? " still" : ""}">
      <div class="cx-side"><div class="cx-tl"><i></i><i></i><i></i>${I(P.side)}</div>
        <div class="cx-brand"><img src="/family/connect-tile.svg" alt="">Glyph Connect${I(P.gear)}</div>
        <div class="cx-srch">${I(P.search)}Search</div>
        <div class="cx-nav"><i class="hl"></i>${nav.map(([k, d, n]) => `<b data-n="${k}">${I(d)}${n}</b>`).join("")}</div>
        <div class="cx-h">Needs you</div>
        <div class="cx-ny"><b data-ny="boards"><span><i class="cx-o"></i>Boards</span></b><b data-ny="ledger"><span><i class="cx-o"></i>Ledger</span></b></div>
        <div class="cx-foot"><i></i>Reading your vault</div></div>
      <div class="cx-main"></div>
      <svg class="cx-ptr" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg></div>`;
    host.append(box);
    const root = $(".cx", box), main = $(".cx-main", box), ptr = $(".cx-ptr", box), hl = $(".cx-nav .hl", box);
    // Our own player: pauses off screen, hidden or held, and ends the loop (throws) once the window leaves the
    // document, so a host that removes and remounts it never leaves a second loop running.
    let seen = true; new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(box);
    let gen = 0, hold = false, cur = -1;
    const fast = still;
    const wait = async (ms) => {
      const g = gen;
      if (!fast) { await sleep(ms); while ((hold || !seen || document.hidden) && box.isConnected && g === gen) await sleep(250); }
      if (g !== gen || !box.isConnected) throw 0;
    };
    const rel = (el) => { const L = root.getBoundingClientRect(), b = el.getBoundingClientRect(); return [b.left - L.left, b.top - L.top, b.width, b.height]; };
    const point = async (el, fx = .5, fy = .55) => {
      if (fast) return;
      const [x, y, w, h] = rel(el);
      ptr.style.opacity = 1; ptr.style.translate = `${x + w * fx}px ${y + h * fy}px`; await wait(950);
    };
    const click = async (el, fx, fy) => {
      await point(el, fx, fy);
      if (fast) return;
      const [x, y, w, h] = rel(el);
      const r = document.createElement("i"); r.className = "cx-ring"; r.style.left = x + w * (fx ?? .5) + "px"; r.style.top = y + h * (fy ?? .55) + "px";
      root.append(r); setTimeout(() => r.remove(), 600);
      el.classList.add("press"); await wait(170); el.classList.remove("press");
    };
    const hide = () => { ptr.style.opacity = 0; };
    const count = async (el, to, ms = 700) => {
      const from = +el.textContent || 0;
      if (fast || from === to) { el.textContent = to; return; }
      const n = Math.max(1, Math.round(ms / 45));
      for (let i = 1; i <= n; i++) { el.textContent = Math.round(from + (to - from) * (1 - (1 - i / n) ** 3)); await wait(45); }
    };
    const toast = (msg) => { $(".cx-toast", main)?.remove(); main.insertAdjacentHTML("beforeend", `<div class="cx-toast">${msg}</div>`); };
    const select = (k) => {
      const b = $(`.cx-nav b[data-n="${k}"]`, box), nb = $(".cx-nav", box);
      hl.style.opacity = b ? 1 : 0;
      if (b) hl.style.translate = `0 ${b.getBoundingClientRect().top - nb.getBoundingClientRect().top}px`;
    };
    const needs = (ids) => $$(".cx-ny b", box).forEach((b) => b.classList.toggle("gone", !ids.includes(b.dataset.ny)));
    const stagger = async (els, ms = 90) => { for (const e of els) { e.classList.add("cx-in"); e.style.opacity = ""; await wait(ms); } };
    const veil = (els) => { if (!fast) els.forEach((e) => (e.style.opacity = 0)); };
    const goNav = async (k) => { const b = $(`.cx-nav b[data-n="${k}"]`, box); await click(b); select(k); };

    // ---------- 1. Reach: one number first; a lapsed sign-in, fixed ----------
    async function reach() {
      select("reach"); needs(["boards", "ledger"]);
      main.classList.remove("out"); main.innerHTML = `<div class="cx-top"><div class="cx-t">Your agents can reach 5 of 8.</div><b class="cx-go">Connect something</b></div>
        <div class="cx-tiles">${[["needs you", 2, OR], ["failing", 1, OR], ["open", 2, "#3DBB3D"], ["off", 1, "#CFCCC8"], ["not connected", 2, "#CFCCC8"]].map(([w, n, c]) => `<div class="cx-tile"><b style="color:${c}" data-c="${w}">0</b><small>${w}</small></div>`).join("")}</div>
        <div class="cx-k">Needs you</div>
        <div class="cx-clp cx-need" data-card="boards"><div><div class="cx-card"><div class="r1"><i class="cx-o"></i><b>Boards</b><em>Dev</em></div><p>Claude says this one needs signing in again.</p><div class="act"><b>Sign in again</b></div></div></div></div>
        <div class="cx-clp cx-need"><div><div class="cx-card"><div class="r1"><i class="cx-o"></i><b>Ledger</b><em>Wealth</em></div><p>2 keys are missing, so the sync has not run.</p><div class="key mono">LEDGER_CLIENT_ID, LEDGER_SECRET</div><div class="act"><b>Show me how</b></div></div></div></div>
        <div class="cx-k">Open</div>
        <div class="cx-open"><div class="cx-oc"><div class="r1"><i class="cx-o g"></i><b>Mailbox</b></div><small>MCP, Claude</small><small class="w">2 write, 1 sync</small><small class="d">26 Oct</small></div>
          <div class="cx-oc"><div class="r1"><i class="cx-o g"></i><b>Pages</b></div><small>MCP, Claude</small><small>1 write, 0 sync</small><small class="d">24 Oct</small></div></div>
        <div class="cx-more">2 more in your registry that nothing reaches.${I(P.right)}</div>`;
      const parts = [...main.children].slice(1); veil(parts);
      await wait(350); await stagger(parts.slice(0, 1), 0);
      const tiles = $$(".cx-tile b", main);
      await Promise.all(tiles.map((t, i) => sleep(i * 90).then(() => count(t, [2, 1, 2, 1, 2][i], 800))).concat(stagger(parts.slice(1), 140)));
      await wait(1300);
      const btn = $('[data-card="boards"] .act b', main);
      await click(btn);
      btn.innerHTML = 'Working on it<span class="dots"><i></i><i></i><i></i></span>'; hide();
      await wait(1700);
      $('[data-card="boards"]', main).classList.add("gone"); needs(["ledger"]);
      // open tiles sort by last reached, so a board nothing has reached yet goes last, "never"
      $(".cx-open", main).insertAdjacentHTML("beforeend", `<div class="cx-oc new"><div class="r1"><i class="cx-o g"></i><b>Boards</b></div><small>MCP, Claude</small><small>0 write, 0 sync</small><small class="d">never</small></div>`);
      await Promise.all([count($('[data-c="needs you"]', main), 1, 500), count($('[data-c="open"]', main), 3, 500)]);
      await wait(2600);
    }

    // ---------- 2. Connections: every app by state; the ones that can write ----------
    const crow = (st, name, sub, extra, when, k = "") => `<div class="cx-row"${k ? ` data-a="${k}"` : ""}><i class="cx-o ${st}"></i><span><b>${name}</b><small>${sub}${extra}</small></span><em>${when}</em></div>`;
    async function connections() {
      needs(["ledger"]);
      if (!fast) await goNav("connections"); else select("connections");
      main.classList.remove("out"); main.innerHTML = `<div class="cx-sbar"><span class="f">${I(P.search)}Search apps and tools</span><i class="mic">${I(P.mic)}</i><small>8 apps</small></div>
        <div class="cx-chips">${[["needs you", 1], ["failing", 1], ["open", 3], ["off", 1], ["not connected", 2], ["mcp", 3], ["api", 3], ["has write tools", 2]].map(([w, n]) => `<b data-f="${w}">${w}<span>${n}</span></b>`).join("")}</div>
        <div class="cx-list">
          <div class="cx-sec" data-s="n"><div><div class="cx-k">Needs you (1)</div>${crow("", "Ledger", "API · Wealth", "", "never")}</div></div>
          <div class="cx-sec" data-s="f"><div><div class="cx-k">Failing (1)</div>${crow("f", "Weather", "API · Home", "", "never")}</div></div>
          <div class="cx-sec"><div><div class="cx-k">Open (3)</div>
            ${crow("g", "Mailbox", "MCP · Email", '<i class="w">4 tools, 2 write, 1 sync</i>', "26 Oct", "mail")}
            ${crow("g", "Pages", "MCP · Productivity · Notes", "<i>2 tools, 1 write, 0 sync</i>", "24 Oct")}
            ${crow("g", "Boards", "MCP · Dev", "<i>1 tools, 0 write, 0 sync</i>", "never")}</div></div>
          <div class="cx-sec" data-s="o"><div><div class="cx-k">Off (1)</div>${crow("x", "Old Address Book", "browser", "", "")}</div></div>
          <div class="cx-sec" data-s="x"><div><div class="cx-k" style="justify-content:flex-start;gap:.4em">not connected (2) ${I(P.right)}</div>
            <div class="cx-clp cx-nc gone"><div>${crow("", "Shopping", "browser · Home", "", "").replace('cx-o ', 'cx-o d ').replace('cx-row"', 'cx-row q"')}${crow("", "Calendar", "API · Family", "", "").replace('cx-o ', 'cx-o d ').replace('cx-row"', 'cx-row q"')}</div></div></div></div></div>`;
      const rows = [$(".cx-sbar", main), $(".cx-chips", main), ...$$(".cx-k, .cx-row", main)]; veil(rows);
      await wait(250); await stagger(rows, 75);
      await wait(900);
      const nc = $('[data-s="x"]', main);
      await click($(".cx-k", nc), .1, .5); hide();
      nc.querySelector(".cx-k svg").style.rotate = "90deg";
      $(".cx-nc", nc).classList.remove("gone");
      await stagger($$(".cx-nc .cx-row", nc), 110);
      await wait(1300);
      const mail = $('[data-a="mail"]', main);
      await point(mail, .3, .5); mail.classList.add("hov"); await wait(350);
      await click(mail, .3, .5);
      await wait(250);
    }

    // ---------- 3. One app: Mailbox's switches; no write runs unattended ----------
    async function app() {
      needs(["ledger"]); select(null);
      const tr = (name, s, c, k) => `<span class="tn">${name}</span><span class="c">${tg(s, true, k + "s")}</span><span class="c">${tg(c, false, k + "c")}</span>`;
      main.classList.remove("out"); main.innerHTML = `<div class="cx-back">${I(P.left)}All connections</div>
        <div class="cx-ah"><div class="cx-t">Mailbox</div><span><i class="cx-o g"></i>open</span></div>
        <div class="cx-sub">Claude has had this connected since you signed in.</div>
        <div class="cx-meta mono">MCP · acme.ai Mailbox · https://mail.example.com/mcp</div>
        <div class="cx-meta">Last reached 26 Oct by send_message in the email domain.</div>
        <div class="cx-mast">Agents may reach Mailbox.${tg(true, false)}</div>
        <div class="cx-k">What it can do<span>4 tools</span></div>
        <div class="cx-tt"><span></span><span class="hd">Sync</span><span class="hd">In chat</span>
          <span class="bk">Reads (2)</span><span class="an"><b>all</b><i>|</i><b>none</b></span><span class="an"><b>all</b><i>|</i><b>none</b></span>
          ${tr("search_threads", true, true, "st")}${tr("get_message", true, true, "gm")}
          <span class="bk">Writes (2)<span>These change things outside your vault.</span></span><span class="an"><b>all</b><i>|</i><b data-none>none</b></span><span class="an"><b>all</b><i>|</i><b>none</b></span>
          ${tr("send_message", true, true, "sm")}${tr("trash_thread", false, true, "tt")}</div>
        <div class="cx-k wg" style="margin-top:1em">Where it goes</div>
        <div class="cx-tags"><b class="on">email</b><b>dev</b><b>home</b><b>intel</b><b>notes</b><b>productivity</b><b>wealth</b></div>`;
      const parts = [...main.children]; veil(parts);
      await wait(200); await stagger(parts, 80);
      await wait(1500);
      const none = $("[data-none]", main);
      await click(none);
      $('[data-t="sms"]', main).classList.remove("on"); hide();
      toast("Every write tool of Mailbox can no longer be called by an unattended sync.");
      await wait(3400);
    }

    // ---------- 4. Tools: every tool across every app; one cut from chat ----------
    async function tools() {
      needs(["ledger"]);
      if (!fast) await goNav("tools"); else select("tools");
      const rows = [["Boards", "list_issues", 0, 1, 1], ["Mailbox", "get_message", 0, 1, 1], ["Mailbox", "search_threads", 0, 1, 1], ["Mailbox", "send_message", 1, 0, 1], ["Mailbox", "trash_thread", 1, 0, 1], ["Pages", "create_pages", 1, 0, 1], ["Pages", "list_recent_pages", 0, 1, 1]];
      main.classList.remove("out"); main.innerHTML = `<div class="cx-top"><div class="cx-t s">3 apps expose 7 tools. 3 write. 0 may run unattended.</div></div>
        <div class="cx-sbar"><span class="f">${I(P.search)}Search tool names</span><i class="mic">${I(P.mic)}</i></div>
        <div class="cx-chips"><b data-f="w">writes only<span>3</span></b><b>may run unattended<span>0</span></b></div>
        <div class="cx-trow" style="padding-bottom:0"><span></span><span></span><span class="c" style="font-weight:600">Sync</span><span class="c" style="font-weight:600">In chat</span></div>
        ${rows.map(([a, t, w, s, c]) => `<div class="cx-trow" data-w="${w}"><span>${a}</span><span><span class="mono">${t}</span><small${w ? ' class="w"' : ""}>${w ? "write" : "read"}</small></span><span class="c">${tg(s, true)}</span><span class="c">${tg(c, false, t)}</span></div>`).join("")}`;
      const parts = [...main.children]; veil(parts);
      await wait(200); await stagger(parts, 70);
      await wait(1200);
      const t = $('[data-t="send_message"]', main);
      await click(t); t.classList.remove("on"); hide();
      toast("send_message can no longer be called in chat.");
      await wait(3400);
    }

    const scenes = [["reach", reach, 13000], ["connections", connections, 10500, 1], ["app", app, 9000], ["tools", tools, 9000, 1]];
    const tell = (type, detail) => host.dispatchEvent(new CustomEvent(type, { detail }));
    async function go(i) {
      const g = ++gen; hold = false;
      window.__lvconnect = (window.__lvconnect || 0) + 1; // live loops, for checks
      try { await loop(g, i); } finally { window.__lvconnect--; }
    }
    async function loop(g, i) {
      for (;;) {
        cur = i; tell("lv:scene", { k: scenes[i][0], i, ms: scenes[i][2] });
        hide();
        try { await scenes[i][1](); } catch { return; }
        if (g !== gen || fast) return;
        $(".cx-toast", main)?.remove();
        i = (i + 1) % scenes.length;
        // a scene reached through the sidebar keeps the last page up while the pointer travels; the others fade
        if (!scenes[i][3]) { main.classList.add("out"); try { await wait(450); } catch { return; } }
        if (i === 0) { tell("lv:cycle"); try { await wait(0); } catch { return; } }
      }
    }
    host.addEventListener("lv:go", (e) => { const i = scenes.findIndex((s) => s[0] === e.detail); if (i >= 0 && i !== cur) go(i); });
    host.addEventListener("lv:hold", (e) => (hold = !!e.detail));
    ptr.style.translate = "70cqw 75cqh";
    // the nav highlight is measured, so start once the window has a size
    requestAnimationFrame(() => go(0));
  }

  (G.apps ||= {})[ID] = mount;

  // ---------- on /connect: the window replaces the Mac screenshots, and the tabs follow it ----------
  if (document.body.dataset.page !== ID) return;
  const fill = $(".right .fill");
  if (!fill) return;
  document.head.insertAdjacentHTML("beforeend", `<style>body[data-page=${ID}] .right .fill>.cx-live{transition:opacity .5s}body[data-page=${ID}] .right .fill>.cx-live.off{opacity:0;visibility:hidden;transition:opacity .4s,visibility 0s .4s}
body[data-page=${ID}] #tabs button[aria-selected=true]::after{animation-duration:var(--sd,6s)}body[data-page=${ID}] #tabs.hold button::after{animation-play-state:running}</style>`);
  mount(fill);
  const live = $(".cx-live", fill);
  const tabs = $$("#tabs button"), figs = $$(".view", fill), devs = $$(".seg.dev button");
  const orig = typeof window.view === "function" ? window.view : null;
  let playing = "reach";
  const mark = (n) => {
    const d = figs[n].dataset.d;
    devs.forEach((b) => b.setAttribute("aria-selected", b.dataset.d === d));
    tabs.forEach((b, k) => { b.hidden = b.dataset.d !== d; b.setAttribute("aria-selected", k === n); b.style.animation = "none"; b.offsetWidth; b.style.animation = ""; });
  };
  const showLive = (on) => { live.classList.toggle("off", !on); if (on) figs.forEach((f) => f.classList.remove("on")); };
  // The page's own switcher (inline script) calls view(n) for clicks, the device switch and its timer: Mac views go to
  // the live window, iPhone views stay the real screenshots.
  const mine = (n) => {
    const f = figs[n];
    if (!f) return;
    if (f.dataset.d === "mac") {
      try { vi = n; last.mac = n; clearTimeout(vt); } catch {}
      mark(n); showLive(true);
      fill.dispatchEvent(new CustomEvent("lv:hold", { detail: false }));
      if (f.dataset.k !== playing) { playing = f.dataset.k; fill.dispatchEvent(new CustomEvent("lv:go", { detail: f.dataset.k })); }
    } else {
      fill.dispatchEvent(new CustomEvent("lv:hold", { detail: true }));
      showLive(false); orig && orig(n);
    }
  };
  if (orig) window.view = mine;
  fill.addEventListener("lv:scene", (e) => {
    playing = e.detail.k;
    const n = figs.findIndex((f) => f.dataset.d === "mac" && f.dataset.k === playing);
    if (n < 0 || live.classList.contains("off")) return;
    tabs[n]?.style.setProperty("--sd", e.detail.ms + "ms");
    try { vi = n; last.mac = n; } catch {}
    mark(n);
  });
  // after a full turn, the iPhone gets its six seconds, as the page always did; its timer brings the Mac back
  fill.addEventListener("lv:cycle", () => {
    const n = figs.findIndex((f) => f.dataset.d === "iphone");
    if (n >= 0 && orig && !still) { playing = ""; mine(n); }
  });
  if (orig) mine(Math.max(0, figs.findIndex((f) => f.dataset.d === "mac" && f.dataset.k === playing))); // stops the page's own timer
  figs.forEach((f) => f.classList.remove("on"));
  fill.dataset.ar = "1.556";
  dispatchEvent(new Event("resize"));
})();
