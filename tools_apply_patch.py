#!/usr/bin/env python3
"""Apply a flat patch ({"h.h32": "...", "j.stress.items.0.1": "..."}) to a language pack. Usage: tools_apply_patch.py <lang> <patch.json>"""
import json, sys
lang, patch = sys.argv[1], json.load(open(sys.argv[2], encoding="utf-8"))
p = f"src/i18n/{lang}.json"
d = json.load(open(p, encoding="utf-8"))
for path, val in patch.items():
    keys = path.split(".")
    node = d
    for k in keys[:-1]:
        node = node[int(k)] if isinstance(node, list) else node[k]
    last = keys[-1]
    if isinstance(node, list):
        node[int(last)] = val
    else:
        node[last] = val
json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(lang, "patched", len(patch), "entries")
