#!/usr/bin/env python3
"""Writes every page of the Spring Cleaning Services site.

The finished pages are plain HTML and are committed, so GitHub Pages needs no
build step. Run this script only when the shared header, footer or estimate
panel changes, or after editing siteUrl/basePath in data/site.json:

    python3 tools/build.py

Owner details (prices, FAQs, areas, hours, links) do not need a rebuild: the
pages read data/site.json when they load. The pre-rendered copies written here
are for search engines and visitors without JavaScript.
"""
import json, math, html, os, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = json.load(open(os.path.join(ROOT, "data", "site.json"), encoding="utf-8"))
B, P = S["business"], S["pricing"]
SITE_URL = S["site"]["siteUrl"].rstrip("/") + "/"
BASE = S["site"]["basePath"]
PHONE, TEL = B["phoneDisplay"], B["phoneE164"]
ASSET_VER = "4"
e = html.escape
EX = S.get("examplePhotos") if (S.get("examplePhotos") or {}).get("show") else None


# ---------- pricing (mirror of assets/js/estimate.js) ----------
def r5(x):
    step = P["roundTo"]
    return int(math.floor(x / step + 0.5) * step)

def core(t, beds, baths, size="s1"):
    f = next(s["factor"] for s in P["sizes"] if s["id"] == size)
    return (P["base"] + P["perBedroom"] * beds + P["perBathroom"] * baths) * P["typeMultiplier"][t] * f

def disc(fid):
    return next(f["discount"] for f in P["frequencies"] if f["id"] == fid)

FROM = {
    "regular": min(r5(core("regular", 1, 1) * (1 - f["discount"])) for f in P["frequencies"]),
    "deep": r5(core("deep", 1, 1)),
    "move": r5(core("move", 1, 1)),
}
PLAN = {f: r5(core("regular", 3, 2) * (1 - disc(f))) for f in ("weekly", "biweekly", "monthly")}


