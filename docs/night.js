// glyph.fru.dev at night (Fru, 2026-12-04): the app's office-green night (NightScene in Glyph Bot)
// behind the hero, the team waking on a cloud, faces that look at the pointer, sections rising. Each app's
// live window is its own file, /live/<page>.js, drawn with GlyphNight (exported below).
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const CREAM = "#F5F5F7", SHADE = "#E6E6EA";
  let px = 0, py = 0, tx = 0, ty = 0;
  addEventListener("pointermove", (e) => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  // ---------- the sky ----------
  function rnd(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }
  function night(cv, o) {
    const ctx = cv.getContext("2d"), r = rnd(o.seed || 11);
    const stars = Array.from({ length: o.stars || 70 }, (_, i) => ({ x: r(), y: r() * (o.sky || .62), rad: .5 + r() * 1.1, ph: r() * 6.3, sp: i % 11 === 0, d: .3 + r() * .7 }));
    let w = 0, h = 0, dpr = 1, shoot = null, nextShoot = 2.5, on = true;
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; };
    function sparkle(x, y, rr, a) {
      const k = rr * .22; ctx.beginPath(); ctx.moveTo(x, y - rr); ctx.lineTo(x + k, y - k); ctx.lineTo(x + rr, y); ctx.lineTo(x + k, y + k);
      ctx.lineTo(x, y + rr); ctx.lineTo(x - k, y + k); ctx.lineTo(x - rr, y); ctx.lineTo(x - k, y - k); ctx.closePath();
      ctx.fillStyle = `rgba(245,245,247,${a})`; ctx.fill();
    }
    function rrect(x, y, ww, hh, rad) { ctx.beginPath(); ctx.roundRect(x, y, ww, hh, rad); }
    function draw(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const s = o.scale ? o.scale(w, h) : 1;
      // stars and four-point sparkles, twinkling, drifting a little with the pointer
      for (const st of stars) {
        const g = .35 + .65 * (.5 + .5 * Math.sin(2 * Math.PI * t / 3.4 + st.ph));
        const x = st.x * w + px * 10 * st.d, y = st.y * h + py * 6 * st.d;
        if (st.sp) sparkle(x, y, (2.6 + st.rad * 1.6) * (.75 + .35 * g) * s, g);
        else { ctx.beginPath(); ctx.arc(x, y, st.rad * (.8 + .4 * g) * s, 0, 7); ctx.fillStyle = `rgba(245,245,247,${g})`; ctx.fill(); }
      }
      // two wisps on their own slow loops
      [[.2, 19], [.42, 26]].forEach(([yy, per], i) => {
        const x = -60 + (((t / per) + i * .45) % 1) * (w + 120);
        rrect(x, yy * h, (34 - i * 10) * s, 2.5 * s, 1.25 * s); ctx.fillStyle = "rgba(245,245,247,.18)"; ctx.fill();
      });
      // now and then, a shooting star
      if (!still && t > nextShoot && !shoot) shoot = { t0: t, x: (.25 + Math.random() * .5) * w, y: Math.random() * .25 * h };
      if (shoot) {
        const k = (t - shoot.t0) / .9;
        if (k > 1) { shoot = null; nextShoot = t + 6 + Math.random() * 7; }
        else {
          const x = shoot.x + k * 220 * s, y = shoot.y + k * 90 * s, gr = ctx.createLinearGradient(x, y, x - 90 * s, y - 37 * s);
          gr.addColorStop(0, `rgba(245,245,247,${1 - k})`); gr.addColorStop(1, "rgba(245,245,247,0)");
          ctx.strokeStyle = gr; ctx.lineWidth = 1.6 * s; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 90 * s, y - 37 * s); ctx.stroke();
        }
      }
      // the moon: a halo, the pale disc, craters; and a phone glowing beside it
      if (o.moon) {
        const [mx, my, mr0] = o.moon(w, h), mr = mr0 * s, X = mx + px * 4, Y = my + py * 3;
        const halo = ctx.createRadialGradient(X, Y, mr * .8, X, Y, mr * 2.6);
        halo.addColorStop(0, "rgba(245,245,247,.16)"); halo.addColorStop(1, "rgba(245,245,247,0)");
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(X, Y, mr * 2.6, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(X, Y, mr, 0, 7); ctx.fillStyle = CREAM; ctx.fill();
        for (const [dx, dy, cr] of [[-.35, -.2, .22], [.3, .25, .16], [.05, -.45, .1], [-.15, .42, .12]]) {
          ctx.beginPath(); ctx.arc(X + dx * mr, Y + dy * mr, cr * mr, 0, 7); ctx.fillStyle = SHADE; ctx.fill();
        }
        if (o.phone !== false) {
          const bob = still ? 0 : Math.sin(t * 1.3) * 2 * s;
          ctx.save(); ctx.translate(X + mr + 22 * s, Y + mr * .5 + bob); ctx.rotate(.21);
          const pw = 13 * s, ph = 22 * s;
          ctx.shadowColor = "rgba(0,160,0,.95)"; ctx.shadowBlur = 16 * s;
          rrect(-pw / 2, -ph / 2, pw, ph, 3.5 * s); ctx.fillStyle = "#1C1C1E"; ctx.fill(); ctx.shadowBlur = 0;
          ctx.strokeStyle = "rgba(245,245,247,.85)"; ctx.lineWidth = 1.3 * s; ctx.stroke();
          rrect(-pw / 2 + 2.8 * s, -ph / 2 + 2.8 * s, pw - 5.6 * s, ph - 5.6 * s, 1.6 * s); ctx.fillStyle = "#1FA21F"; ctx.fill();
          ctx.restore();
          sparkle(X + mr + 34 * s, Y + mr * 1.15, 4 * s * (.8 + .3 * Math.sin(t * 2)), .9);
        }
      }
      // the hills, rising to the right
      const hills = o.hills || [[.22, .3], [.1, .55], [0, 1]];
      for (const [lift, a] of hills) {
        ctx.beginPath(); ctx.moveTo(0, h * (.9 - lift)); ctx.quadraticCurveTo(w * .55, h * (.84 - lift), w, h * (.66 - lift));
        ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fillStyle = `rgba(19,90,37,${a})`; ctx.fill();
        if (a === 1) { ctx.strokeStyle = "rgba(126,226,126,.28)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, h * (.9 - lift)); ctx.quadraticCurveTo(w * .55, h * (.84 - lift), w, h * (.66 - lift)); ctx.stroke(); }
      }
      // this Mac, asleep on the hill, still working
      if (o.laptop) {
        const [lx, ly] = o.laptop(w, h), k = 1.5 * s;
        rrect(lx - 15 * k, ly - 22 * k, 30 * k, 20 * k, 3 * k); ctx.fillStyle = "#2C2C2E"; ctx.fill(); ctx.strokeStyle = "#8E8E93"; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = "rgba(245,245,247,.9)"; rrect(lx - 8 * k, ly - 12.7 * k, 5 * k, 1.4 * k, .7 * k); ctx.fill(); rrect(lx + 3 * k, ly - 12.7 * k, 5 * k, 1.4 * k, .7 * k); ctx.fill();
        rrect(lx - 20 * k, ly - 2 * k, 40 * k, 3.5 * k, 2 * k); ctx.fillStyle = "#8E8E93"; ctx.fill();
        ctx.font = `800 ${10 * k}px ui-rounded,-apple-system,sans-serif`;
        for (let i = 0; i < 3; i++) {
          const ph = still ? [.15, .45, .75][i] : ((t / 2.6 + i / 3) % 1);
          ctx.globalAlpha = still ? .85 : 1 - ph * .85; ctx.fillStyle = CREAM;
          ctx.font = `800 ${(7 + i * 2) * k}px ui-rounded,-apple-system,sans-serif`;
          ctx.fillText("z", lx + (12 + ph * 12) * k, ly - (26 + ph * 22) * k);
        }
        ctx.globalAlpha = 1;
      }
    }
    size(); new ResizeObserver(() => { size(); if (still) draw(0); }).observe(cv);
    new IntersectionObserver(([e]) => (on = e.isIntersecting)).observe(cv);
    if (still) { draw(0); return; }
    let last = 0;
    (function loop(ms) {
      if (!cv.isConnected && ms) return; // the window was taken off the page (a home slide hid)
      requestAnimationFrame(loop);
      if (!on || document.hidden || ms - last < 30) return;
      last = ms; px += (tx - px) * .06; py += (ty - py) * .06; draw(ms / 1000);
    })(0);
  }
  const sky = (host, o) => {
    const n = document.createElement("div"); n.className = "night"; n.setAttribute("aria-hidden", "true");
    n.innerHTML = "<canvas></canvas>"; host.prepend(n); night(n.firstChild, o);
  };
  const main = $("main");
  if (main) sky(main, { seed: 7, stars: 110, sky: .7, moon: (w, h) => [w * .885, h * .075, Math.min(30, w * .022)], hills: [[.2, .35], [.08, .6], [0, 1]], scale: (w) => Math.max(1, Math.min(1.4, w / 1100)) });
  const ph = $(".phonesec");
  if (ph) sky(ph, { seed: 3, stars: 40, sky: .55, moon: (w, h) => w < 760 ? [w * .86, 34, 16] : [w * .5, h * .2, 26], laptop: (w, h) => w < 760 ? [-999, 0] : [w * .9, h * .74] });
  const stk = $(".sticker");
  if (stk) sky(stk, { seed: 5, stars: 46, sky: .7, moon: (w, h) => [w * .12, h * .2, 20], phone: false, hills: [[.12, .45], [0, 1]] });

  // ---------- clouds under the crews ----------
  for (const c of $$(".crew.hero, .sticker .crew")) c.insertAdjacentHTML("beforeend", '<i class="cloud"></i>');
  if (ph) {
    const faces = $$(".jtabs .face").slice(0, 3).map((f) => f.outerHTML.replace(/--s:\d+px/, "--s:58px")).join("");
    $(".mock", ph).insertAdjacentHTML("beforeend", `<div class="crew cloudy" aria-hidden="true">${faces}<i class="cloud"></i></div>`);
  }

  // ---------- every face: a happy look, thinking dots, eyes on the pointer, a hop when pressed ----------
  const dress = (f) => {
    const svg = $("svg", f); if (!svg || $(".hp", f)) return;
    svg.insertAdjacentHTML("beforeend", '<path class="hp" d="M27 47q8.5-12 17 0M56 47q8.5-12 17 0"/>');
    f.insertAdjacentHTML("beforeend", '<span class="dots"><b></b><b></b><b></b></span>');
  };
  $$(".face").forEach(dress);
  const hop = (f) => { f.classList.remove("hop"); void f.offsetWidth; f.classList.add("hop"); setTimeout(() => f.classList.remove("hop"), 520); };
  addEventListener("pointerdown", (e) => { const f = e.target.closest?.(".face"); if (f) hop(f); });
  if (!still) {
    let pend = false, ex = innerWidth / 2, ey = innerHeight / 3;
    addEventListener("pointermove", (e) => {
      ex = e.clientX; ey = e.clientY; if (pend) return; pend = true;
      requestAnimationFrame(() => {
        pend = false;
        for (const f of document.querySelectorAll(".face")) {
          const b = f.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight || !b.width) continue;
          const dx = ex - (b.left + b.width / 2), dy = ey - (b.top + b.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
          f.style.setProperty("--gx", (dx / d * k).toFixed(2)); f.style.setProperty("--gy", (dy / d * k).toFixed(2));
        }
      });
    }, { passive: true });
  }

  // ---------- the team wakes: asleep, then popping in on the cloud, then eyes open ----------
  const hero = $(".crew.hero");
  if (hero && !still) {
    $$(".face", hero).forEach((f, i, a) => f.style.setProperty("--i", Math.abs(i - (a.length >> 1))));
    hero.insertAdjacentHTML("beforeend", '<span class="zz" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span>');
    hero.classList.add("asleep", "drowsy");
    setTimeout(() => hero.classList.remove("asleep"), 250);
    setTimeout(() => { hero.classList.remove("drowsy"); $$(".face", hero).forEach((f, i) => setTimeout(() => hop(f), i * 60)); }, 2100);
  }

  // ---------- sections rise into place ----------
  if (!still && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))), { rootMargin: "0px 0px -12% 0px" });
    $$(".bp > .bsec").forEach((s) => { s.classList.add("rise"); io.observe(s); });
  }

  // ---------- what each app's live window draws with ----------
  const F = (hue, extra = "") => `<i class="face h-${hue} ${extra}" style="--bl:${(3.6 + Math.random() * 3).toFixed(2)}s;--dl:${(-Math.random() * 6).toFixed(2)}s"><svg viewBox="0 0 100 100" aria-hidden="true"><g class="ey"><rect x="29" y="30" width="13" height="22" rx="6.5"/><rect x="58" y="30" width="13" height="22" rx="6.5"/></g><path d="M36 63q14 12 28 0"/></svg></i>`;
  const I = (d, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
  // A loop that waits while the window is off screen or the tab hidden.
  const player = (el) => {
    let seen = true; new IntersectionObserver(([e]) => (seen = e.isIntersecting)).observe(el);
    return async (ms) => {
      await sleep(ms);
      while (!seen || document.hidden) { if (!el.isConnected) return new Promise(() => {}); await sleep(300); }
      if (!el.isConnected) return new Promise(() => {}); // taken off the page: the loop ends here, quietly
    };
  };
  window.GlyphNight = { $, $$, sleep, still, night, sky, dress, hop, F, I, player };
  const page = document.body.dataset.page;
  if (page && ($(".live") || $(".right .fill"))) { const s = document.createElement("script"); s.src = `/live/${page}.js`; document.body.append(s); }
})();
