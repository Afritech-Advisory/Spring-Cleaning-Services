## Spring Cleaning Services: multi-page static site

Rebuilds the Spring Cleaning Services (Atlanta) site as 11 static pages. The content, prices, estimate logic and owners' story come from the v2 site. The page structure follows the reference site's layout only: none of its words, images, colours or badges are used.

**Who it's for:** busy Atlanta families and small offices.
**What they get:** a price they can see before they book, from two owners who answer their own texts.
**Why believe it:** 10+ years, insured, background-checked team, no contracts, free re-clean.
**One action:** get your estimate, then send it to the owners.

### What's in it
- Pages: home, About (Meet Cassius & Jarlene), 4 service pages, Service Areas, FAQ, Privacy, Terms, 404.
- The homepage follows the 15-section order in the brief, with a top bar, sticky header, phone hamburger menu and a fixed Estimate / Call / Text bar on phones.
- **Estimate panel** (`#estimate`): one slide-in panel behind every "Get my estimate" button, in 3 steps (Your home, Your details, Send). The live price stays visible on every step. It has a focus trap, closes with Esc and fills the screen on phones.
- **Sending:** posts to Web3Forms (or Formspree) when a key is set in `data/site.json`. Success shows only on a 200 response. On a failure, a honeypot hit, or no key set, the panel offers "Tap to send by text" (a prefilled SMS) plus a Copy button. It never claims a request was sent when it wasn't.
- **One data file:** `data/site.json` holds prices, services, areas, FAQs, hours, email, social and review links, the form key, and the owners' photo and quote. Anything left empty stays hidden.
- Search: a unique title and description on every page, Open Graph tags, HouseCleaning JSON-LD built from site.json, plus `sitemap.xml` and `robots.txt`.
- Analytics hooks only (`data-event`: estimate_start, estimate_complete, call_click, text_click, form_sent). No third-party tracking.

### Checks
- **Playwright: 928 passed, 0 failed** (`tests/run.mjs`). Every page at 1280, 768, 390 and 320px shows zero console errors and no horizontal overflow. The mobile menu opens and closes, and every visible estimate button opens the panel.
- Estimate: 3 bed / 2 bath / every 2 weeks = **$200**, first clean = **$280**. The "from" prices of $120, $225 and $265 match the tool. The plans show weekly $190, every 2 weeks $200 and monthly $210.
- Validation: every required field shows its own message when missing. The honeypot blocks the request (0 calls to the form service). A 500 response, a network error and a missing key all fall back to SMS. A 200 from Web3Forms or Formspree shows success.
- **Lighthouse (mobile):** Accessibility 100 and Best Practices 100 on every page. SEO 100 on every page except 404, which scores 63 because it is noindex by design. **Performance 98–99** (measured on a local server).
- Banned-word search (the six terms listed in the brief): **0 matches** in any site file.

### Motion (Afritech motion system, Spring's own look)
- `brand.md` and `MOTION.md` were written with the brand-intake method in Spring's colours (steel blue, pollen gold), with Montserrat and Inter. `CLAUDE.md` now carries the read-first rule. The owners' feeling words and reference frames are marked ASK ME.
- **House motion:** entrances rise 24 px over 0.7 s with ease-out cubic, cards stagger by 0.1 s, and real numbers (10+, 2, plan and "from" prices) count up and stop exactly on their value.
- **Effect 09, masked type:** the hero headline fills inside its letters, with a gold edge marker. The lead line then rises through a mask, and the owners' picture pushes in 5%.
- **Effect 01, button to panel:** the "Get my estimate" button you press grows into the estimate panel, then shrinks back into it when the panel closes. The live price counts to each new value.
- **Effect 07, spring stack:** the three plan cards fan out of a stack on springs. "Every 2 weeks" is the least damped and settles last, over a dashed ghost of its resting place.
- **8-second loop for the owners' socials:** `motion/estimate-loop.html` (one clock, `window.seek()`, `?render`), exported to `estimate-loop.mp4` (1080×1350, 30 fps, 240 frames) and `estimate-loop.gif` (loops forever). Frame 0 and frame 8 are pixel-identical.
- With prefers-reduced-motion, everything shows in its final state at once (tested).
- Lighthouse after motion: Performance 98–99, Accessibility, Best Practices and SEO 100, CLS 0.001.

<img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/motion/estimate-loop.gif?raw=true" width="300">

### Waiting for the owners (all in `data/site.json`; nothing below shows on the live page until it's set)
- [ ] **Real prices.** Confirm base 95, +30 per bedroom, +25 per bathroom, the multipliers, discounts and extras.
- [ ] **Estimate rules to confirm.** Extras are added after the frequency discount (they are not discounted), and the first clean is core × 1.2 + extras with no frequency discount. These reproduce $200 and $280, but the v2 script wasn't available to check against.
- [ ] **Confirmed ZIPs and cities.** The checker currently accepts 300xx–303xx, and the city list stays hidden while empty.
- [ ] **Clinics and churches.** They're listed under "For businesses" per the brief, but v2 only names offices, shops and studios. Please confirm.
- [ ] **Hours**
- [ ] **Email**
- [ ] **Social links**
- [ ] **Google review links.** The profile link turns on "What our clients say", and the write-review link becomes the review button's destination. Until then the button opens a text to the owners asking for the link.
- [ ] **Work photos** for the photo strip (WebP, 640×480, placed in `assets/work/`)
- [ ] **Service photos** (four cards). They show icons until then.
- [ ] **New team photo** of Cassius & Jarlene (WebP, 960×1200). A branded illustration stands in until then.
- [ ] **The owners' own quote**
- [ ] **Form endpoint key** (Web3Forms access key)
- [ ] **The nine FAQ wordings from v2.** The nine shown are drafted only from facts stated on v2, and need swapping for the exact v2 questions.
- [ ] **Motion:** 3 to 5 reference frames of motion they like, and their "feeling" words (MOTION.md ASK ME).
- [ ] **Final domain.** Then update `site.siteUrl` and `site.basePath` and run `python3 tools/build.py`.

### Screenshots (390px and 1280px)
**index**

<img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/index-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/index-1280.png?raw=true" width="520">

**about**

<img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/about-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/about-1280.png?raw=true" width="520">

**services-recurring**

<img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-recurring-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-recurring-1280.png?raw=true" width="520">

**services-deep-cleaning**

<img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-deep-cleaning-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-deep-cleaning-1280.png?raw=true" width="520">

**services-move-in-move-out**

<img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-move-in-move-out-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-move-in-move-out-1280.png?raw=true" width="520">

**services-commercial**

<img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-commercial-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-commercial-1280.png?raw=true" width="520">

**service-areas**

<img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/service-areas-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/service-areas-1280.png?raw=true" width="520">

**faq**

<img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/faq-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/faq-1280.png?raw=true" width="520">

**privacy**

<img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/privacy-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/privacy-1280.png?raw=true" width="520">

**terms**

<img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/terms-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/terms-1280.png?raw=true" width="520">

**404**

<img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/404-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/404-1280.png?raw=true" width="520">

**estimate-panel**

<img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/estimate-panel-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/estimate-panel-1280.png?raw=true" width="520">


🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012b8CcaCLzJq9XdnURLVbdu
