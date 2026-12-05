// /life: Glyph Life's Mac window in its dark appearance, playing itself. The real sidebar (Due, Documents,
// Money out, Cover, Workflows, Tags), the real pages and their wording, one story across four scenes:
// keep a charge on Due, say yes to a waiting document, cancel a subscription in Money out, run a workflow.
(() => {
  const { $, $$, sleep, still, I } = window.GlyphNight;

  const css = `
.lf-win{position:absolute;inset:0;display:grid;grid-template-columns:26.5% minmax(0,1fr);grid-template-rows:minmax(0,1fr);font-size:max(1.48cqw,9.6px);line-height:1.35;color:#F5F5F7;text-align:left;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif;background:radial-gradient(120% 80% at 70% 0%,#252528,#1B1B1D 60%);-webkit-font-smoothing:antialiased}
.lf-win svg{display:block}
.lf-side{position:relative;margin:.6em 0 .6em .6em;padding:.75em .65em .7em;border-radius:1.15em;background:linear-gradient(#2E2E31,#29292C);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.08),inset 0 1px 0 rgba(255,255,255,.06),0 .6em 1.6em rgba(0,0,0,.35);display:flex;flex-direction:column;gap:.55em;min-height:0}
.lf-top{display:flex;align-items:center;gap:.42em;padding:0 .1em}.lf-top i{width:.78em;height:.78em;border-radius:50%;background:#FF5F57}.lf-top i:nth-child(2){background:#FEBC2E}.lf-top i:nth-child(3){background:#28C840}
.lf-top svg{margin-left:auto;width:1.25em;height:1.25em;color:#8E8E93}
.lf-brand{display:flex;align-items:center;gap:.55em;margin-top:.45em;padding:0 .1em;font-weight:700;font-size:1.12em}
.lf-brand img{width:1.75em;height:1.75em;border-radius:.45em;box-shadow:0 .15em .4em rgba(0,0,0,.35)}
.lf-brand svg{margin-left:auto;width:1.05em;height:1.05em;color:#8E8E93}
.lf-srch{display:flex;align-items:center;gap:.45em;padding:.42em .7em;border-radius:.6em;background:rgba(255,255,255,.07);color:#8E8E93;font-size:.92em}.lf-srch svg{width:1em;height:1em}
.lf-nav{position:relative;display:flex;flex-direction:column;font-size:.98em}
.lf-nav a{position:relative;z-index:1;display:flex;align-items:center;gap:.62em;height:2.4em;padding:0 .75em;border-radius:.65em;color:#E8E8ED;transition:color .35s}
.lf-nav a svg{flex:none;width:1.12em;height:1.12em;color:#A1A1A6;transition:color .35s}
.lf-nav a b{margin-left:auto;font-weight:500;font-size:.84em;color:#8E8E93;font-variant-numeric:tabular-nums;transition:color .35s,opacity .35s}
.lf-nav a b.bump{animation:lfbump .5s cubic-bezier(.34,1.8,.5,1)}
@keyframes lfbump{40%{scale:1.45}}
.lf-nav a.on,.lf-nav a.on svg{color:#fff}.lf-nav a.on b{color:rgba(255,255,255,.8)}
.lf-pill{position:absolute;left:0;right:0;top:0;height:2.4em;border-radius:.65em;background:linear-gradient(#0E8E0E,#007200);box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 .3em .9em rgba(0,128,0,.35);
  transition:translate .55s cubic-bezier(.65,0,.25,1)}
.lf-foot{margin-top:auto;display:flex;align-items:center;gap:.45em;padding:0 .3em;color:#8E8E93;font-size:.8em}.lf-foot i{width:.55em;height:.55em;border-radius:50%;background:#3DD13D;box-shadow:0 0 .5em rgba(61,209,61,.7)}
.lf-main{position:relative;min-width:0;overflow:hidden;padding:2.3em 2.6em 0;-webkit-mask:linear-gradient(#000 86%,transparent);mask:linear-gradient(#000 86%,transparent)}
/* scrolled: a solid band in the window's own background covers the page above a clean edge, so nothing shows cut through */
.lf-band{position:absolute;z-index:1;left:0;right:0;top:0;height:0;pointer-events:none;background:radial-gradient(120% 80% at 70% 0%,#252528,#1B1B1D 60%);background-size:100cqw 100cqh;opacity:0;transition:opacity .3s}
.lf-band.on{opacity:1}.lf-side{z-index:2}
.lf-pg{width:min(100%,45em);margin:0 auto;display:flex;flex-direction:column;gap:1.05em}
.lf-pg.in>*{animation:lfin .6s cubic-bezier(.16,1,.3,1) both}
.lf-pg.in>:nth-child(2){animation-delay:.06s}.lf-pg.in>:nth-child(3){animation-delay:.12s}.lf-pg.in>:nth-child(4){animation-delay:.18s}.lf-pg.in>:nth-child(5){animation-delay:.24s}.lf-pg.in>:nth-child(n+6){animation-delay:.3s}
@keyframes lfin{from{opacity:0;translate:0 1.1em}}
.lf-hd{display:flex;flex-direction:column;gap:.2em}
.lf-t{margin:0;font-size:2.45em;line-height:1.1;font-weight:800;letter-spacing:-.02em}
.lf-sub{color:#A1A1A6;font-size:1.08em;font-variant-numeric:tabular-nums}
.lf-said{display:grid;grid-template-rows:0fr;transition:grid-template-rows .5s cubic-bezier(.16,1,.3,1)}
.lf-said>div{overflow:hidden;display:flex;gap:.7em;color:#A1A1A6;font-size:1em;opacity:0;transition:opacity .4s .15s}
.lf-said>div span{padding-top:.4em}.lf-said>div b{padding-top:.4em;color:#4AA96C;font-weight:600}
.lf-said.on{grid-template-rows:1fr}.lf-said.on>div{opacity:1}
.lf-cards{display:flex;flex-direction:column;gap:.75em}
.lf-card{position:relative;display:flex;flex-direction:column;gap:.5em;padding:.95em 1.2em .95em 1.4em;border-radius:1.05em;background:linear-gradient(#29292C,#252528);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.09),0 .5em 1.4em rgba(0,0,0,.28);overflow:hidden;transition:height .55s cubic-bezier(.65,0,.25,1),opacity .35s,margin .55s cubic-bezier(.65,0,.25,1),padding .55s,translate .45s}
.lf-card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:#FF7361}
.lf-card.gone{opacity:0;translate:1.5em 0;padding-top:0;padding-bottom:0;margin-top:-.75em}
.lf-lab{font-size:.8em;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#FF7361}
.lf-amt{display:flex;align-items:baseline;gap:.5em;white-space:nowrap}
.lf-amt small{font-size:1em;color:#A1A1A6;font-weight:500}
.lf-amt strong{font-size:2.15em;line-height:1;font-weight:800;letter-spacing:-.01em;font-variant-numeric:tabular-nums}
.lf-amt span{font-size:1.25em;font-weight:500}
.lf-det{color:#A1A1A6;font-size:.92em}
.lf-acts{display:flex;align-items:center;gap:.55em}
.lf-b{display:inline-flex;align-items:center;height:2.25em;padding:0 1.05em;border-radius:999px;background:rgba(255,255,255,.11);font-size:.93em;font-weight:600;white-space:nowrap;transition:scale .15s,background .2s,box-shadow .2s}
.lf-b.g{background:linear-gradient(#0C930C,#007A00);box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 .25em .7em rgba(0,128,0,.3)}
.lf-b.sm{height:1.95em;padding:0 .9em;font-size:.86em}.lf-b.gs{background:rgba(74,169,108,.18);color:#6CC48A}
.lf-b.press{scale:.9}.lf-b.hot{box-shadow:0 0 0 .22em rgba(126,226,126,.28)}
.lf-acts em{margin-left:auto;font-style:normal;color:#A1A1A6;font-size:.84em;white-space:nowrap}
.lf-h{display:flex;align-items:baseline;justify-content:space-between;color:#A1A1A6;font-size:1.06em;font-weight:600;margin-bottom:-.35em}
.lf-h b{font-weight:400;font-size:.92em;font-variant-numeric:tabular-nums}
.lf-sec{display:flex;flex-direction:column;gap:.55em}
.lf-row{display:flex;align-items:center;gap:.9em;padding:.55em .85em;border-radius:.7em;background:rgba(255,255,255,.055);box-shadow:inset 0 0 0 1px rgba(255,255,255,.035);transition:background .3s,opacity .4s,translate .45s}
.lf-row .d{flex:none;width:6.2em;white-space:nowrap;font-weight:500;font-variant-numeric:tabular-nums}
.lf-row .tt{flex:1;min-width:0}.lf-row .tt b{display:block;font-weight:400;font-size:1.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lf-row .tt small{display:block;color:#A1A1A6;font-size:.84em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lf-row em{flex:none;font-style:normal;color:#A1A1A6;font-size:.84em;white-space:nowrap}
.lf-tk{flex:none;display:flex;width:1.6em;justify-content:flex-end}.lf-tk svg{width:1.05em;height:1.05em;margin-left:-.42em;color:#4AA96C}
.lf-tk.w svg{color:#8E8E93}.lf-tk.w svg+svg{display:none}
.lf-tk svg path{stroke-dasharray:24;stroke-dashoffset:0;transition:stroke-dashoffset .4s}
.lf-tk.draw svg path{animation:lfdraw .45s ease-out both}.lf-tk.draw svg+svg path{animation-delay:.18s}
@keyframes lfdraw{from{stroke-dashoffset:24}}
.lf-watch{color:#6E6E73;font-size:.86em;line-height:1.45}
.lf-wait{display:flex;flex-direction:column;gap:.55em;padding:1em 1.15em;border-radius:1.05em;background:linear-gradient(#29292C,#252528);box-shadow:inset 0 0 0 1px rgba(255,255,255,.09),0 .5em 1.4em rgba(0,0,0,.28)}
.lf-wait .lf-h{margin:0}.lf-wait p{margin:0;color:#C7C7CC;font-size:.98em}.lf-wait .lf-b{align-self:flex-start}
.lf-grp{display:flex;align-items:center;gap:.5em;font-weight:600;font-size:1.06em}.lf-grp svg{width:.85em;height:.85em;color:#A1A1A6;transition:rotate .35s}.lf-grp.shut svg{rotate:-90deg}.lf-grp b{font-weight:400;color:#A1A1A6;font-size:.92em}
.lf-fold{display:grid;grid-template-rows:1fr;transition:grid-template-rows .5s cubic-bezier(.16,1,.3,1)}.lf-fold>div{overflow:hidden;display:flex;flex-direction:column;gap:.55em}
.lf-fold.shut{grid-template-rows:0fr}
.lf-new{animation:lfnew 1.6s ease-out}
@keyframes lfnew{0%{opacity:0;translate:0 -.8em;background:rgba(74,169,108,.35)}25%{opacity:1;translate:0 0}100%{background:rgba(255,255,255,.055)}}
.lf-sub2{display:flex;flex-direction:column;gap:.5em;padding:.7em .9em;border-radius:.75em;background:rgba(255,255,255,.055);box-shadow:inset 0 0 0 1px rgba(255,255,255,.035);overflow:hidden;transition:height .55s cubic-bezier(.65,0,.25,1),opacity .35s,margin .55s cubic-bezier(.65,0,.25,1),padding .55s,translate .45s}
.lf-sub2.gone{opacity:0;translate:1.5em 0;padding-top:0;padding-bottom:0;margin-top:-.55em}
.lf-sub2 .hd2{display:flex;align-items:baseline;gap:1em}.lf-sub2 .hd2 strong{flex:none;width:8.8em;font-weight:700;font-size:1.06em;font-variant-numeric:tabular-nums;white-space:nowrap}.lf-sub2 .hd2 span{flex:1;font-size:1.06em}.lf-sub2 .hd2 .lf-tk{flex:none;font-size:1em}
.lf-sub2 .hd2 em{font-style:normal;color:#A1A1A6;font-size:.84em}.lf-sub2 .lf-acts{gap:.45em}.lf-sub2 small{color:#6E6E73;font-size:.8em}
.lf-flow{display:flex;flex-direction:column;gap:.45em;padding:1em 1.15em;border-radius:1.05em;background:linear-gradient(#29292C,#252528);box-shadow:inset 0 0 0 1px rgba(255,255,255,.09),0 .5em 1.4em rgba(0,0,0,.28)}
.lf-flow .nm{display:flex;align-items:baseline;gap:1.1em}.lf-flow .nm b{flex:1;font-size:1.22em;font-weight:600}.lf-flow .nm em{font-style:normal;color:#A1A1A6;font-size:.86em}
.lf-flow .ago{color:#A1A1A6;font-size:.95em}.lf-flow .ev{color:#6E6E73;font-size:.95em}.lf-flow.open .ev{display:none}.lf-flow:not(.open) .bar a{display:none}
.lf-flow .lf-fold>div{gap:.75em;padding-top:.3em}
.lf-flow p{margin:0;font-size:1em}.lf-flow>.lf-fold.shut{margin-bottom:-.45em}
.lf-flow .blk{display:flex;flex-direction:column;gap:.15em}.lf-flow .blk>span{color:#A1A1A6;font-size:.92em}
.lf-flow .lf-h{margin:0}
.lf-steps{display:flex;flex-direction:column;gap:.35em}
.lf-step{display:flex;align-items:center;gap:.7em;min-height:1.95em;transition:color .3s}
.lf-step i{flex:none;width:.95em;height:.95em;border-radius:50%;box-shadow:inset 0 0 0 .13em #6E6E73;display:grid;place-items:center;transition:box-shadow .3s}
.lf-step i svg{width:1em;height:1em;color:#4AA96C;opacity:0;scale:.3;transition:opacity .25s,scale .35s cubic-bezier(.34,1.8,.5,1)}
.lf-step.ok{color:#A1A1A6}.lf-step.ok i{box-shadow:none}.lf-step.ok i svg{opacity:1;scale:1.25}
.lf-step>span:not(.lf-b){flex:1}.lf-step .lf-b{opacity:0;scale:.8;pointer-events:none;transition:opacity .3s,scale .3s}
.lf-flow.run .lf-step:not(.ok) .lf-b{opacity:1;scale:1}.lf-flow:not(.run) .lf-step .lf-b,.lf-step.ok .lf-b{display:none}
.lf-flow .bar{display:flex;align-items:center;gap:.6em;margin-top:.2em}.lf-flow .bar a{margin-left:auto;color:#4AA96C;font-weight:600;font-size:.93em}
.lf-prog{height:.28em;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden}.lf-prog i{display:block;height:100%;width:0;border-radius:inherit;background:linear-gradient(90deg,#008000,#4AA96C);transition:width .6s cubic-bezier(.16,1,.3,1)}
.lf-ptr{position:absolute;z-index:9;left:0;top:0;width:1.75em;height:1.75em;opacity:0;transition:translate .95s cubic-bezier(.45,0,.2,1),opacity .3s;filter:drop-shadow(0 .15em .25em rgba(0,0,0,.55));pointer-events:none}
.lf-ring{position:absolute;z-index:8;width:2.4em;height:2.4em;margin:-1.2em 0 0 -1.2em;border-radius:50%;border:.15em solid rgba(126,226,126,.8);animation:lfring .6s ease-out forwards;pointer-events:none}
@keyframes lfring{from{scale:.2;opacity:1}to{scale:1.4;opacity:0}}
.lf-win.fade .lf-main{opacity:0;transition:opacity .45s}
.views .live.lf-host{position:absolute;inset:0;z-index:1}
.views.lf-on>.view[data-d=mac]{display:none}
.views .live.lf-host[hidden]{display:none}
#tabs button[data-d=mac][aria-selected=true]::after{animation-duration:var(--dur,6s)}
/* small windows (the 1024px page, the phone-width home stage): bigger type, less on screen, never smaller text */
@container (max-width:620px){
  .lf-win{font-size:2.15cqw;grid-template-columns:30% minmax(0,1fr)}
  .lf-side{margin:.5em 0 .5em .5em;padding:.65em .5em .6em;gap:.5em}
  .lf-brand{font-size:1.05em}.lf-brand>svg,.lf-top>svg{display:none}
  .lf-nav a{padding:0 .55em;gap:.5em}
  .lf-foot,.lf-lab,.lf-sub2 small{font-size:.82em}
  .lf-main{padding:1.5em 1.3em 0}
  .lf-pg{gap:.9em}
  .lf-t{font-size:2em}
  .lf-amt strong{font-size:1.9em}.lf-amt span{font-size:1.1em}
  .lf-card{padding:.8em 1em .8em 1.15em;gap:.4em}
  .lf-acts>em,.lf-watch,.lf-wait p,.lf-sec.then,.lf-flow .nm em+em{display:none}
  .lf-row{gap:.6em;padding:.5em .7em}.lf-row .d{width:5.2em}
  .lf-row .tt small,.lf-row em,.lf-nav a b,.lf-acts em{font-size:.86em}
  .lf-sub2 .hd2{gap:.6em}.lf-sub2 .hd2 strong{width:auto}.lf-sub2 .hd2 em:has(+.lf-tk){display:none}.lf-sub2 .hd2 span:not(.lf-tk){min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .lf-flow{padding:.85em 1em}.lf-flow .lf-fold>div{gap:.6em}
}
@container (max-width:420px){.lf-win{font-size:2.7cqw;grid-template-columns:minmax(0,1fr)}.lf-side{display:none}}
`;
  if (!document.getElementById("live-life")) document.head.append(Object.assign(document.createElement("style"), { id: "live-life", textContent: css }));

  const ic = {
    due: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h2M14 14h2",
    documents: "M14 3H6a1 1 0 00-1 1v16a1 1 0 001 1h12a1 1 0 001-1V8zM14 3v5h5",
    money: "M3 6h18v12H3zM3 10h18M6.5 14.5h3",
    cover: "M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z",
    workflows: "M20 11a8 8 0 00-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0014.5 4.5L20 16M20 20v-4h-4",
    tags: "M5 9h14M5 15h14M10 4L8 20M16 4l-2 16",
  };
  const NAV = [["due", "Due"], ["documents", "Documents"], ["money", "Money out"], ["cover", "Cover"], ["workflows", "Workflows"], ["tags", "Tags"]];
  const SCENES = ["due", "documents", "money", "workflows"];
  const LEN = [11.6, 10, 10.6, 17]; // seconds each scene plays (measured), for the tab's progress line
  const gear = "M12 15a3 3 0 100-6 3 3 0 000 6M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z";
  const CHK = I("M5 12.5l4.5 4.5L19 7", 2.6);
  const ticks = (s, draw) => `<span class="lf-tk${s === "w" ? " w" : ""}${draw ? " draw" : ""}">${CHK}${CHK}</span>`;
  // The sidebar's counts at the start of each scene: the story carries from one to the next.
  const BADGES = [{ due: 4, documents: 2, money: 3, workflows: 1 }, { due: 3, documents: 2, money: 2, workflows: 1 }, { due: 3, documents: 1, money: 2, workflows: 1 }, { due: 2, documents: 1, money: 1, workflows: 1 }];

  // ---------- the pages ----------
  const card = (id, days, amt, name, det, by, rough) => `<div class="lf-card" data-c="${id}"><div class="lf-lab">Charging in ${days} days</div>
    <div class="lf-amt">${rough ? "<small>about</small>" : ""}<strong>${amt}</strong><span>${name}</span></div><div class="lf-det">${det}</div>
    <div class="lf-acts"><span class="lf-b g">Keep it</span><span class="lf-b">Cancel it</span><em>Decide before ${by}</em></div></div>`;
  const row = (d, t, s, c, tk) => `<div class="lf-row"><span class="d">${d}</span><span class="tt"><b>${t}</b>${s ? `<small>${s}</small>` : ""}</span><em>${c}</em>${tk || ""}</div>`;
  const due = () => `<div class="lf-hd"><h2 class="lf-t">3 charging and 1 lapsing</h2><div class="lf-said"><div><span></span><b>Undo</b></div></div></div>
    <div class="lf-cards">${card("nw", 5, "$74.50", "Northwind Telecom", "Charged every month, last on 26 Oct. The September bill, three lines.", "Thu 26 Nov")}
      ${card("rg", 6, "$28.00", "Riverside Gym", "Charged every month, last on 27 Oct. Payment history.", "Fri 27 Nov")}
      ${card("cf", 7, "$19.00", "Cedar Fitness", "Charged every month, last on 28 Oct. Card statements.", "Sat 28 Nov", true)}</div>
    <div class="lf-sec"><div class="lf-h">Lapsing</div>${row("Thu 3 Dec", "Harbour Mutual declarations page", "Harbour Mutual, expires", "Cover lapses")}</div>
    <div class="lf-sec then"><div class="lf-h">Then<b>2</b></div>${row("Mon 21 Dec", "Open enrolment closes", "Globex benefits", "The window closes")}${row("Tue 5 Jan", "Passport", "State Department, expires", "It expires", ticks("w"))}</div>
    <div class="lf-watch">Watching 4 documents (2 waiting for a yes), 3 of 5 apps priced, 1 policy, 3 workflows.<br>Last filing run today.</div>`;
  const doc = (t, s, x) => `<div class="lf-row"><span class="tt"><b>${t}</b><small>${s}</small></span><em>${x}</em>${ticks("d")}</div>`;
  const group = (g, n, rows, shut) => `<div class="lf-sec" data-g="${g}"><div class="lf-grp${shut ? " shut" : ""}">${I("M6 9l6 6 6-6", 2.6)}${g[0].toUpperCase() + g.slice(1)}<b>${n}</b></div><div class="lf-fold${shut ? " shut" : ""}"><div>${rows}</div></div></div>`;
  const documents = (shut) => `<div class="lf-hd"><h2 class="lf-t">Documents</h2><div class="lf-sub">4 filed, 2 waiting</div></div>
    <div class="lf-wait"><div class="lf-h">Waiting for you<b>2 documents</b></div><p>The filer could not place these on its own. Each one needs a yes, and each yes teaches it a rule.</p><span class="lf-b g">Review in order</span></div>
    ${group("identity", 2, doc("Passport", "State Department, 2024-06-04", "expires 2027-01-05") + doc("Driving licence", "State DMV, 2023-03-14", "expires 2031-03-14"), shut)}
    ${group("policy", 1, doc("Harbour Mutual declarations page", "Harbour Mutual, 2026-01-25 &middot; also filed in 1 place", "expires 2026-12-03"), shut)}
    ${group("tax", 1, doc("W-2 for 2025", "Acme Corp, 2026-01-30", "filed 2026-02-02"), shut)}`;
  const sub = (id, amt, name, next, st, src) => `<div class="lf-sub2" data-s="${id}"><div class="hd2"><strong>${amt}/mo</strong><span>${name}</span><em>next ${next}</em>${st ? ticks(st) : ""}</div>
    ${st ? "" : `<div class="lf-acts"><span class="lf-b sm gs">Keep</span><span class="lf-b sm">Cancel</span></div>`}${src ? `<small>From ${src}</small>` : ""}</div>`;
  const money = () => `<div class="lf-hd"><h2 class="lf-t">Money out</h2><div class="lf-sub"><span data-n="m">$121.50</span> a month, <span data-n="y">$1,458</span> a year</div></div>
    <div class="lf-sec" data-sec="none"><div class="lf-h">No decision<b>2</b></div>${sub("rg", "$28.00", "Riverside Gym", "Fri 27 Nov")}${sub("cf", "about $19.00", "Cedar Fitness", "Sat 28 Nov", "", "card statements")}</div>
    <div class="lf-sec" data-sec="kept"><div class="lf-h">Kept<b>1</b></div>${sub("nw", "$74.50", "Northwind Telecom", "Thu 26 Nov", "d")}</div>
    <div class="lf-sec"><div class="lf-h">Not priced<b>2</b></div><div class="lf-watch">Apps in the registry with no cost on them. Glyph Connect fills a cost in when it visits a service. Glyph Life never writes one.</div></div>`;
  const STEPS = ["Pull the renewal date off every current policy and check it against the board", "Compare the new premium with last year's", "Decide to renew or to shop it", "File the new declarations page"];
  const workflows = () => `<div class="lf-hd"><h2 class="lf-t">Workflows</h2><div class="lf-sub">1 due, 1 active, 1 staged</div></div>
    <div class="lf-sec"><div class="lf-h">Due now<b>1</b></div><div class="lf-flow" data-f="rw"><div class="nm"><b>Renewal Watch</b><em>Insurance</em><em>monthly</em><span class="lf-tk-slot"></span></div>
      <div class="ago">last ran 38 days ago</div><div class="ev">no policy lapses; renewals handled ahead of time</div>
      <div class="lf-fold shut"><div><p>Track every policy's renewal date and flag any coming due so nothing lapses.</p>
        <div class="blk"><div class="lf-h">Watches for</div><span>renewal within 60 days &middot; premium increase &middot; policy expiring</span></div>
        <div class="blk"><div class="lf-h">Done when</div><span>no policy lapses; renewals handled ahead of time</span></div>
        <div class="blk"><div class="lf-h">This run<b class="cnt">not started</b></div><div class="lf-prog"><i></i></div></div>
        <div class="lf-steps">${STEPS.map((s) => `<div class="lf-step"><i>${CHK}</i><span>${s}</span><span class="lf-b sm gs">Done</span></div>`).join("")}</div></div></div>
      <div class="bar"><span class="lf-b g">Run it</span><a>Hand to Glyph Bot</a></div></div></div>
    <div class="lf-sec"><div class="lf-h">Active<b>1</b></div><div class="lf-flow"><div class="nm"><b>Expiry Watch</b><em>Records</em><em>monthly</em></div><div class="ago">last ran 6 days ago</div><div class="ev">nothing expires unnoticed</div></div></div>
    <div class="lf-sec"><div class="lf-h">Staged<b>1</b></div><div class="lf-watch">Not switched on. A staged loop becomes active in Glyph Bot, which owns the file.</div></div>`;
  const PAGES = { due, documents: () => documents(false), money, workflows };

  const mount = (host, opts = {}) => {
    const live = host.classList.contains("live") ? host : host.appendChild(Object.assign(document.createElement("div"), { className: "live" }));
    live.innerHTML = `<div class="lf-win" aria-hidden="true">
      <aside class="lf-side"><div class="lf-top"><i></i><i></i><i></i>${I("M3 5h18v14H3zM9 5v14")}</div>
        <div class="lf-brand"><img src="/family/life-tile.svg" alt="">Glyph Life${I(gear, 1.8)}</div>
        <div class="lf-srch">${I("M11 18a7 7 0 100-14 7 7 0 000 14M21 21l-5-5")}Search Glyph Life</div>
        <nav class="lf-nav"><i class="lf-pill"></i>${NAV.map(([k, n]) => `<a data-k="${k}">${I(ic[k])}${n}<b></b></a>`).join("")}</nav>
        <div class="lf-foot"><i></i>Reading your vault</div></aside>
      <section class="lf-main"><div class="lf-pg"></div></section><i class="lf-band"></i>
      <svg class="lf-ptr" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg></div>`;
    const lf = $(".lf-win", live), pg = $(".lf-pg", lf), ptr = $(".lf-ptr", lf), pill = $(".lf-pill", lf);
    const nav = (k) => $(`.lf-nav a[data-k="${k}"]`, lf);
    const badge = (k, n, bump) => { const b = $("b", nav(k)); b.textContent = n || ""; if (bump) { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); } };
    const select = (k) => { $$(".lf-nav a", lf).forEach((a) => a.classList.toggle("on", a.dataset.k === k)); pill.style.translate = `0 ${NAV.findIndex(([n]) => n === k) * 2.4}em`; };
    const render = (i, enter) => {
      const k = SCENES[i]; select(k);
      for (const [n, v] of Object.entries(BADGES[i])) badge(n, v);
      main.scrollTop = 0; band.classList.remove("on"); pg.className = "lf-pg"; pg.innerHTML = PAGES[k](); if (enter) { void pg.offsetWidth; pg.classList.add("in"); }
    };

    // ---------- motion helpers ----------
    const STOP = {}; let gen = 0, cur = -1;
    // GlyphNight.player's wait never returns for a detached window (it polls while off screen), so wait here
    // and end the loop the moment the window leaves the document (the home page removes it on a tab switch).
    let seen = true; const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting)); io.observe(live);
    const W = (g) => async (ms) => { await sleep(ms);
      for (;;) { if (!live.isConnected) io.disconnect(); if (g !== gen || !live.isConnected) throw STOP; if (seen && !document.hidden) return; await sleep(300); } };
    // the page is taller than the window at small sizes: glide it up so what the pointer goes for is in view
    const main = $(".lf-main", lf);
    // Only when the target would sit in the bottom fade; then scroll to the first clean edge (a section, heading,
    // row or step) that brings it up, and lay that edge just under a solid band as tall as the page's top padding.
    const band = $(".lf-band", lf);
    const reveal = async (w, el) => { const m = main.getBoundingClientRect(), over = el.getBoundingClientRect().bottom - (m.top + m.height * .84);
      if (over <= 0) return;
      const H = parseFloat(getComputedStyle(main).paddingTop), need = main.scrollTop + over, y = (e) => e.getBoundingClientRect().top - m.top + main.scrollTop;
      const edges = $$(".lf-sec,.lf-h,.lf-flow,.blk,.lf-step,.lf-row,.lf-sub2,.lf-card,.lf-wait", pg).map((e) => y(e) - H).filter((t) => t >= need).sort((a, b) => a - b);
      const top = Math.min(edges[0] ?? need, y(el) - H);
      band.style.height = H + "px"; const bx = m.left - lf.getBoundingClientRect().left; band.style.left = bx + "px"; band.style.backgroundPosition = `${-bx}px 0`; band.classList.add("on");
      main.scrollTo({ top, behavior: "smooth" }); await w(450); };
    const at = (el, fx = .5, fy = .5) => { const L = lf.getBoundingClientRect(), b = el.getBoundingClientRect(); return [b.left - L.left + b.width * fx, b.top - L.top + b.height * fy]; };
    const point = async (w, el, fx, fy) => { await reveal(w, el); const [x, y] = at(el, fx, fy); ptr.style.opacity = 1; ptr.style.translate = `${x}px ${y}px`; el.classList.add("hot"); await w(1000); };
    const click = async (w, el) => {
      const [x, y] = at(el, .5, .5); const r = document.createElement("i"); r.className = "lf-ring"; r.style.left = x + "px"; r.style.top = y + "px"; lf.append(r); setTimeout(() => r.remove(), 700);
      el.classList.add("press"); await w(170); el.classList.remove("press", "hot");
    };
    const hide = () => (ptr.style.opacity = 0);
    const count = (el, from, to, fmt, ms = 900) => { const t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3; el.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
    const usd = (v, whole) => "$" + (whole ? Math.round(v).toLocaleString("en-US") : v.toFixed(2));
    const collapse = async (w, el) => { el.style.height = el.offsetHeight + "px"; void el.offsetWidth; el.classList.add("gone"); el.style.height = "0px"; await w(560); el.remove(); };

    // ---------- the scenes ----------
    const PLAY = [
      // Due: three charges nobody has decided about. Keep the first; it leaves, and the counts follow.
      async (w) => {
        await w(1900);
        const nw = $('[data-c="nw"]', pg), keep = $(".lf-b.g", nw);
        await point(w, keep); await click(w, keep);
        const said = $(".lf-said", pg); $("span", said).textContent = "Keeping Northwind Telecom, $74.50 every month."; said.classList.add("on");
        collapse(w, nw).catch(() => {}); $(".lf-t", pg).textContent = "2 charging and 1 lapsing";
        badge("due", 3, true); await w(250); badge("money", 2, true); hide();
        await w(1500);
        const rg = $('[data-c="rg"] .lf-b:not(.g)', pg); await point(w, rg, .5, .5); rg.classList.remove("hot"); await w(900); hide();
        await w(4200);
      },
      // Documents: the groups open, then a waiting document gets its yes and lands filed.
      async (w) => {
        pg.innerHTML = documents(true); pg.classList.remove("in"); void pg.offsetWidth; pg.classList.add("in");
        await w(900);
        for (const g of $$("[data-g]", pg)) { $(".lf-grp", g).classList.remove("shut"); $(".lf-fold", g).classList.remove("shut"); $$(".lf-tk", g).forEach((t) => t.classList.add("draw")); await w(380); }
        await w(900);
        const rv = $(".lf-wait .lf-b", pg); await point(w, rv); await click(w, rv); hide();
        await w(700);
        $(".lf-sub", pg).textContent = "5 filed, 1 waiting"; $(".lf-wait .lf-h b", pg).textContent = "1 document"; badge("documents", 1, true);
        const tax = $('[data-g="tax"]', pg);
        tax.insertAdjacentHTML("beforebegin", group("lease", 1, doc("Lease agreement", "Globex Realty, 2026-11-20", "ends 2027-11-30").replace("lf-tk", "lf-tk draw")));
        tax.previousElementSibling.classList.add("lf-new");
        await w(4600);
      },
      // Money out: the totals count in; cancel one, and it moves under Cancelling with a grey tick.
      async (w) => {
        count($('[data-n="m"]', pg), 0, 121.5, (v) => usd(v)); count($('[data-n="y"]', pg), 0, 1458, (v) => usd(v, true));
        await w(2100);
        const rg = $('[data-s="rg"]', pg), cancel = $(".lf-b:not(.gs)", rg);
        await point(w, cancel); await click(w, cancel); hide();
        await collapse(w, rg);
        $('[data-sec="none"] .lf-h b', pg).textContent = "1";
        $('[data-sec="kept"]', pg).insertAdjacentHTML("afterend", `<div class="lf-sec lf-new" data-sec="cancel"><div class="lf-h">Cancelling<b>1</b></div>${sub("rg", "$28.00", "Riverside Gym", "Fri 27 Nov", "w")}</div>`);
        $('[data-sec="cancel"] .lf-tk', pg).classList.add("draw");
        badge("money", 1, true); await w(250); badge("due", 2, true);
        await w(1400);
        const cf = $('[data-s="cf"] .lf-b.gs', pg); await point(w, cf); cf.classList.remove("hot"); await w(700); hide();
        await w(3000);
      },
      // Workflows: open the Renewal Watch, run it, tick the steps, finish the run.
      async (w) => {
        await w(1500);
        const f = $('[data-f="rw"]', pg), nm = $(".nm b", f);
        await point(w, nm, .3, .5); await click(w, nm); $(".lf-fold", f).classList.remove("shut"); f.classList.add("open");
        await w(1000);
        const run = $(".bar .lf-b", f); await point(w, run); await click(w, run);
        f.classList.add("run"); run.textContent = "Finish the run";
        $(".lf-tk-slot", f).innerHTML = ticks("w", true); $(".ago", f).textContent = "last ran 38 days ago, 0 of 4 steps since Sat 21 Nov";
        const cnt = $(".cnt", f), bar = $(".lf-prog i", f); cnt.textContent = "0 of 4";
        await w(500);
        const steps = $$(".lf-step", f);
        for (let n = 0; n < steps.length; n++) {
          const b = $(".lf-b", steps[n]); await point(w, b); await click(w, b);
          steps[n].classList.add("ok"); cnt.textContent = `${n + 1} of 4`; bar.style.width = `${(n + 1) * 25}%`;
          $(".ago", f).textContent = `last ran 38 days ago, ${n + 1} of 4 steps since Sat 21 Nov`;
          await w(250);
        }
        await point(w, run); await click(w, run); hide();
        run.style.display = "none"; $(".lf-tk-slot", f).innerHTML = ticks("d", true);
        await w(4000);
      },
    ];

    const run = async (i, g) => {
      const w = W(g); window.__lvlife = (window.__lvlife || 0) + 1;
      try {
      for (;;) {
        cur = i; lf.classList.remove("fade"); ptr.style.opacity = 0;
        render(i, true); opts.onScene?.(i);
        await PLAY[i](w);
        lf.classList.add("fade"); await w(480);
        i = (i + 1) % PLAY.length;
        if (i === 0 && opts.onLoop?.()) { gen++; return; }
      }
      } finally { window.__lvlife--; }
    };
    const go = (i) => {
      gen++; cur = i;
      if (still) { render(i); opts.onScene?.(i); return; }
      const g = gen; run(i, g).catch((e) => { if (e !== STOP) throw e; });
    };
    const stop = () => { gen++; ptr.style.opacity = 0; };
    go(opts.start || 0);
    return { go, stop, get scene() { return cur; }, live };
  };

  (window.GlyphNight.apps ||= {}).life = (host) => { mount(host); };

  // ---------- on /life: replace the Mac screenshots, and let the tabs follow and pick the scenes ----------
  if (document.body.dataset.page !== "life") return;
  const fill = $(".right .fill"); if (!fill) return;
  const box = Object.assign(document.createElement("div"), { className: "live lf-host" });
  fill.append(box); fill.classList.add("lf-on"); fill.dataset.ar = "1.6"; dispatchEvent(new Event("resize"));
  const vw = $$(".view", fill), tabs = $$("#tabs button"), orig = window.view;
  const idx = (k) => vw.findIndex((v) => v.dataset.k === k);
  let quiet = false;
  const mark = (i) => tabs.forEach((b) => b.style.setProperty("--dur", LEN[i] + "s"));
  const ctl = mount(box, {
    // the loop moved on: show it on the tabs through the page's own view(), without its timer
    onScene: (i) => { mark(i); if (typeof orig !== "function") return; quiet = true; window.view(idx(SCENES[i])); quiet = false; },
    // after the Mac's four, the iPhone takes a turn (as the page always did), unless the pointer rests on it
    onLoop: () => { let held = false; try { held = vh; } catch {} if (held || still || typeof orig !== "function") return false; const n = vw.findIndex((v) => v.dataset.d === "iphone"); window.view(n); return true; },
  });
  if (typeof orig === "function") {
    // Every way the page changes screens (a tab, the device switch, its timer, the pointer leaving) goes through view().
    window.view = (n) => {
      orig(n);
      const i = SCENES.indexOf(vw[n]?.dataset.k);
      box.hidden = i < 0;
      if (i < 0) { ctl.stop(); return; }
      try { clearTimeout(vt); } catch {}
      if (!quiet && i !== ctl.scene) ctl.go(i);
      else if (!quiet && box.dataset.idle) ctl.go(i);
      delete box.dataset.idle;
    };
    // a scene stopped for the iPhone restarts when the Mac comes back, even on the same tab
    const st = ctl.stop; ctl.stop = () => { st(); box.dataset.idle = 1; };
    window.view(idx(SCENES[0]));
  }
})();
