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
  "privacy.html", "terms.html", "404.html"];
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

  console.log("2. Every page at every width: console errors, overflow, menu, quote buttons");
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

      // every visible quote button opens the panel
      const n = await page.locator("[data-open-quote]").count();
      let tried = 0;
      for (let i = 0; i < n; i++) {
        const b = page.locator("[data-open-quote]").nth(i);
        if (!(await b.isVisible())) continue;
        tried++;
        await b.scrollIntoViewIfNeeded();
        await b.click();
        await page.waitForSelector("#quote.show", { timeout: 3000 }).catch(() => {});
        ok(await page.locator("#quote").isVisible(), `${p} @${w}: quote panel opens from button ${i}`);
        await page.keyboard.press("Escape");
        await page.waitForTimeout(320);
        ok(await page.locator("#quote").isHidden(), `${p} @${w}: quote panel closes with Esc (button ${i})`);
      }
      ok(tried > 0, `${p} @${w}: at least one quote button visible`);
      if (w < 1021) { // buttons inside the mobile menu
        await page.locator(".burger").click();
        await page.locator(".nav-mobile-cta [data-open-quote]").click();
        ok(await page.locator("#quote").isVisible(), `${p} @${w}: quote panel opens from mobile menu`);
        await page.keyboard.press("Escape"); await page.waitForTimeout(320);
      }
      if (w === 390 || w === 320) {
        const small = await page.evaluate(() => [...document.querySelectorAll("main p, main li, main a.btn, main button, main label")]
          .filter((n) => n.offsetParent && !n.closest(".sr-only,.est,.fine,.est-fine,.plan-tag,.eyebrow,.crumbs,.ov-cap,.hint,.err")).filter((n) => parseFloat(getComputedStyle(n).fontSize) < 16)
          .map((n) => n.className + ":" + n.textContent.trim().slice(0, 30)).slice(0, 5));
        ok(small.length === 0, `${p} @${w}: body text under 16px: ${small.join(" | ")}`);
        const tiny = await page.evaluate(() => [...document.querySelectorAll("main a.btn, main button, .mbar a, .burger, .hdr a, .nav a")]
          .filter((n) => n.offsetParent).map((n) => [n, n.getBoundingClientRect()]).filter(([, r]) => r.width && (r.height < 44 || r.width < 44))
          .map(([n, r]) => `${n.textContent.trim().slice(0, 20)} ${Math.round(r.width)}x${Math.round(r.height)}`).slice(0, 5));
        ok(tiny.length === 0, `${p} @${w}: tap targets under 44px: ${tiny.join(" | ")}`);
      }
      ok(errors.length === 0, `${p} @${w}: console errors: ${errors.join(" | ")}`);
      await ctx.close();
    }
  }

  console.log("3. No prices or estimates anywhere a customer can see");
  {
    const MONEY = /\$\s?\d|\d+\s?%\s?off|estimate|price[sd]? in the open|priced in the open/i;
    for (const p of PAGES) {
      const { ctx, page } = await newPage(browser, 1280);
      await load(page, p);
      const visible = await page.evaluate(() => document.body.innerText);
      const hidden = await page.evaluate(() => [document.title, ...[...document.querySelectorAll("meta[content]")].map((m) => m.content),
        ...[...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent),
        ...[...document.querySelectorAll("[aria-label],[alt],[title]")].map((n) => [n.getAttribute("aria-label"), n.getAttribute("alt"), n.getAttribute("title")].join(" "))].join("\n"));
      ok(!MONEY.test(visible), `${p}: visible text has a price or "estimate": ${(visible.match(MONEY) || [])[0]}`);
      ok(!MONEY.test(hidden), `${p}: title, meta, Open Graph or JSON-LD has a price or "estimate": ${(hidden.match(MONEY) || [])[0]}`);
      const ld = await page.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent).join(""));
      ok(!/priceRange|offers/.test(ld), `${p}: no priceRange or offers in JSON-LD`);
      // open the quote panel and walk to the review step: still no number
      await page.locator("[data-open-quote]").first().evaluate((b) => b.click());
      await page.waitForSelector("#quote.show", { timeout: 3000 }).catch(() => {});
      const panel = await page.locator("#quote").innerText();
      ok(!MONEY.test(panel), `${p}: quote panel shows a price: ${(panel.match(MONEY) || [])[0]}`);
      await ctx.close();
    }
    const raw = JSON.stringify(site);
    ok(!/"pricing"|"price|\$\d|percent|discount|estimate/i.test(raw), "site.json holds no prices, discounts or estimate wording");
    for (const f of ["index.html", "assets/js/site.js", "assets/js/motion.js"]) {
      const t = fs.readFileSync(path.join(ROOT, f), "utf8");
      ok(!/\$\d/.test(t.replace(/\$\{|\$\(/g, "")), `${f}: no dollar amounts`);
    }
    ok(!fs.existsSync(path.join(ROOT, "assets/js/estimate.js")), "old estimate calculator removed");
  }

  console.log("4. Plan buttons preselect frequency");
  {
    const { ctx, page } = await newPage(browser, 1280);
    await load(page, "index.html");
    await page.locator('[data-freq="weekly"][data-open-quote]').first().click();
    ok(await page.locator('input[name="freq"][value="weekly"]').isChecked(), "Weekly plan opens with weekly selected");
    ok((await page.locator(".plan").count()) === 3, "three plans kept");
    ok((await page.locator(".plan-pop .plan-tag").textContent()) === "Most popular", "every-2-weeks plan keeps its tag");
    await ctx.close();
  }

  console.log("5. Focus trap and Esc");
  {
    const { ctx, page } = await newPage(browser, 1280);
    await load(page, "index.html");
    const opener = page.locator(".hdr-cta");
    await opener.focus(); await page.keyboard.press("Enter");
    await page.waitForSelector("#quote.show");
    let inside = true;
    for (let i = 0; i < 45; i++) {
      await page.keyboard.press(i % 7 === 6 ? "Shift+Tab" : "Tab");
      inside = inside && (await page.evaluate(() => document.getElementById("quote").contains(document.activeElement)));
    }
    ok(inside, "focus stays inside the quote panel");
    await page.keyboard.press("Escape"); await page.waitForTimeout(320);
    ok(await page.evaluate(() => document.activeElement.classList.contains("hdr-cta")), "focus returns to the button that opened the panel");
    await ctx.close();
  }

  console.log("6. Validation messages");
  {
    const { ctx, page } = await newPage(browser, 390);
    await load(page, "index.html");
    await page.locator(".mbar [data-open-quote]").click();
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
    ok(await page.locator("[data-est-summary]").isVisible(), "review shown on step 3");
    ok((await page.locator("[data-est-send]").textContent()).includes("Send my quote request"), "send button reads Send my quote request");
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
    await page.locator(".mbar [data-open-quote]").click();
    await openFill(page);
    if (c.honeypot) await page.evaluate(() => { document.getElementById("e-company").value = "http://spam.example"; });
    await page.locator("[data-est-next]").click();
    await page.locator("[data-est-send]").click();
    await page.waitForSelector(".result", { timeout: 5000 }).catch(() => {});
    const okShown = await page.locator(".result-ok").count();
    const fb = await page.locator("[data-sms-fallback]").count();
    if (c.expect === "ok") ok(okShown === 1 && fb === 0 && (await page.locator(".result-ok").textContent()).includes("Sent"), `${c.name}: success shown`);
    else {
      ok(okShown === 0, `${c.name}: never claims sent`);
      ok(fb === 1, `${c.name}: "Tap to send by text" shown`);
      const href = await page.locator("[data-sms-fallback]").getAttribute("href");
      ok(href.startsWith("sms:+16783349143") && decodeURIComponent(href).includes("free quote") && !decodeURIComponent(href).includes("$"), `${c.name}: SMS link prefilled`);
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
    ok(await page.locator("[data-strip]").isHidden(), "photo strip hidden until the owners' work photos are listed");
    ok(await page.locator("[data-owners-photo]").first().isHidden(), "owners' photo frame hidden until their photo is added");
    ok(await page.locator(".svc-card .card-photo:visible").count() === 0, "service photo slots hidden until photos are added");
    ok(await page.locator("main img").count() === 0, "no stock or example photos on the page");
    ok(!fs.existsSync(path.join(ROOT, "assets/examples")), "stock example photos removed from the repo");
    ok(!fs.existsSync(path.join(ROOT, "photo-guide.html")), "photo guide page replaced by PHOTO-SHOT-LIST.md");
    ok(fs.existsSync(path.join(ROOT, "PHOTO-SHOT-LIST.md")), "shot list for the owners present");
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
    ok(ev2.includes("quote_start") && ev2.length > ev.length, "quote_start event recorded");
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
    ok((await page.locator("[data-strip-track] img").first().getAttribute("src")).includes("assets/work/sample.webp"), "strip uses the owners' photos");
    await page.locator("[data-strip-toggle]").click();
    ok((await page.locator("[data-strip-toggle]").getAttribute("aria-pressed")) === "true", "photo strip pauses");
    ok(await page.locator("[data-cities-wrap]").isVisible(), "cities show once listed");
    await ctx.close();
  }

  console.log("10b. Owners' own photos switch their sections on");
  {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="1200"/>';
    const own = Object.assign({}, site, {
      owners: Object.assign({}, site.owners, { photo: "assets/owners/owners.webp" }),
      services: site.services.map((s) => (s.id === "deep" ? Object.assign({}, s, { photo: "assets/work/deep.webp" }) : s))
    });
    const { ctx, page } = await newPage(browser, 1280, { route: async (pg) => {
      await pg.route("**/data/site.json", (r) => r.fulfill({ contentType: "application/json", body: JSON.stringify(own) }));
      await pg.route(/assets\/(owners|work)\/.*\.webp/, (r) => r.fulfill({ contentType: "image/svg+xml", body: svg }));
    } });
    await load(page, "index.html");
    ok(await page.locator(".hero [data-owners-photo]").isVisible(), "owners' photo frame shows once a photo is set");
    ok((await page.locator(".hero [data-owners-photo] img").getAttribute("src")).includes("assets/owners/owners.webp"), "owners' photo read from assets/owners/");
    ok(await page.locator("#owners [data-owners-wrap]").evaluate((n) => !n.classList.contains("no-photo")), "owners block switches to its two-column layout");
    ok(await page.locator('[data-service-photo="deep"]').isVisible() && await page.locator('[data-service-photo="regular"], [data-service-photo="recurring"]').first().isHidden(), "only the service with a photo shows one");
    await ctx.close();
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
    ok(await page.locator(".morph-shell").count() === 0 && await page.locator("#quote.show").isVisible(), "effect 01: shell cleared, panel shown");
    await page.keyboard.press("Escape"); await page.waitForTimeout(600);
    ok(await page.locator(".morph-shell").count() === 0, "effect 01: shell cleared after closing");
    await page.locator("#plans").scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
    const mid = await page.evaluate(() => Array.from(document.querySelectorAll(".plan")).map((c) => c.style.transform));
    ok(mid.some((t) => t && t !== "none"), "effect 07: plan cards are springing");
    await page.waitForTimeout(2600);
    const end = await page.evaluate(() => Array.from(document.querySelectorAll(".plan")).map((c) => c.style.transform + "|" + getComputedStyle(c).opacity));
    ok(end.every((t) => t === "|1"), "effect 07: cards settle exactly at rest: " + end);
    await page.locator(".stats").scrollIntoViewIfNeeded(); await page.waitForTimeout(1300);
    ok((await page.locator(".stats strong").first().textContent()) === "10+", "stat counts up and lands on 10+");
    ok(errors.length === 0, "motion: no console errors " + errors.join(" | "));
    await ctx.close();
  }
  {
    const { ctx, page } = await newPage(browser, 390, { reduce: true });
    await load(page, "index.html");
    ok(!(await page.evaluate(() => document.documentElement.classList.contains("motion"))), "reduced motion: motion off");
    await page.locator(".mbar [data-open-quote]").click();
    ok(await page.locator(".morph-shell").count() === 0, "reduced motion: no morph");
    await ctx.close();
  }

  console.log("13. Services panel, masked titles, video, fonts");
  {
    const { ctx, page, errors } = await newPage(browser, 1280);
    await load(page, "index.html");
    await page.hover(".sub-btn"); await page.waitForTimeout(450);
    ok(await page.locator(".has-sub.open").count() === 1 && (await page.locator(".sub-btn").getAttribute("aria-expanded")) === "true", "panel opens on hover (desktop)");
    ok(await page.locator(".mega-list li").count() === 4, "panel lists four services");
    ok(await page.locator(".mega-p").count() === 0, "panel shows no prices");
    ok((await page.locator(".mega-foot [data-open-quote]").textContent()).trim() === "Get a free quote", "panel has the free-quote button");
    ok(await page.evaluate(() => getComputedStyle(document.querySelector(".mega-foot .btn")).color) === "rgb(255, 255, 255)", "panel button text is white");
    await page.mouse.move(5, 880); await page.waitForTimeout(450);
    ok(await page.locator(".has-sub.open").count() === 0, "panel closes when the pointer leaves");
    await page.locator(".sub-btn").focus(); await page.keyboard.press("Enter"); await page.waitForTimeout(300);
    ok(await page.locator(".has-sub.open").count() === 1, "panel opens from the keyboard");
    await page.keyboard.press("Escape");
    ok(await page.locator(".has-sub.open").count() === 0, "Esc closes the panel");
    ok(await page.locator("[data-plan-tabs]").count() === 0, "no plan tabs (no prices to compare)");
    ok(await page.locator(".sec-head h2 .mask-in").count() >= 5, "section titles wrapped for the masked rise");
    ok((await page.locator("#plans-h").textContent()) === "Choose how often we come", "masked title text unchanged");
    const fonts = await page.evaluate(() => ({ h1: getComputedStyle(document.querySelector("h1")).fontFamily, h2: getComputedStyle(document.querySelector("h2")).fontFamily,
      body: getComputedStyle(document.querySelector(".lead")).fontFamily, btn: getComputedStyle(document.querySelector(".btn")).fontFamily,
      script: [...document.querySelectorAll("*")].filter((n) => n.children.length === 0 && /Dancing Script/.test(getComputedStyle(n).fontFamily) && n.textContent.trim()).map((n) => n.closest(".hero") ? "hero" : n.className) }));
    ok(/Cormorant Garamond/.test(fonts.h1) && /Cormorant Garamond/.test(fonts.h2), "headlines in Cormorant Garamond");
    ok(/^"?Montserrat/.test(fonts.body) && /^"?Montserrat/.test(fonts.btn), "body and buttons in Montserrat");
    ok(fonts.script.length === 1 && fonts.script[0] === "hero", "one script accent, in the hero only: " + fonts.script);
    const css = fs.readFileSync(path.join(ROOT, "assets/css/site.css"), "utf8");
    ok(!/Inter\b/.test(css) && !/Inter[:+]/.test(await page.content()), "Inter dropped");
    ok(await page.evaluate(() => getComputedStyle(document.body).backgroundColor) === "rgb(250, 245, 236)", "warm cream background");
    const film = page.locator("[data-film]");
    ok(await film.count() === 1, "home has the how-it-works video");
    const src = await page.locator("[data-film] source").getAttribute("src");
    const head = await page.request.get(BASE + src); ok(head.status() === 200, "video file is served");
    const poster = await page.request.get(BASE + (await page.locator("[data-film] video").getAttribute("poster"))); ok(poster.status() === 200, "video poster is served");
    ok(!(await page.locator("[data-film] video").getAttribute("autoplay")), "video never autoplays");
    await page.locator("[data-film-play]").click(); await page.waitForTimeout(1200);
    const st = await page.evaluate(() => { const v = document.querySelector("[data-film] video"); return { t: v.currentTime, muted: v.muted, controls: v.controls, d: v.duration }; });
    ok(st.t > 0 && !st.muted && st.controls, "tapping play starts the video with sound and controls: " + JSON.stringify(st));
    const label = await page.locator("[data-film-play]").textContent();
    ok(label.includes(`(${Math.floor(st.d)} s)`), `play button length matches the video (${label.trim()} vs ${st.d})`);
    const lines = await page.locator(".film-transcript p").allTextContents();
    ok(lines.length === 5 && !lines.join(" ").match(/\$|estimate|price/i), "transcript has the five spoken lines, no price: " + lines.length);
    const vtt = await page.request.get(BASE + "assets/video/how-it-works.vtt");
    if (vtt.status() === 200) ok(!/\$|estimate/i.test(await vtt.text()), "captions file has no price or estimate");
    ok(errors.length === 0, "desktop: no console errors " + errors.join(" | "));
    await ctx.close();
  }
  {
    const { ctx, page, errors } = await newPage(browser, 390);
    await load(page, "index.html");
    await page.locator("#plans").scrollIntoViewIfNeeded(); await page.waitForTimeout(1100);
    ok(await page.locator(".plan").nth(2).isVisible(), "phones show all three plans");
    await page.locator("#plan-weekly [data-open-quote]").click(); await page.waitForTimeout(700);
    ok(await page.locator('input[name="freq"][value="weekly"]').isChecked(), "plan button preselects the frequency on phones");
    await page.keyboard.press("Escape"); await page.waitForTimeout(500);
    await page.locator(".burger").click(); await page.waitForTimeout(350); await page.locator(".sub-btn").click(); await page.waitForTimeout(450);
    ok(await page.locator(".mega-list a").first().isVisible(), "phone menu opens the services list");
    ok(await page.locator(".mega-foot").isHidden(), "phone menu skips the duplicate quote button");
    ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), "no sideways scroll at 390");
    await page.keyboard.press("Escape"); await page.waitForTimeout(400);
    const big = await page.evaluate(() => ({ mark: document.querySelector(".hdr .logo-mark").getBoundingClientRect().width,
      word: parseFloat(getComputedStyle(document.querySelector(".hdr .logo-1")).fontSize), pos: getComputedStyle(document.querySelector(".hdr")).position,
      card: parseFloat(getComputedStyle(document.querySelector(".why p")).fontSize), h3: parseFloat(getComputedStyle(document.querySelector(".why h3")).fontSize),
      burger: document.querySelector(".burger").getBoundingClientRect().width, foot: document.querySelector(".ftr .logo-mark").getBoundingClientRect().width }));
    ok(big.mark >= 120 && big.word >= 55, "3.1: phone logo and SPRING wordmark at 3x: " + JSON.stringify(big));
    ok(big.pos !== "sticky" && big.pos !== "fixed", "3.1: phone header scrolls away");
    ok(big.card >= 19 && big.h3 > big.card * 1.4 && big.burger >= 64, "3.1: card text 19px, titles and menu button larger");
    ok(big.foot === 40, "3.1: footer logo unchanged");
    ok(errors.length === 0, "phone: no console errors " + errors.join(" | "));
    await ctx.close();
  }
  {
    const { ctx, page } = await newPage(browser, 390, { reduce: true });
    await load(page, "index.html");
    ok(await page.locator(".sec-head h2 .mask-in").count() === 0, "reduced motion: titles not masked");
    ok(await page.evaluate(() => [...document.querySelectorAll(".reveal")].every((n) => getComputedStyle(n).opacity === "1")), "reduced motion: everything visible at once");
    await ctx.close();
  }

  if (SHOTS) {
    console.log("11. Screenshots");
    fs.mkdirSync(path.join(ROOT, "docs/screenshots"), { recursive: true });
    for (const w of [390, 1280]) {
      for (const p of PAGES) {
        const { ctx, page } = await newPage(browser, w, { reduce: true, ctx: { deviceScaleFactor: w < 500 ? 3 : 1 } });
        await load(page, p);
        await page.addStyleTag({ content: ".mbar{position:static} body{padding-bottom:0}" });
        await page.waitForTimeout(400);
        // phones at true phone sharpness (3x), saved as JPEG to keep the repo light
        const phone = w < 500, name = p.replace(/\//g, "-").replace(".html", "") + `-${w}.${phone ? "jpg" : "png"}`;
        await page.screenshot({ path: path.join(ROOT, "docs/screenshots", name), fullPage: true, ...(phone ? { type: "jpeg", quality: 80 } : {}) });
        await ctx.close();
      }
      // the quote panel itself
      const { ctx, page } = await newPage(browser, w, { reduce: true, ctx: { deviceScaleFactor: w < 500 ? 3 : 1 } });
      await load(page, "index.html");
      await page.locator(w < 1021 ? ".mbar [data-open-quote]" : ".hdr-cta").click();
      await page.waitForTimeout(300);
      await page.screenshot({ path: path.join(ROOT, "docs/screenshots", `quote-panel-${w}.${w < 500 ? "jpg" : "png"}`), ...(w < 500 ? { type: "jpeg", quality: 80 } : {}) });
      await ctx.close();
    }
  }

  await browser.close();
  console.log(`\n${pass} passed, ${fail} failed`);
  if (fail) { console.log(failures.map((f) => " - " + f).join("\n")); process.exit(1); }
})();
