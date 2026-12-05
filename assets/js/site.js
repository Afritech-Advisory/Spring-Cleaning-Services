/* Spring Cleaning Services: site behaviour.
   Reads data/site.json, fills owner-editable content, runs the menu, photo strip,
   ZIP checker, FAQ accordion, estimate panel and request forms.
   No third-party tracking: events go to window.dataLayer and a "spring:track"
   DOM event so analytics can be wired in later. */
(function () {
  "use strict";

  var doc = document, root = doc.documentElement.getAttribute("data-root") || "";
  var E = window.SpringEstimate;
  var SITE = null, P = E.FALLBACK;
  var PHONE = "678-334-9143", TEL = "+16783349143";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return "$" + n; }

  /* ---------- analytics hooks ---------- */
  window.dataLayer = window.dataLayer || [];
  function track(name, detail) {
    var d = Object.assign({ event: name }, detail || {});
    window.dataLayer.push(d);
    try { doc.dispatchEvent(new CustomEvent("spring:track", { detail: d })); } catch (e) { /* old browsers */ }
  }
  doc.addEventListener("click", function (ev) {
    var el = ev.target.closest && ev.target.closest("[data-event]");
    if (!el) return;
    var name = el.getAttribute("data-event");
    if (name === "form_submit") return;
    track(name, { label: (el.textContent || "").trim().slice(0, 60), page: location.pathname });
  });

  /* ---------- header, menu ---------- */
  var hdr = $("[data-header]"), burger = $(".burger"), nav = $("#site-nav");
  function setMenu(open) {
    if (!burger) return;
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    var svg = $("svg", burger);
    if (svg) svg.innerHTML = open ? '<path d="m6 6 12 12M18 6 6 18"/>' : '<path d="M4 7h16M4 12h16M4 17h16"/>';
    nav.classList.toggle("open", open);
    doc.body.classList.toggle("menu-open", open);
  }
  if (burger) {
    burger.addEventListener("click", function () { setMenu(burger.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (ev) { if (ev.target.closest("a")) setMenu(false); });
    doc.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && burger.getAttribute("aria-expanded") === "true") { setMenu(false); burger.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 1020) setMenu(false); });
  }
  $$(".sub-btn").forEach(function (b) {
    var li = b.parentNode;
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", open ? "true" : "false");
      li.classList.toggle("open", open);
    });
    li.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && b.getAttribute("aria-expanded") === "true") { b.setAttribute("aria-expanded", "false"); li.classList.remove("open"); b.focus(); ev.stopPropagation(); }
    });
    doc.addEventListener("click", function (ev) {
      if (!li.contains(ev.target)) { b.setAttribute("aria-expanded", "false"); li.classList.remove("open"); }
    });
    // desktop with a mouse: the panel also opens on hover, and waits a moment before closing
    var hoverable = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches, shut = null;
    function wide() { return window.innerWidth > 1020; }
    li.addEventListener("mouseenter", function () {
      if (!hoverable || !wide()) return;
      clearTimeout(shut); b.setAttribute("aria-expanded", "true"); li.classList.add("open");
    });
    li.addEventListener("mouseleave", function () {
      if (!hoverable || !wide()) return;
      shut = setTimeout(function () { b.setAttribute("aria-expanded", "false"); li.classList.remove("open"); }, 160);
    });
    li.addEventListener("click", function (ev) {
      if (ev.target.closest("a")) { b.setAttribute("aria-expanded", "false"); li.classList.remove("open"); }
    });
  });

  /* ---------- plan tabs on phones ---------- */
  $$("[data-plan-tabs]").forEach(function (bar) {
    var plans = bar.nextElementSibling, tabs = $$("[role=tab]", bar), ink = $(".plan-tabs-ink", bar);
    if (!plans || !plans.classList.contains("plans")) return;
    var mq = window.matchMedia("(max-width: 767px)"), current = "biweekly";
    function moveInk() {
      var t = bar.querySelector('[aria-selected="true"]'); if (!t || !ink) return;
      ink.style.width = t.offsetWidth + "px";
      ink.style.transform = "translateX(" + (t.offsetLeft - 4) + "px)";
    }
    function priceOf(id) { var n = plans.querySelector('[data-plan="' + id + '"]'); return n ? (n._target || parseInt(n.textContent.replace(/\D/g, ""), 10)) : 0; }
    function select(id, focus, animate) {
      var from = priceOf(current);
      current = id;
      tabs.forEach(function (t) {
        var on = t.getAttribute("data-tab") === id;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      $$(".plan", plans).forEach(function (c) {
        var on = c.getAttribute("data-plan-card") === id;
        c.hidden = !on;
        if (on && animate) {
          c.classList.remove("swap-in"); void c.offsetWidth; c.classList.add("swap-in");
          var num = $("[data-plan]", c), M = window.SpringMotion;
          if (num && M && M.enabled) { var v = parseInt(num.textContent.replace(/\D/g, ""), 10); if (v) M.countTo(num, v, 0.45, from); }
        }
      });
      moveInk();
    }
    function apply() {
      if (mq.matches) {
        bar.hidden = false; plans.classList.add("tabbed");
        $$(".plan", plans).forEach(function (c) { c.setAttribute("role", "tabpanel"); c.setAttribute("aria-labelledby", "tab-" + c.getAttribute("data-plan-card")); c.style.opacity = ""; c.classList.add("in"); });
        select(current, false, false);
      } else {
        bar.hidden = true; plans.classList.remove("tabbed");
        $$(".plan", plans).forEach(function (c) { c.hidden = false; c.removeAttribute("role"); c.setAttribute("aria-labelledby", "plan-" + c.getAttribute("data-plan-card") + "-h"); });
      }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t.getAttribute("data-tab"), false, true); });
      t.addEventListener("keydown", function (ev) {
        var k = ev.key, n = null;
        if (k === "ArrowRight") n = tabs[(i + 1) % tabs.length];
        else if (k === "ArrowLeft") n = tabs[(i + tabs.length - 1) % tabs.length];
        else if (k === "Home") n = tabs[0];
        else if (k === "End") n = tabs[tabs.length - 1];
        if (n) { ev.preventDefault(); select(n.getAttribute("data-tab"), true, true); }
      });
    });
    if (mq.addEventListener) mq.addEventListener("change", apply); else if (mq.addListener) mq.addListener(apply);
    window.addEventListener("resize", moveInk);
    apply();
  });

  /* ---------- home video: plays with sound when tapped ---------- */
  $$("[data-film]").forEach(function (box) {
    var v = $("video", box), btn = $("[data-film-play]", box);
    if (!v || !btn) return;
    btn.addEventListener("click", function () {
      btn.hidden = true; v.controls = true; v.muted = false;
      var p = v.play(); if (p && p.catch) p.catch(function () { btn.hidden = false; });
      track("video_play", { page: location.pathname });
    });
    v.addEventListener("ended", function () { btn.hidden = false; v.controls = false; v.currentTime = 0; });
  });
  function onScroll() { if (hdr) hdr.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- scroll-in motion ---------- */
  var reveals = $$(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- FAQ accordion ---------- */
  function bindFaq(wrap) {
    $$(".faq-item > h3 > button", wrap).forEach(function (b) {
      b.addEventListener("click", function () {
        var open = b.getAttribute("aria-expanded") !== "true";
        b.setAttribute("aria-expanded", open ? "true" : "false");
        doc.getElementById(b.getAttribute("aria-controls")).hidden = !open;
      });
    });
  }
  $$("[data-faq]").forEach(bindFaq);

  /* ---------- ZIP check ---------- */
  var zipRe = /^30[0-3][0-9]{2}$/;
  function zipMessage(z) {
    if (!/^[0-9]{5}$/.test(z)) return { ok: null, text: "Enter a 5-digit ZIP code." };
    return zipRe.test(z) ? { ok: true, text: "We clean in your area." } : { ok: false, text: "Text us at " + PHONE + " and we'll confirm." };
  }
  $$("[data-zipcheck]").forEach(function (f) {
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var input = $("input", f), out = $(".zipcheck-out", f);
      var m = zipMessage(input.value.trim());
      out.textContent = m.text;
      out.className = "zipcheck-out " + (m.ok === true ? "ok" : m.ok === false ? "maybe" : "bad");
    });
  });

  /* ---------- photo strip ---------- */
  function setupStrip(items, example) {
    var strip = $("[data-strip]");
    if (!strip || !items || !items.length) return;
    var track = $("[data-strip-track]", strip), html = "";
    var note = $("[data-strip-note]", strip);
    if (note) note.hidden = !example;
    var list = items.concat(items);
    list.forEach(function (it, i) {
      var file = typeof it === "string" ? it : it.file;
      var alt = typeof it === "string" ? "" : (it.alt || "");
      html += '<li' + (i >= items.length ? ' aria-hidden="true"' : "") + '><img src="' + root + (example ? "" : "assets/work/") + esc(file) +
        '" width="320" height="240" loading="lazy" decoding="async" alt="' + (i >= items.length ? "" : esc(alt)) + '"></li>';
    });
    track.innerHTML = html;
    strip.hidden = false;
    var btn = $("[data-strip-toggle]", strip);
    if (reduceMotion) { strip.classList.add("static"); btn.hidden = true; return; }
    btn.addEventListener("click", function () {
      var paused = strip.classList.toggle("paused");
      btn.setAttribute("aria-pressed", paused ? "true" : "false");
      $("span", btn).textContent = paused ? "Play photos" : "Pause photos";
    });
  }

  /* ---------- content from site.json ---------- */
  function socialLinks(s) {
    var names = { facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", google: "Google" };
    var out = "";
    Object.keys(names).forEach(function (k) {
      if (s && s[k]) out += '<a href="' + esc(s[k]) + '" rel="noopener" target="_blank" aria-label="Spring Cleaning Services on ' + names[k] + '">' + names[k] + "</a>";
    });
    return out;
  }

  function applySite(S) {
    var b = S.business || {};
    if (b.phoneDisplay) PHONE = b.phoneDisplay;
    if (b.phoneE164) TEL = b.phoneE164;
    if (S.pricing) P = S.pricing;
    if (S.serviceAreas && S.serviceAreas.zipPattern) zipRe = new RegExp(S.serviceAreas.zipPattern);

    if (b.hours) {
      $$("[data-hours]").forEach(function (el) { $("[data-hours-text]", el).textContent = b.hours; el.hidden = false; });
      $$("[data-hours-footer]").forEach(function (el) { el.textContent = b.hours; el.hidden = false; });
    }
    if (b.email) {
      $$("[data-email]").forEach(function (el) { el.innerHTML = '<a href="mailto:' + esc(b.email) + '">' + esc(b.email) + "</a>"; el.hidden = false; });
    }
    var soc = socialLinks(S.social);
    if (soc) $$("[data-social]").forEach(function (el) { el.innerHTML = soc; el.hidden = false; });

    var r = S.reviews || {};
    if (r.profileUrl || r.embedHtml) {
      var live = $("[data-reviews-live]");
      if (live) {
        if (r.embedHtml) $("[data-reviews-embed]", live).innerHTML = r.embedHtml;
        var rl = $("[data-reviews-link]", live);
        if (r.profileUrl) rl.href = r.profileUrl; else rl.hidden = true;
        live.hidden = false;
      }
    }
    if (r.writeReviewUrl) {
      $$("[data-review-write]").forEach(function (a) {
        a.href = r.writeReviewUrl; a.target = "_blank"; a.rel = "noopener"; a.setAttribute("data-event", "review_click");
      });
    }

    var o = S.owners || {};
    if (o.photo) {
      $$("[data-owners-photo] .ov-art").forEach(function (el, i) {
        el.innerHTML = '<img src="' + root + esc(o.photo) + '" width="' + (o.photoWidth || 960) + '" height="' + (o.photoHeight || 1200) +
          '" alt="' + esc(o.photoAlt || "Cassius and Jarlene") + '"' + (i === 0 && doc.body.classList.contains("page-home") ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
        el.removeAttribute("aria-hidden");
        el.classList.add("has-photo");
      });
    }
    if (o.quote) {
      $$("[data-owners-quote]").forEach(function (q) { $("p", q).textContent = o.quote; q.hidden = false; });
    }
    if (o.story && o.story.length) {
      $$("[data-owners-story]").forEach(function (el) { el.innerHTML = o.story.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join(""); });
    }

    (S.services || []).forEach(function (s) {
      $$('[data-service-bullets="' + s.id + '"]').forEach(function (ul) {
        var tick = $("li svg", ul); tick = tick ? tick.outerHTML : "";
        ul.innerHTML = (s.bullets || []).map(function (t) { return "<li>" + tick + "<span>" + esc(t) + "</span></li>"; }).join("");
      });
      if (s.photo) {
        $$('[data-service-photo="' + s.id + '"]').forEach(function (el) {
          el.innerHTML = '<img src="' + root + esc(s.photo) + '" width="640" height="420" loading="lazy" decoding="async" alt="">';
        });
      }
    });

    if (S.notIncluded) $$("[data-not-included]").forEach(function (el) { el.textContent = S.notIncluded; });

    var sa = S.serviceAreas || {};
    if (sa.cities && sa.cities.length) {
      $$("[data-cities]").forEach(function (ul) { ul.innerHTML = sa.cities.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join(""); });
      $$("[data-cities-wrap]").forEach(function (el) { el.hidden = false; });
      $$("[data-cities-fallback]").forEach(function (el) { el.hidden = true; });
    }

    var faqs = (S.faqs && S.faqs.items) || [];
    if (faqs.length) {
      $$("[data-faq]").forEach(function (wrap, w) {
        var chev = $(".faq-item svg", wrap); chev = chev ? chev.outerHTML : "";
        wrap.innerHTML = faqs.map(function (f, i) {
          var id = "faq-" + w + "-" + i;
          return '<div class="faq-item"><h3><button type="button" aria-expanded="false" aria-controls="' + id + '" id="' + id + '-b"><span>' + esc(f.q) + "</span>" + chev +
            '</button></h3><div class="faq-a" id="' + id + '" role="region" aria-labelledby="' + id + '-b" hidden><p>' + esc(f.a) + "</p></div></div>";
        }).join("");
        bindFaq(wrap);
      });
    }

    // example photos stand in until the owners' own photos are listed; show:false takes them all off
    var ex = S.examplePhotos && S.examplePhotos.show ? S.examplePhotos : null;
    if (!ex) $$("[data-example]").forEach(function (el) { el.parentNode.removeChild(el); });
    var wp = S.workPhotos && S.workPhotos.items;
    if (wp && wp.length) setupStrip(wp);
    else if (ex && ex.work && ex.work.length) setupStrip(ex.work, true);

    // keep the estimate panel's extras in step with the price list
    (P.addons || []).forEach(function (a) {
      var inp = $('input[name="addons"][value="' + a.id + '"]');
      if (inp) $("span", inp.parentNode).innerHTML = esc(a.label) + " <b>· $" + a.price + "</b>";
    });

    var ld = $("#ld-business");
    if (ld) {
      try {
        var d = JSON.parse(ld.textContent);
        if (b.email) d.email = b.email;
        if (b.hoursSchema) d.openingHours = b.hoursSchema;
        var same = Object.keys(S.social || {}).filter(function (k) { return k.charAt(0) !== "_" && S.social[k]; }).map(function (k) { return S.social[k]; });
        if (same.length) d.sameAs = same;
        if (sa.cities && sa.cities.length) d.areaServed = [{ "@type": "City", name: "Atlanta" }].concat(sa.cities.map(function (c) { return { "@type": "City", name: c }; }));
        d.priceRange = "From $" + E.fromPrices(P).regular;
        ld.textContent = JSON.stringify(d);
      } catch (e) { /* leave the pre-built JSON-LD in place */ }
    }
  }

  function applyPrices() {
    var fp = E.fromPrices(P);
    $$("[data-from]").forEach(function (el) { var k = el.getAttribute("data-from"); if (fp[k] != null) el.textContent = money(fp[k]); });
    $$("[data-plan]").forEach(function (el) { el.textContent = money(E.planPrice(P, el.getAttribute("data-plan"))); });
  }

  /* ---------- request sending (estimate + office) ---------- */
  function smsHref(body) { return "sms:" + TEL + "?&body=" + encodeURIComponent(body); }

  function fallbackHtml(intro, body) {
    return '<div class="result result-fallback"><p>' + esc(intro) + "</p>" +
      '<a class="btn btn-primary btn-block" href="' + smsHref(body) + '" data-event="text_click" data-sms-fallback>Tap to send by text</a>' +
      '<button class="btn btn-ghost btn-block" type="button" data-copy>Copy my request</button>' +
      '<p class="fine">Or call <a href="tel:' + TEL + '" data-event="call_click">' + esc(PHONE) + "</a>.</p>" +
      '<textarea class="copy-src" readonly aria-label="Your request as text" tabindex="-1">' + esc(body) + "</textarea></div>";
  }

  function bindCopy(box) {
    var btn = $("[data-copy]", box);
    if (!btn) return;
    btn.addEventListener("click", function () {
      var ta = $(".copy-src", box), txt = ta.value;
      function done() { btn.textContent = "Copied. Paste it into a text to " + PHONE; }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(txt).then(done, function () { ta.select(); doc.execCommand("copy"); done(); });
      } else { ta.select(); try { doc.execCommand("copy"); } catch (e) { /* ignore */ } done(); }
    });
  }

  function send(fields, subject) {
    var f = (SITE && SITE.form) || {};
    if (!f.key) return Promise.resolve({ ok: false, reason: "no-endpoint" });
    var url, payload;
    if (f.provider === "formspree") {
      url = "https://formspree.io/f/" + encodeURIComponent(f.key);
      payload = Object.assign({ _subject: subject }, fields);
    } else {
      url = "https://api.web3forms.com/submit";
      payload = Object.assign({ access_key: f.key, subject: subject, from_name: "Spring Cleaning website" }, fields);
    }
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (res.status !== 200) return { ok: false, reason: "status-" + res.status };
      return res.json().then(function (j) {
        return { ok: j && j.success !== false && !j.errors, reason: "body" };
      }, function () { return { ok: true }; });
    }).catch(function () { return { ok: false, reason: "network" }; });
  }

  /* ---------- validation helpers ---------- */
  function showErr(input, errId, bad) {
    var err = doc.getElementById(errId);
    if (err) err.hidden = !bad;
    if (input) {
      if (bad) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    }
    return !bad;
  }
  function digits(v) { return (v || "").replace(/\D/g, ""); }
  function validPhone(v) { var d = digits(v); return d.length === 10 || (d.length === 11 && d.charAt(0) === "1"); }
  function validEmail(v) { return !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }

  /* ---------- estimate panel ---------- */
  var panel = $("#estimate"), scrim = $("[data-est-scrim]"), form = panel && $("[data-est-form]", panel);
  var step = 1, lastFocus = null, completed = false, lastOrigin = null;
  var stepNames = { 1: "Your home", 2: "Your details", 3: "Send" };

  function state() {
    var fd = form;
    var checked = function (n) { var el = $('input[name="' + n + '"]:checked', fd); return el ? el.value : null; };
    return {
      zip: $("#e-zip").value.trim(),
      type: checked("type") || "regular",
      bedrooms: parseInt($('[data-stepper="bedrooms"] output').value || $('[data-stepper="bedrooms"] output').textContent, 10),
      bathrooms: parseInt($('[data-stepper="bathrooms"] output').value || $('[data-stepper="bathrooms"] output').textContent, 10),
      size: $("#e-size").value,
      freq: checked("freq") || "biweekly",
      first: $('input[name="first"]', fd).checked,
      addons: $$('input[name="addons"]:checked', fd).map(function (i) { return i.value; })
    };
  }

  function typeLabel(t) { return { regular: "Regular clean", deep: "Deep clean", move: "Move in / out clean" }[t] || t; }

  function update() {
    if (!panel) return;
    var s = state(), r = E.calc(P, s);
    var label, price, note;
    if (r.freq.discount > 0) {
      label = r.freq.label + ", per visit";
      price = r.perVisit;
      note = (r.first ? "First clean " + money(r.first) + " · " : "") + "You save " + money(r.saving) + " a visit";
    } else {
      label = "One-time clean";
      price = r.first || r.perVisit;
      note = r.first ? "Includes the extra time a first clean takes" : "Choose a schedule to save up to 20%";
    }
    $("[data-est-label]", panel).textContent = label;
    var priceEl = $("[data-est-price]", panel);
    if (window.SpringMotion && SpringMotion.enabled && !panel.hidden) SpringMotion.countTo(priceEl, price, 0.45);
    else priceEl.textContent = money(price);
    $("[data-est-note]", panel).textContent = note;
    return { s: s, r: r, label: label, price: price };
  }

  function summaryText() {
    var u = update(), s = u.s, r = u.r;
    var addons = s.addons.map(function (id) { var a = P.addons.filter(function (x) { return x.id === id; })[0]; return a ? a.label : id; });
    var size = (P.sizes.filter(function (x) { return x.id === s.size; })[0] || {}).label || "";
    var rows = [
      ["Clean", typeLabel(s.type)],
      ["Home", s.bedrooms + " bed / " + s.bathrooms + " bath" + (size ? ", " + size : "")],
      ["How often", r.freq.label],
      ["Extras", addons.length ? addons.join(", ") : "None"],
      ["ZIP code", s.zip],
      ["Estimate", r.freq.discount > 0 ? money(r.perVisit) + " a visit" + (r.first ? " (first clean " + money(r.first) + ")" : "") : money(r.first || r.perVisit)],
      ["Name", $("#e-name").value.trim()],
      ["Mobile", $("#e-phone").value.trim()]
    ];
    var em = $("#e-email").value.trim(); if (em) rows.push(["Email", em]);
    rows.push(["Preferred day", $("#e-day").value]);
    var notes = $("#e-notes").value.trim(); if (notes) rows.push(["What matters most", notes]);
    return rows;
  }

  function goStep(n) {
    step = n;
    $$(".est-pane", panel).forEach(function (p) { p.hidden = String(p.getAttribute("data-step")) !== String(n); });
    $$(".est-progress li", panel).forEach(function (li, i) { li.classList.toggle("on", i < n); });
    $("[data-est-steplabel]", panel).textContent = "Step " + n + " of 3 · " + stepNames[n];
    $("[data-est-back]", panel).hidden = n === 1;
    var next = $("[data-est-next]", panel);
    next.hidden = n === 3;
    next.textContent = n === 1 ? "Next: your details" : "Next: review and send";
    $("[data-est-send]", panel).hidden = n !== 3;
    if (n === 3) {
      var rows = summaryText();
      $("[data-est-summary]", panel).innerHTML = rows.map(function (r) { return "<div><dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("");
      $("[data-est-result]", panel).innerHTML = "";
      $("[data-est-send]", panel).disabled = false;
      if (!completed) { completed = true; track("estimate_complete", { price: update().price }); }
    }
    $(".est-body", panel).scrollTop = 0;
    var first = $('.est-pane[data-step="' + n + '"] input:not([type=hidden]):not([tabindex="-1"]), .est-pane[data-step="' + n + '"] select', panel);
    (n === 3 ? $("#est-title") : first || $("#est-title")).focus({ preventScroll: true });
  }

  function validateStep(n) {
    var bad = [];
    if (n === 1) {
      var z = $("#e-zip");
      if (!showErr(z, "e-zip-err", !/^[0-9]{5}$/.test(z.value.trim()))) bad.push(z);
    }
    if (n === 2) {
      var nm = $("#e-name"), ph = $("#e-phone"), em = $("#e-email"), cs = $("#e-consent");
      if (!showErr(nm, "e-name-err", !nm.value.trim())) bad.push(nm);
      if (!showErr(ph, "e-phone-err", !validPhone(ph.value))) bad.push(ph);
      if (!showErr(em, "e-email-err", !validEmail(em.value.trim()))) bad.push(em);
      if (!showErr(cs, "e-consent-err", !cs.checked)) bad.push(cs);
    }
    if (bad.length) bad[0].focus();
    return !bad.length;
  }

  function focusables() {
    return $$('a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select, textarea:not([tabindex="-1"]), [tabindex="0"]', panel)
      .filter(function (el) { return el.offsetParent !== null || el === doc.activeElement; });
  }

  function openPanel(opts) {
    if (!panel) return;
    opts = opts || {};
    if (opts.freq) { var fr = $('input[name="freq"][value="' + opts.freq + '"]', form); if (fr) fr.checked = true; }
    if (opts.type) { var ty = $('input[name="type"][value="' + opts.type + '"]', form); if (ty) ty.checked = true; }
    if (opts.addon) { var ad = $('input[name="addons"][value="' + opts.addon + '"]', form); if (ad) ad.checked = true; }
    lastFocus = doc.activeElement;
    lastOrigin = opts.origin || null;
    setMenu(false);
    scrim.hidden = false; panel.hidden = false;
    doc.body.classList.add("est-open");
    requestAnimationFrame(function () { scrim.classList.add("show"); });
    var show = function () { panel.classList.add("show"); };
    if (window.SpringMotion && SpringMotion.enabled && lastOrigin) SpringMotion.morphOpen(lastOrigin, panel, show);
    else requestAnimationFrame(show);
    completed = false;
    goStep(1);
    update();
    if (location.hash !== "#estimate") { try { history.pushState({ est: 1 }, "", "#estimate"); } catch (e) { /* file:// */ } }
  }

  function closePanel(fromPop) {
    if (!panel || panel.hidden) return;
    if (window.SpringMotion && SpringMotion.enabled && lastOrigin) SpringMotion.morphClose(lastOrigin, panel);
    panel.classList.remove("show"); scrim.classList.remove("show");
    doc.body.classList.remove("est-open");
    var finish = function () { panel.hidden = true; scrim.hidden = true; };
    if (reduceMotion) finish(); else setTimeout(finish, 180);
    if (!fromPop && location.hash === "#estimate") {
      try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* ignore */ }
    }
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (panel) {
    doc.addEventListener("click", function (ev) {
      var t = ev.target.closest && ev.target.closest("[data-open-estimate]");
      if (!t) return;
      ev.preventDefault();
      openPanel({ freq: t.getAttribute("data-freq"), type: t.getAttribute("data-type"), addon: t.getAttribute("data-addon"), origin: t });
    });
    $("[data-est-close]", panel).addEventListener("click", function () { closePanel(); });
    scrim.addEventListener("click", function () { closePanel(); });
    panel.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") { ev.preventDefault(); closePanel(); return; }
      if (ev.key !== "Tab") return;
      var f = focusables(); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (ev.shiftKey && (doc.activeElement === first || !panel.contains(doc.activeElement))) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && (doc.activeElement === last || !panel.contains(doc.activeElement))) { ev.preventDefault(); first.focus(); }
    });
    window.addEventListener("popstate", function () { if (location.hash !== "#estimate") closePanel(true); else openPanel(); });
    window.addEventListener("hashchange", function () { if (location.hash === "#estimate" && panel.hidden) openPanel(); });

    $$("[data-stepper]", panel).forEach(function (st) {
      var key = st.getAttribute("data-stepper"), out = $("output", st);
      var min = key === "bedrooms" ? "minBedrooms" : "minBathrooms", max = key === "bedrooms" ? "maxBedrooms" : "maxBathrooms";
      function set(v) {
        v = Math.max(P[min] || 1, Math.min(P[max] || 6, v));
        out.value = String(v); out.textContent = String(v);
        $("[data-dec]", st).disabled = v <= (P[min] || 1);
        $("[data-inc]", st).disabled = v >= (P[max] || 6);
        update();
      }
      $("[data-dec]", st).addEventListener("click", function () { set(parseInt(out.textContent, 10) - 1); });
      $("[data-inc]", st).addEventListener("click", function () { set(parseInt(out.textContent, 10) + 1); });
      set(parseInt(out.textContent, 10));
    });
    form.addEventListener("change", update);
    form.addEventListener("input", function (ev) {
      if (ev.target.id === "e-zip") {
        var v = digits(ev.target.value).slice(0, 5); ev.target.value = v;
        var msg = $("#e-zip-msg");
        if (v.length === 5) {
          var m = zipMessage(v); msg.textContent = m.text; msg.className = "hint " + (m.ok ? "ok" : "maybe");
          showErr(ev.target, "e-zip-err", false);
        } else { msg.textContent = ""; msg.className = "hint"; }
      }
      if (ev.target.getAttribute("aria-invalid") === "true") ev.target.removeAttribute("aria-invalid");
    });
    $("[data-est-next]", panel).addEventListener("click", function () { if (validateStep(step)) goStep(step + 1); });
    $("[data-est-back]", panel).addEventListener("click", function () { goStep(step - 1); });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (step !== 3) { if (validateStep(step)) goStep(step + 1); return; }
      if (!validateStep(2)) { goStep(2); validateStep(2); return; }
      var box = $("[data-est-result]", panel), btn = $("[data-est-send]", panel);
      var rows = summaryText();
      var body = "Hi Cassius & Jarlene, here is my estimate from your website.\n" + rows.map(function (r) { return r[0] + ": " + r[1]; }).join("\n");
      var fields = {}; rows.forEach(function (r) { fields[r[0]] = r[1]; });
      track("form_submit", { form: "estimate" });

      if ($("#e-company").value) { // honeypot: never send
        box.innerHTML = fallbackHtml("We couldn't send this from the website. Tap below to send it by text instead.", body);
        bindCopy(box); return;
      }
      btn.disabled = true; btn.textContent = "Sending…";
      send(fields, "New estimate: " + fields.Name + ", " + fields.Estimate).then(function (res) {
        btn.textContent = "Send my estimate to the owners";
        if (res.ok) {
          btn.hidden = true;
          box.innerHTML = '<div class="result result-ok" role="status"><p><strong>Sent.</strong> Cassius or Jarlene will text you at ' + esc(fields.Mobile) + ' to confirm your price and day.</p></div>';
          track("form_sent", { form: "estimate", price: update().price });
        } else {
          btn.disabled = false;
          var intro = res.reason === "no-endpoint"
            ? "Tap below to send your estimate to the owners by text. It goes straight to their phone."
            : "We couldn't send it from the website just now. Tap below to send it by text instead.";
          box.innerHTML = fallbackHtml(intro, body);
          bindCopy(box);
          var a = $("[data-sms-fallback]", box); if (a) a.focus();
        }
      });
    });
  }

  /* ---------- office form ---------- */
  var of = $("[data-office-form]");
  if (of) {
    of.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var biz = $("#o-biz"), nm = $("#o-name"), ph = $("#o-phone"), zp = $("#o-zip"), cs = $("#o-consent"), bad = [];
      if (!showErr(biz, "o-biz-err", !biz.value.trim())) bad.push(biz);
      if (!showErr(nm, "o-name-err", !nm.value.trim())) bad.push(nm);
      if (!showErr(ph, "o-phone-err", !validPhone(ph.value))) bad.push(ph);
      if (!showErr(zp, "o-zip-err", !/^[0-9]{5}$/.test(zp.value.trim()))) bad.push(zp);
      if (!showErr(cs, "o-consent-err", !cs.checked)) bad.push(cs);
      if (bad.length) { bad[0].focus(); return; }
      var rows = [["Business", biz.value.trim()], ["Name", nm.value.trim()], ["Mobile", ph.value.trim()],
        ["Size", $("#o-size").value], ["How often", $("#o-freq").value], ["ZIP code", zp.value.trim()]];
      var body = "Hi Cassius & Jarlene, I'd like an office cleaning quote.\n" + rows.map(function (r) { return r[0] + ": " + r[1]; }).join("\n");
      var fields = {}; rows.forEach(function (r) { fields[r[0]] = r[1]; });
      var box = $("[data-office-result]"), btn = $('button[type="submit"]', of);
      track("form_submit", { form: "office" });
      if ($("#o-company").value) { box.innerHTML = fallbackHtml("We couldn't send this from the website. Tap below to send it by text instead.", body); bindCopy(box); return; }
      btn.disabled = true; btn.textContent = "Sending…";
      send(fields, "Office quote request: " + fields.Business).then(function (res) {
        btn.disabled = false; btn.textContent = "Send my office request";
        if (res.ok) {
          btn.hidden = true;
          box.innerHTML = '<div class="result result-ok" role="status"><p><strong>Sent.</strong> Cassius or Jarlene will text you at ' + esc(fields.Mobile) + ".</p></div>";
          track("form_sent", { form: "office" });
        } else {
          box.innerHTML = fallbackHtml(res.reason === "no-endpoint"
            ? "Tap below to send your request to the owners by text. It goes straight to their phone."
            : "We couldn't send it from the website just now. Tap below to send it by text instead.", body);
          bindCopy(box);
        }
      });
    });
  }

  /* ---------- boot ---------- */
  applyPrices();
  update();
  fetch(root + "data/site.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error("site.json " + r.status); return r.json(); })
    .then(function (S) { SITE = S; window.SPRING_SITE = S; applySite(S); applyPrices(); update(); doc.documentElement.classList.add("site-ready"); })
    .catch(function () { doc.documentElement.classList.add("site-ready"); });

  if (location.hash === "#estimate") openPanel();
})();
