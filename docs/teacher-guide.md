# Teacher's guide: Plant Physiology

A free, offline-capable app in English, Chinese and Malay: https://stanleywoosweeleong.github.io/PlantPhysiology/ (scan the QR code in `docs/share/qr-code.png`). Topics follow chapter 1, Plant Science (Sains Tumbuhan), of the KSSM Form 5 Agriculture syllabus. The app's text is its own wording, and every fact links to a published source on its Sources page.

This guide is generated from the app's text by `python3 tools/teacher_guide.py`.

## 1. Textbook topics and where to find them

| Textbook topic (KSSM Pertanian T5, Bab 1) | Lesson | In the app |
|---|---|---|
| Jenis tumbuhan: berbunga dan tidak berbunga; monokotiledon dan dikotiledon | 1. The plant | Plant explorer; monocot/dicot sorting game; card “Plants with and without flowers” (ferns, mosses, algae, cone-bearing plants; why fungi are not plants). |
| Faktor taburan kepelbagaian tumbuhan; kepentingan tumbuhan | 1. The plant | Card “Why plants matter, and where they grow”. |
| Struktur luaran: daun (bahagian, bentuk, daun majmuk) dan bunga | 1. The plant | Cards “Leaf parts and shapes” (with drawing) and “Parts of a flower”; flower cross-section; flower-to-fruit sequence. |
| Struktur dalaman: epidermis, korteks, xilem, floem, kambium, stomata | 1. The plant | Plant explorer cross-sections of root, stem and leaf, one button per tissue. |
| Keperluan asas tumbuhan: air, udara, cahaya matahari, tanah | 1. The plant | Card “What a plant needs” (Lesson 1), then in depth in Lessons 2 (light, CO₂), 3 (oxygen), 4 (water) and 6 (soil nutrients). |
| Fotosintesis: tindak balas cahaya dan gelap; faktor (keamatan cahaya, CO₂, suhu) | 2. Photosynthesis | Leaf simulator with light, CO₂ and temperature; card “Inside the chloroplast: two stages” with the word equation; C3/C4/CAM comparison. |
| Respirasi; hubungan fotosintesis dan respirasi; titik pampasan | 3. Respiration | Day-and-night sugar budget; break-even (compensation) point. |
| Penyerapan dan transpirasi: osmosis, rerambut akar, korteks, xilem, tarikan transpirasi, tindakan kapilari | 4. Water | Root-cell osmosis tool; drying-power meter; water's journey diagram; card “What lifts the water?” (transpiration pull, root pressure, guttation, capillary action). |
| Translokasi | 5. Transport | Sugar-flow (pressure-flow) diagram; leaves-and-fruit balance tool. |
| Pertumbuhan dan perkembangan: percambahan epigeal dan hipogeal; pertumbuhan primer dan sekunder | 8. Germination | Seed sowing simulator; card “Two ways seedlings come up”; card “Growing longer, growing thicker” (Lesson 1). |
| Faktor mempengaruhi pertumbuhan: genetik, tanah, iklim, biosis, pengawal atur pertumbuhan | 7. Hormones | Hormone practices game (Lesson 7); card “What affects growth” (Lesson 1); stress cards and salt calculator (Lesson 9); nutrients (Lesson 6). |

## 2. Lessons at a glance

| Lesson | What learners do | Mission (earns a star) |
|---|---|---|
| 1. The plant | Explore each organ and tissue; sort crops into monocots and dicots; step through flower to fruit. | Sort 5 crops in a row without a mistake. |
| 2. Photosynthesis | Change light, CO₂ and temperature on a leaf and read the photosynthesis rate; compare C3, C4 and CAM. | Push a C3 leaf above 30. Light alone will not get you there. |
| 3. Respiration | Balance a crop's day-time sugar income against day-and-night spending; find the break-even light. | Keep at least 75% of the day's sugar. |
| 4. Water | Move water into and out of a root cell; read the air's drying power; follow a drop from soil to air. | It is a hot day. Set 34 °C or more and still get the needle into the green band. |
| 5. Transport | Match leaf area to fruit load; follow sugar from source to sink. | Grow at least 12 fruits, all at full size. |
| 6. Nutrients | Fill the nutrient barrel; find a shortage from leaf symptoms; use the 17-element table and diagnosis guide. | Fill the barrel to the brim. |
| 7. Hormones | Pick the hormone behind each farm practice. | Pick the right hormone for 3 farm practices in a row. |
| 8. Germination | Sow four seeds under chosen water, warmth and depth; work out germination rate from a paper-towel test. | Bring up a healthy seedling from all four seeds. |
| 9. Stress | Read the stress cards; predict yield loss from soil salinity. | Find the salinity where rice loses half its yield. |