# ---------- icons ----------
def icon(name, size=24):
    paths = {
        "home": '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
        "calendar": '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',
        "tag": '<path d="M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5z"/><circle cx="8" cy="8.5" r="1.4"/>',
        "refresh": '<path d="M20 11a8 8 0 0 0-14.5-4.5L4 8"/><path d="M4 3.5V8h4.5"/><path d="M4 13a8 8 0 0 0 14.5 4.5L20 16"/><path d="M20 20.5V16h-4.5"/>',
        "shield": '<path d="M12 3 4.5 6v5.5c0 4.5 3.2 8.2 7.5 9.5 4.3-1.3 7.5-5 7.5-9.5V6z"/><path d="m8.8 12 2.2 2.2 4.4-4.4"/>',
        "unlock": '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 7.6-1.7"/>',
        "people": '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.5 3-5.5 6-5.5s5.4 2 6 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.6c2.6.2 4.4 2 5 5.4"/>',
        "phone": '<path d="M6.6 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.1 6.1l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
        "chat": '<path d="M4 5.5h16v10.5H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
        "clock": '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
        "sparkle": '<path d="M12 3.5c.6 3.9 2.6 5.9 6.5 6.5-3.9.6-5.9 2.6-6.5 6.5-.6-3.9-2.6-5.9-6.5-6.5 3.9-.6 5.9-2.6 6.5-6.5z"/><path d="M19 15.5c.25 1.6 1 2.35 2.5 2.5-1.5.25-2.25 1-2.5 2.5-.25-1.5-1-2.25-2.5-2.5 1.5-.15 2.25-.9 2.5-2.5z"/>',
        "building": '<path d="M4.5 20.5V4h10v16.5M14.5 9.5h5v11"/><path d="M8 8h3M8 11.5h3M8 15h3M3 20.5h18"/>',
        "box": '<path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4z"/><path d="M3.5 7.5 12 11.5l8.5-4M12 11.5v9"/>',
        "check": '<path d="m5 12.5 4.2 4.2L19 7"/>',
        "pin": '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
        "leaf": '<path d="M5 19c0-8 5-13.5 15-14-.5 10-6 15-14 15"/><path d="M5 19c3-4 6-6.5 9.5-8.5"/>',
        "pause": '<path d="M9 5.5v13M15 5.5v13"/>',
        "play": '<path d="M7.5 5v14l11-7z"/>',
        "menu": '<path d="M4 7h16M4 12h16M4 17h16"/>',
        "close": '<path d="m6 6 12 12M18 6 6 18"/>',
        "chev": '<path d="m6 9 6 6 6-6"/>',
        "arrow": '<path d="M5 12h14M13 6l6 6-6 6"/>',
        "facebook": '<path d="M14 8.5h2.5V5H14a3.5 3.5 0 0 0-3.5 3.5V11H8v3.5h2.5V21H14v-6.5h2.5l.5-3.5h-3V9a.5.5 0 0 1 .5-.5z"/>',
        "instagram": '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".6"/>',
        "tiktok": '<path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 4c.5 2.5 2.2 4 4.8 4.2"/>',
        "youtube": '<rect x="3" y="6" width="18" height="12" rx="3.5"/><path d="m10.5 9.5 4 2.5-4 2.5z"/>',
        "google": '<path d="M20 12.2c0 4.6-3.2 7.8-7.8 7.8a8 8 0 1 1 5.4-13.9"/><path d="M12.5 12H20"/>',
        "copy": '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
    }
    return (f'<svg class="ic" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            f'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">{paths[name]}</svg>')

LOGO_MARK = ('<svg class="logo-mark" width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" focusable="false">'
             '<rect width="40" height="40" rx="11" fill="#2f5f8a"/>'
             '<path d="M9 19.5 20 10.5l11 9" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
             '<path d="M12.5 17.5v12h15v-12" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/>'
             '<path d="M20 19.5c.4 2.6 1.6 3.8 4.2 4.2-2.6.4-3.8 1.6-4.2 4.2-.4-2.6-1.6-3.8-4.2-4.2 2.6-.4 3.8-1.6 4.2-4.2z" fill="#f2c94c"/>'
             '<circle cx="30.5" cy="9.5" r="2" fill="#f2c94c"/></svg>')

def logo(R, light=False):
    cls = "logo logo-light" if light else "logo"
    return (f'<a class="{cls}" href="{R}index.html">{LOGO_MARK}'
            '<span class="logo-text"><span class="logo-1">SPRING</span><span class="logo-2">Cleaning Services</span></span></a>')


# ---------- shared blocks ----------
def head(page, R, abs_base=None):
    url = SITE_URL + page["path"]
    if page["path"] == "index.html":
        url = SITE_URL
    rp = abs_base if abs_base else R
    og_img = SITE_URL + "assets/img/og.png"
    ld = jsonld()
    return f"""<!doctype html>
<html lang="en-US" data-root="{rp}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>document.documentElement.classList.add("js");if(!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches))document.documentElement.classList.add("motion")</script>
<title>{e(page["title"])}</title>
<meta name="description" content="{e(page["desc"])}">
<link rel="canonical" href="{url}">
<meta name="theme-color" content="#2f5f8a">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Spring Cleaning Services">
<meta property="og:title" content="{e(page["title"])}">
<meta property="og:description" content="{e(page["desc"])}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{og_img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
{'<meta name="robots" content="noindex">' if page.get("noindex") else ''}
<link rel="icon" href="{rp}assets/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Montserrat:wght@600;700;800&display=swap">
<link rel="stylesheet" href="{rp}assets/css/site.css?v={ASSET_VER}">
<script type="application/ld+json" id="ld-business">{ld}</script>
</head>
<body class="page-{page["slug"]}">
<a class="skip" href="#main">Skip to content</a>
"""

def jsonld():
    d = {
        "@context": "https://schema.org",
        "@type": "HouseCleaning",
        "name": B["name"],
        "url": SITE_URL,
        "telephone": TEL,
        "image": SITE_URL + "assets/img/og.png",
        "logo": SITE_URL + "assets/img/logo.png",
        "description": "Owner-run home and office cleaning in Atlanta and metro Atlanta. See your price in 60 seconds, then send it to the owners by text.",
        "address": {"@type": "PostalAddress", "addressLocality": B["addressLocality"], "addressRegion": B["addressRegion"], "addressCountry": B["addressCountry"]},
        "areaServed": [{"@type": "City", "name": "Atlanta"}] + [{"@type": "City", "name": c} for c in S["serviceAreas"]["cities"]],
        "priceRange": f"From ${FROM['regular']}",
        "founder": [{"@type": "Person", "name": "Cassius"}, {"@type": "Person", "name": "Jarlene"}],
    }
    if B.get("email"):
        d["email"] = B["email"]
    if B.get("hoursSchema"):
        d["openingHours"] = B["hoursSchema"]
    same = [v for v in S["social"].values() if v]
    if same:
        d["sameAs"] = same
    return json.dumps(d, ensure_ascii=False)

def topbar():
    return f"""<div class="topbar">
  <div class="wrap topbar-in">
    <a class="tb-phone" href="tel:{TEL}" data-event="call_click">{icon("phone",16)}<span>Call or text {PHONE}</span></a>
    <span class="tb-area">{icon("pin",16)}<span>Serving metro Atlanta</span></span>
    <span class="tb-hours" data-hours hidden>{icon("clock",16)}<span data-hours-text></span></span>
    <span class="tb-social" data-social hidden></span>
  </div>
</div>"""

def header(R, active):
    def a(href, label, key):
        cur = ' aria-current="page"' if key == active else ""
        return f'<a href="{R}{href}"{cur}>{label}</a>'
    icons = {"recurring": "calendar", "deep": "sparkle", "move": "box", "commercial": "building"}
    def mega_item(s):
        cur = ' aria-current="page"' if active == s["id"] else ""
        price = (f'From <strong>${FROM[s["type"]]}</strong>{" a visit" if s["type"] == "regular" else ""}'
                 if s["type"] else "Priced for your space")
        return (f'<li><a href="{R}{s["url"]}"{cur}><span class="mega-ic" aria-hidden="true">{icon(icons[s["id"]],24)}</span>'
                f'<span class="mega-txt"><span class="mega-t">{e(s["title"])}</span>'
                f'<span class="mega-d">{e(s["bullets"][0 if s["id"] == "commercial" else 1])}</span>'
                f'<span class="mega-p">{price}</span></span></a></li>')
    svc = "".join(mega_item(s) for s in S["services"])
    svc = (f'<div class="mega-wrap"><ul class="mega-list">{svc}</ul>'
           f'<div class="mega-foot"><p>Not sure which you need? See your price in 60 seconds.</p>'
           f'<a class="btn btn-primary" href="#estimate" data-open-estimate data-event="estimate_start">Get my estimate</a></div></div>')
    return f"""<header class="hdr" data-header>
  <div class="wrap hdr-in">
    {logo(R)}
    <nav class="nav" id="site-nav" aria-label="Main">
      <ul class="nav-list">
        <li>{a("index.html", "Home", "home")}</li>
        <li>{a("about.html", "About", "about")}</li>
        <li class="has-sub">
          <button class="sub-btn" type="button" aria-expanded="false" aria-controls="sub-services">Services {icon("chev",18)}</button>
          <div class="sub mega" id="sub-services">{svc}</div>
        </li>
        <li>{a("service-areas.html", "Service Areas", "areas")}</li>
        <li>{a("faq.html", "FAQ", "faq")}</li>
        <li><a href="{R}index.html#contact">Contact</a></li>
      </ul>
      <div class="nav-mobile-cta">
        <a class="btn btn-primary btn-block" href="#estimate" data-open-estimate data-event="estimate_start">Get my estimate</a>
        <a class="btn btn-ghost btn-block" href="tel:{TEL}" data-event="call_click">{icon("phone",18)} Call {PHONE}</a>
      </div>
    </nav>
    <a class="btn btn-primary hdr-cta" href="#estimate" data-open-estimate data-event="estimate_start">Get my estimate</a>
    <button class="burger" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu">{icon("menu",26)}</button>
  </div>
</header>"""

def mobilebar():
    return f"""<nav class="mbar" aria-label="Quick actions">
  <a href="#estimate" data-open-estimate data-event="estimate_start">{icon("sparkle",22)}<span>Estimate</span></a>
  <a href="tel:{TEL}" data-event="call_click">{icon("phone",22)}<span>Call</span></a>
  <a href="sms:{TEL}" data-event="text_click">{icon("chat",22)}<span>Text</span></a>
</nav>"""

def footer(R):
    svc = "".join(f'<li><a href="{R}{s["url"]}">{e(s["title"])}</a></li>' for s in S["services"])
    year = datetime.date.today().year
    return f"""<footer class="ftr" id="contact">
  <div class="wrap ftr-grid">
    <div class="ftr-brand">
      {logo(R, light=True)}
      <p>Home and office cleaning across Atlanta and metro Atlanta, owned and run by Cassius &amp; Jarlene for more than 10 years. {e(B["tagline"])}</p>
      <p class="ftr-badge">{icon("shield",18)} Insured · Background-checked team</p>
    </div>
    <div>
      <h2 class="ftr-h">Quick links</h2>
      <ul class="ftr-list">
        <li><a href="{R}index.html">Home</a></li>
        <li><a href="{R}about.html">About Cassius &amp; Jarlene</a></li>
        <li><a href="{R}service-areas.html">Service areas</a></li>
        <li><a href="{R}faq.html">FAQ</a></li>
        <li><a href="#estimate" data-open-estimate data-event="estimate_start">Get my estimate</a></li>
      </ul>
    </div>
    <div>
      <h2 class="ftr-h">Services</h2>
      <ul class="ftr-list">{svc}</ul>
    </div>
    <div>
      <h2 class="ftr-h">Contact</h2>
      <ul class="ftr-list">
        <li><a href="tel:{TEL}" data-event="call_click">Call {PHONE}</a></li>
        <li><a href="sms:{TEL}" data-event="text_click">Text {PHONE}</a></li>
        <li data-email hidden></li>
        <li data-hours-footer hidden></li>
        <li>Serving Atlanta and metro Atlanta</li>
      </ul>
      <div class="ftr-social" data-social hidden></div>
    </div>
  </div>
  <div class="wrap ftr-base">
    <p>© {year} Spring Cleaning Services. Insured.</p>
    <p><a href="{R}privacy.html">Privacy</a> · <a href="{R}terms.html">Terms</a></p>
  </div>
</footer>"""

def opt(items):
    return "".join(f'<option value="{e(v)}">{e(l)}</option>' for v, l in items)

def estimate_panel():
    sizes = opt([(s["id"], s["label"]) for s in P["sizes"]])
    freqs = ""
    for f in P["frequencies"]:
        save = f' <span class="chip-save">save {int(f["discount"]*100)}%</span>' if f["discount"] else ""
        chk = " checked" if f["id"] == "biweekly" else ""
        freqs += (f'<label class="opt"><input type="radio" name="freq" value="{f["id"]}"{chk}>'
                  f'<span>{e(f["label"])}{save}</span></label>')
    adds = "".join(
        f'<label class="opt opt-check"><input type="checkbox" name="addons" value="{a["id"]}">'
        f'<span>{e(a["label"])} <b>· ${a["price"]}</b></span></label>' for a in P["addons"])
    return f"""<div class="est-scrim" data-est-scrim hidden></div>
<section class="est" id="estimate" role="dialog" aria-modal="true" aria-labelledby="est-title" hidden tabindex="-1">
  <form class="est-form" novalidate data-est-form>
    <div class="est-head">
      <div>
        <p class="est-step" data-est-steplabel>Step 1 of 3 · Your home</p>
        <h2 id="est-title" tabindex="-1">Your estimate in 60 seconds</h2>
      </div>
      <button class="est-close" type="button" data-est-close aria-label="Close estimate">{icon("close",24)}</button>
    </div>
    <ol class="est-progress" aria-hidden="true"><li class="on"></li><li></li><li></li></ol>

    <div class="est-body">
      <fieldset class="est-pane" data-step="1">
        <legend class="sr-only">Step 1 of 3: Your home</legend>
        <p class="est-intro">Change anything and the estimate updates. Your contact details are only needed when you want to book.</p>
        <div class="field">
          <label for="e-zip">Your ZIP code</label>
          <input id="e-zip" name="zip" inputmode="numeric" autocomplete="postal-code" maxlength="5" pattern="[0-9]{{5}}" required aria-describedby="e-zip-msg e-zip-err">
          <p class="hint" id="e-zip-msg" aria-live="polite"></p>
          <p class="err" id="e-zip-err" hidden>Enter your 5-digit ZIP code.</p>
        </div>
        <div class="field">
          <span class="lbl" id="l-type">Type of clean</span>
          <div class="opts opts-3" role="radiogroup" aria-labelledby="l-type">
            <label class="opt"><input type="radio" name="type" value="regular" checked><span>Regular clean</span></label>
            <label class="opt"><input type="radio" name="type" value="deep"><span>Deep clean</span></label>
            <label class="opt"><input type="radio" name="type" value="move"><span>Move in / out</span></label>
          </div>
        </div>
        <div class="field-row">
          <div class="field">
            <span class="lbl" id="l-beds">Bedrooms</span>
            <div class="stepper" data-stepper="bedrooms">
              <button type="button" data-dec aria-label="Fewer bedrooms">−</button>
              <output name="bedrooms" aria-labelledby="l-beds" aria-live="polite">3</output>
              <button type="button" data-inc aria-label="More bedrooms">+</button>
            </div>
          </div>
          <div class="field">
            <span class="lbl" id="l-baths">Bathrooms</span>
            <div class="stepper" data-stepper="bathrooms">
              <button type="button" data-dec aria-label="Fewer bathrooms">−</button>
              <output name="bathrooms" aria-labelledby="l-baths" aria-live="polite">2</output>
              <button type="button" data-inc aria-label="More bathrooms">+</button>
            </div>
          </div>
        </div>
        <div class="field">
          <label for="e-size">Home size</label>
          <select id="e-size" name="size">{sizes}</select>
        </div>
        <div class="field">
          <span class="lbl" id="l-freq">How often</span>
          <div class="opts opts-2" role="radiogroup" aria-labelledby="l-freq">{freqs}</div>
        </div>
        <label class="opt opt-check opt-wide"><input type="checkbox" name="first"><span>First clean with us, or over a month since a professional clean</span></label>
        <div class="field">
          <span class="lbl" id="l-add">Extras</span>
          <div class="opts opts-2" role="group" aria-labelledby="l-add">{adds}</div>
        </div>
      </fieldset>

      <fieldset class="est-pane" data-step="2" hidden>
        <legend class="sr-only">Step 2 of 3: Your details</legend>
        <p class="est-intro">Tell us where to reach you. Cassius or Jarlene will reply by text.</p>
        <div class="field">
          <label for="e-name">First name</label>
          <input id="e-name" name="first_name" autocomplete="given-name" required aria-describedby="e-name-err">
          <p class="err" id="e-name-err" hidden>Enter your first name.</p>
        </div>
        <div class="field">
          <label for="e-phone">Mobile number</label>
          <input id="e-phone" name="mobile" type="tel" inputmode="tel" autocomplete="tel" required aria-describedby="e-phone-err">
          <p class="err" id="e-phone-err" hidden>Enter a 10-digit mobile number, like 678-555-0123.</p>
        </div>
        <div class="field">
          <label for="e-email">Email <span class="optional">(optional)</span></label>
          <input id="e-email" name="email" type="email" autocomplete="email" aria-describedby="e-email-err">
          <p class="err" id="e-email-err" hidden>Check your email address, or leave it blank.</p>
        </div>
        <div class="field">
          <label for="e-day">Preferred day</label>
          <select id="e-day" name="day">{opt([(x, x) for x in ["As soon as possible", "Weekday morning", "Weekday afternoon", "Saturday"]])}</select>
        </div>
        <div class="field">
          <label for="e-notes">What matters most in your home? <span class="optional">(optional)</span></label>
          <textarea id="e-notes" name="notes" rows="3"></textarea>
        </div>
        <div class="hp" aria-hidden="true">
          <label for="e-company">Company website</label>
          <input id="e-company" name="company_website" tabindex="-1" autocomplete="off">
        </div>
        <label class="opt opt-check opt-wide" id="e-consent-wrap"><input type="checkbox" name="consent" id="e-consent" required aria-describedby="e-consent-err"><span>Cassius or Jarlene may text or call me about this estimate</span></label>
        <p class="err" id="e-consent-err" hidden>Tick the box so we can reply to you.</p>
      </fieldset>

      <div class="est-pane" data-step="3" hidden>
        <p class="est-intro">Check your details, then send them to the owners.</p>
        <dl class="est-summary" data-est-summary></dl>
        <div class="est-result" data-est-result aria-live="polite"></div>
      </div>
    </div>

    <div class="est-foot">
      <div class="est-price" aria-live="polite" aria-atomic="true">
        <p class="est-price-label" data-est-label>Every 2 weeks, per visit</p>
        <p class="est-price-num" data-est-price>$200</p>
        <p class="est-price-note" data-est-note>You save $35 a visit</p>
      </div>
      <div class="est-actions">
        <button class="btn btn-ghost" type="button" data-est-back hidden>Back</button>
        <button class="btn btn-primary" type="button" data-est-next>Next: your details</button>
        <button class="btn btn-primary" type="submit" data-est-send hidden data-event="form_submit">Send my estimate to the owners</button>
      </div>
      <p class="est-fine">Estimate for a home in normal condition with regular access. We confirm the final price before your first clean, and nothing is charged until you agree.</p>
    </div>
  </form>
</section>"""

def scripts(R):
    return f"""<script src="{R}assets/js/estimate.js?v={ASSET_VER}" defer></script>
<script src="{R}assets/js/motion.js?v={ASSET_VER}" defer></script>
<script src="{R}assets/js/site.js?v={ASSET_VER}" defer></script>"""

def page_html(page, body):
    R = page.get("R", "")
    abs_base = page.get("abs")
    rr = abs_base if abs_base else R
    return (head(page, R, abs_base) + topbar() + "\n" + header(rr, page.get("active")) +
            f'\n<main id="main">\n{body}\n</main>\n' + footer(rr) + "\n" + mobilebar() + "\n" +
            estimate_panel() + "\n" + scripts(rr) + "\n</body>\n</html>\n")


# ---------- reusable sections ----------
def cta_buttons(primary_label="Get my estimate", light=False):
    ghost = "btn-ghost-light" if light else "btn-ghost"
    return (f'<div class="btns"><a class="btn btn-primary btn-lg" href="#estimate" data-open-estimate data-event="estimate_start">{primary_label}</a>'
            f'<a class="btn {ghost} btn-lg" href="tel:{TEL}" data-event="call_click">{icon("phone",20)} Call {PHONE}</a></div>')

def example_owners(R, hero=False):
    if not EX or S["owners"].get("photo") or not EX.get("owners"):
        return ""
    o = EX["owners"]
    load = ' fetchpriority="high"' if hero else ' loading="lazy"'
    return (f'<img class="ex-img" data-example src="{R}{e(o["file"])}" width="{o["width"]}" height="{o["height"]}"{load} decoding="async" '
            f'alt="Example photo: a cleaning team in matching uniforms in a bright living room">'
            f'<span class="ex-badge" data-example>Example photo · not our team</span>')

def example_service(R, sid):
    f = EX and not next((s for s in S["services"] if s["id"] == sid), {}).get("photo") and (EX.get("services") or {}).get(sid)
    if not f:
        return ""
    return (f'<img class="ex-img" data-example src="{R}{e(f)}" width="640" height="420" loading="lazy" decoding="async" alt="">'
            f'<span class="ex-badge" data-example>Example photo</span>')

def owners_visual(R, cls="owners-visual", hero=False):
    return f"""<figure class="{cls}" data-owners-photo>
  <div class="ov-art">{example_owners(R, hero)}
    <svg viewBox="0 0 400 480" width="400" height="480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="ovg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3d74a6"/><stop offset="1" stop-color="#21486c"/></linearGradient></defs>
      <rect width="400" height="480" fill="url(#ovg)"/>
      <circle cx="320" cy="90" r="120" fill="#fff" opacity=".06"/>
      <circle cx="60" cy="420" r="140" fill="#fff" opacity=".05"/>
      <path d="M95 250 200 165l105 85" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M125 232v118h150V232" fill="none" stroke="#fff" stroke-width="14" stroke-linejoin="round"/>
      <path d="M200 252c3.5 23 14 33.5 37 37-23 3.5-33.5 14-37 37-3.5-23-14-33.5-37-37 23-3.5 33.5-14 37-37z" fill="#f2c94c"/>
      <path d="M300 140c2 12 7.5 17.5 19.5 19.5-12 2-17.5 7.5-19.5 19.5-2-12-7.5-17.5-19.5-19.5 12-2 17.5-7.5 19.5-19.5z" fill="#f2c94c"/>
      <circle cx="110" cy="150" r="7" fill="#f2c94c"/>
    </svg>
  </div>
  <figcaption class="ov-cap"><strong>Cassius &amp; Jarlene</strong><span>Owners · 10+ years cleaning Atlanta</span></figcaption>
</figure>"""

def service_cards(R):
    out = []
    icons = {"recurring": "calendar", "deep": "sparkle", "move": "box", "commercial": "building"}
    for s in S["services"]:
        price = (f'<p class="card-price">From <strong data-from="{s["type"]}">${FROM[s["type"]]}</strong>'
                 f'{" a visit" if s["type"] == "regular" else ""}</p>') if s["type"] else '<p class="card-price">Priced for your space</p>'
        bullets = "".join(f"<li>{icon('check',18)}<span>{e(b)}</span></li>" for b in s["bullets"])
        out.append(f"""<article class="card svc-card reveal" data-service="{s["id"]}">
  <div class="card-photo" data-service-photo="{s["id"]}"><span class="card-photo-ic">{icon(icons[s["id"]],40)}</span>{example_service(R, s["id"])}</div>
  <div class="card-body">
    <h3>{e(s["title"])}</h3>
    <ul class="ticks" data-service-bullets="{s["id"]}">{bullets}</ul>
    {price}
    <a class="link-arrow" href="{R}{s["url"]}">Learn more<span class="sr-only"> about {e(s["title"].lower())}</span> {icon("arrow",18)}</a>
  </div>
</article>""")
    return "\n".join(out)

def why_blocks():
    items = [
        ("people", "Owner-run", "Cassius and Jarlene run every booking. Your texts reach one of them, not a call center."),
        ("calendar", "10+ years", "More than 10 years cleaning homes and offices across metro Atlanta."),
        ("tag", "Prices in the open", "See your estimate before you share a single contact detail."),
        ("refresh", "Free re-clean", "Missed something? Tell us within 24 hours and we come back at no charge."),
        ("shield", "Background-checked team", "The people in your home are checked, and we are insured."),
        ("unlock", "No contracts", "No membership and no sign-up fee. Change or stop any time."),
    ]
    return "".join(f'<div class="why reveal"><span class="why-ic">{icon(i,28)}</span><h3>{t}</h3><p>{d}</p></div>' for i, t, d in items)

def plans_section():
    cards = ""
    for fid, label in (("weekly", "Weekly"), ("biweekly", "Every 2 weeks"), ("monthly", "Monthly")):
        d = int(disc(fid) * 100)
        pop = fid == "biweekly"
        tag = '<span class="plan-tag">Most popular</span>' if pop else ""
        cards += f"""<article class="plan reveal{' plan-pop' if pop else ''}" id="plan-{fid}" data-plan-card="{fid}" aria-labelledby="plan-{fid}-h">
  {tag}
  <h3 id="plan-{fid}-h">{label}</h3>
  <p class="plan-save">Save {d}% every visit</p>
  <p class="plan-price"><strong data-plan="{fid}">${PLAN[fid]}</strong><span> a visit</span></p>
  <p class="plan-note">Typical 3-bedroom, 2-bathroom home</p>
  <a class="btn {'btn-primary' if pop else 'btn-ghost'} btn-block" href="#estimate" data-open-estimate data-freq="{fid}" data-event="estimate_start">Get started</a>
</article>"""
    return f"""<section class="sec sec-tint" id="plans" aria-labelledby="plans-h">
  <div class="wrap">
    <div class="sec-head reveal">
      <p class="eyebrow">Recurring plans</p>
      <h2 id="plans-h">The more often we come, the less each visit costs</h2>
      <p>Prices for a typical 3-bedroom, 2-bathroom home. Your own estimate takes 60 seconds.</p>
    </div>
    <div class="plan-tabs" role="tablist" aria-label="Choose how often" data-plan-tabs hidden>
      <button type="button" role="tab" id="tab-weekly" aria-controls="plan-weekly" aria-selected="false" tabindex="-1" data-tab="weekly">Weekly</button>
      <button type="button" role="tab" id="tab-biweekly" aria-controls="plan-biweekly" aria-selected="true" data-tab="biweekly">Every 2 weeks</button>
      <button type="button" role="tab" id="tab-monthly" aria-controls="plan-monthly" aria-selected="false" tabindex="-1" data-tab="monthly">Monthly</button>
      <span class="plan-tabs-ink" aria-hidden="true"></span>
    </div>
    <div class="plans">{cards}</div>
    <p class="fine center">Your first clean is priced separately, because it takes longer. No contracts: change or pause by text.</p>
  </div>
</section>"""

def pollen_section():
    pts = ["Window sills, tracks and screens wiped", "Air vents and returns dusted", "Baseboards, ceiling fans and light fixtures",
           "Floors vacuumed and mopped edge to edge", "Entryways and porch door frames"]
    li = "".join(f"<li>{icon('check',18)}<span>{p}</span></li>" for p in pts)
    return f"""<section class="sec" id="pollen" aria-labelledby="pollen-h">
  <div class="wrap pollen reveal">
    <div class="pollen-copy">
      <p class="eyebrow eyebrow-gold">{icon("leaf",18)} Spring 2027</p>
      <h2 id="pollen-h">Atlanta pollen season: book your spring reset</h2>
      <p>Tree pollen usually peaks from mid-March to mid-April and settles on every sill, vent and screen. Our pollen detail gets it out of your home before allergy season gets going.</p>
      <a class="btn btn-primary" href="#estimate" data-open-estimate data-addon="pollen" data-event="estimate_start">Estimate my pollen clean</a>
    </div>
    <ul class="ticks pollen-list">{li}</ul>
  </div>
</section>"""

def zip_checker(idp="z"):
    return f"""<form class="zipcheck" data-zipcheck novalidate>
  <label for="{idp}-zip">Check your ZIP code</label>
  <div class="zipcheck-row">
    <input id="{idp}-zip" inputmode="numeric" autocomplete="postal-code" maxlength="5" placeholder="e.g. 30305" aria-describedby="{idp}-zip-out">
    <button class="btn btn-primary" type="submit">Check</button>
  </div>
  <p class="zipcheck-out" id="{idp}-zip-out" aria-live="polite"></p>
</form>"""

def areas_section(R, full=False):
    return f"""<section class="sec{' sec-tint' if not full else ''}" id="areas" aria-labelledby="areas-h">
  <div class="wrap areas reveal">
    <div>
      <p class="eyebrow">Service areas</p>
      <h2 id="areas-h">{'Where we clean' if full else 'Cleaning across metro Atlanta'}</h2>
      <p>We clean homes and offices across Atlanta and metro Atlanta. Type your ZIP code to check, or text {PHONE} and we'll confirm.</p>
      {zip_checker("areas")}
    </div>
    <div class="areas-cities" data-cities-wrap hidden>
      <h3>Cities and neighborhoods we serve</h3>
      <ul class="cities" data-cities></ul>
    </div>
    <div class="areas-art" data-cities-fallback aria-hidden="true">{icon("pin",64)}<p>Atlanta and metro Atlanta</p></div>
  </div>
</section>"""

def faq_items(limit=None):
    items = S["faqs"]["items"][:limit] if limit else S["faqs"]["items"]
    out = ""
    for i, f in enumerate(items):
        out += (f'<div class="faq-item"><h3><button type="button" aria-expanded="false" aria-controls="faq-{i}" id="faq-b-{i}">'
                f'<span>{e(f["q"])}</span>{icon("chev",22)}</button></h3>'
                f'<div class="faq-a" id="faq-{i}" role="region" aria-labelledby="faq-b-{i}" hidden><p>{e(f["a"])}</p></div></div>')
    return f'<div class="faq" data-faq>{out}</div>'

def business_section(R):
    kinds = ["Offices", "Shops", "Studios", "Clinics", "Churches"]
    chips = "".join(f'<li>{k}</li>' for k in kinds)
    return f"""<section class="sec sec-dark" id="business" aria-labelledby="biz-h">
  <div class="wrap biz reveal">
    <div>
      <p class="eyebrow eyebrow-gold">For businesses</p>
      <h2 id="biz-h">After-hours cleaning, with an owner you can text</h2>
      <p>We clean offices, shops, studios, clinics and churches on a set schedule, including evenings and weekends: restrooms, break rooms, floors and trash, plus suite move-ins and move-outs.</p>
      <ul class="kinds">{chips}</ul>
    </div>
    <div class="biz-cta">
      <a class="btn btn-gold btn-lg" href="{R}services/commercial.html">Get an office quote</a>
      <a class="btn btn-ghost-light btn-lg" href="sms:{TEL}" data-event="text_click">{icon("chat",20)} Text {PHONE}</a>
    </div>
  </div>
</section>"""

def closing_cta():
    return f"""<section class="sec closing" aria-labelledby="close-h">
  <div class="wrap closing-in reveal">
    <h2 id="close-h">Ready for a spotless home?</h2>
    {cta_buttons(light=True)}
    <p class="closing-line">No card needed · Estimate in 60 seconds · The owners reply by text</p>
  </div>
</section>"""

def reviews_section(R):
    return f"""<section class="sec" id="reviews" aria-labelledby="reviews-h">
  <div class="wrap">
    <div class="reviews-live" data-reviews-live hidden>
      <div class="sec-head reveal"><p class="eyebrow">Reviews</p><h2 id="reviews-h">What our clients say</h2></div>
      <div class="reviews-embed" data-reviews-embed></div>
      <p class="center"><a class="btn btn-ghost" data-reviews-link href="#" rel="noopener" target="_blank">Read our Google reviews</a></p>
    </div>
    <div class="ask-review reveal" data-reviews-ask>
      <span class="ask-ic">{icon("google",30)}</span>
      <div>
        <h2 class="h3">Cleaned for you? Tell your neighbors.</h2>
        <p>Most of our clients find us through someone they trust. If we've cleaned your home or office, a short Google review helps the next family choose with confidence.</p>
        <a class="btn btn-primary" data-review-write href="sms:{TEL}?&amp;body=Hi%20Cassius%20and%20Jarlene%2C%20please%20send%20me%20your%20Google%20review%20link." data-event="text_click">Leave us a Google review</a>
      </div>
    </div>
  </div>
</section>"""

def page_hero(eyebrow, h1, lead, extra=""):
    return f"""<section class="phero">
  <div class="wrap phero-in">
    <p class="eyebrow">{eyebrow}</p>
    <h1>{h1}</h1>
    <p class="lead">{lead}</p>
    {cta_buttons()}
    {extra}
  </div>
</section>"""

def breadcrumbs(R, trail):
    parts = [f'<a href="{R}index.html">Home</a>'] + [f'<a href="{R}{h}">{l}</a>' if h else f'<span aria-current="page">{l}</span>' for l, h in trail]
    return f'<nav class="crumbs wrap" aria-label="Breadcrumb">{" <span aria-hidden=\"true\">/</span> ".join(parts)}</nav>'


# ---------- pages ----------
FILM_SCRIPT = [
    "Need a cleaner you can actually reach?",
    "Spring Cleaning Services is owner-run home and office cleaning across metro Atlanta.",
    "Tell us about your home, and your estimate is ready in about sixty seconds.",
    "For example, a three-bedroom, two-bathroom home cleaned every two weeks is two hundred dollars a visit.",
    "We are insured, the team is background-checked, there are no contracts, and if we miss anything, the re-clean is free.",
    "Get your estimate, and send it straight to Cassius and Jarlene by text.",
]

def film_section():
    lines = "".join(f"<p>{e(x)}</p>" for x in FILM_SCRIPT)
    return f"""<section class="sec" id="how-it-works" aria-labelledby="film-h">
  <div class="wrap film">
    <div class="film-frame reveal" data-film>
      <video preload="none" playsinline poster="assets/video/how-it-works-poster.jpg" width="1920" height="1080" aria-label="How Spring Cleaning Services works, a 41-second video">
        <source src="assets/video/how-it-works.mp4" type="video/mp4">
      </video>
      <button class="film-play" type="button" data-film-play><span class="pill"><span class="dot">{icon("play",26)}</span><span>Watch: how it works (41 s)</span></span></button>
    </div>
    <div class="sec-head film-copy reveal">
      <p class="eyebrow">How it works</p>
      <h2 id="film-h">From your home's details to a price, then a text to the owners</h2>
      <p>Captions are on the video, so it works with the sound off. The price shown is an example for a typical 3-bedroom, 2-bathroom home.</p>
      <details class="film-transcript"><summary>Read the transcript</summary>{lines}</details>
    </div>
  </div>
</section>"""

def home():
    R = ""
    chips = "".join(f'<li>{icon(i,18)}<span>{t}</span></li>' for i, t in (("shield", "Insured"), ("people", "Owner-run"), ("refresh", "Free re-clean")))
    stats = """<div class="wrap stats reveal">
  <div><strong data-count>10+</strong><span>years cleaning Atlanta homes and offices</span></div>
  <div><strong data-count>2</strong><span>owners who answer your texts themselves</span></div>
  <div><strong>Free</strong><span>re-clean: tell us within 24 hours and we come back</span></div>
  <div><strong>$0</strong><span>sign-up: no contracts and no membership fees</span></div>
</div>"""
    body = f"""<section class="hero" aria-labelledby="hero-h">
  <div class="wrap hero-in">
    <div class="hero-copy">
      <p class="eyebrow">{icon("pin",18)} Serving Metro Atlanta</p>
      <h1 id="hero-h" class="mt"><span class="mt-ghost" aria-hidden="true">A cleaner home, with the owners just a text away.</span><span class="mt-fill">A cleaner home, with the owners just a text away.</span><span class="mt-edge" aria-hidden="true"></span></h1>
      <p class="lead">For more than 10 years, Cassius and Jarlene have cleaned homes and offices across metro Atlanta. See your estimate in 60 seconds, then send it straight to them. No call center, no membership, and a free re-clean if we miss anything.</p>
      {cta_buttons()}
      <ul class="chips">{chips}</ul>
    </div>
    <div class="hero-visual">{owners_visual(R, hero=True)}
      <div class="hero-float"><span>Every 2 weeks, 3 bed / 2 bath</span><strong data-plan="biweekly">${PLAN["biweekly"]}</strong><span>a visit</span></div>
    </div>
  </div>
</section>

<section class="strip" data-strip hidden aria-label="Photos of our work">
  <p class="strip-note" data-strip-note hidden>Example photos. Our own work photos are coming soon.</p>
  <div class="strip-viewport"><ul class="strip-track" data-strip-track></ul></div>
  <button class="strip-toggle" type="button" data-strip-toggle aria-pressed="false">{icon("pause",18)}<span>Pause photos</span></button>
</section>

<section class="sec" id="services" aria-labelledby="svc-h">
  <div class="wrap">
    <div class="sec-head reveal">
      <p class="eyebrow">What we clean</p>
      <h2 id="svc-h">Four services, priced in the open</h2>
      <p>Starting prices match the estimate tool, so the number you see is the number we work from.</p>
    </div>
    <div class="cards cards-4">{service_cards(R)}</div>
  </div>
</section>

{stats}

{film_section()}

{reviews_section(R)}

<section class="sec sec-tint" id="why" aria-labelledby="why-h">
  <div class="wrap">
    <div class="sec-head reveal">
      <p class="eyebrow">Why Spring Cleaning</p>
      <h2 id="why-h">Small enough to know your home. Experienced enough to get it right.</h2>
    </div>
    <div class="whys">{why_blocks()}</div>
  </div>
</section>

<section class="sec" id="owners" aria-labelledby="owners-h">
  <div class="wrap owners reveal">
    {owners_visual(R, "owners-visual owners-visual-sm")}
    <div>
      <p class="eyebrow">Meet the owners</p>
      <h2 id="owners-h">Meet Cassius &amp; Jarlene</h2>
      <div data-owners-story>{"".join(f"<p>{e(p)}</p>" for p in S["owners"]["story"])}</div>
      <blockquote class="pull" data-owners-quote hidden><p></p><cite>Cassius &amp; Jarlene</cite></blockquote>
      <div class="btns"><a class="btn btn-primary" href="#estimate" data-open-estimate data-event="estimate_start">Get my estimate</a><a class="btn btn-ghost" href="about.html">About us</a></div>
    </div>
  </div>
</section>

{plans_section()}

{pollen_section()}

{areas_section(R)}

<section class="sec sec-tint" id="faq" aria-labelledby="faq-h">
  <div class="wrap wrap-narrow">
    <div class="sec-head reveal"><p class="eyebrow">Questions</p><h2 id="faq-h">Questions we hear most</h2></div>
    {faq_items()}
    <p class="center"><a class="link-arrow" href="faq.html">All questions {icon("arrow",18)}</a></p>
  </div>
</section>

{business_section(R)}

{closing_cta()}"""
    return body

def about():
    R = ""
    steps = [("Get your estimate", "Use the estimate tool. It takes under a minute."),
             ("We confirm by text", "We confirm your price and a day that suits you."),
             ("Come home to clean", "Anything missed? Text us within 24 hours and we come back.")]
    st = "".join(f'<li class="reveal"><span class="num">{i+1}</span><h3>{t}</h3><p>{d}</p></li>' for i, (t, d) in enumerate(steps))
    promise = ["Text 678-334-9143 within 24 hours of your clean, with a photo if you can.",
               "We agree a time to come back, usually within two working days.",
               "We re-clean the area you named, at no charge."]
    pr = "".join(f"<li>{p}</li>" for p in promise)
    return f"""{breadcrumbs(R, [("About", None)])}
<section class="phero">
  <div class="wrap owners owners-hero">
    {owners_visual(R, hero=True)}
    <div>
      <p class="eyebrow">About us</p>
      <h1>Meet Cassius &amp; Jarlene</h1>
      <div class="lead-block" data-owners-story>{"".join(f"<p>{e(p)}</p>" for p in S["owners"]["story"])}</div>
      <blockquote class="pull" data-owners-quote hidden><p></p><cite>Cassius &amp; Jarlene</cite></blockquote>
      {cta_buttons()}
    </div>
  </div>
</section>
<section class="sec sec-tint" aria-labelledby="how-h">
  <div class="wrap">
    <div class="sec-head reveal"><p class="eyebrow">How it works</p><h2 id="how-h">Three steps to a clean home</h2></div>
    <ol class="steps">{st}</ol>
  </div>
</section>
<section class="sec" aria-labelledby="why-h">
  <div class="wrap">
    <div class="sec-head reveal"><p class="eyebrow">What you can count on</p><h2 id="why-h">Why families and offices choose us</h2></div>
    <div class="whys">{why_blocks()}</div>
  </div>
</section>
<section class="sec sec-tint" aria-labelledby="promise-h">
  <div class="wrap wrap-narrow reveal">
    <p class="eyebrow">Our re-clean promise</p>
    <h2 id="promise-h">If we miss something, we come back</h2>
    <ol class="promise">{pr}</ol>
  </div>
</section>
{closing_cta()}"""

SERVICE_PAGES = {
    "recurring": {
        "file": "services/recurring.html", "slug": "recurring",
        "title": "Recurring House Cleaning in Atlanta | Spring Cleaning Services",
        "desc": f"Weekly, every-2-weeks or monthly house cleaning in metro Atlanta from ${FROM['regular']} a visit. Owner-run, insured, no contracts. See your price in 60 seconds.",
        "h1": "Recurring house cleaning",
        "lead": "A clean home on a schedule that suits you, weekly, every 2 weeks or monthly, run by the owners themselves. The more often we come, the less each visit costs.",
        "type": "regular", "freq": "biweekly",
        "points": ["Weekly visits save 20%, every 2 weeks saves 15%, and monthly saves 10%",
                   "We keep notes on what matters in your home, so each visit starts where the last one finished",
                   "We bring our own supplies and equipment; tell us if you'd like us to use your products",
                   "No contracts and no membership fees: change or pause by text"],
    },
    "deep": {
        "file": "services/deep-cleaning.html", "slug": "deep",
        "title": "Deep Cleaning in Atlanta | Spring Cleaning Services",
        "desc": f"Deep house cleaning in metro Atlanta from ${FROM['deep']}. Everything in a regular clean plus extra detail. Owner-run, insured, free re-clean.",
        "h1": "Deep cleaning",
        "lead": "Everything in a regular clean, plus the detail a home builds up over months. A good first clean with us, or a spring reset before pollen season.",
        "type": "deep", "freq": "once",
        "points": ["Everything in a regular clean, plus extra detail",
                   "Add inside the oven ($35), inside the fridge ($35), inside windows ($45) or a pollen detail ($40)",
                   "We bring our own supplies and equipment",
                   "Free re-clean if you tell us within 24 hours that we missed something"],
    },
    "move": {
        "file": "services/move-in-move-out.html", "slug": "move",
        "title": "Move-In and Move-Out Cleaning in Atlanta | Spring Cleaning Services",
        "desc": f"Move-in and move-out cleaning in metro Atlanta from ${FROM['move']}. Price confirmed before we start, nothing charged until you agree.",
        "h1": "Move-in / move-out cleaning",
        "lead": "Hand over the keys, or move into a home that is ready for you. We confirm the price with you before we start, and nothing is charged until you agree.",
        "type": "move", "freq": "once",
        "points": ["Everything in a regular clean, plus extra detail",
                   "Add inside the oven, fridge or windows, the parts most often left behind",
                   "We bring our own supplies and equipment",
                   "Free re-clean if you tell us within 24 hours that we missed something"],
    },
}

def service_page(key):
    sp = SERVICE_PAGES[key]
    R = "../"
    pts = "".join(f"<li>{icon('check',20)}<span>{e(p)}</span></li>" for p in sp["points"])
    others = "".join(
        f'<a class="other" href="{R}{s["url"]}">{e(s["title"])} {icon("arrow",18)}</a>' for s in S["services"] if s["id"] != key)
    from_line = (f'<p class="from-big">From <strong data-from="{sp["type"]}">${FROM[sp["type"]]}</strong>'
                 f'{" a visit" if sp["type"] == "regular" else ""}</p>')
    plans = plans_section() if key == "recurring" else ""
    pollen = pollen_section() if key == "deep" else ""
    return f"""{breadcrumbs(R, [("Services", None), (sp["h1"].capitalize(), None)])}
<section class="phero">
  <div class="wrap phero-in">
    <p class="eyebrow">Serving metro Atlanta</p>
    <h1>{e(sp["h1"])}</h1>
    <p class="lead">{e(sp["lead"])}</p>
    {from_line}
    <div class="btns"><a class="btn btn-primary btn-lg" href="#estimate" data-open-estimate data-type="{sp["type"]}" data-freq="{sp["freq"]}" data-event="estimate_start">Get my estimate</a><a class="btn btn-ghost btn-lg" href="tel:{TEL}" data-event="call_click">{icon("phone",20)} Call {PHONE}</a></div>
  </div>
</section>
<section class="sec sec-tint" aria-labelledby="inc-h">
  <div class="wrap two-col reveal">
    <div>
      <h2 id="inc-h">What you get</h2>
      <ul class="ticks ticks-lg">{pts}</ul>
    </div>
    <aside class="note-card">
      <h3>Not included</h3>
      <p data-not-included>{e(S["notIncluded"])}</p>
      <h3>How pricing works</h3>
      <p>Your estimate uses your bedrooms, bathrooms, home size and extras. We confirm the final price before your first clean.</p>
    </aside>
  </div>
</section>
{plans}{pollen}
<section class="sec" aria-labelledby="other-h">
  <div class="wrap">
    <h2 id="other-h" class="h3">Other services</h2>
    <div class="others">{others}</div>
  </div>
</section>
{closing_cta()}"""

def commercial():
    R = "../"
    pts = ["Evenings and weekends, so your team walks into a clean space",
           "Restrooms and break rooms", "Floors and trash", "Suite move-in and move-out cleans",
           "One owner you can text when something needs attention"]
    li = "".join(f"<li>{icon('check',20)}<span>{p}</span></li>" for p in pts)
    kinds = "".join(f"<li>{k}</li>" for k in ["Offices", "Shops", "Studios", "Clinics", "Churches"])
    return f"""{breadcrumbs(R, [("Services", None), ("Office cleaning", None)])}
<section class="phero">
  <div class="wrap phero-in">
    <p class="eyebrow">For businesses in metro Atlanta</p>
    <h1>Office and commercial cleaning</h1>
    <p class="lead">After-hours cleaning on a set schedule for offices, shops, studios, clinics and churches, with one owner you can text when something needs attention.</p>
    <div class="btns"><a class="btn btn-primary btn-lg" href="#office-quote">Get an office quote</a><a class="btn btn-ghost btn-lg" href="tel:{TEL}" data-event="call_click">{icon("phone",20)} Call {PHONE}</a></div>
    <ul class="kinds kinds-dark">{kinds}</ul>
  </div>
</section>
<section class="sec sec-tint" aria-labelledby="biz-inc">
  <div class="wrap two-col">
    <div class="reveal">
      <h2 id="biz-inc">What we take care of</h2>
      <ul class="ticks ticks-lg">{li}</ul>
      <p>Every space is different, so office cleaning is priced for your space and schedule. Send the short form and we'll reply by text.</p>
    </div>
    <form class="card office-form" id="office-quote" data-office-form novalidate aria-labelledby="oq-h">
      <h2 id="oq-h" class="h3">Get an office quote</h2>
      <div class="field"><label for="o-biz">Business name</label><input id="o-biz" name="business" autocomplete="organization" required aria-describedby="o-biz-err"><p class="err" id="o-biz-err" hidden>Enter your business name.</p></div>
      <div class="field"><label for="o-name">Your name</label><input id="o-name" name="name" autocomplete="name" required aria-describedby="o-name-err"><p class="err" id="o-name-err" hidden>Enter your name.</p></div>
      <div class="field"><label for="o-phone">Mobile number</label><input id="o-phone" name="mobile" type="tel" autocomplete="tel" required aria-describedby="o-phone-err"><p class="err" id="o-phone-err" hidden>Enter a 10-digit mobile number, like 678-555-0123.</p></div>
      <div class="field-row">
        <div class="field"><label for="o-size">Size</label><select id="o-size" name="size">{opt([(x, x) for x in ["Under 2,000 sq ft", "2,000–5,000 sq ft", "Over 5,000 sq ft"]])}</select></div>
        <div class="field"><label for="o-freq">How often</label><select id="o-freq" name="frequency">{opt([(x, x) for x in ["Weekly", "2–3 times a week", "Daily", "One-time"]])}</select></div>
      </div>
      <div class="field"><label for="o-zip">ZIP code</label><input id="o-zip" name="zip" inputmode="numeric" maxlength="5" autocomplete="postal-code" required aria-describedby="o-zip-err"><p class="err" id="o-zip-err" hidden>Enter your 5-digit ZIP code.</p></div>
      <div class="hp" aria-hidden="true"><label for="o-company">Company website</label><input id="o-company" name="company_website" tabindex="-1" autocomplete="off"></div>
      <label class="opt opt-check opt-wide"><input type="checkbox" name="consent" id="o-consent" required aria-describedby="o-consent-err"><span>Cassius or Jarlene may text or call me about this request</span></label>
      <p class="err" id="o-consent-err" hidden>Tick the box so we can reply to you.</p>
      <button class="btn btn-primary btn-block" type="submit">Send my office request</button>
      <div class="est-result" data-office-result aria-live="polite"></div>
    </form>
  </div>
</section>
{closing_cta()}"""

def areas_page():
    R = ""
    return f"""{breadcrumbs(R, [("Service areas", None)])}
{page_hero("Service areas", "House and office cleaning across metro Atlanta", "Cassius and Jarlene's team cleans homes and offices across Atlanta and metro Atlanta. Check your ZIP code below. If you're just outside, text us and we'll confirm.")}
{areas_section(R, full=True)}
{closing_cta()}"""

def faq_page():
    R = ""
    return f"""{breadcrumbs(R, [("FAQ", None)])}
{page_hero("Questions", "Frequently asked questions", "Prices, what's included, our re-clean promise and how booking works. Can't find your answer? Text " + PHONE + ".")}
<section class="sec sec-tint" aria-labelledby="qa-h">
  <div class="wrap wrap-narrow"><h2 id="qa-h" class="sr-only">Questions and answers</h2>{faq_items()}</div>
</section>
{closing_cta()}"""

def privacy():
    return f"""{breadcrumbs("", [("Privacy", None)])}
<section class="sec legal">
  <div class="wrap wrap-narrow">
    <h1>Privacy</h1>
    <p class="fine">Last updated {datetime.date.today().strftime("%B %-d, %Y")}</p>
    <p><strong>In short: we use the details you send only to reply to your request. We never sell or share them.</strong></p>
    <h2>What we collect</h2>
    <p>When you send an estimate or office request, we receive what you type: your first name, mobile number, email if you add one, ZIP code, details about your home or business, your preferred day and any notes. The estimate tool itself works in your browser and sends nothing until you press send.</p>
    <h2>How we use it</h2>
    <p>Cassius or Jarlene use your details to reply by text or call about your request, to confirm your price and schedule, and to keep notes about your home so each visit starts where the last one finished.</p>
    <h2>Who else sees it</h2>
    <p>Requests sent through this site are delivered to us by a form service, which passes them on to our inbox. If you choose "send by text", your message goes through your own phone carrier. We do not sell, rent or share your details with anyone for marketing.</p>
    <h2>Cookies and tracking</h2>
    <p>This site does not use advertising or third-party tracking cookies. Fonts are loaded from Google Fonts, which receives your device's IP address to deliver them.</p>
    <h2>Your choices</h2>
    <p>Text or call {PHONE} to ask what we hold about you, or to have it corrected or deleted. Reply STOP to any text from us and we will not text you again.</p>
  </div>
</section>"""

def terms():
    return f"""{breadcrumbs("", [("Terms", None)])}
<section class="sec legal">
  <div class="wrap wrap-narrow">
    <h1>Terms</h1>
    <p class="fine">Last updated {datetime.date.today().strftime("%B %-d, %Y")}</p>
    <h2>Estimates</h2>
    <p>Online estimates are for a home in normal condition with regular access. We confirm the final price with you before your first clean, and nothing is charged until you agree. Your first clean, or a clean more than a month after a professional clean, is priced higher because it takes longer.</p>
    <h2>No contracts</h2>
    <p>There are no contracts, membership fees or sign-up fees. Recurring discounts apply while you keep a weekly, every-2-weeks or monthly schedule. You can change or pause your schedule by text.</p>
    <h2>What's included</h2>
    <p>We bring our own supplies and equipment unless you ask us to use yours. Not included: <span data-not-included>{e(S["notIncluded"])}</span></p>
    <h2>Re-clean promise</h2>
    <p>If we miss something, text {PHONE} within 24 hours of your clean, with a photo if you can. We agree a time to come back, usually within two working days, and re-clean the area you named at no charge.</p>
    <h2>Changes to a booking</h2>
    <p>If you need to move or cancel a clean, text us as early as you can so we can offer the time to another family.</p>
    <h2>Insurance</h2>
    <p>Spring Cleaning Services is insured, and our team is background-checked.</p>
  </div>
</section>"""

def photo_guide():
    """A private checklist for the owners (noindex, not in the menu or sitemap)."""
    def ticks(items):
        return '<ul class="ticks">' + "".join(f"<li>{icon('check',18)}<span>{t}</span></li>" for t in items) + "</ul>"
    def slot(n, title, where, img, w, h, items, alt):
        return f"""<article class="card pg-slot">
  <div class="pg-img"><img src="{img}" width="{w}" height="{h}" loading="lazy" decoding="async" alt="{e(alt)}"><span class="ex-badge">Example photo</span></div>
  <div class="card-body">
    <p class="eyebrow">Photo {n}</p>
    <h2>{title}</h2>
    <p class="fine">Where it goes: {where}</p>
    {ticks(items)}
  </div>
</article>"""
    svc = [("Recurring cleaning", "you or your team cleaning a living room or kitchen", "assets/examples/recurring.webp"),
           ("Deep cleaning", "a close-up of detail work: a shower, an oven, baseboards", "assets/examples/deep.webp"),
           ("Move-in / move-out", "an empty, finished room or kitchen, ready for the new owners", "assets/examples/move.webp"),
           ("Office and commercial", "an office, shop or studio you clean, after hours", "assets/examples/commercial.webp")]
    svc_html = "".join(f"""<figure class="pg-mini"><div class="pg-img"><img src="{f}" width="640" height="420" loading="lazy" decoding="async" alt=""><span class="ex-badge">Example photo</span></div>
  <figcaption><strong>{t}</strong><span>{d}</span></figcaption></figure>""" for t, d, f in svc)
    work = "".join(f'<li><img src="{w["file"]}" width="640" height="480" loading="lazy" decoding="async" alt="{e(w["alt"])}"></li>'
                   for w in (EX or {}).get("work", [])[:4])
    return f"""<section class="phero">
  <div class="wrap phero-in">
    <p class="eyebrow">For Cassius &amp; Jarlene</p>
    <h1>The photos your website needs</h1>
    <p class="lead">Your website shows labelled example photos for now. Each photo you send replaces one of them, so visitors see your real team and your real work. This page shows what to take for each spot.</p>
  </div>
</section>

<section class="sec">
  <div class="wrap wrap-narrow pg">
    {slot(1, "The two of you together", "the top of the home page and the About page", "assets/examples/team.webp", 960, 1200, [
        "Both of you, side by side, in your work uniforms or matching shirts.",
        "Daylight: face a window, or stand outside in the shade. No flash.",
        "Smile and look at the camera. A tidy room, a client's front door or your van behind you works well.",
        "Hold the phone upright, at chest height, and take ten or more. Send your three favorites.",
      ], "Example photo: a cleaning team in matching uniforms in a bright living room")}

    <article class="card pg-slot pg-wide">
      <div class="card-body">
        <p class="eyebrow">Photos 2 to 5</p>
        <h2>One photo for each service</h2>
        <p class="fine">Where they go: the four service cards on the home page</p>
        <div class="pg-grid">{svc_html}</div>
        {ticks([
          "Hold the phone sideways (landscape).",
          "Tidy the shot first, and turn on the room lights.",
          "Leave out clients' faces, house numbers, mail and family photos.",
        ])}
      </div>
    </article>

    <article class="card pg-slot pg-wide">
      <div class="card-body">
        <p class="eyebrow">Photos 6 and up</p>
        <h2>Your finished work</h2>
        <p class="fine">Where they go: the moving photo strip on the home page</p>
        <ul class="pg-work">{work}</ul>
        {ticks([
          "Finished kitchens, bathrooms and living rooms, six to ten photos.",
          "Before-and-after pairs are best: take both from the same spot.",
          "Ask the client first, and leave out anything personal.",
          "Hold the phone sideways (landscape).",
        ])}
      </div>
    </article>

    <article class="card pg-slot pg-wide">
      <div class="card-body">
        <p class="eyebrow">Also needed</p>
        <h2>Your Google review links</h2>
        <p>These turn on the reviews section and the "Leave a review" button.</p>
        <ol class="pg-steps">
          <li>On your phone, open Google Maps or Google Search, signed in to the account that manages your business.</li>
          <li>Open your business profile and tap <strong>Ask for reviews</strong>. Copy that link.</li>
          <li>Also copy the link to your reviews page (search for your business name and tap <strong>Reviews</strong>, then <strong>Share</strong>).</li>
        </ol>
      </div>
    </article>

    <div class="pg-send">
      <h2>How to send them</h2>
      <p>Send the original photos from your phone's gallery to Andrew. Screenshots and photos sent through Facebook come out blurry, so please avoid those. If your phone asks, choose <strong>Actual size</strong>.</p>
    </div>
  </div>
</section>"""

def notfound():
    return f"""<section class="sec nf">
  <div class="wrap wrap-narrow center">
    <p class="eyebrow">Page not found</p>
    <h1>We couldn't find that page</h1>
    <p class="lead">The page may have moved. You can still see your price in 60 seconds, or text the owners directly.</p>
    {cta_buttons()}
    <p><a class="link-arrow" href="{BASE}index.html">Back to the home page {icon("arrow",18)}</a></p>
  </div>
</section>"""


PAGES = [
    dict(path="index.html", slug="home", active="home",
         title="Spring Cleaning Services | Owner-Run House Cleaning in Atlanta",
         desc="Owner-run house and office cleaning across metro Atlanta for 10+ years. See your price in 60 seconds, then text it to Cassius & Jarlene. Insured, no contracts.",
         body=home),
    dict(path="about.html", slug="about", active="about",
         title="Meet Cassius & Jarlene | Spring Cleaning Services, Atlanta",
         desc="Spring Cleaning Services is owned and run by Cassius & Jarlene, cleaning metro Atlanta homes and offices for more than 10 years. Your texts reach them directly.",
         body=about),
    dict(path="services/recurring.html", slug="recurring", active="recurring", R="../",
         title=SERVICE_PAGES["recurring"]["title"], desc=SERVICE_PAGES["recurring"]["desc"], body=lambda: service_page("recurring")),
    dict(path="services/deep-cleaning.html", slug="deep", active="deep", R="../",
         title=SERVICE_PAGES["deep"]["title"], desc=SERVICE_PAGES["deep"]["desc"], body=lambda: service_page("deep")),
    dict(path="services/move-in-move-out.html", slug="move", active="move", R="../",
         title=SERVICE_PAGES["move"]["title"], desc=SERVICE_PAGES["move"]["desc"], body=lambda: service_page("move")),
    dict(path="services/commercial.html", slug="commercial", active="commercial", R="../",
         title="Office & Commercial Cleaning in Atlanta | Spring Cleaning Services",
         desc="After-hours cleaning for offices, shops, studios, clinics and churches in metro Atlanta. Evenings and weekends, with an owner you can text.",
         body=commercial),
    dict(path="service-areas.html", slug="areas", active="areas",
         title="Service Areas: Metro Atlanta | Spring Cleaning Services",
         desc="Spring Cleaning Services cleans homes and offices across Atlanta and metro Atlanta. Check your ZIP code in seconds or text us to confirm.",
         body=areas_page),
    dict(path="faq.html", slug="faq", active="faq",
         title="House Cleaning FAQ | Spring Cleaning Services, Atlanta",
         desc="Answers on pricing, first cleans, contracts, supplies, what's included and our free re-clean promise. Spring Cleaning Services, metro Atlanta.",
         body=faq_page),
    dict(path="privacy.html", slug="privacy", active=None,
         title="Privacy | Spring Cleaning Services",
         desc="How Spring Cleaning Services uses the details you send: only to reply to your request. We never sell or share them.",
         body=privacy),
    dict(path="terms.html", slug="terms", active=None,
         title="Terms | Spring Cleaning Services",
         desc="Estimates, no-contract scheduling, what's included and our 24-hour re-clean promise at Spring Cleaning Services, Atlanta.",
         body=terms),
    dict(path="photo-guide.html", slug="guide", active=None, noindex=True,
         title="Photo guide for the owners | Spring Cleaning Services",
         desc="What to photograph for the Spring Cleaning Services website: the team photo, one photo per service, finished work and the Google review links.",
         body=photo_guide),
    dict(path="404.html", slug="nf", active=None, abs=BASE, noindex=True,
         title="Page not found | Spring Cleaning Services",
         desc="This page could not be found. Get your Spring Cleaning Services estimate in 60 seconds or text the owners.",
         body=notfound),
]

def main():
    for p in PAGES:
        out = page_html(p, p["body"]())
        fp = os.path.join(ROOT, p["path"])
        os.makedirs(os.path.dirname(fp), exist_ok=True)
        open(fp, "w", encoding="utf-8").write(out)
    today = datetime.date.today().isoformat()
    urls = "".join(
        f"  <url><loc>{SITE_URL if p['path']=='index.html' else SITE_URL + p['path']}</loc><lastmod>{today}</lastmod></url>\n"
        for p in PAGES if not p.get("noindex"))
    open(os.path.join(ROOT, "sitemap.xml"), "w").write(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n')
    open(os.path.join(ROOT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\n\nSitemap: {SITE_URL}sitemap.xml\n")
    print("Built", len(PAGES), "pages. From prices:", FROM, "Plans (3 bed/2 bath):", PLAN)

if __name__ == "__main__":
    main()
