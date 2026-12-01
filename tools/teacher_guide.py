#!/usr/bin/env python3
"""Write docs/teacher-guide.md from the language packs: a map from the KSSM Pertanian
Form 5 chapter 1 topics to the app, what learners do in each lesson, the investigations,
and the quiz answer key. Re-run after the content changes:  python3 tools/teacher_guide.py
"""
import json, re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
en = json.loads((root / "src/i18n/en.json").read_text(encoding="utf-8"))
app = (root / "src/app.js").read_text(encoding="utf-8")
J, H = en["j"], en["h"]
plain = lambda s: re.sub(r"<[^>]+>", "", re.sub(r"\[\[\w+\]\]", "", s)).strip()
QKEY = json.loads(re.search(r"const QKEY=(\[[^\]]*\])", app).group(1))
VIEWS = json.loads(re.search(r"const VIEWS=(\[[^\]]*\])", app).group(1))
lesson = {v: i for i, v in enumerate(VIEWS)}
# which lesson each quiz question practises (same order as the quiz)
QL = ["plant", "light", "light", "respiration", "water", "water", "transport", "transport", "nutrients", "nutrients",
      "hormones", "light", "light", "stress", "hormones", "germination", "germination", "germination",
      "plant", "plant", "plant", "plant", "light", "water", "germination", "respiration", "stress"]
assert len(QL) == len(J["quiz"]["items"]) == len(QKEY), "update QL when quiz questions are added"

KSSM = [
    ("Jenis tumbuhan: berbunga dan tidak berbunga; monokotiledon dan dikotiledon", "plant",
     "Plant explorer; monocot/dicot sorting game; card “Plants with and without flowers” (ferns, mosses, algae, cone-bearing plants; why fungi are not plants)."),
    ("Faktor taburan kepelbagaian tumbuhan; kepentingan tumbuhan", "plant", "Card “Why plants matter, and where they grow”."),
    ("Struktur luaran: daun (bahagian, bentuk, daun majmuk) dan bunga", "plant",
     "Cards “Leaf parts and shapes” (with drawing) and “Parts of a flower”; flower cross-section; flower-to-fruit sequence."),
    ("Struktur dalaman: epidermis, korteks, xilem, floem, kambium, stomata", "plant", "Plant explorer cross-sections of root, stem and leaf, one button per tissue."),
    ("Keperluan asas tumbuhan: air, udara, cahaya matahari, tanah", "plant",
     "Card “What a plant needs” (Lesson 1), then in depth in Lessons 2 (light, CO₂), 3 (oxygen), 4 (water) and 6 (soil nutrients)."),
    ("Fotosintesis: tindak balas cahaya dan gelap; faktor (keamatan cahaya, CO₂, suhu)", "light",
     "Leaf simulator with light, CO₂ and temperature; card “Inside the chloroplast: two stages” with the word equation; C3/C4/CAM comparison."),
    ("Respirasi; hubungan fotosintesis dan respirasi; titik pampasan", "respiration", "Day-and-night sugar budget; break-even (compensation) point."),
    ("Penyerapan dan transpirasi: osmosis, rerambut akar, korteks, xilem, tarikan transpirasi, tindakan kapilari", "water",
     "Root-cell osmosis tool; drying-power meter; water's journey diagram; card “What lifts the water?” (transpiration pull, root pressure, guttation, capillary action)."),
    ("Translokasi", "transport", "Sugar-flow (pressure-flow) diagram; leaves-and-fruit balance tool."),
    ("Pertumbuhan dan perkembangan: percambahan epigeal dan hipogeal; pertumbuhan primer dan sekunder", "germination",
     "Seed sowing simulator; card “Two ways seedlings come up”; card “Growing longer, growing thicker” (Lesson 1)."),
    ("Faktor mempengaruhi pertumbuhan: genetik, tanah, iklim, biosis, pengawal atur pertumbuhan", "hormones",
     "Hormone practices game (Lesson 7); card “What affects growth” (Lesson 1); stress cards and salt calculator (Lesson 9); nutrients (Lesson 6)."),
]
TOOLS = {
    "plant": "Explore each organ and tissue; sort crops into monocots and dicots; step through flower to fruit.",
    "light": "Change light, CO₂ and temperature on a leaf and read the photosynthesis rate; compare C3, C4 and CAM.",
    "respiration": "Balance a crop's day-time sugar income against day-and-night spending; find the break-even light.",
    "water": "Move water into and out of a root cell; read the air's drying power; follow a drop from soil to air.",
    "transport": "Match leaf area to fruit load; follow sugar from source to sink.",
    "nutrients": "Fill the nutrient barrel; find a shortage from leaf symptoms; use the 17-element table and diagnosis guide.",
    "hormones": "Pick the hormone behind each farm practice.",
    "germination": "Sow four seeds under chosen water, warmth and depth; work out germination rate from a paper-towel test.",
    "stress": "Read the stress cards; predict yield loss from soil salinity.",
}
out = []; w = out.append
w("# Teacher's guide: Plant Physiology\n")
w("A free, offline-capable app in English, Chinese and Malay: https://stanleywoosweeleong.github.io/PlantPhysiology/ "
  "(scan the QR code in `docs/share/qr-code.png`). Topics follow chapter 1, Plant Science (Sains Tumbuhan), of the "
  "KSSM Form 5 Agriculture syllabus. The app's text is its own wording, and every fact links to a published source on its Sources page.\n")
