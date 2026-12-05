/* Spring Cleaning Services: motion layer. Every value comes from MOTION.md.
   - House motion: staggered entrances, numbers that count to their real value.
   - Effect 01 (Button -> panel): the pressed button's shell grows into the estimate panel.
   - Effect 07 (Spring stack): the plan cards fan out of a stack on springs.
   - Effect 09 (Masked type): the hero headline fills inside its letters (CSS, see site.css).
   With prefers-reduced-motion everything shows in its final state at once. */
(function () {
  "use strict";
  var doc = document;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EASE_IO = "cubic-bezier(.65,0,.35,1)";
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }

  /* ---------- numbers ---------- */
  function parse(text) {
    var m = String(text).match(/^(\D*)(\d+)(.*)$/);
    return m ? { pre: m[1], n: parseInt(m[2], 10), post: m[3] } : null;
  }
  function countTo(el, target, seconds, from) {
    var cur = parse(el.textContent) || { pre: "$", n: 0, post: "" };
    var pre = cur.pre, post = cur.post;
    var start = from != null ? from : cur.n;
    if (el._raf) cancelAnimationFrame(el._raf);
    el._target = target;
    if (reduce || start === target || !seconds) { el.textContent = pre + target + post; return; }
    var t0 = null, dur = seconds * 1000;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      el.textContent = pre + Math.round(start + (target - start) * easeOut(p)) + post;
      if (p < 1) el._raf = requestAnimationFrame(step); else { el.textContent = pre + target + post; el._raf = null; }
    }
    el._raf = requestAnimationFrame(step);
  }

  /* ---------- effect 01: button -> panel ---------- */
  function rect(el) { var r = el.getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; }
  function place(s, r) { s.style.left = r.l + "px"; s.style.top = r.t + "px"; s.style.width = r.w + "px"; s.style.height = r.h + "px"; }
  function usable(el) { if (!el || !el.getBoundingClientRect) return false; var r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight; }

  var shell = null;
  function makeShell(origin) {
    if (shell) shell.remove();
    shell = doc.createElement("div");
    shell.className = "morph-shell";
    shell.setAttribute("aria-hidden", "true");
    var label = doc.createElement("span");
    label.textContent = (origin.textContent || "").trim();
    shell.appendChild(label);
    doc.body.appendChild(shell);
    return shell;
  }

  function morphOpen(origin, panel, show) {
    if (reduce || !usable(origin)) { show(); return; }
    var from = rect(origin), to = rect(panel);
    var s = makeShell(origin);
    place(s, from);
    s.style.borderRadius = Math.min(from.h / 2, 999) + "px";
    s.getBoundingClientRect(); // commit the start frame
    s.style.transition = ["left", "top", "width", "height", "border-radius", "background-color"].map(function (p) { return p + " .45s " + EASE_IO; }).join(",");
    s.classList.add("open");
    place(s, to);
    s.style.borderRadius = "0px";
    setTimeout(show, 250);              // contents fade in over the last 0.2 s
    setTimeout(function () { if (s === shell) { s.remove(); shell = null; } }, 480);
  }

  function morphClose(origin, panel) {
    if (reduce || !usable(origin)) return;
    var from = rect(panel), to = rect(origin);
    var s = makeShell(origin);
    s.classList.add("open", "closing");
    place(s, from);
    s.style.borderRadius = "0px";
    s.getBoundingClientRect();
    s.style.transition = ["left", "top", "width", "height", "border-radius", "background-color", "opacity"].map(function (p) { return p + " .35s " + EASE_IO; }).join(",");
    s.classList.remove("open");
    place(s, to);
    s.style.borderRadius = Math.min(to.h / 2, 999) + "px";
    setTimeout(function () { s.style.opacity = "0"; }, 330);
    setTimeout(function () { if (s === shell) { s.remove(); shell = null; } }, 480);
  }

  /* ---------- effect 07: spring stack on the plan cards ---------- */
  function springAt(t, zeta, w) { // displacement remaining, 1 -> 0
    if (t <= 0) return 1;
    if (zeta >= 1) return (1 + w * t) * Math.exp(-w * t);
    var wd = w * Math.sqrt(1 - zeta * zeta);
    return Math.exp(-zeta * w * t) * (Math.cos(wd * t) + (zeta * w / wd) * Math.sin(wd * t));
  }

  function springStack(wrap) {
    var cards = $$(".plan", wrap);
    if (cards.length !== 3 || window.innerWidth < 768) return false;
    var gap = cards[1].offsetLeft - cards[0].offsetLeft;
    var W = 2 * Math.PI * 1.05;
    // the popular card sits on top of the stack and is the least damped, so it swings past and settles last
    var cfg = [
      { dx: gap, rot: -5, zeta: 0.8, delay: 0.05 },
      { dx: 0, rot: 4, zeta: 0.32, delay: 0 },
      { dx: -gap, rot: 6, zeta: 0.6, delay: 0.1 }
    ];
    var ghost = doc.createElement("div");
    ghost.className = "plan-ghost"; ghost.setAttribute("aria-hidden", "true");
    ghost.style.left = cards[1].offsetLeft + "px"; ghost.style.top = cards[1].offsetTop + "px";
    ghost.style.width = cards[1].offsetWidth + "px"; ghost.style.height = cards[1].offsetHeight + "px";
    wrap.appendChild(ghost);
    cards.forEach(function (c, i) {
      c.style.transition = "none"; c.style.opacity = "1";
      c.style.zIndex = i === 1 ? "3" : String(2 - Math.abs(i - 1));
      c.style.transform = "translateX(" + cfg[i].dx + "px) rotate(" + cfg[i].rot + "deg)";
    });
    var t0 = null;
    function frame(ts) {
      if (t0 === null) t0 = ts;
      var t = (ts - t0) / 1000;
      cards.forEach(function (c, i) {
        var k = springAt(t - cfg[i].delay, cfg[i].zeta, W);
        c.style.transform = "translateX(" + (cfg[i].dx * k).toFixed(2) + "px) rotate(" + (cfg[i].rot * k).toFixed(3) + "deg)";
      });
      ghost.style.opacity = String(Math.max(0, t < 1.4 ? 0.9 : 0.9 - (t - 1.4) * 2));
      if (t < 2.4) requestAnimationFrame(frame);
      else {
        cards.forEach(function (c) { c.style.transform = ""; c.style.zIndex = ""; c.style.transition = ""; });
        ghost.remove();
      }
    }
    requestAnimationFrame(frame);
    return true;
  }

  /* ---------- house motion: stagger + count on view ---------- */
  function stagger() {
    var seen = [];
    $$(".reveal").forEach(function (el) {
      var p = el.parentNode;
      if (seen.indexOf(p) === -1) seen.push(p);
      var sibs = $$(":scope > .reveal", p);
      var i = sibs.indexOf(el);
      if (sibs.length > 1 && i > 0) el.style.transitionDelay = Math.min(i * 0.1, 0.5) + "s";
    });
  }

  function onView(els, fn, margin) {
    if (!("IntersectionObserver" in window)) { els.forEach(fn); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } });
    }, { rootMargin: margin || "0px 0px -12% 0px", threshold: 0.2 });
    els.forEach(function (el) { io.observe(el); });
  }

  function init() {
    if (reduce) return;
    // masked headlines: each section title rises through a mask when its block comes in
    $$(".sec-head h2").forEach(function (h) {
      if (h.querySelector(".mask")) return;
      var m = doc.createElement("span"), i = doc.createElement("span");
      m.className = "mask"; i.className = "mask-in";
      while (h.firstChild) i.appendChild(h.firstChild);
      m.appendChild(i); h.appendChild(m);
    });
    stagger();
    // real numbers count up the first time they are seen
    onView($$("[data-count], [data-plan], .card-price [data-from], .from-big [data-from]"), function (el) {
      if (el._target != null) return; // already counting to a live value (e.g. a plan tab)
      var p = parse(el.textContent); if (!p) return;
      countTo(el, p.n, 0.9, 0);
    });
    var plans = doc.querySelector(".plans");
    if (plans && window.innerWidth >= 768) {
      $$(".plan", plans).forEach(function (c) { c.style.opacity = "0"; });
      onView([plans], function (w) {
        if (!springStack(w)) $$(".plan", w).forEach(function (c) { c.style.opacity = ""; });
      }, "0px 0px -18% 0px");
    }
  }

  window.SpringMotion = { enabled: !reduce, countTo: countTo, morphOpen: morphOpen, morphClose: morphClose };
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init); else init();
})();
