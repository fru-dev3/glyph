// /bot: Glyph Bot's window, playing a chat (the real sidebar: ribbon, Teams, agents, the iPhone card).
(() => {
  const { $, $$, sleep, still, night, dress, hop, F, I } = window.GlyphNight;
  // The window mounts into any box: /bot's .live, or a slide on the home page.
  const mount = (host) => {
  const live = host.classList.contains("live") ? host : host.appendChild(Object.assign(document.createElement("div"), { className: "live" }));
  const team = [["ben", "green", "Ben", "What needs me this week?", "ben"], ["estate", "violet", "Estate", "Wants a yes on the call"], ["tax", "azure", "Tax", "The Q4 estimate is drafted"],
    ["wealth", "teal", "Wealth", "Monthly review is ready"], ["career", "indigo", "Career", "Two goals in focus"], ["health", "coral", "Health", "Sleep is up on last week"], ["business", "persimmon", "Business", "Invoices sent"], ["family", "pink", "Family", "Weekend plans"]];
  const row1 = ([id, hue, name, last, x]) => `<div class="lv-row${id === "ben" ? " on" : ""}" data-a="${id}">${F(hue, x || "")}<span><b>${name}</b><small>${last}</small></span><em></em></div>`;
  const people = "M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3 3 0 100-6 3 3 0 000 6M21 19v-1a4 4 0 00-3-3.9M16 4.1a3 3 0 010 5.8";
  const teamRow = (name, goal, meta, hues) => `<div class="lv-team"><span class="stack">${hues.map((h, i) => F(h, i ? "" : "lead")).join("")}<i class="crown">${I("M3 8l4 4 5-7 5 7 4-4-2 10H5z")}</i></span><span><b>${name}</b><small>${goal}</small><small class="m">${I(people)}${meta}</small></span></div>`;
  const ribbon = `<div class="lv-rib"><i class="ic">${I("M4 5h16v14H4zM9 5v14")}</i><i class="ic">${I(people)}</i><hr>${team.slice(0, 6).map(([id, hue, , , x], i) => `<span class="rf">${F(hue, x || "")}${i === 2 ? "<b>1</b>" : ""}</span>`).join("")}<i class="ic plus">${I("M12 5v14M5 12h14")}</i></div>`;
  const send = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  const home = `<div class="lv-home"><div class="lv-lab">Ask Ben</div><div class="lv-chips"><span>What needs me tonight?</span><span>What should I do today?</span></div>
    <div class="lv-lab">Ideas</div><div class="lv-idea">${I("M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.6.6 1 1.4 1 2.5h6c0-1.1.4-1.9 1-2.5A6 6 0 0012 3")}The Q4 estimate is due Jan 15. Pay it now or wait for the December numbers?</div>
    <div class="lv-idea">${I("M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.6.6 1 1.4 1 2.5h6c0-1.1.4-1.9 1-2.5A6 6 0 0012 3")}Nobody has looked at the estate plan since July. Book the review?</div>
    <div class="lv-reads"><span class="lv-lab">Reads</span><span>Well</span><span>Time</span><span>Jot</span><span>People</span><span>Goals</span></div></div>`;
  live.innerHTML = `<div class="lv" aria-hidden="true">
    ${ribbon}
    <div class="lv-rail"><div class="lv-brand"><i class="dots3"><i></i><i></i><i></i></i><img src="/family/studio-tile.svg" alt="">Glyph Bot</div>
      <div class="lv-srow"><div class="lv-srch">${I("M11 18a7 7 0 100-14 7 7 0 000 14M21 21l-5-5")}Search agents and chats</div><i class="ic">${I("M12 5v14M5 12h14")}</i></div>
      <div class="lv-fil"><span class="on">All</span><span>Needs you 2</span><span>Sources</span></div>
      <div class="lv-scroll">${row1(team[0])}
        <div class="lv-h">${I(people)}Teams<em>2</em></div>
        ${teamRow("Estate plan refresh", "A signed will with guardians named", "3 · Dec 31", ["violet", "pink", "teal"])}
        ${teamRow("Spring trip to Lisbon", "A week in Lisbon, booked and paid", "2 · Apr 10", ["pink", "teal"])}
        <div class="lv-h">${I("M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8")}Agents</div>
        ${team.slice(1).map(row1).join("")}</div>
      <div class="lv-card"><div class="sc"><canvas></canvas><div class="crew mini">${F("green", "ben")}${F("violet")}${F("azure")}<i class="cloud"></i></div></div>
        <b>Answer from your iPhone</b><small><strong>Your agents keep working on this Mac.</strong> Reply from anywhere.</small><span class="go">Set up the iPhone ›</span></div>
      <div class="lv-foot"><i class="ic">${I("M12 15a3 3 0 100-6 3 3 0 000 6M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z")}</i><span><i class="gd"></i>Your vault</span><i class="ic">${I("M7 2h10v20H7zM11 18h2")}</i></div>
    </div>
    <div class="lv-chat"><div class="lv-head">${F("green", "ben")}<span><b>Ben</b><small>Chief of staff · works toward: Make steady progress. Look after the people who matter.</small></span><i class="ic">${I("M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z")}</i></div>
      <div class="lv-body"></div>
      <div class="lv-comp"><i class="ic plus">${I("M12 5v14M5 12h14")}</i><span>Message Ben</span><i class="lv-send">${send}</i></div></div>
    <svg class="lv-ptr" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg></div>`;
  { const c = $(".lv-card canvas", live); night(c, { seed: 9, stars: 14, sky: .5, moon: (w, h) => [w * .16, h * .32, Math.max(8, h * .14)], laptop: (w, h) => [w * .86, h * .86], hills: [[.12, .45], [0, 1]], scale: (w, h) => Math.max(.45, h / 150) }); }
  const lv = $(".lv", live), body = $(".lv-body", lv), comp = $(".lv-comp span", lv), sendB = $(".lv-send", lv), head = $(".lv-head .face", lv), ptr = $(".lv-ptr", lv);
  $$(".face", lv).forEach(dress);
  const row = (id) => $(`.lv-row[data-a="${id}"]`, lv);
  let seen = true;
  new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(live);
  const wait = async (ms) => { await sleep(ms); while (!seen || document.hidden) { if (!live.isConnected) return new Promise(() => {}); await sleep(300); } if (!live.isConnected) return new Promise(() => {}); };
  const add = (html) => { body.insertAdjacentHTML("beforeend", html); return body.lastElementChild; };
  const point = async (el) => {
    const L = lv.getBoundingClientRect(), b = el.getBoundingClientRect();
    ptr.style.opacity = 1; ptr.style.translate = `${b.left - L.left + b.width * .45}px ${b.top - L.top + b.height * .45}px`; await wait(950);
  };
  const reply = "Two things, and both take five minutes. Estate wants a yes on the attorney call <i class=lv-cn>1</i>, and Tax has the Q4 estimate ready for you to check <i class=lv-cn>2</i>. The rest can wait for the weekend.";
  const finalState = () => {
    body.innerHTML = `<div class="lv-me">What needs me this week?</div><div class="lv-read">Read 3 sources, cited 2 <span class="on">Estate notes</span><span class="on">Tax notes</span><span>Glyph Time</span></div><div class="lv-ai">${reply}</div>
      <div class="lv-ask booked"><div class="from">${F("violet")} From Estate</div><p>Book the intake call with the attorney for Thursday at 10:00? The fee is $250.</p><div class="lv-ok">✓ Booked for Thursday at 10:00</div></div>`;
    $$(".face", body).forEach(dress);
  };
  if (still) { finalState(); return; }
  ptr.style.translate = "75cqw 80cqh";
  (async function play() {
    for (;;) {
      body.innerHTML = home; lv.classList.remove("fade"); comp.textContent = "Message Ben"; comp.classList.remove("typing");
      $$(".lv-row", lv).forEach((r) => r.classList.remove("needs", "done")); row("estate").querySelector("small").textContent = "Wants a yes on the call";
      $(".face", row("estate")).classList.remove("happy");
      await wait(900);
      // you type and send
      comp.classList.add("typing"); comp.textContent = "";
      for (const ch of "What needs me this week?") { comp.textContent += ch; await wait(42 + Math.random() * 50); }
      sendB.classList.add("ready"); await point(sendB); sendB.classList.add("press"); await wait(140); sendB.classList.remove("press", "ready");
      comp.classList.remove("typing"); comp.textContent = "Message Ben"; ptr.style.opacity = 0;
      $(".lv-home", body)?.remove();
      add('<div class="lv-me">What needs me this week?</div>'); await wait(500);
      // Ben thinks: his face becomes three dots, the sources light up as he reads
      head.classList.add("think");
      const read = add('<div class="lv-read">Reading <span>Estate notes</span><span>Tax notes</span><span>Glyph Time</span></div>');
      for (const s of $$("span", read)) { await wait(520); s.classList.add("on"); }
      await wait(400);
      read.firstChild.textContent = "Read 3 sources, cited 2 "; $$("span", read)[2].classList.remove("on");
      head.classList.remove("think"); hop(head);
      // the reply grows word by word
      const ai = add('<div class="lv-ai"></div>');
      ai.innerHTML = reply.split(/(<i[^>]*>\d<\/i>| )/).filter((x) => x && x !== " ").map((x) => `<span class="w">${x}</span>`).join(" ");
      for (const w of $$(".w", ai)) { w.classList.add("on"); await wait(55); }
      head.classList.add("happy"); hop(head); await wait(900); head.classList.remove("happy");
      // Estate asks; you book it
      row("estate").classList.add("needs");
      const ask = add(`<div class="lv-ask"><div class="from">${F("violet")} From Estate</div><p>Book the intake call with the attorney for Thursday at 10:00? The fee is $250.</p><div class="lv-btns"><b class="g">Book it</b><b>Another day</b></div><div class="lv-ok">✓ Booked for Thursday at 10:00</div></div>`);
      $$(".face", ask).forEach(dress);
      await wait(1300);
      const yes = $(".lv-btns .g", ask); await point(yes); yes.classList.add("press"); await wait(160);
      ask.classList.add("booked"); ptr.style.opacity = 0;
      const est = row("estate"); est.classList.remove("needs"); est.classList.add("done"); $("small", est).textContent = "Booked, Thursday 10:00";
      const ef = $(".face", est); ef.classList.add("happy"); hop(ef); hop($(".from .face", ask));
      await wait(900); row("tax").classList.add("needs");
      await wait(3800);
      lv.classList.add("fade"); await wait(700);
    }
  })().catch(() => {});
  };
  (GlyphNight.apps ||= {}).bot = mount;
  if (document.body.dataset.page === "bot" && $(".live")) mount($(".live"));
})();
