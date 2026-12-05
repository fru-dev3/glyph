// /crm: Glyph CRM's window, playing itself (the real sidebar: Entities, Activities, Tags, Library; a person's
// page, an area of life, an org, and search). Registered as GlyphNight.apps.crm(host) so any page can mount it.
(() => {
  const G = window.GlyphNight;
  if (!G) return;
  const { $, $$, sleep, still, I } = G;
  const KEY = "crm";

  // ---------- icons and tints ----------
  const P = {
    people: "M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3 3 0 100-6 3 3 0 000 6M21 19v-1a4 4 0 00-3-3.9M16 4.1a3 3 0 010 5.8",
    pin: "M12 21s-7-6.1-7-11a7 7 0 0114 0c0 4.9-7 11-7 11zM12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5",
    org: "M4 21V5a2 2 0 012-2h8a2 2 0 012 2v16M16 9h3a1 1 0 011 1v11M3 21h18M8 7h4M8 11h4M8 15h4",
    thing: "M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
    hash: "M4 9h16M4 15h16M10 3L8 21M16 3l-2 18",
    cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
    folder: "M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z",
    brief: "M3 8h18v12H3zM8 8V5h8v3M3 13h18",
    family: "M8 8a2.5 2.5 0 100-5 2.5 2.5 0 000 5M16 8a2.5 2.5 0 100-5 2.5 2.5 0 000 5M4 21v-7a4 4 0 018 0v7M12 21v-7a4 4 0 018 0v7",
    heart: "M12 20s-7-4.5-9-9a4.5 4.5 0 018-3.5A4.5 4.5 0 0121 11c-2 4.5-9 9-9 9z",
    shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    coin: "M12 21a9 9 0 100-18 9 9 0 000 18zM14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.6 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5",
    doc: "M14 3H6a1 1 0 00-1 1v16a1 1 0 001 1h12a1 1 0 001-1V8zM14 3v5h5",
    book: "M2 5h7a3 3 0 013 3v12a2 2 0 00-2-2H2zM22 5h-7a3 3 0 00-3 3v12a2 2 0 012-2h8z",
    spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z",
    dup: "M9 11a3 3 0 100-6 3 3 0 000 6M3 20v-1a5 5 0 0110 0v1M17 11l2 2 3-4",
    search: "M11 18a7 7 0 100-14 7 7 0 000 14M21 21l-5-5",
    mic: "M12 3a3 3 0 00-3 3v6a3 3 0 006 0V6a3 3 0 00-3-3zM5 11a7 7 0 0014 0M12 18v3",
    gear: "M12 15a3 3 0 100-6 3 3 0 000 6M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z",
    plus: "M12 5v14M5 12h14",
    attrs: "M4 5h16v14H4zM8 9h8M8 13h8",
    link: "M6 6a2 2 0 100 .1M18 6a2 2 0 100 .1M12 18a2 2 0 100 .1M7.5 7.5l3.5 8.5M16.5 7.5L13 16",
    note: "M4 4h16v16H4zM8 9h8M8 13h5",
    clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2",
    quote: "M4 6h16M4 12h10M4 18h7",
    side: "M4 5h16v14H4zM9 5v14",
    filt: "M4 7h16M7 12h10M10 17h4",
    pen: "M4 20h4L19 9l-4-4L4 16z",
    check: "M5 12l5 5 9-10",
    glass: "M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9",
    more: "M5 12h.01M12 12h.01M19 12h.01",
    up: "M12 19V5M6 11l6-6 6 6",
  };
  const H = { people: "#E0679A", places: "#4CB963", orgs: "#4A90E2", things: "#E5654B", tags: "#2FBF7A", events: "#2BB3B5", projects: "#7B83F0",
    career: "#3FB27F", faith: "#58C26A", family: "#E8834A", health: "#E8735A", insurance: "#E25B45", money: "#E2703A", learning: "#3BB5A6", tax: "#4CBF6B", suggestions: "#3DD13D", duplicates: "#8E918E" };
  const tile = (hue, d, cls = "") => `<i class="cr-tile ${cls}" style="--h:${hue}">${I(d, 2.2)}</i>`;

  // ---------- the vault (made-up demo data) ----------
  const PEOPLE = [["AK", "Alex Kim", "Globex"], ["DW", "Dana Wells", "Insurance agent"], ["JB", "Jordan Blake", "Friend"], ["KL", "Ken Lee", "Property manager"], ["MO", "Maya Ortiz", "Dentist"], ["SP", "Sam Park", "Northwind"]];
  const ORGS = [["", "Acme Homes", "Springfield"], ["", "Bright Dental", "Maya Ortiz"], ["", "Globex", "Alex Kim"], ["", "Northwind Insurance", "Dana Wells"]];
  const PLACES = [["", "Riverside Park", "Springfield"], ["", "Springfield", "Home"], ["", "Union Station", "Springfield"], ["", "Westmark", "Acme Homes office"]];
  const DET = {
    "Maya Ortiz": { ini: "MO", hue: H.people, kind: "Person", kp: P.people, also: "also Dr Ortiz",
      attrs: [["Role", "Dentist"], ["Phone", "+1 555 0178"]], links: [["Works at", [["org", "Bright Dental"]]], ["Lives in", [["place", "Springfield"]]]],
      notes: [["Sun 25 Oct", "Cleaning moved to November 12."]], disc: "Gentle, runs on time. Book mornings." },
    "Ken Lee": { ini: "KL", hue: H.people, kind: "Person", kp: P.people, also: "also Ken",
      attrs: [["Role", "Property manager"], ["Phone", "+1 555 0142"], ["Birthday", "March 14"]],
      links: [["Works at", [["org", "Acme Homes"]]], ["Lives in", [["place", "Springfield"]]], ["Friend of", [["person", "Jordan Blake", "JB"]]], ["Attended", [["event", "Springfield Open House"]]]],
      notes: [["Mon 19 Oct", "Sent the October statement early."], ["Fri 2 Oct", "Prefers a text before a call."]], disc: "Manages the two Springfield units. Quick to answer, careful with paperwork." },
    "Acme Homes": { icon: P.org, hue: H.orgs, kind: "Org", kp: P.org, also: "also Acme Homes LLC",
      attrs: [["Website", "acmehomes.example.com"], ["Account", "AH-20931"]], links: [["Based in", [["place", "Springfield"]]], ["Employs", [["person", "Ken Lee", "KL"]]]],
      mention: ["Ken Lee", "## What you've discussed", "Today"], timeline: [["Added to the vault", "Today"]] },
    "Springfield": { icon: P.pin, hue: H.places, kind: "Place", kp: P.pin, also: "also Springfield, IL",
      attrs: [["Kind", "City"], ["Region", "Illinois"]], links: [["Home of", [["person", "Ken Lee", "KL"], ["person", "Maya Ortiz", "MO"]]], ["Base of", [["org", "Acme Homes"]]]],
      mention: ["Ken Lee", "Manages the two Springfield units.", "Mon 19 Oct"], timeline: [["Added to the vault", "Sun 4 Oct"]] },
  };
  const FIND = [ // what search can find: [kind, title, detail]
    ["place", "Springfield", "Place · Home of Ken Lee and Maya Ortiz"], ["event", "Springfield Open House", "Event · Sat 14 Nov · Attended by Ken Lee"],
    ["org", "Acme Homes", "Org · Based in Springfield"], ["person", "Ken Lee", "Person · Lives in Springfield"], ["person", "Sam Park", "Person · Works at Northwind"],
    ["thing", "Spare house keys", "Thing · Kept at Westmark"], ["person", "Maya Ortiz", "Person · Lives in Springfield"], ["org", "Northwind Insurance", "Org · Home and car policies"]];
  const NOTES = [["Ken Lee", "Manages the two Springfield units. Quick to answer."], ["Health", "Called Bright Dental, cleaning moved to Springfield office."]];

  // ---------- the look ----------
  const css = `
.lv-crm{background:#1C1C1E}
.lv-crm .crw{position:absolute;inset:0;display:grid;grid-template-columns:20% minmax(0,1fr);grid-template-rows:minmax(0,1fr);font-size:max(1.4cqw,9.5px);line-height:1.35;color:#F2F2F4;text-align:left;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",sans-serif;background:radial-gradient(70% 60% at 85% 0%,rgba(0,128,0,.07),transparent 70%),#1E1E20;-webkit-font-smoothing:antialiased}
.lv-crm svg{display:block}.lv-crm i{font-style:normal}
.cr-tile{display:grid;place-items:center;flex:none;width:1.55em;height:1.55em;border-radius:.42em;background:color-mix(in srgb,var(--h) 24%,transparent);color:var(--h)}
.cr-tile svg{width:.95em;height:.95em}
.cr-side{position:relative;z-index:2;margin:.45em 0 .45em .45em;border-radius:1em;background:linear-gradient(#2D2D30,#262628);box-shadow:0 0 0 1px rgba(255,255,255,.08),0 .8em 2em rgba(0,0,0,.45);padding:.7em .55em .5em;display:flex;flex-direction:column;gap:.45em;min-height:0;overflow:hidden}
.cr-tl{display:flex;align-items:center;gap:.42em;padding:0 .2em}.cr-tl i{width:.78em;height:.78em;border-radius:50%;background:#FF5F57}.cr-tl i:nth-child(2){background:#FEBC2E}.cr-tl i:nth-child(3){background:#28C840}
.cr-tl b{margin-left:auto;color:#9A9C9E}.cr-tl b svg{width:1.15em;height:1.15em}
.cr-brand{display:flex;align-items:center;gap:.5em;padding:.25em .2em 0;font-weight:700;font-size:1.08em}
.cr-brand img{width:1.6em;height:1.6em;border-radius:.42em;box-shadow:0 .2em .5em rgba(0,0,0,.4)}
.cr-brand em{margin-left:auto;color:#9A9C9E}.cr-brand em svg{width:1.05em;height:1.05em}
.cr-srch{display:flex;align-items:center;gap:.45em;padding:.42em .7em;border-radius:.65em;background:rgba(255,255,255,.07);color:#8E9092;transition:box-shadow .3s,background .3s}
.cr-srch svg{width:1em;height:1em;flex:none}.cr-srch span{flex:1;min-width:0;white-space:nowrap;overflow:hidden}
.cr-srch kbd{font:inherit;font-size:.82em;color:#77797B}
.cr-srch.on{background:rgba(255,255,255,.1);box-shadow:0 0 0 .14em rgba(61,209,61,.55)}.cr-srch.on span{color:#F2F2F4}
.cr-nav{flex:1;min-height:0;overflow:hidden;-webkit-mask:linear-gradient(#000 84%,transparent);mask:linear-gradient(#000 84%,transparent)}
.cr-sh{display:flex;align-items:center;gap:.45em;margin:.55em .3em .2em;font-size:.8em;font-weight:700;letter-spacing:.11em;text-transform:uppercase;color:#A7A9AB}
.cr-sh svg{width:1.3em;height:1.3em;color:var(--h)}.cr-sh em{font-style:normal;color:#6F7173;letter-spacing:0}
.cr-sr{position:relative;display:flex;align-items:center;gap:.55em;padding:.3em .45em;border-radius:.6em;transition:background .35s}
.cr-sr span{flex:1;min-width:0;white-space:nowrap}
.cr-sr small{font-size:.82em;color:#8E9092;font-variant-numeric:tabular-nums}
.cr-sr small.x{display:inline-flex;align-items:center;gap:.15em;padding:.05em .4em;border-radius:.4em;background:rgba(229,101,75,.16);color:#EE8A72}.cr-sr small.x svg{width:.9em;height:.9em}
.cr-sr.on{background:rgba(255,255,255,.11);box-shadow:inset 0 0 0 1px rgba(255,255,255,.05)}
.cr-foot{display:flex;align-items:center;gap:.45em;padding:.35em .3em 0;border-top:1px solid rgba(255,255,255,.07);font-size:.86em;color:#9A9C9E}
.cr-foot i{width:.55em;height:.55em;border-radius:50%;background:#3DD13D;box-shadow:0 0 .5em #3DD13D}
.cr-main{display:grid;grid-template-rows:2.7em minmax(0,1fr);min-width:0;min-height:0}
.cr-top{display:flex;align-items:center;padding:0 .9em}
.cr-pill{display:flex;align-items:center;gap:.7em;padding:.32em .75em;border-radius:999px;background:rgba(255,255,255,.06);box-shadow:0 0 0 1px rgba(255,255,255,.07);color:#9A9C9E}
.cr-pill svg{width:1em;height:1em}.cr-pill svg:first-child{color:#3DD13D}
.cr-body{position:relative;min-height:0;transition:opacity .28s,translate .28s}
.cr-body.out{opacity:0;translate:0 .4em}
.cr-ld{display:grid;grid-template-columns:31% minmax(0,1fr);height:100%;min-height:0}
.cr-list{padding:.1em .8em 0;border-right:1px solid rgba(255,255,255,.06);min-width:0;overflow:hidden}
.cr-lh{display:flex;align-items:center;justify-content:space-between}.cr-lh h3{margin:0;font-size:1.85em;line-height:1.15;font-weight:800;letter-spacing:-.01em}
.cr-lh i{color:#3DD13D}.cr-lh svg{width:1.1em;height:1.1em}
.cr-seg{display:inline-flex;margin:.5em 0 .55em;padding:.12em;border-radius:.5em;background:rgba(255,255,255,.06);font-size:.88em}
.cr-seg span{padding:.22em .65em;border-radius:.4em}.cr-seg span.on{background:#008000;color:#fff;font-weight:600;box-shadow:0 .15em .5em rgba(0,128,0,.4)}
.cr-filt{display:flex;align-items:center;gap:.5em;padding:.2em .2em .2em .7em;border-radius:.6em;background:rgba(255,255,255,.045);color:#8E9092;margin-bottom:.7em}
.cr-filt span{flex:1}
.cr-mic{display:grid;place-items:center;flex:none;width:1.9em;height:1.9em;border-radius:50%;background:rgba(61,209,61,.12);color:#3DD13D}.cr-mic svg{width:1em;height:1em}
.cr-row{position:relative;display:flex;align-items:center;gap:.6em;padding:.45em .55em;border-radius:.65em;transition:background .35s,box-shadow .35s}
.cr-row+.cr-row::before{content:"";position:absolute;left:3.2em;right:.4em;top:0;border-top:1px solid rgba(255,255,255,.06)}
.cr-row b{flex:1;min-width:0;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cr-row small{flex:none;max-width:45%;color:#8E9092;font-size:.84em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:color .35s}
.cr-row.on{background:linear-gradient(#1C8F1C,#0A7A0A);box-shadow:0 .4em 1.2em rgba(0,128,0,.35),inset 0 1px 0 rgba(255,255,255,.18)}
.cr-row.on::before,.cr-row.on+.cr-row::before{display:none}.cr-row.on small{color:#D9F2D9}
.cr-av{display:grid;place-items:center;flex:none;width:2.1em;height:2.1em;border-radius:50%;background:color-mix(in srgb,var(--h) 22%,#2A2A2C);color:color-mix(in srgb,var(--h) 80%,#fff);font-size:.82em;font-weight:700;letter-spacing:.02em}
.cr-av svg{width:1.05em;height:1.05em}
.cr-row .cr-av{width:2.35em;height:2.35em;font-size:.78em}
.cr-det{padding:.2em 1.5em 0;min-width:0;overflow:hidden;-webkit-mask:linear-gradient(#000 88%,transparent);mask:linear-gradient(#000 88%,transparent)}
.cr-dh{display:flex;align-items:center;gap:1em;margin-bottom:.2em}
.cr-dh .cr-av{width:4.4em;height:4.4em;font-size:1.05em;box-shadow:0 .5em 1.4em rgba(0,0,0,.35)}.cr-dh .cr-av svg{width:1.9em;height:1.9em}
.cr-dh h2{margin:0;font-size:2.05em;line-height:1.1;font-weight:800;letter-spacing:-.015em}
.cr-dh p{display:flex;align-items:center;gap:.6em;margin:.3em 0 0;color:#A7A9AB;font-size:.92em}
.cr-dh p .k{display:inline-flex;align-items:center;gap:.3em;color:var(--h)}.cr-dh p .k svg{width:1.05em;height:1.05em}
.cr-dh p .y{padding:.06em .55em;border-radius:.4em;background:rgba(61,209,61,.13);color:#5FD35F}
.cr-card{margin-top:.75em;padding:.75em 1.05em .85em;border-radius:1em;background:linear-gradient(#2B2B2E,#27272A);box-shadow:0 0 0 1px rgba(255,255,255,.06),0 .6em 1.6em rgba(0,0,0,.28)}
.cr-ch{display:flex;align-items:center;gap:.55em;margin-bottom:.45em;font-weight:700;font-size:1.06em}
.cr-ch>svg{width:1.05em;height:1.05em;color:#A7A9AB}.cr-ch .a{margin-left:auto;color:#3DD13D;font-weight:500;font-size:.86em;display:grid;place-items:center;width:1.5em;height:1.5em;border-radius:50%;transition:background .2s,scale .15s}
.cr-ch .a svg{width:1em;height:1em}.cr-ch .a.press{background:rgba(61,209,61,.2);scale:.88}.cr-ch .t{margin-left:auto;color:#3DD13D;font-weight:500;font-size:.86em}
.cr-kv{display:grid;grid-template-columns:6.4em minmax(0,1fr);gap:.28em 1em;align-items:center}
.cr-kv>span{color:#8E9092;font-size:.92em}.cr-kv>b{font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cr-kv .ch{display:flex;flex-wrap:wrap;gap:.4em;min-height:2em;align-items:center}
.cr-chip{display:inline-flex;align-items:center;gap:.4em;padding:.25em .7em .25em .3em;border-radius:999px;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06);font-weight:600;font-size:.94em;white-space:nowrap}
.cr-chip .cr-tile{width:1.45em;height:1.45em;border-radius:50%}.cr-chip .cr-av{width:1.9em;height:1.9em;font-size:.72em}
.cr-chip.pop{animation:crpop .5s cubic-bezier(.34,1.7,.5,1) both}
@keyframes crpop{from{opacity:0;scale:.6}}
.cr-in{display:flex;align-items:center;gap:.5em;margin:.1em 0 .55em;padding:.3em .3em .3em .8em;border-radius:.7em;background:rgba(0,0,0,.22);box-shadow:inset 0 0 0 1px rgba(255,255,255,.05);color:#8E9092;transition:box-shadow .3s}
.cr-in span{flex:1;min-width:0;white-space:nowrap;overflow:hidden}
.cr-in.on{box-shadow:inset 0 0 0 1px rgba(61,209,61,.5),0 0 0 .2em rgba(61,209,61,.12)}.cr-in.on span{color:#F2F2F4}
.lv-crm .typing::after{content:"";display:inline-block;width:1.5px;height:1.05em;margin-left:1px;vertical-align:-.18em;background:#7EE27E;animation:crblink 1s steps(1) infinite}
@keyframes crblink{50%{opacity:0}}
.cr-dated{display:grid;grid-template-columns:6.4em minmax(0,1fr);gap:.3em 1em;font-size:.95em}
.cr-dated b{font-weight:500}.cr-dated span{color:#8E9092;font-size:.9em;padding-top:.08em}
.cr-dated .new{animation:crnew 1.6s ease-out both}
@keyframes crnew{0%{opacity:0;translate:0 -.5em;color:#7EE27E}30%{opacity:1;translate:0 0;color:#7EE27E}100%{color:inherit}}
.cr-disc{margin-top:.55em;padding-top:.5em;border-top:1px solid rgba(255,255,255,.07)}.cr-disc span{display:block;color:#8E9092;font-size:.9em;margin-bottom:.15em}
.cr-ment{display:flex;justify-content:space-between;gap:1em}.cr-ment small{display:block;color:#8E9092;font-size:.88em}.cr-ment em{font-style:normal;color:#8E9092;font-size:.9em}
.cr-tline{display:flex;align-items:center;gap:.6em;padding:.15em 0}.cr-tline i{width:.6em;height:.6em;border-radius:50%;background:#3DD13D;box-shadow:0 0 0 .25em rgba(61,209,61,.15)}.cr-tline b{font-weight:500;flex:1}.cr-tline small{color:#8E9092;font-size:.88em}
.cr-pg{height:100%;padding:.4em 1.6em 0 1.4em;overflow:hidden;-webkit-mask:linear-gradient(#000 90%,transparent);mask:linear-gradient(#000 90%,transparent)}
.cr-ph{display:flex;align-items:center;gap:.7em;margin-bottom:.8em}.cr-ph .cr-tile{width:2.8em;height:2.8em;border-radius:.75em;background:linear-gradient(145deg,#F08A6E,#C9543F);color:#fff;box-shadow:0 .5em 1.2em rgba(232,115,90,.35)}.cr-ph .cr-tile svg{width:1.5em;height:1.5em;fill:#fff}
.cr-ph h2{margin:0;font-size:2.1em;font-weight:800;letter-spacing:-.015em}
.cr-log{display:flex;align-items:center;gap:.55em;padding:.45em .5em .45em .9em;border-radius:.9em;background:rgba(61,209,61,.05);box-shadow:inset 0 0 0 1px rgba(61,209,61,.35),0 0 1.6em rgba(0,128,0,.12);color:#8E9092;transition:box-shadow .3s}
.cr-log>svg{width:1em;height:1em;color:#3DD13D;flex:none}.cr-log span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;font-size:1.05em}
.cr-log.on{box-shadow:inset 0 0 0 1px rgba(61,209,61,.75),0 0 0 .22em rgba(61,209,61,.14),0 0 2em rgba(0,128,0,.2)}.cr-log.on span{color:#F2F2F4}
.cr-log .cr-seg{margin:0}.cr-log .cr-seg span{padding:.18em .6em}
.cr-btn{display:inline-flex;align-items:center;padding:.3em .85em;border-radius:.5em;background:rgba(61,209,61,.12);color:#5FD35F;font-weight:600;transition:background .25s,color .25s,scale .15s}
.cr-btn.ready{background:#008000;color:#fff;box-shadow:0 .3em .9em rgba(0,128,0,.45)}.cr-btn.press{scale:.9}
.cr-cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.8em;align-items:start}
.cr-cols>div>.cr-card:first-child{margin-top:.8em}
.cr-rec{display:flex;gap:.6em;padding:.32em 0;overflow:hidden}
.cr-rec>svg{flex:none;width:1em;height:1em;margin-top:.2em;color:#3DD13D}
.cr-rec b{display:block;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cr-rec small{display:block;color:#8E9092;font-size:.84em}
.cr-rec.new{animation:crslide .7s cubic-bezier(.16,1,.3,1) both}.cr-rec.new b{animation:crgreen 1.8s ease-out both}
@keyframes crslide{from{opacity:0;max-height:0;padding:0;translate:0 -.6em}to{max-height:4em}}
@keyframes crgreen{0%,35%{color:#7EE27E}}
.cr-rec.gone{animation:crgone .5s ease both}@keyframes crgone{to{opacity:0;max-height:0;padding:0}}
.cr-task{display:flex;gap:.6em;padding:.3em 0;transition:opacity .5s}
.cr-task>i{position:relative;flex:none;width:1.15em;height:1.15em;margin-top:.12em;border-radius:50%;box-shadow:inset 0 0 0 1.5px #8E9092;transition:background .3s,box-shadow .3s}
.cr-task>i svg{position:absolute;inset:.18em;width:auto;height:auto;color:#fff;opacity:0;scale:.4;transition:opacity .25s,scale .35s cubic-bezier(.34,1.8,.5,1)}
.cr-task b{display:block;font-weight:500;transition:color .4s}.cr-task small{display:flex;align-items:center;gap:.35em;color:#8E9092;font-size:.84em}.cr-task small svg{width:1em;height:1em}
.cr-task.done>i{background:#2FB52F;box-shadow:0 0 0 .25em rgba(61,209,61,.18)}.cr-task.done>i svg{opacity:1;scale:1}
.cr-task.done b{color:#8E9092;text-decoration:line-through;text-decoration-color:rgba(142,144,146,.8)}
.cr-tabs{display:flex;margin-left:auto;padding:.12em;border-radius:.5em;background:rgba(255,255,255,.06);font-size:.8em;font-weight:500}.cr-tabs span{padding:.2em .6em;border-radius:.4em}.cr-tabs span.on{background:#008000;color:#fff}
.cr-ctx h4{margin:.1em 0 .25em;font-size:1.05em}.cr-ctx p{margin:0 0 .3em;color:#D8DADC}.cr-ctx ul{margin:0;padding-left:1.1em;color:#D8DADC}.cr-ctx li{margin:.1em 0}
.cr-file{display:flex;align-items:center;gap:.6em;padding:.28em 0}.cr-file>svg{width:1.25em;height:1.25em;color:#D8DADC;flex:none}.cr-file b{display:block;font-weight:500;font-size:.95em}.cr-file small{display:block;color:#8E9092;font-size:.82em}
.cr-srp{max-width:44em;margin:0 auto;padding:.3em 1.4em 0}
.cr-srp h2{margin:0 0 .45em .4em;font-size:2.05em;font-weight:800;letter-spacing:-.015em}
.cr-hit{display:flex;align-items:center;gap:.75em;padding:.5em .7em;border-radius:.75em;animation:lvin .35s cubic-bezier(.16,1,.3,1) both;transition:background .3s}
.cr-hit b{display:block;font-weight:600}.cr-hit small{display:block;color:#8E9092;font-size:.86em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cr-hit span{min-width:0}
.cr-hit mark{background:rgba(61,209,61,.22);color:#9CEB9C;border-radius:.2em;padding:0 .05em}
.cr-hit.first{background:rgba(0,128,0,.22);box-shadow:inset 0 0 0 1px rgba(61,209,61,.3)}
.cr-hit.nt .cr-av{background:rgba(255,255,255,.07);color:#A7A9AB}
.cr-hl{margin:.7em 0 .2em .8em;font-size:.84em;font-weight:700;color:#8E9092}
.cr-none{padding:.6em .8em;color:#8E9092}
.cr-ring{position:absolute;z-index:6;width:2.6em;height:2.6em;margin:-1.3em 0 0 -1.3em;border-radius:50%;border:2px solid rgba(126,226,126,.85);pointer-events:none;animation:crring .55s ease-out forwards}
@keyframes crring{from{scale:.3;opacity:1}to{scale:1.4;opacity:0}}
.lv-crm .lv-ptr{width:1.7em;height:1.7em}
.lv-crm .cr-st>*{animation:lvin .5s cubic-bezier(.16,1,.3,1) both}
.lv-crm .cr-st>*:nth-child(2){animation-delay:.07s}.lv-crm .cr-st>*:nth-child(3){animation-delay:.14s}.lv-crm .cr-st>*:nth-child(4){animation-delay:.21s}.lv-crm .cr-st>*:nth-child(5){animation-delay:.28s}.lv-crm .cr-st>*:nth-child(6){animation-delay:.35s}.lv-crm .cr-st>*:nth-child(7){animation-delay:.42s}
/* a narrow window (a small laptop, the home page's stage): bigger type, the secondary parts set aside */
@container (max-width:640px){
  .lv-crm .crw{font-size:10px;grid-template-columns:23% minmax(0,1fr)}
  .lv-crm .cr-side{padding:.6em .45em .45em;gap:.4em;margin:.4em 0 .4em .4em}
  .lv-crm .cr-srch kbd,.lv-crm .cr-brand em,.lv-crm .cr-sh em,.lv-crm .cr-sr small,.lv-crm .cr-sh.act,.lv-crm .cr-sr[data-n=events],.lv-crm .cr-sr[data-n=projects],.lv-crm .cr-sr[data-n=things],.lv-crm .cr-sr[data-n=tags]{display:none}
  .lv-crm .cr-sr{padding:.26em .35em;gap:.45em}.lv-crm .cr-sh{margin:.45em .25em .15em}
  .lv-crm .cr-main{grid-template-rows:2.4em minmax(0,1fr)}
  .lv-crm .cr-ld{grid-template-columns:34% minmax(0,1fr)}
  .lv-crm .cr-list{padding:0 .5em}.lv-crm .cr-lh h3{font-size:1.6em}.lv-crm .cr-filt,.lv-crm .cr-row small{display:none}
  .lv-crm .cr-row{padding:.4em .4em;gap:.45em}.lv-crm .cr-row+.cr-row::before{left:2.6em}
  .lv-crm .cr-det{padding:0 .9em}.lv-crm .cr-dh{gap:.7em}.lv-crm .cr-dh .cr-av{width:3.4em;height:3.4em}.lv-crm .cr-dh h2{font-size:1.65em}
  .lv-crm .cr-dh p{gap:.45em;font-size:.9em;white-space:nowrap}
  .lv-crm .cr-card{margin-top:.55em;padding:.6em .8em .65em}.lv-crm .cr-card.attrs{display:none}.lv-crm .cr-chip .cr-av{font-size:.85em}
  .lv-crm .cr-kv,.lv-crm .cr-dated{grid-template-columns:5.4em minmax(0,1fr);gap:.25em .7em}.lv-crm .cr-kv .ch{min-height:1.9em}
  .lv-crm .cr-pg{padding:.2em .9em 0}.lv-crm .cr-ph{margin-bottom:.55em}.lv-crm .cr-ph .cr-tile{width:2.3em;height:2.3em}.lv-crm .cr-ph h2{font-size:1.7em}
  .lv-crm .cr-log .cr-seg{display:none}
  .lv-crm .cr-cols{grid-template-columns:minmax(0,1fr)}.lv-crm .cr-cols>div+div{display:none}.lv-crm .cr-cols>div>.cr-card:first-child{margin-top:.55em}
  .lv-crm .recs>:nth-child(n+3):not(.gone){display:none}
  .lv-crm .cr-srp{padding:0 .9em}.lv-crm .cr-srp h2{font-size:1.65em;margin-bottom:.3em}.lv-crm .cr-hit{padding:.38em .6em}
  .lv-crm .cr-srp>.cr-hit:not(.nt):nth-of-type(n+5){display:none}
}
@container (max-width:640px) and (min-height:360px){
  .lv-crm .cr-card.attrs{display:block}.lv-crm .recs>:nth-child(n+3):not(.gone){display:flex}.lv-crm .cr-srp>.cr-hit:not(.nt):nth-of-type(5){display:flex}
}
.lv-crm.still *,.lv-crm.still *::after{animation:none!important;transition:none!important}
`;

  // ---------- the parts ----------
  const navRow = (k, label, d, count = "", x = "") => `<div class="cr-sr" data-n="${k}">${tile(H[k], d)}<span>${label}</span>${x ? `<small class="x">${I(P.glass)}${x}</small>` : count !== "" ? `<small>${count}</small>` : ""}</div>`;
  const navHead = (label, d, hue, count = "") => `<div class="cr-sh" style="--h:${hue}">${I(d, 2)}${label}${count !== "" ? ` <em>${count}</em>` : ""}</div>`;
  const sidebar = `<div class="cr-side">
    <div class="cr-tl"><i></i><i></i><i></i><b>${I(P.side, 1.8)}</b></div>
    <div class="cr-brand"><img src="/family/crm-tile.png" alt="">Glyph CRM<em>${I(P.gear, 1.8)}</em></div>
    <div class="cr-srch">${I(P.search)}<span>Search</span><kbd>⌘K</kbd></div>
    <div class="cr-nav">
      ${navHead("Entities", "M4 4h10v10H4zM17 10a4 4 0 110 8 4 4 0 010-8", "#C85B90", 17)}
      ${navRow("people", "People", P.people, 6)}${navRow("places", "Places", P.pin, 4)}${navRow("orgs", "Orgs", P.org, 4)}${navRow("things", "Things", P.thing, 3)}
      ${navHead("Activities", P.cal, "#00A0A2", 3).replace("cr-sh", "cr-sh act")}
      ${navRow("events", "Events", P.cal, 1)}${navRow("projects", "Projects", P.folder, 2)}
      ${navHead("Tags", P.hash, "#00A16F", 11)}
      ${navRow("tags", "All tags", P.hash, 11)}${navRow("career", "Career", P.brief)}${navRow("family", "Family", P.family)}${navRow("health", "Health", P.heart)}
      ${navRow("insurance", "Insurance", P.shield, "", 2)}${navRow("money", "Money", P.coin, "", 1)}${navRow("tax", "Tax", P.doc)}
      ${navHead("Library", P.book, "#8E9092")}
      ${navRow("suggestions", "Suggestions", P.spark, 3)}${navRow("duplicates", "Duplicates", P.dup)}
    </div>
    <div class="cr-foot"><i></i>Vault connected</div></div>`;
  const KIND = { person: [H.people, P.people], org: [H.orgs, P.org], place: [H.places, P.pin], event: [H.events, P.cal], thing: [H.things, P.thing] };
  const av = (kind, ini) => `<i class="cr-av" style="--h:${KIND[kind][0]}">${ini || I(KIND[kind][1], 2)}</i>`;
  const chip = ([kind, name, ini]) => `<span class="cr-chip">${kind === "person" ? av("person", ini) : tile(KIND[kind][0], KIND[kind][1])}${name}</span>`;
  const list = (title, kind, rows, sel, all) => `<div class="cr-list"><div class="cr-lh"><h3>${title}</h3><i>${I(P.filt)}</i></div>
    <div class="cr-seg"><span class="on">Yours</span><span>All ${all}</span></div>
    <div class="cr-filt"><span>Filter ${title.toLowerCase()}</span><i class="cr-mic">${I(P.mic)}</i></div>
    <div class="cr-rows cr-st">${rows.map(([a, b, c]) => `<div class="cr-row${b === sel ? " on" : ""}" data-r="${b}">${av(kind, kind === "person" ? a : "")}<b>${b}</b><small>${c}</small></div>`).join("")}</div></div>`;
  const detail = (name) => {
    const d = DET[name];
    return `<div class="cr-det cr-st">
      <div class="cr-dh"><i class="cr-av" style="--h:${d.hue}">${d.ini || I(d.icon, 1.8)}</i><div><h2>${name}</h2><p style="--h:${d.hue}"><span class="k">${I(d.kp)}${d.kind}</span><span class="y">Yours</span>${d.also}</p></div></div>
      <div class="cr-card attrs"><div class="cr-ch">${I(P.attrs)}Attributes<i class="a">${I(P.plus, 2.4)}</i></div><div class="cr-kv">${d.attrs.map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join("")}</div></div>
      <div class="cr-card links"><div class="cr-ch">${I(P.link)}Links<i class="a">${I(P.plus, 2.4)}</i></div><div class="cr-kv">${d.links.map(([k, cs]) => `<span>${k}</span><div class="ch">${cs.map(chip).join("")}</div>`).join("")}</div></div>
      ${d.notes ? `<div class="cr-card notes"><div class="cr-ch">${I(P.note)}Notes<span class="t">Edit</span></div><div class="cr-in"><span>Add a note, dated today</span><i class="cr-mic">${I(P.mic)}</i></div>
        <div class="cr-dated">${d.notes.map(([a, b]) => `<span>${a}</span><b>${b}</b>`).join("")}</div><div class="cr-disc"><span>What you've discussed</span>${d.disc}</div></div>` : ""}
      ${d.mention ? `<div class="cr-card ment"><div class="cr-ch">${I(P.quote)}Mentioned in<span class="t" style="color:#8E9092">1</span></div><div class="cr-ment"><div><b>${d.mention[0]}</b><small>${d.mention[1]}</small></div><em>${d.mention[2]}</em></div></div>
        <div class="cr-card"><div class="cr-ch">${I(P.clock)}Timeline</div><div class="tls">${d.timeline.map(([a, b]) => `<div class="cr-tline"><i></i><b>${a}</b><small>${b}</small></div>`).join("")}</div></div>` : ""}
    </div>`;
  };
  const RECENT = [["Slept 7.5 hours, woke rested. Walked 40 minutes.", "Tue 27 Oct · note · Glyph CRM"], ["Remember to ask Maya Ortiz about the night guard.", "Mon 26 Oct · voice · Glyph Jot"],
    ["Called Bright Dental, cleaning moved to November 12.", "Sun 25 Oct · note · Glyph CRM"], ["Headache in the afternoon after skipping lunch.", "Wed 21 Oct · note · Glyph CRM"]];
  const rec = ([a, b], cls = "") => `<div class="cr-rec ${cls}">${I(P.pen)}<span style="min-width:0"><b>${a}</b><small>${b}</small></span></div>`;
  const domain = `<div class="cr-pg cr-st">
    <div class="cr-ph">${tile(H.health, P.heart)}<h2>Health</h2></div>
    <div class="cr-log">${I(P.pen)}<span>Log something to Health</span><div class="cr-seg"><span class="on">Note</span><span>Task</span></div><i class="cr-mic">${I(P.mic)}</i><b class="cr-btn">Save</b></div>
    <div class="cr-cols">
      <div><div class="cr-card"><div class="cr-ch">${I(P.pen)}Recent</div><div class="recs">${RECENT.map((r) => rec(r)).join("")}</div></div>
        <div class="cr-card"><div class="cr-ch">${I(P.check)}Tasks<span class="t">Show done</span></div>
          <div class="cr-task" data-t="dental"><i>${I(P.check, 3)}</i><span><b>Book the dental cleaning</b><small>${I(P.cal)}Thu 12 Nov ${I(P.up)} High</small></span></div>
          <div class="cr-task"><i>${I(P.check, 3)}</i><span><b>Refill the allergy prescription</b><small>${I(P.cal)}Mon 2 Nov</small></span></div>
          <div class="cr-task"><i>${I(P.check, 3)}</i><span><b>Pick a sleep tracker</b></span></div></div></div>
      <div><div class="cr-card cr-ctx"><div class="cr-ch">${I(P.doc)}Context<span class="cr-tabs"><span class="on">State</span><span>Memory</span><span>Ideal</span><span>Goals</span></span></div>
          <h4>Snapshot</h4><p>Sleeping about <b>7 hours</b>. Dental cleaning due in November.</p><ul><li>Walks most mornings</li><li>Annual physical booked for December</li></ul>
          <h4 style="margin-top:.5em">Care team</h4><ul><li>Maya Ortiz at Bright Dental</li></ul></div>
        <div class="cr-card"><div class="cr-ch">${I(P.folder)}Files<span class="t">Show all 5</span></div>
          ${[["2026-10-26 18-30-00.md", "180 bytes"], ["lab-results-2026-09.md", "65 bytes"], ["2026-10-21 08-05-00.md", "124 bytes"]].map(([a, b]) => `<div class="cr-file">${I(P.doc, 1.6)}<span><b>${a}</b><small>Today · ${b}</small></span></div>`).join("")}</div></div>
    </div></div>`;

  // ---------- mount: build the window in any host, play it ----------
  function mount(host, ctl = {}) {
    if (!document.getElementById("live-crm")) { const s = document.createElement("style"); s.id = "live-crm"; s.textContent = css; document.head.append(s); }
    const own = !host.classList.contains("live"), live = own ? document.createElement("div") : host;
    live.classList.add("live", "lv-crm"); if (still) live.classList.add("still");
    live.setAttribute("aria-hidden", "true");
    if (own) live.style.cssText = "position:absolute;inset:0";
    live.innerHTML = `<div class="crw">${sidebar}<div class="cr-main"><div class="cr-top"><span class="cr-pill">${I(P.mic)}${I(P.more, 3)}</span></div><div class="cr-body"></div></div>
      <svg class="lv-ptr" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg></div>`;
    if (own) { if (getComputedStyle(host).position === "static") host.style.position = "relative"; host.append(live); }
    const root = $(".crw", live), body = $(".cr-body", root), ptr = $(".lv-ptr", root), srch = $(".cr-srch", root);
    const nav = (k) => $$(".cr-sr", root).forEach((r) => r.classList.toggle("on", r.dataset.n === k));
    let seen = true, gen = 0;
    new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(live);
    const STOP = {};
    const mk = (g) => async (ms) => { if (still) { if (g !== gen) throw STOP; return; } await sleep(ms); while ((!seen || document.hidden) && live.isConnected) await sleep(300); if (g !== gen || !live.isConnected) throw STOP; };
    const show = async (w, html) => { if (!still && body.innerHTML) { body.classList.add("out"); await w(280); } body.innerHTML = html; body.classList.remove("out"); };
    const point = async (w, el, fx = .45, fy = .5) => {
      if (still) return;
      const L = root.getBoundingClientRect(), b = el.getBoundingClientRect();
      ptr.style.opacity = 1; ptr.style.translate = `${b.left - L.left + b.width * fx}px ${b.top - L.top + b.height * fy}px`; await w(950);
    };
    const click = async (w) => {
      if (still) return;
      const r = document.createElement("i"); r.className = "cr-ring"; r.style.left = ptr.style.translate.split(" ")[0]; r.style.top = ptr.style.translate.split(" ")[1];
      root.append(r); setTimeout(() => r.remove(), 600); await w(160);
    };
    const type = async (w, el, text, fast = 1) => {
      el.classList.add("typing"); el.textContent = "";
      if (still) el.textContent = text; else for (const ch of text) { el.textContent += ch; await w((38 + Math.random() * 46) * fast); }
    };
    const hidePtr = () => { ptr.style.opacity = 0; };

    // 1. a person: open Ken Lee, his links light up, a note goes in dated today
    async function person(w) {
      nav("people"); srch.classList.remove("on"); $("span", srch).textContent = "Search";
      await show(w, `<div class="cr-ld">${list("People", "person", PEOPLE, "Maya Ortiz", 7)}<div class="dslot">${detail("Maya Ortiz")}</div></div>`);
      await w(1100);
      const ken = $('.cr-row[data-r="Ken Lee"]', body); await point(w, ken, .35); await click(w);
      $$(".cr-row", body).forEach((r) => r.classList.toggle("on", r === ken));
      const slot = $(".dslot", body); slot.innerHTML = detail("Ken Lee");
      const chips = $$(".links .cr-chip", slot); chips.forEach((c) => (c.style.opacity = 0));
      await w(500);
      for (const c of chips) { c.style.opacity = ""; c.classList.add("pop"); await w(240); }
      await w(700);
      const inp = $(".cr-in", slot); await point(w, inp, .3); await click(w); inp.classList.add("on");
      const span = $("span", inp); await type(w, span, "Asked to renew the lease in March."); await w(500);
      span.classList.remove("typing"); inp.classList.remove("on"); span.textContent = "Add a note, dated today"; hidePtr();
      $(".cr-dated", slot).insertAdjacentHTML("afterbegin", '<span class="new">Today</span><b class="new">Asked to renew the lease in March.</b>');
      await w(3200);
    }
    // 2. an area of life: log a note to Health, tick a task
    async function area(w) {
      const hrow = $('.cr-sr[data-n="health"]', root); await point(w, hrow, .3); await click(w); nav("health");
      await show(w, domain); await w(1300);
      const log = $(".cr-log", body), span = $("span", log), save = $(".cr-btn", log);
      await point(w, log, .25); await click(w); log.classList.add("on");
      await type(w, span, "Dental cleaning moved to Thursday at 9."); save.classList.add("ready"); await w(300);
      await point(w, save); save.classList.add("press"); await click(w); save.classList.remove("press", "ready");
      span.classList.remove("typing"); span.textContent = "Log something to Health"; log.classList.remove("on");
      const recs = $(".recs", body); recs.insertAdjacentHTML("afterbegin", rec(["Dental cleaning moved to Thursday at 9.", "Today · note · Glyph CRM"], "new"));
      recs.lastElementChild.classList.add("gone"); await w(550); recs.lastElementChild.remove();
      await w(900);
      const t = $('.cr-task[data-t="dental"]', body); await point(w, $("i", t), .5); await click(w); t.classList.add("done"); hidePtr();
      await w(3400);
    }
    // 3. an org: Acme Homes, and a new link to who insures it
    async function org(w) {
      const orow = $('.cr-sr[data-n="orgs"]', root); await point(w, orow, .3); await click(w); nav("orgs");
      await show(w, `<div class="cr-ld">${list("Orgs", "org", ORGS, "Acme Homes", 4)}<div class="dslot">${detail("Acme Homes")}</div></div>`);
      await w(1500);
      const card = $(".links", body), plus = $(".a", card); await point(w, plus, .5); plus.classList.add("press"); await click(w); plus.classList.remove("press");
      $(".cr-kv", card).insertAdjacentHTML("beforeend", '<span class="lvn" style="animation:lvin .4s both">Insured by</span><div class="ch"><span class="cr-in on" style="margin:0;padding:.2em .7em;flex:1"><span></span></span></div>');
      const holder = $(".ch:last-child", card), sp = $(".cr-in span", holder);
      await w(300); await type(w, sp, "Northwind"); await w(350);
      holder.innerHTML = chip(["org", "Northwind Insurance"]); $(".cr-chip", holder).classList.add("pop"); hidePtr();
      await w(500);
      $(".tls", body).insertAdjacentHTML("afterbegin", '<div class="cr-tline" style="animation:lvin .45s both"><i></i><b>Linked to Northwind Insurance</b><small>Today</small></div>');
      await w(3400);
    }
    // 4. search: type in the sidebar, the page fills as you type, the first hit opens
    async function search(w) {
      await point(w, srch, .4); await click(w); srch.classList.add("on"); nav("");
      const span = $("span", srch); span.textContent = ""; span.classList.add("typing");
      const draw = (q) => {
        const rx = new RegExp(`(${q.replace(/[^a-z ]/gi, "")})`, "i"), m = (s) => s.replace(rx, "<mark>$1</mark>");
        const hits = FIND.filter(([, a, b]) => rx.test(a + " " + b)).slice(0, 5), notes = q.length >= 3 ? NOTES.filter(([a, b]) => rx.test(b)) : [];
        body.innerHTML = `<div class="cr-srp"><h2>Search</h2>${hits.map(([k, a, b], i) => `<div class="cr-hit${i ? "" : " first"}">${av(k, k === "person" ? a.split(" ").map((x) => x[0]).join("") : "")}<span><b>${m(a)}</b><small>${b}</small></span></div>`).join("")}
          ${notes.length ? `<div class="cr-hl">Notes</div>${notes.map(([a, b]) => `<div class="cr-hit nt"><i class="cr-av">${I(P.doc)}</i><span><b>${a}</b><small>${m(b)}</small></span></div>`).join("")}` : ""}
          ${hits.length + notes.length ? "" : `<div class="cr-none">Nothing found for "${q}".</div>`}</div>`;
      };
      if (!still) { body.classList.add("out"); await w(250); body.classList.remove("out"); }
      if (still) { span.textContent = "Springfield"; draw("Springfield"); }
      else for (const ch of "Springfield") { span.textContent += ch; draw(span.textContent); await w(ch === "S" ? 420 : 120 + Math.random() * 90); }
      await w(1600);
      const first = $(".cr-hit.first", body); await point(w, first, .3); await click(w);
      span.classList.remove("typing"); hidePtr(); nav("places");
      await show(w, `<div class="cr-ld">${list("Places", "place", PLACES, "Springfield", 5)}<div class="dslot">${detail("Springfield")}</div></div>`);
      await w(3600);
    }
    const scenes = [person, area, org, search];
    const DUR = [11500, 13500, 11000, 12000];
    const run = (i) => {
      const g = ++gen; hidePtr();
      (async () => {
        for (let k = i; ; k = (k + 1) % scenes.length) {
          ctl.scene?.(k, DUR[k]);
          await scenes[k](mk(g));
          if (still) return;
        }
      })().catch((e) => { if (e !== STOP) console.error(e); });
    };
    ctl.go = (i) => run(i);
    if (!still) ptr.style.translate = "70cqw 80cqh";
    run(0);
  }

  (G.apps ||= {})[KEY] = (host) => { mount(host); };

  // ---------- on /crm: into the hero's picture box, the tabs following the scenes ----------
  if (document.body.dataset.page !== KEY) return;
  const fill = $(".right .fill");
  if (!fill) return;
  const figs = $$(".view", fill), tabs = $$("#tabs [role=tab]"), devs = $$(".seg.dev button");
  const KEYS = ["person", "domain", "org", "search"];
  const box = document.createElement("div");
  box.style.cssText = "position:absolute;inset:0;transition:opacity .5s,visibility 0s";
  fill.append(box);
  const st = document.createElement("style");
  st.textContent = `body[data-page=crm] #tabs button[aria-selected=true]::after{animation-duration:var(--lvd,6s)}body[data-page=crm] #tabs.hold button::after{animation-play-state:running}
    body[data-page=crm] .views.lvmac .view[data-d=mac]{display:none}body[data-page=crm] .views:not(.lvmac)>div:last-child{opacity:0;visibility:hidden;transition:opacity .4s,visibility 0s .4s}`;
  document.head.append(st);
  const ctl = {};
  let cur = -1;
  ctl.scene = (k, ms) => {
    cur = k;
    const n = figs.findIndex((f) => f.dataset.k === KEYS[k]);
    try { last.mac = n; } catch {} // the page's switcher comes back from the iPhone to the scene after this one
    if (!fill.classList.contains("lvmac")) return;
    try { vi = n; } catch {}
    tabs.forEach((b) => { const on = b.dataset.k === KEYS[k]; b.setAttribute("aria-selected", on); if (on) { b.style.setProperty("--lvd", ms + "ms"); b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; } });
  };
  const toMac = (k) => {
    fill.classList.add("lvmac");
    try { clearTimeout(vt); } catch {}
    figs.forEach((f) => f.classList.remove("on"));
    devs.forEach((b) => b.setAttribute("aria-selected", b.dataset.d === "mac"));
    tabs.forEach((b) => (b.hidden = b.dataset.d !== "mac"));
    if (k !== cur) ctl.go(k);
  };
  mount(box, ctl);
  fill.classList.add("lvmac");
  // The page's own switcher (an inline script) keeps the iPhone screenshots; Mac views are the live window.
  if (typeof window.view === "function") {
    const orig = window.view;
    window.view = (n) => {
      const f = figs[n];
      if (f && f.dataset.d === "mac") toMac(Math.max(0, KEYS.indexOf(f.dataset.k)));
      else { fill.classList.remove("lvmac"); cur = -1; orig(n); }
    };
    try { clearTimeout(vt); } catch {}
  }
  tabs.forEach((b) => b.addEventListener("click", (e) => {
    if (b.dataset.d !== "mac") return;
    e.stopImmediatePropagation();
    fill.classList.add("lvmac"); cur = -1; toMac(KEYS.indexOf(b.dataset.k));
  }, true));
  ctl.scene(0, 11500);
})();