Each lesson also has farm notes, a “Go deeper” panel of research findings, glossary words that open a definition when tapped, and a Listen button that reads the lesson aloud where the phone has a voice for the chosen language.

## 3. Investigations (Try it yourself)

### Catch the water a plant gives off

*Time:* 30 to 60 minutes, on a sunny day  
*You need:* A healthy plant growing outdoors in the sun; 2 clear plastic bags of the same size; 2 rubber bands or twist ties; A pencil or dead stick about as thick as the plant's stem.

1. Slip one bag over a bunch of leaves and tie it tightly around the stem.
2. Tie the other bag tightly over the pencil, held at the same height close by. This is your control.
3. Wait 30 minutes in the sun, then compare the inside of the two bags.

*Prediction question:* Which bag will mist up more?  
*Expected result:* The bag over the leaves mists up and collects droplets; the control shows little or none. In humid air the control may mist a little too, from moisture already in the air it trapped.  
*Why:* The water came up from the roots and left the leaves through the stomata. This is transpiration.

### Watch water climb the xylem

*Time:* Half an hour to overnight  
*You need:* A white flower, such as a carnation, or a leafy celery stalk; A clear glass of water; Water-based food colouring; A knife (ask an adult).

1. Stir a few drops of food colouring into the water.
2. Cut the stem a few centimetres from the bottom and stand it in the coloured water straight away.
3. Check the petals or leaves after 30 minutes, and again the next day.
4. Cut across the stem and look closely at the cut end.

*Prediction question:* Where will the colour show up?  
*Expected result:* The white petals slowly take on the colour, and the cut stem shows coloured xylem vessels.  
*Why:* Water evaporating from the leaves and petals pulls the coloured water up through the xylem.

### Potato slices in salty water

*Time:* About 30 minutes  
*You need:* A potato; 2 cups of water; A teaspoon of salt; Paper and a pencil; A knife (ask an adult).

1. Cut two thin slices of the same size and trace around each one on paper.
2. Stir a teaspoon of salt into one cup. Leave the other cup plain.
3. Put one slice in each cup for about 30 minutes.
4. Pat the slices dry, lay each on its tracing and bend it gently.

*Prediction question:* What will the slice from the salty water be like?  
*Expected result:* The slice from plain water is a little bigger and stiffer. The slice from salty water is smaller and limp.  
*Why:* Water moves towards lower water potential. Salty water draws water out of the potato cells, so they shrink and go soft. Salty soil water makes it harder for roots to take water in for the same reason.

### Seedlings in the dark

*Time:* About 2 weeks  
*You need:* Quick seeds such as mung bean or maize; 4 small pots or cups of soil; A bright windowsill and a dark cupboard.

1. Sow the same number of seeds in each pot and water them.
2. Put half the pots in a bright place and half in a dark cupboard.
3. Keep watering for about two weeks, without letting light reach the dark pots.
4. Compare height, stem colour and leaves.

*Prediction question:* How will the seedlings grown in the dark look?  
*Expected result:* Seedlings grown in the dark have long stems and small leaves, and are white or yellow because they have no chlorophyll.  
*Why:* Without light a seedling cannot make chlorophyll, so it lives on its stored food and stretches upwards. Try one more: light a pot from one side only, and the shoots bend towards the light.

### One ripe fruit ripens another

*Time:* A few days  
*You need:* 2 similar unripe fruits, such as bananas, tomatoes or avocados; 1 ripe banana; A paper or plastic bag.

1. Put one unripe fruit in the bag with the ripe banana and close it loosely.
2. Leave the other unripe fruit out in the same room.
3. Check both every day and compare their colour and softness.

*Prediction question:* Which unripe fruit will probably ripen first?  
*Expected result:* The bagged fruit usually ripens sooner: ripe fruit gives off ethylene, and the bag keeps it around the unripe fruit. The difference may be small. Warmth matters too, and a cold room slows both.  
*Why:* Ethylene is the ripening hormone of fruits such as banana, tomato and avocado.

### How many of your seeds are alive?

*Time:* 3 to 7 days  
*You need:* 10 to 100 seeds; Paper towels; A plastic bag.

1. Count the seeds onto a damp paper towel and roll it up.
2. Keep it moist, not soaking, in a plastic bag at room temperature.
3. After 3 to 7 days, count the seeds that sprouted.
4. Use the calculator in Lesson 8 to work out how many seeds to sow.

