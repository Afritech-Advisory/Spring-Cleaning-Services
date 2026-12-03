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
- **Playwright: 874 passed, 0 failed** (`tests/run.mjs`). Every page at 1280, 768, 390 and 320px shows zero console errors and no horizontal overflow. The mobile menu opens and closes, and every visible estimate button opens the panel.
- Estimate: 3 bed / 2 bath / every 2 weeks = **$200**, first clean = **$280**. The "from" prices of $120, $225 and $265 match the tool. The plans show weekly $190, every 2 weeks $200 and monthly $210.
- Validation: every required field shows its own message when missing. The honeypot blocks the request (0 calls to the form service). A 500 response, a network error and a missing key all fall back to SMS. A 200 from Web3Forms or Formspree shows success.
- **Lighthouse (mobile):** Accessibility 100 and Best Practices 100 on every page. SEO 100 on every page except 404, which scores 63 because it is noindex by design. **Performance 98–99** (measured on a local server).
- Banned-word search ("Top & Shine", "topnshine", "Bianca", "Nextdoor", "New Jersey", "Zharc"): **0 matches** in any site file.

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
- [ ] **Final domain.** Then update `site.siteUrl` and `site.basePath` and run `python3 tools/build.py`.

### Screenshots (390px and 1280px)
**index**

<img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/index-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/index-1280.png?raw=true" width="520">

**about**

<img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/about-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/about-1280.png?raw=true" width="520">

**services-recurring**

<img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-recurring-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-recurring-1280.png?raw=true" width="520">

**services-deep-cleaning**

<img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-deep-cleaning-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-deep-cleaning-1280.png?raw=true" width="520">

**services-move-in-move-out**

<img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-move-in-move-out-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-move-in-move-out-1280.png?raw=true" width="520">

**services-commercial**

<img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-commercial-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-commercial-1280.png?raw=true" width="520">

**service-areas**

<img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/service-areas-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/service-areas-1280.png?raw=true" width="520">

**faq**

<img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/faq-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/faq-1280.png?raw=true" width="520">

**privacy**

<img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/privacy-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/privacy-1280.png?raw=true" width="520">

**terms**

<img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/terms-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/terms-1280.png?raw=true" width="520">

**404**

<img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/404-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/404-1280.png?raw=true" width="520">

**estimate-panel**

<img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/estimate-panel-390.png?raw=true" width="260"> <img src="https://github.com/Afritech-Advisory/spring-cleaning-services/blob/claude/youthful-pascal-hord7l/docs/screenshots/estimate-panel-1280.png?raw=true" width="520">


🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012b8CcaCLzJq9XdnURLVbdu
