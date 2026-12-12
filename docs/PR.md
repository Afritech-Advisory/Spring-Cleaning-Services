## Spring Cleaning Services, revision 3 and 3.1: no rates, free-quote form, new look, bigger on phones

Cassius and Jarlene were not happy with the rates on the site. This revision takes every price off, turns the estimate tool into a free-quote request, removes every stock photo, and moves the site to a warm cream look with serif headlines, glassy cards and round photo frames. For Andrew to check first; nothing goes to the owners from this PR.

**Who it's for:** busy Atlanta families and small offices.
**What they get:** a free quote by text from the two owners, who answer their own texts.
**Why believe it:** 10+ years, insured, background-checked team, no contracts, free re-clean.
**One action:** get a free quote.

### Live preview
- Branch preview (served straight from this branch, not checked from the build machine): https://raw.githack.com/Afritech-Advisory/Spring-Cleaning-Services/claude/youthful-pascal-hord7l/index.html
- The real site, https://afritech-advisory.github.io/Spring-Cleaning-Services/, updates when this is merged.

### 1. No rates
- Removed: the hero estimate card, the "From $" lines on service cards and the services menu, plan prices and % savings (the three plans stay, with "Most popular" on every 2 weeks), "priced in the open" and "Prices in the open", estimate wording in the FAQs and the closing strip, `pricing` in `data/site.json`, and `priceRange` from the JSON-LD. Titles, meta and Open Graph carry no price; the Open Graph image is redrawn without "Estimate in 60 seconds".
- The estimate panel is now **"Your free quote"** (`#quote`): the same home questions (ZIP, type of clean, bedrooms, bathrooms, size, how often, first clean, extras), then contact details, then a review and **"Send my quote request"**. No number at any step. Every opener reads "Get a free quote".
- Sending is unchanged: Web3Forms or Formspree when a key is set. "Sent" shows only on a 200; otherwise it offers a prefilled text to 678-334-9143 plus Copy.
- The old calculator (`assets/js/estimate.js`) and the photo guide page are gone.

### 2. Photos
- Every stock example photo is removed (`assets/examples/`).
- Photo sections read from `assets/owners/` and `assets/work/` and stay hidden, with a clean layout, until files are there: the owners' arch frame, the service-card photos and the photo strip. Without a photo the owners block becomes one centered glass card.
- **`PHOTO-SHOT-LIST.md`**: 14 phone shots for the owners (before and after kitchen, bathroom and living room, an office, the two of them on a job, supplies or van, close details), with tips on daylight, landscape, and no client faces or house numbers.

### 3 and 4. Fonts, colours and shapes
- Headlines in **Cormorant Garamond**; body and buttons in **Montserrat** (Inter dropped). One handwritten accent, **"just a text away."** in Dancing Script, in the home hero only.
- Spring's steel blue #2f5f8a and pollen gold #f2c94c on warm cream #faf5ec, glassy floating cards, arch-shaped photo frames, 26 px corners and generous spacing. Gold is used only as a fill, never as text on cream. All text passes WCAG AA.
- ellsnells.com could not be opened from the build machine (the network blocks it), so the look follows the brief's description of it. None of its words, photos or logo are used.
- `MOTION.md` and `brand.md` are updated to the new look and the no-price rule.

### Video and Reel, re-cut
- 34.5 s (was 41.5 s). The price sentence and the example-price scene are cut. Lines 3 and 5 said "estimate", so they are re-voiced with the same Thalita voice and settings: "Tell us about your home, and Cassius and Jarlene text you a free quote." and "Ask for your free quote, and it goes straight to Cassius and Jarlene by text." Lines 1, 2 and the trust line are the original recordings. Same Mixkit track, -16.7 LUFS.
- New captures of the new site; the price card is replaced by a three-step quote card; the end card reads "Get a free quote", "Call or text 678-334-9143", "Serving metro Atlanta". Captions and the on-page transcript are updated. Spring's own end card, no Afritech branding.
- Social pack: the Reel, plus two 8 s loops (`loop-quote` replaces `loop-price`, which showed $200; `loop-trust` redone). The old `estimate-loop` files are removed.

### 3.1. Bigger on phones (Andrew's option 1D, from the live site on his iPhone)
- Up to 767 px wide: the logo mark goes from 40 to 120 px and the SPRING wordmark to 3x, in a two-row header that scrolls away. Only the Free quote / Call / Text bar stays fixed.
- Text inside cards and boxes goes from 16 to 19 px; card titles, the hero "How it works" card, stats and the menu button (64 px) are bigger to match.
- No overlap and no sideways scroll at 320 px, and the bottom bar doesn't cover content. Desktop, tablet and the footer logo are unchanged.

