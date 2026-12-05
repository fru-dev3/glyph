// /time: Glyph Time, live. A slice of a Mac desktop at night (menu bar, an editor at work, the Dock) with
// Time's tile on the screen's right edge and its card sliding out: start a session, count up, the half-hour
// nudge, a countdown running out, Settings; then the iPhone app (Today, Alarms). Drawn from the real app
// (Edge.swift, SettingsView.swift, the iPhone TimeView) in its dark appearance. Demo data only.
(() => {
  const G = window.GlyphNight;
  if (!G) return;
  const { $, $$, still, night, I } = G;

  const CSS = `
.tm-live{width:100%;height:100%;background:#06140A}
.tmw{position:absolute;inset:0;font-size:1.36cqw;line-height:1.35;color:#F5F5F7;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",sans-serif;text-align:left;overflow:hidden;-webkit-font-smoothing:antialiased}
.tmw *{box-sizing:border-box}
.tmw svg{display:block}
.tm-sky{position:absolute;inset:0;width:100%;height:100%}
.tm-desk{position:absolute;inset:0;transition:opacity .7s,filter .7s,scale .7s}
.tmw.ph .tm-desk{opacity:.0;filter:blur(6px);scale:1.03}
/* menu bar */
.tm-bar{position:absolute;left:0;right:0;top:0;height:2em;display:flex;align-items:center;gap:1.15em;padding:0 1em;background:rgba(10,22,13,.55);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font-size:.9em;color:#E9EBE9;z-index:3}
.tm-bar b{font-weight:700}
.tm-bar .sp{flex:1}
.tm-bar .lo{width:.95em;height:.95em;border-radius:50%;background:linear-gradient(135deg,#F5F5F7,#9A9E9A)}
.tm-bar svg{width:1.15em;height:1.15em}
.tm-mb{display:inline-flex;align-items:center;gap:.4em;font-variant-numeric:tabular-nums;font-weight:600}
.tm-mb img{width:1.15em;height:1.15em;border-radius:.28em}
.tm-mb span:empty{display:none}
.tm-batt{width:1.7em;height:.85em;border:1.5px solid #C9CCC9;border-radius:.25em;padding:1.5px;position:relative}
.tm-batt::after{content:"";position:absolute;right:-.22em;top:50%;width:.12em;height:.35em;margin-top:-.17em;border-radius:0 2px 2px 0;background:#C9CCC9}
.tm-batt i{display:block;height:100%;width:72%;border-radius:1px;background:#E9EBE9}
/* the editor at work */
.tm-win{position:absolute;left:3.2%;top:8.5%;width:63%;height:73%;display:grid;grid-template-rows:2.1em minmax(0,1fr) 1.55em;border-radius:.9em;overflow:hidden;background:#1B1C1E;box-shadow:0 0 0 1px rgba(255,255,255,.1),0 2.4em 4.5em rgba(0,0,0,.6),0 .4em 1em rgba(0,0,0,.35);transition:filter .5s,opacity .5s}
.tmw.set .tm-win{filter:brightness(.55) blur(1px)}
.tm-tb{display:flex;align-items:center;gap:.45em;padding:0 .8em;background:#242528;border-bottom:1px solid rgba(255,255,255,.06);font-size:.86em;color:#A9ADA9}
.tm-tb .l{width:.78em;height:.78em;border-radius:50%;background:#FF5F57}.tm-tb .l:nth-child(2){background:#FEBC2E}.tm-tb .l:nth-child(3){background:#28C840}
.tm-tb .t{flex:1;text-align:center;margin-right:3.2em;font-weight:600;color:#C9CCC9}
.tm-ed{display:grid;grid-template-columns:27% minmax(0,1fr);min-height:0}
.tm-tree{padding:.6em .5em;background:#202124;border-right:1px solid rgba(255,255,255,.06);font-size:.86em;color:#A9ADA9;display:flex;flex-direction:column;gap:.12em;overflow:hidden}
.tm-tree .h{font-size:.82em;font-weight:700;letter-spacing:.06em;color:#7C807C;margin:0 0 .35em .3em}
.tm-tree div{display:flex;align-items:center;gap:.4em;padding:.18em .3em;border-radius:.35em;white-space:nowrap}
.tm-tree div svg{width:1em;height:1em;flex:none;color:#7C807C}
.tm-tree .d1{padding-left:1.1em}.tm-tree .d2{padding-left:1.9em}
.tm-tree .on{background:rgba(61,209,61,.13);color:#E9EBE9}
.tm-tabs{display:flex;font-size:.84em;background:#202124;border-bottom:1px solid rgba(255,255,255,.06)}
.tm-tabs span{padding:.45em 1em;color:#8E928E;border-right:1px solid rgba(255,255,255,.05)}
.tm-tabs span.on{background:#1B1C1E;color:#E9EBE9;box-shadow:inset 0 2px 0 #3DD13D}
.tm-code{display:flex;flex-direction:column;min-width:0;overflow:hidden}
.tm-lines{padding:.55em 0;font:400 .9em/1.62 ui-monospace,"SF Mono",Menlo,monospace;color:#D6D9D6;white-space:pre;overflow:hidden}
.tm-lines div{display:flex}
.tm-lines i{font-style:normal;flex:none;width:3em;padding-right:1em;text-align:right;color:#5C605C}
.tm-lines div.cur{background:rgba(255,255,255,.04)}.tm-lines div.cur i{color:#B5B9B5}
.tm-lines .k{color:#E694C6}.tm-lines .s{color:#9CEB9C}.tm-lines .f{color:#8FC3FF}.tm-lines .c{color:#6E736E}.tm-lines .n{color:#F2A08E}
.tm-caret::after{content:"";display:inline-block;width:2px;height:1.1em;vertical-align:-.2em;background:#7EE27E;animation:blink 1s steps(1) infinite}
.tm-sb{display:flex;align-items:center;gap:1.3em;padding:0 .9em;font-size:.8em;color:#C9CCC9;background:#14361C}
.tm-sb .sp{flex:1}.tm-sb svg{width:1em;height:1em}
/* the Dock */
.tm-dock{position:absolute;left:50%;bottom:1.6%;translate:-50% 0;display:flex;gap:.55em;padding:.45em .6em;border-radius:1.2em;background:rgba(40,48,42,.45);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 .6em 1.8em rgba(0,0,0,.35)}
.tm-dock>span{position:relative;width:2.75em;height:2.75em;border-radius:.72em;display:grid;place-items:center;background:linear-gradient(#3A3D40,#232527);box-shadow:inset 0 1px 0 rgba(255,255,255,.14)}
.tm-dock>span svg{width:1.45em;height:1.45em;color:#D8DAD8}
.tm-dock>span img{width:100%;height:100%;border-radius:.72em}
.tm-dock>span.r::after{content:"";position:absolute;bottom:-.42em;left:50%;width:.26em;height:.26em;margin-left:-.13em;border-radius:50%;background:#E9EBE9}
.tm-dock .ed{background:linear-gradient(#2F6FD0,#1C4C9C)}.tm-dock .ed svg{color:#fff}
/* the edge: tile and card */
.tm-tile{position:absolute;right:-.5em;top:44%;width:3.6em;height:3.6em;z-index:4;transition:translate .5s cubic-bezier(.3,1.4,.5,1),opacity .35s}
.tm-tile img{position:absolute;inset:.3em;width:3em;height:3em;border-radius:.75em;box-shadow:0 .4em 1em rgba(0,0,0,.5),0 0 1.6em rgba(0,160,0,.35);transition:opacity .4s}
.tm-tile svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;opacity:0;transition:opacity .4s}
.tm-tile svg rect{fill:none;stroke-width:2.2}
.tm-tile svg .bg{stroke:rgba(61,209,61,.3)}.tm-tile svg .fg{stroke:#3DD13D;stroke-linecap:round;transition:stroke-dashoffset 1s linear}
.tmw.on .tm-tile svg{opacity:1}
.tmw.open .tm-tile{translate:4em 0;opacity:0}
.tm-tile.hint{animation:tmpulse 1.4s ease-in-out infinite}
@keyframes tmpulse{50%{translate:-.35em 0}}
.tm-card{position:absolute;right:0;top:24%;width:37cqw;font-size:1.12em;z-index:4;padding:1em 1.15em 1.05em;border-radius:1.3em 0 0 1.3em;background:linear-gradient(155deg,#2C2C2E,#19191A);border:1px solid rgba(255,255,255,.14);border-right:0;box-shadow:0 1.6em 3.6em rgba(0,0,0,.55),0 .3em .8em rgba(0,0,0,.35);translate:110% 0;transition:translate .6s cubic-bezier(.2,.95,.25,1)}
.tmw.open .tm-card{translate:0 0}
.tm-card.shake{animation:tmshake .6s ease}
@keyframes tmshake{20%{rotate:-1.2deg}40%{rotate:1deg}60%{rotate:-.6deg}80%{rotate:.3deg}}
.tm-ch{display:flex;align-items:center;gap:.65em}
.tm-ch img{width:2.2em;height:2.2em;border-radius:.55em;flex:none}
.tm-ch b{flex:1;min-width:0;font-size:1.16em;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tm-pin{display:grid;place-items:center;width:2em;height:2em;border-radius:50%;background:rgba(255,255,255,.08);color:#A3A7A3;transition:background .3s,color .3s}
.tm-pin svg{width:1.05em;height:1.05em}
.tm-pin.on{background:rgba(0,128,0,.35);color:#7EE27E}
.tm-dg{display:flex;align-items:baseline;gap:.6em;margin:.25em 0 .1em}
.tm-dig{font-size:4.5em;font-weight:200;letter-spacing:-.02em;line-height:1.08;font-variant-numeric:tabular-nums;white-space:nowrap}
.tm-dig .co{color:rgba(255,255,255,.5)}
.tm-ends{color:#A3A7A3;font-size:.92em;white-space:nowrap;opacity:0;transition:opacity .4s}.tm-ends.on{opacity:1}
.tm-trk{height:.3em;border-radius:1em;background:rgba(255,255,255,.12);overflow:hidden}
.tm-trk i{display:block;height:100%;width:2%;border-radius:1em;background:#2EAD2E;transition:width 1s linear}
.tm-ctl{display:flex;align-items:center;gap:.7em;margin-top:.95em;min-height:3em}
.tm-ctl>span{display:none;align-items:center;gap:.7em}
.tm-card.m-run .run,.tm-card.m-ans .ans,.tm-card.m-idle .idle{display:flex;animation:lvin .4s cubic-bezier(.16,1,.3,1) both}
.tm-k{display:grid;place-items:center;width:3em;height:3em;border-radius:50%;background:rgba(255,255,255,.1);color:#E9EBE9;transition:scale .15s}
.tm-k svg{width:1.15em;height:1.15em}
.tm-k.g{background:#008000;color:#fff;box-shadow:0 0 1.2em rgba(0,160,0,.35)}
.tm-k.s{width:2.5em;height:2.5em}
.tm-pill{display:inline-flex;align-items:center;height:2.5em;padding:0 1.25em;border-radius:999px;background:rgba(255,255,255,.12);font-weight:700;transition:scale .15s}
.tm-pill.g{background:#008000}
.tmw .press{scale:.9}
.tm-more{margin-left:auto;display:flex;gap:.26em;padding:.7em .5em;border-radius:.6em;transition:background .2s}
.tm-more i{width:.34em;height:.34em;border-radius:50%;background:rgba(255,255,255,.8)}
.tm-more.on{background:rgba(255,255,255,.1)}
.tm-rec{display:none;margin-top:.85em;padding-top:.6em;border-top:1px solid rgba(255,255,255,.09)}
.tm-card.m-idle .tm-rec{display:block}
.tm-rec small{display:block;font-size:.84em;font-weight:600;color:#8E928E;margin-bottom:.2em}
.tm-rr{display:flex;align-items:center;gap:.6em;height:2.05em;padding:0 .5em;margin:0 -.5em;border-radius:.55em;transition:background .25s}
.tm-rr svg{width:.7em;height:.7em;color:#8E928E;flex:none}
.tm-rr span{flex:1;color:#E9EBE9}.tm-rr em{font-style:normal;color:#8E928E;font-size:.92em;font-variant-numeric:tabular-nums}
.tm-rr.hov{background:rgba(255,255,255,.1)}.tm-rr.hov svg{color:#3DD13D}
/* the More menu */
.tm-menu{position:absolute;z-index:6;width:15.5em;padding:.35em;border-radius:.75em;background:rgba(40,41,44,.9);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.14);box-shadow:0 1.2em 2.8em rgba(0,0,0,.55);font-size:.95em;opacity:0;scale:.96;transform-origin:100% 0;pointer-events:none;transition:opacity .18s,scale .18s}
.tm-menu.on{opacity:1;scale:1}
.tm-menu div{padding:.24em .7em;border-radius:.4em;white-space:nowrap}
.tm-menu .hd{font-size:.82em;font-weight:700;color:#8E928E;padding-top:.4em}
.tm-menu hr{border:0;border-top:1px solid rgba(255,255,255,.12);margin:.3em .5em}
.tm-menu div.hov{background:#0A6E0A;color:#fff}
/* Settings: a page in the main window, beside the sidebar (SettingsView.swift, HistoryWindow.swift) */
.tm-set{position:absolute;left:50%;top:53%;width:84cqw;height:80cqh;translate:-50% -50%;z-index:5;display:grid;grid-template-columns:23% minmax(0,1fr);border-radius:1em;overflow:hidden;background:#1E1E20;box-shadow:0 0 0 1px rgba(255,255,255,.13),0 2.6em 5em rgba(0,0,0,.7);opacity:0;scale:.94;pointer-events:none;transition:opacity .45s,scale .55s cubic-bezier(.2,1.2,.3,1)}
.tmw.set .tm-set{opacity:1;scale:1}
.tm-side{background:#252527;border-right:1px solid rgba(255,255,255,.07);padding:.7em .6em;display:flex;flex-direction:column;gap:.15em;font-size:.92em;min-width:0;overflow:hidden}
.tm-side .tb{display:flex;gap:.45em;padding:0 .2em .7em}
.tm-side .tb i{width:.78em;height:.78em;border-radius:50%;background:#FF5F57}.tm-side .tb i:nth-child(2){background:#FEBC2E}.tm-side .tb i:nth-child(3){background:#28C840}
.tm-side .br{display:flex;align-items:center;gap:.5em;font-weight:700;padding:0 .3em .35em;white-space:nowrap}
.tm-side .br img{width:1.6em;height:1.6em;border-radius:.4em}
.tm-side .bk{display:flex;align-items:center;gap:.35em;color:#7EE27E;font-weight:600;padding:.25em .3em;white-space:nowrap}
.tm-side .bk svg{width:.95em;height:.95em}
.tm-side .sr{display:flex;align-items:center;gap:.4em;margin:.2em 0 .45em;padding:.35em .5em;border-radius:.5em;background:rgba(255,255,255,.07);color:#8E928E;white-space:nowrap;overflow:hidden}
.tm-side .sr svg{width:.95em;height:.95em;flex:none}
.tm-side div.it{display:flex;align-items:center;gap:.5em;padding:.28em .4em;border-radius:.45em;color:#D6D9D6;white-space:nowrap}
.tm-side div.it svg{width:1em;height:1em;color:#3DD13D;flex:none}
.tm-side .hd{font-size:.85em;font-weight:700;color:#7C807C;padding:.6em .4em .15em}
.tm-side .pr::before{content:"";width:.5em;height:.5em;border-radius:50%;background:#2EAD2E;flex:none;margin:0 .25em}
.tm-pg{position:relative;overflow:hidden;min-width:0}
.tm-pgi{padding:1.5em 1.4em 1.2em;transition:translate 1.1s cubic-bezier(.4,0,.2,1)}
.tm-sh{display:flex;align-items:center;gap:.8em;margin-bottom:1em}
.tm-sh img{width:3.1em;height:3.1em;border-radius:.75em}
.tm-sh b{display:block;font-size:1.75em;line-height:1.1}.tm-sh small{color:#A3A7A3;font-size:.95em}
.tm-cols{display:grid;grid-template-columns:1fr 1fr;gap:.9em;align-items:start}
.tm-cols>div{display:flex;flex-direction:column;gap:.9em;min-width:0}
.tm-sc{border-radius:.8em;background:#2A2A2D;border:1px solid rgba(255,255,255,.07);padding:.7em .9em .75em}
.tm-sc .h{font-size:1em;font-weight:700;padding-bottom:.25em}
.tm-sr{display:flex;align-items:center;justify-content:space-between;gap:.8em;min-height:2.15em;font-size:.92em;border-top:1px solid rgba(255,255,255,.07);white-space:nowrap}
.tm-sc .h+.tm-sr{border-top:0}
.tm-sr span{overflow:hidden;text-overflow:ellipsis}
.tm-sr em{font-style:normal;color:#A3A7A3;white-space:nowrap;display:inline-flex;align-items:center;gap:.35em;transition:color .3s,background .3s;border-radius:.4em;padding:.1em .3em;margin-right:-.3em}
.tm-sr em.hov{background:rgba(255,255,255,.1);color:#F5F5F7}
.tm-sr em svg{width:.9em;height:.9em}
.tm-sr .bt{font-style:normal;padding:.15em .65em;border-radius:.4em;background:rgba(255,255,255,.12);color:#E9EBE9}
.tm-sw{position:relative;flex:none;width:2.35em;height:1.35em;border-radius:1em;background:rgba(255,255,255,.18);transition:background .3s}
.tm-sw::after{content:"";position:absolute;left:.15em;top:.15em;width:1.05em;height:1.05em;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.4);transition:translate .3s cubic-bezier(.3,1.4,.5,1)}
.tm-sw.on{background:#008000}.tm-sw.on::after{translate:1em 0}
.tm-sn{font-size:.85em;color:#8E928E;line-height:1.35;padding-top:.45em}
.tm-sf{display:flex;justify-content:space-between;padding:1em .2em 0;color:#8E928E;font-size:.88em}
/* the iPhone (TimeView.swift, as redrawn on 2026-11-09): 1em is the phone's 17pt body */
.tm-phones{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:5%;z-index:5;pointer-events:none}
.tm-phone{position:relative;flex:none;font-size:1.2cqw;width:23.6em;height:51.1em;border-radius:3.3em;padding:.42em;background:#0B0C0B;box-shadow:0 0 0 1.5px #3A3D3A,0 2.2em 4.4em rgba(0,0,0,.7),0 0 4em rgba(0,128,0,.18);opacity:0;translate:0 2.5em;transition:opacity .6s,translate .7s cubic-bezier(.2,1,.3,1),scale .6s,filter .6s}
.tm-phone:nth-child(2){transition-delay:.12s}
.tmw.ph .tm-phone{opacity:1;translate:0 0}
.tmw.ph .tm-phone.dim{scale:.95;filter:brightness(.6)}
.tm-scr{position:relative;height:100%;border-radius:2.95em;overflow:hidden;background:#000;display:flex;flex-direction:column}
.tm-isl{position:absolute;left:50%;top:.65em;width:7em;height:2em;margin-left:-3.5em;border-radius:1em;background:#000;z-index:2}
.tm-st{display:flex;align-items:center;justify-content:space-between;height:3.1em;padding:0 2.2em 0 2.6em;font-weight:600;flex:none}
.tm-st span{display:flex;align-items:center;gap:.35em}.tm-st svg{width:1.05em;height:1.05em}
.tm-st .b{width:1.55em;height:.75em;border-radius:.22em;border:1.5px solid rgba(255,255,255,.55);padding:1.5px}.tm-st .b::before{content:"";display:block;height:100%;width:80%;border-radius:1px;background:#fff}
.tm-hd{display:flex;align-items:center;justify-content:space-between;padding:.2em 1em .5em;flex:none}
.tm-dsc{width:2.2em;height:2.2em;border-radius:50%;display:grid;place-items:center;color:#3DD13D;background:#141414;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}
.tm-dsc svg{width:1.15em;height:1.15em}.tm-dsc.clr{background:none;box-shadow:none}
.tm-dsc .bars{opacity:0;transition:opacity .3s}.tm-scr.run .tm-dsc .bars{opacity:1}.tm-scr.run .tm-dsc.lf{background:#141414;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}
.tm-ttl{display:flex;align-items:center;gap:.4em;font-weight:500;color:#A3A7A3;white-space:nowrap}
.tm-ttl i{width:1.25em;height:1.25em;border-radius:.32em;display:grid;place-items:center;background:linear-gradient(#2EAD2E,#008000)}
.tm-ttl i svg{width:.85em;height:.85em;color:#fff}
.tm-ttl b{color:#F5F5F7;font-weight:700}
.tm-seg{display:grid;grid-template-columns:1fr 1fr;gap:.2em;margin:.1em 1em .7em;padding:.22em;border-radius:2em;background:#1C1C1E;flex:none}
.tm-seg span{display:flex;align-items:center;justify-content:center;gap:.4em;height:2.35em;border-radius:2em;font-weight:600;color:#8E928E}
.tm-seg span svg{width:1.05em;height:1.05em}
.tm-seg span.on{color:#3DD13D;background:rgba(46,173,46,.18);box-shadow:inset 0 0 0 1px rgba(61,209,61,.35)}
.tm-hero{position:relative;display:flex;flex-direction:column;align-items:center;flex:none}
.tm-ring{position:relative;width:12.4em;height:12.4em}
.tm-ring>svg{position:absolute;inset:0;width:100%;height:100%;rotate:-90deg;overflow:visible}
.tm-ring circle{fill:none;stroke-width:6.5}
.tm-ring .bg{stroke:#1A221B}.tm-ring .fg{stroke:url(#tmg);stroke-linecap:round;filter:drop-shadow(0 0 3px rgba(61,209,61,.55));transition:stroke-dashoffset 1s linear}
.tm-ring .in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.2em;text-align:center}
.tm-ring .l1,.tm-ring .l2{color:#8E928E;font-size:.92em;font-weight:500;display:flex;align-items:center;gap:.3em;white-space:nowrap}
.tm-ring .l2 svg{width:1em;height:1em;color:#3DD13D}
.tm-ring .big{font-size:2.7em;font-weight:600;letter-spacing:-.04em;line-height:1.05;font-variant-numeric:tabular-nums}
.tm-play{width:4.2em;height:4.2em;margin-top:.6em;border-radius:50%;display:grid;place-items:center;background:#3DD13D;color:#000;box-shadow:0 0 1.6em rgba(61,209,61,.5);transition:scale .15s}
.tm-play svg{width:1.6em;height:1.6em}
.tm-nm{font-weight:700;margin:.7em 0 .6em}
.tm-sq{display:flex;align-items:center;gap:1em;margin-bottom:.6em}
.tm-sq span{width:4em;height:4em;border-radius:1.2em;display:grid;place-items:center;background:#1C1C1E;color:rgba(255,255,255,.7)}
.tm-sq span svg{width:1.2em;height:1.2em}
.tm-sq span.g{width:5.4em;height:5.4em;border-radius:1.65em;background:#2EAD2E;color:#fff;box-shadow:0 .35em 1em rgba(46,173,46,.35)}
.tm-sq span.g svg{width:1.75em;height:1.75em}
.tm-scr .run-only{display:none}.tm-scr.run .run-only{display:flex}.tm-scr.run .idle-only{display:none}
.tm-pre{display:grid;grid-template-columns:repeat(4,1fr);gap:.55em;margin:.9em 1em .2em;flex:none}
.tm-pre span{display:grid;place-items:center;height:3em;border-radius:2em;background:#1C1C1E;font-size:1.1em;font-weight:500;font-variant-numeric:tabular-nums}
.tm-lh{display:flex;justify-content:space-between;align-items:center;padding:.8em 1.95em .35em;color:#8E928E;font-weight:500;font-size:.88em;flex:none}
.tm-lh svg{width:1.2em;height:1.2em;color:#3DD13D}
.tm-grp{margin:0 1em;padding:.1em .95em;border-radius:1.2em;background:#1C1C1E;flex:none}
.tm-pr{padding:.55em 0 .6em}.tm-pr+.tm-pr{border-top:1px solid rgba(255,255,255,.07)}
.tm-pr p{display:flex;justify-content:space-between;margin:0 0 .45em;font-weight:500}.tm-pr p em{font-style:normal;font-weight:400;color:#8E928E;font-size:.9em;font-variant-numeric:tabular-nums}
.tm-pr i{display:block;height:.25em;border-radius:1em;background:#2C2C2E;overflow:hidden}
.tm-pr i b{display:block;height:100%;width:0;border-radius:1em;background:#2EAD2E;transition:width 1.1s cubic-bezier(.2,.9,.2,1)}
.tm-cmp{position:absolute;left:1em;right:1em;bottom:2em;display:flex;align-items:center;gap:.6em;height:3em;padding:0 .4em;border-radius:2em;background:#1C1C1E;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}
.tm-cmp>span:not(.tx){width:2.2em;height:2.2em;flex:none;border-radius:50%;display:grid;place-items:center;background:#2EAD2E;color:#fff}
.tm-cmp>span:not(.tx) svg{width:1.1em;height:1.1em}
.tm-cmp .tx{flex:1;min-width:0;color:#6E736E;white-space:nowrap;overflow:hidden}
.tm-cmp .tx.on{color:#F5F5F7}
.tm-al{display:flex;align-items:center;gap:.7em;padding:.5em 0 .55em;animation:lvin .5s cubic-bezier(.16,1,.3,1) both}
.tm-al+.tm-al{border-top:1px solid rgba(255,255,255,.07)}
.tm-al>div{flex:1;min-width:0}
.tm-al p{display:flex;align-items:baseline;gap:.4em;margin:0}
.tm-al p b{font-size:2.1em;font-weight:300;letter-spacing:-.02em;line-height:1.1;font-variant-numeric:tabular-nums}
.tm-al p svg{width:.95em;height:.95em;color:#3DD13D;flex:none}
.tm-al small{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;color:#8E928E;font-size:.88em;overflow:hidden}
.tm-al.off p,.tm-al.off small{opacity:.45}
.tm-al .tm-sw{font-size:1.15em}
.tm-al.new{background:linear-gradient(90deg,rgba(46,173,46,.2),transparent 80%);margin:0 -.95em;padding-left:.95em;padding-right:.95em}
.tm-sheet{position:absolute;left:0;right:0;top:3.6em;bottom:0;z-index:3;padding:.55em 1em 1em;border-radius:1.6em 1.6em 0 0;background:#0E0E0F;box-shadow:0 -1em 2em rgba(0,0,0,.6);translate:0 104%;transition:translate .55s cubic-bezier(.2,1,.3,1)}
.tm-scr.sh .tm-sheet{translate:0 0}
.tm-scr.sh>:not(.tm-sheet):not(.tm-isl):not(.tm-st){filter:brightness(.5);transition:filter .4s}
.tm-sheet .gr{display:block;width:2.6em;height:.3em;border-radius:1em;background:#48484A;margin:0 auto .6em}
.tm-sheet .r{display:flex;align-items:center;justify-content:space-between;font-weight:700;margin-bottom:.8em}
.tm-sheet .r span{display:grid;place-items:center;width:2.3em;height:2.3em;border-radius:50%;background:#1C1C1E;color:#E9EBE9;transition:scale .15s}
.tm-sheet .r span.g{background:#2EAD2E;color:#fff}.tm-sheet .r span svg{width:1.1em;height:1.1em}
.tm-mic{display:grid;place-items:center;height:2.8em;border-radius:2em;background:#2EAD2E;color:#fff;margin-bottom:.8em}
.tm-mic svg{width:1.3em;height:1.3em}
.tm-whl{position:relative;display:grid;grid-template-columns:repeat(3,3.2em);justify-content:center;gap:.2em;padding:.35em 0;border-radius:1.1em;background:#1C1C1E;margin-bottom:.8em;text-align:center;font-size:1.25em;font-variant-numeric:tabular-nums}
.tm-whl::before{content:"";position:absolute;left:.5em;right:.5em;top:50%;height:1.7em;margin-top:-.85em;border-radius:.5em;background:rgba(255,255,255,.08)}
.tm-whl div{position:relative;display:flex;flex-direction:column;line-height:1.55}
.tm-whl i{font-style:normal;color:#5C605C;font-size:.8em;line-height:1.95}.tm-whl b{font-weight:500}
.tm-sheet .lh2{display:flex;justify-content:space-between;color:#8E928E;font-size:.88em;padding:0 .9em .35em}
.tm-days{display:grid;grid-template-columns:repeat(7,1fr);gap:.3em;margin-bottom:.8em}
.tm-days span{display:grid;place-items:center;height:2.1em;border-radius:2em;background:#1C1C1E;color:#8E928E;font-size:.9em;font-weight:600}
.tm-sheet .f{border-radius:1.1em;background:#1C1C1E;padding:0 .95em}
.tm-sheet .f div{display:flex;align-items:center;justify-content:space-between;min-height:2.6em}
.tm-sheet .f div+div{border-top:1px solid rgba(255,255,255,.08)}
.tm-sheet .f em{font-style:normal;color:#8E928E}
.tm-sheet .nm:empty::before{content:"Label";color:#6E736E}
.tm-tap{position:absolute;z-index:4;width:2.6em;height:2.6em;margin:-1.3em 0 0 -1.3em;border-radius:50%;background:rgba(255,255,255,.35);pointer-events:none;animation:tmclk .45s ease-out forwards}
.tm-card.m-ans .tm-more{display:none}
/* small windows (the home page, a 1024 screen): fewer things, larger type */
@container (max-width:640px){
.tmw{font-size:2.05cqw}
.tm-bar .xs{display:none}
.tm-win{left:2.5%;top:9%;width:72%;height:72%}
.tm-ed{grid-template-columns:minmax(0,1fr)}.tm-tree{display:none}
.tm-tabs span:nth-child(n+3){display:none}
.tm-sb .xs{display:none}
.tm-dock{gap:.45em;padding:.35em .45em}.tm-dock>span{width:2.3em;height:2.3em}.tm-dock>span.xs{display:none}
.tm-card{top:12%;width:57cqw;font-size:1em;padding:.85em 1em .9em}
.tm-dig{font-size:4.2em}
.tm-rr.xs{display:none}
.tm-menu .hd{font-size:.9em}
.tm-set{width:94cqw;height:84cqh;grid-template-columns:minmax(0,1fr)}.tm-side{display:none}
.tm-cols{grid-template-columns:1fr}.tm-cols>div+div{display:none}
.tm-sn{font-size:.9em}
.tm-sc .xs{display:none}
.tm-phones{align-items:flex-start;padding-top:3cqw;gap:3%}
.tm-phone{font-size:1.97cqw}
.tm-cmp{display:none}
}
.tm-click{position:absolute;z-index:7;width:2.4em;height:2.4em;margin:-1.2em 0 0 -1.2em;border-radius:50%;border:2px solid rgba(126,226,126,.9);pointer-events:none;animation:tmclk .5s ease-out forwards}
@keyframes tmclk{from{scale:.3;opacity:1}to{scale:1.4;opacity:0}}
.tmw .lv-ptr{width:1.7em;height:1.7em;z-index:8}
`;
  if (!document.getElementById("live-time")) {
    const s = document.createElement("style"); s.id = "live-time"; s.textContent = CSS; document.head.append(s);
  }

  const ic = {
    pause: "M8 5v14M16 5v14", stop: "M6 6h12v12H6z", play: "M7 4l13 8-13 8z",
    pin: "M9 3h6M10 3v6l-3 4h10l-3-4V3M12 13v8",
    plus: "M12 5v14M5 12h14", watch: "M10 2h4M12 2v3M12 22a8 8 0 100-16 8 8 0 000 16M12 14l3-3",
    bell: "M6 8a6 6 0 0112 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 003.4 0",
    bellf: "M12 22a2.5 2.5 0 002.4-2h-4.8A2.5 2.5 0 0012 22zM19 17v-6a7 7 0 00-5.5-6.8V3.5a1.5 1.5 0 00-3 0v.7A7 7 0 005 11v6l-2 2v1h18v-1z",
    alarmf: "M12 21a8 8 0 110-16 8 8 0 010 16zM11 9v5l3 2 .8-1.2-2.3-1.5V9zM3.6 6.3L7 3.4 5.9 2 2.5 4.9zM20.4 6.3L17 3.4 18.1 2l3.4 2.9z",
    mic: "M12 15a3 3 0 003-3V6a3 3 0 00-6 0v6a3 3 0 003 3zM18 11a6 6 0 01-12 0H4a8 8 0 007 7.9V21h2v-2.1A8 8 0 0020 11z",
    gear: "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z",
    x: "M6 6l12 12M18 6L6 18", ok: "M5 12l5 5L20 7", file: "M14 3H6v18h12V7zM14 3v4h4", dir: "M3 6h6l2 2h10v11H3z",
    wifi: "M2 9a15 15 0 0120 0M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0M12 19.5h0", search: "M11 18a7 7 0 100-14 7 7 0 000 14M21 21l-5-5",
    branch: "M6 3v12M18 9a3 3 0 100-6 3 3 0 000 6M6 21a3 3 0 100-6 3 3 0 000 6M18 9a9 9 0 01-9 9", ud: "M8 9l4-4 4 4M8 15l4 4 4-4",
    folder: "M3 6h6l2 2h10v11H3z", term: "M4 5h16v14H4zM7 9l3 3-3 3M12 15h5", globe: "M12 21a9 9 0 100-18 9 9 0 000 18M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18", mail: "M3 6h18v12H3zM3 6l9 7 9-7",
  };
  const fill = (d) => `<svg viewBox="0 0 24 24" fill="currentColor"><path d="${d}"/></svg>`;
  const MARK = "/family/time-tile.svg";

  // demo code in the editor (made-up acme-api)
  const k = (t) => `<span class="k">${t}</span>`, s = (t) => `<span class="s">${t}</span>`, f = (t) => `<span class="f">${t}</span>`, n = (t) => `<span class="n">${t}</span>`, c = (t) => `<span class="c">${t}</span>`;
  const CODE = [
    `${k("import")} { Router } ${k("from")} ${s('"express"')};`,
    `${k("import")} { db } ${k("from")} ${s('"../db"')};`,
    ``,
    `${k("export const")} orders = ${f("Router")}();`,
    ``,
    `${c("// one order, or a 404")}`,
    `orders.${f("get")}(${s('"/:id"')}, ${k("async")} (req, res) => {`,
    `  ${k("const")} order = ${k("await")} db.orders.${f("find")}(req.params.id);`,
    `  ${k("if")} (!order) ${k("return")} res.${f("status")}(${n("404")}).${f("end")}();`,
    `  res.${f("json")}(order);`,
    `});`,
    ``,
    `orders.${f("post")}(${s('"/"')}, ${k("async")} (req, res) => {`,
    `  ${k("const")} { items, customer } = req.body;`,
    `  ${k("const")} total = items.${f("reduce")}((t, i) => t + i.price * i.qty, ${n("0")});`,
    ``,
    ``,
    ``,
  ];
  const TYPED = [
    ["  const order = await db.orders.create({ customer, items, total });", `  ${k("const")} order = ${k("await")} db.orders.${f("create")}({ customer, items, total });`],
    ["  res.status(201).json(order);", `  res.${f("status")}(${n("201")}).${f("json")}(order);`],
  ];

  const clock = (t) => { t = Math.max(0, Math.floor(t)); return t >= 3600 ? `${t / 3600 | 0}:${String(t / 60 % 60 | 0).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}` : `${t / 60 | 0}:${String(t % 60).padStart(2, "0")}`; };
  const digits = (txt) => txt.replace(/:/g, '<span class="co">:</span>');
  // minutes after midnight to "10:22 AM"
  const hm = (m) => { const h = (m / 60 | 0) % 24; return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
  // The session starts at 10:22 AM: the nudge comes at 11:52, the 25 minute countdown starts at 11:53 and ends 12:18.
  const T0 = 622, NUDGE = 1800; // Clock.nudgeMinutes defaults to 30
  const prog = (t) => (t % NUDGE) / NUDGE * 100; // toward the next nudge, as Clock.progress

  // the iPhone's alarms and reminders, soonest first, as seen at 9:41 AM on Friday, Dec 4
  const MARKS = [
    ["bell", "12:30 PM", "Call Sam about the lease, Today, in 2h 49m"],
    ["bell", "5:30 PM", "Take the bins out, Fri, in 7h 49m"],
    ["alarm", "7:00 AM", "Long run, Weekends, in 21h 19m"],
    ["alarm", "6:30 AM", "Gym, Weekdays, in 3 days"],
    ["alarm", "5:45 AM", "Early flight, Thu, Dec 10, in 6 days"],
    ["bell", "10:00 AM", "Pay the rent, Tue, Dec 15, in 11 days", 0],
  ];
  const NEW = ["alarm", "9:14 PM", "Stretch, Today, in 11h 33m"];

  const mount = (host, o = {}) => {
    const live = document.createElement("div"); live.className = "live tm-live"; live.setAttribute("aria-hidden", "true");
    host.append(live);
    const dock = [["ed", I("M8 6l-6 6 6 6M16 6l6 6-6 6"), 1], ["", I(ic.folder), 1], ["", I(ic.globe), 0], ["", I(ic.term), 1], ["", I(ic.mail), 0], ["xs", I("M4 5h16v15H4zM4 10h16M8 3v4M16 3v4"), 0], ["xs", I("M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"), 0], ["img", `<img src="${MARK}" alt="">`, 1]];
    const toggle = (on) => `<i class="tm-sw${on ? " on" : ""}"></i>`;
    const row = (l, r) => `<div class="tm-sr"><span>${l}</span>${r}</div>`;
    const em = (t, ud) => `<em>${t}${ud ? I(ic.ud) : ""}</em>`;
    const mark = ([kind, t, d, on = 1], cls = "") => `<div class="tm-al${on ? "" : " off"} ${cls}"><div><p><b>${t}</b>${fill(kind === "alarm" ? ic.alarmf : ic.bellf)}</p><small>${d}</small></div>${toggle(on)}</div>`;
    const top = (page, seg) => `<i class="tm-isl"></i><div class="tm-st"><span>9:41</span><span>${I(ic.wifi)}<i class="b"></i></span></div>
      <div class="tm-hd"><span class="tm-dsc lf clr"><span class="bars">${I("M4 7h16M4 12h16M4 17h16")}</span></span><span class="tm-ttl"><i>${I(ic.watch, 2.6)}</i>Glyph Time<span>&middot;</span><b>${page}</b></span><span class="tm-dsc">${I(ic.gear)}</span></div>
      <div class="tm-seg"><span${seg ? "" : ' class="on"'}>${I(ic.watch)}Timer</span><span${seg ? ' class="on"' : ""}>${I(ic.bell)}Alarm</span></div>`;
    const composer = `<div class="tm-cmp idle-only"><span>${I(ic.plus, 2.6)}</span><span class="tx">Say what you are on</span><span class="snd">${fill(ic.mic)}</span></div>`;
    live.innerHTML = `<div class="tmw">
      <canvas class="tm-sky"></canvas>
      <div class="tm-desk">
        <div class="tm-bar"><i class="lo"></i><b>Editor</b><span>File</span><span>Edit</span><span class="xs">Selection</span><span>View</span><span class="xs">Window</span><span class="xs">Help</span><i class="sp"></i>
          <span class="tm-mb"><img src="${MARK}" alt=""><span></span></span>${I(ic.wifi)}<span class="tm-batt"><i></i></span>${I(ic.search)}<span>Fri Dec 4&nbsp; <span class="tm-clk">10:22 AM</span></span></div>
        <div class="tm-win"><div class="tm-tb"><i class="l"></i><i class="l"></i><i class="l"></i><span class="t">acme-api &middot; orders.ts</span></div>
          <div class="tm-ed"><div class="tm-tree"><div class="h">ACME-API</div><div>${I(ic.dir)}src</div><div class="d1">${I(ic.dir)}routes</div><div class="d2 on">${I(ic.file)}orders.ts</div><div class="d2">${I(ic.file)}users.ts</div><div class="d2">${I(ic.file)}health.ts</div><div class="d1">${I(ic.file)}db.ts</div><div class="d1">${I(ic.file)}server.ts</div><div>${I(ic.dir)}test</div><div>${I(ic.file)}package.json</div><div>${I(ic.file)}README.md</div></div>
            <div class="tm-code"><div class="tm-tabs"><span class="on">orders.ts</span><span>server.ts</span><span>db.ts</span></div><div class="tm-lines"></div></div></div>
          <div class="tm-sb">${I(ic.branch)}<span>main</span><i class="sp"></i><span class="ln">Ln 16, Col 3</span><span class="xs">TypeScript</span></div></div>
        <div class="tm-dock">${dock.map(([cl, inner, r]) => `<span class="${cl}${r ? " r" : ""}">${inner}</span>`).join("")}</div>
        <div class="tm-tile"><img src="${MARK}" alt=""><svg viewBox="0 0 36 36"><rect class="bg" x="1.6" y="1.6" width="32.8" height="32.8" rx="9"/><rect class="fg" x="1.6" y="1.6" width="32.8" height="32.8" rx="9" pathLength="100" stroke-dasharray="100" stroke-dashoffset="97"/></svg></div>
        <div class="tm-card m-idle">
          <div class="tm-ch"><img src="${MARK}" alt=""><b>Glyph Time</b><i class="tm-pin">${I(ic.pin)}</i></div>
          <div class="tm-dg"><span class="tm-dig">0:00</span><small class="tm-ends">Ends 12:18 PM</small></div>
          <div class="tm-trk"><i></i></div>
          <div class="tm-ctl"><span class="run"><b class="tm-k g">${I(ic.pause, 2.6)}</b><b class="tm-k s">${fill(ic.stop)}</b></span>
            <span class="ans"><b class="tm-pill g">Keep going</b><b class="tm-pill">Stop</b></span>
            <span class="idle"><b class="tm-k g">${fill(ic.play)}</b></span>
            <i class="tm-more"><i></i><i></i><i></i></i></div>
          <div class="tm-rec"><small>Recent</small>
            <div class="tm-rr" data-p="acme-api">${fill(ic.play)}<span>acme-api</span><em>1 h 24 min</em></div>
            <div class="tm-rr">${fill(ic.play)}<span>Northwind</span><em>2 h 13 min</em></div>
            <div class="tm-rr xs">${fill(ic.play)}<span>Reading</span><em>42 min</em></div></div>
        </div>
        <div class="tm-menu"><div>Name This Session</div><hr><div class="hd">Count down</div><div>15 minutes</div><div data-m="25">25 minutes</div><div>50 minutes</div><div>90 minutes</div><hr><div>Hide Edge Clock</div><div>Reset Clock Position</div><div>History...</div><div>Settings...</div></div>
        <div class="tm-set"><div class="tm-side"><div class="tb"><i></i><i></i><i></i></div>
            <div class="br"><img src="${MARK}" alt="">Glyph Time</div>
            <div class="bk">${I("M15 5l-7 7 7 7", 2.4)}Back to Glyph Time</div>
            <div class="sr">${I(ic.search)}Search your projects</div>
            <div class="it">${I("M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2")}To-do</div>
            <div class="it">${I("M4 20h16M7 16v-5M12 16V7M17 16v-8")}Overview</div>
            <div class="it">${I("M9 3L7 21M17 3l-2 18M4 8h17M3 16h17")}Tags</div>
            <div class="hd">Projects</div><div class="it pr">acme-api</div><div class="it pr">Northwind</div><div class="it pr">Reading</div></div>
          <div class="tm-pg"><div class="tm-pgi">
            <div class="tm-sh"><img src="${MARK}" alt=""><span><b>Settings</b><small>Glyph Time. See where your hours go.</small></span></div>
            <div class="tm-cols"><div>
                <div class="tm-sc"><div class="h">Where it is kept</div>${row("Vault", em("Demo Vault"))}${row("Folder", em("data/apps/time"))}<div class="tm-sn">Plain files, one line per start, pause and stop.</div></div>
                <div class="tm-sc"><div class="h">On this Mac</div>${row("Project names", '<i class="bt">Allow...</i>')}${row("Show in Dock", toggle(1))}${row("Show in menu bar", toggle(1))}${row("Open at login", '<i class="tm-sw" data-login></i>')}${row("Start or pause", em("Control Option T"))}${row("Minimize or keep open", em("Control Option M"))}<div class="tm-sn">Without access, a session is named after the app in front.</div></div>
                <div class="tm-sc"><div class="h">The clock</div>${row("Nudge every", em("30 minutes", 1))}${row("Sound every 15 minutes", toggle(1))}${row("Pause when away for", em("5 minutes", 1))}<div class="tm-sn">Back within 30 minutes and the clock carries on. Longer, and the session ends when you left.</div></div></div>
              <div><div class="tm-sc"><div class="h">Activity</div>${row("Track apps and tabs", toggle(1))}${row("Window titles", '<i class="bt">Allow...</i>')}${row("Browser tabs", em("Safari and Chrome ask once"))}<div class="tm-sn">While you are at the Mac, session or not: the app in front, its window's title, and a browser's tab and site.</div></div>
                <div class="tm-sc"><div class="h">Screen captures</div>${row("Take a screenshot every", em("Never", 1))}<div class="tm-sn">Off until you choose.</div></div>
                <div class="tm-sc"><div class="h">Recent projects</div>${row("Hide projects untouched for 30 days", toggle(0))}</div></div></div>
            <div class="tm-sf"><span>(c) fru.dev</span><span>glyph.fru.dev/time</span></div></div></div></div>
      </div>
      <div class="tm-phones">
        <div class="tm-phone" data-ph="today"><div class="tm-scr">${top("Timer", 0)}
          <div class="tm-hero"><div class="tm-ring"><svg viewBox="0 0 100 100"><defs><linearGradient id="tmg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7EE27E"/><stop offset="1" stop-color="#1E9E1E"/></linearGradient></defs><circle class="bg" cx="50" cy="50" r="46"/><circle class="fg" cx="50" cy="50" r="46" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0"/></svg>
              <div class="in"><small class="l1 run-only">25:00</small><b class="big">25:00</b><small class="l2 idle-only">Tap to change</small><small class="l2 run-only">${fill(ic.bellf)}<span class="ends">10:06 AM</span></small></div></div>
            <span class="tm-play idle-only">${fill(ic.play)}</span>
            <div class="tm-nm run-only">Northwind</div>
            <div class="tm-sq run-only"><span>${I("M4 12a8 8 0 108-8 8 8 0 00-6 2.7M4 4v4h4", 2.4)}</span><span class="g">${fill("M7 4h3.5v16H7zM13.5 4H17v16h-3.5z")}</span><span>${fill(ic.stop)}</span></div></div>
          <div class="tm-pre idle-only"><span>5m</span><span>10m</span><span>15m</span><span>25m</span></div>
          <div class="tm-lh"><span>Today</span><span class="tot">4 h 19 min</span></div>
          <div class="tm-grp"><div class="tm-pr"><p>Northwind<em>2 h 13 min</em></p><i><b data-w="100"></b></i></div><div class="tm-pr"><p>Acme API<em>1 h 24 min</em></p><i><b data-w="63"></b></i></div><div class="tm-pr"><p>Reading<em>42 min</em></p><i><b data-w="31"></b></i></div></div>
          ${composer}
        </div></div>
        <div class="tm-phone dim" data-ph="alarms"><div class="tm-scr">${top("Alarms", 1)}
          <div class="tm-lh"><span>Alarms and reminders</span><span class="tm-add">${I(ic.plus, 2.6)}</span></div>
          <div class="tm-grp tm-als"></div>
          ${composer}
          <div class="tm-sheet"><i class="gr"></i><div class="r"><span>${I(ic.x, 2.4)}</span>New Alarm<span class="g">${I(ic.ok, 2.6)}</span></div>
            <div class="tm-mic">${fill(ic.mic)}</div>
            <div class="tm-whl"><div><i>8</i><b>9</b><i>10</i></div><div><i>13</i><b>14</b><i>15</i></div><div><i>AM</i><b>PM</b><i>&nbsp;</i></div></div>
            <div class="lh2"><span>Repeat</span><span>Never</span></div>
            <div class="tm-days"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div>
            <div class="f"><div><span class="nm"></span></div><div><span>Sound</span><em>Default</em></div><div><span>Snooze</span>${toggle(1)}</div></div></div>
        </div></div>
      </div>
      <svg class="lv-ptr" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>
    </div>`;

    const R = $(".tmw", live), q = (sel) => $(sel, R);
    night(q(".tm-sky"), { seed: 21, stars: 90, sky: .62, moon: (w, h) => [w * .86, h * .17, Math.max(10, w * .022)], phone: false, hills: [[.2, .35], [.08, .6], [0, 1]], scale: (w) => Math.max(.7, Math.min(1.3, w / 900)) });
    const card = q(".tm-card"), title = $(".tm-ch b", card), dig = q(".tm-dig"), ends = q(".tm-ends"), trk = $(".tm-trk i", card), mb = $(".tm-mb span", R), clk = q(".tm-clk");
    const ring = $(".tm-tile .fg", R), tile = q(".tm-tile"), menu = q(".tm-menu"), lines = q(".tm-lines"), ptr = $(".lv-ptr", R), ln = q(".ln");
    const recent = $('.tm-rr[data-p="acme-api"] em', card), pgi = q(".tm-pgi");
    const phones = $$(".tm-phone", R), scr = phones.map((p) => $(".tm-scr", p)), als = q(".tm-als"), big = $(".tm-ring .big", R), pring = $(".tm-ring .fg", R);
    const ctx = $$(".tm-cmp .tx", R), nm = $(".tm-sheet .nm", R);

    const code = (typed = 0) => {
      const L = CODE.slice(); TYPED.slice(0, typed).forEach(([, html], i) => (L[15 + i] = html));
      if (typed >= 2) L[17] = "});";
      lines.innerHTML = L.map((h, i) => `<div${i === 15 + Math.min(typed, 1) ? ' class="cur"' : ""}><i>${i + 1}</i><span>${h}</span></div>`).join("");
    };
    // the card's state
    const st = (mode, o2 = {}) => {
      card.classList.remove("m-idle", "m-run", "m-ans"); card.classList.add("m-" + mode);
      if (o2.title != null) title.textContent = o2.title;
      if (o2.t != null) dig.innerHTML = digits(o2.t);
      if (o2.p != null) trk.style.width = o2.p + "%";
      ends.classList.toggle("on", !!o2.ends);
    };
    const tileRing = (p) => ring.setAttribute("stroke-dashoffset", 100 - Math.max(3, p));
    const setOpen = (on) => R.classList.toggle("open", on);
    const setRun = (sec) => { R.classList.toggle("on", sec != null); mb.textContent = sec == null ? "" : clock(sec); };
    const setClk = (m) => (clk.textContent = hm(m));
    const setRing = (p) => { pring.style.transition = "none"; pring.setAttribute("stroke-dashoffset", 100 - p); void pring.getBoundingClientRect(); pring.style.transition = ""; };
    const reset = () => {
      R.classList.remove("open", "on", "set", "ph"); menu.classList.remove("on"); $$(".hov", R).forEach((x) => x.classList.remove("hov"));
      $(".tm-more", R).classList.remove("on"); $(".tm-pin", R).classList.remove("on"); card.classList.remove("shake"); tile.classList.remove("hint");
      $$(".press", R).forEach((x) => x.classList.remove("press")); ptr.style.opacity = 0; trk.style.transition = "";
      $("[data-login]", R).classList.remove("on"); code(2); ln.textContent = "Ln 16, Col 3"; setRun(null); tileRing(3); setClk(T0);
      st("idle", { title: "Glyph Time", t: "0:00", p: 0 }); recent.textContent = "1 h 24 min"; pgi.style.translate = "";
      phones.forEach((p) => p.classList.remove("dim")); scr.forEach((x) => x.classList.remove("run", "sh"));
      ctx.forEach((x) => { x.textContent = "Say what you are on"; x.classList.remove("on"); });
      big.textContent = "25:00"; setRing(100); nm.textContent = "";
    };

    // the player: a scene at a time; a tab click starts another and the old one stops at its next wait
    // waits that pause off screen or in a hidden tab, and end for good once the window leaves the document
    let tok = 0, runId = 0, seen = true, was = false; const STOP = {};
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting)); io.observe(live);
    const gone = () => { was ||= live.isConnected; if (was && !live.isConnected) { io.disconnect(); return true; } return false; };
    const pw = async (ms) => { await G.sleep(ms); for (;;) { if (gone()) throw STOP; if (seen && !document.hidden) return; await G.sleep(300); } };
    const mk = (t) => async (ms) => { await pw(ms); if (t !== tok) throw STOP; };
    const bg = (p) => p.catch(() => {});
    const pos = (el, fx = .5, fy = .5) => { const L = R.getBoundingClientRect(), b = el.getBoundingClientRect(); return [b.left - L.left + b.width * fx, b.top - L.top + b.height * fy]; };
    const point = async (w, el, fx = .45, fy = .5, ms = 950) => { const [x, y] = pos(el, fx, fy); ptr.style.opacity = 1; ptr.style.translate = `${x}px ${y}px`; await w(ms); };
    const ripple = (el, cls) => { const [x, y] = pos(el, .5, .5); const r = document.createElement("i"); r.className = cls; r.style.left = x + "px"; r.style.top = y + "px"; R.append(r); setTimeout(() => r.remove(), 600); };
    const click = async (w, el) => {
      const [x, y] = pos(el, .45, .5); const r = document.createElement("i"); r.className = "tm-click"; r.style.left = x + "px"; r.style.top = y + "px"; R.append(r); setTimeout(() => r.remove(), 600);
      el.classList.add("press"); await w(150); el.classList.remove("press");
    };
    const tap = async (w, el) => { ripple(el, "tm-tap"); el.classList.add("press"); await w(160); el.classList.remove("press"); };
    const type = async (w, i) => {
      const [txt, html] = TYPED[i], row = lines.children[15 + i], sp = row.lastElementChild;
      $$(".cur", lines).forEach((x) => x.classList.remove("cur")); row.classList.add("cur"); sp.classList.add("tm-caret"); sp.textContent = "";
      for (let j = 0; j < txt.length; j++) { sp.textContent = txt.slice(0, j + 1); ln.textContent = `Ln ${16 + i}, Col ${j + 2}`; await w(txt[j] === " " ? 70 : 38 + Math.random() * 40); }
      sp.innerHTML = html; sp.classList.remove("tm-caret");
    };
    const typeIn = async (w, el, txt, ms = 65) => { el.classList.add("on", "tm-caret"); for (let j = 1; j <= txt.length; j++) { el.textContent = txt.slice(0, j); await w(ms + Math.random() * 30); } el.classList.remove("tm-caret"); };
    const bars = (on) => $$(".tm-pr i b", R).forEach((b, i) => (on === 1 ? (b.style.width = b.dataset.w + "%") : on ? setTimeout(() => (b.style.width = b.dataset.w + "%"), i * 180) : (b.style.width = "0")));
    const runPhone = (t) => { scr[0].classList.add("run"); big.textContent = clock(1500 - t); setRing(t / 15); };

    // each scene: start (its first frame), end (its still, finished frame) and play
    const S = [
      { // Tile: start from the edge, on a Recent project
        ms: 6200,
        start() { reset(); code(0); },
        end() { this.start(); setOpen(true); },
        async play(w) {
          ptr.style.translate = "30cqw 40cqh"; await w(500); ptr.style.opacity = 1;
          bg(type(w, 0)); await w(1300); tile.classList.add("hint");
          await point(w, $("img", tile), .4, .5, 1100); tile.classList.remove("hint"); await click(w, $("img", tile)); setOpen(true); await w(1000);
          const a = $('.tm-rr[data-p="acme-api"]', card); await point(w, a, .3, .5, 900); a.classList.add("hov"); await w(400); await click(w, a);
          a.classList.remove("hov"); st("run", { title: "acme-api", t: "0:00", p: 0 }); setRun(0); tileRing(3); await w(900);
        },
      },
      { // Running: the count-up, and you keep working
        ms: 7600,
        start() { reset(); code(1); setOpen(true); st("run", { title: "acme-api", t: "0:00", p: 0 }); setRun(0); },
        end() { this.start(); code(2); st("run", { t: "0:09", p: prog(9) }); setRun(9); $(".tm-pin", R).classList.add("on"); },
        async play(w) {
          ptr.style.opacity = 0; let t = 0;
          bg((async () => { for (;;) { await w(1000); t++; dig.innerHTML = digits(clock(t)); setRun(t); trk.style.width = prog(t) + "%"; tileRing(prog(t)); } })());
          await w(600); await type(w, 1); code(2); await w(800);
          const pin = $(".tm-pin", R); await point(w, pin, .5, .5, 900); await click(w, pin); pin.classList.add("on"); await w(1300);
          ptr.style.translate = "34cqw 38cqh"; await w(500); ptr.style.opacity = 0; pin.classList.remove("on"); await w(300); setOpen(false); await w(1200);
        },
      },
      { // Nudge: every 30 minutes, a word from the edge (1 h 30 min is the third)
        ms: 7000,
        start() { reset(); setClk(T0 + 89); st("run", { title: "acme-api", t: "1:29:56", p: prog(5396) }); setRun(5396); tileRing(prog(5396)); },
        end() { this.start(); setClk(T0 + 90); setOpen(true); st("ans", { title: "1 h 30 min on acme-api", t: "1:30:02", p: prog(5402) }); setRun(5402); tileRing(prog(5402)); },
        async play(w) {
          let t = 5396; const tick = (async () => { for (;;) { await w(1000); t++; setRun(t); dig.innerHTML = digits(clock(t)); trk.style.width = prog(t) + "%"; tileRing(prog(t)); if (t === 5400) setClk(T0 + 90); } })(); bg(tick);
          await w(4100); st("ans", { title: "1 h 30 min on acme-api" }); setOpen(true); await w(650); card.classList.add("shake"); await w(1500);
          const keep = $(".ans .g", card); await point(w, keep, .4, .5, 900); await click(w, keep); card.classList.remove("shake");
          st("run", { title: "acme-api" }); await w(1300); ptr.style.opacity = 0; setOpen(false); await w(1000);
        },
      },
      { // Countdown: 25 minutes from the More menu (a new session on the same project), then time is up
        ms: 10500,
        start() { reset(); setClk(T0 + 91); setOpen(true); st("run", { title: "acme-api", t: "1:31:10", p: prog(5470) }); setRun(5470); tileRing(prog(5470)); },
        end() { this.start(); setClk(T0 + 116); st("ans", { title: "Time is up on acme-api", t: "+0:02", p: 100 }); setRun(null); R.classList.add("on"); mb.textContent = "+0:02"; tileRing(100); },
        async play(w) {
          let t = 5470; let cd = null;
          bg((async () => { for (;;) { await w(1000); t++; if (cd == null) { dig.innerHTML = digits(clock(t)); setRun(t); trk.style.width = prog(t) + "%"; } } })());
          const more = $(".tm-more", card); ptr.style.translate = "40cqw 30cqh"; await w(300);
          await point(w, more, .5, .5, 950); await click(w, more); more.classList.add("on");
          const [mx, my] = pos(more, 1, 1), L = R.getBoundingClientRect(); menu.style.left = mx - menu.offsetWidth + "px"; menu.style.top = Math.max(4, Math.min(my + 4, L.height - menu.offsetHeight - 8)) + "px"; menu.classList.add("on"); await w(600);
          const items = $$("div", menu), m25 = $('[data-m="25"]', menu);
          for (const it of items.slice(2, 4)) { $$(".hov", menu).forEach((x) => x.classList.remove("hov")); it.classList.add("hov"); await point(w, it, .35, .5, it === m25 ? 450 : 260); }
          await click(w, m25); menu.classList.remove("on"); more.classList.remove("on"); m25.classList.remove("hov");
          const show = () => { dig.innerHTML = digits(clock(cd)); mb.textContent = clock(cd); trk.style.width = (1500 - cd) / 15 + "%"; tileRing((1500 - cd) / 15); setClk(T0 + 91 + Math.floor((1500 - cd) / 60)); };
          cd = 1500; trk.style.transition = "none"; st("run", { title: "acme-api", t: "25:00", p: 0, ends: true }); void trk.offsetWidth; trk.style.transition = "";
          setRun(null); R.classList.add("on"); show();
          ptr.style.opacity = 0;
          for (let i = 0; i < 3; i++) { await w(1000); cd--; show(); }
          // the minutes run by, the menu bar clock with them
          trk.style.transition = "width .25s linear";
          for (const v of [1320, 1140, 960, 780, 600, 420, 240, 60, 5]) { await w(160); cd = v; show(); }
          trk.style.transition = "";
          for (; cd > 0;) { await w(1000); cd--; show(); }
          ends.classList.remove("on"); st("ans", { title: "Time is up on acme-api", t: "+0:00", p: 100 }); tileRing(100); card.classList.add("shake");
          for (let o = 1; o <= 2; o++) { await w(1000); dig.innerHTML = "+" + digits(clock(o)); mb.textContent = "+" + clock(o); }
          const stop = $(".ans .tm-pill:not(.g)", card); await point(w, stop, .45, .5, 800); await click(w, stop); card.classList.remove("shake");
          // the Recent row now has today's time: 1:31:10 counted up, then 25:02 on the countdown
          setRun(null); st("idle", { title: "Glyph Time", t: "0:00", p: 0 }); recent.textContent = "1 h 56 min today · 3 h 20 min"; await w(1600);
          ptr.style.opacity = 0; await w(300);
        },
      },
      { // Settings: a page in the main window
        ms: 7600,
        start() { reset(); setClk(T0 + 118); },
        end() { this.start(); R.classList.add("set"); $("[data-login]", R).classList.add("on"); },
        async play(w) {
          ptr.style.translate = "50cqw 60cqh"; await w(500); R.classList.add("set"); await w(1300);
          const sw = $("[data-login]", R); await point(w, sw, .5, .5, 1000); await click(w, sw); sw.classList.add("on"); await w(900);
          ptr.style.opacity = 0;
          const clockCard = $$(".tm-sc", R)[2], pg = q(".tm-pg");
          pgi.style.translate = `0 ${-Math.max(0, clockCard.offsetTop + clockCard.offsetHeight - pg.clientHeight + 14)}px`; await w(1300);
          const nudge = $(".tm-sr em", clockCard); await point(w, nudge, .5, .5, 900); nudge.classList.add("hov"); await w(1500); nudge.classList.remove("hov"); ptr.style.opacity = 0; await w(300);
        },
      },
      { // iPhone: the Timer, said to the composer
        ms: 7400,
        start() { reset(); R.classList.add("ph"); phones[1].classList.add("dim"); als.innerHTML = MARKS.map((m) => mark(m)).join(""); bars(0); },
        end() { this.start(); bars(1); runPhone(8); ctx[0].textContent = "Say what you are on"; },
        async play(w) {
          await w(600); bars(2); await w(900);
          await typeIn(w, ctx[0], "Northwind for 25 minutes"); await w(400);
          await tap(w, $(".tm-cmp .snd", phones[0])); await w(200);
          ctx[0].textContent = "Say what you are on"; ctx[0].classList.remove("on"); runPhone(0);
          for (let t = 1; t <= 6; t++) { await w(1000); runPhone(t); }
        },
      },
      { // iPhone: Alarms, and a new one
        ms: 8200,
        start() { reset(); R.classList.add("ph"); phones[0].classList.add("dim"); als.innerHTML = ""; bars(1); runPhone(8); },
        end() { this.start(); const L = MARKS.map((m) => mark(m)); L.splice(2, 0, mark(NEW, "new")); als.innerHTML = L.join(""); },
        async play(w) {
          await w(400);
          for (const m of MARKS) { als.insertAdjacentHTML("beforeend", mark(m)); await w(200); }
          await w(800); await tap(w, $(".tm-add", R)); scr[1].classList.add("sh"); await w(900);
          await typeIn(w, nm, "Stretch", 110); await w(900);
          await tap(w, $(".tm-sheet .r .g", R)); scr[1].classList.remove("sh"); await w(500);
          als.children[1].insertAdjacentHTML("afterend", mark(NEW, "new")); await w(2400);
        },
      },
    ];

    const go = (i) => {
      const my = ++runId; tok++;
      if (still) { S[i].end(); o.onScene?.(i, 0); return; }
      (async () => {
        for (let j = i; ; j = (j + 1) % S.length) {
          if (gone()) return;
          const t = ++tok; S[j].start(); o.onScene?.(j, S[j].ms);
          window.__lvtime = (window.__lvtime || 0) + 1;
          try { await S[j].play(mk(t)); } catch (e) { if (e !== STOP) throw e; } finally { window.__lvtime--; }
          if (my !== runId || gone()) return;
        }
      })();
    };
    live.glyphGo = go; host.glyphGo = go;
    go(o.from ?? (still ? 1 : 0));
  };

  (G.apps ||= {}).time = mount;

  // ---------- this page: the live window takes the screenshots' place and drives the tabs ----------
  if (document.body.dataset.page !== "time") return;
  const fillEl = $(".right .fill"); if (!fillEl) return;
  $$(".view", fillEl).forEach((v) => (v.style.display = "none"));
  try { clearTimeout(vt); } catch {}
  window.view = () => {}; // the page's own rotation steps aside; the live window keeps the time
  const css = document.createElement("style");
  css.textContent = `body[data-page=time] #tabs button[aria-selected=true]::after{animation-duration:var(--sd,6s)}body[data-page=time] .seg.hold button::after{animation-play-state:running}.tm-host{position:absolute;inset:0}`;
  document.head.append(css);
  const tabs = $$("#tabs button"), devs = $$(".seg.dev button");
  const box = document.createElement("div"); box.className = "tm-host"; fillEl.append(box);
  const onScene = (i, ms) => {
    const d = tabs[i].dataset.d;
    devs.forEach((b) => b.setAttribute("aria-selected", b.dataset.d === d));
    tabs.forEach((b) => { b.hidden = b.dataset.d !== d; b.setAttribute("aria-selected", "false"); });
    void tabs[i].offsetWidth; tabs[i].style.setProperty("--sd", (ms || 6000) + "ms"); tabs[i].setAttribute("aria-selected", "true");
  };
  mount(box, { onScene });
  const tr = (n, p) => { try { track(n, p); } catch {} };
  tabs.forEach((b, i) => b.addEventListener("click", (e) => { e.stopImmediatePropagation(); box.glyphGo(i); tr("time_view", { view: b.dataset.k }); }, true));
  devs.forEach((b) => b.addEventListener("click", (e) => { e.stopImmediatePropagation(); box.glyphGo(tabs.findIndex((t) => t.dataset.d === b.dataset.d)); tr("time_device", { device: b.dataset.d }); }, true));
})();
