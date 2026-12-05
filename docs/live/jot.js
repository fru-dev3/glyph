// /jot: Glyph Jot playing itself, in its dark appearance. Four scenes, one per tab: hold Fn and the words
// are typed into Mail; Record a meeting and watch the transcript turn into a summary; the Glyph app on
// iPhone; the Glyph keyboard in Messages. Drawn from the real app (sidebar, toolbar, recorder panel, pill).
(() => {
  const G = window.GlyphNight;
  if (!G) return;
  const { $, $$, sleep, still, I } = G;
  const CSS = `
.live.jt{position:absolute;inset:0;border-radius:1.4cqw;background:#1C1C1E}
.jt-r{position:absolute;inset:0;font:400 1.3cqw/1.38 -apple-system,BlinkMacSystemFont,"SF Pro Text",sans-serif;color:#F5F5F7;text-align:left;background:#1C1C1E;-webkit-font-smoothing:antialiased}
.jt *{box-sizing:border-box}
.jt svg{display:block}
.jt .ic{width:1.15em;height:1.15em;flex:none}
.jt-mac,.jt-stage{position:absolute;inset:0;transition:opacity .6s,scale .6s}
.jt-mac{display:grid;grid-template-columns:19.5% minmax(0,1fr);background:#1C1C1E}
.jt-r.phones .jt-mac,.jt-r:not(.phones) .jt-stage{opacity:0;scale:.985;pointer-events:none}
/* sidebar */
.jt-side{margin:.55em;border-radius:1.1em;background:#28282A;box-shadow:0 0 0 1px rgba(255,255,255,.06),0 .6em 1.6em rgba(0,0,0,.35);padding:.75em .55em 0;overflow:hidden;-webkit-mask:linear-gradient(#000 84%,transparent);mask:linear-gradient(#000 84%,transparent)}
.jt-tl{display:flex;align-items:center;gap:.42em;padding:0 .3em .7em}.jt-tl i{width:.78em;height:.78em;border-radius:50%;background:#FF5F57}.jt-tl i:nth-child(2){background:#FEBC2E}.jt-tl i:nth-child(3){background:#28C840}
.jt-tl .ic{margin-left:auto;color:#9A9A9F}
.jt-si{display:flex;align-items:center;gap:.6em;height:2.05em;padding:0 .6em;border-radius:.6em;font-size:.95em;color:#E8E8EA;transition:background .35s,color .35s}
.jt-si .ic{color:#A8A8AD;width:1.05em;height:1.05em}
.jt-si em{margin-left:auto;font-style:normal;font-size:.82em;color:#8E8E93;font-variant-numeric:tabular-nums}
.jt-si.on{background:#008000;color:#fff;font-weight:600}.jt-si.on .ic,.jt-si.on em{color:#fff}
.jt-sh{margin:.75em .6em .25em;font-size:.78em;font-weight:600;color:#7C7C82}
/* toolbar and pages */
.jt-main{display:grid;grid-template-rows:auto minmax(0,1fr);min-width:0;min-height:0}
.jt-bar{display:flex;align-items:center;gap:1em;height:4em;padding:0 .9em 0 .5em;border-bottom:1px solid rgba(255,255,255,.07)}
.jt-rb{display:grid;place-items:center;width:2.3em;height:2.3em;border-radius:50%;background:#2C2C2E;color:#C7C7CC}
.jt-q{flex:0 1 34%;margin:0 auto;display:flex;align-items:center;gap:.5em;height:2.2em;padding:0 .9em;border-radius:999px;background:#2C2C2E;color:#8E8E93;font-size:.95em}
.jt-rec{display:flex;align-items:center;gap:.5em;height:2.3em;padding:0 1.05em;border-radius:999px;background:#008000;color:#fff;font-weight:600;box-shadow:0 .3em 1em rgba(0,128,0,.35);transition:background .3s,scale .15s;font-variant-numeric:tabular-nums}
.jt-rec i{width:.55em;height:.55em;border-radius:50%;background:#fff}
.jt-rec.on{background:#3A3A3C;box-shadow:none}.jt-rec.on i{width:.75em;height:.75em;border-radius:.18em;background:#FF453A;animation:jtpulse 1.2s ease-in-out infinite}
.jt-rec.press,.jt .press{scale:.92}
@keyframes jtpulse{50%{opacity:.45}}
.jt-page{position:relative;min-height:0;overflow:hidden}
.jt-page>*{animation:jtin .5s cubic-bezier(.16,1,.3,1) both}
@keyframes jtin{from{opacity:0;translate:0 .6em}}
.jt-h1{font-size:2em;font-weight:700;letter-spacing:-.01em;line-height:1.15}
.jt-sub{display:flex;align-items:center;gap:.45em;color:#8E8E93;font-size:.95em;margin-top:.2em}
/* dictations */
.jt-dict{padding:1.3em 1.4em 0}
.jt-dict .jt-dtop{display:flex;align-items:flex-start}
.jt-sel{margin-left:auto;display:flex;align-items:center;gap:2.5em;height:2em;padding:0 .8em;border-radius:.5em;background:#2C2C2E;font-size:.92em}
.jt-stats{display:grid;grid-template-columns:repeat(4,1fr);text-align:center;margin:1em -1.4em 0;padding-bottom:.9em;border-bottom:1px solid rgba(255,255,255,.07)}
.jt-stats b{display:block;font-size:1.75em;font-weight:700;font-variant-numeric:tabular-nums;line-height:1.2}
.jt-stats span{color:#8E8E93;font-size:.95em}
.jt-day{margin:.95em 0 .1em;font-size:.88em;font-weight:600;color:#8E8E93;padding-bottom:.4em;border-bottom:1px solid rgba(255,255,255,.07)}
.jt-dr{display:grid;grid-template-columns:5.6em minmax(0,1fr);padding:.55em 0;border-bottom:1px solid rgba(255,255,255,.07)}
.jt-dr time{color:#8E8E93;font-variant-numeric:tabular-nums}
.jt-dr p{margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jt-dr small{display:block;color:#8E8E93;font-size:.8em;margin-top:.1em}
.jt-dr.new{overflow:hidden;animation:jtrow .8s cubic-bezier(.16,1,.3,1) both;background:linear-gradient(90deg,rgba(126,226,126,.12),transparent 70%);border-radius:.4em}
@keyframes jtrow{from{opacity:0;max-height:0;padding-top:0;padding-bottom:0}to{max-height:9em}}
/* recordings */
.jt-recs{display:grid;grid-template-columns:31% minmax(0,1fr);height:100%}
.jt-list{border-right:1px solid rgba(255,255,255,.07);padding:1.2em .6em 0;overflow:hidden;-webkit-mask:linear-gradient(#000 85%,transparent);mask:linear-gradient(#000 85%,transparent)}
.jt-list .jt-h1{font-size:1.65em;padding:0 .4em}.jt-list .jt-sub{padding:0 .5em;margin-bottom:.7em}
.jt-ci{padding:.6em .6em .65em;border-radius:.7em;border-bottom:1px solid rgba(255,255,255,.06);transition:background .35s}
.jt-ci b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.jt-ci small{display:block;color:#8E8E93;font-size:.85em;margin:.1em 0 .3em;font-variant-numeric:tabular-nums}
.jt-ci.on{background:#3A3A3C;border-color:transparent}
.jt-ci.new{animation:jtin .6s cubic-bezier(.16,1,.3,1) both}
.jt-ci .jt-lvt{color:#FF6961}
.jt-chips{display:flex;flex-wrap:wrap;gap:.35em}
.jt-chip{display:inline-flex;align-items:center;gap:.3em;height:1.75em;padding:0 .6em;border-radius:999px;background:rgba(126,226,126,.13);color:#E8F5E8;font-size:.85em;white-space:nowrap}
.jt-chip .ic{width:.95em;height:.95em;color:#5BD35B}
.jt-chip.add{background:rgba(255,255,255,.08);color:#C7C7CC}
.jt-chip.pop{animation:jtpop .45s cubic-bezier(.34,1.7,.5,1) both}
@keyframes jtpop{from{scale:.4;opacity:0}}
.jt-det{padding:1.5em 2em 0;min-width:0;overflow:hidden}
.jt-det .jt-h1{font-size:2.15em}
.jt-meta{display:flex;flex-wrap:wrap;gap:1.2em;margin:.45em 0 .7em;color:#A1A1A6;font-size:.93em}
.jt-meta span{display:inline-flex;align-items:center;gap:.4em}.jt-meta .ic{width:1em;height:1em}
.jt-det .jt-chips .jt-chip{font-size:.95em;height:1.95em;padding:0 .75em}
.jt-tabs{display:inline-flex;gap:.2em;padding:.25em;margin:1em 0 1.1em;border-radius:999px;background:#2C2C2E}
.jt-tabs span{padding:.38em 1em;border-radius:999px;color:#A1A1A6;font-weight:500;transition:background .3s,color .3s}
.jt-tabs span.on{background:#48484A;color:#fff;font-weight:600}
.jt-tabs em{font-style:normal;display:inline-grid;place-items:center;min-width:1.35em;height:1.35em;margin-left:.35em;border-radius:999px;background:rgba(255,255,255,.1);font-size:.8em;font-variant-numeric:tabular-nums}
.jt-tr{display:grid;grid-template-columns:3.2em minmax(0,1fr);gap:.2em;padding:.45em .6em;border-radius:.6em;animation:jtin .5s cubic-bezier(.16,1,.3,1) both}
.jt-tr time{color:#7C7C82;font-variant-numeric:tabular-nums;padding-top:1.3em;font-size:.92em}
.jt-tr b{display:block;font-size:.92em;color:#8D85FF;font-weight:600}.jt-tr b.me{color:#FF6482}
.jt-tr p{margin:.05em 0 0}
.jt-tr .w{opacity:0;transition:opacity .2s}.jt-tr .w.on{opacity:1}.jt-tr .w.g{opacity:.45}
.jt-tr.hl{background:#262628}
.jt-liveh{display:flex;align-items:center;gap:.6em;color:#FF6961;font-weight:600;font-size:.95em;margin:.2em 0 .4em}
.jt-liveh i{width:.6em;height:.6em;border-radius:50%;background:#FF453A;animation:jtpulse 1.2s infinite}
.jt-sum p{margin:0 0 1em;line-height:1.55;font-size:1.03em}
.jt-sum .w{opacity:0;transition:opacity .25s}.jt-sum .w.on{opacity:1}
.jt-dec{display:flex;align-items:center;gap:.5em;font-size:1.2em;font-weight:700;margin-bottom:.5em}.jt-dec .ic{color:#3DD13D;width:1.05em;height:1.05em}
.jt-li{display:flex;gap:.75em;align-items:baseline;margin:.4em 0;font-size:1.03em;animation:jtin .5s cubic-bezier(.16,1,.3,1) both}
.jt-li::before{content:"";flex:none;width:.45em;height:.45em;border-radius:50%;background:#3DD13D;translate:0 -.15em}
/* floating: the Mail window, the pill, the fn key, the recorder */
.jt-mail{position:absolute;z-index:3;left:36%;top:17%;width:52%;border-radius:1em;background:#2A2A2C;box-shadow:0 0 0 1px rgba(255,255,255,.1),0 2.4em 5em rgba(0,0,0,.6);overflow:hidden;transition:opacity .45s,translate .6s cubic-bezier(.16,1,.3,1),scale .6s cubic-bezier(.16,1,.3,1)}
.jt-mail.off{opacity:0;translate:0 1.5em;scale:.96}.jt-mail.gone{opacity:0;translate:6em -3em;scale:.7}
.jt-mail .mh{display:flex;align-items:center;gap:.42em;padding:.75em .9em;background:#323234;border-bottom:1px solid rgba(255,255,255,.07)}
.jt-mail .mh i{width:.75em;height:.75em;border-radius:50%;background:#FF5F57}.jt-mail .mh i:nth-child(2){background:#FEBC2E}.jt-mail .mh i:nth-child(3){background:#28C840}
.jt-mail .mh b{margin-left:.8em;font-weight:600}
.jt-mail .snd{margin-left:auto;display:grid;place-items:center;width:2em;height:2em;border-radius:50%;background:#0A84FF;color:#fff;transition:scale .15s}.jt-mail .snd svg{width:1em;height:1em}
.jt-mail .fl{display:flex;gap:.6em;padding:.55em 1.1em;border-bottom:1px solid rgba(255,255,255,.07);color:#8E8E93}.jt-mail .fl span{color:#F5F5F7}
.jt-mail .fl .to{background:rgba(10,132,255,.22);color:#9FCBFF;padding:0 .5em;border-radius:.35em}
.jt-mail .bd{min-height:9.5em;padding:.9em 1.1em;line-height:1.5;font-size:1.04em}
.jt-mail .bd.typing::after,.jt-msg .fld.typing::after{content:"";display:inline-block;width:1px;height:1.05em;margin-left:1px;vertical-align:-.15em;background:#5BD35B;animation:jtblink 1s steps(1) infinite}
@keyframes jtblink{50%{opacity:0}}
.jt-pill{position:absolute;z-index:4;left:50%;bottom:3.2%;translate:-50% 0;width:44%;border-radius:1.6em;background:rgba(22,22,24,.86);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 0 0 1px rgba(255,255,255,.13),0 1.6em 3.4em rgba(0,0,0,.6);overflow:hidden;transition:width .45s cubic-bezier(.34,1.3,.5,1),opacity .4s,translate .5s cubic-bezier(.16,1,.3,1)}
.jt-pill.off{opacity:0;translate:-50% 1.2em}
.jt-pill .wd{padding:1em 1.3em .9em;font-size:1.06em;line-height:1.5;max-height:6.9em;display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden;transition:max-height .45s,padding .45s}
.jt-pill .wd .g{color:rgba(255,255,255,.42)}
.jt-pill .row{display:flex;align-items:center;height:2.9em;padding:0 1.1em;border-top:1px solid rgba(255,255,255,.08);font-size:.86em;font-variant-numeric:tabular-nums;gap:.6em;transition:border-color .4s}
.jt-pill .row img{width:1.4em;height:1.4em;border-radius:.35em}
.jt-pill .row .nm{font-weight:600;color:rgba(255,255,255,.85)}
.jt-pill .bars{flex:1;display:flex;align-items:center;justify-content:center;gap:.22em;height:100%}
.jt-pill .bars i{width:.22em;height:1.5em;border-radius:1em;background:rgba(255,255,255,.9);transform-origin:center;scale:1 .2;transition:scale .15s}
.jt-pill.talk .bars i{animation:jtbar .5s ease-in-out infinite alternate}
@keyframes jtbar{from{scale:1 .2}to{scale:1 var(--h,.8)}}
.jt-pill .dot{width:.5em;height:.5em;border-radius:50%;background:#2DBB2D;box-shadow:0 0 .5em #2DBB2D;animation:jtpulse .9s infinite}
.jt-pill .tm{color:rgba(255,255,255,.9)}.jt-pill .wc{color:rgba(255,255,255,.55)}
.jt-pill.small{width:21%}.jt-pill.small .row>:is(.nm,.dot,.tm,.wc){display:none}.jt-pill.small .bars{flex:none}.jt-pill.small .wd{max-height:0;padding-top:0;padding-bottom:0}.jt-pill.small .row{border-color:transparent;justify-content:center}
.jt-pill .ok{display:none;align-items:center;gap:.45em;color:#fff;font-weight:600}.jt-pill .ok svg{width:1.1em;height:1.1em;color:#2DBB2D}
.jt-pill.done .ok{display:flex;animation:jtpop .4s cubic-bezier(.34,1.7,.5,1) both}.jt-pill.done .row>:not(.ok){display:none}
.jt-fn{position:absolute;z-index:4;right:2.4%;bottom:3.6%;display:flex;align-items:center;gap:.7em;padding:.5em .9em .5em .5em;border-radius:1em;background:rgba(40,40,42,.92);box-shadow:0 0 0 1px rgba(255,255,255,.1),0 1em 2em rgba(0,0,0,.45);font-size:.92em;color:#D1D1D6;transition:opacity .4s,translate .5s}
.jt-fn.off{opacity:0;translate:0 1em}
.jt-fn kbd{display:grid;place-items:center;width:2.6em;height:2.4em;border-radius:.45em;background:linear-gradient(#4A4A4D,#3A3A3C);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 .2em 0 #19191A;font:600 1em -apple-system,sans-serif;color:#fff;transition:translate .15s,box-shadow .15s,background .3s}
.jt-fn.down kbd{translate:0 .2em;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 0 0 #19191A,0 0 1.2em rgba(45,187,45,.55);background:linear-gradient(#2A8F2A,#1F7A1F)}
.jt-fn kbd+kbd{width:3.6em}
.jt-panel{position:absolute;z-index:4;left:21.5%;bottom:3.5%;width:37%;padding:1em 1.1em .9em;border-radius:1.3em;background:rgba(44,44,46,.94);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 0 0 1px rgba(255,255,255,.12),0 1.8em 4em rgba(0,0,0,.6);transition:opacity .45s,translate .6s cubic-bezier(.16,1,.3,1)}
.jt-panel.off{opacity:0;translate:0 1.4em}
.jt-panel .tp{display:flex;align-items:center;gap:.8em}
.jt-panel .rd{width:.75em;height:.75em;border-radius:50%;background:#FF453A;animation:jtpulse 1.2s infinite}
.jt-panel .tm{font-size:1.9em;font-weight:700;font-variant-numeric:tabular-nums;min-width:2.6em}
.jt-panel .wv{flex:1;display:flex;align-items:center;gap:.16em;height:2.6em;overflow:hidden}
.jt-panel .wv i{flex:none;width:.24em;height:2.2em;border-radius:1em;background:#2DBB2D;scale:1 .12;animation:jtbar .55s ease-in-out infinite alternate}
.jt-panel .pb{display:grid;place-items:center;width:2.7em;height:2.7em;border-radius:50%;background:#48484A;color:#fff}.jt-panel .pb svg{width:1.05em;height:1.05em}
.jt-panel .pb.st{background:#FF453A;transition:scale .15s}
.jt-panel .who{display:flex;flex-wrap:wrap;align-items:center;gap:.35em;margin-top:.8em;min-height:2.3em;padding:.3em .8em;border-radius:999px;background:#1C1C1E;color:#8E8E93;font-size:.95em}
.jt-panel .who .typ{color:#F5F5F7}
.jt-ptr{position:absolute;z-index:9;left:0;top:0;width:1.7em;height:1.7em;opacity:0;transition:translate .9s cubic-bezier(.45,0,.2,1),opacity .3s;filter:drop-shadow(0 .15em .25em rgba(0,0,0,.55));pointer-events:none}
.jt-tap{position:absolute;z-index:9;left:0;top:0;width:2.6em;height:2.6em;margin:-1.3em 0 0 -1.3em;border-radius:50%;background:rgba(255,255,255,.35);box-shadow:0 0 0 .15em rgba(255,255,255,.5);opacity:0;transition:translate .8s cubic-bezier(.45,0,.2,1),opacity .3s,scale .2s;pointer-events:none}
.jt-tap.down{scale:.75;background:rgba(255,255,255,.55)}
/* the iPhones */
.jt-stage{overflow:hidden;background:linear-gradient(#03190A,#0A3A17 85%)}
.jt-stage canvas{position:absolute;inset:0;width:100%;height:100%}
.jt-phs{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:7%}
.jt-ph{position:relative;height:88%;aspect-ratio:9/19.3;border-radius:3.4em;padding:.55em;background:#0B0C0B;box-shadow:0 0 0 .14em #3A3D3B,0 2.6em 5em rgba(0,0,0,.6),0 0 6em rgba(0,128,0,.3);transition:scale .6s cubic-bezier(.16,1,.3,1),opacity .6s,filter .6s}
.jt-ph.dim{scale:.94;filter:brightness(.62) saturate(.8)}
.jt-scr{position:relative;height:100%;border-radius:2.9em;overflow:hidden;background:#000;font-size:.98em}
.jt-isl{position:absolute;z-index:3;left:50%;top:.75em;translate:-50% 0;width:31%;height:1.75em;border-radius:1em;background:#000}
.jt-sb{display:flex;align-items:center;justify-content:space-between;height:3em;padding:.45em 1.9em 0;font-weight:600;font-size:.95em}
.jt-sb span{display:flex;gap:.35em;align-items:center}.jt-sb i{display:block;width:1.6em;height:.75em;border-radius:.25em;border:.12em solid #fff;position:relative}.jt-sb i::after{content:"";position:absolute;inset:.1em .25em .1em .1em;background:#fff;border-radius:.1em}
.jt-sv{position:absolute;inset:3em 0 0;display:flex;flex-direction:column;overflow:hidden;padding:0 1.05em;transition:opacity .45s,translate .5s cubic-bezier(.16,1,.3,1)}
.jt-sv>*{flex-shrink:0}
.jt-sv.off{opacity:0;translate:0 1.2em;pointer-events:none}
.jt-pt{display:flex;justify-content:space-between;align-items:center;margin:.3em 0 .7em}
.jt-cb{display:grid;place-items:center;width:2.5em;height:2.5em;border-radius:50%;background:#1C1C1E;color:#2DBB2D}.jt-cb svg{width:1.2em;height:1.2em}
.jt-ps{display:flex;align-items:center;gap:.5em;height:2.5em;padding:0 .9em;border-radius:999px;background:#1C1C1E;color:#8E8E93}
.jt-pc{display:flex;gap:.4em;margin:.8em 0 .6em;white-space:nowrap}
.jt-pc span{display:inline-flex;align-items:center;gap:.35em;height:2.1em;padding:0 .8em;border-radius:999px;background:#1C1C1E;font-weight:600;font-size:.92em}
.jt-pc span.on{background:#008000}.jt-pc em{font-style:normal;color:#8E8E93;font-weight:500}.jt-pc span.on em{color:#D6F2D6}
.jt-pc i{width:.45em;height:.45em;border-radius:50%}
.jt-tod{font-size:1.15em;font-weight:600;color:#8E8E93;margin:.2em 0 .1em}
.jt-mm{padding:.75em 0;border-bottom:1px solid rgba(255,255,255,.1);font:1.06em/1.35 "New York",ui-serif,Georgia,serif}
.jt-mm p{margin:0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.jt-mm small{display:flex;align-items:center;gap:.35em;margin-top:.3em;color:#8E8E93;font:.78em -apple-system,sans-serif}.jt-mm small i{width:.45em;height:.45em;border-radius:50%}
.jt-mm.new{overflow:hidden;animation:jtrow .8s cubic-bezier(.16,1,.3,1) both;background:linear-gradient(90deg,rgba(126,226,126,.14),transparent);border-radius:.5em}
.jt-pf{position:absolute;left:0;right:0;bottom:0;height:9em;display:flex;align-items:center;justify-content:center;gap:2.1em;padding-bottom:1.6em;background:linear-gradient(transparent,#000 40%)}
.jt-pf .s{display:grid;place-items:center;width:2.9em;height:2.9em;border-radius:50%;background:#1C1C1E;color:#2DBB2D}.jt-pf .s svg{width:1.25em;height:1.25em}
.jt-pf .m{position:relative;display:grid;place-items:center;width:4.6em;height:4.6em;border-radius:50%;background:#008000;color:#fff;box-shadow:0 0 0 .6em rgba(0,128,0,.25);transition:scale .15s}.jt-pf .m svg{width:1.9em;height:1.9em}
.jt-pf small{position:absolute;bottom:1.4em;color:#8E8E93;font-size:.85em}
.jt-rtop{display:flex;align-items:center;gap:.6em;margin:.3em 0 1em;font-weight:600;font-variant-numeric:tabular-nums}
.jt-rtop .rd{width:.6em;height:.6em;border-radius:50%;background:#FF453A}
.jt-rtop em{margin-left:auto;font-style:normal;color:#8E8E93}
.jt-rtx{font:1.62em/1.32 "New York",ui-serif,Georgia,serif;flex:1 1 0!important;min-height:0;overflow:hidden}
.jt-rtx .g{color:#6E6E73}
.jt-rwv{display:flex;align-items:center;justify-content:center;gap:.18em;height:4em;margin-bottom:.8em}
.jt-rwv i{width:.22em;height:3.4em;border-radius:1em;background:#2DBB2D;scale:1 .1;animation:jtbar .5s ease-in-out infinite alternate}
.jt-rwv i:nth-child(odd){background:#7ED67E}
.jt-rbt{display:flex;justify-content:center;gap:2.4em;padding-bottom:2.2em;text-align:center;font-size:.85em;color:#8E8E93}
.jt-rbt b{display:grid;place-items:center;width:3.7em;height:3.7em;margin:0 auto .4em;border-radius:50%;background:#2C2C2E;color:#fff}
.jt-rbt b.st{width:4.6em;height:4.6em;margin-top:-.45em;background:#FF453A;box-shadow:0 0 0 .55em rgba(255,69,58,.22);transition:scale .15s}
.jt-rbt b svg{width:1.3em;height:1.3em}
/* Messages with the Glyph keyboard */
.jt-msg{position:absolute;inset:3em 0 0;display:flex;flex-direction:column}
.jt-msg .who{display:flex;flex-direction:column;align-items:center;gap:.3em;padding:.2em 0 .7em;border-bottom:1px solid rgba(255,255,255,.08)}
.jt-msg .av{display:grid;place-items:center;width:3em;height:3em;border-radius:50%;background:linear-gradient(#8E8E93,#636366);font-weight:700;font-size:1.05em}
.jt-msg .who b{font-size:.85em;font-weight:600}
.jt-msg .back{position:absolute;left:1em;top:.6em;display:grid;place-items:center;width:2.3em;height:2.3em;border-radius:50%;background:#1C1C1E}.jt-msg .back svg{width:1.1em;height:1.1em}
.jt-thr{flex:1;display:flex;flex-direction:column;justify-content:flex-end;gap:.4em;padding:.8em .9em;overflow:hidden;-webkit-mask:linear-gradient(transparent,#000 1.6em);mask:linear-gradient(transparent,#000 1.6em)}
.jt-bub{max-width:78%;padding:.5em .85em;border-radius:1.2em;background:#262628;align-self:flex-start;font-size:.98em;line-height:1.32;animation:jtin .45s cubic-bezier(.16,1,.3,1) both}
.jt-bub.me{align-self:flex-end;background:#0A84FF}
.jt-msg .jt-cmp{display:flex;align-items:center;gap:.5em;padding:.45em .7em .6em}
.jt-msg .jt-cmp .jt-plb{display:grid;place-items:center;width:2.1em;height:2.1em;border-radius:50%;background:#1C1C1E;color:#C7C7CC}.jt-msg .jt-cmp .jt-plb svg{width:1em;height:1em}
.jt-msg .fld{flex:1;min-height:2.2em;display:flex;align-items:center;padding:.3em .9em;border-radius:1.1em;border:1px solid rgba(255,255,255,.16);font-size:.95em;line-height:1.3;color:#F5F5F7}
.jt-msg .fld.ph{color:#636366}
.jt-msg .up{display:grid;place-items:center;width:1.8em;height:1.8em;border-radius:50%;background:#0A84FF;opacity:0;scale:.5;transition:opacity .3s,scale .3s}.jt-msg .up.on{opacity:1;scale:1}.jt-msg .up svg{width:1em;height:1em}
.jt-kb{background:#2A2A2C;border-radius:1.3em 1.3em 0 0;padding:.9em .7em 1.1em}
.jt-kb .kt{min-height:3.9em;display:flex;gap:.6em;font-size:.95em;line-height:1.35;padding:0 .3em}
.jt-kb .kt p{flex:1;margin:0}.jt-kb .kt p .g{color:#8E8E93}.jt-kb .kt span{color:#8E8E93}
.jt-kb .ks{display:grid;place-items:center;margin:.6em 0 .8em}
.jt-kb .ks b{display:grid;place-items:center;width:3.6em;height:3.6em;border-radius:50%;background:#FF453A;box-shadow:0 0 0 0 rgba(255,69,58,.4);animation:jtring 1.6s ease-out infinite;transition:background .3s,scale .15s}
.jt-kb .ks b i{width:1.15em;height:1.15em;border-radius:.2em;background:#fff}
.jt-kb.idle .ks b{background:#008000;animation:none}.jt-kb.idle .ks b i{display:none}
.jt-kb .ks b svg{display:none;width:1.5em;height:1.5em;color:#fff}.jt-kb.idle .ks b svg{display:block}
@keyframes jtring{to{box-shadow:0 0 0 .9em rgba(255,69,58,0)}}
.jt-kb .kr{display:grid;grid-template-columns:3.4em 1fr 3em 3em;gap:.45em}
.jt-kb .kr span{display:grid;place-items:center;height:2.6em;border-radius:.5em;background:#48484A;font-size:.92em}.jt-kb .kr svg{width:1.1em;height:1.1em}
.jt-cap{position:absolute;top:50%;translate:0 -50%;max-width:14%;transition:opacity .5s;color:#D3E6D6;font-size:1.1em;line-height:1.4}
.jt-cap b{display:block;font:800 1.5em/1.05 "Bricolage Grotesque",-apple-system,sans-serif;color:#fff;letter-spacing:-.02em;margin-bottom:.4em}
/* a floor under the small labels, so a mid-size window never drops below a readable size */
.jt-r{font-size:max(1.3cqw,8.6px)}.jt-scr{font-size:max(.98em,2.1cqh)}
.jt-sh,.jt-si em,.jt-dr small,.jt-ci small,.jt-chip,.jt-lvt,.jt-tabs em,.jt-pill .row,.jt-mm small,.jt-pf small,.jt-rbt,.jt-msg .who b,.jt-kb .kr span,.jt-pc span,.jt-sel,.jt-day,.jt-fn{font-size:max(var(--f),7.8px)}
.jt-sh{--f:.78em}.jt-si em{--f:.82em}.jt-dr small{--f:.8em}.jt-ci small,.jt-chip,.jt-pill .row,.jt-pf small,.jt-rbt,.jt-msg .who b{--f:.86em}.jt-lvt{--f:1em}.jt-tabs em{--f:.8em}.jt-mm small{--f:.8em}.jt-kb .kr span,.jt-pc span,.jt-sel,.jt-fn{--f:.92em}.jt-day{--f:.88em}
@container (max-width:680px){.jt-cap{display:none}}
/* small windows (the 1024px page, the narrow home stage): bigger type, less on screen, never smaller text */
@container (max-width:620px){
.jt-r{font-size:2.1cqw}
.jt-mac{grid-template-columns:minmax(0,1fr)}.jt-side{display:none}
.jt-bar{height:3.2em;padding:0 .7em}.jt-q{flex-basis:42%}
.jt-dict{padding:.9em 1.1em 0}.jt-h1{font-size:1.75em}
.jt-stats{margin:.6em -1.1em 0;padding-bottom:.55em}.jt-stats b{font-size:1.45em}.jt-stats span{font-size:.9em}
.jt-day{margin-top:.7em;font-size:.9em}.jt-dr{grid-template-columns:4.9em minmax(0,1fr);padding:.45em 0}.jt-dr small{font-size:.82em}
.jt-mail{left:5%;top:12%;width:90%}.jt-mail .bd{min-height:6.5em}
.jt-pill{width:74%}.jt-pill.small{width:22%}.jt-pill .wd{max-height:5.4em;padding:.75em 1.1em .65em}.jt-pill .row{font-size:.9em;height:2.6em}
.jt-fn{right:1.6%;bottom:3.2%;padding:.4em}.jt-fn span{display:none}
.jt-recs{grid-template-columns:37% minmax(0,1fr)}.jt-list{padding:.9em .45em 0}.jt-list .jt-h1{font-size:1.4em}.jt-list .jt-sub{margin-bottom:.4em}
.jt-ci{padding:.5em .5em .55em}.jt-ci small,.jt-chip{font-size:.86em}
.jt-det{padding:1em 1.2em 0;-webkit-mask:linear-gradient(#000 85%,transparent);mask:linear-gradient(#000 85%,transparent)}.jt-det .jt-h1{font-size:1.6em}
.jt-meta{gap:.8em;margin:.3em 0 .5em}.jt-meta span:nth-child(3){display:none}
.jt-det .jt-chips .jt-chip{font-size:.88em;height:1.8em}.jt-tabs{margin:.6em 0 .7em}.jt-tabs span{padding:.3em .75em}
.jt-sum p{line-height:1.45;margin-bottom:.7em}.jt-dec{font-size:1.1em;margin-bottom:.3em}.jt-li{margin:.25em 0}
.jt-tr{grid-template-columns:2.6em minmax(0,1fr);padding:.3em .3em}.jt-tr time{padding-top:1.2em}
.jt-panel{left:3%;width:62%;padding:.75em .9em .7em}.jt-panel .tm{font-size:1.6em}.jt-panel .who{margin-top:.55em;font-size:.92em}
.jt-cap{display:none}.jt-phs{gap:6%}.jt-ph{height:91%;border-radius:2.6em;padding:.4em}
.jt-scr{font-size:3.1cqh;border-radius:2.3em}
.jt-mm small,.jt-pf small,.jt-rbt,.jt-msg .who b{font-size:.92em}
.jt-sb{padding:.45em 1.6em 0}.jt-mm{padding:.6em 0}.jt-mm p{-webkit-line-clamp:2}
.jt-pc span:nth-child(3){display:none}
.jt-rtx{font-size:1.1em}.jt-rtop{margin-bottom:.5em}.jt-rwv{height:2.4em;margin-bottom:.4em}.jt-rwv i{height:2em}.jt-rbt{gap:1.6em;padding-bottom:1.3em}.jt-rbt b{width:2.9em;height:2.9em;margin-bottom:.25em}.jt-rbt b.st{width:3.5em;height:3.5em;margin-top:-.3em;box-shadow:0 0 0 .4em rgba(255,69,58,.22)}
.jt-pf{height:7.5em;padding-bottom:1.5em}.jt-pf small{bottom:1.1em}
.jt-mm .wds{display:none}.jt-rtop{white-space:nowrap}
.jt-msg .who{padding-bottom:.45em}.jt-msg .av{width:2.4em;height:2.4em;font-size:.95em}.jt-thr{padding:.5em .7em}
.jt-kb{padding:.6em .5em .8em}.jt-kb .kt{min-height:2.7em}.jt-kb .ks{margin:.35em 0 .5em}.jt-kb .ks b{width:2.8em;height:2.8em}
.jt-msg .jt-cmp .jt-plb{display:none}.jt-msg .jt-cmp{padding:.35em .6em .45em}.jt-msg .fld{padding:.25em .7em;line-height:1.25}
.jt-kb .kr{grid-template-columns:2.9em minmax(0,1fr) 2.3em 2.3em;gap:.3em}.jt-kb .kr span{height:2.3em}
}
@media (prefers-reduced-motion:reduce){.jt *{animation:none!important;transition:none!important}}
`;
  // line icons (24-unit paths)
  const P = {
    wave: "M3 10v4M7 7v10M11 4v16M15 8v8M19 11v2", note: "M5 4h14v16H5zM8 8h8M8 12h8M8 16h5", dict: "M4 6h3M5.5 6v12M4 18h3M11 7l4 10 4-10M12.5 13h5",
    task: "M4 6h1M4 12h1M4 18h1M9 6h11M9 12h11M9 18h11", fold: "M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z", chev: "M9 6l6 6-6 6",
    user: "M12 12a4 4 0 100-8 4 4 0 000 8M5 20a7 7 0 0114 0", org: "M5 21V4h10v17M15 9h4v12M8 8h1M11 8h1M8 12h1M11 12h1M8 16h1M11 16h1M3 21h18", tag: "M5 9h14M5 15h14M10 4L8 20M16 4l-2 16",
    side: "M4 5h16v14H4zM9 5v14", list: "M5 5h14v14H5zM8 9h8M8 12h8M8 15h6", srch: "M11 18a7 7 0 100-14 7 7 0 000 14M21 21l-5-5",
    cal: "M5 6h14v14H5zM5 10h14M9 4v4M15 4v4", clock: "M12 21a9 9 0 100-18 9 9 0 000 18M12 7v5l3 2", plus: "M12 5v14M5 12h14",
    pause: "M8 5v14M16 5v14", up: "M12 19V5M5 12l7-7 7 7", sign: "M12 21V3M12 5h7l-2 3 2 3h-7M12 13H6l-2-2 2-2h6",
    mic: "M12 3a3 3 0 00-3 3v6a3 3 0 006 0V6a3 3 0 00-3-3M5 11a7 7 0 0014 0M12 18v3", cam: "M4 8h3l2-2h6l2 2h3v11H4zM12 17a3.5 3.5 0 100-7 3.5 3.5 0 000 7",
    edit: "M4 20h4L19 9l-4-4L4 16zM14 6l4 4", check: "M5 12l5 5 9-10", dots: "M6 12h.01M12 12h.01M18 12h.01", down: "M6 9l6 6 6-6", back: "M15 6l-6 6 6 6",
    del: "M21 5H9l-6 7 6 7h12zM12 9l6 6M18 9l-6 6", ret: "M20 5v6a3 3 0 01-3 3H5M9 10l-4 4 4 4", glb: "M12 21a9 9 0 100-18 9 9 0 000 18M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18",
  };
  const ic = (k, w = 2) => I(P[k], w).replace("<svg ", '<svg class="ic" ');
  const bars = (n, cls = "") => Array.from({ length: n }, (_, i) => `<i style="--h:${(.35 + Math.abs(Math.sin(i * 1.7)) * .65).toFixed(2)};animation-delay:${(-(i * .137) % .5).toFixed(2)}s;animation-duration:${(.38 + (i * 7 % 5) * .06).toFixed(2)}s"${cls}></i>`).join("");
  const si = (icon, name, n, on) => `<div class="jt-si${on ? " on" : ""}" data-n="${name}">${ic(icon)}${name}<em>${n}</em></div>`;
  const side = `<div class="jt-side"><div class="jt-tl"><i></i><i></i><i></i>${ic("side", 1.8)}</div>
    ${si("wave", "All recordings", 16)}${si("note", "Notes", 7)}${si("dict", "Dictations", 7)}${si("task", "Open tasks", 10)}
    <div class="jt-sh">Domains</div>${si("fold", "Home", 4)}${si("fold", "Recordings", 3)}${si("fold", "Work", 9)}
    <div class="jt-sh">People</div>${si("user", "Kim Park", 3)}${si("user", "Lee Chen", 2)}${si("user", "Pat Doe", 3)}${si("user", "Sam Lee", 4)}
    <div class="jt-sh">Accounts</div>${si("org", "Acme", 4)}${si("org", "Globex", 3)}${si("org", "Northwind", 3)}
    <div class="jt-sh">Tags</div>${si("tag", "budget", 2)}${si("tag", "pricing", 2)}${si("tag", "design", 1)}</div>`;
  const dr = (t, p, a, cls = "") => `<div class="jt-dr ${cls}"><time>${t}</time><div><p>${p}</p><small>${a}</small></div></div>`;
  const MAILTXT = "Hi Sam, the order form for the forty new seats is attached, at the current rate. Let me know if finance needs anything else.";
  const dictPage = () => `<div class="jt-dict"><div class="jt-dtop"><div><div class="jt-h1">Dictations</div><div class="jt-sub">${ic("dict")}What you said into other apps, newest first</div></div><div class="jt-sel">All${ic("down")}</div></div>
    <div class="jt-stats"><div><b data-c="w">90</b><span>words</span></div><div><b data-c="d">7</b><span>dictations</span></div><div><b data-c="k">3</b><span>this week</span></div><div><b>156</b><span>words a minute</span></div></div>
    <div class="jt-day">Friday, Dec 4</div><div class="jt-today">${dr("9:15 AM", 'git commit -m "Recorder panel: show when a jot is private"', "Terminal · glyph-jot")}${dr("8:50 AM", "on my way, five minutes out", "Slack")}</div>
    <div class="jt-day">Thursday, Dec 3</div>${dr("3:40 PM", "best matte green ceramic tile for a kitchen backsplash", "Safari")}${dr("2:02 PM", "Questions for the Globex review: who owns the onboarding flow, and what does done look like for Q1?", "Notes")}
    <div class="jt-day">Wednesday, Dec 2</div>${dr("12:30 PM", "Make the transcript show where I jotted during a recording, with a link to the note.", "Claude · glyph-jot")}${dr("9:05 AM", "Northwind pilot check-in, Thursday at ten", "Calendar")}</div>`;
  const chip = (k, t, cls = "") => `<span class="jt-chip ${cls}">${ic(k)}${t}</span>`;
  const ci = (t, m, chips, cls = "") => `<div class="jt-ci ${cls}"><b>${t}</b><small>${m}</small>${chips ? `<div class="jt-chips">${chips}</div>` : ""}</div>`;
  const recList = () => `<div class="jt-list"><div class="jt-h1">Recordings</div><div class="jt-sub">${ic("wave")}<span data-c="r">16</span> conversations</div><div class="jt-cis">
    ${ci("Acme renewal kickoff", "4:05 PM · 24 min", chip("user", "Sam Lee") + chip("org", "Acme"), "on")}${ci("Voice memo on the walk", "2:05 PM · 9 s")}
    ${ci("Call with the contractor", "Yesterday · 7 min", chip("user", "Lee Chen"))}${ci("Northwind pilot check-in", "Yesterday · 12 min", chip("user", "Pat Doe") + chip("org", "Northwind"))}
    ${ci("Weekly team sync", "Monday · 7 min", chip("user", "Sam Lee") + chip("user", "Kim Park"))}</div></div>`;
  const SUMMARY = "Kim walked through the new onboarding screens: people found the record button in under five seconds. The empty states still read like a manual, so they will be cut to one line and a single action before the beta.";
  const acmeDet = `<div class="jt-det"><div class="jt-h1">Acme renewal kickoff</div><div class="jt-meta"><span>${ic("cal")}Fri, Dec 4 at 4:05 PM</span><span>${ic("clock")}24 min</span><span>${ic("fold")}Work/Acme</span></div>
    <div class="jt-chips">${chip("user", "Sam Lee")}${chip("org", "Acme")}${chip("tag", "renewal")}${chip("tag", "pricing")}</div>
    <div class="jt-tabs"><span class="on">Summary</span><span>Transcript</span><span>Action items<em>2</em></span></div>
    <div class="jt-sum"><p>Sam wants the Acme renewal signed before the budget freeze. We offered to hold this year's price if they sign by the end of the month, and to price the forty new seats at the current rate.</p>
    <div class="jt-dec">${ic("sign")}Decisions</div><div class="jt-li">Hold this year's price for a signature by December 31</div><div class="jt-li">Price the new seats at the current rate for two years</div></div></div>`;
  const TR = [["0:00", "Kim Park", "The new onboarding screens tested well, people found the record button in under five seconds."], ["0:06", "Me", "Great. What about the empty states?"],
    ["0:09", "Kim Park", "Those still read like a manual. We should cut them to one line and a single action."], ["0:15", "Me", "Agreed. Let's do that before the beta."]];
  // phones
  const sb = `<div class="jt-isl"></div><div class="jt-sb">9:41<span>${I("M2 9a15 15 0 0120 0M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0M12 19.5h.01", 2.4).replace("<svg ", '<svg style="width:1.1em;height:1.1em" ')}<i></i></span></div>`;
  const mm = (t, m, tag, hue, cls = "") => `<div class="jt-mm ${cls}"><p>${t}</p><small>${m.replace(" · ", '<span class="wds"> · ')}</span> · <i style="background:${hue}"></i>${tag}</small></div>`;
  const home = `<div class="jt-sv jt-home"><div class="jt-pt"><span class="jt-cb">${I(P.dots, 3)}</span><span class="jt-cb">${I("M12 21a9 9 0 100-18 9 9 0 000 18M8 12l3 3 5-6", 2)}</span></div>
    <div class="jt-ps">${ic("srch")}Search memos</div>
    <div class="jt-pc"><span class="on">All <em data-c="all">5</em></span><span><i style="background:#FF6961"></i>Work <em>2</em></span><span><i style="background:#40C8E0"></i>Ideas <em data-c="ideas">1</em></span></div>
    <div class="jt-tod">Today</div><div class="jt-mms">${mm("Call Sam Lee about the Austin office. He needs the floor plan and the lease numbers by Thursday.", "10:45 AM · 18 words", "Work", "#FF6961")}
    ${mm("Idea: onboarding starts with one question, not a form. Ask what they want to get done this week.", "9:15 AM · 18 words", "Ideas", "#40C8E0")}
    ${mm("Northwind kickoff went well. Three next steps: pricing page, the demo video, and a beta list.", "8:30 AM · 17 words", "Work", "#FF6961")}</div>
    <div class="jt-pf"><span class="s">${I(P.cam)}</span><span class="m">${I(P.mic, 2.2)}</span><span class="s">${I(P.edit)}</span><small>Tap to talk</small></div></div>`;
  const recScr = `<div class="jt-sv jt-prec off"><div class="jt-rtop"><span class="jt-cb">${I(P.down, 2.4)}</span><i class="rd"></i><span class="t">0:00</span><em><span class="n">0</span> words</em></div>
    <div class="jt-rtx"></div><div class="jt-rwv">${bars(30)}</div><div class="jt-rbt"><div><b>${I(P.pause, 3)}</b>Pause</div><div><b class="st"><i style="width:1.3em;height:1.3em;border-radius:.25em;background:#fff"></i></b>Stop</div></div></div>`;
  const PHTXT = "Okay, so the idea for the next chapter is that every great sales call starts with a thesis. Not a pitch, a point of view about the customer.";
  const KBTXT = "Running late, save me a seat by the window.";
  const msgScr = `<div class="jt-msg"><span class="back">${I(P.back, 2.4)}</span><div class="who"><span class="av">KP</span><b>Kim Park ›</b></div>
    <div class="jt-thr"><div class="jt-bub">Doors open at 7. Are you still coming tonight?</div></div>
    <div class="jt-cmp"><span class="jt-plb">${I(P.plus, 2.4)}</span><div class="fld ph">iMessage</div><span class="up">${I(P.up, 2.8)}</span></div>
    <div class="jt-kb idle"><div class="kt"><p></p><span>End</span></div><div class="ks"><b><i></i>${I(P.mic, 2.2)}</b></div>
    <div class="kr"><span>ABC</span><span>space</span><span>${I(P.del)}</span><span>${I(P.ret)}</span></div></div></div>`;
  const ptrSvg = '<svg class="jt-ptr" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  const mount = (host, opts = {}) => {
    if (!document.getElementById("live-jot")) { const s = document.createElement("style"); s.id = "live-jot"; s.textContent = CSS; document.head.append(s); }
    host.innerHTML = `<div class="live jt" aria-hidden="true"><div class="jt-r">
      <div class="jt-mac">${side}<div class="jt-main"><div class="jt-bar"><span class="jt-rb">${ic("list", 1.8)}</span><span class="jt-q">${ic("srch")}Search</span><span class="jt-rec"><i></i><span>Record</span></span></div><div class="jt-page"></div></div>
        <div class="jt-mail off"><div class="mh"><i></i><i></i><i></i><b>New Message</b><span class="snd">${I(P.up, 2.6)}</span></div><div class="fl">To:<span class="to">Sam Lee</span></div><div class="fl">Subject:<span>Order form</span></div><div class="bd"></div></div>
        <div class="jt-fn off"><kbd>fn</kbd><span>Hold to jot</span></div>
        <div class="jt-pill off"><div class="wd"><div></div></div><div class="row"><img src="/family/jot-tile.svg" alt=""><span class="nm">Glyph Jot</span><span class="bars">${bars(22)}</span><i class="dot"></i><span class="tm">0:00</span><span class="wc">0 words</span><span class="ok">${I(P.check, 3)}</span></div></div>
        <div class="jt-panel off"><div class="tp"><i class="rd"></i><span class="tm">0:00</span><span class="wv">${bars(30)}</span><span class="pb">${I(P.pause, 3)}</span><span class="pb st"><i style="width:.9em;height:.9em;border-radius:.15em;background:#fff"></i></span></div><div class="who"><span class="ph">Who is this with? Add people, accounts, #tags</span></div></div>
      </div>
      <div class="jt-stage"><canvas></canvas><div class="jt-phs"><div class="jt-ph p1"><div class="jt-scr">${sb}${home}${recScr}</div></div><div class="jt-ph p2"><div class="jt-scr">${sb}${msgScr}</div></div></div>
        <div class="jt-cap c1" style="left:2.5%"><b>The Glyph app</b>Tap to talk. Every memo, tagged.</div><div class="jt-cap c2" style="right:2.5%;text-align:right"><b>Talk in any app</b>The keyboard types what you say.</div></div>
      ${ptrSvg}<i class="jt-tap"></i></div></div>`;
    const lv = $(".jt-r", host), page = $(".jt-page", lv), ptr = $(".jt-ptr", lv), tap = $(".jt-tap", lv);
    const mail = $(".jt-mail", lv), fn = $(".jt-fn", lv), pill = $(".jt-pill", lv), panel = $(".jt-panel", lv), rec = $(".jt-rec", lv);
    G.night($(".jt-stage canvas", lv), { seed: 4, stars: 60, sky: .6, moon: (w, h) => [w * .08, h * .13, Math.max(10, h * .035)], phone: false, hills: [[.1, .4], [0, 1]], scale: (w) => Math.max(.6, w / 1000) });
    const sideOn = (n) => $$(".jt-si", lv).forEach((x) => x.classList.toggle("on", x.dataset.n === n));
    // A wait that pauses off screen and stops when a tab is picked.
    let gen = 0, seen = true; const STOP = {};
    new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(lv);
    // It also ends the loop for good once the window leaves the document (the home page drops it when its slide hides).
    const wait = async (ms) => { const g = gen; await sleep(ms); while ((!seen || document.hidden) && lv.isConnected) await sleep(300); if (g !== gen || !lv.isConnected) throw STOP; };
    const at = (el, fx = .5, fy = .5) => { const L = lv.getBoundingClientRect(), b = el.getBoundingClientRect(); return `${b.left - L.left + b.width * fx}px ${b.top - L.top + b.height * fy}px`; };
    const point = async (el, fx = .45, fy = .5) => { ptr.style.opacity = 1; ptr.style.translate = at(el, fx, fy); await wait(950); };
    const click = async (el) => { await point(el); el.classList.add("press"); await wait(160); el.classList.remove("press"); };
    const touch = async (el) => { tap.style.opacity = 1; tap.style.translate = at(el); await wait(850); tap.classList.add("down"); el.classList.add("press"); await wait(180); tap.classList.remove("down"); el.classList.remove("press"); await wait(150); tap.style.opacity = 0; };
    const count = (el, to, ms = 900) => { const from = parseInt(el.textContent) || 0, t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / ms); el.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
    const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    // words arrive: settled ones bright, the last few still being guessed
    const stream = async (el, text, per, onWord) => { const w = text.split(" "); for (let i = 1; i <= w.length; i++) { const g = Math.min(3, w.length - i); el.innerHTML = w.slice(0, i - g).join(" ") + (g ? ` <span class="g">${w.slice(i - g, i).join(" ")}</span>` : ""); onWord?.(i); await wait(per); } };
    const reset = () => {
      ptr.style.opacity = 0; tap.style.opacity = 0; lv.classList.remove("phones");
      mail.className = "jt-mail off"; fn.className = "jt-fn off"; pill.className = "jt-pill off"; panel.className = "jt-panel off";
      rec.className = "jt-rec"; $("span", rec).textContent = "Record"; $(".bd", mail).textContent = ""; $(".jt-pill .wd div", lv).textContent = "";
      $$(".jt-si", lv).forEach((x) => { if (x.dataset.n === "Dictations") $("em", x).textContent = 7; if (x.dataset.n === "All recordings") $("em", x).textContent = 16; });
    };

    // 1. Hold fn: the words go into Mail, and the dictation joins the library.
    const s1 = async (fin) => {
      reset(); sideOn("Dictations"); page.innerHTML = dictPage();
      const bd = $(".bd", mail), wd = $(".jt-pill .wd div", lv), tm = $(".jt-pill .tm", lv), wc = $(".jt-pill .wc", lv);
      if (fin) {
        $(".jt-today", page).insertAdjacentHTML("afterbegin", dr("10:02 AM", MAILTXT, "Mail", "new"));
        $('[data-c="w"]', page).textContent = 112; $('[data-c="d"]', page).textContent = 8; $('[data-c="k"]', page).textContent = 4; $('.jt-si[data-n="Dictations"] em', lv).textContent = 8;
        return;
      }
      await wait(900); mail.classList.remove("off"); await wait(700); bd.classList.add("typing");
      await wait(500); fn.classList.remove("off"); await wait(450); fn.classList.add("down");
      pill.classList.remove("off"); pill.classList.add("talk"); await wait(400);
      const t0 = performance.now(), ti = setInterval(() => (tm.textContent = clock(Math.floor((performance.now() - t0) / 1000))), 250);
      try { await stream(wd, MAILTXT, 175, (n) => (wc.textContent = `${n} words`)); await wait(500); } finally { clearInterval(ti); }
      wd.textContent = MAILTXT;
      fn.classList.remove("down"); pill.classList.remove("talk"); pill.classList.add("small"); await wait(350);
      for (let i = 1; i <= MAILTXT.length; i += 3) { bd.textContent = MAILTXT.slice(0, i); await wait(14); }
      bd.textContent = MAILTXT; pill.classList.add("done"); await wait(1200);
      fn.classList.add("off"); bd.classList.remove("typing");
      const snd = $(".snd", mail); await click(snd); mail.classList.add("gone"); ptr.style.opacity = 0; pill.classList.add("off");
      await wait(500);
      $(".jt-today", page).insertAdjacentHTML("afterbegin", dr("10:02 AM", MAILTXT, "Mail", "new"));
      count($('[data-c="w"]', page), 112); count($('[data-c="d"]', page), 8); count($('[data-c="k"]', page), 4); $('.jt-si[data-n="Dictations"] em', lv).textContent = 8;
      await wait(3400);
    };

    // 2. Record a meeting: the panel, the live transcript, then the summary and the decisions.
    const s2 = async (fin) => {
      reset(); sideOn("All recordings");
      page.innerHTML = `<div class="jt-recs">${recList()}${acmeDet}</div>`;
      const det = () => $(".jt-det", page);
      const done = (anim) => {
        $$(".jt-ci", page).forEach((x) => x.classList.remove("on"));
        const top = $(".jt-ci.live-row", page); if (top) top.outerHTML = ci("Globex design review", "Just now · 0:18", chip("user", "Kim Park") + chip("org", "Globex"), "on");
        det().outerHTML = `<div class="jt-det"><div class="jt-h1">Globex design review</div><div class="jt-meta"><span>${ic("cal")}Fri, Dec 4 at 10:30 AM</span><span>${ic("clock")}18 s</span><span>${ic("fold")}Work/Globex</span></div>
          <div class="jt-chips">${chip("user", "Kim Park")}${chip("org", "Globex")}${chip("tag", "design")}${chip("plus", "", "add")}</div>
          <div class="jt-tabs"><span class="on">Summary</span><span>Transcript</span><span>Action items<em>0</em></span></div><div class="jt-sum"><p></p></div></div>`;
        const p = $(".jt-sum p", page); p.innerHTML = SUMMARY.split(" ").map((w) => `<span class="w${anim ? "" : " on"}">${w}</span>`).join(" ");
        return p;
      };
      const finish = async (anim) => {
        const p = done(anim), sum = $(".jt-sum", page), n = $(".jt-tabs em", page);
        if (anim) for (const w of $$(".w", p)) { w.classList.add("on"); await wait(38); }
        sum.insertAdjacentHTML("beforeend", `<div class="jt-dec">${ic("sign")}Decisions</div>`); if (anim) await wait(350);
        for (const t of ["Cut every empty state to one line and a single action", "Ship it before the beta"]) { sum.insertAdjacentHTML("beforeend", `<div class="jt-li">${t}</div>`); if (anim) await wait(450); }
        if (anim) { n.parentElement.classList.add("press"); count(n, 2, 600); await wait(200); n.parentElement.classList.remove("press"); } else n.textContent = 2;
      };
      if (fin) { $(".jt-cis", page).insertAdjacentHTML("afterbegin", '<div class="jt-ci live-row"></div>'); await finish(false); $('.jt-si[data-n="All recordings"] em', lv).textContent = 17; $('[data-c="r"]', page).textContent = 17; return; }
      await wait(1000); await click(rec);
      rec.classList.add("on"); $("span", rec).textContent = "0:00"; ptr.style.opacity = 0;
      $$(".jt-ci", page).forEach((x) => x.classList.remove("on"));
      $(".jt-cis", page).insertAdjacentHTML("afterbegin", `<div class="jt-ci new on live-row"><b>Recording</b><small class="jt-lvt">Recording · <span class="lt">0:00</span></small></div>`);
      det().outerHTML = `<div class="jt-det"><div class="jt-h1">Recording</div><div class="jt-meta"><span>${ic("cal")}Fri, Dec 4 at 10:30 AM</span><span>${ic("fold")}Recordings</span></div><div class="jt-liveh"><i></i>Live transcript</div><div class="jt-trs"></div></div>`;
      panel.classList.remove("off");
      const t0 = performance.now(), tick = () => { const s = clock(Math.floor((performance.now() - t0) / 1000)); $("span", rec).textContent = s; $(".tm", panel).textContent = s; const lt = $(".lt", page); if (lt) lt.textContent = s; };
      const ti = setInterval(tick, 250);
      try {
        const who = $(".who", panel), trs = $(".jt-trs", page);
        const line = async ([t, name, text]) => {
          trs.insertAdjacentHTML("beforeend", `<div class="jt-tr"><time>${t}</time><div><b class="${name === "Me" ? "me" : ""}">${name}</b><p></p></div></div>`);
          await stream(trs.lastElementChild.querySelector("p"), text, 120);
          trs.lastElementChild.querySelector("p").textContent = text;
        };
        await wait(500); await line(TR[0]);
        // who is this with: typed into the panel, turning into chips
        who.innerHTML = '<span class="typ"></span>'; const typ = $(".typ", who);
        for (const [k, t] of [["user", "Kim Park"], ["org", "Globex"], ["tag", "design"]]) {
          for (const c of t) { typ.textContent += c; await wait(55); }
          typ.insertAdjacentHTML("beforebegin", chip(k, t, "pop")); typ.textContent = ""; await wait(250);
        }
        await line(TR[1]); await line(TR[2]); await line(TR[3]);
        await wait(500); await click($(".pb.st", panel));
      } finally { clearInterval(ti); }
      panel.classList.add("off"); rec.className = "jt-rec"; $("span", rec).textContent = "Record"; ptr.style.opacity = 0;
      $('.jt-si[data-n="All recordings"] em', lv).textContent = 17; count($('[data-c="r"]', page), 17, 500);
      await wait(500); await finish(true);
      await wait(3600);
    };

    // 3. The Glyph app on iPhone: tap to talk, the words in big type, a new memo in the list.
    const s3 = async (fin) => {
      reset(); lv.classList.add("phones");
      const p1 = $(".p1", lv), p2 = $(".p2", lv); p1.classList.remove("dim"); p2.classList.add("dim");
      $(".c1", lv).style.opacity = 1; $(".c2", lv).style.opacity = .45;
      const hm = $(".jt-home", lv), rs = $(".jt-prec", lv), list = $(".jt-mms", hm), all = $('[data-c="all"]', hm), ideas = $('[data-c="ideas"]', hm);
      $$(".jt-mm.new", hm).forEach((x) => x.remove()); all.textContent = 5; ideas.textContent = 1; hm.classList.remove("off"); rs.classList.add("off");
      const add = (cls) => { list.insertAdjacentHTML("afterbegin", mm(PHTXT, "Just now · 26 words", "Ideas", "#40C8E0", cls)); all.textContent = 6; ideas.textContent = 2; };
      if (fin) { add(""); return; }
      await wait(1100); await touch($(".jt-pf .m", hm));
      hm.classList.add("off"); rs.classList.remove("off");
      const tx = $(".jt-rtx", rs), t = $(".t", rs), n = $(".n", rs); tx.textContent = ""; n.textContent = 0;
      const t0 = performance.now(), ti = setInterval(() => (t.textContent = clock(Math.floor((performance.now() - t0) / 1000))), 250);
      try { await wait(500); await stream(tx, PHTXT, 190, (i) => (n.textContent = i)); tx.textContent = PHTXT; await wait(700); await touch($(".st", rs)); } finally { clearInterval(ti); }
      rs.classList.add("off"); hm.classList.remove("off"); await wait(450); add("new");
      await wait(3200);
    };

    // 4. The Glyph keyboard in Messages: talk, and the words land in the message.
    const s4 = async (fin) => {
      reset(); lv.classList.add("phones");
      const p1 = $(".p1", lv), p2 = $(".p2", lv); p2.classList.remove("dim"); p1.classList.add("dim");
      $(".c1", lv).style.opacity = .45; $(".c2", lv).style.opacity = 1;
      const kb = $(".jt-kb", lv), kt = $(".kt p", kb), fld = $(".fld", lv), up = $(".up", lv), thr = $(".jt-thr", lv);
      $$(".jt-bub.me", thr).forEach((x) => x.remove()); kb.classList.add("idle"); kt.textContent = ""; fld.textContent = "iMessage"; fld.className = "fld ph"; up.classList.remove("on");
      if (fin) { thr.insertAdjacentHTML("beforeend", `<div class="jt-bub me">${KBTXT}</div>`); return; }
      await wait(1000); await touch($(".ks b", kb)); kb.classList.remove("idle");
      await wait(400); await stream(kt, KBTXT, 200); kt.textContent = KBTXT; await wait(600);
      await touch($(".ks b", kb)); kb.classList.add("idle");
      fld.className = "fld typing"; fld.textContent = "";
      for (let i = 1; i <= KBTXT.length; i += 2) { fld.textContent = KBTXT.slice(0, i); await wait(16); }
      fld.textContent = KBTXT; up.classList.add("on"); await wait(700);
      await touch(up); thr.insertAdjacentHTML("beforeend", `<div class="jt-bub me">${KBTXT}</div>`);
      fld.className = "fld ph"; fld.textContent = "iMessage"; up.classList.remove("on"); kt.textContent = "";
      await wait(3400);
    };

    const scenes = [s1, s2, s3, s4];
    const run = async (i) => {
      const g = ++gen;
      window.__lvjot = (window.__lvjot || 0) + 1;
      try { for (;;) { opts.onScene?.(i); await scenes[i](false); if (g !== gen) return; lv.style.opacity = .0; lv.style.transition = "opacity .5s"; await wait(500); lv.style.opacity = 1; i = (i + 1) % scenes.length; } }
      catch (e) { if (e !== STOP) throw e; lv.style.opacity = 1; } finally { window.__lvjot--; }
    };
    host.lvGo = (i) => { if (still) { gen++; scenes[i](true); opts.onScene?.(i); } else run(i); };
    if (still) { scenes[0](true); opts.onScene?.(0); return; }
    run(+(new URLSearchParams(location.search).get("lv") || 0) % scenes.length);
  };
  (G.apps ||= {}).jot = mount;

  // On /jot: the window takes the place of the screenshots, and the tabs follow the scenes.
  if (document.body.dataset.page !== "jot") return;
  const fill = $(".right .fill"); if (!fill) return;
  const seg = $(".right .seg"), bs = seg ? $$("button", seg) : [], rt = $(".right");
  // the page's own rotation (its inline script) stops, now and again once that script has run
  const stopRot = () => { try { clearTimeout(vt); } catch {} }; stopRot(); document.addEventListener("DOMContentLoaded", stopRot); addEventListener("load", stopRot);
  for (const t of ["mouseenter", "mouseleave"]) document.addEventListener(t, (e) => { if (e.target === rt) e.stopImmediatePropagation(); }, true);
  $$(".view", fill).forEach((v) => (v.style.display = "none"));
  const host = document.createElement("div"); host.style.cssText = "position:absolute;inset:0"; fill.append(host);
  fill.dataset.ar = "1.6"; dispatchEvent(new Event("resize"));
  const keys = ["mac", "record", "iphone", "keyboard"];
  const sel = (i) => bs.forEach((b) => { const on = b.dataset.k === keys[i]; if (on && b.getAttribute("aria-selected") === "true") { b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; } b.setAttribute("aria-selected", on); });
  if (seg) {
    if (!document.getElementById("live-jot-tabs")) { const s = document.createElement("style"); s.id = "live-jot-tabs"; s.textContent = "body[data-page=jot] .right .seg button[aria-selected=true]::after{animation-duration:var(--lvdur,12s)}"; document.head.append(s); }
    seg.style.setProperty("--lvdur", "12s");
    seg.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return; e.stopImmediatePropagation();
      const i = keys.indexOf(b.dataset.k); if (i < 0) return; host.lvGo(i);
      try { track("jot_view", { view: b.dataset.k }); } catch {}
    }, true);
  }
  mount(host, { onScene: (i) => { seg?.style.setProperty("--lvdur", [13, 17, 11, 10][i] + "s"); sel(i); } });
})();
