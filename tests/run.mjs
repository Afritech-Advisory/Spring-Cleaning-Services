// Spring Cleaning Services: end-to-end checks.
// Usage: serve the PARENT folder of this repo (so the site lives at /spring-cleaning-services/), then
//   BASE=http://127.0.0.1:8080/spring-cleaning-services/ node tests/run.mjs [--shots]
// --shots also writes full-page screenshots of every page at 390px and 1280px to docs/screenshots/.
import { createRequire } from "module";
import fs from "fs";
import path from "path";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const BASE = process.env.BASE || "http://127.0.0.1:8080/spring-cleaning-services/";
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SHOTS = process.argv.includes("--shots");
const PAGES = ["index.html", "about.html", "services/recurring.html", "services/deep-cleaning.html",
  "services/move-in-move-out.html", "services/commercial.html", "service-areas.html", "faq.html",
  "privacy.html", "terms.html", "photo-guide.html", "404.html"];
const WIDTHS = [1280, 768, 390, 320];

let pass = 0, fail = 0;
const failures = [];
function ok(cond, msg) { if (cond) { pass++; } else { fail++; failures.push(msg); console.log("  FAIL " + msg); } }

// Words that must never appear on the site (stored encoded so this file does not match its own search).
const BANNED = ["VG9wICYgU2hpbmU=", "dG9wbnNoaW5l", "QmlhbmNh", "TmV4dGRvb3I=", "TmV3IEplcnNleQ==", "WmhhcmM="]
  .map((b) => Buffer.from(b, "base64").toString());

function walk(dir, out = []) {
  for (const f of fs.readdirSync(dir)) {
    if ([".git", "node_modules", "tests"].includes(f)) continue;
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p, out); else if (/\.(html|js|css|json|xml|txt|md|py)$/.test(f)) out.push(p);
  }
  return out;
}

const site = JSON.parse(fs.readFileSync(path.join(ROOT, "data/site.json"), "utf8"));
function siteWith(form) { return JSON.stringify(Object.assign({}, site, { form })); }

async function newPage(browser, width, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 700 ? 800 : 900 }, reducedMotion: opts.reduce ? "reduce" : "no-preference", ...(opts.ctx || {}) });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  if (opts.route) await opts.route(page);
  return { ctx, page, errors };
}

