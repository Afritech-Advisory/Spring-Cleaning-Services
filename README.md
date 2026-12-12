# Spring Cleaning Services website

Static site for Spring Cleaning Services, owned and run by Cassius & Jarlene in metro Atlanta.
Plain HTML, CSS and JavaScript. No build step is needed to host it on GitHub Pages.

## Changing details (owners)

Everything the owners may need to change is in **`data/site.json`**: services, the quote questions, service areas,
FAQs, hours, email, social links, the Google review links, the form key, the owners' photo and quote.
Pages read this file when they load. A value of `null` or an empty list keeps that part of the site hidden.

| To show... | Set in `data/site.json` |
|---|---|
| Hours in the top bar and footer | `business.hours` (and `business.hoursSchema`, e.g. `"Mo-Sa 08:00-18:00"`) |
| Email in the footer | `business.email` |
| Social icons | `social.facebook`, `social.instagram`, ... |
| "What our clients say" | `reviews.profileUrl` (and optionally `reviews.embedHtml`) |
| Review button destination | `reviews.writeReviewUrl` |
| Online sending of requests | `form.key` (Web3Forms access key; or set `form.provider` to `formspree` and paste the form ID) |
| Owners' photo | add a portrait WebP (960x1200) to `assets/owners/`, set `owners.photo` to its path, e.g. `"assets/owners/cassius-jarlene.webp"` |
| Owners' quote | `owners.quote` |
| Photo strip | add landscape WebP files (about 1280x960) to `assets/work/` and list them in `workPhotos.items` |
| City list | `serviceAreas.cities` |
| Service photos | `services[].photo`, e.g. `"assets/work/deep.webp"` (1280x840) |

No photos are shown until the owners send their own: every photo section stays hidden until its file is set.
What to photograph: `PHOTO-SHOT-LIST.md` (14 phone shots, with tips).

## Quotes, not prices

The site shows no prices, rates or savings. Every "Get a free quote" button opens one panel (`#quote`) that asks
about the home (ZIP, type of clean, bedrooms, bathrooms, size, how often, first clean, extras), then contact details,
then sends the request to the owners. The questions' labels live in `quote` in `data/site.json`. The owners reply with
a quote by text. The panel shows "Sent" only when the form service answers 200; otherwise it offers a prefilled text message.

## Motion

Read `MOTION.md` before animating anything. The site's motion lives in `assets/js/motion.js` and the motion section of `assets/css/site.css`. The video and the two 8-second loops come from `motion/how-it-works.html` (`?render`, `?fmt=reel`, `?loop=quote|trust`).

## Video and social pack

- Home-page video: `assets/video/how-it-works.mp4` (34 s, captions burned in, plays only when tapped).
- For the owners to post: `motion/social/how-it-works-reel-1080x1920.mp4` (Reel/TikTok), and two 8-second loops:
  `motion/social/loop-quote.gif` and `motion/social/loop-trust.gif` (each also as an MP4 with music).
- Rebuild everything with `motion/src/export.sh` after changing the script (`FILM_SCRIPT` in `tools/build.py`), the screens in
  `motion/src/cap/` or the voice clips in `motion/src/vo/`. Music and voice: `motion/CREDITS.md`. Sound rules: MOTION.md section 4b.

## Developers

- `python3 tools/build.py` rewrites every page from the shared header, footer and quote panel.
  Run it after changing those, or after changing `site.siteUrl` / `site.basePath` (canonical links, sitemap, 404 page).
- Tests: serve the folder **above** this repo, then
  `BASE=http://127.0.0.1:8080/spring-cleaning-services/ node tests/run.mjs --shots`
- Analytics hooks: elements carry `data-event` (`quote_start`, `call_click`, `text_click`); the panel also
  records `quote_complete`, `form_submit` and `form_sent`. Events go to `window.dataLayer` and a `spring:track` DOM event.
  No third-party tracking is loaded.