w("This guide is generated from the app's text by `python3 tools/teacher_guide.py`.\n")
w("## 1. Textbook topics and where to find them\n")
w("| Textbook topic (KSSM Pertanian T5, Bab 1) | Lesson | In the app |")
w("|---|---|---|")
for topic, v, where in KSSM:
    w(f"| {topic} | {lesson[v]}. {J['views'][lesson[v]][0]} | {where} |")
w("")
w("## 2. Lessons at a glance\n")
w("| Lesson | What learners do | Mission (earns a star) |")
w("|---|---|---|")
for v in VIEWS[1:10]:
    i = lesson[v]
    w(f"| {i}. {J['views'][i][0]} | {TOOLS[v]} | {plain(J['missions'][v])} |")
w("")
w("Each lesson also has farm notes, a “Go deeper” panel of research findings, glossary words that open a definition when tapped, "
  "and a Listen button that reads the lesson aloud where the phone has a voice for the chosen language.\n")
w("## 3. Investigations (Try it yourself)\n")
for it in J["inv"]["items"]:
    w(f"### {it['title']}\n")
    w(f"*Time:* {it['time']}  ")
    w(f"*You need:* {'; '.join(plain(x) for x in it['need'])}.\n")
    for n, s in enumerate(it["steps"], 1):
        w(f"{n}. {plain(s)}")
    w(f"\n*Prediction question:* {it['q']}  ")
    w(f"*Expected result:* {plain(it['result'])}  ")
    w(f"*Why:* {plain(it['why'])}\n")
w("## 4. Quiz answer key\n")
w("The quiz has the same questions in all three languages. Option letters follow the order shown in the app.\n")
w("| # | Lesson | Question | Answer |")
w("|---|---|---|---|")
for n, (q, k, v) in enumerate(zip(J["quiz"]["items"], QKEY, QL), 1):
    w(f"| {n} | {lesson[v]} | {q[0]} | **{'ABC'[k]}**: {q[1][k]} |")
w("")
w("## 5. Good to know\n")
for line in [
    "Progress (stars, quiz answers, investigations tried) is saved only on the learner's own phone. “Reset all progress” on the Start page clears it.",
    "The tools use simplified models with typical values. They teach the principle; they do not replace local advice or soil and leaf tests.",
    "Translation review checklists for Malay and Chinese are in `docs/review/`.",
]:
    w(f"- {line}")
(root / "docs" / "teacher-guide.md").write_text("\n".join(out) + "\n", encoding="utf-8")
print("wrote docs/teacher-guide.md")
