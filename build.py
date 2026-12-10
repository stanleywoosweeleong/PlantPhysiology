#!/usr/bin/env python3
"""Build the app.

Inputs:  src/template.html (markup and styles, English text in place)
         src/app.js        (logic)
         src/i18n/*.json   (language packs: en, zh, ms)
Outputs: src/app.html      (page body with everything inlined; this is what gets published)
         index.html        (the same, wrapped as a standalone page for GitHub Pages or offline use)
"""
import json
import sys
from pathlib import Path

root = Path(__file__).parent
LANGS = ["en", "zh", "ms"]


def shape(a, b, where):
    """Fail the build if a translation does not have the same structure as English."""
    if type(a) is not type(b):
        sys.exit(f"{where}: type differs")
    if isinstance(a, dict):
        if a.keys() != b.keys():
            sys.exit(f"{where}: keys differ {sorted(set(a) ^ set(b))}")
        for k in a:
            shape(a[k], b[k], f"{where}.{k}")
    elif isinstance(a, list):
        if len(a) != len(b):
            sys.exit(f"{where}: list length differs")
        for i, (x, y) in enumerate(zip(a, b)):
            shape(x, y, f"{where}[{i}]")


packs = {}
for lang in LANGS:
    f = root / "src" / "i18n" / f"{lang}.json"
    if f.exists():
        packs[lang] = json.loads(f.read_text(encoding="utf-8"))
        shape(packs["en"], packs[lang], lang)
    else:
        print(f"warning: {f.name} missing, falling back to English")
        packs[lang] = packs["en"]

template = (root / "src" / "template.html").read_text(encoding="utf-8")
js = (root / "src" / "app.js").read_text(encoding="utf-8")
data = json.dumps(packs, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

# version stamp: a short id from the content, and the date the content last changed. The date only moves when
# the content does, so rebuilding unchanged content gives the same index.html (no needless "new version" toast).
import hashlib, datetime
cid = hashlib.sha256((template + js + data).encode("utf-8")).hexdigest()[:7]
stamp_file = root / "src" / "build-stamp.json"
stamp = json.loads(stamp_file.read_text(encoding="utf-8")) if stamp_file.exists() else {}
if stamp.get("id") != cid:
    stamp = {"id": cid, "date": datetime.date.today().isoformat()}
    stamp_file.write_text(json.dumps(stamp) + "\n", encoding="utf-8")
build = json.dumps(stamp)

body = f"{template.rstrip()}\n\n<script>\nconst PACKS={data};\nconst BUILD={build};\n{js}</script>\n"
(root / "src" / "app.html").write_text(body, encoding="utf-8")

head = (
    '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
    '<meta name="description" content="Plant science lessons for farmers, with interactive tools, in English, Chinese and Malay. Works offline. By Woo Brothers.">\n'
    '<meta name="theme-color" content="#266b22" media="(prefers-color-scheme: light)">\n'
    '<meta name="theme-color" content="#172014" media="(prefers-color-scheme: dark)">\n'
    # link previews (WhatsApp, Telegram, Facebook): title, description and a 1200x630 picture
    '<meta property="og:type" content="website">\n'
    '<meta property="og:url" content="https://stanleywoosweeleong.github.io/PlantPhysiology/">\n'
    '<meta property="og:site_name" content="Plant Physiology">\n'
    '<meta property="og:title" content="Plant Physiology · 作物生理 · Fisiologi Tanaman">\n'
    '<meta property="og:description" content="Nine short plant science lessons for farmers, with living pictures, in English, Chinese and Malay. Free, and works offline.">\n'
    '<meta property="og:image" content="https://stanleywoosweeleong.github.io/PlantPhysiology/icons/plant-physiology-og-image.png">\n'
    '<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'
    '<meta property="og:image:alt" content="A crop plant taking in light and water, with the app name in English, Chinese and Malay">\n'
    '<meta name="twitter:card" content="summary_large_image">\n'
    '<link rel="manifest" href="manifest.webmanifest">\n'
    '<link rel="icon" type="image/png" href="icons/plant-physiology-favicon-64.png">\n'
    '<link rel="apple-touch-icon" href="icons/plant-physiology-apple-touch-icon.png">\n'
    '<meta name="apple-mobile-web-app-capable" content="yes">\n'
    '<meta name="mobile-web-app-capable" content="yes">\n'
    '<meta name="apple-mobile-web-app-title" content="Plant Physiology">\n'
    "<style>body{margin:0}[hidden]{display:none!important}img{max-width:100%}</style>\n"
    "</head>\n<body>\n"
)
# the live site uses its own copies of the two web fonts (cached for offline use by sw.js);
# the single-file preview keeps loading them from Google Fonts
GOOGLE = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Source+Sans+3:wght@400;600;700&display=swap">'
LOCAL = ('<link rel="preload" href="fonts/source-sans-3-latin.woff2" as="font" type="font/woff2" crossorigin>\n'
         '<style>@font-face{font-family:"Fredoka";font-style:normal;font-weight:300 700;font-display:swap;src:url(fonts/fredoka-latin.woff2) format("woff2")}'
         '@font-face{font-family:"Source Sans 3";font-style:normal;font-weight:200 900;font-display:swap;src:url(fonts/source-sans-3-latin.woff2) format("woff2")}</style>')
assert body.count(GOOGLE) == 1, "font link not found in template"
(root / "index.html").write_text(head + body.replace(GOOGLE, LOCAL) + "</body>\n</html>\n", encoding="utf-8")
print(f"built src/app.html and index.html ({len(body) // 1024} KB)")
