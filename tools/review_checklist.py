#!/usr/bin/env python3
"""Write a translation review checklist for one language pack.

Usage:  python3 tools/review_checklist.py [ms|zh]
Output: docs/review/<lang>-translation-checklist.md

The checklist lists every string in the pack next to the English, grouped by
the screen it appears on, after a short guide, the terms that most need a
native speaker's decision, and the strings where a wrong word could cause harm
on the farm. Re-run it after the text changes; ticked boxes are not kept.
"""
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
lang = sys.argv[1] if len(sys.argv) > 1 else "ms"
NAMES = {"ms": "Bahasa Melayu", "zh": "Chinese (Simplified)"}
en = json.loads((root / "src/i18n/en.json").read_text(encoding="utf-8"))
tr = json.loads((root / "src/i18n" / f"{lang}.json").read_text(encoding="utf-8"))
template = (root / "src/template.html").read_text(encoding="utf-8")


def get(d, path):
    for k in path.split("."):
        d = d[int(k)] if isinstance(d, list) else d[k]
    return d


def show(s):
    """Text as the reviewer should read it: citation markers become [n], line breaks removed."""
    s = re.sub(r"\[\[(\w+)\]\]", r"[\1]", s)
    return s.replace("\n", " ").replace("|", "\\|")


# ---- which page each page-text key (h.*) sits on, in page order ----
SCREENS = [("start", "Start page"), ("plant", "Lesson 1 · The plant"), ("light", "Lesson 2 · Photosynthesis"),
           ("respiration", "Lesson 3 · Respiration"), ("water", "Lesson 4 · Water"), ("transport", "Lesson 5 · Transport"),
           ("nutrients", "Lesson 6 · Nutrients"), ("hormones", "Lesson 7 · Hormones"), ("germination", "Lesson 8 · Germination"),
           ("stress", "Lesson 9 · Stress"), ("investigate", "Try it yourself"), ("quiz", "Quiz"), ("glossary", "Glossary"), ("sources", "Sources")]
CODE = {"ms": "BM", "zh": "中文"}.get(lang, lang.upper())
h_by_screen, seen = {}, set()
for vid, _ in SCREENS:
    m = re.search(rf'id="view-{vid}".*?</section>', template, re.S)
    keys = re.findall(r'data-t="(\w+)"', m.group(0)) if m else []
    h_by_screen[vid] = [k for k in keys if k in en["h"]]
    seen.update(h_by_screen[vid])
other_h = [k for k in en["h"] if k not in seen]

# ---- tool and message text (j.*), grouped by where it shows ----
J_GROUPS = [
    ("Header, menus, buttons and messages", ["ui", "views", "missions"]),
    ("Start page picture", ["hero"]),
    ("Start page · Share card", ["share"]),
    ("Lesson 1 · Plant explorer, close-up labels and crop sorter", ["parts", "plx", "sort"]),
    ("Lesson 1 · From flower to fruit", ["ff"]),
    ("Lesson 2 · Leaf simulator and C3 / C4 / CAM comparison", ["ps", "types", "cells"]),
    ("Lesson 3 · Sugar budget", ["rs"]),
    ("Lesson 4 · Root cell, drying-power meter and water's journey", ["os", "vp", "wj"]),
    ("Lesson 5 · Leaves and fruit, sugar flow", ["tr", "pf"]),
    ("Lesson 6 · Barrel, symptom finder, nutrient table and diagnosis", ["barrel", "sym", "nut", "dx"]),
    ("Lesson 7 · Hormones", ["hor"]),
    ("Lesson 8 · Germination simulator and seed test", ["germ"]),
    ("Lesson 9 · Stress cards and salt calculator", ["stress", "sal"]),
    ("Syllabus cards (flower, leaf, growth, plant types, why plants matter, photosynthesis stages, water lift, seedling emergence)", ["info"]),
    ("Try it yourself · Investigations", ["inv"]),
    ("Glossary", ["gloss"]),
    ("Quiz questions", ["quiz"]),
    ("Go deeper panels (findings from the research)", ["deeper"]),
]


def leaves(node, path):
    if isinstance(node, str):
        yield path, node
    elif isinstance(node, list):
        for i, x in enumerate(node):
            yield from leaves(x, f"{path}.{i}")
    elif isinstance(node, dict):
        for k, x in node.items():
            yield from leaves(x, f"{path}.{k}")


