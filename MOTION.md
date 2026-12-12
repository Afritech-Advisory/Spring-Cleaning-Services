# MOTION.md: Spring Cleaning Services motion system

Read this file in full before designing, generating or animating anything for Spring
Cleaning Services. Every colour, font, timing and motion value comes from here.
The file sets the look, not the ambition. When Andrew says go all out, go all out.

Built 3 December 2026 with the brand-intake method (Charlie Hills' motion-graphics-skills,
MIT) as a client look under Afritech's motion system. Sources: the v2 site's brand (colours
and fonts typed in the brief) and this website's own build. No reference frames have been
supplied yet. Where the sources could not tell, the line says ASK ME.

ASK ME: 3 to 5 reference frames of motion the owners like (from their own posts or sites
they admire). When they arrive, run brand-intake Step 3 on them and update sections 3 to 5.
Brand colours below win over anything sampled from a frame.

## 0. One look

Revision 3 (Andrew's brief, 12 December 2026): one master look for everything Spring says,
warm and calm. Spring's steel blue and pollen gold on a warm cream ground, Cormorant Garamond
headlines, Montserrat for everything else, glassy floating cards, soft round photo frames and
generous rounded spacing. The look was asked for "after ellsnells.com"; that site could not be
opened from the build machine, so it follows the brief's description of it, and none of that
site's words, photos or logo are used. This is a client look: it never borrows Afritech navy
and blue, and carries no Afritech branding.

No prices, rates, savings or "estimate" anywhere a customer can see, in pages or in motion
(the owners, through Andrew, 12 December 2026). The site asks for a free quote; the owners
send the quote by text.

## 1. Colours, as hex, and what each is for

| Hex | Role |
|---|---|
| #faf5ec | Cream. The page ground and the ground of every video frame |
| #f4ecdf / #eadfcb | Warm band and its deeper tint. Section bands, icon circles, steppers |
| #e3d5bf | Line. Card and input borders on cream |
| rgba(255,255,255,.62 to .96) | Glass. Floating cards over cream, with a 14 px backdrop blur and a white rim |
| #2f5f8a | Steel blue. Main colour: buttons, icons, the logo tile, motion fills |
| #24507a / #1d4266 | Deep steel. Hover states, the script accent, links |
| #10233a | Navy. Top bar, footer, business and closing bands, the mobile bar |
| #15263a | Ink. Headlines and body text on cream |
| #4b5d70 | Muted ink. Secondary text (6:1 on cream) |
| #f2c94c | Pollen gold. Fills only: step numbers, the "Most popular" tag, buttons on navy, the sparkle. Never gold text on cream |

Kept for meaning only: the red error state (#b3261e) and the green "We clean in your area"
(#1d6b3a). All text passes WCAG AA.

## 2. Fonts and type sizes

| Role | Font | Web | Video at 1080 px wide |
|---|---|---|---|
| Hero title | Cormorant Garamond 600, lining numbers | clamp(2.5rem, 9vw, 4.4rem) | 104 to 120 px, leading 1.04 |
| Hero accent | Dancing Script 600, one phrase ("just a text away.") | 1.04 em of the title | not used in video |
| Section title | Cormorant Garamond 600 | clamp(2rem, 6vw, 3.1rem) | 64 to 88 px |
| Card title | Cormorant Garamond 700 | 1.5 to 1.8rem | 64 px |
| Body, buttons and captions | Montserrat 400 to 700 | 16 px minimum, 1.6 leading | 40 to 46 px, 600 |
| Labels | Montserrat 700, upper case, 0.08 em | 0.82rem | 26 px |

The script face appears once, in the home hero, and nowhere else. Inter is no longer used.

Phones, up to 767 px (revision 3.1, Andrew, 12 Dec 2026): the header logo mark is 120 px and the
wordmark 3x ("SPRING" 3.45rem, "Cleaning Services" 2.35rem) in a two-row header that scrolls away;
only the Free quote / Call / Text bar stays fixed. Text inside cards and boxes is 19 px, card titles
1.95rem, the menu button 64 px. Desktop and tablet are unchanged.
Fonts are embedded in every self-contained motion file (Montserrat and Cormorant Garamond,
SIL Open Font License).

## 3. Timing: how things come in, hold and leave

- **Web entrances:** rise 24 px and fade in over 0.7 s (60 px at video scale). Cards in one
  row stagger by 0.1 s; lines of text in one block stagger by 0.3 s.
- **Numbers:** count to the real value over 0.9 s on first view and stop on it exactly
  (the "10+" and "2" stats). Never count a value that is not a real number ("Free", "No").
- **Quote panel:** the button that was pressed grows into the panel over 0.45 s; the
  panel's contents fade in over the last 0.2 s. Closing shrinks it back into the button
  over 0.35 s.
- **Hero:** the eyebrow, lead line, buttons and chips rise in turn (0, 0.95, 1.25 and 1.55 s).
- **Loops (posts, GIFs):** 8 s. Move 0.0 to 2.2 s, hold to 6.6 s, return by 8.0 s.
  Something small stays alive in the hold.
- **Video frame rate:** 30 fps.
- **Services menu (added 5 Dec 2026):** on desktop the panel opens under the button over
  0.22 s (fade, rise 8 px, scale from 98 %), its four services following 0.04 s apart, and
  closes 0.16 s after the pointer leaves. On phones it opens as an accordion over 0.3 s.
  The menu never waits for motion: links work from the first frame.
- **Section titles:** each rises through a mask over 0.8 s, 0.1 s after its block starts.
- **Photos (once the owners' own are added):** uncover left to right over 0.9 s
  (ease-in-out), 0.15 s after the card.

## 4. How things move

- **Easing:** ease-out cubic (cubic-bezier(.33,1,.68,1)) for entrances; ease-in-out cubic
  (cubic-bezier(.65,0,.35,1)) for shape changes and camera moves. Springs only on the
  plan cards. No bounce on facts.
- **One object changing shape** beats a fade: the button becomes the quote panel.
- **Springs:** the three plan cards fan out of a stack with their own damping. "Every 2
  weeks" (the popular plan) is the least damped and settles last.
- **One clock** in every exported loop: `window.seek(seconds)`, `?render` stops autoplay.
- **Reduced motion:** with prefers-reduced-motion, everything appears in its final state
  at once. No exceptions.

## 4b. Sound (Andrew, 5 Dec 2026)

- **Music:** warm soul. The house track is "Soulful Serenity" by Arulo (Mixkit, Stock Music
  Free License). Under a voice it sits at about 13 % volume; alone (end cards, loops) at
  about 32 to 50 %. Fade in over 0.6 s, out over 2 s.
- **Voice:** American English with a light Brazilian accent, female, slower and warm
  (edge-tts pt-BR-ThalitaMultilingualNeural, rate -10 %, pitch -2 Hz). The owners' own
  voices replace it whenever they record.
- **Mix:** -16 LUFS integrated, true peak -1.5 dB, AAC 160 kb/s.
- **Captions** are burned in on every video, word by word: Montserrat 600, 40 px on 1920
  wide, 46 px on the Reel, ink on a white card with a cream rim, the spoken word in steel blue.
- **The website never plays sound by itself.** The home video plays only when tapped.

## 5. Texture and finish

Warm and soft: no film grain, no vignette, no light leaks (that is Afritech's finish, not
Spring's). Two faint radial washes (warm sand top right, cool grey bottom left) on the cream.
Cards have 26 px corners, glass cards a white rim and a long soft shadow; photo frames are
an arch (round top, 40 px bottom corners) with a 6 px white border. The gold sparkle is the
only flourish, and it twinkles only in the video's opening title.

## 6. Five things Spring motion must never do

1. Never show a price, rate, saving or "estimate", in any frame (revision 3).
2. Never invent a review, rating, badge, city or service in motion either.
3. Never move text the visitor is reading: entrances finish before anyone could start a line.
4. Never block the page: motion never delays a button, the menu or the quote panel.
5. Never run with prefers-reduced-motion on.

## 7. One example, shot by shot, done right

The 8-second "quote" loop (1080 x 1920, `motion/how-it-works.html?fmt=reel&loop=quote`):
1. 0.0 s: on cream, the Spring chip top left and the real quote panel ("Your free quote",
   ZIP, type of clean, bedrooms and bathrooms) filling the frame.
2. 0.0 to 2.2 s: the camera eases down the panel while a glass card rises in: "Free · No
   obligation", "Your free quote", and three gold-numbered steps (Tell us about your home;
   Cassius or Jarlene read it; Your quote arrives by text), each sliding in 0.55 s apart.
3. 2.2 to 6.6 s: the hold, with the card fully readable.
4. 6.6 to 8.0 s: the camera eases back to frame 0, so the loop is seamless.

## 8. The "how it works" video (5 Dec 2026, re-cut 12 Dec 2026)

`motion/how-it-works.html` (one clock, `window.seek`, `?render`, `?fmt=reel`, `?loop=quote|trust`),
rebuilt by `motion/src/export.sh`. 34.5 s at 30 fps, five voice lines: hook title, the real home
page, the real quote panel with the three steps, the real "why" section with four facts, the phone
with the Text button ringed in gold, and it ends on the Spring end card: logo, "A cleaner home, with
the owners just a text away.", "Get a free quote", "Call or text 678-334-9143" and "Serving metro
Atlanta". The re-cut (revision 3) dropped the example-price line and scene, re-voiced lines 3 and 5
with the same voice ("Tell us about your home, and Cassius and Jarlene text you a free quote."; "Ask
for your free quote, and it goes straight to Cassius and Jarlene by text.") and kept lines 1, 2 and 4
as recorded. No Afritech card or branding: this is Spring's own video (Andrew, 5 Dec 2026). Every
screen is a capture of this website; every fact is on the site.
