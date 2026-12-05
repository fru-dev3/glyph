// /wealth: Glyph Wealth's window, playing itself (the real sidebar and screens: Today, Accounts, Cash flow,
// Portfolio, Scenarios). Its one rule on show: it never invents a number. Read and sourced figures count,
// a claim stays outside every total, and what it has not been told says "not known yet", never a zero.
// Demo data only. The mount works in any host (the home page plays it too); the page glue at the end
// puts it in this page's .right .fill and wires the tabs.
(() => {
  const G = window.GlyphNight;
  if (!G) return;
  const { $, $$, sleep, still, I } = G;
  const PAGE = "wealth";

  const CSS = `
.wz{position:relative;container-type:size;border-radius:16px;overflow:hidden;background:#1B1B1D;box-shadow:0 0 0 1px rgba(255,255,255,.12),0 40px 90px rgba(0,0,0,.55),0 0 120px rgba(0,128,0,.25)}
.wz *{box-sizing:border-box}
.wz-w{position:absolute;inset:0;display:grid;grid-template-columns:22% minmax(0,1fr);font-size:1.5cqw;line-height:1.32;color:#F5F5F7;text-align:left;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",sans-serif;font-variant-numeric:tabular-nums;
  background:radial-gradient(70% 60% at 80% 0%,rgba(0,128,0,.07),transparent 70%),#1B1B1D}
.wz svg{display:block}
.wz-side{margin:.55em 0 .55em .55em;padding:.7em .6em .6em;border-radius:1.1em;background:linear-gradient(#262628,#222224);border:1px solid rgba(255,255,255,.07);box-shadow:0 .8em 2em rgba(0,0,0,.35);display:flex;flex-direction:column;gap:.5em;min-height:0}
.wz-tl{display:flex;align-items:center;gap:.4em;padding:0 .2em}.wz-tl i{width:.75em;height:.75em;border-radius:50%;background:#FF5F57}.wz-tl i:nth-child(2){background:#FEBC2E}.wz-tl i:nth-child(3){background:#28C840}
.wz-tl svg{margin-left:auto;width:1.2em;height:1.2em;color:#A3A7A3}
.wz-brand{display:flex;align-items:center;gap:.5em;margin:.35em .2em .1em;font-weight:700;font-size:1.14em;white-space:nowrap}.wz-brand img{width:1.6em;height:1.6em;border-radius:.4em}
.wz-brand svg{margin-left:auto;width:1em;height:1em;color:#A3A7A3}
.wz-srch{display:flex;align-items:center;gap:.45em;padding:.42em .7em;border-radius:.7em;background:rgba(255,255,255,.07);color:#8E918E;font-size:.92em}.wz-srch svg{width:1em;height:1em}
.wz-nav{display:flex;flex-direction:column;gap:.12em}
.wz-nav div{display:flex;align-items:center;gap:.6em;padding:.38em .55em;border-radius:.6em;font-size:.96em;transition:background .35s,color .35s}
.wz-nav svg{flex:none;width:1.1em;height:1.1em;color:#C8CCC8}
.wz-nav b{font-weight:500;flex:1;white-space:nowrap}
.wz-nav em{font-style:normal;color:#8E918E;font-size:.9em}.wz-nav em.warm{color:#F4845F}
.wz-nav div.on{background:linear-gradient(#2E8F2E,#217A21);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 .3em .8em rgba(0,100,0,.35)}
.wz-nav div.on svg{color:#fff}.wz-nav div.on em{color:rgba(255,255,255,.7)}
.wz-nav div.press{scale:.96;transition:scale .12s}
.wz-foot{margin-top:auto;display:flex;align-items:center;gap:.45em;padding:.3em .4em;color:#8E918E;font-size:.82em}.wz-foot i{width:.55em;height:.55em;border-radius:50%;background:#3DD13D;box-shadow:0 0 .5em #3DD13D}
.wz-main{position:relative;min-width:0;overflow:hidden}
.wz-pane{position:absolute;inset:0;padding:.9em 1.3em 1em 1.1em;display:flex;flex-direction:column;gap:.7em;animation:wzin .55s cubic-bezier(.16,1,.3,1) both}
@keyframes wzin{from{opacity:0;translate:0 .9em}}
.wz-card{background:linear-gradient(#28282A,#242426);border:1px solid rgba(255,255,255,.06);border-radius:1em;padding:.8em 1em;box-shadow:0 .7em 1.8em rgba(0,0,0,.28)}
.wz-lab{color:#5DBB5D;text-transform:uppercase;letter-spacing:.08em;font-size:.74em;font-weight:700}
.wz-h1{font-size:1.15em;font-weight:700}
.wz-big{font-size:3em;font-weight:800;letter-spacing:-.02em;line-height:1.02}
.wz-mid{font-size:2.2em;font-weight:800;letter-spacing:-.01em;line-height:1.05}
.wz-dim{color:#9A9E9A}.wz-sm{font-size:.84em}.wz-g{color:#7EE27E}.wz-r{text-align:right}
.wz-row2{display:flex;justify-content:space-between;align-items:flex-start;gap:1em}
.wz-in{opacity:0;translate:0 .7em;transition:opacity .45s,translate .55s cubic-bezier(.16,1,.3,1)}.wz-in.on{opacity:1;translate:0 0}
/* the tiers */
.wz-t{display:inline-block;flex:none;width:.8em;height:.8em;border-radius:50%;vertical-align:-.08em}
.wz-t.read{background:#3DD13D;box-shadow:0 0 .45em rgba(61,209,61,.6)}
.wz-t.src{border:.16em solid #3DD13D;background:linear-gradient(90deg,#3DD13D 50%,transparent 50%)}
.wz-t.cl{border:.16em solid #F4845F}
.wz-t.nk{border:.14em dashed #8E918E}
.wz-tag{display:inline-flex;align-items:center;gap:.35em;font-size:.8em;color:#9A9E9A;white-space:nowrap}
.wz-tag.cl{color:#F4845F}.wz-tag.read{color:#9CEB9C}
/* Today */
.wz-saved{display:flex;align-items:center;gap:.6em;padding:.5em .9em;border-radius:.9em;background:#262628;border:1px solid rgba(255,255,255,.06);height:2.6em;opacity:0;translate:0 -.6em;transition:opacity .4s,translate .5s cubic-bezier(.16,1,.3,1)}
.wz-saved.on{opacity:1;translate:0 0}
.wz-saved .ok{width:1.25em;height:1.25em;border-radius:50%;background:#2E9B2E;display:grid;place-items:center}.wz-saved .ok svg{width:.8em;height:.8em;color:#fff}
.wz-saved .what{color:#A3A7A3;font-size:.86em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wz-saved u{margin-left:auto;text-decoration:none;color:#5DBB5D;font-weight:600;font-size:.9em}
.wz-comp{display:flex;align-items:center;gap:.8em;padding:.25em .3em .25em .3em}
.wz-plus,.wz-mic{flex:none;width:2.3em;height:2.3em;border-radius:50%;background:#2E8F2E;display:grid;place-items:center;transition:scale .15s,box-shadow .3s}.wz-plus svg,.wz-mic svg{width:1.15em;height:1.15em;color:#fff}
.wz-mic{margin-left:auto}.wz-mic.press{scale:.86}
.wz-mic.rec{background:#E0465B;animation:wzrec 1.2s ease-out infinite}
@keyframes wzrec{0%{box-shadow:0 0 0 0 rgba(224,70,91,.55)}100%{box-shadow:0 0 0 .9em rgba(224,70,91,0)}}
.wz-say{flex:1;min-width:0;font-size:1.15em;color:#8E918E;white-space:nowrap;overflow:hidden}
.wz-say.typing{color:#F5F5F7}.wz-say.typing::after{content:"";display:inline-block;width:1px;height:1em;margin-left:2px;vertical-align:-.15em;background:#7EE27E;animation:blink 1s steps(1) infinite}
.wz-days{display:flex;gap:.4em;align-items:stretch}
.wz-days span{width:2.9em;padding:.3em 0 .45em;border-radius:.6em;background:#262628;text-align:center;font-size:.78em;color:#9A9E9A;position:relative}
.wz-days span b{display:block;font-size:1.55em;color:#E6E6EA;font-weight:700;line-height:1.1}
.wz-days span.dim{background:#1F1F21}.wz-days span.dim b{color:#6B6E6B}
.wz-days span i{position:absolute;left:50%;bottom:.25em;width:.35em;height:.35em;margin-left:-.17em;border-radius:50%;background:#3DD13D}
.wz-days span.on{background:#2E8F2E;color:#E8FFE8}.wz-days span.on b{color:#fff}.wz-days span.on i{background:#fff}
.wz-today{display:grid;grid-template-columns:minmax(0,1.75fr) minmax(0,1fr);gap:.7em;flex:1;min-height:0}
.wz-nw{display:flex;flex-direction:column;gap:.55em;min-height:0}
.wz-claim{display:flex;align-items:center;gap:.7em;padding:.5em .8em;border-radius:.8em;border:1px solid rgba(244,132,95,.45);background:linear-gradient(90deg,rgba(244,132,95,.12),rgba(244,132,95,.04))}
.wz-claim b{display:block;font-size:1.02em}.wz-claim small{color:#C9B3AA;font-size:.84em}
.wz-claim .wz-t{width:1.1em;height:1.1em}
.wz-claim svg{margin-left:auto;width:1em;height:1em;color:#F4845F}
.wz-claim.ping{animation:wzping 1.1s ease-out}
@keyframes wzping{0%{box-shadow:0 0 0 0 rgba(244,132,95,.5)}100%{box-shadow:0 0 0 .8em rgba(244,132,95,0)}}
.wz-chart{flex:1;min-height:0;display:flex;flex-direction:column}
.wz-bars{flex:1;min-height:2em;display:flex;align-items:flex-end;gap:.28em;padding-top:.3em}
.wz-bars i{flex:1;border-radius:.25em .25em .1em .1em;background:#353538;height:var(--h);transform-origin:bottom;scale:1 0;transition:scale .7s cubic-bezier(.16,1,.3,1),background .4s}
.wz-bars.on i{scale:1 1}.wz-bars i.now{background:linear-gradient(#3DB83D,#1F8A1F)}
.wz-ax{display:flex;justify-content:space-between;color:#7E827E;font-size:.76em;margin-top:.2em}
.wz-rt{display:flex;flex-direction:column;gap:.7em;min-height:0}
.wz-kv{display:flex;justify-content:space-between;margin-top:.45em;font-size:.96em}.wz-kv b{font-weight:700}
.wz-al{font-size:.42em;font-weight:600;color:#A3A7A3;letter-spacing:0;margin-right:.3em;vertical-align:.5em}
.wz-ent .wz-h1{font-size:1em}
.wz-er{display:grid;grid-template-columns:1.3em minmax(0,1fr) auto;align-items:center;gap:.55em;max-height:0;opacity:0;overflow:hidden;transition:max-height .5s cubic-bezier(.16,1,.3,1),opacity .4s,padding .5s;border-top:1px solid rgba(255,255,255,.06);font-size:.92em}
.wz-er.on{max-height:3em;opacity:1;padding:.36em 0}.wz-er.new.on{background:rgba(61,209,61,.07);margin:0 -.45em;padding:.36em .45em;border-radius:.5em}
.wz-ent .wz-row2+.wz-er{border-top:0}
.wz-er>svg{width:1.1em;height:1.1em;color:#A3A7A3}
.wz-er span b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wz-er small{display:block;color:#8E918E;font-size:.84em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wz-er>b{font-weight:700;white-space:nowrap}
/* Accounts */
.wz-acc{display:grid;grid-template-columns:1fr 1fr;gap:.7em;flex:1;min-height:0}
.wz-col{display:flex;flex-direction:column;gap:.6em;min-height:0}
.wz-grp{padding:.6em .9em .3em}
.wz-ar{display:grid;grid-template-columns:1.5em minmax(0,1fr) auto;align-items:center;gap:.6em;padding:.45em 0;border-top:1px solid rgba(255,255,255,.06)}
.wz-lab+.wz-ar{border-top:0}
.wz-ar>svg{width:1.2em;height:1.2em;color:#A3A7A3}
.wz-ar b{display:block;font-weight:600;font-size:.98em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wz-ar small{display:block;color:#8E918E;font-size:.76em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wz-ar .v{text-align:right;white-space:nowrap}.wz-ar .v b{font-size:.98em}
.wz-ar .v .nk{color:#8E918E;font-style:italic;font-weight:500}
.wz-ar .v .clv{color:#F4845F}
.wz-ar{opacity:0;translate:-.8em 0;transition:opacity .4s,translate .55s cubic-bezier(.16,1,.3,1)}.wz-ar.on{opacity:1;translate:0 0}
.wz-tot{display:flex;align-items:flex-end;gap:1.2em}
.wz-tot .wz-big{transition:color .4s}.wz-tot .wz-big.nk{color:#6E716E;font-style:italic;font-weight:600;font-size:2.2em;padding-bottom:.18em}
.wz-tot .wz-claim small{white-space:nowrap}.wz-tot .wz-claim{margin-left:auto;opacity:.35;transition:opacity .5s}.wz-tot .wz-claim.on{opacity:1}
.wz-gt{opacity:0;transition:opacity .4s}.wz-gt.on{opacity:1}
.wz-note{display:inline-flex;align-items:center;gap:.4em;padding:.2em .6em;border-radius:999px;background:rgba(255,255,255,.07);font-size:.78em;color:#C8CCC8;opacity:0;transition:opacity .35s}.wz-note.on{opacity:1}
/* Cash flow, Portfolio */
.wz-cbars{display:flex;align-items:flex-end;gap:.45em;height:6.4em;margin-top:.5em}
.wz-cbars div{flex:1;display:flex;flex-direction:column;align-items:center;gap:.25em;height:100%;justify-content:flex-end}
.wz-cbars i{flex:none;width:100%;border-radius:.3em;background:#333336;height:calc((100% - 1.4em) * var(--k));transform-origin:bottom;scale:1 0;transition:scale .6s cubic-bezier(.16,1,.3,1)}
.wz-cbars.on i{scale:1 1}.wz-cbars i.now{background:linear-gradient(#3DB83D,#1F8A1F)}
.wz-cbars small{font-size:.76em;color:#7E827E}.wz-cbars small.now{color:#7EE27E;font-weight:700}
.wz-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:.7em;flex:1;min-height:0}
.wz-tab{width:100%;border-collapse:collapse;font-size:.9em;margin-top:.3em}
.wz-tab th{font-weight:500;color:#7E827E;font-size:.82em;text-align:right;padding:.2em 0}.wz-tab th:first-child{text-align:left}
.wz-tab td{padding:.3em 0;text-align:right}.wz-tab td:first-child{text-align:left;font-weight:500}
.wz-tab tr.wz-in{display:table-row}
.wz-bl{margin-top:.5em}
.wz-bl .bt{display:flex;align-items:center;gap:.5em;font-size:.9em}.wz-bl .bt b{margin-left:auto;font-weight:700}
.wz-chip{padding:.1em .6em;border-radius:999px;background:rgba(255,255,255,.08);color:#A3A7A3;font-size:.82em}
.wz-track{height:.42em;margin-top:.3em;border-radius:999px;background:#333336;overflow:hidden}
.wz-track i{display:block;height:100%;width:var(--w);border-radius:inherit;background:linear-gradient(90deg,#1F8A1F,#3DB83D);transform-origin:left;scale:0 1;transition:scale .9s cubic-bezier(.16,1,.3,1)}
.wz-track.cl i{background:linear-gradient(90deg,#C9603E,#F4845F)}
.on>.wz-track i,.wz-track.on i{scale:1 1}
.wz-pos{display:grid;grid-template-columns:1.4em minmax(0,1fr) auto;align-items:center;gap:.6em;padding:.4em 0;border-top:1px solid rgba(255,255,255,.06)}
.wz-pos>svg{width:1.1em;height:1.1em;color:#A3A7A3}
.wz-pos b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wz-pos small{display:block;color:#8E918E;font-size:.76em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* Scenarios */
.wz-sc{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.7em}
.wz-prog{height:.55em;border-radius:999px;background:#333336;margin:.6em 0 .5em;overflow:hidden}
.wz-prog i{display:block;height:100%;width:0;border-radius:inherit;background:linear-gradient(90deg,#1F8A1F,#3DB83D);transition:width 1.4s cubic-bezier(.16,1,.3,1)}
.wz-yr{display:flex;align-items:center;gap:.6em;padding:.38em 0;border-top:1px solid rgba(255,255,255,.06);font-size:.96em}.wz-yr:first-of-type{border-top:0}
.wz-yr small{color:#8E918E;font-size:.78em}.wz-yr b{margin-left:auto;font-weight:700}
.wz-yr.hi{background:rgba(61,209,61,.08);margin:0 -.5em;padding:.38em .5em;border-radius:.5em}
.wz-ptr{position:absolute;z-index:9;left:0;top:0;width:1.7em;height:1.7em;opacity:0;pointer-events:none;transition:translate .9s cubic-bezier(.45,0,.2,1),opacity .3s;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}
.wz-ptr.press{scale:.85;transition:translate .9s cubic-bezier(.45,0,.2,1),opacity .3s,scale .12s}
.wz.st *{transition:none!important;animation:none!important}
/* small windows (the 1024px page and the home stage): bigger type, less on screen. The sidebar
   folds to its icons, as the app's own does, and each screen keeps its main card */
@container (max-width:640px){
  .wz-w{font-size:2.15cqw;grid-template-columns:3.1em minmax(0,1fr)}
  .wz-side{margin:.45em 0 .45em .45em;padding:.6em .3em;align-items:center}
  .wz-tl{gap:.22em;padding:0}.wz-tl i{width:.55em;height:.55em}.wz-tl svg,.wz-brand,.wz-srch,.wz-foot,.wz-nav b,.wz-nav em{display:none}
  .wz-nav{margin-top:.4em;gap:.15em}.wz-nav div{padding:.42em}
  .wz-pane{padding:.6em .8em .7em .7em;gap:.5em}
  .wz-card{padding:.6em .75em;border-radius:.8em}
  .wz-lab,.wz-sm,.wz-tag,.wz-ar small,.wz-pos small,.wz-tab th,.wz-ax,.wz-cbars small,.wz-yr small,.wz-chip,.wz-note,.wz-wl small,.wz-er small{font-size:.84em}
  .wz-big{font-size:2.3em}.wz-mid{font-size:1.8em}
  /* Today: the numbers card, full width */
  .wz-saved .what,.wz-saved .wz-tag,.wz-days,.wz-today>.wz-rt{display:none}
  .wz-saved{height:2.3em}.wz-comp{padding:.1em .2em}.wz-plus,.wz-mic{width:2em;height:2em}
  .wz-today{grid-template-columns:minmax(0,1fr)}
  /* Accounts: one line a row, the tier as its dot */
  .wz-tot .wz-claim small,.wz-ar small,.wz-ar .wz-tag{font-size:0}.wz-ar small{display:none}
  .wz-ar .wz-tag .wz-t{width:.6em;height:.6em;margin-left:.3em}
  .wz-ar .v{display:flex;align-items:center;justify-content:flex-end}.wz-ar{padding:.32em 0}
  .wz-grp{padding:.45em .75em .2em}.wz-acc,.wz-col{gap:.45em}
  .wz-note{display:none}
  /* Cash flow: where it went; Portfolio: by holding; Scenarios: no levers */
  .wz-two{grid-template-columns:minmax(0,1fr)}.wz-two>.wz-card:first-child,.wz-bl:nth-of-type(n+7){display:none}
  .wz-cbars{height:5em}.wz-yr small{font-size:.88em}.wz-bl .bt .wz-chip{font-size:.95em}
  .wz-pf-pos .wz-pos~.wz-pos,.wz-sc-lev,.wz-sc .det{display:none}
  .wz-sc{grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)}
  .wz-tot .wz-claim b{white-space:nowrap}
  .wz-kv small{display:none}
}
.fill.wz-has>.view[data-d=mac]{display:none}
.fill.wz-has>.wz{position:absolute;inset:0;transition:opacity .5s,visibility 0s}
.fill.wz-has:has(>.view.on[data-d=iphone])>.wz{opacity:0;visibility:hidden;transition:opacity .5s,visibility 0s .5s}
#tabs button[aria-selected=true]::after{animation-duration:var(--lvd,6s)}
`;

  // icons: line drawings in the app's SF Symbols spirit
  const P = {
    today: "M3 5h18v16H3zM3 10h18M8 3v4M16 3v4", acc: "M3 10h18M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18M12 3l9 5H3z",
    flow: "M3 3v18h18M7 15l4-4 3 3 5-6", port: "M12 3a9 9 0 109 9h-9zM15 2.6a9 9 0 016.4 6.4H15z",
    scen: "M12 3v18M5 5h11l3 3-3 3H5zM19 13H8l-3 3 3 3h11z", paper: "M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h6",
    dec: "M12 21a9 9 0 100-18 9 9 0 000 18M8 12l3 3 5-6", watch: "M12 21a9 9 0 100-18 9 9 0 000 18M12 7v6M12 16.5v.5",
    src: "M14 3H6v18h6M14 3v4h4v3M16 20a3 3 0 100-6 3 3 0 000 6M21 22l-2.8-2.8",
    conn: "M6 8a2 2 0 100-4 2 2 0 000 4M18 8a2 2 0 100-4 2 2 0 000 4M12 20a2 2 0 100-4 2 2 0 000 4M7 7.5l4 8.5M17 7.5l-4 8.5",
    gear: "M12 15a3 3 0 100-6 3 3 0 000 6M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z",
    search: "M11 18a7 7 0 100-14 7 7 0 000 14M21 21l-5-5", side: "M4 5h16v14H4zM9 5v14", plus: "M12 5v14M5 12h14",
    mic: "M12 15a3 3 0 003-3V6a3 3 0 00-6 0v6a3 3 0 003 3M19 11a7 7 0 01-14 0M12 18v3", check: "M5 12l5 5 9-10", chev: "M9 6l6 6-6 6",
    cash: "M3 7h18v10H3zM12 14.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5M6 10v4M18 10v4", trend: "M3 17l6-6 4 4 8-8M15 7h6v6",
    sail: "M12 3v15M12 3l7 13h-7M5 18h14l-2 3H7z", home: "M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6", card: "M3 6h18v12H3zM3 10h18M7 15h4",
    loan: "M4 21h16M12 3l8 5H4zM6 10v8M18 10v8M10 13h4", pie: "M12 3a9 9 0 109 9h-9z",
  };
  const ic = (k, w) => I(P[k], w);
  const nav = [["today", "Today", ""], ["acc", "Accounts", "9"], ["flow", "Cash flow", "$806"], ["port", "Portfolio", "4"], ["scen", "Scenarios", "1"],
    ["paper", "Papers", "1"], ["dec", "Decisions", ""], ["watch", "Watch", "6", "warm"], ["src", "Sources", ""], ["conn", "Connections", ""]];
  const money = (n, c = 0) => (n < 0 ? "-" : "") + "$" + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: c, maximumFractionDigits: c });

  // ---------- the window ----------
  function mount(host) {
    if (!document.getElementById("live-" + PAGE)) { const s = document.createElement("style"); s.id = "live-" + PAGE; s.textContent = CSS; document.head.append(s); }
    host.classList.add("wz");
    host.setAttribute("aria-hidden", "true");
    host.innerHTML = `<div class="wz-w">
      <div class="wz-side"><div class="wz-tl"><i></i><i></i><i></i>${ic("side")}</div>
        <div class="wz-brand"><img src="/family/wealth-tile.svg" alt="">Glyph Wealth${ic("gear")}</div>
        <div class="wz-srch">${ic("search")}Search</div>
        <div class="wz-nav">${nav.map(([k, n, c, x], i) => `<div data-i="${i}">${ic(k)}<b>${n}</b><em class="${x || ""}">${c}</em></div>`).join("")}</div>
        <div class="wz-foot"><i></i>Saving on this Mac</div></div>
      <div class="wz-main"></div></div>
      <svg class="wz-ptr" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
    $(".wz-ptr", host).style.translate = "70cqw 85cqh";
    const main = $(".wz-main", host), ptr = $(".wz-ptr", host), navs = $$(".wz-nav div", host);
    const JUMP = {}, GONE = {};
    let fast = still, jumpTo = null, seen = true;
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting)); io.observe(host);
    const paused = () => !seen || document.hidden || host.dataset.pause === "1";
    // waits count only while the window is on screen; a tab click (lv:go) breaks out of the scene
    const w = async (ms) => {
      if (fast) return;
      for (let t = 0; t < ms || paused();) {
        // the home page drops the window when its slide hides: the story ends with it
        if (!host.isConnected) throw GONE;
        if (jumpTo !== null) throw JUMP;
        await sleep(50); if (!paused()) t += 50;
      }
      if (jumpTo !== null) throw JUMP;
    };
    const count = (el, a, b, ms, fmt) => {
      if (fast) { el.textContent = fmt(b); return; }
      const t0 = performance.now();
      const step = (t) => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(a + (b - a) * e); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    const point = async (el) => {
      if (fast) return;
      const L = host.getBoundingClientRect(), b = el.getBoundingClientRect();
      ptr.style.opacity = 1; ptr.style.translate = `${b.left - L.left + b.width * .5}px ${b.top - L.top + b.height * .5}px`; await w(950);
    };
    const click = async (el) => { await point(el); if (fast) return; ptr.classList.add("press"); el.classList.add("press"); await w(150); ptr.classList.remove("press"); el.classList.remove("press"); };
    const go = (i) => navs.forEach((n, k) => n.classList.toggle("on", k === i));
    const pane = (html) => { main.innerHTML = `<div class="wz-pane">${html}</div>`; return main.firstChild; };
    const show = async (els, gap) => { for (const e of els) { e.classList.add("on"); await w(gap); } };
    const typing = async (el, text) => { el.classList.add("typing"); el.textContent = ""; if (fast) { el.textContent = text; return; } for (const ch of text) { el.textContent += ch; await w(38 + Math.random() * 45); } };

    // ---------- 1. Today: say a balance; it is saved and the figure moves ----------
    const hist = [52, 55, 54, 57, 58, 60, 63, 62, 64, 67, 68, 70, 72, 71, 74, 77, 79, 82];
    async function today() {
      go(0);
      const p = pane(`<div class="wz-saved"><span class="ok">${ic("check", 3)}</span><b>Saved</b><span class="what">Balance · Everyday checking · $440.00 · today</span><span class="wz-tag read"><i class="wz-t read"></i>read</span><u>Undo</u></div>
        <div class="wz-card wz-comp"><span class="wz-plus">${ic("plus", 2.6)}</span><span class="wz-say">Say what happened</span><span class="wz-mic">${ic("mic", 2.2)}</span></div>
        <div class="wz-row2"><span class="wz-lab">November 2026</span><span class="wz-dim wz-sm"><span class="tn">3</span> today</span></div>
        <div class="wz-days">${[["F", 13, 1], ["S", 14], ["S", 15], ["M", 16], ["T", 17, 1], ["W", 18], ["T", 19, 1], ["F", 20]].map(([d, n, dim]) => `<span class="${dim ? "dim" : ""}${n === 20 ? " on" : ""}">${d}<b>${n}</b>${dim || n === 20 ? "" : "<i></i>"}</span>`).join("")}</div>
        <div class="wz-today">
          <div class="wz-card wz-nw"><div class="wz-row2"><div><div class="wz-big"><span class="wz-al">At least</span><span class="nwv">$13,134</span></div><div class="wz-dim">Counted, so far</div><div class="wz-dim wz-sm">1 account has never been read, so the real figure is higher</div></div>
              <div class="wz-r"><div class="wz-dim wz-sm">Liquid</div><b class="liq">$11,108</b><div class="wz-dim wz-sm" style="margin-top:.3em">Owed</div><b>$5,730</b></div></div>
            <div class="wz-claim"><i class="wz-t cl"></i><span><b>$8,456 claimed</b><small>One estimate, left out of the figure</small></span>${ic("chev")}</div>
            <div class="wz-chart"><div class="wz-bars">${hist.map((h, i) => `<i style="--h:${h}%;transition-delay:${i * 35}ms"${i === 17 ? ' class="now"' : ""}></i>`).join("")}</div>
              <div class="wz-ax"><span>06</span><span>09</span><span>12</span><span>03</span><span>06</span><span>09</span><span class="wz-g">11</span></div></div></div>
          <div class="wz-rt"><div class="wz-card"><div class="wz-lab">If work stopped today</div><div class="wz-kv"><span>As you live now</span><b>14 months</b></div><div class="wz-kv"><span>Lean</span><b>21 months</b></div><div class="wz-g wz-sm" style="margin-top:.5em;font-weight:600">Open scenarios</div></div>
            <div class="wz-card wz-ent"><div class="wz-row2"><span class="wz-h1">Today</span><span class="wz-dim tn">3</span></div>
              <div class="wz-er new">${ic("cash")}<span><b>Everyday checking</b><small>Balance · as you said it</small></span><b>$440.00</b></div>
              ${[["Granary Market", "Groceries", 84], ["Fuel Stop", "Transport", 26], ["Blue Spoon Cafe", "Eating out", 14]].map(([n, c, v]) => `<div class="wz-er on">${ic("card")}<span><b>${n}</b><small>${c} · Everyday checking</small></span><b class="wz-dim">-$${v}.00</b></div>`).join("")}</div>
            </div>
        </div>`);
      const say = $(".wz-say", p), mic = $(".wz-mic", p), nw = $(".nwv", p), bars = $(".wz-bars", p), last = $(".wz-bars i.now", p);
      last.style.setProperty("--h", "83%");
      await w(500); bars.classList.add("on");
      await w(900);
      await click(mic); mic.classList.add("rec");
      await typing(say, "Everyday checking is 440 dollars today");
      await w(500); mic.classList.remove("rec"); ptr.style.opacity = 0;
      say.classList.remove("typing"); say.textContent = "Say what happened";
      $(".wz-saved", p).classList.add("on"); $(".wz-days .on", p).insertAdjacentHTML("beforeend", "<i></i>");
      count(nw, 13134, 13010, 1300, (v) => money(Math.round(v))); count($(".liq", p), 11108, 10984, 1300, (v) => money(Math.round(v)));
      last.style.setProperty("--h", "82%");
      $$(".tn", p).forEach((t) => (t.textContent = "4")); $(".wz-er.new", p).classList.add("on");
      await w(1600);
      const cl = $(".wz-claim", p); cl.classList.add("ping");
      await w(3500);
    }

    // ---------- 2. Accounts: each one lands; only read and sourced add up ----------
    const groups = [
      [["Cash", [["cash", "Cash reserve", "Harborline Savings · ••2208 · 4.1% yield", 3000, "read"], ["cash", "Cash reserve", "Harborline Savings · Cash account", 960, "read"], ["cash", "Everyday checking", "Northwind Bank · ••6412 · 0.05% yield", 440, "read"]]],
        ["Investments", [["trend", "Taxable brokerage", "Crestline · ••8851 · 0.35% a year", 6584, "read"]]],
        ["Retirement", [["sail", "Workplace 401k", "Summit Retirement · 0.08% a year", 7756, "src"], ["sail", "Old 403(b)", "Acme Benefits · Retirement account", null, "nk"]]]],
      [["Property", [["home", "The land", "Property · an estimate you gave", 8456, "cl"]]],
        ["Cards", [["card", "Everyday card", "Vermillion · ••9031 · 22.5% interest", -240, "read"]]],
        ["Loans", [["loan", "Student loan", "Globex Lending · 5.2% interest", -5490, "src"]]]],
    ];
    const tierWord = { read: "read today", src: "sourced, Nov 14", cl: "claimed", nk: "never read" };
    async function accounts() {
      go(1);
      const row = ([icon, name, sub, v, t]) => `<div class="wz-ar" data-v="${v ?? ""}" data-t="${t}">${ic(icon)}<span><b>${name}</b><small>${sub}</small></span><span class="v">${v === null ? '<b class="nk">not known yet</b>' : `<b class="${t === "cl" ? "clv" : ""}">${money(v, 2)}</b>`}<span class="wz-tag ${t === "cl" ? "cl" : t === "read" ? "read" : ""}" style="justify-content:flex-end;display:flex"><i class="wz-t ${t}"></i>${tierWord[t]}</span></span></div>`;
      const p = pane(`<div class="wz-h1">Accounts</div>
        <div class="wz-tot"><div><div class="wz-big tot nk">not known yet</div><div class="wz-dim wz-sm"><span class="acr">Net worth across <span class="cnt">0</span> open <span class="pl">accounts</span></span> <span class="wz-note">${'<i class="wz-t cl"></i>'}not in the total</span></div></div>
          <div class="wz-claim"><i class="wz-t cl"></i><span><b>$8,456.00 claimed</b><small>Outside every total on this screen</small></span></div></div>
        <div class="wz-acc">${groups.map((col, c) => `<div class="wz-col">${col.map(([g, rows]) => `<div class="wz-card wz-grp"><div class="wz-row2"><span class="wz-lab">${g}</span>${rows.length > 1 ? `<span class="wz-dim wz-sm wz-gt">${money(rows.reduce((a, r) => a + (r[3] ?? 0), 0), 2)}</span>` : ""}</div>${rows.map(row).join("")}</div>`).join("")}</div>`).join("")}</div>`);
      const tot = $(".tot", p), cnt = $(".cnt", p), note = $(".wz-note", p);
      if (!fast) await w(400); else go(1);
      let sum = 0, n = 0;
      const all = $$(".wz-ar", p), order = [...all.filter((r) => r.dataset.t !== "nk"), ...all.filter((r) => r.dataset.t === "nk")];
      for (const r of order) {
        r.classList.add("on"); n++; cnt.textContent = n; $(".pl", p) && ($(".pl", p).textContent = n === 1 ? "account" : "accounts");
        const t = r.dataset.t, v = +r.dataset.v;
        if (t === "read" || t === "src") {
          const from = sum; sum += v;
          if (tot.classList.contains("nk")) { tot.classList.remove("nk"); tot.textContent = money(0, 2); }
          count(tot, from, sum, 550, (x) => money(Math.round(x), 2));
          note.classList.remove("on");
        } else if (t === "cl") { $(".wz-tot .wz-claim", p).classList.add("on", "ping"); note.innerHTML = '<i class="wz-t cl"></i>claimed: not in the total'; note.classList.add("on"); }
        else { note.innerHTML = '<i class="wz-t nk"></i>not known: never a zero'; note.classList.add("on"); $(".acr", p).textContent = "Across 8 of 9 open accounts. 1 has no balance yet, so it is in no total."; }
        const gt = $(".wz-gt", r.closest(".wz-grp"));
        if (gt && $$(".wz-ar", r.closest(".wz-grp")).filter((x) => x.dataset.t !== "nk").every((x) => x.classList.contains("on"))) gt.classList.add("on");
        await w(t === "cl" || t === "nk" ? 1500 : 620);
      }
      await w(3200);
    }

    // ---------- 3. Cash flow: a month's cost, the months, where it went ----------
    // what went out each month, drawn to the largest: $733.00 a month, and October's $951.40
    const months = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((m) => [m, m === 10 ? 92 : Math.round(733 / 951.4 * 92)]);
    const cats = [["Housing", 386, 1], ["Family", 95], ["Groceries", 84], ["Utilities", 59, 1], ["Insurance", 41, 1], ["Transport", 26], ["Health", 22, 1], ["Eating out", 14], ["Shopping", 6]];
    async function cashflow() {
      go(2);
      const p = pane(`<div class="wz-h1">Cash flow</div>
        <div class="wz-card"><div class="wz-row2"><div><div class="wz-big cost">$0</div><div class="wz-dim">A month costs</div><div class="wz-dim wz-sm">$523 of it does not stop</div></div>
          <div class="wz-r"><div class="wz-big kept" style="color:#C8CCC8">0.0%</div><div class="wz-dim">Kept, over six months</div></div></div>
          <div class="wz-cbars">${months.map(([m, h], i) => `<div><i style="--k:${h / 100};transition-delay:${i * 60}ms"${i === 11 ? ' class="now"' : ""}></i><small${i === 11 ? ' class="now"' : ""}>${String(m).padStart(2, "0")}</small></div>`).join("")}</div></div>
        <div class="wz-two"><div class="wz-card"><div class="wz-lab">Month by month</div><table class="wz-tab"><tr><th>Month</th><th>In</th><th>Out</th><th>Kept</th></tr>
          ${[["Nov 2026", 733, 267], ["Oct 2026", 951, 49], ["Sep 2026", 733, 267], ["Aug 2026", 733, 267], ["Jul 2026", 733, 267], ["Jun 2026", 733, 267], ["May 2026", 733, 267], ["Apr 2026", 733, 267]].map(([m, o, k]) => `<tr class="wz-in"><td>${m}</td><td>$1,000</td><td class="wz-dim">$${o}</td><td class="wz-g">+$${k}</td></tr>`).join("")}</table></div>
          <div class="wz-card"><div class="wz-row2"><span class="wz-lab">Where it went in Nov 2026</span><span class="wz-dim wz-sm">$733.00</span></div>
          ${cats.map(([c, v, fixed]) => `<div class="wz-bl wz-in"><div class="bt">${c}${fixed ? '<span class="wz-chip">does not stop</span>' : ""}<b>${money(v, 2)}</b></div><div class="wz-track"><i style="--w:${(v / 386 * 52).toFixed(1)}%"></i></div></div>`).join("")}</div></div>`);
      await w(300);
      count($(".cost", p), 0, 806, 1200, (v) => money(Math.round(v))); count($(".kept", p), 0, 23.1, 1400, (v) => v.toFixed(1) + "%");
      $(".wz-cbars", p).classList.add("on");
      await w(900);
      const rows = $$(".wz-tab .wz-in", p), bl = $$(".wz-bl", p);
      for (let i = 0; i < 9; i++) { rows[i]?.classList.add("on"); bl[i]?.classList.add("on"); await w(240); }
      await w(4200);
    }

    // ---------- 4. Portfolio: what is invested, the fees, and the one holding that is too big ----------
    // the positions add up to the two invested accounts: $7,756.00 (401k) and $6,584.00 (brokerage)
    const holds = [["NWCO", 6540, 1], ["ACMEX", 3428, 1], ["GLBX", 3156, 1], ["BNDEX", 1216]].map(([t, v, big]) => [t, (v / 14340 * 100).toFixed(1), v, big]);
    async function portfolio() {
      go(3);
      const p = pane(`<div class="wz-h1">Portfolio</div>
        <div class="wz-card"><div class="wz-row2"><div><div class="wz-big inv">$0</div><div class="wz-dim">Invested</div><div class="wz-dim wz-sm">4 positions</div></div>
          <div class="wz-r"><div class="wz-big fee">$0.00</div><div class="wz-dim">Fees a year</div><div class="wz-dim wz-sm">$533 over ten years</div></div></div></div>
        <div class="wz-card"><div class="wz-row2"><span class="wz-lab">By holding</span><span class="wz-dim wz-sm">$14,340.00</span></div>
          <div class="wz-dim wz-sm wz-in wn" style="margin-top:.35em;display:flex;align-items:center;gap:.45em"><i class="wz-t cl" style="width:.7em;height:.7em"></i>3 are each more than a fifth of it</div>
          ${holds.map(([t, pc, v, big]) => `<div class="wz-bl wz-in"><div class="bt"><b style="margin:0">${t}</b><span class="wz-dim" style="margin-left:auto">${pc}%</span><b style="margin-left:1.4em;min-width:5.5em;text-align:right">${money(v, 2)}</b></div><div class="wz-track${big ? " cl" : ""}"><i style="--w:${pc}%"></i></div></div>`).join("")}</div>
        <div class="wz-card wz-pf-pos" style="padding-top:.55em;padding-bottom:.4em"><div class="wz-lab" style="margin-bottom:.2em">Every position</div>
          <div class="wz-pos wz-in" style="border-top:0">${ic("pie")}<span><b>NWCO · Workplace 401k</b><small>40 shares at $163.50 · cost $4,640 · +$1,900.00 · read 2026-11-20</small></span><span class="wz-r"><b>$6,540.00</b><small class="wz-g">+40.9%</small></span></div>
          <div class="wz-pos wz-in">${ic("pie")}<span><b>ACMEX · Taxable brokerage</b><small>40 shares at $85.70 · cost $960 · +$2,468.00 · read 2026-11-20</small></span><span class="wz-r"><b>$3,428.00</b><small class="wz-g">+257.1%</small></span></div>
          <div class="wz-pos wz-in">${ic("pie")}<span><b>GLBX · Taxable brokerage</b><small>24 shares at $131.50 · cost $2,880 · +$276.00 · read 2026-11-20</small></span><span class="wz-r"><b>$3,156.00</b><small class="wz-g">+9.6%</small></span></div></div>`);
      await w(300);
      count($(".inv", p), 0, 14.3, 1200, (v) => "$" + v.toFixed(1) + "K"); count($(".fee", p), 0, 29.24, 1300, (v) => money(v, 2));
      await w(700);
      await show($$(".wz-bl", p), 380);
      $(".wn", p).classList.add("on");
      await w(500);
      await show($$(".wz-pos", p), 400);
      await w(3800);
    }

    // ---------- 5. Scenarios: how long it lasts, and the year the number is reached ----------
    async function scenarios() {
      go(4);
      const p = pane(`<div class="wz-h1">Scenarios</div>
        <div class="wz-sc"><div class="wz-card"><div class="wz-lab">If work stopped today</div>
            <div class="wz-kv"><span>As you live now<br><small class="wz-dim">$10,984.00 liquid, $805.80 a month</small></span><b class="m1">0.0 months</b></div>
            <div class="wz-kv"><span>Lean<br><small class="wz-dim">$10,984.00 liquid, $522.93 a month</small></span><b class="m2">0.0 months</b></div>
            <div class="wz-kv" style="border-top:1px solid rgba(255,255,255,.08);padding-top:.45em"><span>Six months set aside</span><b class="wz-g wz-in cov">covered</b></div></div>
          <div class="wz-card"><div class="wz-row2"><div><div class="wz-mid">$50K</div><div class="wz-dim">Your number</div><div class="wz-dim wz-sm det">$805.80 a month at 4.0% a year</div></div><div class="wz-r"><div class="wz-mid pct">0.0%</div><div class="wz-dim">Of the way there</div><div class="wz-dim wz-sm">$13K of $50K</div></div></div>
            <div class="wz-prog"><i></i></div><div class="wz-sm wz-dim">On 7.0% growth and $150.00 a month going in, the invested money reaches it about 2038.</div></div></div>
        <div class="wz-card"><div class="wz-lab" style="margin-bottom:.3em">Under a poor, a normal and a good run</div>
          ${[["A poor decade", "4.0% a year", 2043], ["As planned", "7.0% a year", 2038], ["A good run", "9.0% a year", 2037]].map(([a, r, y]) => `<div class="wz-yr wz-in"><span>${a}</span><small>${r}</small><b>${y}</b></div>`).join("")}</div>
        <div class="wz-card wz-sc-lev"><div class="wz-lab" style="margin-bottom:.3em">What one change does</div>
          ${[["Save $500 more a month", "The same life, $500.00 more going in.", "8 years earlier"], ["Spend 10% less", "$80.58 a month less out, and the same into the market.", "2 years earlier"], ["Pay no fees", "$29.24 a year in fees, put to work instead.", "no change"], ["Two more points of return", "A higher return, and the bad decade that can come with it.", "1 year earlier"]].map(([a, s, r]) => `<div class="wz-yr wz-in"><span>${a}<br><small>${s}</small></span><b class="${r === "no change" ? "wz-dim" : "wz-g"}">${r}</b></div>`).join("")}</div>`);
      await w(300);
      count($(".m1", p), 0, 13.6, 1300, (v) => v.toFixed(1) + " months"); count($(".m2", p), 0, 21.0, 1500, (v) => v.toFixed(1) + " months");
      count($(".pct", p), 0, 26.0, 1400, (v) => v.toFixed(1) + "%"); $(".wz-prog i", p).style.width = "26%";
      await w(900); $(".cov", p).classList.add("on");
      const ys = $$(".wz-yr", p);
      await show(ys.slice(0, 3), 450);
      ys[1].classList.add("hi");
      await w(600);
      await show(ys.slice(3), 450);
      await w(3800);
    }

    // ---------- the story ----------
    const scenes = [["today", today], ["accounts", accounts], ["cashflow", cashflow], ["portfolio", portfolio], ["scenarios", scenarios]];
    const navFor = [0, 1, 2, 3, 4];
    const say = (type, detail) => host.dispatchEvent(new CustomEvent(type, { detail }));
    host.addEventListener("lv:go", (e) => { if (still) { render(e.detail); return; } jumpTo = e.detail; });
    async function render(i) { fast = true; host.classList.add("st"); await scenes[i][1](); say("lv:scene", { i, k: scenes[i][0] }); }
    if (still) { render(0); return; }
    const lens = [10500, 12500, 9500, 10000, 10500];
    (async () => {
      window.__lvwealth = (window.__lvwealth || 0) + 1;
      let i = 0;
      for (;;) {
        try {
          // the pointer walks to the sidebar and opens the screen, as you would; the tab follows
          if (i > 0) { await click(navs[navFor[i]]); }
          say("lv:scene", { i, k: scenes[i][0], ms: lens[i] });
          ptr.style.opacity = i === 0 ? 0 : 1;
          await scenes[i][1]();
          ptr.style.opacity = 0;
          i = (i + 1) % scenes.length;
          if (i === 0) say("lv:end");
          while (host.dataset.hold === "1") await w(200);
        } catch (e) {
          if (e === GONE) { window.__lvwealth--; io.disconnect(); return; }
          if (e !== JUMP) throw e;
          i = jumpTo; jumpTo = null; ptr.style.opacity = 0;
        }
      }
    })();
  }
  (G.apps ||= {})[PAGE] = mount;

  // ---------- this page: replace the Mac screenshots, let the tabs follow the story ----------
  if (document.body.dataset.page !== PAGE) return;
  const fill = $(".right .fill");
  if (!fill) return;
  const host = document.createElement("div");
  fill.classList.add("wz-has"); fill.append(host);
  // the page's own switcher (inline script): view(n), nxt(), vt, vh, vw, sb
  const pageView = typeof view === "function" ? view : null;
  const V = pageView ? vw : [], S = pageView ? sb : [];
  let cur = 0;
  host.addEventListener("lv:scene", (e) => {
    cur = e.detail.i;
    if (!pageView) return;
    const n = V.findIndex((v) => v.dataset.k === e.detail.k);
    if (n < 0) return;
    if (e.detail.ms) S[n].style.setProperty("--lvd", e.detail.ms + "ms");
    // the iPhone is having its turn: the story waits, and picks up here when the Mac comes back
    if (host.dataset.pause === "1") return;
    pageView(n); clearTimeout(vt);
  });
  host.addEventListener("lv:end", () => { if (pageView && !vh && V.some((v) => v.dataset.d === "iphone")) window.view(nxt()); });
  if (pageView) {
    const keys = ["today", "accounts", "cashflow", "portfolio", "scenarios"];
    window.view = (n) => {
      const d = V[n].dataset.d;
      pageView(n);
      if (d === "mac") {
        clearTimeout(vt); host.dataset.pause = "0";
        const i = keys.indexOf(V[n].dataset.k);
        if (i >= 0 && i !== cur) host.dispatchEvent(new CustomEvent("lv:go", { detail: i }));
      } else host.dataset.pause = "1";
    };
    const rt = $(".right");
    rt.addEventListener("mouseenter", () => (host.dataset.hold = "1"));
    rt.addEventListener("mouseleave", () => (host.dataset.hold = "0"));
  }
  mount(host);
  if (pageView) { clearTimeout(vt); if (V[vi] && V[vi].dataset.d !== "mac") host.dataset.pause = "1"; }
  dispatchEvent(new Event("resize"));
})();
