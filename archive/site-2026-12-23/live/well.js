// /well: Glyph Well's Mac window, playing itself (the real sidebar and its five pages, in the dark look):
// a day said aloud and checked, sixty days of symptoms, the food suspects, labs against their range, a visit summary.
(() => {
  const { $, $$, sleep, still, I } = window.GlyphNight;
  const K = ["today", "insights", "food", "labs", "summary"];
  const ic = {
    search: "M11 18a7 7 0 100-14 7 7 0 000 14M21 21l-5-5", side: "M4 5h16v14H4zM9 5v14",
    gear: "M12 15a3 3 0 100-6 3 3 0 000 6M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z",
    bolt: "M13 2L4 14h7l-1 8 9-12h-7z", cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
    bed: "M3 19V6M3 14h18v5M21 14v-1a3 3 0 00-3-3h-7v4M7 12.5a2 2 0 100-4 2 2 0 000 4", hrv: "M3 12h4l3-7 4 14 3-7h4",
    heart: "M12 20s-7-4.4-9.3-8.8C1.2 8 3 4.5 6.5 4.5c2.2 0 3.8 1.3 5.5 3.3 1.7-2 3.3-3.3 5.5-3.3 3.5 0 5.3 3.5 3.8 6.7C19 15.6 12 20 12 20z",
    walk: "M13.5 5a1.6 1.6 0 100-3.2 1.6 1.6 0 000 3.2M9 21l2.5-6 3 2.5V21M7 11.5l3.5-3.5 3.5 1 2.5 3M10.5 8l-1.5 6",
    mic: "M12 3a3 3 0 00-3 3v6a3 3 0 006 0V6a3 3 0 00-3-3zM5 11a7 7 0 0014 0M12 18v3", cam: "M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7",
    moon: "M20 14.5A8 8 0 119.5 4a6.5 6.5 0 0010.5 10.5z", pang: "M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1",
    watch: "M8 7h8v10H8zM9.5 7l1-4h3l1 4M9.5 17l1 4h3l1-4", plus: "M12 5v14M5 12h14", x: "M7 7l10 10M17 7L7 17",
    pdf: "M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h4", vault: "M12 3v10m0 0l-4-4m4 4l4-4M4 15v5h16v-5", check: "M5 13l4 4L19 7",
  };
  const css = `
.wl{position:absolute;inset:0;display:grid;grid-template-columns:20% minmax(0,1fr);font:max(1.5cqw,10.4px)/1.36 -apple-system,BlinkMacSystemFont,"SF Pro Text",sans-serif;color:#F5F5F7;text-align:left;background:#1C1C1E;
  -webkit-font-smoothing:antialiased;letter-spacing:-.005em}
.wl svg{display:block}
.wl .i{width:1.1em;height:1.1em;flex:none}
.wl .num{font-variant-numeric:tabular-nums}
.wl-side{position:relative;margin:.55em 0 .55em .55em;border-radius:1.1em;background:linear-gradient(#1B1B1D,#171719);box-shadow:0 0 0 1px rgba(255,255,255,.07),0 .8em 2em rgba(0,0,0,.35);
  display:flex;flex-direction:column;padding:.85em .6em .6em;min-height:0;overflow:hidden;font-size:.9em}
.wl-tl{display:flex;align-items:center;gap:.45em;padding:0 .3em .75em}.wl-tl i{width:.78em;height:.78em;border-radius:50%;background:#FF5F57}
.wl-tl i:nth-child(2){background:#FEBC2E}.wl-tl i:nth-child(3){background:#28C840}.wl-tl .i{margin-left:auto;color:#8E8E93;width:1.25em;height:1.25em}
.wl-srch{display:flex;align-items:center;gap:.5em;padding:.48em .75em;border-radius:999px;background:rgba(255,255,255,.075);color:#8E8E93;font-size:.95em}
.wl-brand{display:flex;align-items:center;gap:.55em;padding:.75em .35em .45em;font-weight:700;font-size:1.12em}
.wl-brand img{width:1.6em;height:1.6em;border-radius:.42em;box-shadow:0 .2em .5em rgba(0,0,0,.4)}.wl-brand .i{margin-left:auto;color:#8E8E93}
.wl-nav{display:flex;align-items:center;padding:.28em .65em;border-radius:.6em;color:#E5E5EA;transition:background .3s,color .3s}
.wl-nav em{margin-left:auto;font-style:normal;color:#AEAEB2;font-size:.92em;font-variant-numeric:tabular-nums}
.wl-nav em.w{color:#EF8A62}
.wl-nav.on{background:rgba(255,255,255,.1);font-weight:700;color:#fff}
.wl-nav.press{background:rgba(255,255,255,.16)}
.wl-sh{margin:.7em .65em .25em;font-size:.84em;font-weight:700;letter-spacing:.07em;color:#8E8E93}
.wl-vault{margin-top:auto;display:flex;align-items:center;gap:.5em;padding:.5em .7em;font-size:.85em;color:#AEAEB2}.wl-vault i{width:.5em;height:.5em;border-radius:50%;background:#34C759;box-shadow:0 0 .5em #34C759}
.wl-say{display:flex;align-items:center;gap:.5em;padding:.55em .75em;border-radius:.75em;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06);font-size:.95em}
.wl-say kbd{margin-left:auto;font:inherit;font-size:.88em;color:#8E8E93}
.wl-main{position:relative;min-width:0;overflow:hidden;-webkit-mask:linear-gradient(#000 88%,transparent);mask:linear-gradient(#000 88%,transparent)}
.wl-pg{position:absolute;inset:0;padding:2em 5% 0 6%;opacity:0;visibility:hidden;translate:0 .8em;transition:opacity .45s,translate .6s cubic-bezier(.16,1,.3,1),visibility 0s .45s}
.wl-pg.on{opacity:1;visibility:visible;translate:0 0;transition:opacity .5s,translate .6s cubic-bezier(.16,1,.3,1)}
.wl-in{display:flex;flex-direction:column;gap:.85em;transition:translate .9s cubic-bezier(.45,0,.2,1)}
.wl-hd{display:flex;align-items:center;gap:1em}
.wl-hd h2{margin:0;font-size:2.35em;font-weight:800;letter-spacing:-.02em;line-height:1.1}
.wl-hd .r{margin-left:auto;display:flex;gap:.6em}
.wl-streak{display:flex;align-items:center;gap:.4em;padding:.35em .85em;border-radius:999px;background:linear-gradient(#139A13,#007A00);font-weight:700;box-shadow:0 .3em 1em rgba(0,128,0,.35)}
.wl-card{border-radius:1.05em;background:#252527;box-shadow:0 0 0 1px rgba(255,255,255,.05),0 .6em 1.6em rgba(0,0,0,.28)}
.wl-lab{font-size:.85em;font-weight:700;letter-spacing:.08em;color:#4AA96C}
.wl-gr{color:#4AA96C}.wl-wm{color:#EF8A62}.wl-dim{color:#AEAEB2}
.wl-in>*{animation:wlin .55s cubic-bezier(.16,1,.3,1) both}
.wl-in>*:nth-child(2){animation-delay:.05s}.wl-in>*:nth-child(3){animation-delay:.1s}.wl-in>*:nth-child(4){animation-delay:.15s}.wl-in>*:nth-child(5){animation-delay:.2s}.wl-in>*:nth-child(6){animation-delay:.25s}.wl-in>*:nth-child(7){animation-delay:.3s}
@keyframes wlin{from{opacity:0;translate:0 .7em}}
/* today */
.wl-mon{display:flex;justify-content:space-between;margin-bottom:-.4em}.wl-mon .all{display:flex;align-items:center;gap:.35em;color:#AEAEB2;font-size:.85em;font-weight:700;letter-spacing:.06em}
.wl-days{display:grid;grid-template-columns:repeat(15,1fr);gap:.42em}
.wl-day{display:flex;flex-direction:column;align-items:center;padding:.4em 0 .35em;border-radius:.7em;background:#252527;box-shadow:0 0 0 1px rgba(255,255,255,.05);font-size:.82em;color:#AEAEB2;font-weight:700}
.wl-day b{font-size:1.5em;color:#F5F5F7;line-height:1.15}.wl-day i{width:.35em;height:.35em;border-radius:50%;background:#2E9E2E;margin-top:.15em}
.wl-day.off{background:#141416}.wl-day.off b{color:#636366}.wl-day.off i{visibility:hidden}
.wl-day.on{background:linear-gradient(#139A13,#007A00);color:#fff;box-shadow:0 .4em 1em rgba(0,128,0,.4)}.wl-day.on i{background:#fff}
.wl-sum{display:flex;gap:1em;color:#AEAEB2;margin:-.3em 0 -.2em}
.wl-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:.8em}
.wl-stat{padding:.8em 1em}.wl-stat .t{display:flex;align-items:center;gap:.4em;color:#AEAEB2;font-size:.84em;font-weight:600;white-space:nowrap}
.wl-stat .v{margin:.25em 0 .2em;font-size:2em;font-weight:700;letter-spacing:-.01em;line-height:1.1}.wl-stat .v small{font-size:.42em;font-weight:500;color:#AEAEB2;margin-left:.3em}
.wl-stat .n{font-size:.82em}
.wl-cap{padding:1.15em 1.3em 1.2em;display:flex;flex-direction:column;gap:.9em}
.wl-cap h3{margin:0;font-size:1.3em;font-weight:700}.wl-cap h3+small{display:block;color:#AEAEB2;font-size:.9em;margin-top:.15em}
.wl-box{position:relative;border-radius:.95em;background:rgba(255,255,255,.045);box-shadow:inset 0 0 0 1.5px transparent;transition:box-shadow .3s}
.wl-box.focus{box-shadow:inset 0 0 0 1.5px rgba(0,160,0,.55)}
.wl-box p{margin:0;padding:.85em 1em 0;min-height:3.2em;font-size:1.12em;color:#8E8E93}
.wl-box .btns{display:flex;align-items:center;gap:.6em;padding:.7em .75em .75em}
.wl-talk{display:inline-flex;align-items:center;gap:.4em;height:2.5em;padding:0 1.15em;border-radius:999px;background:linear-gradient(#139A13,#007A00);font-weight:700;transition:scale .15s;box-shadow:0 .3em .9em rgba(0,128,0,.35)}
.wl-camb{display:grid;place-items:center;width:2.5em;height:2.5em;border-radius:50%;background:rgba(255,255,255,.07);color:#D1D1D6}
.wl-press{scale:.9}
.wl-listen{display:flex;align-items:flex-start;gap:.9em;padding:.9em 1em;border-radius:.95em;background:rgba(255,255,255,.045)}
.wl-bars{display:flex;align-items:center;gap:.22em;width:3em;height:1.6em;flex:none}.wl-bars i{flex:1;height:30%;border-radius:999px;background:#EF8A62;animation:wlbar .7s ease-in-out infinite alternate}
.wl-bars i:nth-child(2){animation-delay:.15s}.wl-bars i:nth-child(3){animation-delay:.3s}.wl-bars i:nth-child(4){animation-delay:.1s}.wl-bars i:nth-child(5){animation-delay:.25s}
@keyframes wlbar{to{height:100%}}
.wl-listen p{flex:1;margin:0;font-size:1.12em;min-height:2.8em}
.wl-done{flex:none;display:inline-flex;align-items:center;height:2.4em;padding:0 1.1em;border-radius:999px;background:#EF8A62;color:#1C1C1E;font-weight:700;transition:scale .15s}
.wl-rev{display:flex;flex-direction:column;gap:.6em;animation:wlin .5s cubic-bezier(.16,1,.3,1) both}
.wl-rev h4{margin:0;font-size:1.3em;font-weight:700}.wl-rev h5{margin:.1em .2em 0;font-size:1em;font-weight:700}
.wl-rows{border-radius:1em;background:#2C2C2E;overflow:hidden}
.wl-rr{display:flex;align-items:center;gap:.8em;padding:.55em .9em;animation:wlin .45s cubic-bezier(.16,1,.3,1) both}
.wl-rr+.wl-rr{border-top:1px solid rgba(255,255,255,.07)}
.wl-rr .o{display:grid;place-items:center;width:2.2em;height:2.2em;border-radius:50%;background:rgba(0,160,0,.16);color:#3DBE3D;flex:none}
.wl-rr b{display:block;font-weight:600}.wl-rr small{display:block;color:#AEAEB2;font-size:.9em}.wl-rr .m{flex:1;min-width:0}
.wl-rr .tm{color:#AEAEB2;font-size:.92em}.wl-rr .x{color:#8E8E93;width:.85em;height:.85em}.wl-rr .x svg{width:100%;height:100%}
.wl-said{padding:.6em .9em;border-radius:.9em;background:#2C2C2E;color:#D1D1D6;font-size:.92em}
.wl-act{display:flex;justify-content:space-between;align-items:center}
.wl-btn{white-space:nowrap;display:inline-flex;align-items:center;gap:.45em;height:2.3em;padding:0 1.1em;border-radius:.7em;background:rgba(255,255,255,.1);font-weight:600;transition:scale .15s,background .3s}
.wl-btn.g{background:linear-gradient(#139A13,#007A00);box-shadow:0 .3em .9em rgba(0,128,0,.35)}
.wl-saved{display:flex;align-items:center;gap:.45em;color:#4AA96C;font-weight:600;animation:wlin .4s both}
.wl-bm h4{margin:0 0 .6em;font-size:1.05em;font-weight:700}
.wl-bms{display:grid;grid-template-columns:repeat(7,1fr);gap:.5em}
.wl-bms div{display:flex;flex-direction:column;align-items:center;gap:.15em;padding:.6em 0 .5em;border-radius:.8em;background:#2C2C2E;font-size:.85em;color:#D1D1D6}
.wl-bms svg{width:78%;height:1.6em}.wl-bms b{font-size:1.15em;color:#F5F5F7}
/* insights */
.wl-chips{display:flex;flex-wrap:nowrap;gap:.5em;overflow:hidden;-webkit-mask:linear-gradient(90deg,#000 85%,transparent);mask:linear-gradient(90deg,#000 85%,transparent)}
.wl-chip{flex:none;padding:.55em 1.05em;border-radius:999px;background:#252527;box-shadow:inset 0 0 0 1px rgba(255,255,255,.07);font-weight:600;font-size:.95em;transition:background .35s,box-shadow .35s,scale .15s}
.wl-chip.on{background:linear-gradient(#139A13,#007A00);box-shadow:0 .3em .9em rgba(0,128,0,.35)}
.wl-three{display:grid;grid-template-columns:repeat(3,1fr);gap:.8em}
.wl-three .wl-card{padding:.85em 1.1em}.wl-three b{display:block;font-size:2.1em;font-weight:700;line-height:1.1}.wl-three small{color:#AEAEB2;font-size:.92em}
.wl-chart{padding:1em 1.2em .8em}
.wl-chart .h{display:flex;justify-content:space-between;align-items:baseline}.wl-chart .h b{font-size:1.05em}.wl-chart .h small{color:#AEAEB2;font-size:.88em}
.wl-plot{position:relative;display:flex;align-items:flex-end;gap:.28%;height:6.6em;margin:.6em 2.4em 0 0;border-bottom:1px solid rgba(255,255,255,.1);
  background:linear-gradient(rgba(255,255,255,.07),rgba(255,255,255,.07)) 0 0/100% 1px no-repeat,linear-gradient(rgba(255,255,255,.05),rgba(255,255,255,.05)) 0 50%/100% 1px no-repeat}
.wl-plot i{flex:1;height:var(--h);border-radius:.25em .25em 0 0;background:#3A3A3C;transform-origin:bottom;scale:1 0;transition:scale .6s cubic-bezier(.16,1,.3,1) var(--d)}
.wl-plot i.s{background:linear-gradient(#F59A72,#E0764C)}
.wl-plot.go i{scale:1 1}
.wl-plot .y{position:absolute;right:-2.2em;font-size:.82em;color:#AEAEB2;translate:0 -50%}
.wl-axis{display:flex;justify-content:space-between;margin:.35em 2.4em 0 .2em;color:#AEAEB2;font-size:.85em}
.wl-pat{padding:1em 1.2em}
.wl-pat .h{display:flex;align-items:center;gap:.9em}.wl-pat .h .i{width:1.3em;height:1.3em;color:#AEAEB2}.wl-pat .h b{display:block;font-size:1.08em}.wl-pat .h small{color:#AEAEB2}
.wl-tag{margin-left:auto;padding:.2em .65em;border-radius:999px;font-size:.82em;font-weight:700;background:rgba(0,160,0,.14);color:#3DBE3D}
.wl-tag.w{background:rgba(239,138,98,.15);color:#EF8A62}.wl-tag.n{background:rgba(255,255,255,.08);color:#AEAEB2}
.wl-meter{display:grid;grid-template-columns:7em 1fr 3.2em;align-items:center;gap:.4em .8em;margin:.75em 0 .6em}
.wl-meter span{color:#AEAEB2}.wl-meter b{text-align:right;font-variant-numeric:tabular-nums}
.wl-meter i{height:.62em;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden}
.wl-meter i::after{content:"";display:block;height:100%;width:var(--w);border-radius:inherit;background:var(--c);transform-origin:left;scale:var(--k,0) 1;transition:scale 1.1s cubic-bezier(.16,1,.3,1)}
.wl-pat p{margin:0;color:#D1D1D6;font-size:.93em}
/* food */
.wl-sus{padding:1.1em 1.3em 1.2em}.wl-sus .wl-chips{flex-wrap:wrap;-webkit-mask:none;mask:none;margin-top:.8em;gap:.55em}
.wl-sus .wl-chip{padding:.6em 1.4em}
.wl-two{display:grid;grid-template-columns:1fr 1fr;gap:.9em;align-items:start}
.wl-two>div{display:flex;flex-direction:column;gap:.9em}
.wl-fc{padding:1em 1.2em;animation:wlin .55s cubic-bezier(.16,1,.3,1) both}
.wl-fc .h{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:.35em}.wl-fc .h b{font-size:1.1em}.wl-fc .h small{color:#AEAEB2;font-size:.88em}
.wl-fr{padding:.4em 0}.wl-fr .t{display:flex;align-items:center;font-weight:600}.wl-fr p{margin:.15em 0 0;color:#AEAEB2;font-size:.9em}
/* labs */
.wl-labs{display:grid;grid-template-columns:1fr 1fr;gap:.9em}
.wl-lc{padding:1em 1.2em .9em}
.wl-lc .h{display:flex;align-items:center}.wl-lc .h b{font-size:1.05em}
.wl-lc .v{display:flex;align-items:baseline;gap:.35em;margin:.35em 0 .55em}.wl-lc .v b{font-size:2.2em;font-weight:700;line-height:1.1}.wl-lc .v small{color:#AEAEB2}.wl-lc .v em{margin-left:auto;font-style:normal;color:#AEAEB2;font-size:.9em}
.wl-spark{position:relative;height:5em}
.wl-spark .band{position:absolute;left:0;right:0;background:rgba(0,160,0,.1);border-radius:.2em}
.wl-spark svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;clip-path:inset(-10% 100% -10% 0);transition:clip-path 1.3s cubic-bezier(.45,0,.2,1)}
.wl-spark.go svg{clip-path:inset(-10% -2% -10% 0)}
.wl-spark .p{position:absolute;width:.55em;height:.55em;margin:-.275em;border-radius:50%;background:#3DBE3D;scale:0;transition:scale .4s cubic-bezier(.34,1.8,.5,1) var(--d)}
.wl-spark .p.o{background:#EF8A62}.wl-spark.go .p{scale:1}
.wl-lc>small{display:block;margin-top:.6em;color:#AEAEB2;font-size:.85em}
.wl-segc{display:inline-flex;padding:.2em;border-radius:.65em;background:rgba(255,255,255,.07);align-self:flex-start}
.wl-segc span{white-space:nowrap;padding:.32em .8em;border-radius:.5em;color:#D1D1D6;transition:background .3s,color .3s}.wl-segc span.on{background:rgba(255,255,255,.14);color:#fff;font-weight:600}
/* summary */
.wl-per{display:flex;align-items:center;gap:.6em;font-size:.9em}.wl-per .wl-per{font-size:1em}.wl-per>span{color:#D1D1D6}
.wl-doc{padding:1.4em 1.8em 1.2em}
.wl-doc h3{margin:0;font-size:1.6em;font-weight:800}.wl-doc .rng{color:#AEAEB2;margin-top:.1em}
.wl-four{display:flex;gap:2.6em;margin:.9em 0 1em}.wl-four b{display:block;font-size:1.9em;font-weight:700;line-height:1.1}.wl-four small{color:#AEAEB2;font-size:.85em}
.wl-doc h4{margin:0 0 .35em;font-size:1.05em;font-weight:700}
.wl-tbl{display:grid;grid-template-columns:9em 3.5em 6em 6em;row-gap:.22em;margin-bottom:1em}
.wl-tbl>span{font-size:.95em}.wl-tbl>.th{color:#AEAEB2;font-size:.82em;font-weight:600}
.wl-tbl>.nw{animation:wlin .45s both}
.wl-doc p{margin:0 0 .6em;color:#D1D1D6;font-size:.95em}
.wl-types{display:flex;gap:1.3em;margin-bottom:.4em}
.wl-types div{display:flex;flex-direction:column;align-items:center;gap:.15em;font-size:.82em;color:#AEAEB2}.wl-types b{color:#F5F5F7;font-size:1.15em}.wl-types svg{width:2.6em;height:.9em}
.wl-ok{color:#4AA96C!important}
.wl-bar{display:none;position:absolute;z-index:2;inset:0 0 auto;height:2.6em;padding:.8em 1em 0;background:linear-gradient(#1C1C1E 62%,rgba(28,28,30,0))}.wl-bar .wl-tl{padding:0;gap:.45em}.wl-bar .wl-tl .i{margin-left:.6em}
/* a smaller window: the same pages, two by two, never smaller type */
@container (max-width:690px){.wl-stats{grid-template-columns:1fr 1fr}.wl-stat{display:grid;grid-template-columns:auto 1fr;align-items:baseline;column-gap:.8em}.wl-stat .t{grid-column:1/-1}.wl-stat .n{text-align:right}}
@container (max-height:440px){.wl-nav{padding:.18em .65em}.wl-sh{margin:.5em .65em .15em}.wl-brand{padding:.55em .35em .3em}.wl-tl{padding-bottom:.55em}}
/* smaller still: the sidebar folds away, as the app's own sidebar button does, and the extras go */
@container (max-width:600px){.wl{grid-template-columns:minmax(0,1fr)}.wl-side{display:none}.wl-bar{display:block}.wl-pg{padding:2.8em 5% 0}
  .wl-mon,.wl-sum,.wl-cap h3+small,.wl-act>.wl-per:first-child>span:first-child,.wl-per .wl-btn+.wl-btn{display:none}
  .wl-days{grid-template-columns:repeat(10,1fr)}.wl-day:nth-child(-n+5){display:none}}
`;
  // The seven Bristol types as plain shapes, like the app's own.
  const bristol = (n, c) => {
    const s = `fill="${c}"`, k = `stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"`;
    return `<svg viewBox="0 0 60 16">${[
      `<circle cx="8" cy="9" r="3" ${s}/><circle cx="22" cy="12" r="3" ${s}/><circle cx="36" cy="7" r="3" ${s}/><circle cx="51" cy="11" r="3" ${s}/>`,
      `<ellipse cx="13" cy="8" rx="9" ry="4.5" ${s}/><ellipse cx="30" cy="8" rx="9" ry="5" ${s}/><ellipse cx="47" cy="8" rx="9" ry="4.5" ${s}/>`,
      `<rect x="3" y="4" width="54" height="8" rx="4" ${s}/><path d="M18 4l2 3M32 4l-1 3M44 4l2 3" stroke="#252527" stroke-width="1.6"/>`,
      `<rect x="3" y="4" width="54" height="8" rx="4" ${s}/>`,
      `<ellipse cx="11" cy="9" rx="8" ry="3.5" ${s}/><ellipse cx="30" cy="11" rx="7" ry="3.5" ${s}/><ellipse cx="49" cy="7" rx="8" ry="3.5" ${s}/>`,
      `<path d="M4 10q6-7 14-3t16-1 22 4q-10 5-26 3T4 10z" ${s}/>`,
      `<path d="M3 6q7-4 13 0t13 0 13 0 14 0M3 12q7-4 13 0t13 0 13 0 14 0" ${k}/>`][n - 1]}</svg>`;
  };
  const nav = [["today", "Today", 22], ["food", "Food", 293], ["", "Workout", 29], "Reading it back", ["", "Timeline", 898, "tl"], ["", "Jots", 19], ["insights", "Insights", 3], ["", "Tags", 15],
    "Your record", ["labs", "Labs", 18], ["", "Records", 4], ["", "Care team", 5], ["", "Appointment", "Nov 26", "ap"], ["summary", "Visit summary", ""], ["", "Research", ""], ["", "Connections", ""]];
  // Sixty days of the worst symptom each day (made-up demo log); 6 and over is a severe day.
  const days60 = (() => { let s = 7; const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; return Array.from({ length: 60 }, (_, i) => { const x = r(); return x < .12 ? 0 : x < .5 ? 2 + Math.round(r() * 3) : 6 + Math.round(r() * 3 + (i > 30 ? .6 : 0)); }); })();

  const mount = (host) => {
  if (!$("#live-well")) document.head.append(Object.assign(document.createElement("style"), { id: "live-well", textContent: css }));
  const live = host.classList.contains("live") ? host : host.appendChild(Object.assign(document.createElement("div"), { className: "live" }));
  live.innerHTML = `<div class="wl" aria-hidden="true">
    <aside class="wl-side"><div class="wl-tl"><i></i><i></i><i></i><span class="i">${I(ic.side, 1.8)}</span></div>
      <div class="wl-srch"><span class="i">${I(ic.search)}</span>Search your log</div>
      <div class="wl-brand"><img src="/family/well-tile.svg" alt="">Glyph Well<span class="i">${I(ic.gear, 1.8)}</span></div>
      ${nav.map((n) => typeof n === "string" ? `<div class="wl-sh">${n.toUpperCase()}</div>` : `<div class="wl-nav"${n[0] ? ` data-k="${n[0]}"` : ""}>${n[1]}<em${n[3] === "ap" ? ' class="w"' : ""}${n[3] === "tl" ? ' data-tl' : ""}>${n[2]}</em></div>`).join("")}
      <div class="wl-vault"><i></i>Vault connected</div>
      <div class="wl-say"><span class="i">${I(ic.mic)}</span>Say it<kbd>⌘D</kbd></div></aside>
    <div class="wl-bar"><div class="wl-tl"><i></i><i></i><i></i><span class="i">${I(ic.side, 1.8)}</span></div></div><section class="wl-main">${K.map((k) => `<div class="wl-pg" data-k="${k}"></div>`).join("")}</section>
    <svg class="lv-ptr" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg></div>`;
  const wl = $(".wl", live), main = $(".wl-main", wl), ptr = $(".lv-ptr", wl), tl = $("[data-tl]", wl);
  const pg = (k) => $(`.wl-pg[data-k="${k}"]`, wl);
  const sv = (k, w) => `<span class="i">${I(ic[k], w)}</span>`;

  // ---------- timing: every wait can be cut short by a jump, and pauses off screen ----------
  let gen = 0, next = 0, seen = true, onScene = null;
  new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(live);
  const wait = async (ms) => {
    const g = gen;
    for (let left = ms; left > 0;) {
      await sleep(Math.min(60, left));
      if (!live.isConnected) throw "gone"; if (g !== gen) throw "jump";
      if (seen && !document.hidden) left -= 60;
    }
  };
  const tick = (el, to, ms = 900, dec = 0, from = 0) => {
    if (still) { el.textContent = to.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }); return; }
    const t0 = performance.now();
    const step = (t) => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = (from + (to - from) * e).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }); if (k < 1 && live.isConnected) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const point = async (el, fx = .5, fy = .5) => {
    const on = el.closest(".wl-pg");
    if (on && el.getBoundingClientRect().bottom > main.getBoundingClientRect().bottom - main.clientHeight * .12) { scrollTo(on.dataset.k, el); await wait(900); }
    const L = wl.getBoundingClientRect(), b = el.getBoundingClientRect();
    ptr.style.opacity = 1; ptr.style.translate = `${b.left - L.left + b.width * fx}px ${b.top - L.top + b.height * fy}px`; await wait(950);
  };
  const press = async (el) => { el.classList.add("wl-press"); await wait(150); el.classList.remove("wl-press"); };
  // Scroll a page so its last part shows, as the real page would.
  const scrollTo = (k, el) => {
    const inn = $(".wl-in", pg(k)); if (!inn) return;
    const over = (el || inn).getBoundingClientRect().bottom - main.getBoundingClientRect().bottom + main.clientHeight * .1;
    const cur = parseFloat(inn.dataset.y || 0), y = Math.max(0, cur + over);
    inn.dataset.y = y; inn.style.translate = `0 ${-y}px`;
  };

  // ---------- the five pages: each draws itself fresh, then plays (or, held still, draws finished) ----------
  const today = {
    html: () => {
      return `<div class="wl-in"><div class="wl-hd"><h2>Today</h2><span class="r"><span class="wl-streak">${sv("bolt")}12 days</span></span></div>
      <div class="wl-mon"><span class="wl-lab">NOVEMBER 2026</span><span class="all">${sv("cal")}ALL</span></div>
      <div class="wl-days">${Array.from({ length: 15 }, (_, i) => `<div class="wl-day${i === 2 ? " off" : ""}${i === 14 ? " on" : ""}">${"FSSMTWTFSSMTWTF"[i]}<b>${6 + i}</b><i></i></div>`).join("")}</div>
      <div class="wl-sum"><span class="num">22 logged</span><span class="wl-wm">2 severe</span><span class="wl-wm">poor night</span></div>
      <div class="wl-stats">
        <div class="wl-card wl-stat"><div class="t">${sv("bed")}Sleep</div><div class="v"><span class="num" data-n="6.2" data-d="1">6.2</span><small>h</small></div><div class="n wl-wm">Below your usual 6.8</div></div>
        <div class="wl-card wl-stat"><div class="t">${sv("hrv")}HRV</div><div class="v"><span class="num" data-n="54">54</span><small>ms</small></div><div class="n wl-gr">Above your usual 48.7</div></div>
        <div class="wl-card wl-stat"><div class="t">${sv("heart")}Resting heart rate</div><div class="v"><span class="num" data-n="61">61</span><small>bpm</small></div><div class="n wl-dim">About usual</div></div>
        <div class="wl-card wl-stat"><div class="t">${sv("walk")}Steps</div><div class="v"><span class="num" data-n="1820">1,820</span></div><div class="n wl-wm">Below your usual 5,952</div></div></div>
      <div class="wl-card wl-cap"><div><h3>How are you feeling?</h3><small>Your own words, today or any day before.</small></div>
        <div class="wl-slot"><div class="wl-box"><p>Yesterday morning I ran, a bad headache in the afternoon, slept five hours.</p><div class="btns"><span class="wl-talk">${sv("mic")}Talk</span><span class="wl-camb">${sv("cam")}</span></div></div></div>
        <div class="wl-bm"><h4>Bowel movement</h4><div class="wl-bms">${["Hard lumps", "Lumpy", "Cracked", "Smooth", "Soft blobs", "Mushy", "Watery"].map((t, i) => `<div>${bristol(i + 1, i > 1 && i < 5 ? "#2E9E2E" : "#EF8A62")}<b>${i + 1}</b>${t}</div>`).join("")}</div></div></div></div>`;
    },
    said: "Yesterday morning I ran, a bad headache in the afternoon, slept five hours.",
    review: () => `<div class="wl-rev"><h4>Check 3 entries</h4><h5>Yesterday</h5><div class="wl-rows">
      <div class="wl-rr"><span class="o">${sv("walk")}</span><span class="m"><b>Run</b><small>Workout</small></span><span class="tm">About 8 AM</span><span class="x">${I(ic.x, 2.6)}</span></div>
      <div class="wl-rr" style="animation-delay:.12s"><span class="o">${sv("pang")}</span><span class="m"><b>Headache</b><small>Severe</small></span><span class="tm">About 3 PM</span><span class="x">${I(ic.x, 2.6)}</span></div>
      <div class="wl-rr" style="animation-delay:.24s"><span class="o">${sv("moon")}</span><span class="m"><b>Sleep</b><small>5 h</small></span><span class="tm">Time not said</span><span class="x">${I(ic.x, 2.6)}</span></div></div>
      <div class="wl-said">Yesterday morning I ran, a bad headache in the afternoon, slept five hours.</div>
      <div class="wl-act"><span class="wl-btn">Clear</span><span class="wl-btn g">Save all</span></div></div>`,
    saved: () => `<div class="wl-box"><p>Yesterday morning I ran, a bad headache in the afternoon, slept five hours.</p><div class="btns"><span class="wl-talk">${sv("mic")}Talk</span><span class="wl-camb">${sv("cam")}</span></div></div><div class="wl-saved" style="margin-top:.7em">${sv("check", 2.6)}Saved 3 entries on 1 day</div>`,
    final(p) { p.innerHTML = this.html(); $(".wl-slot", p).innerHTML = this.saved(); tl.textContent = "901"; },
    async play(p) {
      p.innerHTML = this.html(); tl.textContent = "898";
      $$(".wl-stat .num", p).forEach((n, i) => tick(n, +n.dataset.n, 1100 + i * 150, +(n.dataset.d || 0)));
      await wait(2300);
      const slot = $(".wl-slot", p), talk = $(".wl-talk", slot);
      await point(talk); await press(talk); ptr.style.opacity = 0;
      slot.innerHTML = `<div class="wl-listen"><span class="wl-bars"><i></i><i></i><i></i><i></i><i></i></span><p class="wl-dim">Listening...</p><span class="wl-done">Done</span></div>`;
      const heard = $("p", slot); await wait(700); heard.classList.remove("wl-dim"); heard.textContent = "";
      for (const w of this.said.split(" ")) { heard.textContent += (heard.textContent ? " " : "") + w; await wait(150 + Math.random() * 90); }
      await wait(350); const done = $(".wl-done", slot); await point(done); await press(done); ptr.style.opacity = 0;
      slot.innerHTML = this.review(); await wait(500); scrollTo("today", $(".wl-act", slot)); await wait(1500);
      const save = $(".wl-btn.g", slot); await point(save); await press(save); ptr.style.opacity = 0;
      slot.innerHTML = this.saved();
      { // back up to the top, as far as the saved line still shows
        const inn = $(".wl-in", p), y0 = +inn.dataset.y || 0, mb = main.getBoundingClientRect().bottom - main.clientHeight * .1;
        const y = Math.max(0, $(".wl-saved", p).getBoundingClientRect().bottom + y0 - mb); inn.dataset.y = y; inn.style.translate = `0 ${-y}px`; }
      tick(tl, 901, 700, 0, 898); await wait(2600);
    },
  };

  const insights = {
    html: () => `<div class="wl-in"><div class="wl-hd"><h2>Insights</h2></div>
      <div class="wl-chips">${["All symptoms", "Fatigue", "Bloating", "Joint pain", "Headache", "Abdominal pain", "Burning", "Stomach pain"].map((c, i) => `<span class="wl-chip${i ? "" : " on"}">${c}</span>`).join("")}</div>
      <div class="wl-three"><div class="wl-card"><b class="num" data-n="68">68</b><small>Days logged</small></div><div class="wl-card"><b class="num" data-n="29">29</b><small>Severe days</small></div><div class="wl-card"><b class="num" data-n="13">13</b><small>Patterns</small></div></div>
      <div class="wl-card wl-chart"><div class="h"><b>All symptoms</b><small>Worst each day, last 60 days</small></div>
        <div class="wl-plot">${days60.map((v, i) => `<i class="${v >= 6 ? "s" : ""}" style="--h:${v * 10}%;--d:${i * 14}ms"></i>`).join("")}<span class="y" style="top:0">10</span><span class="y" style="top:50%">5</span><span class="y" style="top:100%">0</span></div>
        <div class="wl-axis"><span>Sep 22</span><span>Oct 6</span><span>Oct 20</span><span>Nov 3</span><span></span></div></div>
      <div class="wl-lab">OFTEN CAME BEFORE WORSE DAYS</div>
      <div class="wl-card wl-pat"><div class="h">${sv("watch")}<span><b>Slept under 6.3 h</b><small>The night before</small></span><span class="wl-tag">Strong</span></div>
        <div class="wl-meter"><span>After</span><i style="--w:94%;--c:linear-gradient(90deg,#E0764C,#F59A72)"></i><b class="num" data-n="94" data-p>94%</b><span>Otherwise</span><i style="--w:27%;--c:#6B6B70"></i><b class="num" data-n="27" data-p>27%</b></div>
        <p>Severe on 15 of 16 days after, against 14 of 52 otherwise. About 3 times as often.</p></div></div>`,
    final(p) { p.innerHTML = this.html(); $(".wl-plot", p).classList.add("go"); $$(".wl-meter i", p).forEach((m) => m.style.setProperty("--k", 1)); },
    async play(p) {
      p.innerHTML = this.html();
      $$(".wl-three .num", p).forEach((n, i) => tick(n, +n.dataset.n, 1000 + i * 200));
      await wait(500); $(".wl-plot", p).classList.add("go"); await wait(1600);
      $$(".wl-meter i", p).forEach((m) => m.style.setProperty("--k", 1));
      $$(".wl-meter .num", p).forEach((n) => { const t0 = performance.now(), to = +n.dataset.n; const st = (t) => { const k = Math.min(1, (t - t0) / 1100); n.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + "%"; if (k < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); });
      await wait(1400);
      // ask about one symptom: the chart redraws for headaches alone
      const hc = $$(".wl-chip", p)[4]; await point(hc); await press(hc); ptr.style.opacity = 0;
      $$(".wl-chip", p).forEach((c) => c.classList.toggle("on", c === hc)); $(".wl-chart b", p).textContent = "Headache";
      const plot = $(".wl-plot", p); plot.classList.remove("go");
      $$("i", plot).forEach((b, i) => { const v = days60[i] >= 6 && i % 3 ? days60[i] - 1 : days60[i] >= 6 ? 0 : Math.max(0, days60[i] - 2); b.style.setProperty("--h", v * 10 + "%"); b.className = v >= 6 ? "s" : ""; });
      const nn = $$(".wl-three .num", p); tick(nn[0], 41, 700, 0, 68); tick(nn[1], 11, 700, 0, 29); tick(nn[2], 4, 700, 0, 13);
      await wait(450); plot.classList.add("go"); await wait(3200);
    },
  };

  const foods = [["Beans and legumes", "15 days eaten", [["Gut symptoms", "w", "Moderate", "12 of 12 days the day after, against 30 of 49 otherwise."], ["Loose stools", "", "No clear link", "2 of 15 days the same day, against 16 of 53 otherwise."]]],
    ["Dairy", "34 days eaten", [["Gut symptoms", "", "No clear link", "23 of 30 days the day after, against 19 of 31 otherwise."], ["Loose stools", "w", "Strong", "16 of 30 days the day after, against 1 of 31 otherwise."], ["Hard stools", "n", "Early signal", "4 of 34 days the same day, against 1 of 34 otherwise."]]],
    ["Spicy", "12 days eaten", [["Gut symptoms", "", "No clear link", "9 of 11 days the day after, against 33 of 50 otherwise."], ["Loose stools", "", "No clear link", "0 of 11 days two days after, against 16 of 49 otherwise."]]]];
  const fcard = ([n, d, rows], delay = 0) => `<div class="wl-card wl-fc" style="animation-delay:${delay}s"><div class="h"><b>${n}</b><small>${d}</small></div>${rows.map(([t, c, tag, p]) => `<div class="wl-fr"><div class="t">${t}<span class="wl-tag ${c}">${tag}</span></div><p>${p}</p></div>`).join("")}</div>`;
  const food = {
    html: (sp) => `<div class="wl-in"><div class="wl-hd"><h2>Food</h2></div>
      <div class="wl-card wl-sus"><div class="wl-lab">YOUR SUSPECTS</div><div class="wl-chips">${["Beans and legumes", "Dairy", "Peanuts", "Tree nuts", "Palm oil", "Red meat", "High fiber", "Low fiber", "Spicy"].map((c, i) => `<span class="wl-chip${i < 2 || (sp && i === 8) ? " on" : ""}">${c}</span>`).join("")}</div></div>
      <div class="wl-two"><div class="c1">${fcard(foods[0], .25)}${sp ? fcard(foods[2]) : ""}</div><div class="c2">${fcard(foods[1], .4)}</div></div></div>`,
    final(p) { p.innerHTML = this.html(true); },
    async play(p) {
      p.innerHTML = this.html(false); await wait(2600);
      const sp = $$(".wl-chip", p)[8]; await point(sp); await press(sp); sp.classList.add("on"); ptr.style.opacity = 0;
      await wait(300); $(".c1", p).insertAdjacentHTML("beforeend", fcard(foods[2])); await wait(700);
      scrollTo("food", $(".c1 .wl-fc:last-child", p)); await wait(3600);
    },
  };

  const labs = [["CRP", "", 4.2, 1, "Nov 20, 2026", "Range 0 to 5", [7.4, 5.6, 4.6, 4.3, 4.2], [0, 5], 9],
    ["Hemoglobin", "g/dL", 14.1, 1, "Nov 17, 2026", "Range 13.5 to 17.5 g/dL", [13.1, 13.3, 13.8, 14.1], [13.5, 17.5], 18.5, 12.5],
    ["Vitamin D", "ng/mL", 36, 0, "Nov 17, 2026", "Range 30 to 100 ng/mL", [24, 28, 33, 36], [30, 100], 110],
    ["Ferritin", "ng/mL", 44, 0, "Nov 17, 2026", "Range 30 to 400 ng/mL", [22, 27, 38, 44], [30, 400], 420]];
  const lcard = ([n, u, v, d, when, rng, pts, [lo, hi], top, bot = 0], i) => {
    const Y = (x) => 100 - (x - bot) / (top - bot) * 100, X = (k) => k / (pts.length - 1) * 100;
    return `<div class="wl-card wl-lc"><div class="h"><b>${n}</b><span class="wl-tag">In range</span></div>
      <div class="v"><b class="num" data-n="${v}" data-d="${d}">${v.toFixed(d)}</b>${u ? `<small>${u}</small>` : ""}<em>${when}</em></div>
      <div class="wl-spark"><div class="band" style="top:${Y(hi)}%;bottom:${100 - Y(lo)}%"></div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pts.map((p, k) => `${X(k)},${Y(p)}`).join(" ")}" fill="none" stroke="#2E9E2E" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>
        ${pts.map((p, k) => `<i class="p${p < lo || p > hi ? " o" : ""}" style="left:${X(k)}%;top:${Y(p)}%;--d:${.2 + k * .3 + i * .12}s"></i>`).join("")}</div><small>${rng}</small></div>`;
  };
  const lab = {
    html: () => `<div class="wl-in"><div class="wl-hd"><h2>Labs</h2></div>
      <div class="wl-act"><span class="wl-dim">5 markers, 18 results</span><span class="wl-btn">${sv("plus")}Add a result</span></div>
      <span class="wl-segc"><span class="on">By marker</span><span>By place</span></span>
      <div class="wl-labs">${labs.map(lcard).join("")}</div></div>`,
    final(p) { p.innerHTML = this.html(); $$(".wl-spark", p).forEach((s) => s.classList.add("go")); },
    async play(p) {
      p.innerHTML = this.html(); await wait(400);
      $$(".wl-spark", p).forEach((s, i) => setTimeout(() => s.classList.add("go"), i * 150));
      $$(".wl-lc .num", p).forEach((n, i) => tick(n, +n.dataset.n, 1200 + i * 120, +n.dataset.d));
      await wait(3200);
      await point($(".wl-labs .wl-lc", p), .5, .55); ptr.style.opacity = 0; await wait(2200);
    },
  };

  const periods = {
    14: { rng: "November 6, 2026 to November 20, 2026", four: [14, 9, 6, 4], rows: [["Bloating", 6, "Moderate", "Severe"], ["Fatigue", 5, "Moderate", "Severe"], ["Joint pain", 4, "Moderate", "Severe"], ["Headache", 4, "Moderate", "Severe"], ["Burning", 1, "Moderate", "Moderate"], ["Abdominal pain", 1, "Light", "Moderate"]],
      bm: "Recorded on 14 days: 19 bowel movements, 1.4 a day on average. Loose (type 6 or 7): 7. Hard (type 1 or 2): 1.", types: [0, 1, 5, 4, 2, 5, 2] },
    30: { rng: "October 21, 2026 to November 20, 2026", four: [29, 20, 7, 10], rows: [["Bloating", 12, "Moderate", "Severe"], ["Fatigue", 12, "Moderate", "Severe"], ["Joint pain", 10, "Moderate", "Severe"], ["Headache", 7, "Moderate", "Severe"], ["Burning", 3, "Moderate", "Moderate"], ["Abdominal pain", 2, "Light", "Moderate"], ["Stomach pain", 1, "Moderate", "Moderate"]],
      bm: "Recorded on 29 days: 40 bowel movements, 1.4 a day on average. Loose (type 6 or 7): 13. Hard (type 1 or 2): 3.", types: [1, 2, 11, 9, 4, 9, 4] },
  };
  const table = (rows, fresh = 0) => `<span class="th">Symptom</span><span class="th">Days</span><span class="th">Average</span><span class="th">Worst</span>` +
    rows.map(([s, d, a, w], i) => { const c = i >= fresh && fresh ? ' class="nw"' : ""; return `<span${c}>${s}</span><span class="num${c ? " nw" : ""}">${d}</span><span${c}>${a}</span><span class="${w === "Severe" ? "wl-wm" : ""}${c ? " nw" : ""}">${w}</span>`; }).join("");
  const summary = {
    html: (d) => { const P = periods[d]; return `<div class="wl-in"><div class="wl-hd"><h2>Visit summary</h2></div>
      <div class="wl-act"><span class="wl-per"><span>Period</span><span class="wl-segc"><span${d === 14 ? ' class="on"' : ""}>2 weeks</span><span${d === 30 ? ' class="on"' : ""}>30 days</span><span>90 days</span><span>6 months</span></span></span>
        <span class="wl-per"><span class="wl-btn">${sv("pdf")}Save as PDF</span><span class="wl-btn">${sv("vault")}Save to vault</span></span></div>
      <div class="wl-card wl-doc"><h3>Visit summary</h3><div class="rng">${P.rng}</div>
        <div class="wl-four">${["days logged", "severe days", "symptoms", "lab results"].map((t, i) => `<div><b class="num">${P.four[i]}</b><small>${t}</small></div>`).join("")}</div>
        <h4>Symptoms</h4><div class="wl-tbl">${table(P.rows)}</div>
        <h4>Bowel movements</h4><p class="bm">${P.bm}</p>
        <div class="wl-types">${P.types.map((n, i) => `<div><b class="num">${n}</b>${bristol(i + 1, "#8E8E93")}Type ${i + 1}</div>`).join("")}</div></div></div>`; },
    final(p) { p.innerHTML = this.html(30); },
    async play(p) {
      p.innerHTML = this.html(14); await wait(2200);
      const seg = $$(".wl-segc span", p), A = periods[14], B = periods[30];
      await point(seg[1]); await press(seg[1]); ptr.style.opacity = 0;
      seg.forEach((s, i) => s.classList.toggle("on", i === 1));
      $(".rng", p).textContent = B.rng;
      $$(".wl-four .num", p).forEach((n, i) => tick(n, B.four[i], 900, 0, A.four[i]));
      $(".wl-tbl", p).innerHTML = table(B.rows, 6);
      $$(".wl-tbl .num", p).forEach((n, i) => i < 6 && tick(n, B.rows[i][1], 900, 0, A.rows[i][1]));
      $(".bm", p).textContent = B.bm; $$(".wl-types .num", p).forEach((n, i) => tick(n, B.types[i], 900, 0, A.types[i]));
      await wait(1800); scrollTo("summary", $(".wl-types", p)); await wait(3600);
    },
  };
  const S = { today, insights, food, labs: lab, summary };

  // ---------- the loop ----------
  const show = (k) => {
    $$(".wl-nav", wl).forEach((n) => n.classList.toggle("on", n.dataset.k === k));
    $$(".wl-pg", wl).forEach((p) => p.classList.toggle("on", p.dataset.k === k));
  };
  const jump = (k) => { next = Math.max(0, K.indexOf(k)); gen++; if (still) { show(k); S[k].final(pg(k)); onScene?.(k); } };
  const ctl = { jump, set onScene(f) { onScene = f; } };
  if (still) { show("insights"); S.insights.final(pg("insights")); return ctl; }
  ptr.style.translate = "60cqw 70cqh";
  let prev = null, jumped = false;
  (async () => {
    for (;;) {
      const k = K[next]; next = (next + 1) % K.length;
      try {
        if (prev && prev !== k && !jumped && $(`.wl-nav[data-k="${k}"]`, wl).offsetParent) { const n = $(`.wl-nav[data-k="${k}"]`, wl); await point(n, .3); n.classList.add("press"); await wait(160); n.classList.remove("press"); ptr.style.opacity = 0; }
        jumped = false; prev = k; show(k); onScene?.(k);
        await S[k].play(pg(k));
      } catch (e) { if (e === "gone") return; jumped = true; ptr.style.opacity = 0; }
    }
  })();
  return ctl;
  };

  (window.GlyphNight.apps ||= {}).well = mount;

  // ---------- on /well: the window takes the Mac screens' place; the iPhone screens stay as they are ----------
  if (document.body.dataset.page !== "well") return;
  const fill = $(".right .fill"), tabs = $("#tabs");
  if (!fill || !tabs) return;
  document.head.append(Object.assign(document.createElement("style"), { textContent: `
    .right .fill.wl-mac>figure{display:none!important}.right .fill:not(.wl-mac)>.live{display:none}
    .right .fill>.live{position:absolute;inset:0}.right .fill{position:relative}
    #tabs button[aria-selected=true]::after{animation-duration:var(--wl-d,8s)!important;animation-play-state:running!important}` }));
  const box = fill.appendChild(Object.assign(document.createElement("div"), { className: "live" }));
  fill.classList.add("wl-mac");
  const dur = { today: 15, insights: 12, food: 10, labs: 9, summary: 11 };
  const mark = (k) => {
    if (!fill.classList.contains("wl-mac")) return;
    for (const b of tabs.querySelectorAll("button")) {
      if (b.dataset.d !== "mac") continue;
      b.setAttribute("aria-selected", "false");
      if (b.dataset.k === k) { b.style.setProperty("--wl-d", dur[k] + "s"); void b.offsetWidth; b.setAttribute("aria-selected", "true"); }
    }
  };
  let cur = "today";
  const ctl = mount(box); ctl.onScene = (k) => { cur = k; mark(k); };
  // The page's own switcher rotates Mac and iPhone every six seconds; the window plays the Mac now, so it rotates no more.
  const stop = () => { try { clearTimeout(vt); } catch {} }; // eslint-disable-line no-undef
  stop();
  const orig = window.view;
  if (typeof orig === "function") window.view = (n) => {
    orig(n); stop();
    const v = $$(".right .fill>figure")[n], mac = v?.dataset.d === "mac";
    fill.classList.toggle("wl-mac", mac);
    if (mac) mark(cur);
  };
  // A Mac tab picks its scene in the window.
  tabs.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b || b.dataset.d !== "mac") return;
    e.stopImmediatePropagation(); fill.classList.add("wl-mac"); ctl.jump(b.dataset.k); cur = b.dataset.k; mark(b.dataset.k);
  }, true);
  mark(still ? "insights" : "today");
})();