async function load(page, p) {
  await page.goto(BASE + p, { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.documentElement.classList.contains("site-ready"), null, { timeout: 5000 });
}

async function openFill(page) {
  await page.locator("#e-zip").fill("30305");
  await page.locator("[data-est-next]").click();
  await page.locator("#e-name").fill("Test");
  await page.locator("#e-phone").fill("678-555-0123");
  await page.locator("#e-consent").check();
}

(async () => {
  const browser = await chromium.launch();

  console.log("1. Banned words in site files");
  for (const f of walk(ROOT)) {
    const t = fs.readFileSync(f, "utf8").toLowerCase();
    for (const w of BANNED) ok(!t.includes(w.toLowerCase()), `"${w}" found in ${path.relative(ROOT, f)}`);
  }

  console.log("2. Every page at every width: console errors, overflow, menu, estimate buttons");
  for (const w of WIDTHS) {
    for (const p of PAGES) {
      const { ctx, page, errors } = await newPage(browser, w);
      await load(page, p);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      ok(over <= 0, `${p} @${w}: horizontal overflow ${over}px`);
      ok((await page.title()).length > 10, `${p} @${w}: title`);

      if (w < 1021) {
        const burger = page.locator(".burger");
        await burger.click();
        ok(await page.locator("#site-nav.open").isVisible(), `${p} @${w}: menu opens`);
        ok((await burger.getAttribute("aria-expanded")) === "true", `${p} @${w}: burger aria-expanded`);
        await page.keyboard.press("Escape");
        await page.waitForTimeout(350);
        ok((await burger.getAttribute("aria-expanded")) === "false" && !(await page.locator("#site-nav.open").count()), `${p} @${w}: menu closes`);
      }

      // every visible estimate button opens the panel
      const n = await page.locator("[data-open-estimate]").count();
      let tried = 0;
      for (let i = 0; i < n; i++) {
        const b = page.locator("[data-open-estimate]").nth(i);
        if (!(await b.isVisible())) continue;
        tried++;
        await b.scrollIntoViewIfNeeded();
        await b.click();
        await page.waitForSelector("#estimate.show", { timeout: 3000 }).catch(() => {});
        ok(await page.locator("#estimate").isVisible(), `${p} @${w}: estimate opens from button ${i}`);
        await page.keyboard.press("Escape");
        await page.waitForTimeout(320);
        ok(await page.locator("#estimate").isHidden(), `${p} @${w}: estimate closes with Esc (button ${i})`);
      }
      ok(tried > 0, `${p} @${w}: at least one estimate button visible`);
      if (w < 1021) { // buttons inside the mobile menu
        await page.locator(".burger").click();
        await page.locator(".nav-mobile-cta [data-open-estimate]").click();
        ok(await page.locator("#estimate").isVisible(), `${p} @${w}: estimate opens from mobile menu`);
        await page.keyboard.press("Escape"); await page.waitForTimeout(320);
      }
      ok(errors.length === 0, `${p} @${w}: console errors: ${errors.join(" | ")}`);
      await ctx.close();
    }
  }

  console.log("3. Estimate maths");
  {
    const { ctx, page } = await newPage(browser, 390);
    await load(page, "index.html");
    await page.locator(".mbar [data-open-estimate]").click();
    const price = async () => { await page.waitForTimeout(650); return page.locator("[data-est-price]").textContent(); }; // prices count to their value
    const note = () => page.locator("[data-est-note]").textContent();
    ok((await price()) === "$200", `3 bed / 2 bath / every 2 weeks = $200 (got ${await price()})`);
    await page.locator('input[name="first"]').check();
    ok((await note()).includes("$280"), `first clean = $280 (got ${await note()})`);
    await page.locator('input[name="first"]').uncheck();
    // pure-function checks against the brief
    await page.waitForTimeout(1200);
    const r = await page.evaluate(() => {
      const P = window.SPRING_SITE.pricing, c = window.SpringEstimate.calc;
      const s = (o) => Object.assign({ type: "regular", bedrooms: 3, bathrooms: 2, size: "s1", freq: "biweekly", first: false, addons: [] }, o);
      return {
        from: window.SpringEstimate.fromPrices(P),
        weekly: c(P, s({ freq: "weekly" })).perVisit, monthly: c(P, s({ freq: "monthly" })).perVisit,
        first: c(P, s({ first: true })).first,
        deepBig: c(P, s({ type: "deep", freq: "once", size: "s4" })).perVisit,
        extras: c(P, s({ freq: "once", addons: ["oven", "fridge", "windows", "pollen", "pets"] })).perVisit,
        heroFrom: Array.from(document.querySelectorAll("[data-from]")).map((e) => e.getAttribute("data-from") + e.textContent)
      };
    });
    ok(r.from.regular === 120 && r.from.deep === 225 && r.from.move === 265, `from prices 120/225/265 (got ${JSON.stringify(r.from)})`);
    ok(r.weekly === 190 && r.monthly === 210, `plan prices weekly 190, monthly 210 (got ${r.weekly}, ${r.monthly})`);
    ok(r.first === 280, `first clean 280 (got ${r.first})`);
    ok(r.deepBig === 440, `deep 3/2 over 3,500 sq ft = 235*1.5*1.25=440.6 -> 440 (got ${r.deepBig})`);
    ok(r.extras === 405, `one-time 3/2 + all extras = 235+170 = 405 (got ${r.extras})`);
    ok(r.heroFrom.every((t) => /regular\$120|deep\$225|move\$265/.test(t)), `page from-prices match tool: ${r.heroFrom}`);
    // stepper changes the price live
    await page.locator('[data-stepper="bedrooms"] [data-inc]').click();
    ok((await price()) === "$225", `4 bed / 2 bath every 2 weeks = 265*0.85=225.25 -> $225 (got ${await price()})`);
    await ctx.close();
  }

  console.log("4. Plan buttons preselect frequency");
  {
    const { ctx, page } = await newPage(browser, 1280);
    await load(page, "index.html");
    await page.locator('[data-freq="weekly"][data-open-estimate]').first().click();
    ok(await page.locator('input[name="freq"][value="weekly"]').isChecked(), "Weekly plan opens with weekly selected");
    await page.waitForTimeout(650);
    ok((await page.locator("[data-est-price]").textContent()) === "$190", "weekly plan shows $190");
    await ctx.close();
  }

  console.log("5. Focus trap and Esc");
  {
    const { ctx, page } = await newPage(browser, 1280);
    await load(page, "index.html");
    const opener = page.locator(".hdr-cta");
    await opener.focus(); await page.keyboard.press("Enter");
    await page.waitForSelector("#estimate.show");
    let inside = true;
    for (let i = 0; i < 45; i++) {
      await page.keyboard.press(i % 7 === 6 ? "Shift+Tab" : "Tab");
      inside = inside && (await page.evaluate(() => document.getElementById("estimate").contains(document.activeElement)));
    }
    ok(inside, "focus stays inside the estimate panel");
    await page.keyboard.press("Escape"); await page.waitForTimeout(320);
    ok(await page.evaluate(() => document.activeElement.classList.contains("hdr-cta")), "focus returns to the button that opened the panel");
    await ctx.close();
  }

  console.log("6. Validation messages");
  {
    const { ctx, page } = await newPage(browser, 390);
    await load(page, "index.html");
    await page.locator(".mbar [data-open-estimate]").click();
    await page.locator("[data-est-next]").click();
    ok(await page.locator("#e-zip-err").isVisible(), "missing ZIP shows a message");
    await page.locator("#e-zip").fill("30305");
    ok((await page.locator("#e-zip-msg").textContent()).includes("We clean in your area"), "in-area ZIP message");
    await page.locator("#e-zip").fill("90210");
    ok((await page.locator("#e-zip-msg").textContent()).includes("Text us"), "out-of-area ZIP message");
    await page.locator("#e-zip").fill("30305");
    await page.locator("[data-est-next]").click();
    await page.locator("[data-est-next]").click();
    for (const id of ["e-name-err", "e-phone-err", "e-consent-err"]) ok(await page.locator("#" + id).isVisible(), `missing field shows ${id}`);
    await page.locator("#e-name").fill("Test");
    await page.locator("[data-est-next]").click();
    ok(await page.locator("#e-name-err").isHidden() && await page.locator("#e-phone-err").isVisible(), "name fixed, mobile still flagged");
    await page.locator("#e-phone").fill("123");
    await page.locator("[data-est-next]").click();
    ok(await page.locator("#e-phone-err").isVisible(), "short mobile flagged");
    await page.locator("#e-phone").fill("678-555-0123");
    await page.locator("#e-email").fill("not-an-email");
    await page.locator("[data-est-next]").click();
    ok(await page.locator("#e-email-err").isVisible(), "bad email flagged");
    await page.locator("#e-email").fill("");
    await page.locator("[data-est-next]").click();
    ok(await page.locator("#e-consent-err").isVisible() && await page.locator('[data-step="2"]').isVisible(), "consent required before step 3");
    await page.locator("#e-consent").check();
    await page.locator("[data-est-next]").click();
    ok(await page.locator('[data-step="3"]').isVisible(), "step 3 reached once valid");
    ok((await page.locator("[data-est-steplabel]").textContent()).includes("Step 3 of 3"), "step label 3 of 3");
    ok(await page.locator(".est-price").isVisible(), "estimate visible on step 3");
    await ctx.close();
  }

  console.log("7. Sending: no endpoint, failure, honeypot, success");
  const cases = [
    { name: "no endpoint -> SMS fallback", form: { provider: "web3forms", key: null }, api: null, expect: "fallback", calls: 0 },
    { name: "service 500 -> SMS fallback", form: { provider: "web3forms", key: "test-key" }, api: 500, expect: "fallback", calls: 1 },
    { name: "network error -> SMS fallback", form: { provider: "web3forms", key: "test-key" }, api: "abort", expect: "fallback", calls: 1 },
    { name: "honeypot blocks the submit", form: { provider: "web3forms", key: "test-key" }, api: 200, honeypot: true, expect: "fallback", calls: 0 },
    { name: "200 -> success", form: { provider: "web3forms", key: "test-key" }, api: 200, expect: "ok", calls: 1 },
    { name: "Formspree 200 -> success", form: { provider: "formspree", key: "abcd1234" }, api: 200, expect: "ok", calls: 1 },
  ];
  for (const c of cases) {
    let calls = 0;
    const { ctx, page, errors } = await newPage(browser, 390, {
      route: async (pg) => {
        await pg.route("**/data/site.json", (r) => r.fulfill({ contentType: "application/json", body: siteWith(c.form) }));
        await pg.route(/api\.web3forms\.com|formspree\.io/, (r) => {
          calls++;
          if (c.api === "abort") return r.abort();
          return r.fulfill({ status: c.api, contentType: "application/json", body: JSON.stringify({ success: c.api === 200 }) });
        });
      }
    });
    await load(page, "index.html");
    await page.locator(".mbar [data-open-estimate]").click();
    await openFill(page);
    if (c.honeypot) await page.evaluate(() => { document.getElementById("e-company").value = "http://spam.example"; });
    await page.locator("[data-est-next]").click();
    await page.locator("[data-est-send]").click();
    await page.waitForSelector(".result", { timeout: 5000 }).catch(() => {});
    const okShown = await page.locator(".result-ok").count();
    const fb = await page.locator("[data-sms-fallback]").count();
    if (c.expect === "ok") ok(okShown === 1 && fb === 0, `${c.name}: success shown`);
    else {
      ok(okShown === 0, `${c.name}: never claims sent`);
      ok(fb === 1, `${c.name}: "Tap to send by text" shown`);
      const href = await page.locator("[data-sms-fallback]").getAttribute("href");
      ok(href.startsWith("sms:+16783349143") && decodeURIComponent(href).includes("Estimate: $200 a visit"), `${c.name}: SMS link prefilled`);
      ok(await page.locator("[data-copy]").isVisible(), `${c.name}: Copy button shown`);
    }
    ok(calls === c.calls, `${c.name}: ${calls} request(s) to the form service (expected ${c.calls})`);
    const real = errors.filter((e) => !/Failed to load resource|ERR_FAILED/.test(e));
    ok(real.length === 0, `${c.name}: console errors ${real.join(" | ")}`);
    await ctx.close();
  }

  console.log("8. Office form");
  {
    const { ctx, page } = await newPage(browser, 390);
    await load(page, "services/commercial.html");
    await page.locator("[data-office-form] button[type=submit]").click();
    for (const id of ["o-biz-err", "o-name-err", "o-phone-err", "o-zip-err", "o-consent-err"]) ok(await page.locator("#" + id).isVisible(), `office: missing field shows ${id}`);
    await page.locator("#o-biz").fill("Test Studio"); await page.locator("#o-name").fill("Test");
    await page.locator("#o-phone").fill("6785550123"); await page.locator("#o-zip").fill("30309");
    await page.locator("#o-consent").check();
    await page.locator("[data-office-form] button[type=submit]").click();
    ok(await page.locator("[data-office-result] [data-sms-fallback]").isVisible(), "office: no endpoint falls back to SMS");
    await ctx.close();
  }

  console.log("9. ZIP checker, FAQ, hidden-until-confirmed sections");
  {
    const { ctx, page } = await newPage(browser, 1280);
    await load(page, "index.html");
    await page.locator("#areas-zip").fill("30318"); await page.locator("[data-zipcheck] button").click();
    ok((await page.locator("#areas-zip-out").textContent()) === "We clean in your area.", "ZIP 30318 in area");
    await page.locator("#areas-zip").fill("30401"); await page.locator("[data-zipcheck] button").click();
    ok((await page.locator("#areas-zip-out").textContent()).startsWith("Text us"), "ZIP 30401 asks to text");
    ok((await page.locator("#faq .faq-item").count()) === 9, "nine FAQs on the home page");
    const b = page.locator("#faq .faq-item button").first();
    await b.click(); ok((await b.getAttribute("aria-expanded")) === "true", "FAQ opens");
    ok(await page.locator("[data-strip]").isVisible(), "photo strip shows the example photos while no work photos are listed");
    ok(await page.locator("[data-strip-note]").isVisible(), "example photo strip is labelled");
    ok((await page.locator("[data-strip-track] img").first().getAttribute("src")).includes("assets/examples/"), "strip uses the example files");
    ok((await page.locator(".hero .ex-badge").textContent()).includes("not our team"), "hero team photo labelled as an example");
    ok((await page.locator(".svc-card .ex-badge").count()) === 4, "all four service photos labelled as examples");
    ok(await page.evaluate(() => [...document.querySelectorAll("img.ex-img")].every((i) => i.complete && i.naturalWidth > 0)), "example photos load");
    ok(await page.locator("[data-reviews-live]").isHidden(), "reviews hidden until a Google link is set");
    ok(await page.locator("[data-reviews-ask]").isVisible(), "honest review prompt shown");
    ok(await page.locator(".tb-hours").isHidden(), "hours hidden until confirmed");
    ok(await page.locator(".topbar [data-social]").isHidden(), "social icons hidden until confirmed");
    ok(await page.locator("[data-owners-quote]").first().isHidden(), "owners' quote hidden until written");
    const ld = await page.evaluate(() => JSON.parse(document.getElementById("ld-business").textContent));
    ok(ld["@type"] === "HouseCleaning" && ld.telephone === "+16783349143", "HouseCleaning JSON-LD present");
    const ev = await page.evaluate(() => window.dataLayer.map((d) => d.event));
    await page.locator(".hdr-cta").click(); await page.keyboard.press("Escape");
    const ev2 = await page.evaluate(() => window.dataLayer.map((d) => d.event));
    ok(ev2.includes("estimate_start") && ev2.length > ev.length, "estimate_start event recorded");
    await ctx.close();
  }

  console.log("10. Owner details switch on when added to site.json");
  {
    const filled = Object.assign({}, site, {
      business: Object.assign({}, site.business, { hours: "Mon–Sat 8am–6pm", email: "owners@example.com" }),
      social: { facebook: "https://facebook.com/example" },
      reviews: { profileUrl: "https://g.page/example", writeReviewUrl: "https://g.page/r/example/review" },
      owners: Object.assign({}, site.owners, { quote: "Example quote." }),
      workPhotos: { items: [{ file: "sample.webp", alt: "Sample" }] },
      serviceAreas: Object.assign({}, site.serviceAreas, { cities: ["Example City"] })
    });
    const { ctx, page } = await newPage(browser, 1280, { route: async (pg) => {
      await pg.route("**/data/site.json", (r) => r.fulfill({ contentType: "application/json", body: JSON.stringify(filled) }));
      await pg.route("**/assets/work/sample.webp", (r) => r.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240"/>' }));
    } });
    await load(page, "index.html");
    ok(await page.locator(".tb-hours").isVisible(), "hours show once set");
    ok(await page.locator(".topbar [data-social] a").count() === 1, "social link shows once set");
    ok(await page.locator("[data-reviews-live]").isVisible(), "reviews section shows once set");
    ok((await page.locator("[data-review-write]").getAttribute("href")).includes("review"), "review button uses the Google link");
    ok(await page.locator("[data-owners-quote]").first().isVisible(), "owners' quote shows once set");
    ok(await page.locator("[data-strip]").isVisible(), "photo strip shows once photos are listed");
    ok(await page.locator("[data-strip-note]").isHidden(), "example label goes once real work photos are listed");
    ok((await page.locator("[data-strip-track] img").first().getAttribute("src")).includes("assets/work/sample.webp"), "strip uses the owners' photos");
    await page.locator("[data-strip-toggle]").click();
    ok((await page.locator("[data-strip-toggle]").getAttribute("aria-pressed")) === "true", "photo strip pauses");
    ok(await page.locator("[data-cities-wrap]").isVisible(), "cities show once listed");
    await ctx.close();
  }

  console.log("10b. Example photos give way to the owners' own");
  {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="1200"/>';
    const own = Object.assign({}, site, {
      owners: Object.assign({}, site.owners, { photo: "assets/img/owners.webp" }),
      services: site.services.map((s) => (s.id === "deep" ? Object.assign({}, s, { photo: "assets/img/deep.webp" }) : s))
    });
    const { ctx, page } = await newPage(browser, 1280, { route: async (pg) => {
      await pg.route("**/data/site.json", (r) => r.fulfill({ contentType: "application/json", body: JSON.stringify(own) }));
      await pg.route("**/assets/img/*.webp", (r) => r.fulfill({ contentType: "image/svg+xml", body: svg }));
    } });
    await load(page, "index.html");
    ok((await page.locator(".hero [data-owners-photo] img").getAttribute("src")).includes("assets/img/owners.webp"), "owners' photo replaces the example");
    ok((await page.locator(".hero .ex-badge").count()) === 0, "example label goes with the owners' photo");
    ok((await page.locator(".svc-card .ex-badge").count()) === 3, "a real service photo replaces its example only");
    await ctx.close();

    const off = Object.assign({}, site, { examplePhotos: Object.assign({}, site.examplePhotos, { show: false }) });
    const t = await newPage(browser, 1280, { route: async (pg) => {
      await pg.route("**/data/site.json", (r) => r.fulfill({ contentType: "application/json", body: JSON.stringify(off) }));
    } });
    await load(t.page, "index.html");
    ok((await t.page.locator("[data-example]").count()) === 0, "show:false takes every example photo off");
    ok(await t.page.locator("[data-strip]").isHidden(), "show:false with no work photos hides the strip");
    ok(await t.page.locator(".hero .ov-art svg").isVisible(), "illustration returns when examples are off");
    await t.ctx.close();
  }

  console.log("12. Motion (MOTION.md)");
  {
    const { ctx, page, errors } = await newPage(browser, 1280);
    await load(page, "index.html");
    ok(await page.evaluate(() => document.documentElement.classList.contains("motion")), "motion on when reduced motion is off");
    await page.locator(".hdr-cta").click();
    await page.waitForTimeout(120);
    ok(await page.locator(".morph-shell").count() === 1, "effect 01: button shell morphs into the panel");
    await page.waitForTimeout(600);
    ok(await page.locator(".morph-shell").count() === 0 && await page.locator("#estimate.show").isVisible(), "effect 01: shell cleared, panel shown");
    await page.keyboard.press("Escape"); await page.waitForTimeout(600);
    ok(await page.locator(".morph-shell").count() === 0, "effect 01: shell cleared after closing");
    await page.locator("#plans").scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
    const mid = await page.evaluate(() => Array.from(document.querySelectorAll(".plan")).map((c) => c.style.transform));
    ok(mid.some((t) => t && t !== "none"), "effect 07: plan cards are springing");
    await page.waitForTimeout(2600);
    const end = await page.evaluate(() => Array.from(document.querySelectorAll(".plan")).map((c) => c.style.transform + "|" + getComputedStyle(c).opacity));
    ok(end.every((t) => t === "|1"), "effect 07: cards settle exactly at rest: " + end);
    ok((await page.locator('.plan [data-plan="biweekly"]').textContent()) === "$200", "plan price lands exactly on $200");
    await page.locator(".stats").scrollIntoViewIfNeeded(); await page.waitForTimeout(1300);
    ok((await page.locator(".stats strong").first().textContent()) === "10+", "stat counts up and lands on 10+");
    ok(errors.length === 0, "motion: no console errors " + errors.join(" | "));
    await ctx.close();
  }
  {
    const { ctx, page } = await newPage(browser, 390, { reduce: true });
    await load(page, "index.html");
    ok(!(await page.evaluate(() => document.documentElement.classList.contains("motion"))), "reduced motion: motion off");
    await page.locator(".mbar [data-open-estimate]").click();
    ok(await page.locator(".morph-shell").count() === 0, "reduced motion: no morph");
    ok((await page.locator("[data-est-price]").textContent()) === "$200", "reduced motion: price shown at once");
    await ctx.close();
  }

  console.log("13. Round 2: services panel, plan tabs, masked titles, photo reveal, video");
  {
    const FROM = { regular: 120, deep: 225, move: 265 };
    const { ctx, page, errors } = await newPage(browser, 1280);
    await load(page, "index.html");
    await page.hover(".sub-btn"); await page.waitForTimeout(450);
    ok(await page.locator(".has-sub.open").count() === 1 && (await page.locator(".sub-btn").getAttribute("aria-expanded")) === "true", "panel opens on hover (desktop)");
    ok(await page.locator(".mega-list li").count() === 4, "panel lists four services");
    const prices = await page.locator(".mega-p").allTextContents();
    ok(prices[0].includes(`$${FROM.regular}`) && prices[1].includes(`$${FROM.deep}`) && prices[2].includes(`$${FROM.move}`) && prices[3].includes("Priced for your space"),
      "panel prices match the estimate logic: " + prices.join(" / "));
    ok(await page.locator(".mega-foot [data-open-estimate]").isVisible(), "panel has the estimate button");
    ok(await page.evaluate(() => getComputedStyle(document.querySelector(".mega-foot .btn")).color) === "rgb(255, 255, 255)", "panel button text is white");
    await page.mouse.move(5, 880); await page.waitForTimeout(450);
    ok(await page.locator(".has-sub.open").count() === 0, "panel closes when the pointer leaves");
    await page.locator(".sub-btn").focus(); await page.keyboard.press("Enter"); await page.waitForTimeout(300);
    ok(await page.locator(".has-sub.open").count() === 1, "panel opens from the keyboard");
    await page.keyboard.press("Escape");
    ok(await page.locator(".has-sub.open").count() === 0, "Esc closes the panel");
    ok(await page.locator("[data-plan-tabs]").isHidden(), "plan tabs hidden on desktop");
    ok(await page.locator(".sec-head h2 .mask-in").count() >= 5, "section titles wrapped for the masked rise");
    ok((await page.locator("#plans-h").textContent()) === "The more often we come, the less each visit costs", "masked title text unchanged");
    await page.locator("#services").scrollIntoViewIfNeeded(); await page.waitForTimeout(1400);
    ok(await page.evaluate(() => [...document.querySelectorAll(".svc-card .card-photo")].every((el) => getComputedStyle(el, "::after").transform.startsWith("matrix(0"))), "service photos fully uncovered");
    ok(await page.evaluate(() => [...document.querySelectorAll("img.ex-img")].every((i) => i.complete && i.naturalWidth > 0)), "photos loaded behind the reveal");
    const film = page.locator("[data-film]");
    ok(await film.count() === 1, "home has the how-it-works video");
    const src = await page.locator("[data-film] source").getAttribute("src");
    const head = await page.request.get(BASE + src); ok(head.status() === 200, "video file is served");
    const poster = await page.request.get(BASE + (await page.locator("[data-film] video").getAttribute("poster"))); ok(poster.status() === 200, "video poster is served");
    ok(!(await page.locator("[data-film] video").getAttribute("autoplay")), "video never autoplays");
    await page.locator("[data-film-play]").click(); await page.waitForTimeout(1200);
    const st = await page.evaluate(() => { const v = document.querySelector("[data-film] video"); return { t: v.currentTime, muted: v.muted, controls: v.controls }; });
    ok(st.t > 0 && !st.muted && st.controls, "tapping play starts the video with sound and controls: " + JSON.stringify(st));
    ok(await page.locator(".film-transcript p").count() === 6, "transcript has the six spoken lines");
    ok(errors.length === 0, "round 2 desktop: no console errors " + errors.join(" | "));
    await ctx.close();
  }
  {
    const { ctx, page, errors } = await newPage(browser, 390);
    await load(page, "index.html");
    ok(await page.locator("[data-plan-tabs]").isVisible(), "plan tabs show on phones");
    const vis = () => page.evaluate(() => [...document.querySelectorAll(".plans .plan")].filter((c) => !c.hidden).map((c) => c.dataset.planCard));
    ok(JSON.stringify(await vis()) === '["biweekly"]', "phones start on the popular plan");
    await page.locator("#plans").scrollIntoViewIfNeeded(); await page.waitForTimeout(1100);
    await page.locator('[data-tab="weekly"]').click(); await page.waitForTimeout(700);
    ok(JSON.stringify(await vis()) === '["weekly"]' && (await page.locator('#plan-weekly [data-plan]').textContent()) === "$190", "weekly tab shows one card and lands exactly on $190");
    await page.locator('[data-tab="weekly"]').focus(); await page.keyboard.press("End"); await page.waitForTimeout(700);
    ok((await page.locator('[data-tab="monthly"]').getAttribute("aria-selected")) === "true" && (await page.locator('#plan-monthly [data-plan]').textContent()) === "$210", "End key moves to monthly, $210");
    await page.keyboard.press("ArrowRight"); await page.waitForTimeout(100);
    ok((await page.locator('[data-tab="weekly"]').getAttribute("aria-selected")) === "true", "arrow keys wrap around the tabs");
    ok((await page.locator("#plan-weekly").getAttribute("role")) === "tabpanel", "cards are tab panels on phones");
    await page.locator("#plan-weekly [data-open-estimate]").click(); await page.waitForTimeout(700);
    ok(await page.locator('input[name="freq"][value="weekly"]').isChecked(), "tabbed plan button still preselects the frequency");
    await page.keyboard.press("Escape"); await page.waitForTimeout(500);
    await page.locator(".burger").click(); await page.waitForTimeout(350); await page.locator(".sub-btn").click(); await page.waitForTimeout(450);
    ok(await page.locator(".mega-list a").first().isVisible(), "phone menu opens the services list");
    ok(await page.locator(".mega-foot").isHidden(), "phone menu skips the duplicate estimate button");
    ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), "no sideways scroll at 390");
    ok(errors.length === 0, "round 2 phone: no console errors " + errors.join(" | "));
    await ctx.close();
  }
  {
    const { ctx, page } = await newPage(browser, 390, { reduce: true });
    await load(page, "index.html");
    ok(await page.locator(".sec-head h2 .mask-in").count() === 0, "reduced motion: titles not masked");
    await page.locator("#plans").scrollIntoViewIfNeeded();
    await page.locator('[data-tab="monthly"]').click();
    ok((await page.locator('#plan-monthly [data-plan]').textContent()) === "$210", "reduced motion: tab price shown at once");
    ok(await page.evaluate(() => getComputedStyle(document.querySelector(".svc-card .card-photo"), "::after").display) === "none", "reduced motion: no photo cover");
    await ctx.close();
  }

  if (SHOTS) {
    console.log("11. Screenshots");
    fs.mkdirSync(path.join(ROOT, "docs/screenshots"), { recursive: true });
    for (const w of [390, 1280]) {
      for (const p of PAGES) {
        const { ctx, page } = await newPage(browser, w, { reduce: true, ctx: { deviceScaleFactor: 1 } });
        await load(page, p);
        await page.addStyleTag({ content: ".mbar{position:static} body{padding-bottom:0}" });
        await page.waitForTimeout(400);
        const name = p.replace(/\//g, "-").replace(".html", "") + `-${w}.png`;
        await page.screenshot({ path: path.join(ROOT, "docs/screenshots", name), fullPage: true });
        await ctx.close();
      }
      // the estimate panel itself
      const { ctx, page } = await newPage(browser, w, { reduce: true });
      await load(page, "index.html");
      await page.locator(w < 1021 ? ".mbar [data-open-estimate]" : ".hdr-cta").click();
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(ROOT, "docs/screenshots", `estimate-panel-${w}.png`) });
      await ctx.close();
    }
  }

  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  if (fail) { console.log(failures.map((f) => " - " + f).join("\n")); process.exit(1); }
})();
