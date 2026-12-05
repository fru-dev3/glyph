// /arena: Glyph Arena's window, playing itself in the app's dark look (the real sidebar: Best at, Models,
// Compare, Library, Runs, then the areas grouped Make, Build, Life, Think). Five scenes: an Ask answered,
// a run racing four models through Security with answers and cost coming in, a blind pick between three
// screens, two models compared area by area, and one model's scorecard. Demo data only.
(() => {
  const { $, $$, sleep, still, I } = window.GlyphNight;
  const P = {
    trophy: "M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0zM17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3",
    cpu: "M8 8h8v8H8zM5 5h14v14H5zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3",
    split: "M3 5h18v14H3zM12 5v14",
    books: "M4 4h4v16H4zM10 4h4v16h-4zM15.5 5.2l3.4-.9 3.6 14.6-3.4.9z",
    runs: "M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8M3 3v5h5M12 7v5l3 2",
    design: "M4 4h10v10H4zM10 10h10v10H10z",
    images: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.5 8.5h.01",
    writing: "M4 6h16M4 10h16M4 14h10M4 18h7",
    code: "M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14",
    screen: "M3 5h18v12H3zM8 21h8M12 17v4",
    shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4",
    money: "M12 21a9 9 0 110-18 9 9 0 010 18zM15 9a3 3 0 00-3-1.5c-1.7 0-3 .9-3 2s1.3 1.7 3 2 3 .9 3 2-1.3 2-3 2a3 3 0 01-3-1.5M12 6v1.5M12 16.5V18",
    travel: "M2 16l20-6-20-6 3 6zM5 10h8",
    bulb: "M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.6.6 1 1.4 1 2.5h6c0-1.1.4-1.9 1-2.5A6 6 0 0012 3",
    search: "M11 18a7 7 0 100-14 7 7 0 000 14M21 21l-5-5",
    chat: "M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12zM12 8v3M12 14h.01",
    x: "M15 9l-6 6M9 9l6 6M12 21a9 9 0 110-18 9 9 0 010 18z",
    copy: "M9 9h11v11H9zM5 15H4V4h11v1",
    crown: "M3 8l4 4 5-7 5 7 4-4-2 10H5z",
    leaf: "M5 21c0-9 5-15 16-16-1 11-7 16-16 16zM5 21l8-8",
    eye: "M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.1A9.8 9.8 0 0112 5c6 0 10 7 10 7a17 17 0 01-3.2 3.9M6.6 6.6A17 17 0 002 12s4 7 10 7a9.6 9.6 0 005.4-1.6",
    swap: "M4 8h14l-4-4M20 16H6l4 4",
    updown: "M8 9l4-4 4 4M8 15l4 4 4-4",
    gear: "M12 15a3 3 0 100-6 3 3 0 000 6M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z",
    stack: "M12 4c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3zM4 7v5c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 12v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5",
    refresh: "M20 11a8 8 0 10-2.3 5.7M20 4v7h-7",
    check: "M5 12l5 5 9-11",
    chev: "M9 6l6 6-6 6",
    video: "M3 6h13v12H3zM16 10l5-3v10l-5-3",
    vprod: "M3 7h12v10H3zM15 11l6-3v8l-6-3M6 4h6",
    voice: "M12 4v16M8 8v8M4 10.5v3M16 7v10M20 10.5v3",
    tx: "M4 5h16v11H9l-5 4zM8 9h8M8 12h5",
    perf: "M12 21a9 9 0 110-18 9 9 0 010 18zM12 12l4-4",
    health: "M5 4h14v16H5zM12 8v8M8 12h8",
    umb: "M3 12a9 9 0 0118 0zM12 12v6a2 2 0 01-4 0",
    food: "M7 3v18M4.5 3v5a2.5 2.5 0 005 0V3M17 21V3c-2 0-3.5 3-3.5 7s1.5 4 3.5 4",
    run2: "M14 4.5a1.5 1.5 0 100 .01M9 20l3-6 3 3v4M6 12l4-4 4 2 3 3",
    traps: "M12 3l9 16H3zM12 10v4M12 17h.01",
    games: "M6 9h12a4 4 0 014 4v1a3 3 0 01-5.2 2L15 14H9l-1.8 2A3 3 0 012 14v-1a4 4 0 014-4zM8 11v4M6 13h4M16 12h.01M18 14h.01",
  };
  const play = '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>';
  const tile = (p) => `<i class="ar-t">${I(P[p], 2.2)}</i>`;
  // A head-to-head tag; in a small window only the word shows, as the app's compact tag does.
  const tag = (rec) => `<span class="ar-pill">${rec.replace(/ ([\d-]+)$/, '<span class="rd">&nbsp;$1</span>')}</span>`;
  const mono = (l, lead) => `<i class="ar-mo${lead ? " g" : ""}">${l}</i>`;
  const STYLE = `
.lv.ar i{font-style:normal}
.lv.ar{grid-template-columns:25% minmax(0,1fr);font-size:1.5cqw;background:#1C1C1E}
.ar-side{display:flex;flex-direction:column;gap:.5em;padding:.7em .7em 0;background:#232325;border-right:1px solid rgba(255,255,255,.07);min-height:0;overflow:hidden}
.ar-side .lv-brand img{width:1.5em;height:1.5em}
.ar-side .lv-srch{flex:none;border-radius:.55em}
.ar-nav{flex:1;min-height:0;overflow:hidden;-webkit-mask:linear-gradient(#000 86%,transparent);mask:linear-gradient(#000 86%,transparent)}
.ar-nav h6{margin:.75em .5em .2em;font-size:.74em;font-weight:800;letter-spacing:.1em;color:#8E918E}
.ar-r{display:flex;align-items:center;gap:.55em;height:1.86em;padding:0 .5em;border-radius:.5em;transition:background .3s}
.ar-r.on{background:rgba(255,255,255,.1)}
.ar-r span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ar-r em{font-style:normal;font-size:.84em;color:#8E918E;font-variant-numeric:tabular-nums}
.ar-t{display:grid;place-items:center;flex:none;width:1.4em;height:1.4em;border-radius:.38em;background:rgba(61,209,61,.15);color:#5FD35F}
.ar-t svg{width:.86em;height:.86em}
.ar-spin{width:.9em;height:.9em;border-radius:50%;border:.16em solid rgba(255,255,255,.15);border-top-color:#5FD35F;animation:arspin .8s linear infinite;opacity:0;transition:opacity .3s}
.ar-r.busy .ar-spin{opacity:1}.ar-r.busy em{display:none}
@keyframes arspin{to{rotate:1turn}}
.ar-side .lv-foot{gap:.4em}.ar-side .lv-foot .vb{margin-left:auto;display:grid;place-items:center;width:1.9em;height:1.9em;border-radius:50%;background:#008000;color:#fff}.ar-side .lv-foot .vb svg{width:1.05em;height:1.05em}
.ar-side .lv-foot span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1}
.ar-main{position:relative;min-width:0;min-height:0;overflow:hidden;background:#1C1C1E}
.ar-pg{position:absolute;inset:0;-webkit-mask:linear-gradient(#000 94%,transparent);mask:linear-gradient(#000 94%,transparent);padding:1.5em 1.9em;display:flex;flex-direction:column;gap:.8em;animation:arpg .5s cubic-bezier(.16,1,.3,1) both}
@keyframes arpg{from{opacity:0;translate:0 .6em}}
.lv.fade .ar-pg{opacity:0;transition:opacity .6s}
.ar-ph{display:flex;align-items:center;gap:.8em}
.ar-ph>.ar-t{width:2.5em;height:2.5em;border-radius:.7em}.ar-ph>.ar-t svg{width:1.35em;height:1.35em}
.ar-ph h3{margin:0;font-size:1.75em;line-height:1.1;font-weight:800;letter-spacing:-.01em}
.ar-ph small{display:block;color:#A3A7A3;font-size:.86em;margin-top:.15em;white-space:nowrap}
.ar-ph>div{flex:1;min-width:0}
.ar-btn{flex:none!important;display:inline-flex;align-items:center;gap:.45em;height:2.1em;padding:0 1em;border-radius:999px;background:#008000;color:#fff;font-weight:700;font-size:.92em;white-space:nowrap;transition:scale .15s,background .3s;font-variant-numeric:tabular-nums}
.ar-btn svg{width:.8em;height:.8em}
.ar-btn.press{scale:.9}.ar-btn.quiet{background:rgba(255,255,255,.1);color:#E6E6EA}
.ar-lk{color:#7EB8FF;font-size:.86em;font-weight:600}
.ar-mo{display:grid;place-items:center;flex:none;width:1.9em;height:1.9em;border-radius:50%;background:#3A3A3C;color:#E6E6EA;font-weight:800;font-size:.86em;font-style:normal}
.ar-mo.g{background:#008000;color:#fff}
.ar-card{border-radius:.9em;background:#2A2A2C;border:1px solid rgba(255,255,255,.07);box-shadow:0 .6em 1.6em rgba(0,0,0,.25)}
.ar-lab{font-size:.74em;font-weight:800;letter-spacing:.1em;color:#5FD35F;display:flex;align-items:center;gap:.5em}
.ar-lab em{font-style:normal;color:#8E918E;letter-spacing:0;font-weight:600}
.ar-lab svg{width:1.2em;height:1.2em}
.ar-pill{display:inline-flex;align-items:center;height:1.6em;padding:0 .65em;border-radius:999px;background:rgba(255,255,255,.1);color:#C7C9C7;font-size:.76em;font-weight:700;white-space:nowrap}
.ar-pill.g{background:rgba(61,209,61,.16);color:#8FE58F}
.ar-pm{font-size:.74em;color:#8E918E;font-weight:600;margin-left:.2em}
/* Best at */
.ar-ask{display:flex;align-items:center;gap:.7em;height:2.7em;padding:0 1em;border-radius:.8em;border:1.5px solid #2E8B2E;background:rgba(0,128,0,.07);box-shadow:0 0 0 .25em rgba(0,128,0,.12)}
.ar-ask>svg{width:1.15em;height:1.15em;color:#5FD35F;flex:none}
.ar-ask .q{flex:1;min-width:0;white-space:nowrap;overflow:hidden;color:#8E918E}
.ar-ask .q.full,.ar-ask .q.typing{color:#F5F5F7;font-weight:600}
.ar-ask .q.typing::after{content:"";display:inline-block;width:1px;height:1em;margin-left:1px;vertical-align:-.15em;background:#7EE27E;animation:blink 1s steps(1) infinite}
.ar-ask .xx{width:1.1em;height:1.1em;color:#6E716E;flex:none}
.ar-ans{padding:.9em 1.1em;display:grid;grid-template-columns:1.35fr 1fr;gap:.4em 1.6em;animation:lvin .5s cubic-bezier(.16,1,.3,1) both}
.ar-ans .hdr{grid-column:1/-1;display:flex;align-items:center;gap:.5em;color:#A3A7A3;font-weight:600;font-size:.9em}
.ar-ans .hdr svg{width:1.1em;height:1.1em;color:#5FD35F}.ar-ans .hdr .ar-lk{margin-left:auto}
.ar-pick .who{display:flex;align-items:center;gap:.55em;margin:.4em 0 .35em}
.ar-pick .who b{display:block;font-size:1.12em;line-height:1.15}.ar-pick .who small{display:block;color:#A3A7A3;font-size:.8em}
.ar-pick p{margin:0;color:#B9BCB9;font-size:.84em;line-height:1.4}
.ar-cmd{display:inline-flex;align-items:center;gap:.5em;margin-top:.55em;padding:.3em .7em;border-radius:.45em;background:rgba(61,209,61,.1);color:#8FE58F;font:600 .8em ui-monospace,SFMono-Regular,Menlo,monospace}
.ar-cmd svg{width:1.1em;height:1.1em}
.ar-todo{padding:.25em 1.1em;transition:opacity .4s}
.ar-todo>div{display:flex;align-items:center;gap:.8em;padding:.5em 0}.ar-todo>div+div{border-top:1px solid rgba(255,255,255,.07)}
.ar-todo svg{width:1.2em;height:1.2em;color:#5FD35F;flex:none}
.ar-todo span{flex:1;min-width:0}.ar-todo b{display:block;font-size:.95em}.ar-todo small{display:block;color:#A3A7A3;font-size:.8em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ar-todo .run{color:#7EE27E;font-weight:700;font-size:.84em;padding:.3em .8em;border-radius:.5em;background:rgba(61,209,61,.1);white-space:nowrap}
.ar-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.8em}
.ar-ac{padding:.85em .95em;display:flex;flex-direction:column;gap:.55em}
.ar-ac .h{display:flex;align-items:center;gap:.5em;font-weight:700;color:#D8DAD8;font-size:.95em}.ar-ac .h svg{width:1.1em;height:1.1em;color:#5FD35F}
.ar-ac .l{font-weight:700;font-size:.86em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ar-ac .v{display:flex;align-items:center;gap:.6em}.ar-ac .v .ar-bar{flex:1}.ar-ac .v b{font-size:1.15em;font-variant-numeric:tabular-nums}
.ar-bar{position:relative;height:.42em;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden}
.ar-bar i{position:absolute;inset:0 auto 0 0;border-radius:inherit;background:#1A9A1A;width:var(--w,0%);transition:width 1.1s cubic-bezier(.16,1,.3,1)}
.ar-ac .f{display:flex;align-items:center;justify-content:space-between;gap:.4em}
.ar-ac .f .ms{display:flex}.ar-ac .f .ar-mo{width:1.7em;height:1.7em;font-size:.76em;box-shadow:0 0 0 .15em #2A2A2C}.ar-ac .f .ar-mo+.ar-mo{margin-left:-.35em}
.ar-sec{margin-top:.15em}
.ar-think{display:flex;flex-direction:column;gap:.8em;transition:opacity .3s}
/* an area: picks, the board, the run */
.ar-picks{display:grid;grid-template-columns:1.25fr 1fr;gap:.8em}
.ar-picks>div{padding:.8em 1em;animation:lvin .55s cubic-bezier(.16,1,.3,1) both}
.ar-picks>div+div{animation-delay:.15s}
.ar-picks .nm{display:flex;align-items:baseline;gap:.4em;margin:.35em 0 .2em}.ar-picks .nm b{flex:1;font-size:1.2em}.ar-picks .nm strong{font-size:1.15em}
.ar-picks p{margin:0;color:#A3A7A3;font-size:.8em;line-height:1.35}
.ar-picks .ar-lab .ar-pill{margin-left:auto;letter-spacing:0;font-size:1em}
.ar-hard{align-self:flex-start;margin-top:.45em;padding:.25em .7em;border-radius:.45em;background:rgba(61,209,61,.1);color:#8FE58F;font-size:.8em;font-weight:600}
.ar-picks>div{display:flex;flex-direction:column}
.ar-board{display:flex;flex-direction:column;gap:.35em}
.ar-cols,.ar-row{display:grid;grid-template-columns:1.2em minmax(0,1fr) 10em 9.8em 3.2em 2.6em 2.4em;align-items:center;gap:.7em}
.ar-cols{padding:0 .8em;font-size:.78em;color:#8E918E;font-weight:600}
.ar-cols>*:nth-child(n+4){text-align:right}
.ar-rows{position:relative;--rh:3.4em;height:calc(var(--rh) * 4 - .35em)}
.ar-row{position:absolute;left:0;right:0;height:3.05em;padding:0 .8em;border-radius:.7em;background:#262628;border:1px solid rgba(255,255,255,.05);transition:top .6s cubic-bezier(.45,0,.2,1),background .4s;font-variant-numeric:tabular-nums}
.ar-row .rk{color:#6E716E;font-weight:700;font-size:.86em}
.ar-row .mdl{display:flex;align-items:center;gap:.6em;min-width:0}.ar-row .mdl span{min-width:0}
.ar-row .mdl b{display:block;font-size:.96em;line-height:1.15;white-space:nowrap}.ar-row .mdl small{display:block;color:#A3A7A3;font-size:.76em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ar-row .sc{display:flex;align-items:center;gap:.55em}.ar-row .sc .ar-bar{flex:1}
.ar-row .sc b{min-width:2.7em;font-size:1.02em}
.ar-row .sc b.nr{font-weight:500;color:#6E716E;font-size:.84em}
.ar-row .ag{position:relative;height:1.6em;text-align:right}
.ar-row .ag>*{position:absolute;right:0;top:50%;translate:0 -50%;transition:opacity .4s}
.ar-dots{display:flex;gap:.22em}
.ar-dots i{width:.62em;height:.62em;border-radius:.2em;background:rgba(255,255,255,.09);transition:background .3s,scale .3s}
.ar-dots i.in{animation:dotin .45s cubic-bezier(.34,1.8,.5,1)}
@keyframes dotin{from{scale:.2}}
.ar-row .ag .ar-pill,.ar-row .ag .ld{opacity:0}
.ar-board.done .ar-row .ag .ar-pill,.ar-board.done .ar-row .ag .ld{opacity:1}.ar-board.done .ar-dots{opacity:0}
.ar-row .ld{color:#6E716E;font-size:.86em}
.ar-row .t,.ar-row .c,.ar-row .ar-tm{text-align:right;font-size:.88em}
.ar-row .c,.ar-row .ar-tm{color:#C7C9C7}
.ar-row.hit{background:#2C342C}
.ar-cols .ah{position:relative;height:1.3em}.ar-cols .ah span{position:absolute;right:0;transition:opacity .4s}
.ar-cols .ah span+span{opacity:0}.ar-board.done .ar-cols .ah span{opacity:0}.ar-board.done .ar-cols .ah span+span{opacity:1}
.ar-runc{padding:.75em 1em;display:flex;flex-direction:column;gap:.5em;animation:lvin .45s cubic-bezier(.16,1,.3,1) both;transition:opacity .5s}
.ar-runc .hdr{display:flex;align-items:center;gap:.6em}.ar-runc .hdr b{flex:1;font-size:.98em}
.ar-runc .hdr small{color:#A3A7A3;font-size:.84em;font-variant-numeric:tabular-nums}
.ar-runc .ar-feed{display:flex;flex-direction:column;height:5.4em;overflow:hidden;font-size:.82em;color:#A3A7A3}
.ar-runc .ar-note{display:flex;align-items:center;gap:.5em;flex:none;height:1.8em;white-space:nowrap;overflow:hidden;animation:lvin .35s both;transition:opacity .4s}
.ar-runc .ar-note+.ar-note{opacity:.75}.ar-runc .ar-note+.ar-note+.ar-note{opacity:.45}
.ar-runc .ar-note .ar-mo{width:1.7em;height:1.7em;font-size:.9em}
.ar-runc .ar-note span{min-width:0;overflow:hidden;text-overflow:ellipsis}
.ar-runc .ar-note b{color:#E6E6EA}.ar-runc .ar-note em{font-style:normal;margin-left:auto;padding-left:.6em;font-weight:700;color:#E6E6EA;font-variant-numeric:tabular-nums}
.ar-prog{height:.38em;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden}.ar-prog i{display:block;height:100%;width:0;background:#1A9A1A;border-radius:inherit;transition:width .35s}
.ar-not{display:flex;align-items:center;gap:.7em;font-size:.84em;color:#A3A7A3}.ar-not .ar-pill{font-size:.92em}.ar-not span{flex:1;color:#6E716E;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ar-pop{position:absolute;z-index:4;right:1.9em;top:4.9em;width:21em;padding:1em 1.1em;border-radius:.9em;background:#2E2E30;border:1px solid rgba(255,255,255,.12);box-shadow:0 1.2em 3em rgba(0,0,0,.55);transform-origin:85% 0;animation:popin .35s cubic-bezier(.34,1.5,.5,1) both}
.ar-pop.out{animation:popout .25s ease-in both}
@keyframes popin{from{opacity:0;scale:.92;translate:0 -.5em}}@keyframes popout{to{opacity:0;scale:.95}}
.ar-pop b{display:block;font-size:1.02em}.ar-pop>small{display:block;color:#A3A7A3;font-size:.8em;margin:.2em 0 .6em}
.ar-pop .tg{display:flex;align-items:center;gap:.6em;padding:.32em 0;font-size:.9em}.ar-pop .tg small{color:#8E918E}
.ar-pop .tg i{display:grid;place-items:center;width:1.15em;height:1.15em;border-radius:.3em;background:#008000;color:#fff}.ar-pop .tg i svg{width:.8em;height:.8em}
.ar-pop .bt{display:flex;justify-content:space-between;align-items:center;margin-top:.7em}
/* blind */
.ar-wait{display:flex;align-items:center;gap:.9em;padding:.85em 1.1em}
.ar-wait>svg{width:1.5em;height:1.5em;color:#5FD35F;flex:none}.ar-wait span{flex:1;min-width:0}.ar-wait b{display:block}.ar-wait small{display:block;color:#A3A7A3;font-size:.82em}
.ar-ghost{display:flex;flex-direction:column;gap:.35em;opacity:.55}
.ar-ghost>div{height:2.8em;border-radius:.7em;background:#262628;border:1px solid rgba(255,255,255,.05);display:flex;align-items:center;gap:.7em;padding:0 .8em;font-size:.92em}
.ar-ghost>div span{flex:1}.ar-ghost>div em{font-style:normal;color:#8E918E;font-size:.86em}
.ar-shade{position:absolute;inset:0;z-index:3;background:rgba(0,0,0,.45);animation:fadein .35s both}
@keyframes fadein{from{opacity:0}}
.ar-sheet{position:absolute;z-index:4;left:1.4em;right:1.4em;top:1.5em;bottom:1.5em;padding:1.1em 1.3em;border-radius:1em;background:#2A2A2C;border:1px solid rgba(255,255,255,.12);box-shadow:0 1.5em 4em rgba(0,0,0,.6);display:flex;flex-direction:column;gap:.8em;animation:sheetin .45s cubic-bezier(.16,1,.3,1) both}
@keyframes sheetin{from{opacity:0;translate:0 1.2em;scale:.97}}
.ar-sheet .hd{display:flex;align-items:center;gap:.8em}.ar-sheet .hd b{flex:1;font-size:1.35em}.ar-sheet .hd small{color:#A3A7A3;font-variant-numeric:tabular-nums}
.ar-sheet .asks{margin:0;color:#D8DAD8;font-size:.95em}
.ar-takes{flex:1;min-height:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.8em}
.ar-take{display:flex;flex-direction:column;gap:.55em;padding:.55em;border-radius:.8em;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.06);transition:background .4s,border-color .4s,opacity .4s}
.ar-take.won{background:rgba(0,128,0,.16);border-color:rgba(61,209,61,.45)}
.ar-sheet.chosen .ar-take:not(.won){opacity:.72}
.ar-take .ft{display:flex;align-items:center;gap:.5em;min-height:2.1em}
.ar-take .ft>b{font-size:1.1em;width:.9em}
.ar-take .ft .nmz{display:flex;align-items:center;gap:.4em;min-width:0;opacity:0;translate:-.3em 0;transition:opacity .4s,translate .4s}
.ar-take .ft .nmz span{font-size:.86em;font-weight:600;white-space:nowrap}
.ar-sheet.chosen .ar-take .ft .nmz{opacity:1;translate:0}
.ar-take .ft .ar-btn,.ar-take .ft .ar-pill{margin-left:auto}
.ar-take .ft .ar-pill{display:none}.ar-take.won .ft .ar-pill{display:inline-flex}.ar-sheet.chosen .ar-take .ft .ar-btn{display:none}
.ar-sheet .bot{display:flex;align-items:center;gap:.8em;min-height:2.1em}.ar-sheet .bot span{flex:1;color:#A3A7A3;font-size:.9em}
.ar-sheet .bot .sv{display:none;color:#8FE58F;font-weight:600}.ar-sheet.chosen .bot .sv{display:block;animation:lvin .4s both}.ar-sheet.chosen .bot .eq{display:none}
.ar-sheet .bot .ar-btn.nx{display:none}.ar-sheet.chosen .bot .ar-btn.nx{display:inline-flex}
.ar-scr{position:relative;flex:1;min-height:0;border-radius:.55em;overflow:hidden;font-size:.72em}
.ar-scr .f{display:flex;flex-direction:column;gap:.7em}
.ar-scr .in{height:2.2em;border-radius:.45em}
.ar-scr .bt{height:2.4em;border-radius:.45em;display:grid;place-items:center;font-weight:700}
.ar-scr .lg{white-space:nowrap;display:flex;align-items:center;gap:.5em;font-weight:800;font-size:1.25em}
.ar-scr .lg i{width:1.3em;height:1.3em;border-radius:.35em}
.ar-scr.a{background:#F3F3F5;color:#222;display:grid;place-items:center}
.ar-scr.a .f{width:68%;padding:1.4em;border-radius:.8em;background:#fff;box-shadow:0 .5em 1.4em rgba(0,0,0,.12)}
.ar-scr.a .in{background:#ECECEF;border:1px solid #DDDDE2}.ar-scr.a .bt{background:#3B6FD8;color:#fff}.ar-scr.a .lg i{background:#3B6FD8}
.ar-scr.b{display:grid;grid-template-columns:42% 1fr;background:#fff;color:#1B1B1B}
.ar-scr.b .l{background:linear-gradient(160deg,#0B5A1E,#008000);color:#fff;padding:1.3em .9em;display:flex;flex-direction:column;justify-content:space-between}
.ar-scr.b .l .lg i{background:#fff}.ar-scr.b .l .lg span{display:none}.ar-scr.b .l p{margin:0;font-size:1em;font-weight:700;line-height:1.25}.ar-scr.b .l{padding:1.1em .7em}
.ar-scr.b .f{justify-content:center;padding:1.4em}.ar-scr.b .in{background:#F1F3F1;border:1px solid #DCE3DC}.ar-scr.b .bt{background:#008000;color:#fff}
.ar-scr.b small{color:#667;font-size:.9em}
.ar-scr.c{background:#16181C;color:#C8CCD4;padding:1.3em}
.ar-scr.c .f{gap:.5em}.ar-scr.c .in{background:#262A31;width:84%}.ar-scr.c .in+.in{width:62%}.ar-scr.c .bt{background:#3A3F48;color:#9AA1AC;width:46%}.ar-scr.c .lg i{background:#5A6170}
.ar-scr .lb{height:.55em;border-radius:99px;background:currentColor;opacity:.25;width:40%}
.ar-sbs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.8em}
.ar-sbs>div{display:flex;flex-direction:column;gap:.45em;padding:.45em;border-radius:.7em;background:#262628;border:1px solid rgba(255,255,255,.05)}
.ar-sbs>div>span{display:flex;align-items:center;gap:.45em;font-size:.84em;font-weight:600}.ar-sbs .ar-mo{width:1.7em;height:1.7em;font-size:.9em}
.ar-scr.st{flex:none;height:6.2em;display:block;padding:1.1em 1.3em}.ar-scr.st .f{width:auto;padding:0;background:none;box-shadow:none;gap:1em}
.ar-scr.st .tr{display:flex;align-items:center;justify-content:space-between}.ar-scr.st .tr .lb{width:45%}
.ar-scr.st .tr i{width:2.6em;height:1.5em;border-radius:99px;background:rgba(127,127,127,.35)}.ar-scr.st .tr i.on{background:#3B6FD8}
.ar-scr.b.st .tr i.on{background:#008000}.ar-scr.c.st .tr i.on{background:#5A6170}
/* compare */
.ar-vs{display:grid;grid-template-columns:1fr auto 1fr;gap:.8em;align-items:center}
.ar-vs>div{display:flex;align-items:center;gap:.7em;padding:.6em .9em;border-radius:.8em;background:#262628;border:1px solid rgba(255,255,255,.06)}
.ar-vs>div span{flex:1}.ar-vs>div b{display:block;line-height:1.15}.ar-vs>div small{display:block;color:#A3A7A3;font-size:.8em}
.ar-vs>div>svg{width:1em;height:1em;color:#8E918E}.ar-vs>svg{width:1.3em;height:1.3em;color:#5FD35F}
.ar-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:.8em}
.ar-stats>div{display:flex;align-items:center;gap:.8em;padding:.7em 1em}
.ar-stats .ar-mo{width:2.3em;height:2.3em;font-size:1em}
.ar-stats b{display:block;font-size:1.6em;line-height:1;font-variant-numeric:tabular-nums}.ar-stats small{display:block;color:#A3A7A3;font-size:.8em;margin-top:.2em}
.ar-cmp{display:flex;flex-direction:column}
.ar-cmp .hd,.ar-cr{display:grid;grid-template-columns:3.6em minmax(0,1fr) 9.6em minmax(0,1fr) 3.6em;align-items:center;gap:.7em}
.ar-cmp .hd{font-size:.74em;color:#8E918E;font-weight:600}.ar-cmp .hd span:first-of-type{grid-column:2;text-align:right}.ar-cmp .hd span+span{grid-column:4}
.ar-cr{height:2.5em;font-variant-numeric:tabular-nums;border-radius:.6em;transition:background .4s}
.ar-cr.hi{background:rgba(61,209,61,.07)}
.ar-cr>b{font-size:1em}.ar-cr>b:first-child{text-align:right}
.ar-cr .nm{text-align:center;line-height:1.15}.ar-cr .nm span{display:block;font-size:.88em;font-weight:600}.ar-cr .nm small{display:block;font-size:.74em;color:#6E716E}
.ar-cr .bl,.ar-cr .br{height:.42em;display:flex}.ar-cr .bl{justify-content:flex-end}
.ar-cr .bl i,.ar-cr .br i{height:100%;border-radius:999px;background:#4A4A4E;width:0;transition:width 1s cubic-bezier(.16,1,.3,1)}
.ar-cr .lead i{background:#5DBB5D}
/* models */
.ar-none{margin:auto;display:flex;flex-direction:column;align-items:center;gap:.4em;text-align:center;color:#A3A7A3;max-width:20em}
.ar-none svg{width:2.6em;height:2.6em;color:#6E716E;margin-bottom:.3em}.ar-none b{color:#E6E6EA;font-size:1.15em}.ar-none small{font-size:.86em}
.ar-pg.split{padding:0;flex-direction:row;gap:0}
.ar-ml{width:37%;flex:none;padding:1.4em 1.1em;border-right:1px solid rgba(255,255,255,.07);display:flex;flex-direction:column;gap:.3em;background:#1F1F21}
.ar-ml .ar-ph h3{font-size:1.5em}
.ar-ml .ar-ph .rf{display:grid;place-items:center;width:1.9em;height:1.9em;border-radius:.5em;background:rgba(61,209,61,.12);color:#5FD35F}.ar-ml .ar-ph .rf svg{width:1em;height:1em}
.ar-ml .ar-lab{margin:.8em .4em .2em}
.ar-mr{display:flex;align-items:center;gap:.6em;padding:.42em .5em;border-radius:.6em;transition:background .3s}
.ar-mr.on{background:rgba(255,255,255,.1)}
.ar-mr span{flex:1;min-width:0}.ar-mr b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.92em;line-height:1.2}.ar-mr small{display:block;color:#A3A7A3;font-size:.74em}
.ar-mr .s{flex:none;text-align:right}.ar-mr .s b{font-size:.98em}.ar-mr .s small{color:#6E716E}
.ar-ml .more{display:flex;align-items:center;gap:.3em;margin:.7em .4em 0;color:#C7C9C7;font-weight:600;font-size:.86em}.ar-ml .more svg{width:.9em;height:.9em}
.ar-md{flex:1;min-width:0;padding:1.4em 1.6em;display:flex;flex-direction:column;gap:.9em}
.ar-md .hd{display:flex;align-items:center;gap:.8em}
.ar-md .hd .ar-mo{width:2.8em;height:2.8em;font-size:1.15em}
.ar-md .hd span{flex:1;min-width:0}.ar-md .hd h3{margin:0;font-size:1.6em;line-height:1.1}.ar-md .hd small{display:block;color:#A3A7A3;font-size:.8em;line-height:1.3}
.ar-md .big{text-align:right}.ar-md .big b{display:block;font-size:2.1em;line-height:1;font-variant-numeric:tabular-nums}.ar-md .big small{color:#8E918E;font-size:.76em}
.ar-md .tgl{display:flex;align-items:center;gap:.45em;font-size:.8em;color:#C7C9C7;white-space:nowrap}.ar-md .tgl i{width:2.2em;height:1.3em;border-radius:999px;background:#008000;position:relative}.ar-md .tgl i::after{content:"";position:absolute;right:.15em;top:.15em;width:1em;height:1em;border-radius:50%;background:#fff}
.ar-rc{padding:.8em 1em;display:flex;flex-direction:column;gap:.55em}
.ar-rc .r1{display:flex;align-items:center;gap:.7em}.ar-rc .r1 b{flex:1}
.ar-rc .r1 .pr{display:none;align-items:center;gap:.5em;font-size:.8em;color:#A3A7A3;font-variant-numeric:tabular-nums}.ar-rc.going .r1 .pr{display:flex;animation:lvin .4s both}
.ar-rc .r1 .pr .ar-prog{width:6em}
.ar-rc .r2{display:flex;align-items:center;gap:.8em}
.ar-seg{display:flex;padding:.15em;border-radius:.5em;background:rgba(255,255,255,.08);font-size:.84em}.ar-seg span{padding:.25em .8em;border-radius:.4em}.ar-seg span.on{background:rgba(255,255,255,.16);font-weight:600}
.ar-rc .r2 .ar-btn{margin-left:auto}
.ar-rc small{color:#A3A7A3;font-size:.78em}
.ar-scd{display:flex;flex-direction:column;min-height:0}
.ar-scd .lg{display:flex;align-items:center;gap:1em;font-size:.76em;color:#A3A7A3;margin-left:auto}.ar-scd .lg i{display:inline-block;width:1.2em;height:.4em;border-radius:99px;background:#1A9A1A;margin-right:.35em;vertical-align:.1em}.ar-scd .lg i.o{background:#6E716E}
.ar-scd h6{margin:.45em 0 .1em;font-size:.8em;color:#8E918E;font-weight:600}
.ar-sr{display:grid;grid-template-columns:8.4em minmax(0,1fr) 2.2em 8.6em;align-items:center;gap:.7em;height:1.95em;font-variant-numeric:tabular-nums}
.ar-sr>span{font-size:.88em;white-space:nowrap}.ar-sr>b{text-align:right;font-size:.95em}.ar-sr .ar-pill{justify-self:end;font-size:.74em}
.ar-sr .db{position:relative;height:.9em}
.ar-sr .db i{position:absolute;left:0;border-radius:999px;transition:width 1s cubic-bezier(.16,1,.3,1)}
.ar-sr .db .m{top:0;height:.42em;background:#1A9A1A;width:0}.ar-sr .db .o{bottom:0;height:.24em;background:#5A5A5E;width:0}
.ar-sr .db::before{content:"";position:absolute;left:0;right:0;top:0;height:.42em;border-radius:99px;background:rgba(255,255,255,.07)}
.ar-toast{position:absolute;z-index:4;left:50%;bottom:1.2em;translate:-50% 0;display:flex;align-items:center;gap:.5em;padding:.55em 1.1em;border-radius:999px;background:rgba(58,58,60,.92);border:1px solid rgba(255,255,255,.14);box-shadow:0 .8em 2em rgba(0,0,0,.45);font-size:.9em;font-weight:600;white-space:nowrap;animation:lvin .4s cubic-bezier(.16,1,.3,1) both}
.ar-toast svg{width:1.1em;height:1.1em;color:#5FD35F}
.ar-md .hd .tgl{flex:none}
/* a small window (the hero is about 470px wide at 1024, 627px at 1280): bigger type, less on screen, never smaller text */
@container (max-width:700px){
.lv.ar{font-size:10.6px;grid-template-columns:26% minmax(0,1fr)}
.ar-side{padding:.6em .5em 0;gap:.4em}.ar-side .lv-brand .dots3{display:none}.ar-r em,.ar-side .lv-foot .ic{display:none}
.ar-r{height:1.95em;padding:0 .35em;gap:.4em}.ar-r span{font-size:.94em}
.ar-pg{padding:.9em 1em;gap:.65em}
.ar-ph>.ar-t{width:2em;height:2em}.ar-ph h3{font-size:1.4em}.ar-ph small{font-size:.8em;overflow:hidden;text-overflow:ellipsis}
.ar-lab,.ar-nav h6{font-size:.76em}.ar-pill{font-size:.78em}.ar-pill .rd{display:none}
.ar-ask{height:2.4em;padding:0 .8em;gap:.5em}.ar-ask .xx{display:none}
.ar-ans{grid-template-columns:1.65fr 1fr;padding:.7em .9em;gap:.3em .9em}.ar-cmd{white-space:nowrap;padding:.3em .55em}.ar-cmd svg{display:none}.ar-ans .ar-pick:nth-child(2) p{display:none}.ar-ans .hdr{font-size:.86em}
.ar-pick p,.ar-picks p,.ar-todo small,.ar-wait small,.ar-rc small{font-size:.82em}
.ar-cmd{font-size:.8em}
.ar-todo>div+div{display:none}
.ar-cards{grid-template-columns:repeat(2,minmax(0,1fr))}.ar-cards>:nth-child(3){display:none}
.ar-cols,.ar-row{grid-template-columns:1em minmax(0,1fr) 6.8em 7.2em 2.5em;gap:.5em}
.ar-cols>:nth-child(5),.ar-cols>:nth-child(7),.ar-row .t,.ar-row .ar-tm{display:none}
.ar-cols{font-size:.8em}
.ar-rows{--rh:2.75em}.ar-row{height:2.5em;padding:0 .6em}.ar-row .mdl .ar-mo{width:1.7em;height:1.7em}.ar-row .mdl small{font-size:.8em}
.ar-row .sc b{min-width:2.3em}.ar-row .sc b .ar-pm{display:none}
.ar-dots{gap:.16em}.ar-dots i{width:.5em;height:.5em}
.ar-runc{padding:.6em .8em;gap:.4em}.ar-runc .ar-feed{height:3.6em;font-size:.84em}.ar-runc .ar-note:nth-child(n+3){display:none}
.ar-not{display:none}
.ar-pop{right:1em;top:3.8em;width:19em}
.ar-picks>div{padding:.6em .8em}.ar-picks .nm{margin:.2em 0 .1em}.ar-picks p{-webkit-line-clamp:2;display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden}.ar-hard{display:none}
.ar-sheet{left:.8em;right:.8em;top:.8em;bottom:.8em;padding:.8em .9em;gap:.6em}.ar-sheet .hd b{font-size:1.2em}.ar-sheet .asks{font-size:.86em}
.ar-takes{gap:.5em}.ar-take{padding:.4em;gap:.4em}.ar-take .ft .nmz span{overflow:hidden;text-overflow:ellipsis}.ar-take .ft .nmz .ar-mo{display:none}
.ar-take .ft .ar-btn{padding:0 .7em}.ar-take.won .ft .ar-pill{display:none}
.ar-sheet .bot span.eq{display:none}.ar-sheet .bot{justify-content:flex-end}.ar-sheet .bot .sv{flex:1}
.ar-scr .lg span,.ar-scr.b .l p,.ar-scr.b .f>b{display:none}.ar-scr.b{grid-template-columns:34% 1fr}.ar-scr.b .f,.ar-scr.a .f{padding:1em .8em}.ar-scr.a .f{width:76%}
.ar-wait{padding:.6em .8em}.ar-ghost>div{height:2.4em}
.ar-vs>div{padding:.45em .7em;gap:.5em}.ar-vs>div>svg{display:none}
.ar-stats{gap:.5em}.ar-stats>div{padding:.5em .7em;gap:.55em}.ar-stats .ar-mo{width:1.9em;height:1.9em;font-size:.9em}.ar-stats b{font-size:1.35em}.ar-stats small{font-size:.8em}
.ar-cmp .hd,.ar-cr{grid-template-columns:2.2em minmax(0,1fr) 8.4em minmax(0,1fr) 2.2em;gap:.5em}.ar-cr{height:2.35em}.ar-cmp .hd{font-size:.8em}
.ar-cr .nm small{font-size:.78em}
.ar-ml{width:36%;padding:.9em .6em}.ar-ml .ar-ph h3{font-size:1.25em}.ar-ml .ar-ph small{white-space:normal}.ar-ml .ar-ph .rf{display:none}
.ar-mr{padding:.35em .45em;gap:.45em}.ar-mr>.ar-mo{display:none}.ar-mr>span:not(.s) small,.ar-mr .s small{display:none}.ar-mr .ar-mo{width:1.7em;height:1.7em}
.ar-md{padding:.9em 1em;gap:.65em}.ar-md .hd .ar-mo{width:2.1em;height:2.1em;font-size:.95em}.ar-md .hd h3{font-size:1.3em}.ar-md .hd small,.ar-md .tgl{display:none}.ar-md .big b{font-size:1.6em}
.ar-rc{padding:.6em .8em;gap:.45em}.ar-rc .r1 .pr .ar-prog{width:3em}.ar-seg span{white-space:nowrap;padding:.25em .55em}
.ar-sr{grid-template-columns:7.6em minmax(0,1fr) 1.8em;gap:.5em;height:1.85em}.ar-sr .ar-pill{display:none}.ar-sr>span{font-size:.9em;overflow:hidden;text-overflow:ellipsis}
.ar-scd .lg{font-size:.8em}.ar-scd h6{font-size:.82em}
}
/* the middle (about 627px at 1280): the same type, with the records, tests and time back */
@container (min-width:560px) and (max-width:700px){
.ar-pill .rd{display:inline}
.ar-cards{grid-template-columns:repeat(3,minmax(0,1fr))}.ar-cards>:nth-child(3){display:flex}
.ar-cols,.ar-row{grid-template-columns:1em minmax(0,1fr) 6.8em 9.4em 2.9em 2.4em 2.2em}
.ar-cols>:nth-child(5),.ar-cols>:nth-child(7),.ar-row .t,.ar-row .ar-tm{display:block}
.ar-sr{grid-template-columns:8em minmax(0,1fr) 1.8em 8.4em}.ar-sr .ar-pill{display:inline-flex}
.ar-md .hd small{display:block}.ar-not{display:flex}
}
`;

  // ---------- the demo data ----------
  const RACE = [ // Security: four models, ten tests each; time and cost are per test, as on the real board.
    // Records are wins-losses-ties against Sonnet 5.5 (a tie is within 5 points), and the word follows the
    // app's sign test: 0-1-9 is a coin flip, 0-5-5 leaning (Behind), 0-9-1 clear (Clearly behind).
    { l: "S", n: "Sonnet 5.5", on: "Claude Code", sc: [100, 100, 100, 100, 100, 100, 100, 100, 100, 100], pm: 0, rec: "", cost: "2¢", c: 2, tm: "16s", gap: .4 },
    { l: "G", n: "GPT-6 Luna", on: "Codex", sc: [100, 100, 80, 100, 100, 100, 100, 100, 100, 100], pm: 5, rec: "Coin flip 0-1-9", cost: "<1¢", c: .1, tm: "42s", gap: .66 },
    { l: "O", n: "Opus 5.5", on: "Claude Code", sc: [100, 60, 100, 40, 100, 60, 100, 80, 100, 40], pm: 15, rec: "Behind 0-5-5", cost: "4¢", c: 4, tm: "21s", gap: .5 },
    { l: "L", n: "Llama 3.1 8B", on: "Ollama on this Mac", sc: [40, 20, 60, 0, 100, 40, 20, 60, 40, 30], pm: 22, rec: "Clearly behind 0-9-1", cost: "Free", c: 0, tm: "58s", gap: .74 },
  ];
  const TESTS = ["Find the injection in the login query", "Token check skips expired sessions", "Password reset says which emails exist", "A secret key shipped in the client bundle",
    "No rate limit on sign in", "Admin route trusts a header", "Session cookie without HttpOnly", "Upload accepts any file type", "Open redirect after sign in", "Webhook signature never checked"];
  const CMP = [["Design", 100, 0, 100, 0, "0-0-4 · coin flip"], ["Video production", 83, 21, 58, 30, "3-0-3 · leaning", 1], ["Writing", 38, 47, 38, 47, "0-0-4 · coin flip"],
    ["App development", 88, 25, 94, 12, "0-1-3 · coin flip"], ["Games", 67, 21, 67, 33, "1-1-4 · coin flip"], ["Performance", 92, 11, 85, 21, "2-1-7 · coin flip"],
    ["Security", 100, 0, 78, 15, "5-0-5 · leaning", 1], ["Travel", 44, 42, 38, 47, "1-1-2 · coin flip"], ["Reasoning", 100, 0, 97, 5, "1-0-8 · coin flip"]];
  // Opus 5.5 against each area's leader besides itself (Sonnet 5.5 where Compare shows them; for App
  // development Opus leads, so the other side is Sonnet at 88).
  const CARD = [["Make", [["Video production", 58, 83, "Behind 0-3-3"], ["Writing", 38, 41, "Coin flip 0-0-4"], ["Design", 100, 100, "Coin flip 0-0-4"]]],
    ["Build", [["Games", 67, 83, "Coin flip 1-2-3"], ["Security", 78, 100, "Behind 0-5-5"], ["Performance", 85, 92, "Coin flip 1-2-7"], ["App development", 94, 88, "Coin flip 1-0-3"]]],
    ["Life", [["Travel", 38, 44, "Coin flip 1-1-2"]]],
    ["Think", [["Reasoning", 97, 100, "Coin flip 0-1-8"], ["Research", 85, 93, "Coin flip 1-1-2"]]]];

  const mount = (host) => {
    if (!$("#live-arena")) document.head.insertAdjacentHTML("beforeend", `<style id="live-arena">${STYLE}</style>`);
    const live = host.classList.contains("live") ? host : host.appendChild(Object.assign(document.createElement("div"), { className: "live" }));
    const nav = (k, p, name, n) => `<div class="ar-r" data-n="${k}">${tile(p)}<span>${name}</span>${n ? `<em>${n}</em>` : ""}<i class="ar-spin"></i></div>`;
    live.innerHTML = `<div class="lv ar" aria-hidden="true">
      <div class="ar-side"><div class="lv-brand"><i class="dots3"><i></i><i></i><i></i></i><img src="/family/arena-tile.svg" alt="">Glyph Arena</div>
        <div class="lv-srch">${I(P.search)}Search</div>
        <div class="ar-nav">${nav("best", "trophy", "Best at")}${nav("models", "cpu", "Models", 29)}${nav("compare", "split", "Compare")}${nav("library", "books", "Library", 321)}${nav("runs", "runs", "Runs", 30)}
          <h6>MAKE</h6>${nav("design", "design", "Design")}${nav("images", "images", "Images")}${nav("tx", "tx", "Transcription")}${nav("video", "video", "Video")}${nav("vprod", "vprod", "Video production")}${nav("voice", "voice", "Voice")}${nav("writing", "writing", "Writing")}
          <h6>BUILD</h6>${nav("appdev", "code", "App development")}${nav("screens", "screen", "App screens")}${nav("games", "games", "Games")}${nav("perf", "perf", "Performance")}${nav("security", "shield", "Security")}
          <h6>LIFE</h6>${nav("health", "health", "Health")}${nav("insurance", "umb", "Insurance")}${nav("money", "money", "Money")}${nav("nutrition", "food", "Nutrition")}${nav("travel", "travel", "Travel")}${nav("workouts", "run2", "Workouts")}
          <h6>THINK</h6>${nav("decisions", "split", "Decisions")}${nav("reasoning", "bulb", "Reasoning")}${nav("research", "search", "Research")}${nav("traps", "traps", "Traps")}</div>
        <div class="lv-foot"><i class="ic">${I(P.gear)}</i><span><i class="gd"></i><em class="ft" style="font-style:normal">Your vault</em></span><i class="vb">${I(P.stack)}</i></div></div>
      <div class="ar-main"></div>
      <svg class="lv-ptr" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg></div>`;
    const lv = $(".lv", live), main = $(".ar-main", lv), ptr = $(".lv-ptr", lv), foot = $(".lv-foot .ft", lv);
    const navEl = $(".ar-nav", lv);
    const side = (k) => {
      let on = null; $$(".ar-r", lv).forEach((r) => { r.classList.toggle("on", r.dataset.n === k); if (r.dataset.n === k) on = r; });
      const top = on ? Math.max(0, on.offsetTop - navEl.offsetTop - navEl.clientHeight * .45) : 0; // the row near the middle
      navEl.scrollTo({ top, behavior: still ? "auto" : "smooth" });
    };
    const busy = (k) => $$(".ar-r", lv).forEach((r) => r.classList.toggle("busy", r.dataset.n === k || (k && r.dataset.n === "runs")));
    const page = (html, cls = "") => { main.innerHTML = `<section class="ar-pg ${cls}">${html}</section>`; return main.firstElementChild; };
    const ph = (p, title, line, right = "") => `<div class="ar-ph">${tile(p)}<div><h3>${title}</h3>${line ? `<small>${line}</small>` : ""}</div>${right}</div>`;

    // The loop: a generation number, so a tab click stops the scene that plays and starts another.
    // Once the window leaves the document (the home page drops it when its slide hides), every loop ends.
    let gen = 0, seen = true;
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting)); io.observe(live);
    const STOP = {};
    const gone = (g) => g !== gen || !live.isConnected;
    const waiter = (g) => async (ms) => {
      await sleep(ms);
      while (!gone(g) && (!seen || document.hidden)) await sleep(300);
      if (gone(g)) { if (!live.isConnected) io.disconnect(); throw STOP; }
    };
    const pointer = (wait) => async (el, dx = .5, dy = .55) => {
      const L = lv.getBoundingClientRect(), b = el.getBoundingClientRect();
      ptr.style.opacity = 1; ptr.style.translate = `${b.left - L.left + b.width * dx}px ${b.top - L.top + b.height * dy}px`; await wait(950);
    };
    const press = async (wait, el) => { el.classList.add("press"); await wait(170); el.classList.remove("press"); };
    const count = async (wait, el, to, ms = 900, fmt = (v) => v) => {
      const n = Math.max(8, Math.round(ms / 45));
      for (let i = 1; i <= n; i++) { el.textContent = fmt(Math.round(to * (1 - (1 - i / n) ** 3))); await wait(ms / n); }
    };

    // ---------- 1. Best at: ask which model, get one ----------
    const ASK = "find a vulnerability in my auth code";
    const ans = () => `<div class="ar-card ar-ans"><div class="hdr">${I(P.shield)}That is Security<span class="ar-lk">Open Security</span></div>
      <div class="ar-pick"><div class="ar-lab">USE</div><div class="who">${mono("S", 1)}<span><b>Sonnet 5.5</b><small>Claude Code</small></span></div>
        <p>Sonnet 5.5 and GPT-6 Luna both score near the top and tie 9 of 10: these tests are too easy to tell them apart. A harder test in Library would.</p>
        <span class="ar-cmd">${I(P.copy)}claude --model claude-sonnet-5-5</span></div>
      <div class="ar-pick"><div class="ar-lab">CHEAPER</div><div class="who">${mono("G")}<span><b>GPT-6 Luna</b><small>Codex</small></span></div><p>&lt;1¢ a test, level with the best</p></div></div>`;
    const acard = (p, name, who, sc, pm, w, ms, rec) => `<div class="ar-card ar-ac"><div class="h">${I(P[p])}${name}</div><div class="l">${who}</div>
      <div class="v"><div class="ar-bar"><i style="--w:0%" data-w="${w}%"></i></div><b>${sc}<i class="ar-pm">±${pm}</i></b></div><div class="f"><span class="ms">${ms.map((m, i) => mono(m, !i)).join("")}</span><span class="ar-pill">${rec}</span></div></div>`;
    const best = (done) => {
      side("best");
      const pg = page(`${ph("trophy", "Best at", "29 models · 23 areas · 321 tests · last run 10 minutes ago")}
        <div class="ar-ask">${I(P.chat)}<span class="q${done ? " full" : ""}">${done ? ASK : "Which model for... a tax question, a SwiftUI bug, a trip plan"}</span>${I(P.x, 1.8).replace("<svg", '<svg class="xx"')}</div>
        ${done ? ans() : ""}<div class="ar-card ar-todo"><div>${I("M4 4h4M16 4h4M4 20h4M16 20h4M4 4v4M20 4v4M4 16v4M20 16v4")}<span><b>3 areas have no scores yet</b><small>Voice, Images, Transcription, 46 tests with the three strongest models for each</small></span><i class="run">Run them</i></div>
          <div>${I("M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z")}<span><b>19 new models have not been through the library</b><small>Haiku 4.5, Gemma 3 1B, Qwen 3 0.6B and 15 more, each beside the leader of every area</small></span><i class="run">Run them</i></div></div>
        <div class="ar-lab ar-sec">BUILD <em>5</em></div>
        <div class="ar-cards">${acard("games", "Games", "GPT-6 Luna or Opus 5.5", 83, 21, 83, ["G", "O"], "Coin flip 2-1-3")}${acard("shield", "Security", "Sonnet 5.5 or GPT-6 Luna", 100, 0, 100, ["S", "G"], "Coin flip 1-0-9")}${acard("perf", "Performance", "Sonnet 5.5 or GPT-6 Luna", 92, 11, 92, ["S", "G"], "Coin flip 2-2-6")}</div>
        ${done ? "" : `<div class="ar-think"><div class="ar-lab ar-sec">THINK <em>4</em></div>
        <div class="ar-cards">${acard("bulb", "Reasoning", "Sonnet 5.5 or Opus 5.5", 100, 0, 100, ["S", "O"], "Coin flip 1-0-8")}${acard("search", "Research", "Sonnet 5.5 or Opus 5.5", 93, 9, 93, ["S", "O"], "Coin flip 1-1-2")}${acard("split", "Decisions", "Sonnet 5.5 or Opus 5.5", 75, 49, 75, ["S", "O"], "Coin flip 1-1-2")}</div></div>`}`);
      const bars = () => $$(".ar-bar i", pg).forEach((b) => b.style.setProperty("--w", b.dataset.w));
      if (done) bars(); else requestAnimationFrame(() => requestAnimationFrame(bars));
      return pg;
    };
    async function sAsk(wait) {
      const pg = best(false), q = $(".q", pg), go = pointer(wait);
      ptr.style.opacity = 0; await wait(1100);
      await go($(".ar-ask", pg), .3, .55); ptr.style.opacity = 0;
      q.classList.add("typing"); q.textContent = "";
      for (const ch of ASK) { q.textContent += ch; await wait(38 + Math.random() * 46); }
      await wait(450);
      $(".ar-think", pg).style.opacity = 0; await wait(300);
      $(".ar-think", pg).remove();
      $(".ar-ask", pg).insertAdjacentHTML("afterend", ans());
      q.classList.remove("typing"); q.classList.add("full");
      await wait(2600);
      const open = $(".ar-ans .ar-lk", pg); await go(open, .5, .6); open.style.opacity = .6; await wait(250);
    }

    // ---------- 2. Security: a run racing four models ----------
    // Row pitch: --rh on .ar-rows (smaller in a small window), so rows can move rank by rank.
    const area = (done) => {
      side("security");
      const pg = page(`${ph("shield", "Security", "10 tests · Rubric, judge panel · v1 · last run " + (done ? "just now" : "46 minutes ago"), `<span class="ar-btn run">${play}<span>Run</span></span>`)}
        <div class="ar-slot"></div>
        <div class="ar-board${done ? " done" : ""}"><div class="ar-lab">BOARD <em>4</em></div>
          <div class="ar-cols"><span></span><span>Model</span><span>Score</span><span class="ah"><span>Answers</span><span>Against #1</span></span><span>Tests</span><span>Cost</span><span>Time</span></div>
          <div class="ar-rows">${RACE.map((m, i) => `<div class="ar-row" style="top:calc(var(--rh) * ${i})"><span class="rk">${i + 1}</span>
            <span class="mdl">${mono(m.l, done && !i)}<span><b>${m.n}</b><small>${m.on}</small></span></span>
            <span class="sc"><span class="ar-bar"><i></i></span><b class="nr">Not run</b></span>
            <span class="ag"><span class="ar-dots">${m.sc.map(() => "<i></i>").join("")}</span>${i ? tag(m.rec) : '<span class="ld">leader</span>'}</span>
            <span class="t">0/10</span><span class="c">–</span><span class="ar-tm">–</span></div>`).join("")}</div></div>
        <div class="ar-not">Not run here <span>DeepSeek Coder V2 16B, DeepSeek R1 14B, GPT-6 Sol and 16 more</span><i class="ar-pill g">Run them</i></div>`);
      const rows = $$(".ar-row", pg);
      const setRow = (r, m, k, score) => {
        $(".sc .ar-bar i", r).style.width = score + "%";
        const b = $(".sc b", r); b.classList.remove("nr"); b.innerHTML = `${score}<i class="ar-pm">±${k >= 9 ? m.pm : Math.round(m.pm + (9 - k) * 3)}</i>`;
        $(".t", r).textContent = `${k + 1}/10`; $(".c", r).textContent = m.cost; $(".ar-tm", r).textContent = m.tm;
      };
      const color = (s) => s >= 90 ? "#3DD13D" : s >= 70 ? "#2A9F2A" : s >= 50 ? "#5E7F5E" : "#B76E6E";
      if (done) {
        rows.forEach((r, i) => { const m = RACE[i]; setRow(r, m, 9, Math.round(m.sc.reduce((a, b) => a + b) / 10)); $$(".ar-dots i", r).forEach((d, k) => (d.style.background = color(m.sc[k]))); });
        picks(pg);
      }
      return { pg, rows, setRow, color };
    };
    const picks = (pg) => {
      $(".ar-slot, .ar-runc", pg).outerHTML = `<div class="ar-picks"><div class="ar-card"><div class="ar-lab">${I(P.crown)}BEST<span class="ar-pill">Coin flip 1-0-9</span></div><div class="nm"><b>Sonnet 5.5</b><strong>100</strong><i class="ar-pm">±0</i></div><p>Sonnet 5.5 and GPT-6 Luna both score near the top and tie 9 of 10: these tests are too easy to tell them apart. A harder test in Library would.</p><span class="ar-hard">Add a harder test</span></div>
        <div class="ar-card"><div class="ar-lab">${I(P.leaf)}CHEAPEST</div><div class="nm"><b>GPT-6 Luna</b><strong>98</strong><i class="ar-pm">±5</i></div><p>&lt;1¢ a test, level with the best</p></div></div>`;
    };
    async function sRace(wait) {
      const { pg, rows, setRow, color } = area(false), go = pointer(wait), run = $(".ar-btn.run", pg);
      await wait(700);
      await go(run); await press(wait, run);
      main.insertAdjacentHTML("beforeend", `<div class="ar-pop"><b>Run Security</b><small>10 tests. Answers already given come from the cache, free.</small>
        ${RACE.map((m) => `<div class="tg"><i>${I(P.check, 3)}</i>${m.n} <small>${m.on}</small></div>`).join("")}
        <div class="bt"><span class="ar-pill">Every active</span><span class="ar-btn st">Start</span></div></div>`);
      const pop = $(".ar-pop", main); await wait(700);
      const st = $(".st", pop); await go(st); await press(wait, st);
      pop.classList.add("out"); ptr.style.opacity = 0; await wait(260); pop.remove();
      // the run: answers land per model at its own pace; scores, ranks and cost follow
      $(".ar-slot", pg).outerHTML = `<div class="ar-card ar-runc"><div class="hdr"><b>Running Security</b><small class="ct">0 of 40 · 0¢</small><span class="ar-btn quiet">Stop</span></div>
        <div class="ar-prog"><i></i></div><div class="ar-feed"><div class="ar-note"><span>Sonnet 5.5 vs GPT-6 Luna vs Opus 5.5 vs Llama 3.1 8B</span></div></div></div>`;
      const rc = $(".ar-runc", pg), ct = $(".ct", rc), bar = $(".ar-prog i", rc), feed = $(".ar-feed", rc), lbl = $("span", run);
      busy("security");
      const ev = RACE.flatMap((m, i) => m.sc.map((s, k) => ({ t: (k + 1) * m.gap + (Math.random() - .5) * .12, i, k, s }))).sort((a, b) => a.t - b.t);
      const sum = RACE.map(() => 0), n = RACE.map(() => 0);
      let t0 = 0, spent = 0, done = 0, lastNote = 0;
      for (const e of ev) {
        await wait(Math.max(0, (e.t - t0) * 1000)); t0 = e.t;
        const m = RACE[e.i], r = rows[e.i];
        sum[e.i] += e.s; n[e.i]++; done++; spent += m.c;
        const d = $$(".ar-dots i", r)[e.k]; d.style.background = color(e.s); d.classList.add("in");
        setRow(r, m, e.k, Math.round(sum[e.i] / n[e.i]));
        r.classList.add("hit"); setTimeout(() => r.classList.remove("hit"), 260);
        // rank by the score so far (ties: who answered more)
        const order = RACE.map((_, i) => i).sort((a, b) => (n[b] ? sum[b] / n[b] : -1) - (n[a] ? sum[a] / n[a] : -1) || n[b] - n[a]);
        order.forEach((i, p) => { rows[i].style.top = `calc(var(--rh) * ${p})`; $(".rk", rows[i]).textContent = p + 1; });
        ct.textContent = `${done} of 40 · ${Math.round(spent)}¢`; bar.style.width = done / 40 * 100 + "%"; lbl.textContent = `Running ${done}/40`;
        foot.textContent = `running Security ${done}/40`;
        if (e.t - lastNote > .4) {
          lastNote = e.t;
          feed.insertAdjacentHTML("afterbegin", `<div class="ar-note">${mono(m.l, false)}<span><b>${m.n}</b> answered: ${TESTS[e.k]}</span><em style="color:${color(e.s)}">${e.s}</em></div>`);
          $$(".ar-note", feed).slice(3).forEach((x) => x.remove());
        }
      }
      await wait(500);
      busy(null); foot.textContent = "Your vault"; lbl.textContent = "Run";
      $("b", rc).textContent = "Ran Security"; ct.textContent = `40 of 40 · ${Math.round(spent)}¢`;
      feed.insertAdjacentHTML("afterbegin", `<div class="ar-note"><span>${I(P.check, 2.6).replace("<svg", '<svg style="width:1em;height:1em;color:#5FD35F;vertical-align:-.15em"')} 40 answers scored by the judge panel</span></div>`);
      $$(".ar-note", feed).slice(3).forEach((x) => x.remove());
      await wait(900);
      $(".ar-board", pg).classList.add("done"); $(".mdl .ar-mo", rows[0]).classList.add("g");
      rc.style.opacity = 0; await wait(450);
      picks(pg);
      await wait(3600);
    }

    // ---------- 3. App screens: a blind pick ----------
    const TAKES = [["a", "GPT-6 Luna", "G"], ["b", "Opus 5.5", "O"], ["c", "Sonnet 5.5", "S"]];
    const scr = (k) => k === "a" ? `<div class="ar-scr a"><div class="f"><div class="lg"><i></i><span>acme-api</span></div><div class="lb"></div><div class="in"></div><div class="lb"></div><div class="in"></div><div class="bt">Sign in</div></div></div>`
      : k === "b" ? `<div class="ar-scr b"><div class="l"><div class="lg"><i></i><span>acme-api</span></div><p>Every request, one dashboard.</p></div><div class="f"><b style="font-size:1.3em">Welcome back</b><div class="in"></div><div class="in"></div><div class="bt">Sign in</div></div></div>`
      : `<div class="ar-scr c"><div class="f"><div class="lg"><i></i>Login</div><div class="in"></div><div class="in"></div><div class="bt">Submit</div></div></div>`;
    const set = (k) => `<div class="ar-scr ${k} st"><div class="f"><div class="lb" style="width:55%;opacity:.5"></div>${[1, 0].map((on) => `<div class="tr"><div class="lb"></div><i class="${on ? "on" : ""}"></i></div>`).join("")}</div></div>`;
    const sheet = (done) => `<div class="ar-shade"></div><div class="ar-sheet${done ? " chosen" : ""}"><div class="hd"><b>Rate blind</b><small>1 of 3</small><span class="ar-btn quiet">Done</span></div>
      <p class="asks">A sign-in screen for the acme-api dashboard: email, password, one clear button.</p>
      <div class="ar-takes">${TAKES.map(([k, n, l], i) => `<div class="ar-take${done && k === "b" ? " won" : ""}">${scr(k)}<div class="ft"><b>${"ABC"[i]}</b><span class="nmz">${mono(l, k === "b")}<span>${n}</span></span><span class="ar-btn">Best</span><span class="ar-pill g">Your pick</span></div></div>`).join("")}</div>
      <div class="bot"><span class="eq">Blind: the names show after you choose.</span><span class="sv">Saved: Opus 5.5 was best</span><span class="ar-btn quiet eq">All equal</span><span class="ar-btn quiet eq">None good</span><span class="ar-btn nx">Next</span></div></div>`;
    const screens = (done) => {
      side("screens");
      const pg = page(`${ph("screen", "App screens", "10 tests · Your pick, side by side · v1 · last run 3 minutes ago", `<span class="ar-btn">${play}Run</span>`)}
        <div class="ar-card ar-wait">${I(P.eye)}<span><b>3 tests are waiting for your pick</b><small>Blind: A, B and C side by side, the names show after you choose.</small></span><span class="ar-btn rb">Rate blind</span></div>
        <div class="ar-lab">BOARD <em>3</em></div>
        <div class="ar-ghost">${[["O", "Opus 5.5", "4 of 7 picks"], ["S", "Sonnet 5.5", "2 of 7 picks"], ["G", "GPT-6 Luna", "1 of 7 picks"]].map(([l, n, x], i) => `<div>${mono(l, !i)}<span>${n}</span><em>${x}</em></div>`).join("")}</div>
        <div class="ar-lab">SIDE BY SIDE <em>A settings page with two toggles</em></div>
        <div class="ar-sbs">${[["O", "Opus 5.5", "b"], ["S", "Sonnet 5.5", "c"], ["G", "GPT-6 Luna", "a"]].map(([l, n, k]) => `<div>${set(k)}<span>${mono(l, l === "O")}${n}</span></div>`).join("")}</div>`);
      if (done) main.insertAdjacentHTML("beforeend", sheet(true));
      return pg;
    };
    async function sBlind(wait) {
      const pg = screens(false), go = pointer(wait), rb = $(".rb", pg);
      await wait(900); await go(rb); await press(wait, rb);
      main.insertAdjacentHTML("beforeend", sheet(false));
      const sh = $(".ar-sheet", main), tk = $$(".ar-take", sh);
      await wait(1100);
      await go($(".ar-scr", tk[0]), .5, .5); await wait(500);
      await go($(".ar-scr", tk[2]), .5, .5); await wait(400);
      await go($(".ar-scr", tk[1]), .5, .5); await wait(500);
      const b = $(".ar-btn", tk[1]); await go(b); await press(wait, b);
      tk[1].classList.add("won"); sh.classList.add("chosen"); ptr.style.opacity = 0;
      await wait(3400);
    }

    // ---------- 4. Compare: two models, area by area ----------
    const compare = (done) => {
      side("compare");
      const pg = page(`${ph("split", "Compare", "")}
        <div class="ar-vs"><div>${mono("S", 1)}<span><b>Sonnet 5.5</b><small>Claude Code</small></span>${I(P.updown)}</div>${I(P.swap)}<div>${mono("O")}<span><b>Opus 5.5</b><small>Claude Code</small></span>${I(P.updown)}</div></div>
        <div class="ar-stats"><div class="ar-card">${mono("S", 1)}<span><b class="n">${done ? 2 : 0}</b><small>ahead in areas</small></span></div><div class="ar-card">${mono("O")}<span><b class="n">0</b><small>ahead in areas</small></span></div><div class="ar-card"><span><b class="n">${done ? 7 : 0}</b><small>coin flips</small></span></div></div>
        <div class="ar-cmp"><div class="hd"><span>Sonnet 5.5</span><span>Opus 5.5</span></div>
        ${CMP.map(([nm, a, , b, , rec, lead]) => `<div class="ar-cr"><b>${done ? a : 0}</b><span class="bl${lead ? " lead" : ""}"><i data-w="${a}%"></i></span><span class="nm"><span>${nm}</span><small>${rec}</small></span><span class="br"><i data-w="${b}%"></i></span><b>${done ? b : 0}</b></div>`).join("")}</div>`);
      if (done) $$(".ar-cr i", pg).forEach((i) => (i.style.width = i.dataset.w));
      return pg;
    };
    async function sCompare(wait) {
      const pg = compare(false), rows = $$(".ar-cr", pg), go = pointer(wait);
      await wait(600);
      const ns = $$(".ar-stats .n", pg);
      count(wait, ns[0], 2, 900).catch(() => {}); count(wait, ns[2], 7, 1100).catch(() => {});
      for (const [i, r] of rows.entries()) {
        $$("i", r).forEach((x) => (x.style.width = x.dataset.w));
        const bs = $$(":scope>b", r);
        count(wait, bs[0], CMP[i][1], 800).catch(() => {}); count(wait, bs[1], CMP[i][3], 800).catch(() => {});
        await wait(170);
      }
      await wait(1100);
      const sec = rows[6]; await go($(".nm", sec)); sec.classList.add("hi");
      await wait(1400); rows[1].classList.add("hi"); ptr.style.opacity = 0;
      await wait(2600);
    }

    // ---------- 5. Models: one model's scorecard ----------
    const LIST = [["CLAUDE CODE", [["S", "Sonnet 5.5", "Anthropic", 81, "14/14"], ["O", "Opus 5.5", "Anthropic", 78, "14/14"]]], ["CODEX", [["G", "GPT-6 Luna", "OpenAI", 66, "14/14"]]],
      ["OLLAMA ON THIS MAC", [["L", "Llama 3.1 8B", "Meta", 68, "3/17"], ["Q", "Qwen 3 8B", "Alibaba", 45, "3/17"]]]];
    const models = (done) => {
      side("models");
      const pg = page(`<div class="ar-ml"><div class="ar-ph"><div><h3>Models</h3><small>5 scored, 24 not run yet</small></div><i class="rf">${I(P.refresh)}</i></div>
          ${LIST.map(([g, ms]) => `<div class="ar-lab">${g}</div>${ms.map(([l, n, by, s, t]) => `<div class="ar-mr${done && l === "O" ? " on" : ""}" data-m="${l}">${mono(l)}<span><b>${n}</b><small>${by}</small></span><span class="s"><b>${s}</b><small>${t}</small></span></div>`).join("")}`).join("")}
          <div class="more">${I(P.chev)}Not run yet&nbsp; 24</div></div>
        <div class="ar-md"></div>`, "split");
      const md = $(".ar-md", pg);
      if (!done) { md.innerHTML = `<div class="ar-none">${I(P.cpu, 1.6)}<b>Pick a model</b><small>Its score in every area, and a run against the whole library or one area.</small></div>`; return pg; }
      detail(md, true);
      return pg;
    };
    const detail = (md, done) => {
      md.innerHTML = `<div class="hd">${mono("O")}<span><h3>Opus 5.5</h3><small>Claude Code · Anthropic · Text · added yesterday</small></span><span class="big"><b class="n">${done ? 78 : 0}</b><small>across 14 areas</small></span><span class="tgl"><i></i>In the field</span></div>
        <div class="ar-card ar-rc"><div class="r1"><b>Run Opus 5.5</b><span class="pr"><span class="ar-prog"><i style="width:8%"></i></span>Design 1/15</span></div><div class="r2"><span class="ar-seg"><span class="on">Everything</span><span>Choose areas</span></span><span class="ar-btn st">Start</span></div>
          <small>204 tests in 14 areas, ~$8.16 for the answers; answers to unchanged tests come from the cache</small></div>
        <div class="ar-scd"><div style="display:flex;align-items:center"><span class="ar-lab">SCORECARD</span><span class="lg"><span><i></i>Opus 5.5</span><span><i class="o"></i>Area leader</span></span></div>
          ${CARD.map(([g, rs]) => `<h6>${g}</h6>${rs.map(([n, s, o, rec]) => `<div class="ar-sr"><span>${n}</span><span class="db"><i class="m" data-w="${s}%"></i><i class="o" data-w="${o}%"></i></span><b>${done ? s : ""}</b>${tag(rec)}</div>`).join("")}`).join("")}</div>`;
      if (done) $$(".ar-sr i", md).forEach((i) => (i.style.width = i.dataset.w));
    };
    async function sModels(wait) {
      const pg = models(false), go = pointer(wait), md = $(".ar-md", pg);
      await wait(800);
      const op = $('.ar-mr[data-m="O"]', pg); await go(op, .4);
      $$(".ar-mr", pg).forEach((r) => r.classList.toggle("on", r === op));
      detail(md, false); md.style.animation = "arpg .5s cubic-bezier(.16,1,.3,1) both"; await wait(250);
      count(wait, $(".big .n", md), 78, 1000).catch(() => {});
      for (const r of $$(".ar-sr", md)) {
        $$("i", r).forEach((i) => (i.style.width = i.dataset.w));
        const s = parseInt($("i.m", r).dataset.w); count(wait, $(":scope>b", r), s, 700).catch(() => {});
        await wait(110);
      }
      await wait(1000);
      const st = $(".st", md); await go(st); await press(wait, st);
      $(".ar-rc", md).classList.add("going"); busy("design"); foot.textContent = "running Design 1/15";
      main.insertAdjacentHTML("beforeend", `<div class="ar-toast">${I(P.check, 2.6)}Queued 14 areas</div>`); ptr.style.opacity = 0;
      await wait(2400); $(".ar-toast", main)?.remove();
      await wait(800);
    }

    // ---------- the story, and the tabs that follow it ----------
    const SCENES = [{ k: "ask", cont: 1, play: sAsk, still: () => best(true) }, { k: "area", play: sRace, still: () => area(true) }, { k: "area", play: sBlind, still: () => screens(true) },
      { k: "compare", play: sCompare, still: () => compare(true) }, { k: "models", play: sModels, still: () => models(true) }];
    const onTab = live.onTab || (() => {});
    const reset = () => { busy(null); foot.textContent = "Your vault"; ptr.style.opacity = 0; lv.classList.remove("fade"); };
    async function run(from) {
      const g = ++gen, wait = waiter(g);
      window.__lvarena = (window.__lvarena || 0) + 1; // loops running now (a check for the home page)
      try {
        for (let i = from; ; i = (i + 1) % SCENES.length) {
          reset(); onTab(SCENES[i].k); await SCENES[i].play(wait);
          if (!SCENES[i].cont) { lv.classList.add("fade"); await wait(650); }
        }
      } catch (e) { if (e !== STOP) throw e; } finally { window.__lvarena--; }
    }
    const jump = (k) => {
      const i = SCENES.findIndex((s) => s.k === k); if (i < 0) return;
      if (still) { gen++; reset(); SCENES[i].still(); onTab(k); } else run(i);
    };
    live.arenaJump = jump;
    if (still) { SCENES[1].still(); onTab("area"); } else { ptr.style.translate = "70cqw 80cqh"; run(0); }
  };

  (window.GlyphNight.apps ||= {}).arena = mount;

  // On /arena: the window takes the place of the screenshots, and the tabs follow it.
  const fill = document.body.dataset.page === "arena" && $(".right .fill");
  if (!fill) return;
  try { clearTimeout(vt); } catch {} // the page's own six-second rotation (its inline script)
  $$(".view", fill).forEach((f) => (f.style.display = "none"));
  const box = fill.appendChild(Object.assign(document.createElement("div"), { className: "live" }));
  box.style.cssText = "position:absolute;inset:0";
  if (getComputedStyle(fill).position === "static") fill.style.position = "relative";
  const tabs = $$(".right .seg button");
  box.onTab = (k) => tabs.forEach((b) => b.setAttribute("aria-selected", b.dataset.k === k));
  // Take the tab clicks and the hover hold before the page's own script sees them.
  tabs.forEach((b) => b.addEventListener("click", (e) => { e.stopImmediatePropagation(); box.arenaJump?.(b.dataset.k); }, true));
  const right = $(".right");
  for (const t of ["mouseenter", "mouseleave"]) document.addEventListener(t, (e) => { if (e.target === right) e.stopImmediatePropagation(); }, true);
  mount(box);
  dispatchEvent(new Event("resize"));
})();
