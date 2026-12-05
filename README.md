# Spring Cleaning Services website

Static site for Spring Cleaning Services, owned and run by Cassius & Jarlene in metro Atlanta.
Plain HTML, CSS and JavaScript. No build step is needed to host it on GitHub Pages.

## Changing details (owners)

Everything the owners may need to change is in **`data/site.json`**: prices, services, service areas,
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
| Owners' photo | add `assets/owners.webp` (960x1200), set `owners.photo` to `"assets/owners.webp"` |
| Owners' quote | `owners.quote` |
| Photo strip | add WebP files (640x480) to `assets/work/` and list them in `workPhotos.items` |
| City list | `serviceAreas.cities` |
| Service photos | `services[].photo`, e.g. `"assets/services/deep.webp"` (1280x840) |
| Example photos | `examplePhotos`: labelled stock photos that stand in until your own arrive. Each of your photos replaces its example automatically; `"show": false` takes them all off |

What to photograph: open `photo-guide.html` on the live site (it is hidden from search engines and the menu). Photo sources and licences: `assets/examples/CREDITS.md`.

Prices: the estimate tool and every "from" price are worked out from `pricing`, so they always match.

## Estimate logic

```
core      = (95 + 30 x bedrooms + 25 x bathrooms) x type (regular 1, deep 1.5, move 1.75) x size (1, 1, 1.12, 1.25)
per visit = core x (1 - frequency discount) + extras        weekly 20%, every 2 weeks 15%, monthly 10%
first     = core x 1.2 + extras                              (when "first clean" is ticked; no frequency discount)
extras    = oven 35, fridge 35, inside windows 45, pollen detail 40, pets 15
all prices rounded to the nearest $5
```

Check: 3 bed / 2 bath / every 2 weeks = $200; first clean = $280.

## Motion

Read `MOTION.md` before animating anything. The site's motion lives in `assets/js/motion.js` and the motion section of `assets/css/site.css`. The 8-second social loop is `motion/estimate-loop.html`; to re-export it, load it with `?render`, call `window.seek()` for 240 frames at 30 fps and encode with ffmpeg.

## Video and social pack

- Home-page video: `assets/video/how-it-works.mp4` (41 s, captions burned in, plays only when tapped).
- For the owners to post: `motion/social/how-it-works-reel-1080x1920.mp4` (Reel/TikTok), and three 8-second loops:
  `motion/estimate-loop.gif`, `motion/social/loop-price.gif`, `motion/social/loop-trust.gif` (each loop also as an MP4 with music).
- Rebuild everything with `motion/src/export.sh` after changing the script (`FILM_SCRIPT` in `tools/build.py`), the screens in
  `motion/src/cap/` or the voice clips in `motion/src/vo/`. Music and voice: `motion/CREDITS.md`. Sound rules: MOTION.md section 4b.

## Developers

- `python3 tools/build.py` rewrites every page from the shared header, footer and estimate panel.
  Run it after changing those, or after changing `site.siteUrl` / `site.basePath` (canonical links, sitemap, 404 page).
- Tests: serve the folder **above** this repo, then
  `BASE=http://127.0.0.1:8080/spring-cleaning-services/ node tests/run.mjs --shots`
- Analytics hooks: elements carry `data-event` (`estimate_start`, `call_click`, `text_click`); the panel also
  records `estimate_complete` and `form_sent`. Events go to `window.dataLayer` and a `spring:track` DOM event.
  No third-party tracking is loaded.
