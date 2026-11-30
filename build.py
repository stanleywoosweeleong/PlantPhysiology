#!/usr/bin/env python3
"""Wrap src/app.html (the page body) into a standalone index.html for GitHub Pages or offline use."""
from pathlib import Path

root = Path(__file__).parent
body = (root / "src" / "app.html").read_text(encoding="utf-8")
head = (
    '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
    "<style>body{margin:0}[hidden]{display:none!important}img{max-width:100%}</style>\n"
    "</head>\n<body>\n"
)
(root / "index.html").write_text(head + body + "</body>\n</html>\n", encoding="utf-8")
print("wrote index.html")
