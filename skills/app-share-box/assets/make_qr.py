"""Offline QR code for the share box.

Usage:  python3 make_qr.py <app-url> <page.html> [qr.svg]

Embeds the QR code as an inline SVG in <page.html>, between the markers
<!--QR--> and <!--/QR-->, so it works with no network, and writes a print-ready
copy (default: qr.svg next to the page). Black on pure white, with a quiet
border, so any phone camera can read it. Needs: pip install segno
"""
import os
import re
import sys

import segno

if len(sys.argv) < 3:
    raise SystemExit(__doc__)
URL, PAGE = sys.argv[1], sys.argv[2]
OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(PAGE)), "qr.svg")
BORDER = 2

q = segno.make(URL, error="m")
rows = [list(r) for r in q.matrix]
n = len(rows) + 2 * BORDER
path = []
for y, row in enumerate(rows):
    x = 0
    while x < len(row):
        if row[x]:
            start = x
            while x < len(row) and row[x]:
                x += 1
            path.append("M%d %dh%dv1h-%dz" % (start + BORDER, y + BORDER, x - start, x - start))
        else:
            x += 1
d = "".join(path)

inline = ('<svg class="qr" viewBox="0 0 %d %d" role="img" aria-label="QR code: %s" shape-rendering="crispEdges">'
          '<rect width="%d" height="%d" fill="#fff"/><path d="%s" fill="#000"/></svg>') % (n, n, URL, n, n, d)
with open(OUT, "w", encoding="utf-8") as f:
    f.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d" shape-rendering="crispEdges">'
            '<rect width="%d" height="%d" fill="#fff"/><path d="%s" fill="#000"/></svg>\n' % (n, n, n * 10, n * 10, n, n, d))

s = open(PAGE, encoding="utf-8").read()
if "<!--QR-->" not in s:
    raise SystemExit("make_qr: put <!--QR--><!--/QR--> where the code should go in " + PAGE)
s = re.sub(r"<!--QR-->.*?<!--/QR-->", lambda m: "<!--QR-->" + inline + "<!--/QR-->", s, count=1, flags=re.S)
open(PAGE, "w", encoding="utf-8").write(s)
print("QR version", q.version, "for", URL, "->", PAGE, "and", OUT)