# ---- terms that most need a decision (Malay) ----
TERMS_MS = [
    ("j.plx.petal", "Petal. Some texts use “kelopak” for the sepal (the green outer part) instead. Which does the KSSM textbook use?"),
    ("j.plx.sepal", "Sepal (green outer part of the flower)."),
    ("j.views.9.0", "Lesson 9 title, “Stress” (crop stress from drought, heat, flood, salt). Alternatives: “Tegasan”, “Stres”."),
    ("h.h144", "“Sources” and “sinks” in sugar transport (sumber / sinki). Note “Sumber” is also the name of the references page."),
    ("j.vp.surface", "Picture label, must stay short."),
    ("h.h77", "“Drying power of the air” (kuasa pengering udara), the app’s plain name for VPD."),
    ("j.sal.crops.21", "Cowpea. Is “kacang mata hitam” right for Malaysia, or is another name more familiar to farmers?"),
    ("h.h95", "Marcotting / air layering (tut). Is “tut” the word farmers use?"),
    ("h.h34", "Grafting and budding (cantuman, cantuman mata tunas)."),
    ("j.parts.7.3", "Scion and rootstock (sion, pokok penanti)."),
    ("h.h37", "Rooting depth and topsoil wording."),
    ("j.stress.items.3.2", "Leaching salts (larut lesapkan)."),
    ("j.stress.items.4.2", "Hardening seedlings (lasakkan)."),
    ("j.deeper.light.2", "“Rice line” (titisan padi); alternatives “baka”, “varieti”."),
    ("j.deeper.respiration.1", "“Panicles and spikelets” (tangkai, spikelet)."),
    ("j.types.tell.5", "Purslane (gelang pasir)."),
    ("j.types.crops.2", "Prickly pear cactus (kaktus pir berduri), agave."),
    ("j.types.crops.1", "Sedges (rumput sendayan)."),
    ("j.types.tell.2", "“Kranz anatomy” (anatomi Kranz)."),
    ("j.plx.endo", "Endodermis (root picture label)."),
    ("j.plx.spg", "Spongy cells (sel span)."),
    ("j.plx.hair", "Root hair (akar rambut)."),
    ("h.h32", "Eudicots and the older branch of broadleaf plants."),
    ("j.deeper.plant.0", "Black pepper, avocado, cinnamon, nutmeg, soursop (lada hitam, avokado, kayu manis, buah pala, durian belanda); magnoliids."),
    ("j.ps.breakEven", "Short chart label for the break-even point (titik keseimbangan)."),
    ("h.mono", "Picture labels “Monokot” / “Dikot” (shortened)."),
    ("j.missions.nutrients", "Mission wording, should sound natural and encouraging."),
    ("j.quiz.ranks.0", "Quiz ranks (Pekebun mahir / Pekebun cekap / Anak benih)."),
    ("h.brand", "App name (Fisiologi Tanaman)."),
    ("h.h33", "Heading used in every lesson. Does “Di kebun” suit field crops and estates as well as gardens, or is “Di ladang” better?"),
]

# ---- terms that most need a decision (Chinese) ----
TERMS_ZH = [
    ("h.brand", "App name (作物生理). Is this natural, or is 作物生理学 better?"),
    ("h.h33", "Heading used in every lesson (在农场上). Does it suit estates and smallholdings?"),
    ("j.views.9.0", "Lesson 9 title, “Stress” (逆境). Alternatives: 胁迫, 压力。"),
    ("h.h59", "Break-even / light compensation point (光补偿点)."),
    ("h.h77", "“Drying power of the air” (干燥力), the app’s plain name for VPD (蒸气压差)."),
    ("h.h90", "Sources and sinks in sugar transport (源 / 库)."),
    ("h.h95", "Marcotting / air layering (高空压条) and ring-barking (环剥)."),
    ("j.gloss.items.chlorosis.0", "Chlorosis (黄化). Some texts use 失绿; which do Malaysian Chinese-medium textbooks use?"),
    ("j.gloss.items.dampingoff.0", "Damping-off (猝倒病)."),
    ("j.gloss.items.coleoptile.0", "Coleoptile (胚芽鞘)."),
    ("j.gloss.items.turgor.0", "Turgor (膨压)."),
    ("j.gloss.items.waterlogging.0", "Waterlogging (渍水); the lessons also say 积水."),
    ("j.gloss.items.minimum.0", "Law of the minimum (最小养分律)."),
    ("j.germ.seeds.sawi", "Sawi (菜心). Is this the name Malaysian growers use?"),
    ("j.sort.crops.10.0", "Pineapple (黄梨), the Malaysian usage rather than 菠萝."),
    ("j.sort.crops.15.0", "Long bean (长豆)."),
    ("j.ui.co2", "Carbon dioxide written in full (二氧化碳) in pictures, as requested."),
    ("j.quiz.ranks.0", "Quiz ranks, should sound natural and encouraging."),
]