### Checks
- **Playwright: 1,097 passed, 0 failed** (`node tests/run.mjs`). Every page at 1280, 768, 390 and 320 px: zero console errors and no sideways scroll, menu opens and closes, and the quote panel opens from every visible button and from the phone menu. At 390 and 320: no body text under 16 px and no tap target under 44 px.
- No "$", price, % off or "estimate" in any page's visible text, title, meta, Open Graph or JSON-LD, nor inside the quote panel; `site.json` holds no prices. The one FAQ question "How do I get a price?" answers: by a free quote by text.
- Quote panel: validation, focus trap, Esc, honeypot, and success only on a 200 (Web3Forms and Formspree). A missing key, a 500 and a network error all fall back to the prefilled text with no "$".
- Fonts, cream ground, the one script accent, the video length and the 3.1 phone sizes are checked by the tests too.
- **Lighthouse (mobile), every page:** Accessibility 100, Best Practices 100, SEO 100 (404 scores 63 on SEO because it is noindex on purpose). Performance 96 to 99, measured on a local server.

### Phone screenshots (390 px at 3x, as on an iPhone)
Each full width, full page. All in `docs/screenshots/`.

**Home**

![Home on a phone](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/index-390.jpg?raw=true)

**Quote panel**

![Quote panel on a phone](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/quote-panel-390.jpg?raw=true)

**About**

![About on a phone](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/about-390.jpg?raw=true)

**Recurring cleaning**

![Recurring cleaning on a phone](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-recurring-390.jpg?raw=true)

**Deep cleaning**

![Deep cleaning on a phone](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-deep-cleaning-390.jpg?raw=true)

**Move-in / move-out**

![Move-in / move-out on a phone](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-move-in-move-out-390.jpg?raw=true)

**Office cleaning**

![Office cleaning on a phone](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-commercial-390.jpg?raw=true)

**Service areas**

![Service areas on a phone](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/service-areas-390.jpg?raw=true)

**FAQ**

![FAQ on a phone](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/faq-390.jpg?raw=true)

**Privacy**

![Privacy on a phone](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/privacy-390.jpg?raw=true)

**Terms**

![Terms on a phone](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/terms-390.jpg?raw=true)

**404**

![404 on a phone](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/404-390.jpg?raw=true)

### Desktop screenshots (1280 px)

<details><summary>Home</summary>

![Home on desktop](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/index-1280.png?raw=true)

</details>

<details><summary>Quote panel</summary>

![Quote panel on desktop](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/quote-panel-1280.png?raw=true)

</details>

<details><summary>About</summary>

![About on desktop](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/about-1280.png?raw=true)

</details>

<details><summary>Recurring cleaning</summary>

![Recurring cleaning on desktop](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-recurring-1280.png?raw=true)

</details>

<details><summary>Deep cleaning</summary>

![Deep cleaning on desktop](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-deep-cleaning-1280.png?raw=true)

</details>

<details><summary>Move-in / move-out</summary>

![Move-in / move-out on desktop](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-move-in-move-out-1280.png?raw=true)

</details>

<details><summary>Office cleaning</summary>

![Office cleaning on desktop](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/services-commercial-1280.png?raw=true)

</details>

<details><summary>Service areas</summary>

![Service areas on desktop](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/service-areas-1280.png?raw=true)

</details>

<details><summary>FAQ</summary>

![FAQ on desktop](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/faq-1280.png?raw=true)

</details>

<details><summary>Privacy</summary>

![Privacy on desktop](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/privacy-1280.png?raw=true)

</details>

<details><summary>Terms</summary>

![Terms on desktop](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/terms-1280.png?raw=true)

</details>

<details><summary>404</summary>

![404 on desktop](https://github.com/Afritech-Advisory/Spring-Cleaning-Services/blob/claude/youthful-pascal-hord7l/docs/screenshots/404-1280.png?raw=true)

</details>

### Waiting on the owners
1. **Photos:** the 14 shots in `PHOTO-SHOT-LIST.md`. Each photo section switches on once its file is added.
2. **Form key:** a Web3Forms access key (or Formspree form ID) so quote requests arrive by email; until then they go by prefilled text.
3. **Email address** for the footer and for the form to deliver to.
4. **Google review links:** the profile link and the "write a review" link.
5. **Hours**, to show in the top bar and footer.
6. **Cities** they want listed on the service areas page.
7. **FAQ wording:** a read-through of the new "How do I get a price?" and "Why does a first clean take longer?" answers.
8. **Their own voices** for the video, if they would like to record it.

Not merged: Andrew merges.
