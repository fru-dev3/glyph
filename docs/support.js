// The Support button every fru.dev site shows (Fru, 2026-11-26: "very prominent almost everywhere ... you cannot miss it",
// not a link hiding in the footer). One file, loaded by glyph.fru.dev, fru.dev and every context source with
//   <script src="https://glyph.fru.dev/support.js" defer></script>
// It pins a "Buy me a coffee" button to the bottom right, above any pinned footer bar, and opens the support page,
// glyph.fru.dev/support, where the coffee is (Fru, same day: no heart, it must read as paying at a glance; and
// "this doesn't go to support page" when it went straight to Buy Me a Coffee).
(() => {
  if (window.__fruSupport) return;
  window.__fruSupport = true;
  const host = location.hostname;
  // Never run on /support or /admin routes (defense-in-depth for admin panels).
  if (/^\/(support|admin)(\/|$)/i.test(location.pathname)) return;
  try { if (sessionStorage.getItem("fru:support-dismissed") === "1") return; } catch {}

  const css = `
#fru-support-wrap{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:calc(14px + var(--fru-support-lift,0px) + env(safe-area-inset-bottom));z-index:2147483000;
  display:inline-flex;align-items:center;border-radius:999px;background:#008000;box-shadow:0 8px 22px rgba(0,60,0,.32);transition:transform .2s,box-shadow .2s,background .2s}
#fru-support-wrap:hover{transform:translateY(-2px);background:#006e00;box-shadow:0 12px 28px rgba(0,60,0,.4)}
#fru-support{display:inline-flex;align-items:center;gap:7px;padding:8px 12px 8px 13px;color:#fff!important;text-decoration:none!important;
  font:700 14px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;letter-spacing:.005em}
#fru-support:focus-visible,#fru-support-x:focus-visible{outline:3px solid #0B1A10;outline-offset:2px;border-radius:999px}
#fru-support svg{width:20px;height:20px;flex:none;margin-top:-1px}
#fru-support .steam{animation:fru-steam 2.4s ease-in-out infinite}
#fru-support .steam:nth-of-type(2){animation-delay:.4s}
#fru-support-x{appearance:none;border:0;border-left:1px solid rgba(255,255,255,.25);background:transparent;color:rgba(255,255,255,.88);cursor:pointer;
  padding:8px 10px 8px 8px;font:700 14px/1 -apple-system,BlinkMacSystemFont,sans-serif;border-radius:0 999px 999px 0}
#fru-support-x:hover{color:#fff;background:rgba(0,0,0,.14)}
@keyframes fru-steam{0%,100%{opacity:.6;transform:translateY(1px)}50%{opacity:1;transform:translateY(-1px)}}
@media (max-width:520px){#fru-support-wrap{right:10px;bottom:calc(10px + var(--fru-support-lift,0px) + env(safe-area-inset-bottom))}#fru-support{padding:7px 10px 7px 11px;font-size:12.5px;gap:5px}#fru-support svg{width:17px;height:17px}#fru-support-x{padding:7px 9px 7px 7px;font-size:13px}}
@media (prefers-reduced-motion:reduce){#fru-support-wrap,#fru-support .steam{transition:none;animation:none!important}}
@media print{#fru-support-wrap{display:none}}`;

  const add = () => {
    if (document.getElementById("fru-support")) return;
    const st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);
    const wrap = document.createElement("div");
    wrap.id = "fru-support-wrap";
    const a = document.createElement("a");
    a.id = "fru-support";
    a.href = "https://glyph.fru.dev/support" + (host === "glyph.fru.dev" ? "" : "?from=" + encodeURIComponent(host));
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("aria-label", "Buy me a coffee: everything here is free, built by one person");
    a.title = "Everything here is free, built by one person. Buy me a coffee to keep it going.";
    a.innerHTML = '<svg viewBox="2 1.2 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + '<path class="steam" d="M8 2.5c-.6.8-.6 1.7 0 2.5"/><path class="steam" d="M12 2.5c-.6.8-.6 1.7 0 2.5"/>'
      + '<path d="M3.5 8.5h13v6a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5z" fill="currentColor"/>'
      + '<path d="M16.5 10h1.5a2.5 2.5 0 0 1 0 5h-1.6"/></svg>Buy me a coffee';
    a.addEventListener("click", () => { try { window.gtag && gtag("event", "support_click", { from: "coffee_button", site: host, link_url: a.href }); } catch {} });
    const x = document.createElement("button");
    x.id = "fru-support-x";
    x.type = "button";
    x.setAttribute("aria-label", "Hide support button for this session");
    x.title = "Hide for this session";
    x.textContent = "\u00d7";
    x.addEventListener("click", () => {
      wrap.remove();
      try { sessionStorage.setItem("fru:support-dismissed", "1"); } catch {}
    });
    wrap.append(a, x);
    document.body.appendChild(wrap);

    // Sit cleanly above a pinned footer bar and hide automatically when a mobile menu sheet is open.
    const lift = () => {
      const sheetOpen = !!document.querySelector(".ib-sheet[open], .ib-sheet.open, dialog[open], [data-menu-open='true']");
      wrap.style.display = sheetOpen ? "none" : "inline-flex";
      let h = 0;
      for (const px of [innerWidth / 2, innerWidth - 40]) for (let el of document.elementsFromPoint(px, innerHeight - 2)) {
        for (; el && el !== document.body && el !== wrap; el = el.parentElement) {
          if (getComputedStyle(el).position !== "fixed" && getComputedStyle(el).position !== "sticky") continue;
          const r = el.getBoundingClientRect();
          if (r.height <= 140 && Math.abs(r.bottom - innerHeight) <= 2 && r.width >= innerWidth * 0.6) h = Math.max(h, r.height);
        }
      }
      wrap.style.setProperty("--fru-support-lift", h + "px");
    };
    lift();
    [500, 1500, 4000].forEach((ms) => setTimeout(lift, ms));
    addEventListener("resize", lift);
    new MutationObserver(lift).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class", "open", "aria-expanded"] });
  };
  document.body ? add() : addEventListener("DOMContentLoaded", add);
})();