# ---- strings where a wrong word could cause harm on the farm ----
SAFETY = [
    ("h.h79", "Fertiliser placement and fertiliser burn"),
    ("h.h118", "Growth regulators: follow the label rate and timing"),
    ("j.stress.items.2.2", "Nitrogen after flooding: only maize and upland grains that turn pale"),
    ("j.stress.items.3.2", "Salt: test water, leach salts, tolerant crops"),
    ("h.h81", "Midday wilting: when to check for waterlogging or root disease"),
    ("h.h80", "When and how to water"),
    ("h.h65", "Storing harvested produce"),
    ("h.h108", "Confirm nutrient symptoms with a soil or leaf test"),
    ("h.h4", "The tools teach principles and do not replace local advice"),
    ("j.sal.mOk", "Salt calculator messages (numbers are filled in by the app)"),
    ("j.sal.mLoss", ""),
    ("j.sal.mNone", ""),
]

out = []
w = out.append
name = NAMES.get(lang, lang)
total = sum(1 for _ in leaves(tr["h"], "h")) + sum(1 for _ in leaves(tr["j"], "j"))
w(f"# {name} translation review checklist\n")
w(f"For the reviewer of the {name} text in **Plant Physiology**. It covers all {total} pieces of text in the app. "
  "Each item shows the English and the current translation side by side. Tick an item once you are happy with it. "
  "If not, write the corrected wording under it.\n")
if lang == "zh":
    w("*摘要：这份清单供中文审稿人使用。每一项都并列英文原文和目前的中文译文。确认无误就打勾；需要修改的，请把正确的写法写在下面。"
      "请先处理“关键术语”和“与安全有关的建议”。*\n")
if lang == "ms":
    w("*Ringkasan: senarai semak ini untuk penyemak bahasa. Setiap item menunjukkan teks Inggeris dan terjemahan Bahasa Melayu "
      "yang digunakan sekarang. Tandakan item yang betul; jika perlu dibetulkan, tulis ayat yang betul di bawahnya. "
      "Mulakan dengan istilah utama dan nasihat keselamatan.*\n")
w("This file is generated from the language packs by `python3 tools/review_checklist.py "
  f"{lang}`. Regenerating it does not keep your ticks, so send corrections before the text changes again.\n")

w("## How to review\n")
w(f"Open the app next to this list and switch it to {name} with the language button in the header, "
  "so you can see each sentence where it is used. Work through the four parts in order:\n")
w("1. **Key terms** below. These choices repeat across the app, so settle them first.")
w("2. **Safety-relevant advice**. Read these slowly: a wrong word here could lead a farmer to harm a crop.")
w("3. **Page text**, lesson by lesson.")
w("4. **Tool text, quiz and research findings**.\n")

