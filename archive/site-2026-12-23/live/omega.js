// /omega: Glyph Omega's Mac window, playing itself. Drawn from the app's own views (Sources/GlyphOmega/Views.swift,
// Review.swift): the sidebar (Today, Chat with Omega, Horizons, Mission, Goals by area, Review, Tags), Today on its
// night sky, Mission, Goals, one goal open beside the list, and the weekly review. Made-up goals only.
// Scenes: Today (the north star, the focus as orbits, the next move ticked), Mission (a value added), Goals (the
// areas fill in, a goal is opened), A goal (progress moved, a next action added), Review (one goal reviewed).
(() => {
  const { $, $$, sleep, still, I, player } = window.GlyphNight;
  const css = `
.om{position:absolute;inset:0;display:grid;grid-template-columns:22.5% minmax(0,1fr);grid-template-rows:minmax(0,1fr);font-size:1.42cqw;line-height:1.35;color:#F2F2F4;text-align:left;
  font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",sans-serif;background:#1C1C1E;-webkit-font-smoothing:antialiased}
.om svg{display:block}
.om .sf{font-family:ui-serif,"New York",Georgia,serif}
.om-side{position:relative;z-index:2;display:flex;flex-direction:column;min-height:0;padding:1em .75em 0;background:linear-gradient(#29292C,#232325);border-right:1px solid rgba(255,255,255,.07);box-shadow:1px 0 24px rgba(0,0,0,.25)}
.om-dots{display:flex;gap:.45em;margin:0 0 1.1em .25em}.om-dots i{width:.8em;height:.8em;border-radius:50%;background:#FF5F57;box-shadow:inset 0 0 0 1px rgba(0,0,0,.2)}
.om-dots i:nth-child(2){background:#FEBC2E}.om-dots i:nth-child(3){background:#28C840}
.om-brand{display:flex;align-items:center;gap:.6em;padding:0 .25em;font-weight:700;font-size:1.12em}
.om-brand img{width:1.65em;height:1.65em;border-radius:.42em;box-shadow:0 2px 8px rgba(0,128,0,.4)}
.om-brand .ic{margin-left:auto;color:#A0A3A0}.om-brand .ic svg{width:1.05em;height:1.05em}
.om-srch{display:flex;align-items:center;gap:.5em;margin:.8em 0 .6em;padding:.5em .8em;border-radius:.65em;background:rgba(255,255,255,.07);color:#8E918E;font-size:.94em}.om-srch svg{width:1em;height:1em}
.om-nav{flex:1;min-height:0;display:flex;flex-direction:column;gap:.08em}
.om-it{display:flex;align-items:center;gap:.7em;min-height:2.15em;padding:0 .7em;border-radius:.5em;color:#E6E7E6;transition:background .35s,color .35s}
.om-it svg{flex:none;width:1.15em;height:1.15em;color:#9A9D9A;transition:color .35s}
.om-it span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.om-it em{font-style:normal;font-size:.86em;color:#8E918E;font-variant-numeric:tabular-nums}
.om-it.on{background:rgba(0,128,0,.2);font-weight:600;color:#fff}.om-it.on svg{color:#4DD96B}
.om-it.dim{color:#9A9D9A;font-size:.96em}
.om-dm{display:block;margin-left:1.3em;padding:.38em .7em .42em;border-radius:.5em;transition:background .35s}
.om-dm>div{display:flex;align-items:center;gap:.6em}.om-dm span{flex:1}.om-dm em{font-style:normal;font-size:.86em;color:#8E918E}
.om-dm.on{background:rgba(0,128,0,.2);font-weight:600}
.om-bar{position:relative;height:.2em;margin-top:.38em;border-radius:1em;background:rgba(255,255,255,.1);overflow:hidden}
.om-bar i{position:absolute;inset:0 auto 0 0;width:calc(var(--p,0) * 1%);border-radius:inherit;background:linear-gradient(90deg,#1F9F2F,#4DD96B);transition:width 1.1s cubic-bezier(.22,1,.36,1)}
.om-tile{flex:none;display:grid;place-items:center;width:1.45em;height:1.45em;border-radius:.4em;background:linear-gradient(170deg,color-mix(in srgb,var(--t) 82%,#fff),var(--t));color:#fff}
.om-tile svg{width:62%;height:62%}
.om-foot{display:flex;align-items:center;gap:.5em;padding:.6em .2em .75em;border-top:1px solid rgba(255,255,255,.07);color:#A3A7A3;font-size:.86em}
.om-foot span{flex:1;display:flex;align-items:center;gap:.45em}.om-foot .gd{width:.55em;height:.55em;border-radius:50%;background:#3DD13D;box-shadow:0 0 .6em #3DD13D}
.om-foot svg{width:1.15em;height:1.15em}
.om-main{position:relative;min-width:0;overflow:hidden;background:#1E1E20}
.om-pg{position:absolute;inset:0;overflow:hidden;animation:ompg .55s cubic-bezier(.16,1,.3,1) both}
.om-pg.out{animation:ompgo .3s ease-in both}
@keyframes ompg{from{opacity:0;translate:0 1.2em}}
@keyframes ompgo{to{opacity:0;translate:0 -.6em}}
.om-sc{padding:2.4em 3.2em 3em;transition:translate 1.1s cubic-bezier(.45,0,.2,1)}
.om-h1{margin:0 0 .75em;font-size:2.3em;font-weight:800;letter-spacing:-.01em}
.om-k{font-size:.8em;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#8E918E}
.om-sh{margin:1.5em 0 .6em;font-size:1.2em;font-weight:700}
.om-card{border-radius:.9em;background:#262628;border:1px solid rgba(255,255,255,.08);box-shadow:0 .5em 1.6em rgba(0,0,0,.25)}
.om .in{animation:lvin .5s cubic-bezier(.16,1,.3,1) both}
.om-ptr{position:absolute;z-index:9;left:0;top:0;width:1.7em;height:1.7em;opacity:0;transition:translate .9s cubic-bezier(.45,0,.2,1),opacity .3s;filter:drop-shadow(0 2px 3px rgba(0,0,0,.55));pointer-events:none}
.om-ptr.drag{transition:translate .9s cubic-bezier(.4,0,.2,1),opacity .3s}
.om .press{scale:.93;transition:scale .12s}
.om-caret::after{content:"";display:inline-block;width:1px;height:1em;margin-left:1px;vertical-align:-.15em;background:#4DD96B;animation:blink 1s steps(1) infinite}
.om-add{display:flex;align-items:center;gap:.6em;padding:.55em .8em;color:#8E918E;border-radius:.6em;transition:background .3s,color .3s}
.om-add svg{width:1em;height:1em}
.om-add.typing{background:rgba(255,255,255,.06);color:#F2F2F4;box-shadow:inset 0 0 0 1px rgba(77,217,107,.45)}
/* Today, on the night sky */
.om-sky{position:absolute;inset:0;width:100%;height:100%}
.om-today{position:relative}
.om-day{display:flex;align-items:flex-end;justify-content:space-between}
.om-day small{display:block;font-size:1em;font-weight:500;color:rgba(255,255,255,.6)}
.om-day b{display:block;margin-top:.15em;font-size:2.15em;font-weight:800;letter-spacing:-.01em}
.om-arc{width:8.4em;height:4.4em;overflow:visible}
.om-ns{margin-top:1.9em}
.om-ns .k{display:flex;align-items:center;gap:.5em;font-size:1.08em;font-weight:600;color:rgba(255,255,255,.75)}
.om-star{width:1.05em;height:1.05em;color:#4DD96B;filter:drop-shadow(0 0 .35em rgba(77,217,107,.9))}
.om-ns .t{margin-top:.25em;min-height:1.25em;font-size:3.05em;font-weight:500;white-space:nowrap;background:linear-gradient(#fff,#D1D1D1);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 .5em rgba(77,217,107,.28))}
.om-glass{position:relative;border-radius:1.1em;background:rgba(255,255,255,.045);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.11);box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 1em 2.4em rgba(0,0,0,.3)}
.om-glass.glow{border-color:rgba(77,217,107,.75);box-shadow:0 0 1.6em rgba(77,217,107,.32),inset 0 0 1.2em rgba(77,217,107,.06)}
.om-two{display:grid;grid-template-columns:1fr 1fr;gap:1em;margin-top:1.9em}
.om-two .om-glass{padding:1.05em 1.2em 1.2em}
.om-two b{display:block;font-size:1.1em;font-weight:600;color:#4DD96B}
.om-two p{margin:.4em 0 0;font-size:1.02em;line-height:1.45;color:rgba(255,255,255,.85)}
.om-fh{display:flex;align-items:baseline;gap:.6em;margin:1.9em 0 .9em}
.om-fh b{font-size:1.25em;font-weight:600}.om-fh small{color:rgba(255,255,255,.5)}
.om-fh .ng{margin-left:auto;display:flex;align-items:center;gap:.35em;padding:.3em .85em;border-radius:99em;background:rgba(77,217,107,.16);border:1px solid rgba(77,217,107,.5);color:#4DD96B;font-size:.88em;font-weight:600}.om-fh .ng svg{width:.9em;height:.9em}
.om-orbits{display:grid;grid-template-columns:repeat(3,1fr);gap:1em}
.om-orb{padding:1.05em 1.1em 1.1em}
.om-ring{position:relative;width:4.9em;height:4.9em}
.om-ring svg{width:100%;height:100%;rotate:-90deg;overflow:visible}
.om-ring circle{fill:none;stroke-width:3.4}
.om-ring .tr{stroke:rgba(255,255,255,.08)}
.om-ring .pr{stroke:var(--omg,#4DD96B);stroke-linecap:round;stroke-dasharray:0 100;transition:stroke-dasharray 1.4s cubic-bezier(.22,1,.36,1);filter:drop-shadow(0 0 .2em rgba(77,217,107,.7))}
.om-ring b{position:absolute;inset:0;display:grid;place-items:center;font:600 1.12em ui-rounded,-apple-system,sans-serif;font-variant-numeric:tabular-nums}
.om-orb p{margin:.75em 0 .3em;font-size:.98em;font-weight:500;line-height:1.3}
.om-orb small{display:flex;align-items:center;gap:.4em;color:rgba(255,255,255,.5);font-size:.84em}.om-orb small .om-tile{width:1.15em;height:1.15em}
.om-next{display:flex;align-items:center;gap:.8em;padding:.75em 1em}
.om-chk{flex:none;display:grid;place-items:center;width:1.3em;height:1.3em;border-radius:50%;border:1.5px solid rgba(255,255,255,.45);color:transparent;transition:background .3s,border-color .3s,color .3s,scale .2s}
.om-chk svg{width:.85em;height:.85em}
.om-chk.on{background:#1FA531;border-color:#1FA531;color:#fff}
.om-next span{flex:1;min-width:0}.om-next b{display:block;font-weight:500}
.om-next small{display:flex;align-items:center;gap:.4em;color:rgba(255,255,255,.55);font-size:.86em}.om-next small .om-tile{width:1.1em;height:1.1em}
.om-next.done b{color:rgba(255,255,255,.45);text-decoration:line-through}
.om-chip{flex:none;display:inline-flex;align-items:center;gap:.35em;padding:.25em .65em;border-radius:99em;background:rgba(255,255,255,.07);color:#C9CBC9;font-size:.84em;white-space:nowrap}
.om-chip svg{width:.95em;height:.95em}
.om-chip.warn{background:rgba(242,128,58,.14);color:#F2803A}
/* Mission */
.om-purp{padding:1.3em 1.5em;border-radius:1.1em;background:linear-gradient(135deg,rgba(0,128,0,.2),rgba(0,128,0,.05));border:1px solid rgba(0,160,0,.22)}
.om-purp .t{margin-top:.35em;font-size:1.75em;font-weight:500}
.om-lines .ln{display:flex;align-items:center;gap:.8em;padding:.62em 1em;font-size:1.02em}
.om-lines .ln+.ln{border-top:1px solid rgba(255,255,255,.07)}
.om-lines .ln svg{flex:none;width:1em;height:1em;color:#4DD96B}
.om-vals{display:flex;flex-wrap:wrap;gap:.5em}
.om-val{display:inline-flex;align-items:center;gap:.5em;padding:.48em .95em;border-radius:99em;background:#2A2A2C;border:1px solid rgba(255,255,255,.1);font-size:.98em}
.om-val i{font:700 .78em ui-rounded,-apple-system,sans-serif;font-style:normal;color:#4DD96B}
.om-val.prop{opacity:.6}
.om-val.pop{animation:ompop .5s cubic-bezier(.34,1.7,.5,1) both}
@keyframes ompop{from{opacity:0;scale:.6}}
.om-amb{display:grid;grid-template-columns:1fr 1fr;gap:.8em}
.om-amb .om-card{display:flex;align-items:flex-start;gap:.8em;padding:.9em 1em}
.om-amb .om-card b{display:block;font-weight:600}.om-amb small{display:block;margin-top:.2em;color:#9A9D9A}
.om-amb .done b{text-decoration:line-through;color:#9A9D9A}
.om-objs{display:grid;grid-template-columns:repeat(3,1fr);gap:.9em}
.om-obj{padding:1em 1.1em}
.om-obj .n{font:600 1.9em ui-rounded,-apple-system,sans-serif;font-variant-numeric:tabular-nums}
.om-obj .om-bar{height:.3em;margin:.5em 0 .7em}
.om-obj b{display:block;font-weight:500}.om-obj small{display:block;margin-top:.15em;color:#9A9D9A;font-size:.86em}
/* Goals */
.om-tools{display:flex;align-items:center;gap:1em;margin-bottom:1.3em}
.om-seg{display:flex;padding:.15em;border-radius:.55em;background:rgba(255,255,255,.08);font-size:.94em}
.om-seg span{padding:.3em .95em;border-radius:.42em;color:#D8DAD8;transition:background .3s,color .3s}
.om-seg span.on{background:#1FA531;color:#fff;font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.3)}
.om-filter{margin-left:auto;display:flex;align-items:center;gap:.5em;width:13em;padding:.42em .8em;border-radius:.55em;background:rgba(255,255,255,.07);color:#8E918E;font-size:.94em}.om-filter svg{width:1em;height:1em}
.om-grp{margin-bottom:.95em;overflow:hidden}
.om-gh{display:flex;align-items:center;gap:.65em;padding:.6em 1em;background:rgba(255,255,255,.035);border-bottom:1px solid rgba(255,255,255,.07);font-size:.94em}
.om-gh b{font-weight:600}.om-gh em{font-style:normal;color:#8E918E}
.om-gh .om-bar{width:5.5em;margin:0;height:.26em}
.om-row{position:relative;display:flex;align-items:center;gap:.8em;padding:.62em 1em;transition:background .3s}
.om-row+.om-row{border-top:1px solid rgba(255,255,255,.06)}
.om-row.hov{background:rgba(255,255,255,.05)}.om-row.sel{background:rgba(0,128,0,.16)}
.om-row .chs{flex:1 1 0;min-width:0;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:.4em;height:1.75em;overflow:hidden}
.om-row .ttl{flex:0 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.om-row .om-bar{flex:none;width:3.6em;margin:0;height:.24em}
.om-row .pc{flex:none;width:2.6em;text-align:right;color:#9A9D9A;font-size:.88em;font-variant-numeric:tabular-nums}
.om-pr{flex:none;width:1.25em;height:1.25em}
.om-pr svg{width:100%;height:100%;rotate:-90deg}
.om-pr circle{fill:none;stroke-width:3.6}.om-pr .tr{stroke:rgba(255,255,255,.14)}.om-pr .pr{stroke:#3DD13D;stroke-linecap:round;transition:stroke-dasharray 1.1s cubic-bezier(.22,1,.36,1)}
.om-split .om-row .om-chip:not(.warn){display:none}
.om-split .om-row .chs{flex:none}.om-split .om-row .ttl{flex:1 1 auto}
.om-split .om-sc{padding-right:1.4em}
/* A goal: the panel beside the list */
.om-list{position:absolute;inset:0 0 0 0;transition:right .7s cubic-bezier(.16,1,.3,1)}
.om-split .om-list{right:43%}
.om-det{position:absolute;top:0;bottom:0;right:0;width:43%;padding:1.3em 1.4em 1.2em;background:#232325;border-left:1px solid rgba(255,255,255,.08);box-shadow:-1em 0 3em rgba(0,0,0,.35);translate:105% 0;transition:translate .7s cubic-bezier(.16,1,.3,1);display:flex;flex-direction:column;gap:.75em}
.om-split .om-det{translate:0 0}
.om-det .hd{display:flex;align-items:center;gap:.55em}.om-det .hd .om-tile{width:1.25em;height:1.25em}
.om-det .hd svg.x{margin-left:auto;width:1em;height:1em;color:#8E918E}
.om-det h3{margin:.1em 0 0;font-size:1.42em;font-weight:700;line-height:1.2}
.om-props .p{display:flex;align-items:center;gap:.65em;min-height:2.35em;padding:0 .9em;font-size:.94em}
.om-props .p+.p{border-top:1px solid rgba(255,255,255,.07)}
.om-props .p>svg{flex:none;width:1.05em;height:1.05em;color:#9A9D9A}
.om-props .p>span{flex:1;color:#C9CBC9}
.om-props .v{color:#E6E7E6;font-variant-numeric:tabular-nums}.om-props .g{color:#4DD96B}
.om-sl{position:relative;width:7.5em;height:1.3em}
.om-sl::before{content:"";position:absolute;left:0;right:0;top:50%;height:.26em;margin-top:-.13em;border-radius:1em;background:rgba(255,255,255,.14)}
.om-sl i{position:absolute;left:0;top:50%;height:.26em;margin-top:-.13em;width:calc(var(--v) * 1%);border-radius:1em;background:#1FA531;transition:width .9s cubic-bezier(.4,0,.2,1)}
.om-sl b{position:absolute;top:50%;left:calc(var(--v) * 1%);width:1.1em;height:1.1em;margin:-.55em 0 0 -.55em;border-radius:50%;background:#F2F2F4;box-shadow:0 1px 4px rgba(0,0,0,.5);transition:left .9s cubic-bezier(.4,0,.2,1)}
.om-qk{display:flex;justify-content:space-around;font-size:.86em;color:#8E918E}.om-qk span{transition:color .3s}.om-qk .on{color:#4DD96B;font-weight:600}
.om-why{margin-top:.45em;padding:.7em .9em;border-radius:.7em;background:#2A2A2C;font-size:1em}
.om-acts .a{display:flex;align-items:center;gap:.65em;padding:.55em .9em;font-size:.94em}
.om-acts .a+.a{border-top:1px solid rgba(255,255,255,.07)}
.om-acts .a .om-chk{width:1.15em;height:1.15em}
.om-acts .a small{display:block;color:#8E918E;font-size:.82em}
.om-acts .a.done span{color:#8E918E;text-decoration:line-through}
.om-acts .om-add{margin:.15em;padding:.45em .75em;font-size:.94em}
.om-btns{display:flex;justify-content:space-between;align-items:center;margin-top:auto}
.om-btn{display:inline-flex;align-items:center;padding:.38em 1em;border-radius:.5em;background:#1FA531;color:#fff;font-weight:600;font-size:.94em;box-shadow:0 1px 0 rgba(255,255,255,.2) inset,0 .3em .8em rgba(0,128,0,.3)}
.om-btn.q{background:none;box-shadow:none;color:#4DD96B;font-weight:500}
/* Review */
.om-segs{display:flex;gap:.4em}.om-segs i{flex:1;height:.26em;border-radius:1em;background:rgba(255,255,255,.1);transition:background .5s}
.om-segs i.cur{background:rgba(31,165,49,.5)}.om-segs i.ok{background:#1FA531}
.om-of{margin:.7em 0 1em;color:#9A9D9A;font-size:.94em}
.om-rv{position:relative;display:grid}
.om-rc{grid-area:1/1;align-self:start;padding:1.3em 1.5em 1.4em;transition:translate .6s cubic-bezier(.65,0,.35,1),opacity .5s}
.om-rc.gone{translate:-110% 0;opacity:0}.om-rc.come{translate:110% 0;opacity:0}
.om-rc h3{margin:.25em 0 .3em;font-size:1.6em;font-weight:800}
.om-meta{display:flex;gap:1.2em;color:#9A9D9A;font-size:.92em}.om-meta span{display:flex;align-items:center;gap:.4em}.om-meta svg{width:1em;height:1em}
.om-rc h4{margin:1.15em 0 .45em;font-size:1.02em;font-weight:700;display:flex;justify-content:space-between;align-items:baseline}
.om-rc h4 b{font:600 1.25em ui-rounded,-apple-system,sans-serif;font-variant-numeric:tabular-nums}
.om-rc .om-sl{width:100%}
.om-rc .om-seg{display:inline-flex}
.om-warn{display:flex;align-items:center;gap:.5em;color:#F2803A;font-size:.96em;transition:opacity .4s}.om-warn svg{width:1.05em;height:1.05em}
.om-rc .om-acts .a{padding:.4em 0}
.om-note{margin-top:.9em;padding:.65em .85em;border-radius:.55em;background:rgba(255,255,255,.04);color:#8E918E;font-size:.96em;min-height:1.35em}
.om-note.typing{color:#F2F2F4;background:rgba(31,165,49,.14)}
.om-rf{display:flex;justify-content:space-between;margin-top:1.1em}
/* Small windows (the 1024px page, the home stage): bigger type, fewer things, never smaller text. */
@container (max-width:620px){
  .om{font-size:2.1cqw;grid-template-columns:27% minmax(0,1fr)}
  .om-side{padding:.8em .5em 0}
  .om-dots{margin:0 0 .8em .2em}
  .om-brand{font-size:1em;gap:.45em;padding:0}.om-brand .ic{display:none}
  .om-srch,.om-it[data-p=chat],.om-it[data-p=horizons],.om-it[data-p=tags],.om-it.dim{display:none}
  .om-nav{margin-top:.7em}
  .om-it{min-height:1.95em;padding:0 .5em;gap:.5em}
  .om-it em,.om-dm em{font-size:.9em}
  .om-dm{margin-left:.8em;padding:.28em .5em .32em}
  .om-foot{font-size:.88em;padding:.5em .2em .6em}.om-foot>svg{display:none}
  .om-sc{padding:1.3em 1.4em 2em}
  .om-h1{font-size:1.8em;margin-bottom:.5em}
  .om-k{font-size:.86em}
  .om-sh{margin:1.1em 0 .5em;font-size:1.1em}
  .om-day small{font-size:.95em}.om-day b{font-size:1.6em}
  .om-arc{width:6em;height:3.1em}
  .om-ns{margin-top:1.1em}.om-ns .k{font-size:1em}.om-ns .t{font-size:2.1em}
  .om-two{margin-top:1.1em;gap:.7em}.om-two .om-glass{padding:.7em .8em .8em}.om-two b{font-size:1em}.om-two p{font-size:.95em}
  .om-fh{margin:1.2em 0 .6em}.om-fh b{font-size:1.1em}.om-fh small,.om-fh .ng{font-size:.9em}
  .om-orbits{gap:.6em}.om-orb{padding:.7em .75em .75em}.om-ring{width:3.6em;height:3.6em}.om-ring b{font-size:1em}
  .om-orb p{font-size:.92em;margin:.5em 0 .25em}.om-orb small{font-size:.88em}.om-orb .du{display:none}
  .om-next{padding:.6em .8em}.om-next small{font-size:.88em}
  .om-chip{font-size:.88em}
  .om-purp{padding:.9em 1.1em}.om-purp .t{font-size:1.4em}
  .om-lines .ln{padding:.5em .8em;font-size:.95em}
  .om-val{font-size:.95em;padding:.4em .8em}.om-val i{font-size:.9em}
  .om-amb .om-card{padding:.65em .8em;gap:.6em}.om-amb small{font-size:.9em}
  .om-objs{gap:.6em}.om-obj{padding:.75em .8em}.om-obj .n{font-size:1.5em}.om-obj small{font-size:.88em}.om-obj small+small{display:none}
  .om-tools{margin-bottom:.9em;gap:.7em}.om-filter{width:7em}
  .om-grp{margin-bottom:.7em}.om-gh{padding:.5em .8em}.om-gh .om-bar{width:3.5em}
  .om-row{padding:.55em .8em;gap:.6em}.om-row .chs .om-chip:not(.warn),.om-row .om-bar{display:none}.om-row .pc{font-size:.92em}
  .om-split .om-list{right:64%}.om-split .om-row .chs,.om-split .om-row .pc,.om-split .om-gh .om-bar,.om-split .om-gh .gp,.om-split .om-tools{display:none}
  .om-split .om-sc{padding:1.3em .8em 2em 1em}.om-split .om-h1{font-size:1.5em}
  .om-det{width:64%;padding:.9em 1em;gap:.55em}
  .om-det h3{font-size:1.2em}
  .om-props .p{min-height:2em;padding:0 .75em}.om-props .p.obj,.om-qk,.om-det .whyb{display:none}
  .om-sl{width:6em}
  .om-acts .a{padding:.45em .75em}.om-acts .a small{font-size:.88em}
  .om-rc{padding:.9em 1.1em 1em}.om-rc h3{font-size:1.3em}.om-of{margin:.5em 0 .7em}
  .om-meta{font-size:.9em}.om-rc h4{margin:.8em 0 .35em}.om-note{margin-top:.6em}
  .om-rf{margin-top:.8em}
}
`;
  const P = {
    search: "M11 18a7 7 0 100-14 7 7 0 000 14M21 21l-5-5",
    gear: "M12 15a3 3 0 100-6 3 3 0 000 6M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z",
    sun: "M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
    chat: "M8 10h8M8 14h5M21 15a2 2 0 01-2 2H8l-5 4V6a2 2 0 012-2h14a2 2 0 012 2z",
    cal: "M4 6h16v15H4zM4 10h16M8 3v4M16 3v4",
    horizon: "M2 18h20M6 22h12M7 18a5 5 0 0110 0M12 7v3M4.6 11.6l1.6 1.4M19.4 11.6l-1.6 1.4",
    target: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 7a5 5 0 100 10 5 5 0 000-10zM12 11a1 1 0 100 2 1 1 0 000-2z",
    review: "M11 6h10M11 12h10M11 18h10M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17",
    tag: "M4 9h16M4 15h16M10 3L8 21M16 3l-2 18",
    plus: "M12 5v14M5 12h14",
    phone: "M7 2h10v20H7zM11 18h2",
    flag: "M5 22V4M5 4h12l-2.5 4L17 12H5",
    next: "M5 4v7a3 3 0 003 3h12M16 10l4 4-4 4",
    warn: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 8v5M12 16h.01",
    clock: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2",
    bars: "M6 20v-6M12 20V6M18 20v-9",
    status: "M12 3a9 9 0 100 18 9 9 0 000-18z",
    scope: "M12 4a8 8 0 100 16 8 8 0 000-16zM12 1v5M12 18v5M1 12h5M18 12h5",
    x: "M6 6l12 12M18 6L6 18",
    check: "M5 12.5l4.5 4.5L19 7",
  };
  const star = '<svg class="om-star" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.5l2.4 7.6 7.6 2.9-7.6 2.9L12 22.5l-2.4-7.6L2 12l7.6-2.9z"/></svg>';
  // Each area of life: its tint and symbol, as DomainLook draws them.
  const D = {
    general: ["#7C83FF", '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg>', "General"],
    health: ["#CC785C", '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-8.5-5.2-8.5-11.2A4.8 4.8 0 0112 6.6a4.8 4.8 0 018.5 3.2C20.5 15.8 12 21 12 21z"/></svg>', "Health"],
    learning: ["#3FA6A0", '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 5.5C6 4.5 9 4.6 11.2 6.4V20C9 18.4 6 18.3 3 19.2zM12.8 6.4C15 4.6 18 4.5 21 5.5v13.7c-3-.9-6-.8-8.2.8z"/></svg>', "Learning"],
    money: ["#6B8E23", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18l5-6 4 3 7-8"/></svg>', "Money"],
  };
  const tile = (d) => `<i class="om-tile" style="--t:${D[d][0]}">${D[d][1]}</i>`;
  const ic = (p, w) => I(P[p], w);
  const bar = (p) => `<div class="om-bar" style="--p:${p}"><i></i></div>`;
  const ring = (p) => `<i class="om-pr"><svg viewBox="0 0 40 40"><circle class="tr" cx="20" cy="20" r="15.9"/><circle class="pr" cx="20" cy="20" r="15.9" stroke-dasharray="${p} 100" pathLength="100"/></svg></i>`;
  const chk = (on) => `<i class="om-chk${on ? " on" : ""}">${ic("check", 3)}</i>`;
  const add = (t) => `<div class="om-add">${ic("plus")}<span>${t}</span></div>`;
  // The goals, made up, by area.
  const G = [
    ["general", "General", [["Plan the year in December", null, "Dec 15", 0]]],
    ["health", "Health", [["Run a half marathon in under two hours", "Book a physical", "May 1, 2027", 40], ["Sleep seven hours most nights", "Phone off at 10pm", null, 60]]],
    ["learning", "Learning", [["Read twelve books by the end of December", "Pick the next book tonight", "Dec 31", 25]]],
    ["money", "Money", [["Six months of savings", "Move $500 to savings on payday", "Dec 31", 75], ["Pay off the car", null, null, 40]]],
  ];
  const avg = (gs) => Math.round(gs.reduce((t, g) => t + g[3], 0) / gs.length);

  const mount = (host, hooks = {}) => {
    if (!document.getElementById("live-omega")) document.head.insertAdjacentHTML("beforeend", `<style id="live-omega">${css}</style>`);
    const live = host.classList.contains("live") ? host : host.appendChild(Object.assign(document.createElement("div"), { className: "live" }));
    if (live !== host) live.style.cssText = "position:absolute;inset:0";
    const side = `<div class="om-side"><div class="om-dots"><i></i><i></i><i></i></div>
      <div class="om-brand"><img src="/family/omega-tile.svg" alt="">Glyph Omega<i class="ic">${ic("gear")}</i></div>
      <div class="om-srch">${ic("search")}Search your goals</div>
      <div class="om-nav">
        <div class="om-it" data-p="today">${ic("sun")}<span>Today</span></div>
        <div class="om-it" data-p="chat">${ic("chat")}<span>Chat with Omega</span></div>
        <div class="om-it" data-p="horizons">${ic("cal")}<span>Horizons</span><em>3</em></div>
        <div class="om-it" data-p="mission">${ic("horizon")}<span>Mission</span></div>
        <div class="om-it" data-p="goals">${ic("target")}<span>Goals</span><em>6</em></div>
        ${G.map(([d, n, gs]) => `<div class="om-dm" data-p="${d}"><div>${tile(d)}<span>${n}</span><em>${gs.length}</em></div>${bar(avg(gs))}</div>`).join("")}
        <div class="om-it dim">${ic("plus")}<span>New Goal</span></div>
        <div class="om-it" data-p="review">${ic("review")}<span>Review</span><em class="rvn">6</em></div>
        <div class="om-it" data-p="tags">${ic("tag")}<span>Tags</span></div>
      </div>
      <div class="om-foot">${ic("gear")}<span><i class="gd"></i>Saving to your vault</span>${ic("phone")}</div></div>`;
    // The rings' gradient needs an id: one per mount, so two windows on one page never share it.
    const gid = "omg" + Math.random().toString(36).slice(2, 9);
    live.innerHTML = `<div class="om" aria-hidden="true" style="--omg:url(#${gid})">${side}<div class="om-main"></div>
      <svg class="om-ptr" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>
      <svg width="0" height="0" style="position:absolute"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A8F3A"/><stop offset="1" stop-color="#5BE27A"/></linearGradient></defs></svg></div>`;
    const om = $(".om", live), main = $(".om-main", om), ptr = $(".om-ptr", om);
    const pw = player(live);
    const STOP = {};
    let gen = 0;
    // A wait that stops when another scene is chosen; instant with reduced motion.
    const mk = (g) => async (ms) => { if (still) return; await pw(ms); if (g !== gen) throw STOP; };
    const nav = (p) => { $(".rvn", om).textContent = "6"; $$(".om-it,.om-dm", om).forEach((x) => x.classList.toggle("on", x.dataset.p === p)); };
    const page = (html) => {
      $$(".om-pg", main).forEach((o) => { o.classList.add("out"); setTimeout(() => o.remove(), 300); });
      main.insertAdjacentHTML("beforeend", `<div class="om-pg">${html}</div>`);
      return main.lastElementChild;
    };
    const at = (el) => { const L = om.getBoundingClientRect(), b = el.getBoundingClientRect(); return [b.left - L.left, b.top - L.top, b.width, b.height]; };
    const point = async (w, el, fx = .45, fy = .5) => {
      if (still) return;
      const [x, y, ww, hh] = at(el); ptr.style.opacity = 1; ptr.style.translate = `${x + ww * fx}px ${y + hh * fy}px`; await w(950);
    };
    const tap = async (w, el) => { el.classList.add("press"); await w(150); el.classList.remove("press"); };
    const hide = () => (ptr.style.opacity = 0);
    const type = async (w, el, text, ms = 45) => {
      el.classList.add("om-caret"); el.textContent = "";
      if (still) el.textContent = text; else for (const ch of text) { el.textContent += ch; await w(ms + Math.random() * 40); }
      el.classList.remove("om-caret");
    };
    const count = async (w, el, from, to, ms = 900, fmt = (v) => v + "%") => {
      const n = still ? 1 : Math.max(1, Math.round(ms / 40));
      for (let i = 1; i <= n; i++) { el.textContent = fmt(Math.round(from + (to - from) * (1 - Math.pow(1 - i / n, 3)))); await w(40); }
    };
    const scroll = async (w, pg, el, pad = 2) => {
      const sc = $(".om-sc", pg), fs = parseFloat(getComputedStyle(om).fontSize);
      const y = Math.max(0, el.getBoundingClientRect().bottom - pg.getBoundingClientRect().bottom + (+sc.dataset.y || 0) + pad * fs);
      if (Math.abs(y - (+sc.dataset.y || 0)) < 1) return;
      if (still) sc.style.transition = "none"; sc.dataset.y = y; sc.style.translate = `0 ${-y}px`; await w(1150);
    };

    // ---------- Today: the night sky, the north star, the focus as orbits, one next move ----------
    const sky = (cv) => {
      const r = ((s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646)(19);
      const stars = Array.from({ length: 150 }, () => [r(), r(), .4 + Math.pow(r(), 3) * 1.6, .25 + r() * .6, r() * 6.3]);
      const ctx = cv.getContext("2d");
      const draw = (t) => {
        const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
        if (!w) return;
        if (cv.width !== Math.round(w * dpr)) { cv.width = w * dpr; cv.height = h * dpr; }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        let g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#05060D"); g.addColorStop(1, "#040A09"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        g = ctx.createRadialGradient(w * .82, h * .12, 0, w * .82, h * .12, w * .5); g.addColorStop(0, "rgba(0,128,51,.3)"); g.addColorStop(1, "rgba(0,128,51,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        g = ctx.createRadialGradient(w * .1, h * .7, 0, w * .1, h * .7, w * .45); g.addColorStop(0, "rgba(26,51,128,.2)"); g.addColorStop(1, "rgba(26,51,128,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        for (const [x, y, rad, a, ph] of stars) {
          const tw = still ? 1 : .65 + .35 * Math.sin(t * .8 + ph);
          ctx.beginPath(); ctx.arc(x * w, y * h, rad, 0, 7); ctx.fillStyle = `rgba(255,255,255,${a * tw})`; ctx.fill();
          if (rad > 1.5) { const s = ctx.createRadialGradient(x * w, y * h, 0, x * w, y * h, rad * 4); s.addColorStop(0, `rgba(255,255,255,${.18 * tw})`); s.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = s; ctx.fillRect(x * w - rad * 4, y * h - rad * 4, rad * 8, rad * 8); }
        }
        // a planet's rim rising at the foot
        const cx = w / 2, cy = h * .9 + w * .75, rx = w * .75;
        g = ctx.createRadialGradient(cx, h * .9, 0, cx, h * .9, w * .6); g.addColorStop(0, "rgba(77,217,107,.12)"); g.addColorStop(1, "rgba(77,217,107,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.beginPath(); ctx.ellipse(cx, cy, rx, w * .75, 0, 0, 7); ctx.fillStyle = "#030605"; ctx.fill();
        g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "rgba(77,217,107,0)"); g.addColorStop(.5, "rgba(77,217,107,.75)"); g.addColorStop(1, "rgba(77,217,107,0)");
        ctx.strokeStyle = g; ctx.lineWidth = 1.5; ctx.stroke();
      };
      new ResizeObserver(() => draw(performance.now() / 1000)).observe(cv);
      if (still) return draw(0);
      let last = 0;
      (function loop(ms) { if (!cv.isConnected) return; requestAnimationFrame(loop); if (ms - last < 80 || document.hidden) return; last = ms; draw(ms / 1000); })(0);
    };
    const now = new Date(), hr = now.getHours();
    const greet = hr >= 5 && hr < 12 ? "Good morning" : hr < 17 && hr >= 12 ? "Good afternoon" : hr >= 17 && hr < 22 ? "Good evening" : "Still up";
    const frac = Math.min(1, Math.max(0, (hr + now.getMinutes() / 60 - 6) / 16));
    const arc = (f) => { const a = Math.PI * (1 + f), x = 50 + 42 * Math.cos(a), y = 48 + 42 * Math.sin(a); return [x, y]; };
    const focus = [["Run a half marathon in under two hours", "health", "May 1, 2027", 40], ["Six months of savings", "money", "Dec 31", 75], ["Sleep seven hours most nights", "health", null, 60]];
    const today = async (w) => {
      nav("today");
      const [sx, sy] = arc(frac);
      const pg = page(`<canvas class="om-sky"></canvas><div class="om-sc om-today">
        <div class="om-day"><div><small>${greet}</small><b>${now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</b></div>
          <svg class="om-arc" viewBox="0 0 100 52"><path d="M8 48a42 42 0 0184 0" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="1.2" stroke-dasharray="1.2 3" stroke-linecap="round"/>
          <path class="dn" d="M8 48a42 42 0 0184 0" fill="none" stroke="#4DD96B" stroke-width="1.6" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100" style="transition:stroke-dasharray 1.6s cubic-bezier(.22,1,.36,1)"/>
          <line x1="0" y1="48" x2="100" y2="48" stroke="rgba(255,255,255,.12)"/><g class="sun" style="opacity:0;transition:opacity .6s 1.2s"><circle cx="${sx}" cy="${sy}" r="7" fill="rgba(77,217,107,.22)"/><circle cx="${sx}" cy="${sy}" r="4.6" fill="rgba(77,217,107,.35)"/><circle cx="${sx}" cy="${sy}" r="3" fill="#fff"/></g></svg></div>
        <div class="om-ns"><div class="k">${star}Your north star</div><div class="t sf"></div></div>
        <div class="om-two"><div class="om-glass" style="opacity:0"><b>Mission</b><p class="sf">Build useful things, share what I learn, and look after the people who matter.</p></div>
          <div class="om-glass" style="opacity:0"><b>Vision</b><p class="sf">A home full of people and books. Work that pays for itself and leaves room to think.</p></div></div>
        <div class="om-fh"><b>Your focus</b><small>3 this quarter</small><span class="ng">${ic("plus", 2.6)}New Goal</span></div>
        <div class="om-orbits">${focus.map(([t, d, due]) => `<div class="om-glass om-orb" style="opacity:0"><div class="om-ring"><svg viewBox="0 0 40 40"><circle class="tr" cx="20" cy="20" r="15.9"/><circle class="pr" cx="20" cy="20" r="15.9" pathLength="100"/></svg><b>0%</b></div>
          <p>${t}</p><small>${tile(d)}${D[d][2]}${due ? `<span class="du">· Due ${due}</span>` : ""}</small></div>`).join("")}</div>
        <div class="om-fh"><b>Your next move</b></div>
        <div class="om-glass glow om-next">${chk()}<span><b>Plan a 10k route</b><small>${tile("health")}Health · Run a half marathon in under two hours</small></span></div></div>`);
      sky($(".om-sky", pg));
      await w(500);
      $(".dn", pg).setAttribute("stroke-dasharray", `${frac * 100} 100`); $(".sun", pg).style.opacity = 1;
      await type(w, $(".om-ns .t", pg), "Live well and help others.", 55);
      await w(300);
      for (const c of $$(".om-two .om-glass", pg)) { c.style.opacity = ""; c.classList.add("in"); await w(260); }
      await w(700);
      await scroll(w, pg, $(".om-orbits", pg), 1.5);
      const orbs = $$(".om-orb", pg);
      orbs.forEach((o, i) => setTimeout(() => { o.style.opacity = ""; o.classList.add("in"); }, still ? 0 : i * 160));
      await w(450);
      orbs.forEach((o, i) => { $(".pr", o).style.strokeDasharray = `${focus[i][3]} 100`; count(w, $("b", o), 0, focus[i][3], 1300).catch(() => {}); });
      await w(1900);
      await scroll(w, pg, $(".om-next", pg), 2.2);
      await w(500);
      const nx = $(".om-next", pg), c = $(".om-chk", nx);
      await point(w, c); await tap(w, c); c.classList.add("on"); nx.classList.add("done");
      await w(700); hide();
      // the next open action takes its place
      nx.style.transition = "opacity .3s"; nx.style.opacity = 0; await w(320);
      c.classList.remove("on"); nx.classList.remove("done"); $("b", nx).textContent = "Book a physical"; nx.style.opacity = 1; nx.classList.add("in");
      // Reduced motion: if the page had to scroll, rest on the first section edge that still shows the next move,
      // so no card is cut at the top.
      if (still) {
        const sc = $(".om-sc", pg), need = +sc.dataset.y || 0, pad = parseFloat(getComputedStyle(om).fontSize) * 1.2;
        const tops = [".om-ns", ".om-two", ".om-fh"].map((q) => $(q, pg).offsetTop - pad);
        if (need) sc.style.translate = `0 ${-(tops.find((t) => t >= need) ?? tops[2])}px`;
      }
      await w(2600);
    };

    // ---------- Mission: purpose, mission, vision, values in order, ambitions, objectives ----------
    const vals = ["Time with family", "Health first", "Freedom, not dependency", "Keep learning"];
    const mission = async (w) => {
      nav("mission");
      const pg = page(`<div class="om-sc"><div class="om-h1">Mission</div>
        <div class="om-purp"><div class="om-k">Purpose</div><div class="t sf">Live well and help others.</div></div>
        <div class="om-sh">Mission</div><div class="om-card om-lines"><div class="ln">${ic("flag")}Build useful things, share what I learn, and look after the people who matter</div></div>
        <div class="om-sh">Vision</div><div class="om-card om-lines"><div class="ln">${star}A home full of people and books</div><div class="ln">${star}Work that pays for itself and leaves room to think</div></div>
        <div class="om-sh">Values</div><div class="om-vals"></div>${add("Add a value")}
        <div class="om-sh">Ambitions</div><div class="om-amb">
          <div class="om-card">${chk()}<span><b>Write a book</b><small>"write a book one day"</small></span></div>
          <div class="om-card">${chk()}<span><b>Take a year off to travel</b></span></div>
          <div class="om-card done">${chk(true)}<span><b>Sail across a lake</b></span></div></div>
        <div class="om-sh">Objectives</div><div class="om-objs">
          <div class="om-card om-obj"><div class="n">0%</div>${bar(0)}<b>Run 3 times a week</b><small>3 runs per week by May 19, 2027</small><small>2 goals</small></div>
          <div class="om-card om-obj"><div class="n">0%</div>${bar(0)}<b>Save a year of expenses</b><small>12 months by Dec 31, 2028</small><small>1 goal</small></div>
          <div class="om-card om-obj"><div class="n">0%</div>${bar(0)}<b>Read every evening</b><small>30 minutes a day</small><small>1 goal</small></div></div></div>`);
      const vs = $(".om-vals", pg);
      await w(700);
      for (const [i, v] of vals.entries()) { vs.insertAdjacentHTML("beforeend", `<span class="om-val pop${i === 3 ? " prop" : ""}"><i>${i + 1}</i>${v}</span>`); await w(220); }
      await w(500);
      const ad = $(".om-add", pg);
      await scroll(w, pg, ad, 1.5);
      await point(w, ad, .2); await tap(w, ad); hide();
      ad.classList.add("typing"); const sp = $("span", ad);
      await type(w, sp, "Courage", 80); await w(350);
      ad.classList.remove("typing"); sp.textContent = "Add a value";
      vs.insertAdjacentHTML("beforeend", `<span class="om-val pop"><i>5</i>Courage</span>`);
      await w(1100);
      await scroll(w, pg, $(".om-objs", pg), 2);
      const ob = $$(".om-obj", pg), pc = [45, 75, 25];
      ob.forEach((o, i) => { $(".om-bar", o).style.setProperty("--p", pc[i]); count(w, $(".n", o), 0, pc[i], 1100).catch(() => {}); });
      await w(3200);
    };

    // ---------- Goals: every area, each goal with what's next, when, how far ----------
    const goalsHTML = (split) => `<div class="om-list"><div class="om-sc"><div class="om-h1">Goals</div>
      <div class="om-tools"><div class="om-seg"><span class="on">Active</span><span>Done</span><span>Archived</span></div><div class="om-filter">${ic("search")}Filter</div></div>
      ${G.map(([d, n, gs]) => `<div class="om-card om-grp"${split ? "" : ' style="opacity:0"'}><div class="om-gh">${tile(d)}<b>${n}</b><em>${gs.length}</em>${bar(split ? avg(gs) : 0)}<em class="gp">${split ? avg(gs) : 0}%</em></div>
        ${gs.map(([t, nx, due, p]) => `<div class="om-row" data-p="${p}">${ring(split ? p : 0)}<span class="ttl">${t}</span><span class="chs">${nx ? `<span class="om-chip">${ic("next")}${nx}</span>` : `<span class="om-chip warn">${ic("warn")}No next action</span>`}${due ? `<span class="om-chip">${ic("cal")}Due ${due}</span>` : ""}</span>${bar(split ? p : 0)}<span class="pc">${split ? p : 0}%</span></div>`).join("")}</div>`).join("")}
      </div></div>`;
    const goals = async (w) => {
      nav("goals");
      const pg = page(goalsHTML(false));
      await w(400);
      for (const [i, g] of $$(".om-grp", pg).entries()) {
        g.style.opacity = ""; g.classList.add("in"); await w(230);
        $(".om-gh .om-bar", g).style.setProperty("--p", avg(G[i][2]));
        count(w, $(".gp", g), 0, avg(G[i][2]), 1000).catch(() => {});
        for (const r of $$(".om-row", g)) { const p = +r.dataset.p; $(".om-bar", r).style.setProperty("--p", p); $(".pr", r).setAttribute("stroke-dasharray", `${p} 100`); count(w, $(".pc", r), 0, p, 1000).catch(() => {}); }
      }
      await w(2200);
      const row = $$(".om-row", pg)[1];
      await point(w, $(".ttl", row), .3); row.classList.add("hov"); await w(500);
      await tap(w, row); row.classList.remove("hov"); row.classList.add("sel"); hide();
      await w(900);
    };

    // ---------- A goal: the panel beside the list ----------
    const goal = async (w) => {
      nav("goals");
      // From Goals, the panel opens on the same list; on a jump, the list is drawn first.
      let pg = $(".om-pg:not(.out)", main);
      if (!pg || !$(".om-list", pg) || $(".om-det", pg)) pg = page(goalsHTML(true));
      pg.insertAdjacentHTML("beforeend", `<div class="om-det">
        <div class="hd">${tile("health")}<span class="om-k">Health</span><svg class="x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="${P.x}"/></svg></div>
        <h3>Run a half marathon in under two hours</h3>
        <div class="om-card om-props">
          <div class="p">${I(P.status, 2)}<span>Status</span><span class="g" style="flex:none">${I(P.check, 2.6).replace("<svg", '<svg style="width:1em;height:1em"')}</span></div>
          <div class="p">${ic("bars", 2.6)}<span>Progress</span><div class="om-sl" style="--v:40"><i></i><b></b></div><span class="v pv" style="flex:none;width:2.6em;text-align:right">40%</span></div>
          <div class="p">${ic("cal")}<span>Due</span><span class="v" style="flex:none">May 1, 2027</span></div>
          <div class="p obj">${ic("scope")}<span>Objective</span><span class="g" style="flex:none">Run 3 times a week</span></div></div>
        <div class="om-qk"><span>0%</span><span>25%</span><span class="q50">50%</span><span>75%</span><span>100%</span></div>
        <div class="whyb"><div class="om-k">Why</div><div class="om-why sf">To feel strong at 40</div></div>
        <div><div class="om-k">Next actions</div><div class="om-card om-acts" style="margin-top:.45em">
          <div class="a done">${chk(true)}<span>Plan a 10k route</span></div>
          <div class="a">${chk()}<span>Book a physical<small>Due Dec 12</small></span></div>
          ${add("Add a next action")}</div></div>
        <div class="om-btns"><span class="om-btn">Mark Done</span><span class="om-btn q">Archive</span></div></div>`);
      $$(".om-row", pg)[1].classList.add("sel");
      await w(60); pg.classList.add("om-split");
      await w(1300);
      // move the progress from 40 to 50
      const sl = $(".om-sl", pg), [x, y, ww, hh] = at(sl);
      await point(w, $("b", sl), .5, .6);
      ptr.style.translate = `${x + ww * .5 + 4}px ${y + hh * .6}px`; sl.style.setProperty("--v", 50);
      await count(w, $(".pv", pg), 40, 50, 800); $(".q50", pg).classList.add("on");
      const r = $$(".om-row", pg)[1]; $(".om-bar", r).style.setProperty("--p", 50); $(".pr", r).setAttribute("stroke-dasharray", "50 100"); $(".pc", r).textContent = "50%";
      await w(700);
      // add a next action
      const ad = $(".om-acts .om-add", pg);
      await point(w, ad, .3); await tap(w, ad); hide();
      ad.classList.add("typing"); const sp = $("span", ad);
      await type(w, sp, "Buy proper running shoes", 50); await w(300);
      ad.classList.remove("typing"); sp.textContent = "Add a next action";
      ad.insertAdjacentHTML("beforebegin", `<div class="a in">${chk()}<span>Buy proper running shoes</span></div>`);
      await w(3000);
    };

    // ---------- Review: one goal at a time ----------
    const card = (d, t, due, ago, cls = "") => `<div class="om-card om-rc ${cls}"><div class="om-k">${D[d][2]}</div><h3>${t}</h3>
      <div class="om-meta"><span>${ic("cal")}Due ${due}</span><span>${ic("clock")}Reviewed ${ago}</span></div>
      <h4>Progress<b class="rp">0%</b></h4><div class="om-sl" style="--v:0"><i></i><b></b></div>
      <h4>How is it going?</h4><div class="om-seg"><span>On track</span><span>Behind</span><span>Stuck</span></div>
      <h4>Next action</h4><div class="om-warn">${ic("warn")}No next action yet. What is the very next step?</div>
      <div class="om-acts"></div>${add("Add a next action")}
      <div class="om-note">A note for future you (optional)</div></div>`;
    const review = async (w) => {
      nav("review");
      const pg = page(`<div class="om-sc"><div class="om-h1">Review</div><div class="om-segs">${"<i></i>".repeat(6)}</div><div class="om-of">1 of 6</div>
        <div class="om-rv">${card("general", "Plan the year in December", "Dec 15", "never")}</div>
        <div class="om-rf"><span class="om-btn q">Skip</span><span class="om-btn sv">Save and Next</span></div></div>`);
      const segs = $$(".om-segs i", pg); segs[0].classList.add("cur");
      const rc = $(".om-rc", pg);
      await w(900);
      const sl = $(".om-sl", rc), [x, y, ww, hh] = at(sl);
      await point(w, $("b", sl), .5, .6);
      ptr.style.translate = `${x + ww * .35 + 4}px ${y + hh * .6}px`; sl.style.setProperty("--v", 35);
      await count(w, $(".rp", rc), 0, 35, 850);
      await w(400);
      const on = $(".om-seg span", rc);
      await point(w, on); await tap(w, on); on.classList.add("on");
      await w(450);
      const ad = $(".om-add", rc);
      await scroll(w, pg, ad, 1.2);
      await point(w, ad, .25); await tap(w, ad); hide();
      ad.classList.add("typing"); const sp = $("span", ad);
      await type(w, sp, "Block two hours on Sunday", 48); await w(300);
      ad.classList.remove("typing"); sp.textContent = "Add a next action";
      $(".om-warn", rc).style.display = "none";
      $(".om-acts", rc).insertAdjacentHTML("beforeend", `<div class="a in">${chk()}<span>Block two hours on Sunday</span></div>`);
      await w(500);
      const note = $(".om-note", rc);
      await scroll(w, pg, note, 1.2); note.classList.add("typing");
      await type(w, note, "Most of it is drafted. The money part is left.", 38);
      await w(500);
      const sv = $(".sv", pg);
      await scroll(w, pg, sv, 1.2);
      await point(w, sv); await tap(w, sv); hide();
      segs[0].classList.replace("cur", "ok"); segs[1].classList.add("cur"); $(".om-of", pg).textContent = "2 of 6"; $(".rvn", om).textContent = "5";
      rc.classList.add("gone");
      $(".om-rv", pg).insertAdjacentHTML("beforeend", card("health", "Run a half marathon in under two hours", "May 1, 2027", "8 days ago", "come"));
      const nc = $$(".om-rc", pg)[1];
      void nc.offsetWidth; nc.classList.remove("come"); $(".om-sl", nc).style.setProperty("--v", 50); $(".rp", nc).textContent = "50%";
      $(".om-warn", nc).remove(); $(".om-acts", nc).innerHTML = `<div class="a">${chk()}<span>Book a physical</span></div><div class="a">${chk()}<span>Buy proper running shoes</span></div>`;
      await w(900);
      await scroll(w, pg, $(".om-rf", pg), 1.2);
      await w(2000);
    };

    const scenes = [["today", today], ["mission", mission], ["goals", goals], ["goal", goal], ["review", review]];
    const run = async (i) => {
      const g = ++gen, w = mk(g);
      ptr.style.opacity = 0;
      try {
        for (;;) {
          hooks.scene?.(scenes[i][0], i);
          await scenes[i][1](w);
          if (still) return;
          i = (i + 1) % scenes.length;
        }
      } catch (e) { if (e !== STOP) throw e; }
    };
    const jump = (k) => { const i = scenes.findIndex((s) => s[0] === k); if (i >= 0) run(i); };
    run(0);
    return { jump };
  };
  (GlyphNight.apps ||= {}).omega = (host) => mount(host);

  if (document.body.dataset.page !== "omega") return;
  const fill = $(".right .fill");
  if (!fill) return;
  // The page's own rotation (the inline script) stops: this window and these handlers drive the tabs now.
  try { clearTimeout(vt); } catch {}
  window.view = () => {};
  const tabs = $$("#tabs button"), devs = $$(".seg.dev button"), figs = $$(".view", fill);
  document.head.insertAdjacentHTML("beforeend", `<style>body[data-page=omega] #tabs button[aria-selected=true]::after{animation-duration:var(--dur,6s)}body[data-page=omega] .seg.hold button::after{animation-play-state:running}
    .fill>.live{transition:opacity .5s,visibility 0s}.fill>.live.off{opacity:0;visibility:hidden;transition:opacity .4s,visibility 0s .4s}</style>`);
  const dur = { today: 13, mission: 10, goals: 6, goal: 10, review: 17.5 };
  const sel = (b) => tabs.forEach((x) => { x.setAttribute("aria-selected", x === b); if (x === b) { x.style.setProperty("--dur", (dur[x.dataset.k] || 6) + "s"); x.style.animation = "none"; void x.offsetWidth; x.style.animation = ""; } });
  const device = (d) => { devs.forEach((b) => b.setAttribute("aria-selected", b.dataset.d === d)); tabs.forEach((b) => (b.hidden = b.dataset.d !== d)); };
  figs.forEach((f) => f.classList.remove("on"));
  let mac = true;
  const app = mount(fill, { scene: (k) => { if (mac) sel(tabs.find((b) => b.dataset.k === k)); } });
  const live = $(".live", fill);
  const phone = (k) => {
    mac = false; device("iphone"); live.classList.add("off");
    const f = figs.find((x) => x.dataset.k === k) || figs.find((x) => x.dataset.d === "iphone");
    figs.forEach((x) => x.classList.toggle("on", x === f)); sel(tabs.find((b) => b.dataset.k === f.dataset.k));
  };
  const toMac = (k) => { mac = true; device("mac"); live.classList.remove("off"); figs.forEach((x) => x.classList.remove("on")); app.jump(k); };
  tabs.forEach((b) => b.addEventListener("click", (e) => { e.stopImmediatePropagation(); b.dataset.d === "iphone" ? phone(b.dataset.k) : toMac(b.dataset.k); }, true));
  devs.forEach((b) => b.addEventListener("click", (e) => { e.stopImmediatePropagation(); b.dataset.d === "iphone" ? phone() : toMac("today"); }, true));
  device("mac");
})();