*Prediction question:* If 35 of 50 seeds sprout, what is the germination rate?  
*Expected result:* 35 ÷ 50 × 100 = 70%. Below 85%, sow more seed to make up for it.  
*Why:* Seed slowly loses life in storage, faster when it is warm and damp. Testing before sowing avoids gaps in the field.

## 4. Quiz answer key

The quiz has the same questions in all three languages. Option letters follow the order shown in the app.

| # | Lesson | Question | Answer |
|---|---|---|---|
| 1 | 1 | Why can a durian tree be grafted but an oil palm cannot? | **A**: Durian has cambium and the palm does not |
| 2 | 2 | A leaf in full midday sun is already 'full' of light. What is most likely to raise its food-making now? | **B**: Fixing a water, nutrient or carbon dioxide shortage |
| 3 | 2 | Which crop keeps working best in strong sun and heat? | **C**: Maize (C4) |
| 4 | 3 | In the sugar-budget model in Lesson 3, the night gets warmer and everything else stays the same. What happens to the sugar kept for growth? | **A**: It goes down, because more is burned at night |
| 5 | 4 | A farmer drops a handful of fertiliser right at the base of a seedling. Next day it has wilted. Why? | **A**: The strong solution pulled water out of the roots |
| 6 | 4 | The soil is moist, but at 2 pm on a hot, dry, windy day the crop wilts. Why? | **A**: The air is pulling water out faster than roots can supply it |
| 7 | 5 | In marcotting, a ring of bark is removed from a branch. Why do roots form above the cut? | **B**: Sugar moving down the phloem collects there |
| 8 | 5 | A tree is carrying far more fruit than its leaves can feed. What is the result? | **A**: Many small fruits |
| 9 | 6 | The oldest leaves are yellowing first while the top stays green. Which shortage fits best? | **B**: Nitrogen |
| 10 | 6 | You apply plenty of nitrogen but potassium is very low. What happens to yield? | **B**: It stays held back by potassium |
| 11 | 7 | Why does one ripe mango speed up the ripening of the others in the box? | **A**: It releases ethylene gas |
| 12 | 2 | Seedlings raised in a dark corner are tall, thin and pale. What went wrong? | **B**: Too little light |
| 13 | 2 | Pineapple keeps its leaf pores closed in the hot day. When does it take in carbon dioxide? | **A**: At night |
| 14 | 9 | The soil salinity in a rice field is 7 dS/m. Using the salt calculator, about what yield should you expect? | **A**: About half |
| 15 | 7 | You pinch out the shoot tip of a chilli plant. Why does it become bushier? | **A**: The main source of auxin is gone, so side buds can grow |
| 16 | 8 | You sow tiny sawi seeds 5 cm deep. Few come up. Why? | **A**: Small seeds run out of stored food before the shoot reaches the surface |
| 17 | 8 | Maize seed sits in a waterlogged field for a week and rots. Why? | **B**: Water filled the soil pores and pushed out the oxygen the seeds need |
| 18 | 8 | Only 35 of 50 seeds sprouted in your paper-towel test. What should you do? | **C**: Sow more: divide the normal rate by 0.70 |
| 19 | 1 | Which part of a flower makes pollen? | **B**: The anther, on the stamen |
| 20 | 1 | A mushroom grows on a rotting log. Is it a plant? | **C**: No: fungi have no chlorophyll and are closer to animals |
| 21 | 1 | A leaf blade split into three separate leaflets is called… | **A**: a trifoliate (compound) leaf |
| 22 | 1 | Which tissue lets a durian trunk grow thicker every year? | **B**: The vascular cambium, a lateral meristem |
| 23 | 2 | In photosynthesis, where does the oxygen given off come from? | **C**: Water split in the light-dependent reactions |
| 24 | 4 | On a cool, humid morning there are drops of water along the edges of a crop's leaves, though it did not rain. What pushed them out? | **A**: Root pressure (guttation) |
| 25 | 8 | Bean seed leaves come up above the soil; maize seed leaves stay below. This is… | **B**: epigeal and hypogeal germination |
| 26 | 3 | A field stays waterlogged for days. Why do the roots start to struggle? | **B**: They run short of oxygen for respiration |
| 27 | 9 | A dry spell begins. What is one of the crop's first responses? | **A**: It closes its leaf pores and slows leaf growth |

## 5. Good to know

- Progress (stars, quiz answers, investigations tried) is saved only on the learner's own phone. “Reset all progress” on the Start page clears it.
- The tools use simplified models with typical values. They teach the principle; they do not replace local advice or soil and leaf tests.
- Translation review checklists for Malay and Chinese are in `docs/review/`.
