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
body = f"{template.rstrip()}\n\n<script>\nconst PACKS={data};\n{js}</script>\n"
(root / "src" / "app.html").write_text(body, encoding="utf-8")

head = (
    '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
    "<style>body{margin:0}[hidden]{display:none!important}img{max-width:100%}</style>\n"
    "</head>\n<body>\n"
)
(root / "index.html").write_text(head + body + "</body>\n</html>\n", encoding="utf-8")
print(f"built src/app.html and index.html ({len(body) // 1024} KB)")
