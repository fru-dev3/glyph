// /ibis: Glyph Ibis's window, ibis.fru.dev in its dark appearance, playing three moments: Today (the brief and
// every story ranked), Sources (each source refreshing on its own schedule) and an agent reading it through llms.txt.
// Demo data only: the companies and stories are made up; the source names, hosts and wording are the real site's.
(() => {
  const { $, $$, sleep, still } = window.GlyphNight;
  const I = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  const P = {
    news: "M4 22h16a2 2 0 002-2V4a2 2 0 00-2-2H8a2 2 0 00-2 2v16a2 2 0 01-2 2zm0 0a2 2 0 01-2-2v-9c0-1.1.9-2 2-2h2M18 14h-8M15 18h-5M10 6h8v4h-8z",
    grid: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
    mark: "M19 21l-7-4-7 4V5a2 2 0 012-2h10a2 2 0 012 2z",
    bulb: "M9 18h6M10 22h4M15 14c.2-1 .7-1.7 1.5-2.5A4.7 4.7 0 0018 8 6 6 0 006 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",
    bot: "M12 8V4H8M4 8h16v12H4zM2 14h2M20 14h2M15 13v2M9 13v2",
    find: "M11 18a7 7 0 100-14 7 7 0 000 14M21 21l-4.3-4.3",
    turn: "M21 12a9 9 0 01-15 6.7L3 16M3 12a9 9 0 0115-6.7L21 8M21 3v5h-5M3 21v-5h5",
    lock: "M5 11h14v10H5zM8 11V7a4 4 0 018 0v4",
    back: "M15 18l-6-6 6-6", fwd: "M9 18l6-6-6-6",
    sliders: "M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4",
    labs: "M9 3h6M10 3v6L4.5 19a1.5 1.5 0 001.3 2h12.4a1.5 1.5 0 001.3-2L14 9V3M7 15h10",
    server: "M3 4h18v7H3zM3 13h18v7H3zM7 7.5h.01M7 16.5h.01",
    money: "M2 6h20v12H2zM12 15a3 3 0 100-6 3 3 0 000 6M6 12h.01M18 12h.01",
    gavel: "M14 13l-8.5 8.5a2.1 2.1 0 01-3-3L11 10M16 16l6-6M8 8l6-6M9 7l8 8M21 11l-8-8",
    sunset: "M12 10V2M5.2 11.2l1.4 1.4M2 18h2M20 18h2M17.4 12.6l1.4-1.4M22 22H2M8 6l4-4 4 4M16 18a4 4 0 00-8 0",
    rocket: "M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 00-2.9-.1zM12 15l-3-3a22 22 0 012-3.9A12.9 12.9 0 0122 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 01-4 2zM9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5",
    shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
    user: "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8",
    check: "M20 6L9 17l-5-5", down: "M6 9l6 6 6-6", file: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M8 13h8M8 17h5",
  };
  const CSS = `
.ik{position:absolute;inset:0;display:grid;grid-template-rows:2.5em minmax(0,1fr) 1.9em;transition:grid-template-rows .5s cubic-bezier(.4,0,.2,1);font:1.42cqw/1.38 Inter,-apple-system,BlinkMacSystemFont,"SF Pro Text",sans-serif;color:#E6ECE6;background:#0D120E;text-align:left;letter-spacing:0}
.ik svg{display:block}
.ik-bar{display:flex;align-items:center;gap:.9em;padding:0 1em;background:linear-gradient(#1E2420,#181D1A);border-bottom:1px solid #000;box-shadow:inset 0 -1px rgba(255,255,255,.04)}
.ik-dots{display:flex;gap:.42em}.ik-dots i{width:.78em;height:.78em;border-radius:50%;background:#FF5F57}.ik-dots i:nth-child(2){background:#FEBC2E}.ik-dots i:nth-child(3){background:#28C840}
.ik-nav{display:flex;gap:.5em;color:#6F796F}.ik-nav svg{width:1.15em;height:1.15em}
.ik-url{flex:0 1 46%;margin:0 auto;display:flex;align-items:center;justify-content:center;gap:.45em;height:1.75em;border-radius:.55em;background:#0E1310;border:1px solid rgba(255,255,255,.07);color:#C9D1C9;font-size:.92em;overflow:hidden;white-space:nowrap}
.ik-url svg{width:.95em;height:.95em;color:#6F796F;flex:none}.ik-url u{text-decoration:none;color:#6F796F}
.ik-load{position:absolute;left:0;top:2.5em;height:2px;width:0;background:linear-gradient(90deg,#008000,#4CC24C);box-shadow:0 0 8px #4CC24C;opacity:0;z-index:4}
.ik-load.go{animation:ikload .7s cubic-bezier(.3,.7,.4,1) forwards}
@keyframes ikload{0%{width:0;opacity:1}80%{width:100%;opacity:1}100%{width:100%;opacity:0}}
.ik-turn{color:#6F796F}.ik-turn svg{width:1.1em;height:1.1em}.ik-turn.spin svg{animation:ikspin .7s linear}
@keyframes ikspin{to{rotate:360deg}}
.ik-app{display:grid;grid-template-columns:3.6em minmax(0,1fr);min-height:0;transition:grid-template-columns .5s cubic-bezier(.4,0,.2,1)}
.ik.raw .ik-app{grid-template-columns:0 minmax(0,1fr)}
.ik.raw{grid-template-rows:2.5em minmax(0,1fr) 0}.ik.raw .ik-foot{border-top-color:transparent}
.ik-rail{display:flex;flex-direction:column;align-items:center;gap:.3em;padding:.7em 0;background:#090D0A;border-right:1px solid #18201A;overflow:hidden}
.ik-rail img{width:2.2em;height:2.2em;border-radius:.6em;margin-bottom:.7em;box-shadow:0 4px 14px rgba(0,128,0,.35)}
.ik-ri{position:relative;display:grid;place-items:center;width:2.4em;height:2.4em;border-radius:.6em;color:#8A968F;transition:background .3s,color .3s}
.ik-ri svg{width:1.2em;height:1.2em}.ik-ri.on{background:rgba(63,163,77,.14);color:#8BE39A}
.ik-ri.dot::after{content:"";position:absolute;right:.45em;top:.45em;width:.45em;height:.45em;border-radius:50%;background:#008000;box-shadow:0 0 0 .14em #090D0A}
.ik-ri.srch{margin-top:.3em;border:1px solid #233025;background:#0F1714}
.ik-ri.press{scale:.88;transition:scale .12s}
.ik-stage{position:relative;min-width:0;min-height:0;overflow:hidden}
.ik-p{position:absolute;inset:0;display:flex;flex-direction:column;opacity:0;translate:0 .6em;transition:opacity .45s,translate .55s cubic-bezier(.16,1,.3,1);pointer-events:none}
.ik-p.on{opacity:1;translate:0 0}
.ik-band{display:flex;align-items:center;gap:1em;padding:.55em 1.4em;background:linear-gradient(90deg,#0B5C0B,#0A4E0C);box-shadow:0 1px 0 rgba(255,255,255,.06) inset}
.ik-d{font-family:Anton,Impact,"Arial Narrow",sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:.02em;font-size:1.75em;line-height:1.1;color:#fff;white-space:nowrap}
.ik-chev{display:grid;place-items:center;width:1.6em;height:1.6em;border-radius:.4em;background:rgba(255,255,255,.12);color:#fff}.ik-chev svg{width:1em;height:1em}
.ik-stat{margin-left:auto;display:flex;align-items:center;gap:1.1em}
.ik-stat span{display:flex;align-items:baseline;gap:.45em;font-size:.76em;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#CFE3D2;white-space:nowrap}
.ik-stat b{position:static;font:400 2.05em/1 Anton,Impact,sans-serif;letter-spacing:0;color:#fff;min-width:.6em;display:inline-block;text-align:right}
.ik-stat b.bump{animation:ikbump .4s cubic-bezier(.34,1.8,.55,1)}
@keyframes ikbump{40%{scale:1.3;color:#8BE39A}}
.ik-filt{display:flex;align-items:center;gap:.4em;padding:.3em .8em;border-radius:.45em;background:rgba(255,255,255,.12);font-weight:600;font-size:.9em;white-space:nowrap}.ik-filt svg{width:1em;height:1em}
.ik-body{flex:1;min-height:0;overflow:hidden;padding:.9em 1.6em 0;-webkit-mask:linear-gradient(#000 86%,transparent);mask:linear-gradient(#000 86%,transparent)}
.ik-lab{display:flex;justify-content:space-between;align-items:baseline;font-size:.8em;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#4CC24C}
.ik-lab small{font-size:1.1em;letter-spacing:0;text-transform:none;font-weight:400;color:#97A297}
.ik-brief{margin:.35em 0 .6em;font-size:1.08em;line-height:1.4;color:#E6ECE6;min-height:2.8em}
.ik-brief .w{opacity:0;transition:opacity .3s}.ik-brief .w.on{opacity:1}
.ik-strip{padding:.45em .8em;border-left:3px solid #4CC24C;border-radius:.3em;background:#142217;font-size:.84em;color:#C9D1C9;line-height:1.65}
.ik-strip div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ik-strip b{display:inline-block;min-width:7.4em;margin-right:.3em;font-size:.9em;font-weight:700;letter-spacing:.1em;color:#4CC24C}
.ik-more{margin:.55em 0 .3em;font-weight:600;color:#4CC24C;font-size:.95em}
.ik-st{padding:.75em 0 .7em;border-top:1px solid #1B261D;animation:lvin .55s cubic-bezier(.16,1,.3,1) both}
.ik-st:first-of-type{border-top:0}
.ik-tags{display:flex;align-items:center;gap:.75em;font-size:.86em;color:#97A297}
.ik-tags .src{display:flex;align-items:center;gap:.35em;color:#E6ECE6;font-weight:600}
.ik-tags .src i{display:grid;place-items:center;width:1.15em;height:1.15em;border-radius:.25em;background:#008000;color:#fff}.ik-tags .src i svg{width:.75em;height:.75em}
.ik-tags .dom{display:flex;align-items:center;gap:.35em;color:#C9D1C9;font-weight:600}.ik-tags .dom::before{content:"";width:.55em;height:.55em;border-radius:.12em;background:#3FA34D}
.ik-tags .pr{margin-left:auto;display:flex;align-items:center;gap:.35em;color:#E6ECE6;font-weight:700}.ik-tags .pr::before{content:"";border:.32em solid transparent;border-bottom:.5em solid #E5484D;border-top:0;translate:0 -.05em}
.ik-st h4{margin:.2em 0 .1em;font-size:1.13em;line-height:1.3;font-weight:700;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ik-st p{margin:0;color:#A9B3AA;font-size:.95em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ik-co{display:flex;align-items:center;gap:.9em;margin-top:.45em;font-weight:600;font-size:.95em}
.ik-co span{display:flex;align-items:center;gap:.4em}
.ik-co span i{display:grid;place-items:center;width:1.45em;height:1.45em;border-radius:.35em;background:#1B261D;border:1px solid #2A3A2D;font-style:normal;font-size:.8em;font-weight:800;color:#CFE3D2}
.ik-from{margin-left:auto;display:flex;align-items:center;gap:.3em;padding:.2em .7em;border-radius:.45em;border:1px solid #2A4A2E;color:#4CC24C;font-size:.92em;transition:background .25s,scale .15s}
.ik-from svg{width:.9em;height:.9em;transition:rotate .3s}.ik-from.open{background:#15261A}.ik-from.open svg{rotate:180deg}.ik-from.press{scale:.93}
.ik-links{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s cubic-bezier(.16,1,.3,1)}
.ik-links>div{overflow:hidden;display:flex;flex-wrap:wrap;gap:.4em;font-size:.84em}
.ik-links.open{grid-template-rows:1fr}.ik-links.open>div{padding-top:.5em}
.ik-links span{display:flex;align-items:center;gap:.35em;padding:.2em .65em;border-radius:999px;background:#15261A;color:#CFE3D2}.ik-links span::before{content:"";width:.45em;height:.45em;border-radius:50%;background:#4CC24C}
.ik-sh{display:flex;align-items:flex-end;gap:1em;padding:.7em 1.4em .75em;background:linear-gradient(90deg,#0B5C0B,#0A4E0C)}
.ik-sh h3{margin:0;font-size:1.55em;line-height:1.15;font-weight:800;color:#fff;letter-spacing:-.01em}.ik-sh small{display:block;color:#CFE3D2;font-size:.92em}
.ik-sh .ik-stat span{flex-direction:column;align-items:flex-end;gap:.15em}
.ik-find{display:flex;align-items:center;gap:.6em;margin:.75em 1.4em .2em;padding:.5em .9em;border-radius:.6em;background:#111812;border:1px solid #233025;color:#8A968F}
.ik-find svg{width:1.1em;height:1.1em;flex:none}.ik-find .sl{margin-left:auto}
.ik-tabs{display:flex;align-items:center;gap:1.4em;margin:0 1.4em;padding:.35em .2em 0;border-bottom:1px solid #1B261D;color:#97A297;font-size:.98em}
.ik-tabs span{padding:.3em .1em .45em}.ik-tabs span.on{color:#fff;font-weight:600;box-shadow:inset 0 -2px #4CC24C}
.ik-tabs em{margin-left:auto;font-style:normal;font-size:.92em;white-space:nowrap}.ik-tabs em b{color:#E6ECE6;font-weight:600}
.ik-grid{position:relative;flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:min-content;gap:.75em;padding:.8em 1.4em;overflow:hidden;-webkit-mask:linear-gradient(#000 88%,transparent);mask:linear-gradient(#000 88%,transparent)}
.ik-card{position:relative;padding:.75em .9em .8em;border-radius:.8em;background:#111812;border:1px solid #1E2A20;box-shadow:inset 3px 0 #3FA34D,0 6px 18px rgba(0,0,0,.25);transition:box-shadow .5s,background .5s,border-color .5s}
.ik-card.fresh{background:#132017;border-color:#2F5A35;box-shadow:inset 3px 0 #4CC24C,0 0 0 1px rgba(76,194,76,.25),0 8px 26px rgba(0,128,0,.25)}
.ik-ch{display:flex;align-items:center;gap:.7em}
.ik-ch>i{display:grid;place-items:center;flex:none;width:2.5em;height:2.5em;border-radius:.6em;background:#008000;color:#fff;box-shadow:inset 0 1px rgba(255,255,255,.18)}.ik-ch>i svg{width:1.35em;height:1.35em}
.ik-ch span{min-width:0}.ik-ch b{display:block;font-size:1.08em}
.ik-ch small{display:flex;align-items:center;gap:.5em;color:#8A968F;font-size:.86em;white-space:nowrap}
.ik-ch small em{font-style:normal;padding:.02em .55em;border-radius:999px;border:1px solid #2A4A2E;background:#15261A;color:#8BE39A;font-size:.92em}
.ik-hb{display:flex;justify-content:flex-end;align-items:center;gap:.4em;margin:.25em 0 .2em;font-size:.88em;color:#97A297;white-space:nowrap}
.ik-hb .ag{display:flex;align-items:center;gap:.3em;font:600 .95em ui-monospace,"SF Mono",Menlo,monospace;color:#8CC596}
.ik-hb .ag::before{content:"";width:.6em;height:.6em;border-radius:50%;background:#3FA34D;box-shadow:0 0 0 .18em rgba(63,163,77,.22)}
.ik-hb .ag svg{width:.95em;height:.95em;display:none}
.ik-card.run .ag svg{display:block;animation:ikspin .8s linear infinite}.ik-card.run .ag::before{display:none}
.ik-card.fresh .ag{color:#8BE39A}.ik-card.fresh .ag::before{animation:ping 1.6s ease-out infinite}
.ik-hb b{color:#E6ECE6;font-weight:700}
.ik-card p{margin:0;color:#A9B3AA;font-size:.92em;line-height:1.38;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ik-txt{flex:1;min-height:0;overflow:hidden;padding:1em 1.6em;font:.86em/1.6 ui-monospace,"SF Mono",Menlo,monospace;color:#8E988F;background:#0B0F0C}
.ik-txt-in>div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 .4em;border-radius:.3em;transition:background .25s,color .25s}
.ik-txt .h{color:#E6ECE6;font-weight:700}.ik-txt .q{color:#B5C4B7}.ik-txt .a{color:#8BE39A}
.ik-txt .scan{background:rgba(255,255,255,.05);color:#C9D1C9}.ik-txt .hit{background:rgba(76,194,76,.18);color:#E6FFE9;box-shadow:inset 2px 0 #4CC24C}
.ik-txt-in{transition:translate .9s cubic-bezier(.45,0,.2,1)}
.ik-agent{position:absolute;right:1.2em;top:1.1em;bottom:1.1em;width:47%;display:flex;flex-direction:column;border-radius:1em;background:rgba(22,28,24,.94);border:1px solid rgba(255,255,255,.09);box-shadow:0 24px 60px rgba(0,0,0,.6),0 0 0 1px rgba(0,0,0,.4),0 0 80px rgba(0,128,0,.12);backdrop-filter:blur(10px);overflow:hidden;opacity:0;translate:1.5em 0;transition:opacity .5s,translate .6s cubic-bezier(.16,1,.3,1)}
.ik-agent.in{opacity:1;translate:0 0}
.ik-ah{display:flex;align-items:center;gap:.6em;padding:.65em .9em;border-bottom:1px solid rgba(255,255,255,.07)}
.ik-ah>i{display:grid;place-items:center;width:2em;height:2em;border-radius:.55em;background:#1F2A22;color:#8BE39A}.ik-ah>i svg{width:1.15em;height:1.15em}
.ik-ah b{display:block;font-size:.98em}.ik-ah small{display:block;color:#8A968F;font-size:.82em}
.ik-sys{margin:.7em .9em 0;padding:.55em .75em;border-radius:.6em;background:rgba(255,255,255,.04);border:1px dashed rgba(255,255,255,.1);color:#A9B3AA;font-size:.84em;line-height:1.4}.ik-sys b{display:block;margin-bottom:.15em;font-size:.9em;letter-spacing:.1em;text-transform:uppercase;color:#4CC24C}
.ik-ab{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:flex-end;gap:.55em;padding:.8em .9em;overflow:hidden}
.ik-ab>*{animation:lvin .45s cubic-bezier(.16,1,.3,1) both}
.ik-me{align-self:flex-end;max-width:85%;padding:.45em .85em;border-radius:1.1em;background:#F5F5F7;color:#111;font-weight:600;font-size:.95em}
.ik-step{display:flex;align-items:center;gap:.5em;font:.8em/1.3 ui-monospace,"SF Mono",Menlo,monospace;color:#A9B3AA;white-space:nowrap;overflow:hidden}
.ik-step i{flex:none;display:grid;place-items:center;width:1.4em;height:1.4em;border-radius:50%;border:2px solid #2A3A2D;border-top-color:#4CC24C;animation:ikspin .8s linear infinite}
.ik-step.ok i{animation:none;border:0;background:#008000;color:#fff}.ik-step i svg{width:.85em;height:.85em;display:none}.ik-step.ok i svg{display:block}
.ik-step u{text-decoration:none;color:#E6ECE6}.ik-step span{overflow:hidden;text-overflow:ellipsis}
.ik-json{flex:none;padding:.5em .75em;border-radius:.6em;background:#0B0F0C;border:1px solid #1E2A20;font:.76em/1.5 ui-monospace,"SF Mono",Menlo,monospace;color:#8E988F;white-space:pre;overflow:hidden}
.ik-json .k{color:#8CC596}.ik-json .s{color:#E6ECE6}.ik-json .n{color:#8BE39A}
.ik-ans{padding:.6em .85em;border-radius:1em;background:#232B25;font-size:.95em;line-height:1.42}
.ik-ans .w{opacity:0;transition:opacity .25s}.ik-ans .w.on{opacity:1}
.ik-cite{display:inline-flex;align-items:center;gap:.3em;padding:0 .5em;border-radius:999px;background:rgba(76,194,76,.16);color:#9CEB9C;font-size:.85em;font-weight:700}
.ik-foot{display:flex;align-items:center;gap:1.2em;padding:0 1.2em;background:#090D0A;border-top:1px solid #18201A;color:#8A968F;font-size:.8em;white-space:nowrap;overflow:hidden}
.ik-foot .ik-live{display:flex;align-items:center;gap:.45em;color:#C9D1C9}.ik-foot .ik-live::before{content:"";width:.6em;height:.6em;border-radius:50%;background:#3FA34D;animation:ping 2s ease-out infinite}
.ik-foot nav{margin-left:auto;display:flex;gap:1.2em}.ik-foot nav span:last-child{color:#E6ECE6;font-weight:600}
.ik .lv-ptr{width:1.7em;height:1.7em}
.seg.ik-seg button[aria-selected=true]::after{animation-duration:var(--sd,6s)}
.seg.ik-seg.hold button::after{animation-play-state:running}
@container (max-width:700px){
.ik{font-size:min(2.06cqw,10.2px)}
.ik-app{grid-template-columns:3.1em minmax(0,1fr)}.ik-rail img{width:2em;height:2em}.ik-ri{width:2.2em;height:2.2em}
.ik-band{padding:.5em 1em;gap:.7em}.ik-d{font-size:1.45em}.ik-filt,.ik-band .ik-stat span:nth-child(2){display:none}
.ik-stat span{font-size:.84em}.ik-co span i{font-size:.9em}.ik-body{padding:.7em 1.1em 0}.ik-lab{font-size:.82em}.ik-brief{font-size:1em;margin:.3em 0 .5em}
.ik-strip{font-size:.9em}.ik-strip div:nth-child(n+2),.ik-more{display:none}.ik-strip b{min-width:0;margin-right:.8em}.ik-strip{margin-bottom:.3em}
.ik-tags{font-size:.88em}.ik-st h4{font-size:1.08em}.ik-st p{font-size:.92em}.ik-co{font-size:.92em}.ik-co span:nth-child(2){display:none}.ik-links>div{font-size:.88em}
.ik-sh{padding:.6em 1.1em .6em}.ik-sh h3{font-size:1.35em}.ik-sh small{font-size:.9em}.ik-sh .ik-stat span{font-size:.8em}
.ik-find{margin:.6em 1.1em .1em;padding:.4em .8em}.ik-tabs{margin:0 1.1em;gap:1.1em;font-size:.92em}.ik-tabs em{display:none}
.ik-grid{padding:.7em 1.1em;gap:.6em}.ik-ch small{font-size:.9em}.ik-ch small em{display:none}.ik-hb{font-size:.9em}.ik-card p{font-size:.92em}
.ik-txt{font-size:.9em;padding:.8em 1.1em}.ik-agent{width:64%;right:.8em;top:.7em;bottom:.7em}.ik-sys{font-size:.88em}
.ik-ah{padding:.5em .8em}.ik-ah small{font-size:.88em}.ik-ab{padding:.6em .8em;gap:.45em}.ik-step{font-size:.88em}.ik-json{font-size:.86em}.ik-me,.ik-ans{font-size:.92em}.ik-cite{font-size:.95em}
.ik-foot{font-size:.86em;padding:0 1em}.ik-foot>span:not(.ik-live),.ik-foot nav span:nth-child(-n+2),.ik-foot nav span:nth-child(4){display:none}}
@container (max-height:340px){.ik-sys{display:none}}`;

  // ---------- the content (made-up companies; real source names and the site's own wording) ----------
  const stories = [
    ["Funding", P.money, "AI & Tech", "1 hr ago", "Critical", "Globex raises $120M Series B to scale its inference cloud", "Teams pricing GPU capacity get a new supplier, with three regions planned by spring.", [["G", "Globex"], ["I", "Initech Ventures"]], 3, ["funding.fru.dev", "compute.fru.dev", "1 article"]],
    ["Sunsets", P.sunset, "AI & Tech", "1 hr ago", "High", "Northwind retires its v2 embeddings API on March 31", "Search and retrieval pipelines on v2 need to move to v3 before the cutoff.", [["N", "Northwind"]], 2, ["sunsets.fru.dev", "releases.fru.dev"]],
    ["Advisories", P.shield, "Security", "2 hr ago", "High", "Acme Data patches a critical flaw in its open-source connector", "Anyone running the connector before 4.2.1 should upgrade today.", [["A", "Acme Data"]], 1, ["advisories.fru.dev"]],
    ["Leaders", P.user, "Leadership", "3 hr ago", "", "Umbrella names a new chief data officer", "The data platform team now reports to the new CDO from January.", [["U", "Umbrella"]], 1, ["leaders.fru.dev"]],
  ];
  const brief = "Globex raised $120M to scale its inference cloud, Northwind set March 31 to retire its v2 embeddings API, and a critical patch landed for Acme Data's connector. Three moves to plan around this week.";
  const sources = [
    ["Funding", "funding.fru.dev", "Companies & Markets", P.money, 52, 1284, "rounds", "Who raised money in data and AI, how much, and who led the round."],
    ["Labs", "labs.fru.dev", "AI & Tech", P.labs, 48, 232, "labs", "AI, data and research labs worldwide: who they are, who leads them and what they are known for, with sources."],
    ["Datacenters", "datacenters.fru.dev", "Data & Infrastructure", P.server, 57, 204, "builds", "AI data center builds, sorted by megawatts: who is building what and where, and every change, dated and sourced."],
    ["Lawsuits", "lawsuits.fru.dev", "Legal & Policy", P.gavel, 60, 652, "cases", "Lawsuits and enforcement actions in data and AI, with dockets, next hearing dates and rulings."],
    ["Sunsets", "sunsets.fru.dev", "Incidents", P.sunset, 120, 1088, "retired", "Every scheduled retirement of AI models, APIs and cloud versions, with the replacement and the source."],
    ["Releases", "releases.fru.dev", "AI & Tech", P.rocket, 180, 3410, "releases", "New features shipped by data and AI companies, as they land."],
  ];
  const llms = [
    ["h", "# ibis.fru.dev"], ["", ""],
    ["q", "> Glyph Ibis | Extended Context: 50 context sources on AI, data and tech, each kept current by its own agent on its own schedule and built only from public sources."], ["", ""],
    ["", "Every source serves an llms.txt, an /agents page and an OpenAPI 3.1 spec at /openapi.json."],
    ["", "MCP: https://ibis.fru.dev/mcp (read only, streamable HTTP, no key; tools: list_sources, search, query_source, source_spec, get_briefing; 120 requests a minute)."], ["", ""],
    ["h", "## Security"],
    ["", "- [Breaches](https://breaches.fru.dev): Every public data breach, newest first: who, when, what data and how many records."],
    ["", "- [Advisories](https://advisories.fru.dev): Security advisories and CVEs for the AI and data stack."], ["", ""],
    ["h", "## AI & Tech"],
    ["", "- [Models](https://models.fru.dev): Every AI model: who leads the benchmarks, plus context, modalities, weights, pricing."],
    ["", "- [Pricing](https://pricing.fru.dev): What every AI model costs per token, across providers and gateways."],
    ["", "- [Releases](https://releases.fru.dev): New features shipped by data and AI companies, as they land."], ["", ""],
    ["h", "## Data & Infrastructure"],
    ["", "- [Compute](https://compute.fru.dev): What a GPU-hour costs: H100, H200, B200, MI300X and TPU prices per hour."],
    ["", "- [Datacenters](https://datacenters.fru.dev): AI data center builds, sorted by megawatts."], ["", ""],
    ["h", "## Leadership"],
    ["", "- [Leaders](https://leaders.fru.dev): Who runs data and AI where, and every leadership move as it is announced."], ["", ""],
    ["h", "## Companies & Markets"],
    ["", "- [Acquisitions](https://acquisitions.fru.dev): Who is buying whom in data and AI, every deal as it is announced."],
    ["", "- [Partnerships](https://partnerships.fru.dev): Partnerships between tech companies, mapped as a network."],
    ["hit", "- [Funding](https://funding.fru.dev): Who raised money in data and AI, how much, and who led the round. Refreshes weekdays at 07:45 UTC."],
    ["", "- [Earnings](https://earnings.fru.dev): Fiscal calendars and earnings dates of public tech companies."],
  ];
  const ANS = `Globex raised $120M in a Series B led by Initech Ventures, and Hooli AI raised $40M in a Series A. <i class="ik-cite">funding.fru.dev</i>`;
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const day = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const since = iso(new Date(Date.now() - 7 * 864e5)), today = iso(new Date());
  const ago = (m) => (m < 60 ? `${m}m` : `${Math.round(m / 60)}h`);
  const card = ([name, host, cat, ic, m, n, unit, desc]) => `<div class="ik-card" data-n="${name}"><div class="ik-ch"><i>${I(ic)}</i><span><b>${name}</b><small>${host}<em>${cat}</em></small></span></div>
    <div class="ik-hb"><span class="ag">${I(P.turn, 2.4)}<span>${ago(m)}</span></span><b>${n.toLocaleString("en-US")}</b>${unit}</div><p>${desc}</p></div>`;
  const story = ([src, ic, dom, when, pr, t, why, cos, k, links]) => `<div class="ik-st"><div class="ik-tags"><span class="src"><i>${I(ic, 2.4)}</i>${src}</span><span class="dom">${dom}</span><span>${when}</span>${pr ? `<span class="pr">${pr}</span>` : ""}</div>
    <h4>${t}</h4><p>${why}</p><div class="ik-co">${cos.map(([l, c]) => `<span><i>${l}</i>${c}</span>`).join("")}<span class="ik-from">From ${k} source${k > 1 ? "s" : ""}${I(P.down, 2.6)}</span></div>
    <div class="ik-links"><div>${links.map((l) => `<span>${l}</span>`).join("")}</div></div></div>`;

  const mount = (host) => {
    if (!$("#live-knowledge")) document.head.insertAdjacentHTML("beforeend", `<style id="live-knowledge">${CSS}</style>`);
    const live = host.classList.contains("live") ? host : host.appendChild(Object.assign(document.createElement("div"), { className: "live" }));
    if (live !== host) live.style.cssText = "width:100%;height:100%";
    live.innerHTML = `<div class="ik" aria-hidden="true">
      <div class="ik-bar"><span class="ik-dots"><i></i><i></i><i></i></span><span class="ik-nav">${I(P.back, 2.4)}${I(P.fwd, 2.4)}</span>
        <span class="ik-url">${I(P.lock, 2.2)}<span class="u">ibis.fru.dev</span></span><span class="ik-turn">${I(P.turn, 2.2)}</span></div>
      <i class="ik-load"></i>
      <div class="ik-app">
        <nav class="ik-rail"><img src="/family/knowledge-tile.svg" alt="">
          <span class="ik-ri dot" data-r="0">${I(P.news)}</span><span class="ik-ri" data-r="1">${I(P.grid)}</span><span class="ik-ri">${I(P.mark)}</span>
          <span class="ik-ri">${I(P.bulb)}</span><span class="ik-ri" data-r="2">${I(P.bot)}</span><span class="ik-ri srch">${I(P.find)}</span></nav>
        <div class="ik-stage">
          <section class="ik-p" data-s="0">
            <div class="ik-band"><span class="ik-d">${day}</span><span class="ik-chev">${I(P.down, 2.6)}</span>
              <span class="ik-stat"><span>Stories today <b class="sn">0</b></span><span>High priority <b class="hn">0</b></span></span><span class="ik-filt">${I(P.sliders)}Filter</span></div>
            <div class="ik-body"><div class="ik-lab">Your brief this morning<small>From 30 sources</small></div><div class="ik-brief"></div>
              <div class="ik-strip"><div><b>TODAY</b>Earnings: Globex, Initech · Data + AI Summit, day 2 · 3 conferences</div><div><b>TOMORROW</b>Call for speakers closes: DevDays North · Northwind keynote</div><div><b>MON</b>Earnings: Umbrella, Hooli · 2 conferences</div></div>
              <div class="ik-more">Read the full briefing →</div><div class="ik-list"></div></div>
          </section>
          <section class="ik-p" data-s="1">
            <div class="ik-sh"><span><h3>Every context source</h3><small>Each with its own data site and agent, refreshed on its own schedule</small></span>
              <span class="ik-stat"><span>Sources <b>50</b></span><span>Domains <b>11</b></span></span></div>
            <div class="ik-find">${I(P.find)}Search 50 sources, try “GPU prices”<span class="sl">${I(P.sliders)}</span></div>
            <div class="ik-tabs"><span class="on">Latest</span><span>Questions</span><span>Lifecycle</span><span>Data</span><span>Topics</span><em><b class="rn">36</b> refreshed in the last 24 hours</em></div>
            <div class="ik-grid"></div>
          </section>
          <section class="ik-p" data-s="2">
            <div class="ik-txt"><div class="ik-txt-in">${llms.map(([c, t]) => `<div class="${c === "hit" ? "f" : c}">${esc(t) || "&nbsp;"}</div>`).join("")}</div></div>
            <div class="ik-agent"><div class="ik-ah"><i>${I(P.bot)}</i><span><b>Your agent</b><small>Pointed at ibis.fru.dev/llms.txt</small></span></div><div class="ik-sys"><b>System prompt</b>First fetch https://ibis.fru.dev/llms.txt. Select the most relevant Fru source, read that source's llms.txt, use the API in its /openapi.json, and cite the source with a link.</div><div class="ik-ab"></div></div>
          </section>
        </div>
      </div>
      <div class="ik-foot"><span class="ik-live">Live · refreshed 10:17 AM</span><span>About this data</span><nav><span>How to use</span><span>Agents</span><span>llms.txt</span><span>Get it by email</span><span>by Glyph</span></nav></div>
      <svg class="lv-ptr" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg></div>`;

    const ik = $(".ik", live), ptr = $(".lv-ptr", ik), url = $(".ik-url .u", ik), pages = $$(".ik-p", ik), rail = $$(".ik-ri[data-r]", ik);
    const list = $(".ik-list", ik), bf = $(".ik-brief", ik), sn = $(".sn", ik), hn = $(".hn", ik), grid = $(".ik-grid", ik), rn = $(".rn", ik);
    const txt = $(".ik-txt-in", ik), ab = $(".ik-ab", ik), agent = $(".ik-agent", ik);
    const urls = ["ibis.fru.dev", "ibis.fru.dev/sources", "ibis.fru.dev/llms.txt"];
    const show = (n) => {
      pages.forEach((p, k) => p.classList.toggle("on", k === n)); ptr.style.opacity = 0;
      rail.forEach((r) => r.classList.toggle("on", +r.dataset.r === n));
      ik.classList.toggle("raw", n === 2);
      url.innerHTML = urls[n].replace(/(\/.*)/, "<u>$1</u>");
      if (still) return;
      for (const [sel, c] of [[".ik-load", "go"], [".ik-turn", "spin"]]) { const e = $(sel, ik); e.classList.remove(c); void e.offsetWidth; e.classList.add(c); }
    };
    const bump = (el, v) => { el.textContent = v; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); };
    const words = (el, html) => { el.innerHTML = html.split(/(<i[^>]*>.*?<\/i>| )/).filter((x) => x && x !== " ").map((x) => `<span class="w">${x}</span>`).join(" "); return $$(".w", el); };

    // Each scene draws its page from scratch, so any scene can start at any moment.
    const resetToday = () => { list.innerHTML = ""; bf.innerHTML = ""; sn.textContent = hn.textContent = "0"; };
    const resetSources = () => { grid.innerHTML = sources.map(card).join(""); rn.textContent = "36"; };
    const resetAgent = () => { ab.innerHTML = `<div class="ik-me">Who raised money for AI infrastructure this week?</div>`; agent.classList.remove("in"); txt.style.translate = "0 0"; $$(".ik-txt-in>div", ik).forEach((d) => d.classList.remove("scan", "hit")); };
    const finalToday = () => { resetToday(); bf.innerHTML = brief; list.innerHTML = stories.map(story).join(""); sn.textContent = "4"; hn.textContent = "3"; };

    // the shape funding.fru.dev/api/rounds really returns (amountUsd in millions); the rounds are made up
    const JSONH = `<div class="ik-json">{<span class="k">"rounds"</span>: [{<span class="k">"company"</span>: <span class="s">"Globex"</span>,
  <span class="k">"round"</span>: <span class="s">"Series B"</span>, <span class="k">"amountUsd"</span>: <span class="n">120</span>,
  <span class="k">"leadInvestors"</span>: [<span class="s">"Initech Ventures"</span>]},
  {<span class="k">"company"</span>: <span class="s">"Hooli AI"</span>, ...}],
 <span class="k">"total"</span>: <span class="n">2</span>}</div>`;
    const stepH = (html, ok) => `<div class="ik-step${ok ? " ok" : ""}"><i>${I(P.check, 3.4)}</i><span>${html}</span></div>`;
    const steps = [["GET <u>ibis.fru.dev/llms.txt</u>", 700], ["GET <u>funding.fru.dev/llms.txt</u>", 650], [`GET <u>funding.fru.dev/api/rounds?since=${since}</u>`, 900]];

    // Reduced motion: each view drawn finished and still; the tabs still switch them.
    if (still) {
      const finals = [finalToday, resetSources, () => {
        resetAgent(); agent.classList.add("in"); $$(".ik-txt-in>div", ik).find((d) => d.classList.contains("f")).classList.add("hit");
        ab.insertAdjacentHTML("beforeend", stepH(steps[0][0], 1) + stepH(steps[1][0], 1) + stepH(steps[2][0], 1) + JSONH + `<div class="ik-ans">${ANS}</div>`);
      }];
      const at = (n) => { finals[n](); show(n); };
      at(0); return { scene: at, follow: (f) => f(0, 6000) };
    }

    // A loop that waits while off screen; a jump (tab click) cuts the wait short and starts the picked scene.
    // The home page removes the window when its slide hides and mounts a fresh one later: once this one is out of
    // the document, the loop ends (DEAD) and its observer is let go, so no old loop keeps polling.
    const STOP = {}, DEAD = {}, alive = () => ik.isConnected;
    let gen = 0, cut = null, cur = 0, seen = true;
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting)); io.observe(live);
    const W = async (ms) => { await sleep(ms); while ((!seen || document.hidden) && alive()) await sleep(300); };
    const wait = async (ms) => { const g = gen; await Promise.race([W(ms), new Promise((r) => (cut = r))]); if (!alive()) throw DEAD; if (g !== gen) throw STOP; };
    const point = async (el, dx = .5, dy = .5) => {
      const L = ik.getBoundingClientRect(), b = el.getBoundingClientRect();
      ptr.style.opacity = 1; ptr.style.translate = `${b.left - L.left + b.width * dx}px ${b.top - L.top + b.height * dy}px`; await wait(950);
    };
    const press = async (el) => { el.classList.add("press"); await wait(160); el.classList.remove("press"); };

    const scenes = [
      async function todayScene() {
        resetToday(); show(0); await wait(700);
        for (const w of words(bf, brief)) { w.classList.add("on"); await wait(38); }
        await wait(300);
        let hi = 0;
        for (const [k, s] of stories.entries()) {
          list.insertAdjacentHTML("beforeend", story(s)); bump(sn, k + 1); if (s[4]) bump(hn, ++hi);
          await wait(650);
        }
        await wait(500);
        const from = $(".ik-st .ik-from", list); await point(from, .4, .6); await press(from);
        from.classList.add("open"); $(".ik-st .ik-links", list).classList.add("open");
        await wait(2400);
        const r = rail[1]; await point(r); await press(r);
      },
      async function sourcesScene() {
        resetSources(); show(1); ptr.style.opacity = 0; await wait(1100);
        // One source after another: its agent runs, the age resets, the count grows, and Latest moves it to the top.
        const runs = [["Sunsets", 3], ["Lawsuits", 2], ["Funding", 4]];
        let refreshed = 36;
        for (const [name, add] of runs) {
          const c = $(`.ik-card[data-n="${name}"]`, grid), ag = $(".ag span", c), num = $(".ik-hb b", c);
          c.classList.add("run"); ag.textContent = "now"; await wait(1100);
          c.classList.remove("run"); c.classList.add("fresh");
          const n0 = +num.textContent.replace(/,/g, "");
          for (let i = 1; i <= add; i++) { num.textContent = (n0 + i).toLocaleString("en-US"); await wait(140); }
          bump(rn, ++refreshed); await wait(450);
          // FLIP: move it first, then play from where it was
          const cards = $$(".ik-card", grid), before = new Map(cards.map((x) => [x, x.getBoundingClientRect()]));
          grid.prepend(c);
          for (const x of cards) {
            const a = before.get(x), b = x.getBoundingClientRect();
            x.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: "none" }], { duration: 650, easing: "cubic-bezier(.2,.8,.2,1)" });
          }
          await wait(1200); c.classList.remove("fresh");
        }
        await wait(600);
        const r = rail[2]; await point(r); await press(r);
      },
      async function agentScene() {
        resetAgent(); show(2); ptr.style.opacity = 0; await wait(500);
        agent.classList.add("in"); await wait(900);
        const step = ([html, ms]) => { ab.insertAdjacentHTML("beforeend", stepH(html)); return ab.lastElementChild; };
        let s = step(steps[0]); await wait(steps[0][1]); s.classList.add("ok");
        // the agent reads down the list until it finds the source it needs
        const lines = $$(".ik-txt-in>div", ik), hit = lines.findIndex((d) => d.classList.contains("f")), lh = lines[1].getBoundingClientRect().height;
        for (let i = 7; i <= hit; i++) {
          lines[i - 1]?.classList.remove("scan"); lines[i].classList.add("scan");
          const over = lines[i].offsetTop + lh * 4 - txt.parentNode.clientHeight; if (over > 0) txt.style.translate = `0 ${-over}px`;
          await wait(lines[i].textContent.trim() ? 120 : 40);
        }
        lines[hit].classList.remove("scan"); lines[hit].classList.add("hit"); await wait(800);
        for (const st of steps.slice(1)) { s = step(st); await wait(st[1]); s.classList.add("ok"); }
        ab.insertAdjacentHTML("beforeend", JSONH);
        await wait(1000);
        const ans = ab.appendChild(Object.assign(document.createElement("div"), { className: "ik-ans" }));
        for (const w of words(ans, ANS)) { w.classList.add("on"); await wait(55); }
        await wait(3800);
        const r = rail[0]; ik.classList.remove("raw"); await wait(500); await point(r); await press(r);
      },
    ];
    // the page's tabs (Today, Sources, For agents) follow the playing scene
    const lens = [11500, 15500, 14000];
    let onScene = () => {};
    const jump = (n) => { cur = n; gen++; cut?.(); };
    (async () => {
      window.__lvknowledge = (window.__lvknowledge || 0) + 1;
      try {
        for (;;) {
          onScene(cur, lens[cur]);
          try { await scenes[cur](); cur = (cur + 1) % scenes.length; } catch (e) { if (e !== STOP) throw e; }
        }
      } catch (e) { if (e !== DEAD) throw e; } finally { io.disconnect(); window.__lvknowledge--; }
    })();
    return { scene: jump, follow: (f) => (onScene = f, f(cur, lens[cur])) };
  };
  (window.GlyphNight.apps ||= {}).knowledge = (host) => { mount(host); };

  // ---------- /ibis: the window takes the screenshots' place, the tabs drive the scenes ----------
  if (document.body.dataset.page !== "knowledge") return;
  const fill = $(".right .fill"); if (!fill) return;
  $$("figure.view", fill).forEach((f) => (f.style.display = "none"));
  const ctl = mount(fill);
  // The page's own script turns the figures every six seconds; quiet it (its click still reports the view picked).
  try { clearTimeout(vt); } catch { /* not this page's script */ }
  window.view = () => {};
  const seg = $(".right .seg"); if (!seg) return;
  seg.classList.add("ik-seg");
  if (!$$("button", seg)[2]) seg.insertAdjacentHTML("beforeend", '<button type="button" role="tab" aria-selected="false">For agents</button>');
  const tabs = $$("button", seg);
  const pick = (n, ms) => tabs.forEach((b, k) => {
    b.setAttribute("aria-selected", k === n); b.style.setProperty("--sd", ms / 1000 + "s");
    b.style.animation = "none"; void b.offsetWidth; b.style.animation = "";
  });
  ctl.follow(pick);
  tabs.forEach((b, n) => b.addEventListener("click", () => ctl.scene(n)));
  dispatchEvent(new Event("resize"));
})();
