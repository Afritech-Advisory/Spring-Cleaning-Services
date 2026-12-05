"""Fill stage.html with fonts, screens and voice timings -> motion/how-it-works.html.
Voice clips: vo/vo1..6.mp3 (edge-tts pt-BR-ThalitaMultilingualNeural, rate -10%, pitch -2Hz; script in tools/build.py FILM_SCRIPT)."""
import base64, json, os, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
b64 = lambda p: base64.b64encode(open(os.path.join(HERE, p), "rb").read()).decode()
src = open(os.path.join(ROOT, "tools", "build.py"), encoding="utf-8").read()
ns = {}; exec(src[src.index("FILM_SCRIPT = ["):src.index("]", src.index("FILM_SCRIPT = ["))+1], ns)
ns2 = {}; i = src.index("LOGO_MARK = ("); exec(src[i:src.index("</svg>')", i)+8], ns2)
STARTS = [0.6, 4.4, 10.9, 16.7, 24.3, 32.3]
def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).decode())
vo = [[s, round(dur(os.path.join(HERE, "vo", f"vo{k+1}.mp3")), 3), t] for k, (s, t) in enumerate(zip(STARTS, ns["FILM_SCRIPT"]))]
TOTAL = 42.5
h = open(os.path.join(HERE, "stage.html"), encoding="utf-8").read()
rep = {"/*FONTS*/": open(os.path.join(HERE, "fonts.css")).read(), "{{BARLOW}}": b64("barlow-condensed-700.ttf"),
       "{{SOURCESANS}}": b64("source-sans-3-600.ttf"), "{{HERO}}": b64("cap/hero.webp"), "{{ESTIMATE}}": b64("cap/estimate.webp"),
       "{{WHY}}": b64("cap/why.webp"), "{{PHONE}}": b64("cap/phone.webp"), "{{EMBLEM}}": b64("afritech-emblem.jpg"),
       "{{LOGO}}": ns2["LOGO_MARK"].replace('width="40" height="40" ', ''), "{{VO}}": json.dumps(vo), "{{TOTAL}}": str(TOTAL)}
for k, v in rep.items(): h = h.replace(k, v)
assert "{{" not in h
open(os.path.join(ROOT, "motion", "how-it-works.html"), "w", encoding="utf-8").write(h)
json.dump({"vo": vo, "total": TOTAL}, open(os.path.join(HERE, "timeline.json"), "w"), indent=1)
print("stage written", len(h)//1024, "KB", vo[-1])