w("## What to check for each item\n")
for line in [
    "**Meaning:** says the same as the English. Nothing added or left out, especially numbers, crop names, “only”, “about”, “not”.",
    *({"zh": ["**Simplified Chinese as used in Malaysia:** Malaysian names where they differ (黄梨 not 菠萝, 榴梿, 红毛丹, 菜心), full-width punctuation （，。：；）, and no Malay or English words in brackets.",
            "**Syllabus terms:** scientific words match Malaysian Chinese-medium biology and agriculture textbooks (光合作用, 呼吸作用, 蒸腾作用, 木质部, 韧皮部, 气孔, 叶绿素…)."]}.get(lang) or
      ["**Malaysian standard Malay:** Bahasa Melayu baku as used in Malaysia, not Indonesian (for example *kerana* not *karena*, *boleh* not *bisa*).",
       "**Syllabus terms:** scientific words match the KSSM Pertanian and Biologi textbooks (fotosintesis, respirasi, translokasi, transpirasi, xilem, floem, stomata, klorofil…)."]),
    "**Plain for farmers:** short sentences, everyday words where possible, a friendly but not childish tone, used the same way throughout.",
    "**Leave these exactly as they are:** numbers and units (°C, %, kPa, dS/m, µmol), C3 / C4 / CAM, CO₂, author names, book and journal titles, and the reference numbers shown here as `[name]` (in the app they appear as [12]). Keep the number in the same sentence it follows now.",
    "**Words in curly brackets** such as `{crop}`, `{n}`, `{p}` are filled in by the app with a crop name or a number. Keep them, you may move them within the sentence.",
    "**Short labels** (marked *label* below) appear inside small pictures or buttons. Keep them about as short as the English.",
    "**Bold words** (`<b>…</b>`) should stay bold; translate the words inside.",
]:
    w(f"- {line}")
w("")

w("## 1. Key terms to decide first\n")
w(f"| ✓ | Where | English | Current {name} | Question |")
w("|---|---|---|---|---|")
for path, q in (TERMS_ZH if lang == "zh" else TERMS_MS):
    try:
        w(f"| ☐ | `{path}` | {show(get(en, path))} | {show(get(tr, path))} | {q} |")
    except (KeyError, IndexError):
        pass
w("")

w("## 2. Safety-relevant advice\n")
for path, why in SAFETY:
    try:
        w(f"- [ ] **{why or 'continued'}** · `{path}`")
        w(f"  - EN: {show(get(en, path))}")
        w(f"  - {CODE}: {show(get(tr, path))}")
    except (KeyError, IndexError):
        pass
w("")

SHORT = re.compile(r"^j\.(hero|plx|views\.\d+\.0|ps\.(c3|c4|breakEven|sugar|noSugar)|rs\.(day|night)|os\.(rootCell|store|in|out)|"
                   r"vp\.(open|closing|shut|rush|vapour|none|hardly|surface)|barrel\.staves|types\.(btn|open|acid)|sal\.crops)")


def item(path, e, t):
    tag = " · *label*" if SHORT.match(path) or path in ("h.mono", "h.di") else ""
    w(f"- [ ] `{path}`{tag}")
    w(f"  - EN: {show(e)}")
    w(f"  - {CODE}: {show(t)}")


w("## 3. Page text\n")
for vid, title in SCREENS:
    keys = h_by_screen[vid]
    if not keys:
        continue
    w(f"### {title}\n")
    for k in keys:
        item(f"h.{k}", en["h"][k], tr["h"][k])
    w("")
if other_h:
    w("### Other page text (header, picture labels, notes)\n")
    for k in other_h:
        item(f"h.{k}", en["h"][k], tr["h"][k])
    w("")

w("## 4. Tool text, quiz and research findings\n")
for title, groups in J_GROUPS:
    w(f"### {title}\n")
    for g in groups:
        for (path, e), (_, t) in zip(leaves(en["j"][g], f"j.{g}"), leaves(tr["j"][g], f"j.{g}")):
            item(path, e, t)
    w("")
done = {g for _, gs in J_GROUPS for g in gs}
rest = [g for g in en["j"] if g not in done]
if rest:
    w("### Other\n")
    for g in rest:
        for (path, e), (_, t) in zip(leaves(en["j"][g], f"j.{g}"), leaves(tr["j"][g], f"j.{g}")):
            item(path, e, t)
    w("")

w("## Sending corrections\n")
w("Either write the corrected wording under each item and send this file back, or edit "
  f"`src/i18n/{lang}.json` directly: find the item by the path shown (for example `h.h79` is the entry `\"h79\"` under `\"h\"`; "
  "`j.stress.items.2.2` is the third text of the third item in `\"stress\"` → `\"items\"`). "
  "Then run `python3 build.py`, which also checks that nothing was dropped.\n")
w("Reviewer: ______________________  Date: ____________\n")

dest = root / "docs" / "review" / f"{lang}-translation-checklist.md"
dest.parent.mkdir(parents=True, exist_ok=True)
dest.write_text("\n".join(out) + "\n", encoding="utf-8")
print(f"wrote {dest.relative_to(root)} ({total} strings)")
