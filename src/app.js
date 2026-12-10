/* Plant Physiology: app logic. PACKS (language packs) is injected above this file by build.py. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const NS="http://www.w3.org/2000/svg";
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const calm=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const root=document.documentElement;
const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(m,k)=>o[k]!=null?o[k]:m);

/* ---------- language ---------- */
/* first launch = no valid saved language: show a picker; behind it, render in the phone's language */
let lang=store.get("cpfs-lang",null);
const FIRST_LAUNCH=!PACKS[lang];
if(FIRST_LAUNCH){const n=((navigator.languages&&navigator.languages[0])||navigator.language||"en").toLowerCase();
  lang=n.startsWith("zh")?"zh":(n.startsWith("ms")||n.startsWith("id"))?"ms":"en";}
let S=PACKS[lang].j,H=PACKS[lang].h;

/* ---------- theme ---------- */
const SUN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="var(--sunny)"/><g stroke="var(--sunny)" stroke-width="2" stroke-linecap="round"><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></g></svg>';
const MOON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z" fill="var(--ink)"/></svg>';
function isDark(){const t=root.getAttribute("data-theme");return t?t==="dark":!!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);}
function paintTheme(){$("themeBtn").innerHTML=isDark()?SUN:MOON;}
(function(){const t=store.get("cpfs-theme",null);if(t==="dark"||t==="light")root.setAttribute("data-theme",t);paintTheme();})();
/* text size: Normal, Large, Extra large; remembered on this phone */
const SIZES=[1,1.15,1.3];let sizeI=Math.max(0,SIZES.indexOf(store.get("cpfs-size",1)));
function paintSize(){root.style.setProperty("--fs",SIZES[sizeI]);const b=$("sizeBtn");if(!S)return;
  const t=fill(S.ui.textSizeNow,{s:S.ui.sizes[sizeI]});b.setAttribute("aria-label",t);b.title=t;}
paintSize();
$("sizeBtn").onclick=()=>{sizeI=(sizeI+1)%SIZES.length;store.set("cpfs-size",SIZES[sizeI]);paintSize();toast(fill(S.ui.textSizeNow,{s:S.ui.sizes[sizeI]}));};
$("themeBtn").onclick=()=>{const t=isDark()?"light":"dark";root.setAttribute("data-theme",t);store.set("cpfs-theme",t);paintTheme();};

/* ---------- references (kept in their original language) ---------- */
const REFS=[
 ["esau","Evert RF (2006). <i>Esau's Plant Anatomy: Meristems, Cells, and Tissues of the Plant Body</i>, 3rd edition. Wiley, Hoboken, NJ.","10.1002/0470047380"],
 ["taiz","Taiz L, Zeiger E, Møller IM, Murphy A (2015). <i>Plant Physiology and Development</i>, 6th edition. Sinauer Associates, Sunderland, MA.",""],
 ["hetherington","Hetherington AM, Woodward FI (2003). The role of stomata in sensing and driving environmental change. <i>Nature</i> 424: 901–908.","10.1038/nature01843"],
 ["apg","The Angiosperm Phylogeny Group (2016). An update of the Angiosperm Phylogeny Group classification for the orders and families of flowering plants: APG IV. <i>Botanical Journal of the Linnean Society</i> 181: 1–20.","10.1111/boj.12385"],
 ["grossmann","Grossmann K (2010). Auxin herbicides: current status of mechanism and mode of action. <i>Pest Management Science</i> 66: 113–120.","10.1002/ps.1860"],
 ["farquhar","Farquhar GD, von Caemmerer S, Berry JA (1980). A biochemical model of photosynthetic CO₂ assimilation in leaves of C₃ species. <i>Planta</i> 149: 78–90.","10.1007/BF00386231"],
 ["evans","Evans JR (1989). Photosynthesis and nitrogen relationships in leaves of C₃ plants. <i>Oecologia</i> 78: 9–19.","10.1007/BF00377192"],
 ["marschner","Marschner P, editor (2012). <i>Marschner's Mineral Nutrition of Higher Plants</i>, 3rd edition. Academic Press, London.","10.1016/C2009-0-63043-9"],
 ["ainsworth","Ainsworth EA, Long SP (2005). What have we learned from 15 years of free-air CO₂ enrichment (FACE)? A meta-analytic review of the responses of photosynthesis, canopy properties and plant production to rising CO₂. <i>New Phytologist</i> 165: 351–372.","10.1111/j.1469-8137.2004.01224.x"],
 ["sage","Sage RF, Kubien DS (2007). The temperature response of C₃ and C₄ photosynthesis. <i>Plant, Cell &amp; Environment</i> 30: 1086–1106.","10.1111/j.1365-3040.2007.01682.x"],
 ["ehleringer","Ehleringer J, Björkman O (1977). Quantum yields for CO₂ uptake in C₃ and C₄ plants. <i>Plant Physiology</i> 59: 86–90.","10.1104/pp.59.1.86"],
 ["zhu","Zhu X-G, Long SP, Ort DR (2010). Improving photosynthetic efficiency for greater yield. <i>Annual Review of Plant Biology</i> 61: 235–261.","10.1146/annurev-arplant-042809-112206"],
 ["marshall","Marshall B, Biscoe PV (1980). A model for C₃ leaves describing the dependence of net photosynthesis on irradiance. <i>Journal of Experimental Botany</i> 31: 29–39.","10.1093/jxb/31.1.29"],
 ["amthor","Amthor JS (2000). The McCree–de Wit–Penning de Vries–Thornley respiration paradigms: 30 years later. <i>Annals of Botany</i> 86: 1–20.","10.1006/anbo.2000.1175"],
 ["atkin","Atkin OK, Tjoelker MG (2003). Thermal acclimation and the dynamic response of plant respiration to temperature. <i>Trends in Plant Science</i> 8: 343–351.","10.1016/S1360-1385(03)00136-5"],
 ["peng","Peng S, Huang J, Sheehy JE, Laza RC, Visperas RM, Zhong X, Centeno GS, Khush GS, Cassman KG (2004). Rice yields decline with higher night temperature from global warming. <i>Proceedings of the National Academy of Sciences</i> 101: 9971–9975.","10.1073/pnas.0403720101"],
 ["bailey","Bailey-Serres J, Voesenek LACJ (2008). Flooding stress: acclimations and genetic diversity. <i>Annual Review of Plant Biology</i> 59: 313–339.","10.1146/annurev.arplant.59.032607.092752"],
 ["maurel","Maurel C, Verdoucq L, Luu D-T, Santoni V (2008). Plant aquaporins: membrane channels with multiple integrated functions. <i>Annual Review of Plant Biology</i> 59: 595–624.","10.1146/annurev.arplant.59.032607.092734"],
 ["munns","Munns R, Tester M (2008). Mechanisms of salinity tolerance. <i>Annual Review of Plant Biology</i> 59: 651–681.","10.1146/annurev.arplant.59.032607.092911"],
 ["buckley","Buckley TN (2005). The control of stomata by water balance. <i>New Phytologist</i> 168: 275–292.","10.1111/j.1469-8137.2005.01543.x"],
 ["scoffoni","Scoffoni C, Albuquerque C, Brodersen CR, Townes SV, John GP, Bartlett MK, Buckley TN, McElrone AJ, Sack L (2017). Outside-xylem vulnerability, not xylem embolism, controls leaf hydraulic decline during dehydration. <i>Plant Physiology</i> 173: 1197–1210.","10.1104/pp.16.01643"],
 ["gealy","Gealy DR (2005). Dynamics of pollen dispersal and confinement in U.S. rice. <i>APHIS Gene Confinement Workshop</i> (meeting abstract). USDA Agricultural Research Service.","","https://www.ars.usda.gov/research/publications/publication/?seqNo115=175279"],
 ["magneschi","Magneschi L, Perata P (2009). Rice germination and seedling growth in the absence of oxygen. <i>Annals of Botany</i> 103: 181–196.","10.1093/aob/mcn121"],
 ["kumarladha","Kumar V, Ladha JK (2011). Direct seeding of rice: recent developments and future research needs. <i>Advances in Agronomy</i> 111: 297–413.","10.1016/B978-0-12-387689-8.00001-1"],
 ["uaexgerm","Jennings J (2020). <i>How to Conduct a Seed Germination Test at Home</i>. FSA3149. University of Arkansas System Division of Agriculture, Cooperative Extension Service.","","https://www.uaex.uada.edu/publications/pdf/FSA-3149.pdf"],
 ["ucdrag","Bell M, Schweiger J, Madden N (2015). <i>Fact sheet: Seed germination testing (ragdoll)</i>. UC Davis International Programs Office.","","https://epakag.ucdavis.edu/vocational_training/factsheets/fs-seed-germination-test-ragdoll.pdf"],
 ["ncsudeep","Vann R, Stokes D (2020). <i>Soybean deep planting</i>. NC State Extension.","","https://content.ces.ncsu.edu/soybean-deep-planting"],
 ["wiebold","Wiebold WJ (2013). <i>Heavy rains exclude oxygen needed for seedling health from soils</i>. Integrated Pest &amp; Crop Management News, University of Missouri.","","https://ipm.missouri.edu/cropPest/2013/5/Heavy-Rains-Exclude-Oxygen-Needed-for-Seedling-Health-from-Soils"],
 ["faogene","FAO (2014). <i>Genebank Standards for Plant Genetic Resources for Food and Agriculture</i>, revised edition. FAO, Rome.","","https://www.fao.org/3/i3704e/i3704e.pdf"],
 ["oecdmaize","OECD (2003). <i>Consensus document on the biology of Zea mays subsp. mays (maize)</i>. Series on Harmonisation of Regulatory Oversight in Biotechnology No. 27, ENV/JM/MONO(2003)11. OECD, Paris.","","https://one.oecd.org/document/ENV/JM/MONO(2003)11/en/pdf"],
 ["faotree","FAO. <i>Collection, storage and treatment of tree seeds</i>, section 6: Seed storage. Food and Agriculture Organization of the United Nations.","","https://www.fao.org/4/ad226e/AD226E06.htm"],
 ["hochholdinger","Hochholdinger F, Woll K, Sauer M, Dembinsky D (2004). Genetic dissection of root formation in maize (<i>Zea mays</i>) reveals root-type specific developmental programmes. <i>Annals of Botany</i> 93: 359–368.","10.1093/aob/mch056"],
 ["jplbag", "NASA Jet Propulsion Laboratory (2024). <i>Transpiration demo</i> (science lesson). NASA/JPL Education.", "", "https://www.jpl.nasa.gov/edu/resources/lesson-plan/transpiration-demo/"],
 ["usgsbag", "U.S. Geological Survey (2016). <i>Transpiration from plant leaves</i>. The Water Cycle for Kids, USGS Water Science School.", "", "https://water.usgs.gov/edu/gallery/watercyclekids/transpiration-bag.html"],
 ["rhsdye", "Royal Horticultural Society. <i>Water transportation in plants</i> (school gardening resource). RHS, UK.", "", "https://www.rhs.org.uk/education-learning/school-gardening/resources/curriculum-linked/water-transportation-in-plants"],
 ["jicxylem", "Piercy J (2021). <i>Visualise xylem</i> (activity sheet). John Innes Centre, Norwich.", "", "https://www.jic.ac.uk/app/uploads/2020/03/Visualise-xylem.pdf"],
 ["vsvspotato", "Vanderbilt Student Volunteers for Science (2018). <i>Osmosis with potato slices</i> (lesson plan). Vanderbilt University.", "", "https://cdn.vanderbilt.edu/vu-my/wp-content/uploads/sites/1669/2018/07/14125824/Osmosis-in-Potato-Slices-Lesson-Plan.pdf"],
 ["sciampotato", "Science Buddies, Lohner S (2020). <i>Make a potato shrink—with saltwater</i>. Scientific American.", "", "https://www.scientificamerican.com/article/make-a-potato-shrink-with-saltwater/"],
 ["libreetiol", "Ha M, Morrow M, Algiers K. <i>Botany</i>, section 4.2.4: Etiolation and shade avoidance. LibreTexts / ASCCC OERI.", "", "https://bio.libretexts.org/Bookshelves/Botany/Botany_(Ha_Morrow_and_Algiers)/04:_Plant_Physiology_and_Regulation/4.02:_Environmental_Responses/4.2.04:_Etiolation_and_Shade_Avoidance"],
 ["nybgseed", "New York Botanical Garden. <i>Seedling science</i> (lesson, grades 2–8). NYBG.", "", "https://www.nybg.org/content/uploads/2017/03/Seedling_Science_Layout_1.pdf"],
 ["ucanrripe", "Blakey DW (2020). <i>Ripening fruit</i>. The Backyard Gardener, UC Agriculture and Natural Resources.", "", "https://ucanr.edu/blog/backyard-gardener/article/ripening-fruit"],
 ["umdethylene", "Capino A, Farcuh M (2024). <i>Ethylene and the regulation of fruit ripening</i>. University of Maryland Extension.", "", "https://extension.umd.edu/resource/ethylene-and-regulation-fruit-ripening"],
 ["openstax263", "Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 26.3: Angiosperms. OpenStax, Houston, TX.", "", "https://openstax.org/books/biology-2e/pages/26-3-angiosperms"],
 ["openstax301", "Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 30.1: The plant body. OpenStax, Houston, TX.", "", "https://openstax.org/books/biology-2e/pages/30-1-the-plant-body"],
 ["openstax302", "Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 30.2: Stems. OpenStax, Houston, TX.", "", "https://openstax.org/books/biology-2e/pages/30-2-stems"],
 ["openstax304", "Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 30.4: Leaves. OpenStax, Houston, TX.", "", "https://openstax.org/books/biology-2e/pages/30-4-leaves"],
 ["openstax311", "Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 31.1: Nutritional requirements of plants. OpenStax, Houston, TX.", "", "https://openstax.org/books/biology-2e/pages/31-1-nutritional-requirements-of-plants"],
 ["openstax81", "Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 8.1: Overview of photosynthesis. OpenStax, Houston, TX.", "", "https://openstax.org/books/biology-2e/pages/8-1-overview-of-photosynthesis"],
 ["openstax321", "Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 32.1: Reproductive development and structure. OpenStax, Houston, TX.", "", "https://openstax.org/books/biology-2e/pages/32-1-reproductive-development-and-structure"],
 ["openstax251", "Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 25.1: Early plant life. OpenStax, Houston, TX.", "", "https://openstax.org/books/biology-2e/pages/25-1-early-plant-life"],
 ["openstax253", "Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 25.3: Bryophytes. OpenStax, Houston, TX.", "", "https://openstax.org/books/biology-2e/pages/25-3-bryophytes"],
 ["openstax254", "Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 25.4: Seedless vascular plants. OpenStax, Houston, TX.", "", "https://openstax.org/books/biology-2e/pages/25-4-seedless-vascular-plants"],
 ["openstax262", "Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 26.2: Gymnosperms. OpenStax, Houston, TX.", "", "https://openstax.org/books/biology-2e/pages/26-2-gymnosperms"],
 ["openstax241", "Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 24.1: Characteristics of fungi. OpenStax, Houston, TX.", "", "https://openstax.org/books/biology-2e/pages/24-1-characteristics-of-fungi"],
 ["openstax264", "Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 26.4: The role of seed plants. OpenStax, Houston, TX.", "", "https://openstax.org/books/biology-2e/pages/26-4-the-role-of-seed-plants"],
 ["openstax442", "Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 44.2: Biogeography. OpenStax, Houston, TX.", "", "https://openstax.org/books/biology-2e/pages/44-2-biogeography"],
 ["openstax82", "Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 8.2: The light-dependent reactions of photosynthesis. OpenStax, Houston, TX.", "", "https://openstax.org/books/biology-2e/pages/8-2-the-light-dependent-reactions-of-photosynthesis"],
 ["ufgloss", "UF/IFAS Extension. <i>Florida Plant ID: glossary of botanical terms</i>. Florida Master Gardener Volunteer Program, University of Florida.", "", "https://gardeningsolutions.ifas.ufl.edu/mastergardener/resources/plantid/glossary/a-d/"],
 ["osuenv", "VanDerZanden AM (2008, reviewed 2024). <i>Environmental factors affecting plant growth</i>. EM 9903, Oregon State University Extension Service.", "", "https://extension.oregonstate.edu/gardening/techniques/environmental-factors-affecting-plant-growth"],
 ["osuhorm", "VanDerZanden AM (2012, reviewed 2024). <i>How hormones and growth regulators affect your plants</i>. EM 9902, Oregon State University Extension Service.", "", "https://extension.oregonstate.edu/gardening/techniques/plant-hormones-growth-regulators"],
 ["ncsudis", "NC State Extension. <i>Extension Gardener Handbook</i>, chapter 5: Diseases and disorders. North Carolina State University.", "", "https://content.ces.ncsu.edu/extension-gardener-handbook/5-diseases-and-disorders"],
 ["mumg2", "Trinklein D. <i>Plants and their environment</i>. MG2, Missouri Master Gardener Core Manual. University of Missouri Extension.", "", "https://extension.missouri.edu/publications/mg2"],
 ["librewater", "Ha M, Morrow M, Algiers K. <i>Botany</i>, section 4.5.1.4: Water absorption. LibreTexts / ASCCC OERI.", "", "https://bio.libretexts.org/Bookshelves/Botany/Botany_(Ha_Morrow_and_Algiers)/04%3A_Plant_Physiology_and_Regulation/4.05%3A_Transport/4.5.01%3A_Water_Transport/4.5.1.04%3A_Water_Absorption"],
 ["kimballxylem", "Kimball JW. <i>Xylem transport</i>, section 7.3 in Foundations of Form and Function. LibreTexts.", "", "https://bio.libretexts.org/Courses/Saint_Mary's_College_Notre_Dame_IN/Foundations_of_Form_and_Function/07%3A_Transport_and_Gas_Exchange/7.03%3A_Xylem_Transport"],
 ["saupewater", "Saupe SG (2009). <i>Water transport</i>. Plant Physiology (Biol 327) lecture notes, College of St. Benedict and St. John's University.", "", "https://employees.csbsju.edu/SSAUPE/biol327/Lecture/water-trans.htm"],
 ["libregerm", "Friedrich Finnern T, Ha M. <i>BIO 5: General Botany</i>, section 15.4: Germination. Norco College, LibreTexts.", "", "https://bio.libretexts.org/Courses/Norco_College/BIO_5%3A_General_Botany_(Friedrich_Finnern)/15%3A_Development/15.04%3A_Germination"],
 ["cfrseed", "U.S. Code of Federal Regulations (2025). 7 CFR §201.56-6: Legume or pea family, Fabaceae (seedling descriptions under the Federal Seed Act).", "", "https://www.govinfo.gov/content/pkg/CFR-2025-title7-vol3/pdf/CFR-2025-title7-vol3-sec201-56-6.pdf"],
 ["openstax74","Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 7.4: Oxidative phosphorylation. OpenStax, Houston, TX.","","https://openstax.org/books/biology-2e/pages/7-4-oxidative-phosphorylation"],
 ["tyree","Tyree MT (1997). The cohesion–tension theory of sap ascent: current controversies. <i>Journal of Experimental Botany</i> 48: 1753–1765.","10.1093/jxb/48.10.1753"],
 ["grossiord","Grossiord C, Buckley TN, Cernusak LA, Novick KA, Poulter B, Siegwolf RTW, Sperry JS, McDowell NG (2020). Plant responses to rising vapor pressure deficit. <i>New Phytologist</i> 226: 1550–1566.","10.1111/nph.16485"],
 ["white","White PJ, Broadley MR (2003). Calcium in plants. <i>Annals of Botany</i> 92: 487–511.","10.1093/aob/mcg164"],
 ["fao56","Allen RG, Pereira LS, Raes D, Smith M (1998). <i>Crop evapotranspiration: guidelines for computing crop water requirements</i>. FAO Irrigation and Drainage Paper 56. FAO, Rome.","","https://www.fao.org/4/x0490e/x0490e00.htm"],
 ["knoblauch","Knoblauch M, Knoblauch J, Mullendore DL, Savage JA, Babst BA, Beecher SD, Dodgen AC, Jensen KH, Holbrook NM (2016). Testing the Münch hypothesis of long distance phloem transport in plants. <i>eLife</i> 5: e15341.","10.7554/eLife.15341"],
 ["lemoine","Lemoine R, La Camera S, Atanassova R, et al. (2013). Source-to-sink transport of sugar and regulation by environmental factors. <i>Frontiers in Plant Science</i> 4: 272.","10.3389/fpls.2013.00272"],
 ["smith","Smith MR, Rao IM, Merchant A (2018). Source-sink relationships in crop plants and their influence on yield development and nutritional quality. <i>Frontiers in Plant Science</i> 9: 1889.","10.3389/fpls.2018.01889"],
 ["arnon","Arnon DI, Stout PR (1939). The essentiality of certain elements in minute quantity for plants with special reference to copper. <i>Plant Physiology</i> 14: 371–375.","10.1104/pp.14.2.371"],
 ["brown","Brown PH, Welch RM, Cary EE (1987). Nickel: a micronutrient essential for higher plants. <i>Plant Physiology</i> 85: 801–803.","10.1104/pp.85.3.801"],
 ["ploeg","van der Ploeg RR, Böhm W, Kirkham MB (1999). On the origin of the theory of mineral nutrition of plants and the law of the minimum. <i>Soil Science Society of America Journal</i> 63: 1055–1062.","10.2136/sssaj1999.6351055x"],
 ["hartemink","Hartemink AE, Barrow NJ (2023). Soil pH – nutrient relationships: the diagram. <i>Plant and Soil</i> 486: 209–215.","10.1007/s11104-022-05861-z"],
 ["santner","Santner A, Estelle M (2009). Recent advances and emerging trends in plant hormone signalling. <i>Nature</i> 459: 1071–1078.","10.1038/nature08122"],
 ["davies","Davies PJ, editor (2010). <i>Plant Hormones: Biosynthesis, Signal Transduction, Action!</i> 3rd edition. Springer, Dordrecht.","10.1007/978-1-4020-2686-7"],
 ["barry","Barry CS, Giovannoni JJ (2007). Ethylene and fruit ripening. <i>Journal of Plant Growth Regulation</i> 26: 143–159.","10.1007/s00344-007-9002-y"],
 ["chaves","Chaves MM, Maroco JP, Pereira JS (2003). Understanding plant responses to drought — from genes to the whole plant. <i>Functional Plant Biology</i> 30: 239–264.","10.1071/FP02076"],
 ["wahid","Wahid A, Gelani S, Ashraf M, Foolad MR (2007). Heat tolerance in plants: an overview. <i>Environmental and Experimental Botany</i> 61: 199–223.","10.1016/j.envexpbot.2007.05.011"],
 ["hatfield","Hatfield JL, Prueger JH (2015). Temperature extremes: effect on plant growth and development. <i>Weather and Climate Extremes</i> 10: 4–10.","10.1016/j.wace.2015.08.001"],
 ["maas","Maas EV, Hoffman GJ (1977). Crop salt tolerance — current assessment. <i>Journal of the Irrigation and Drainage Division, ASCE</i> 103: 115–134.","10.1061/JRCEA4.0001137"],
 ["fao29","Ayers RS, Westcot DW (1985). <i>Water quality for agriculture</i>. FAO Irrigation and Drainage Paper 29, Rev. 1. FAO, Rome.","","https://www.fao.org/4/t0234e/t0234e00.htm"],
 /* practical guidance sources, added after a review of uncited farm advice */
 ["postma","Postma JA, Hecht VL, Hikosaka K, Nord EA, Pons TL, Poorter H (2021). Dividing the pie: a quantitative review on plant density responses. <i>Plant, Cell &amp; Environment</i> 44: 1072–1094.","10.1111/pce.13968"],
 ["okco2","Poudel M, Dunn B (2023). <i>Greenhouse Carbon Dioxide Supplementation</i>. Fact Sheet HLA-6723. Oklahoma Cooperative Extension Service, Oklahoma State University.","","https://pods.okstate.edu/fact-sheets/HLA-6723.pdf"],
 ["umncorn","Coulter J, Naeve S, Malvick D, Fernandez F (reviewed 2021). <i>Flooded corn</i>. University of Minnesota Extension.","","https://extension.umn.edu/growing-corn/flooded-corn"],
 ["manik","Manik SMN, Pengilley G, Dean G, Field B, Shabala S, Zhou M (2019). Soil and crop management practices to minimize the impact of waterlogging on crop productivity. <i>Frontiers in Plant Science</i> 10: 140.","10.3389/fpls.2019.00140"],
 ["umdwilt","University of Maryland Extension (2023). <i>Wilting of vegetable plants</i>. Home and Garden Information Center, University of Maryland Extension.","","https://extension.umd.edu/resource/wilting-vegetable-plants"],
 ["faopostharvest","FAO (1989). <i>Prevention of post-harvest food losses: fruits, vegetables and root crops. A training manual</i>. FAO Training Series No. 17/2. FAO, Rome.","","https://www.fao.org/4/t0073e/t0073e00.htm"],
 ["ugadisease","Kashyap R (2026). <i>Disease Management in the Home Vegetable Garden</i>. Circular 862. University of Georgia Cooperative Extension.","","https://fieldreport.caes.uga.edu/publications/C862/disease-management-in-the-home-vegetable-garden/"],
 ["msu2","Jones C, Olson-Rutz K (2016). <i>Plant Nutrition and Soil Fertility</i>. Nutrient Management Module No. 2 (4449-2). Montana State University Extension.","","https://landresources.montana.edu/nm/documents/soilmodulepdf/4449-2.pdf"],
 ["msu9","McCauley A, Jones C, Jacobsen J (reprinted 2011). <i>Plant Nutrient Functions and Deficiency and Toxicity Symptoms</i>. Nutrient Management Module No. 9 (4449-9). Montana State University Extension.","","https://landresources.montana.edu/nm/documents/soilmodulepdf/4449-9.pdf"],
 ["fatima","Fatima Z, Ahmed M, Hussain M, Abbas G, Ul-Allah S, Ahmad S, et al. (2020). The fingerprints of climate warming on cereal crops phenology and adaptation options. <i>Scientific Reports</i> 10: 18013.","10.1038/s41598-020-74740-3"],
 ["umnseeds","University of Minnesota Extension (reviewed 2026). <i>Starting seeds indoors</i>. University of Minnesota Extension.","","https://extension.umn.edu/planting-and-growing-guides/starting-seeds-indoors"],
 ["openstax","Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 30.6: Plant sensory systems and responses. OpenStax, Houston, TX.","","https://openstax.org/books/biology-2e/pages/30-6-plant-sensory-systems-and-responses"],
 ["propg","Geneve RL, Wilson SB, Davies FT Jr (2023). <i>PropG: Plant Propagation Glossary</i> (girdling, layering, auxin, abscisic acid, gibberellin). University of Florida IFAS.","","https://propg.ifas.ufl.edu/05-cuttings/01-terminology/06-cuttingterms-girdling.html"],
 ["broschat_palm","Broschat TK. <i>Palm Morphology and Anatomy</i>. EDIS publication EP473. University of Florida IFAS Extension.","","https://ask.ifas.ufl.edu/publication/EP473"],
 ["umn_graft","University of Minnesota Libraries Publishing (2022). <i>The Science of Plants</i>, chapter 10.1: Grafts and wounds. Open textbook.","","https://open.lib.umn.edu/horticulture/chapter/10-1-grafts-and-wounds/"],
 ["chau_durian","Chau NM, Tan HV, Diczbalis Y, Guest DI (2004). Durian propagation and nursery practice. In: Drenth A, Guest DI (eds) <i>Diversity and management of Phytophthora in Southeast Asia</i>, pp. 200–205. ACIAR, Canberra.","","https://era.daf.qld.gov.au/id/eprint/10664/1/Durian%20propagation%20and%20nursery%20practice.pdf"],
 ["rossouw","Rossouw GC, Orr R, Bennett D, Bally ISE (2024). The roles of non-structural carbohydrates in fruiting: a review focusing on mango (<i>Mangifera indica</i>). <i>Functional Plant Biology</i> 51: FP23195.","10.1071/FP23195"],
 ["lopez_girdle","López R, Brossa R, Gil L, Pita P (2015). Stem girdling evidences a trade-off between cambial activity and sprouting and dramatically reduces plant transpiration due to feedback inhibition of photosynthesis and hormone signaling. <i>Frontiers in Plant Science</i> 6: 285.","10.3389/fpls.2015.00285"],
 ["osugi","Osugi A, Sakakibara H (2015). Q&amp;A: How do plants respond to cytokinins and what is their importance? <i>BMC Biology</i> 13: 102.","10.1186/s12915-015-0214-5"],
 ["kitinoja","Kitinoja L, Kader AA (2003). <i>Small-Scale Postharvest Handling Practices: A Manual for Horticultural Crops</i>, 4th edition. Postharvest Horticulture Series No. 8E. University of California, Davis.","","https://www.fao.org/4/ae075e/ae075e21.htm"],
 ["promusa","ProMusa. <i>Banana sucker</i>. Musapedia, ProMusa (Alliance of Bioversity International and CIAT).","","https://www.promusa.org/Banana+sucker"],
 /* photosynthesis types */
 ["langdale","Langdale JA (2011). C4 cycles: past, present, and future research on C4 photosynthesis. <i>The Plant Cell</i> 23: 3879–3892.","10.1105/tpc.111.092098"],
 ["sage_sultmanis","Sage RF, Sultmanis S (2016). Why are there no C4 forests? <i>Journal of Plant Physiology</i> 203: 55–68.","10.1016/j.jplph.2016.06.009"],
 ["ming","Ming R, et al. (2015). The pineapple genome and the evolution of CAM photosynthesis. <i>Nature Genetics</i> 47: 1435–1442.","10.1038/ng.3435"],
 ["yang2015","Yang X, Cushman JC, Borland AM, et al. (2015). A roadmap for research on crassulacean acid metabolism (CAM) to enhance sustainable food and bioenergy production in a hotter, drier world. <i>New Phytologist</i> 207: 491–504.","10.1111/nph.13393"],
 ["borland","Borland AM, Griffiths H, Hartwell J, Smith JAC (2009). Exploiting the potential of plants with crassulacean acid metabolism for bioenergy production on marginal lands. <i>Journal of Experimental Botany</i> 60: 2879–2896.","10.1093/jxb/erp118"],
 ["winter","Winter K, Holtum JAM (2014). Facultative crassulacean acid metabolism (CAM) plants: powerful tools for unravelling the functional elements of CAM photosynthesis. <i>Journal of Experimental Botany</i> 65: 3425–3441.","10.1093/jxb/eru063"],
 ["marshall07","Marshall JD, Brooks JR, Lajtha K (2007). Sources of variation in the stable isotopic composition of plants. In: Michener R, Lajtha K (eds) <i>Stable Isotopes in Ecology and Environmental Science</i>, 2nd edition, chapter 2. Blackwell.","","https://andrewsforest.oregonstate.edu/pubs/pdf/pub4334.pdf"],
 ["openstax8","Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 8.3: Using light energy to make organic molecules. OpenStax, Houston, TX.","","https://openstax.org/books/biology-2e/pages/8-3-using-light-energy-to-make-organic-molecules"],
 /* added after an app review */
 ["openstax305","Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 30.5: Transport of water and solutes in plants. OpenStax, Houston, TX.","","https://openstax.org/books/biology-2e/pages/30-5-transport-of-water-and-solutes-in-plants"],
 ["openstax303","Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 30.3: Roots. OpenStax, Houston, TX.","","https://openstax.org/books/biology-2e/pages/30-3-roots"],
 ["openstax322","Clark MA, Douglas M, Choi J (2018). <i>Biology 2e</i>, section 32.2: Pollination and fertilization. OpenStax, Houston, TX.","","https://openstax.org/books/biology-2e/pages/32-2-pollination-and-fertilization"],
 ["mg040","Balerdi C, Crane J. <i>Banana Growing in the Florida Home Landscape</i>. EDIS publication HS10/MG040. University of Florida IFAS Extension.","","https://edis.ifas.ufl.edu/publication/MG040"],
 ["moreno","Moreno-Villena JJ, Zhou H, Gilman IS, Tausta SL, Cheung CYM, Edwards EJ (2022). Spatial resolution of an integrated C4+CAM photosynthetic metabolism. <i>Science Advances</i> 8: eabn2349.","10.1126/sciadv.abn2349"],
 ["udcalcium","Johnson G (2022). <i>Calcium disorders in vegetables and fruits</i>. Weekly Crop Update, University of Delaware Cooperative Extension.","","https://sites.udel.edu/weeklycropupdate/?p=20474"],
 ["neumann","Neumann PM, Chamel A (1986). Comparative phloem mobility of nickel in nonsenescent plants. <i>Plant Physiology</i> 81: 689–691.","10.1104/pp.81.2.689"],
 ["brownhu","Brown PH, Hu H (1996). Phloem mobility of boron is species dependent: evidence for phloem mobility in sorbitol-rich species. <i>Annals of Botany</i> 77: 497–506.","10.1006/anbo.1996.0060"],
 ["miwa","Miwa K, Wakuta S, Takada S, Ide K, Takano J, Naito S, et al. (2013). Roles of BOR2, a boron exporter, in cross linking of rhamnogalacturonan II and root elongation under boron limitation in Arabidopsis. <i>Plant Physiology</i> 163: 1699–1709.","10.1104/pp.113.225995"],
 ["winterholtum","Winter K, Holtum JAM (2002). How closely do the δ13C values of crassulacean acid metabolism plants reflect the proportion of CO2 fixed during day and night? <i>Plant Physiology</i> 129: 1843–1851.","10.1104/pp.002915"],
 ["fu2011","Fu Q, Cheng L, Guo Y, Turgeon R (2011). Phloem loading strategies and water relations in trees and herbaceous plants. <i>Plant Physiology</i> 157: 1518–1527.","10.1104/pp.111.184820"],
 ["autio","Autio WR, Bramlage WJ. <i>Foliar Calcium Sprays for Apples</i>. Fact sheet F-119R. University of Massachusetts Extension.","","https://www.uvm.edu/~orchard/fruit/treefruit/tf_horticulture/AppleHortBasics/Readings/AutioFoliarCa.pdf"]
];
/* how far the lesson claims citing each source were compared with it (from the citation check) */
const CHECKED={full:"openstax321 ufgloss libregerm cfrseed jplbag usgsbag rhsdye jicxylem sciampotato libreetiol nybgseed ucanrripe umdethylene faotree uaexgerm ucdrag apg ainsworth ehleringer zhu peng buckley grossiord white fao56 knoblauch lemoine smith fao29 chaves hatfield bailey okco2 umncorn umdwilt ugadisease msu2 umnseeds openstax propg broschat_palm umn_graft chau_durian rossouw lopez_girdle osugi promusa openstax305 openstax303 openstax322 mg040 moreno udcalcium autio neumann winterholtum fu2011",
 partial:"openstax74 tyree arnon barry openstax251 openstax253 openstax254 openstax262 openstax241 openstax264 openstax442 openstax82 osuenv osuhorm ncsudis mumg2 librewater kimballxylem saupewater openstax263 openstax301 openstax302 openstax304 openstax311 openstax81 vsvspotato hochholdinger oecdmaize magneschi kumarladha ncsudeep wiebold faogene scoffoni amthor maas manik faopostharvest msu9 fatima kitinoja langdale ming marshall07 openstax8",abstract:"gealy hetherington grossmann farquhar evans sage marshall atkin maurel munns brown ploeg hartemink santner wahid postma yang2015 borland winter sage_sultmanis brownhu miwa"};
const chkOf=k=>Object.keys(CHECKED).find(c=>CHECKED[c].split(" ").includes(k))||"none";
const refNo={};let pendingRef=null,returnTo=null,pendingScroll=null;
$("refs").innerHTML=REFS.map((r,i)=>{refNo[r[0]]=i+1;
  const link=r[2]?` <a href="https://doi.org/${r[2]}" target="_blank" rel="noopener">doi:${r[2]}</a>`:(r[3]?` <a href="${r[3]}" target="_blank" rel="noopener">${new URL(r[3]).hostname.replace(/^www\./,"")}</a>`:"");
  return `<li id="ref-${r[0]}"><span lang="en">${r[1]}${link}</span> <span class="chk chk-${chkOf(r[0])}"></span></li>`;}).join("");
const cites=s=>s.replace(/\[\[(\w+)\]\]/g,(m,k)=>`<a class="cite" data-ref="${k}"></a>`);
function wireCites(){document.querySelectorAll("a.cite:not([href])").forEach(a=>{
  const k=a.getAttribute("data-ref");a.textContent="["+refNo[k]+"]";a.href="#sources";a.title=fill(S.ui.seeSource,{n:refNo[k]});
  a.addEventListener("click",e=>{e.preventDefault();pendingRef=k;if(VIEWS[cur]!=="sources")returnTo={view:VIEWS[cur],y:window.scrollY};if(location.hash==="#sources")route();else location.hash="sources";});});}

/* ---------- icons ---------- */
const IC={
 plant:'<path d="M20 37V17" stroke="var(--leaf)" stroke-width="3" stroke-linecap="round"/><path d="M20 23C8 23 5 12 5 6c11 0 15 7 15 17z" fill="var(--leaf)"/><path d="M20 28c11 0 14-8 14-14-10 0-14 6-14 14z" fill="var(--leaf)" opacity=".65"/>',
 light:'<circle cx="20" cy="20" r="8" fill="var(--sunny)"/><g stroke="var(--sunny)" stroke-width="3" stroke-linecap="round"><path d="M20 3v5M20 32v5M3 20h5M32 20h5M8 8l3.500 3.500M28.500 28.500L32 32M32 8l-3.500 3.500M11.500 28.500L8 32"/></g>',
 respiration:'<path d="M20 3c7 9 11 13 11 21a11 11 0 0 1-22 0c0-5 3-9 5-12 1 4 3 6 5 6 1-5 0-10 1-15z" fill="var(--sunny)"/><path d="M20 22c3 3 5 5 5 8a5 5 0 0 1-10 0c0-3 2-5 5-8z" fill="var(--warn)"/>',
 water:'<path d="M20 3C11 16 7 21 7 27a13 13 0 0 0 26 0c0-6-4-11-13-24z" fill="var(--water)"/><path d="M13 27a7 7 0 0 0 6 7" stroke="var(--surface)" stroke-width="2.500" fill="none" stroke-linecap="round"/>',
 transport:'<path d="M13 35V9M13 5l-6 8h12z" stroke="var(--water)" stroke-width="3" fill="var(--water)" stroke-linejoin="round"/><path d="M27 5v26M27 35l-6-8h12z" stroke="var(--sunny)" stroke-width="3" fill="var(--sunny)" stroke-linejoin="round"/>',
 nutrients:'<rect x="5" y="12" width="7" height="24" rx="2" fill="var(--soil)"/><rect x="14" y="5" width="7" height="31" rx="2" fill="var(--soil)"/><rect x="23" y="18" width="7" height="18" rx="2" fill="var(--warn)"/><rect x="32" y="9" width="5" height="27" rx="2" fill="var(--soil)"/><rect x="5" y="24" width="32" height="12" fill="var(--water)" opacity=".55"/>',
 germination:'<ellipse cx="20" cy="30" rx="9" ry="6" fill="var(--sunny)"/><path d="M20 25V12" stroke="var(--leaf)" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M20 16c-6 0-9-3-10-8 5 0 9 3 10 8zM20 13c5-1 8-4 8-9-5 1-8 4-8 9z" fill="var(--leaf)"/>',
 hormones:'<circle cx="20" cy="20" r="4" fill="var(--leaf)"/><g fill="none" stroke="var(--leaf)" stroke-width="2.500" stroke-linecap="round"><path d="M12 12a11 11 0 0 0 0 16M28 12a11 11 0 0 1 0 16"/><path d="M6.500 7a18 18 0 0 0 0 26M33.500 7a18 18 0 0 1 0 26" opacity=".5"/></g>',
 stress:'<rect x="16" y="4" width="8" height="24" rx="4" fill="none" stroke="var(--ink)" stroke-width="2"/><circle cx="20" cy="31" r="6" fill="var(--warn)"/><rect x="18" y="12" width="4" height="18" fill="var(--warn)"/>',
 target:'<circle cx="20" cy="20" r="16" fill="none" stroke="var(--sun)" stroke-width="3"/><circle cx="20" cy="20" r="9" fill="none" stroke="var(--sun)" stroke-width="3"/><circle cx="20" cy="20" r="3" fill="var(--sun)"/>',
 star:'<path d="M20 3l5 11 12 1.300-9 8 2.600 11.700L20 29l-10.600 6 2.600-11.700-9-8L15 14z" fill="var(--sunny)" stroke="var(--leaf)" stroke-width="1.500" stroke-linejoin="round"/>',
 tractor:'<circle cx="8" cy="17" r="5" fill="none" stroke="var(--sun)" stroke-width="2.500"/><circle cx="19" cy="18.500" r="3" fill="none" stroke="var(--sun)" stroke-width="2.500"/><path d="M5 11V5h7l2 6h6v5" fill="none" stroke="var(--sun)" stroke-width="2.500" stroke-linejoin="round"/>'
};
const icon=(k,vb)=>`<svg viewBox="0 0 ${vb||"40 40"}" aria-hidden="true">${IC[k]}</svg>`;

/* ---------- missions and stars ---------- */
const MKEYS=["plant","light","respiration","water","transport","nutrients","hormones","germination","stress"];
const NL=MKEYS.length;   // lessons are views 1..NL
let stars=store.get("cpfs-stars",{})||{};
function paintMissions(){
  const n=MKEYS.filter(k=>stars[k]).length;
  MKEYS.forEach(k=>{const m=$("ms-"+k),d=!!stars[k];m.className="mission"+(d?" done":"");
    m.innerHTML=icon(d?"star":"target")+`<span>${d?S.ui.missionDone:S.ui.mission}${S.missions[k]}</span>`+(d?`<button type="button" class="mbtn" data-replay="${k}">${S.ui.replay}</button>`:"");});
  $("resetAll").textContent=S.ui.resetAll;$("resetAll").hidden=!(n||answers.some(a=>a!=null)||Object.keys(invTried).length);
  $("starCount").textContent=n+"/"+NL;
  $("startProgress").textContent=n?fill(S.ui.progress,{n}):"";
  document.querySelectorAll("#sheetList a").forEach(a=>{a.querySelector(".st").textContent=stars[a.getAttribute("href").slice(1)]?"★":"";});
  document.querySelectorAll("#lessonCards a").forEach(a=>{const k=a.getAttribute("href").slice(1);a.classList.toggle("done",!!stars[k]);a.querySelector(".star").textContent=stars[k]?S.ui.cardDone:"";});
}
let ready=false,toastT;
function mission(k,ok){if(!ready||!ok||stars[k])return;stars[k]=true;store.set("cpfs-stars",stars);paintMissions();toast(S.ui.toast);confetti();}
function toast(msg){let t=document.querySelector(".toast");if(!t){t=document.createElement("div");t.className="toast";t.setAttribute("role","status");document.body.appendChild(t);}
  t.textContent=msg;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true},2600);}
function confetti(){if(calm)return;const cols=["var(--sunny)","var(--leaf)","var(--water)","var(--warn)"];
  for(let i=0;i<28;i++){const c=document.createElement("i");c.className="confetti";c.style.left=(Math.random()*96)+"%";c.style.background=cols[i%4];c.style.animationDelay=(Math.random()*0.3)+"s";document.body.appendChild(c);setTimeout(()=>c.remove(),1800);}}

/* ---------- navigation ---------- */
const VIEWS=["start","plant","light","respiration","water","transport","nutrients","hormones","germination","stress","investigate","quiz","glossary","sources"];
let cur=0;
function paintNav(){
  $("nav").innerHTML=VIEWS.map((v,i)=>`<a href="#${v}">${S.views[i][0]}</a>`).join("");
  $("sheetTitle").textContent=S.ui.menu;$("sheetClose").setAttribute("aria-label",S.ui.close);
  $("sheetList").innerHTML=VIEWS.map((v,i)=>(i===1||i===NL+1?"<hr>":"")+`<a href="#${v}"><span class="num">${i>=1&&i<=NL?i:""}</span><span>${S.views[i][0]}</span><span class="st"></span></a>`).join("");
  $("lessonCards").innerHTML=VIEWS.map((v,i)=>S.views[i][1]?`<a href="#${v}">${icon(v)}<h3>${i}. ${S.views[i][0]}</h3><span>${S.views[i][1]}</span><span class="star"></span></a>`:"").join("");
}
function paintDock(){
  [...$("nav").children,...$("sheetList").querySelectorAll("a")].forEach(a=>{if(a.getAttribute("href")==="#"+VIEWS[cur])a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
  $("progBar").style.width=(cur/(VIEWS.length-1)*100)+"%";
  $("prevBtn").disabled=cur===0;$("nextBtn").disabled=cur===VIEWS.length-1;
  $("prevBtn").setAttribute("aria-label",S.ui.back);$("prevBtn").title=S.ui.back;
  const nl=cur===0?S.ui.begin:S.ui.next;$("nextBtn").setAttribute("aria-label",nl);$("nextBtn").title=nl;$("nextBtn").classList.toggle("play",cur===0);
  $("whereLbl").textContent=(cur>=1&&cur<=NL?cur+". ":"")+S.views[cur][0];
  /* the spoken name starts with the words on the button (as WCAG 2.5.3 asks), so voice control can find it */
  $("whereBtn").setAttribute("aria-label",$("whereLbl").textContent+" ("+(cur>=1&&cur<=NL?fill(S.ui.lessonOf,{n:cur})+", ":"")+S.ui.menu+")");
  /* each page has its own title (tab, recent-apps list, history): "5. Transport · Plant Physiology" */
  document.title=cur===0?H.brand:(cur>=1&&cur<=NL?cur+". ":"")+S.views[cur][0]+" · "+H.brand;
  paintListen();
}
let routedOnce=false;
function route(){
  const h=(location.hash||"#start").slice(1);cur=Math.max(0,VIEWS.indexOf(h));
  drawView(VIEWS[cur]);   // first visit since the language was set: draw this page now
  /* tell screen readers the page changed; focus the new page's title unless the learner is stepping with Back/Next */
  if(routedOnce){const name=(cur>=1&&cur<=NL?fill(S.ui.lessonOf,{n:cur})+(lang==="zh"?"，":", "):"")+S.views[cur][0];
    $("pageSay").textContent="";setTimeout(()=>{$("pageSay").textContent=name;},50);
    const ae=document.activeElement,stepping=ae&&(ae.id==="prevBtn"||ae.id==="nextBtn");
    if(!stepping&&!pendingGloss&&!pendingRef&&pendingScroll==null){const h=$("view-"+VIEWS[cur]).querySelector("h2");if(h){h.setAttribute("tabindex","-1");setTimeout(()=>h.focus({preventScroll:true}),0);}}}
  routedOnce=true;
  if(VIEWS[cur]!=="plant"&&ffTimer){ffStop();drawFF();}
  if(tts.view&&VIEWS[cur]!==tts.view)ttsStop();   // stop reading aloud when the learner leaves that lesson
  if(VIEWS[cur]!=="germination"&&gTimer){gStop();drawGerm();}   // pause, keeping the current step, when the learner leaves the lesson
  VIEWS.forEach((v,i)=>{$("view-"+v).hidden=i!==cur});
  paintDock();
  if(!$("sheet").hidden){const c=$("sheetList").querySelector('[aria-current="page"]');if(c)c.scrollIntoView({block:"nearest"});}
  const a=$("nav").children[cur];if(a&&a.scrollIntoView)a.scrollIntoView({block:"nearest",inline:"center"});
  document.querySelectorAll("li.hit").forEach(l=>l.classList.remove("hit"));
  $("gpop").hidden=true;document.querySelectorAll(".gl.hit").forEach(l=>l.classList.remove("hit"));
  if(VIEWS[cur]==="glossary"&&pendingGloss){const g=$("gl-"+pendingGloss);if(g){g.classList.add("hit");g.scrollIntoView({block:"center"});}pendingGloss=null;}
  else if(VIEWS[cur]==="sources"&&pendingRef){const li=$("ref-"+pendingRef);li.classList.add("hit");li.scrollIntoView({block:"center"});pendingRef=null;}
  else if(pendingScroll!=null){window.scrollTo(0,pendingScroll);pendingScroll=null;}
  else window.scrollTo(0,0);
  if(VIEWS[cur]!=="sources"&&VIEWS[cur]!=="glossary")returnTo=null;
  paintBack();
}
window.addEventListener("hashchange",route);
function paintBack(){const b=$("backBtn"),on=!!returnTo&&(VIEWS[cur]==="sources"||VIEWS[cur]==="glossary")&&returnTo.view!==VIEWS[cur];b.hidden=!on;
  if(on){const i=VIEWS.indexOf(returnTo.view);b.textContent=fill(S.ui.backTo,{name:(i>=1&&i<=NL?i+". ":"")+S.views[i][0]});}}
$("backBtn").onclick=()=>{if(!returnTo)return;pendingScroll=returnTo.y;const v=returnTo.view;returnTo=null;location.hash=v;};
/* lesson menu, like a music player: the bottom bar shows the current lesson (tap it for the full list), a play button on the start page, and previous / next buttons that keep working while the list is open */
function sheet(open){
  const was=!$("sheet").hidden;if(open===was)return;
  $("sheet").hidden=$("sheetBack").hidden=!open;$("whereBtn").setAttribute("aria-expanded",open);
  /* the page behind is out of reach while the list is open; the player bar stays usable */
  document.querySelectorAll("header.bar,main").forEach(n=>{n.inert=open;});
  if(open){const a=$("sheetList").querySelector('[aria-current="page"]');if(a){a.scrollIntoView({block:"nearest"});a.focus();}}
  else if(document.activeElement&&$("sheet").contains(document.activeElement))$("whereBtn").focus();
}
$("whereBtn").onclick=()=>sheet($("sheet").hidden);
$("sheetClose").onclick=$("sheetBack").onclick=()=>sheet(false);
$("sheetList").addEventListener("click",e=>{if(e.target.closest("a"))sheet(false);});
document.addEventListener("keydown",e=>{if(e.key==="Escape")sheet(false);});
/* one step per tap: a quick second tap (a double tap) within half a second is ignored, so no lesson is skipped */
let navAt=0;const navOk=()=>{const t=Date.now();if(t-navAt<500)return false;navAt=t;return true;};
$("prevBtn").onclick=()=>{if(cur>0&&navOk())location.hash=VIEWS[cur-1]};
$("nextBtn").onclick=()=>{if(cur<VIEWS.length-1&&navOk())location.hash=VIEWS[cur+1]};

/* ---------- svg helpers ---------- */
function el(tag,attrs,text){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(text!=null)e.textContent=text;return e;}
function add(svg,tag,attrs,text){const e=el(tag,attrs,text);svg.appendChild(e);return e;}
function axes(svg,o){
  svg.textContent="";const L=46,R=22,T=12,B=40,W=o.W,H=o.H;
  const sx=x=>L+(x-o.x0)/(o.x1-o.x0)*(W-L-R),sy=y=>H-B-(y-o.y0)/(o.y1-o.y0)*(H-T-B);
  o.yt.forEach(t=>{add(svg,"line",{x1:L,x2:W-R,y1:sy(t),y2:sy(t),stroke:"var(--line)","stroke-width":1});add(svg,"text",{x:L-6,y:sy(t)+4,"text-anchor":"end"},t);});
  o.xt.forEach(t=>add(svg,"text",{x:sx(t),y:H-B+16,"text-anchor":"middle"},t));
  add(svg,"text",{x:(L+W-R)/2,y:H-6,"text-anchor":"middle"},o.xl);
  add(svg,"text",{x:14,y:(T+H-B)/2,"text-anchor":"middle","dominant-baseline":"central",transform:`rotate(-90 14 ${(T+H-B)/2})`},o.yl);
  return {sx,sy};
}
function path(svg,pts,s,color,width,dash){
  const a={d:pts.map((p,i)=>(i?"L":"M")+s.sx(p[0]).toFixed(1)+" "+s.sy(p[1]).toFixed(1)).join(""),fill:"none",stroke:color,"stroke-width":width,"stroke-linejoin":"round"};
  if(dash)a["stroke-dasharray"]=dash;add(svg,"path",a);
}
/* a small plant in a 300 x 250 box, ground at y=170. hl = part to keep bright (others dim), or null */
function plantGroup(hl){
  const g=el("g",{}),c=k=>(hl&&hl!==k?"dim":"");
  [[150,170,150,240,5],[150,180,105,228,3],[150,180,195,228,3],[150,195,78,214,3],[150,195,222,214,3]].forEach(r=>add(g,"line",{x1:r[0],y1:r[1],x2:r[2],y2:r[3],stroke:"#f0dfbe","stroke-width":r[4],"stroke-linecap":"round","class":c("root")}));
  const top=el("g",{"class":hl?"":"sway"});g.appendChild(top);
  add(top,"line",{x1:150,y1:172,x2:150,y2:54,stroke:"var(--leaf)","stroke-width":7,"stroke-linecap":"round","class":c("stem")});
  [[100,125,-25],[200,105,25],[105,82,-25]].forEach(l=>add(top,"ellipse",{cx:l[0],cy:l[1],rx:46,ry:15,transform:`rotate(${l[2]} ${l[0]} ${l[1]})`,fill:"var(--leaf)","class":c("leaf")}));
  add(top,"path",{d:"M182 118q10 4 8 16",stroke:"var(--leaf)","stroke-width":2.5,fill:"none","class":c("flower")});
  add(top,"circle",{cx:190,cy:144,r:11,fill:"var(--warn)","class":c("flower")});
  for(let k=0;k<6;k++){const an=k*Math.PI/3;add(top,"circle",{cx:150+16*Math.cos(an),cy:38+16*Math.sin(an),r:10,fill:"#f6c9dd","class":c("flower")});}
  add(top,"circle",{cx:150,cy:38,r:9,fill:"var(--sunny)","class":c("flower")});
  return g;
}
function backdrop(svg,w,h,gy){add(svg,"rect",{width:w,height:h,fill:"var(--sky)"});add(svg,"rect",{y:gy,width:w,height:h-gy,fill:"var(--soil)"});}
function sunAt(svg,x,y,r,op){const g=add(svg,"g",{opacity:op==null?1:op});const rays=add(g,"g",{"class":"spin"});
  for(let k=0;k<8;k++){const an=k*Math.PI/4;add(rays,"line",{x1:x+(r+5)*Math.cos(an),y1:y+(r+5)*Math.sin(an),x2:x+(r+13)*Math.cos(an),y2:y+(r+13)*Math.sin(an),stroke:"var(--sunny)","stroke-width":4,"stroke-linecap":"round"});}
  add(g,"circle",{cx:x,cy:y,r:r,fill:"var(--sunny)"});return g;}
const lbl=(svg,x,y,t,anchor,fl)=>add(svg,"text",{x,y,"text-anchor":anchor||"start",style:`font-weight:700;font-size:16px;fill:${fl||"var(--ink)"}`},t);

/* ---------- hero ---------- */
function drawHero(){const svg=$("hero"),h=S.hero;svg.textContent="";backdrop(svg,360,250,170);sunAt(svg,306,42,20);
  const p=plantGroup(null);p.setAttribute("transform","translate(30,0)");svg.appendChild(p);
  const arrow=(d,col)=>add(svg,"path",{d,fill:"none",stroke:col,"stroke-width":3,"stroke-dasharray":"6 6","stroke-linecap":"round","class":"ray"});
  arrow("M286 60L240 96","var(--sunny)");lbl(svg,250,70,h.light,"end");
  arrow("M340 128H268","var(--muted)");lbl(svg,350,150,h.co2,"end");
  arrow("M112 76L62 46","var(--water)");lbl(svg,12,36,h.o2);
  arrow("M96 238L160 208","#bfe3f7");lbl(svg,10,200,h.water1,"start","#fff");lbl(svg,10,218,h.water2,"start","#fff");
  arrow("M198 176V226","var(--sunny)");lbl(svg,216,206,h.sugar,"start","#fff");
}

/* ---------- plant explorer ---------- */
/* which organ to highlight on the whole plant, and which magnified view (if any) shows the part */
const PART_ORGAN=["root","stem","leaf","flower","leaf","stem","stem","stem","stem","stem"];
/* button order: organs from the ground up, then tissues from the outside in (epidermis and its pores, cortex, phloem, cambium, xylem) */
const PART_ORDER=[0,1,2,3,8,4,9,6,7,5];
const PART_VIEW=["root","all","leafsec","flower","leaf","xylem","phloem","cambium","epidermis","cortex"];
let plSel=2;
/* small whole plant in the corner, with a ring showing where the magnified view comes from */
function locator(svg,organ){
  const g=add(svg,"g",{transform:"translate(6,6) scale(.25)"});
  add(g,"rect",{width:300,height:250,rx:24,fill:"var(--sky)"});add(g,"rect",{y:170,width:300,height:80,fill:"var(--soil)"});
  g.appendChild(plantGroup(organ));
  const at=organ==="leaf"?[100,125]:organ==="root"?[150,206]:organ==="flower"?[150,40]:[150,148];
  const x=6+at[0]*.25,y=6+at[1]*.25;
  add(svg,"circle",{cx:x,cy:y,r:7,fill:"none",stroke:"var(--ink)","stroke-width":2});
  return [x,y];
}
function callout(svg,x1,y1,x2,y2,text,anchor){
  add(svg,"line",{x1,y1,x2,y2,stroke:"var(--ink)","stroke-width":1.5});
  add(svg,"circle",{cx:x1,cy:y1,r:3,fill:"var(--ink)"});
  const mid=anchor==="middle";
  add(svg,"text",{x:mid?x2:x2+(anchor==="end"?-4:4),y:mid?y2+15:y2+5,"text-anchor":anchor||"start",style:"font-weight:700;font-size:13px;fill:var(--ink)"},text);
}
/* stem cross-section: epidermis, cortex, a ring of bundles (phloem outside, cambium, xylem inside), pith */
function drawStemX(svg,hl){
  /* hl = one tissue to highlight, or "all" for a labelled overview (drawn a little smaller to make room for labels) */
  const X=S.plx,all=hl==="all",cx=182,cy=132,R=102,on=k=>all||hl===k?"":"dim";
  const k=all?.8:1,ox=all?204:cx,oy=all?136:cy,map=(x,y)=>[ox+(x-cx)*k,oy+(y-cy)*k];
  add(svg,"rect",{width:300,height:250,fill:"var(--sunk)"});
  const [lx,ly]=locator(svg,"stem");
  const g=add(svg,"g",{transform:`translate(${ox} ${oy}) scale(${k}) translate(${-cx} ${-cy})`});
  add(svg,"line",{x1:lx+6,y1:ly+4,x2:map(cx-R*.72,cy-R*.72)[0],y2:map(cx-R*.72,cy-R*.72)[1],stroke:"var(--ink)","stroke-width":1.5,"stroke-dasharray":"4 4"});
  add(g,"circle",{cx,cy,r:R,fill:"var(--leaf-soft)"});
  if(hl==="cortex"){add(g,"circle",{cx,cy,r:(R-6+80)/2,fill:"none",stroke:"var(--sunny)","stroke-width":R-6-80,opacity:.45});add(g,"circle",{cx,cy,r:R-6,fill:"none",stroke:"var(--sunny)","stroke-width":2});add(g,"circle",{cx,cy,r:80,fill:"none",stroke:"var(--sunny)","stroke-width":2});}
  add(g,"circle",{cx,cy,r:R-2,fill:"none",stroke:"var(--leaf)","stroke-width":7,"class":on("epidermis")});
  if(hl==="epidermis")add(g,"circle",{cx,cy,r:R+3,fill:"none",stroke:"var(--sunny)","stroke-width":2.5});
  add(g,"circle",{cx,cy,r:34,fill:"var(--surface)",stroke:"var(--line)","stroke-width":1.5});
  add(g,"text",{x:cx,y:cy+5,"text-anchor":"middle"},X.pith);
  add(g,"circle",{cx,cy,r:63,fill:"none",stroke:"var(--warn)","stroke-width":hl==="cambium"?4:2,"class":on("cambium")});
  for(let n=0;n<8;n++){
    const b=add(g,"g",{transform:`translate(${cx} ${cy}) rotate(${n*45+22.5}) translate(63 0)`});
    add(b,"ellipse",{cx:13,cy:0,rx:11,ry:15,fill:"var(--sunny)","class":on("phloem")});
    add(b,"ellipse",{cx:-12,cy:0,rx:13,ry:16,fill:"var(--water)","class":on("xylem")});
    [[-14,-7],[-7,4],[-17,6],[-10,-10]].forEach(c=>add(b,"circle",{cx:c[0],cy:c[1],r:3,fill:"var(--surface)","class":on("xylem")}));
    add(b,"line",{x1:0,y1:-16,x2:0,y2:16,stroke:"var(--warn)","stroke-width":hl==="cambium"?4:2,"class":on("cambium")});
  }
  const pt=(deg,r)=>map(cx+r*Math.cos(deg*Math.PI/180),cy+r*Math.sin(deg*Math.PI/180));
  if(all){
    const P=S.parts;
    callout(svg,...pt(225,R-2),108,86,P[8][0],"end");
    callout(svg,...pt(202.5,76),108,116,P[6][0],"end");
    callout(svg,...pt(180,88),108,146,X.cortex,"end");
    callout(svg,...pt(180,63),108,176,P[7][0],"end");
    callout(svg,...pt(157.5,51),108,206,P[5][0],"end");
  }else{
    if(hl!=="cortex")add(svg,"text",{x:cx+48,y:cy-R+38,"text-anchor":"middle"},X.cortex);
    const tgt={cortex:pt(67.5,88),xylem:pt(67.5,51),phloem:pt(67.5,76),cambium:pt(67.5,63),epidermis:pt(67.5,R-2)}[hl];
    if(tgt)callout(svg,tgt[0],tgt[1],70,236,S.parts[PART_VIEW.indexOf(hl)][0],"end");
    if(hl==="xylem")lbl(svg,8,206,X.up,"start","var(--water)");
    if(hl==="phloem")lbl(svg,8,206,X.down,"start","var(--sun)");
  }
  lbl(svg,294,22,X.stemX,"end");
}
/* leaf cut across: skins, palisade and spongy cells, a vein, and a pore on the underside */
function drawLeafSec(svg){
  const X=S.plx,x0=122,x1=292;
  add(svg,"rect",{width:300,height:250,fill:"var(--sunk)"});
  for(let k=0;k<3;k++)add(svg,"line",{x1:200+k*30,y1:34,x2:186+k*30,y2:70,stroke:"var(--sunny)","stroke-width":3,"stroke-dasharray":"6 6","stroke-linecap":"round","class":"ray"});
  add(svg,"line",{x1:x0,y1:75,x2:x1,y2:75,stroke:"var(--ink)","stroke-width":2});
  for(let x=x0;x<x1;x+=15)add(svg,"rect",{x,y:76,width:15,height:14,fill:"var(--surface)",stroke:"var(--leaf)","stroke-width":1});
  for(let x=x0+1;x<x1-10;x+=14){add(svg,"rect",{x,y:92,width:12,height:48,rx:5,fill:"var(--leaf)"});
    [102,116,130].forEach(y=>add(svg,"circle",{cx:x+6,cy:y,r:2.4,fill:"var(--leaf-soft)"}));}
  const far=(x,y,c,r)=>Math.hypot(x-c[0],y-c[1])>r;
  for(let r=0;r<4;r++)for(let c=0;c<12;c++){const x=x0+8+c*15+(r%2?7:0),y=150+r*14+((c*7)%5)-2;
    if(x<x1-6&&far(x,y,[200,168],27)&&far(x,y,[148,174],13)&&far(x,y,[250,190],15))add(svg,"circle",{cx:x,cy:y,r:7.5,fill:"var(--leaf)",opacity:.75});}
  add(svg,"circle",{cx:200,cy:168,r:19,fill:"var(--surface)",stroke:"var(--leaf)","stroke-width":2});
  add(svg,"path",{d:"M186 166a14 14 0 0 1 28 0z",fill:"var(--water)"});
  add(svg,"path",{d:"M186 170a14 14 0 0 0 28 0z",fill:"var(--sunny)"});
  [[193,160],[200,157],[207,160]].forEach(c=>add(svg,"circle",{cx:c[0],cy:c[1],r:2.4,fill:"var(--surface)"}));
  for(let x=x0;x<x1;x+=15)if(x+15<242||x>258)add(svg,"rect",{x,y:198,width:15,height:14,fill:"var(--surface)",stroke:"var(--leaf)","stroke-width":1});
  add(svg,"line",{x1:x0,y1:213,x2:x1,y2:213,stroke:"var(--ink)","stroke-width":2});
  [244,256].forEach(x=>add(svg,"ellipse",{cx:x,cy:205,rx:5,ry:8,fill:"var(--leaf)",stroke:"var(--ink)","stroke-width":1}));
  const [lx,ly]=locator(svg,"leaf");
  add(svg,"line",{x1:lx+6,y1:ly+4,x2:x0,y2:76,stroke:"var(--ink)","stroke-width":1.5,"stroke-dasharray":"4 4"});
  callout(svg,130,83,116,96,X.upEpi,"end");
  callout(svg,135,118,116,124,X.pal,"end");
  callout(svg,137,152,116,152,X.spg,"end");
  callout(svg,148,174,116,180,X.air,"end");
  callout(svg,134,206,116,208,X.loEpi,"end");
  callout(svg,200,187,188,222,X.vein,"middle");
  callout(svg,250,212,264,222,S.parts[4][0],"middle");
  lbl(svg,294,22,X.leafSec,"end");
}
/* flower cut in half: sepals, petals, stamens, and the pistil (stigma, style, ovary with ovules) */
function drawFlowerSec(svg){
  const X=S.plx,c=210,PK="#f6c9dd",ink="var(--ink)";
  add(svg,"rect",{width:300,height:250,fill:"var(--sunk)"});
  add(svg,"rect",{x:c-4,y:212,width:8,height:38,fill:"var(--leaf)"});
  add(svg,"path",{d:`M${c-8} 200C${c-40} 120 ${c-80} 96 ${c-74} 78C${c-50} 82 ${c-22} 130 ${c-4} 196z`,fill:PK,stroke:"#c98aa6","stroke-width":1.5});
  add(svg,"path",{d:`M${c+8} 200C${c+40} 120 ${c+80} 96 ${c+74} 78C${c+50} 82 ${c+22} 130 ${c+4} 196z`,fill:PK,stroke:"#c98aa6","stroke-width":1.5});
  add(svg,"path",{d:`M${c-10} 206C${c-30} 210 ${c-50} 204 ${c-58} 190C${c-40} 192 ${c-24} 196 ${c-8} 198z`,fill:"var(--leaf)"});
  add(svg,"path",{d:`M${c+10} 206C${c+30} 210 ${c+50} 204 ${c+58} 190C${c+40} 192 ${c+24} 196 ${c+8} 198z`,fill:"var(--leaf)"});
  add(svg,"ellipse",{cx:c,cy:206,rx:22,ry:9,fill:"var(--leaf)"});
  [[-10,-34,110],[10,34,110],[-14,-50,132],[14,50,132]].forEach(([b,t,y])=>{
    add(svg,"path",{d:`M${c+b} 198Q${c+t*.6} 160 ${c+t} ${y}`,fill:"none",stroke:"#c9b26a","stroke-width":2.5});
    add(svg,"ellipse",{cx:c+t,cy:y-6,rx:5,ry:9,fill:"var(--sun)",stroke:ink,"stroke-width":1});});
  [[-44,94],[-40,86],[44,94],[48,100]].forEach(([dx,y])=>add(svg,"circle",{cx:c+dx,cy:y,r:2.2,fill:"var(--sunny)",stroke:ink,"stroke-width":.6}));
  add(svg,"ellipse",{cx:c,cy:180,rx:17,ry:22,fill:"var(--leaf-soft)",stroke:"var(--leaf)","stroke-width":2});
  [[-6,172],[6,172],[-6,186],[6,186]].forEach(([dx,y])=>add(svg,"circle",{cx:c+dx,cy:y,r:4,fill:"var(--surface)",stroke:"var(--leaf)","stroke-width":1.2}));
  add(svg,"rect",{x:c-3,y:98,width:6,height:62,fill:"var(--leaf)"});
  add(svg,"ellipse",{cx:c,cy:96,rx:12,ry:6,fill:"var(--warn)"});
  const [lx,ly]=locator(svg,"flower");
  add(svg,"line",{x1:lx+6,y1:ly+4,x2:c-74,y2:78,stroke:ink,"stroke-width":1.5,"stroke-dasharray":"4 4"});
  callout(svg,c-8,96,112,82,X.stigma,"end");
  callout(svg,c-34,104,112,108,X.anther,"end");
  callout(svg,c-63,98,112,136,X.petal,"end");
  callout(svg,c-17,172,112,164,X.ovary,"end");
  callout(svg,c-6,186,112,192,X.ovule,"end");
  callout(svg,c-48,198,112,220,X.sepal,"end");
  lbl(svg,294,22,X.flowerSec,"end");
}
/* root cross-section: root hairs reaching into the soil, cortex, endodermis, and a central core with xylem arms and phloem between them */
function drawRootX(svg){
  const X=S.plx,cx=200,cy=138,R=66,RT="#f0dfbe",ink="var(--ink)";
  add(svg,"rect",{width:300,height:250,fill:"var(--sunk)"});
  for(let k=0;k<46;k++){const a=k*2.4,d=96+(k*37%60),x=cx+d*Math.cos(a),y=cy+d*Math.sin(a)*.9;
    if(x>108&&x<296&&y>34&&y<246)add(svg,"circle",{cx:x.toFixed(1),cy:y.toFixed(1),r:3+(k*13%6),fill:"var(--soil)",opacity:.4});}
  const hairs=[[15,26],[50,28],[82,22],[115,27],[150,24],[205,28],[240,25],[272,22],[308,27],[340,26]];
  const pt=(deg,r)=>[cx+r*Math.cos(deg*Math.PI/180),cy+r*Math.sin(deg*Math.PI/180)];
  hairs.forEach(([a,l])=>{const [x1,y1]=pt(a,R-2),[xm,ym]=pt(a+6,R+l*.55),[x2,y2]=pt(a+3,R+l);
    const d=`M${x1.toFixed(1)} ${y1.toFixed(1)}Q${xm.toFixed(1)} ${ym.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    add(svg,"path",{d,fill:"none",stroke:ink,"stroke-width":7,"stroke-linecap":"round"});
    add(svg,"path",{d,fill:"none",stroke:RT,"stroke-width":4,"stroke-linecap":"round"});});
  [[50,28],[308,27]].forEach(([a,l])=>{const [x1,y1]=pt(a+3,R+l+24),[x2,y2]=pt(a+3,R+l+4);
    add(svg,"line",{x1,y1,x2,y2,stroke:"var(--water)","stroke-width":3,"stroke-dasharray":"5 5","stroke-linecap":"round","class":"ray"});});
  add(svg,"circle",{cx,cy,r:R,fill:RT,stroke:ink,"stroke-width":2});
  [[57,20,7],[45,16,6.5],[34,12,6]].forEach(([r,n,cr])=>{for(let k=0;k<n;k++){const [x,y]=pt(k*360/n+(r%2?9:0),r);
    add(svg,"circle",{cx:x.toFixed(1),cy:y.toFixed(1),r:cr,fill:"var(--surface)",stroke:"var(--line)","stroke-width":1.2});}});
  add(svg,"circle",{cx,cy,r:26,fill:"var(--leaf-soft)",stroke:"var(--warn)","stroke-width":3.5});
  [0,90,180,270].forEach(a=>{const [x,y]=pt(a,15);add(svg,"ellipse",{cx:x.toFixed(1),cy:y.toFixed(1),rx:5.5,ry:5.5,fill:"var(--sunny)"});});
  add(svg,"path",{d:[45,135,225,315].map((a,i)=>{const [x1,y1]=pt(a-10,7),[x2,y2]=pt(a,22),[x3,y3]=pt(a+10,7);return `${i?"L":"M"}${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${x3.toFixed(1)} ${y3.toFixed(1)}`;}).join("")+"Z",fill:"var(--water)"});
  [45,135,225,315].forEach(a=>{const [x,y]=pt(a,15);add(svg,"circle",{cx:x.toFixed(1),cy:y.toFixed(1),r:2.6,fill:"var(--surface)"});});
  const [lx,ly]=locator(svg,"root");
  add(svg,"line",{x1:lx+6,y1:ly+4,x2:pt(250,R)[0],y2:pt(250,R)[1],stroke:ink,"stroke-width":1.5,"stroke-dasharray":"4 4"});
  const P=S.parts;
  callout(svg,...pt(208,R+14),98,96,X.hair,"end");
  callout(svg,...pt(180,45),98,128,X.cortex,"end");
  callout(svg,...pt(165,26),98,160,X.endo,"end");
  callout(svg,...pt(135,15),98,192,P[5][0],"end");
  callout(svg,...pt(90,15),98,224,P[6][0],"end");
  add(svg,"rect",{x:104,y:0,width:196,height:30,fill:"var(--sunk)"});
  lbl(svg,294,22,X.rootX,"end");
  lbl(svg,296,46,S.os.in,"end","var(--water)");
}
/* underside of a leaf: skin cells with pairs of guard cells around each pore */
function drawLeafX(svg){
  const X=S.plx;
  add(svg,"rect",{width:300,height:250,fill:"var(--sunk)"});
  const cells=add(svg,"g",{});
  for(let r=0;r<9;r++)for(let c=0;c<9;c++){const x=112+c*28+(r%2?14:0),y=34+r*26;
    add(cells,"path",{d:`M${x} ${y-14}l13 7v14l-13 7l-13-7v-14z`,fill:"var(--surface)",stroke:"var(--leaf)","stroke-width":1.2,opacity:.85});}
  const st=[[176,96],[262,70],[232,168],[156,206]];
  st.forEach(([x,y],i)=>{
    add(svg,"ellipse",{cx:x,cy:y,rx:26,ry:30,fill:"var(--surface)",stroke:"var(--leaf)","stroke-width":1.2});
    add(svg,"ellipse",{cx:x,cy:y,rx:5,ry:15,fill:"var(--night)"});
    [-1,1].forEach(sg=>{add(svg,"ellipse",{cx:x+sg*11,cy:y,rx:8,ry:20,fill:"var(--leaf)"});
      [[-7],[0],[7]].forEach(d=>add(svg,"circle",{cx:x+sg*12,cy:y+d[0],r:2.2,fill:"var(--leaf-soft)"}));});
  });
  add(svg,"rect",{x:0,y:0,width:104,height:250,fill:"var(--sunk)"});
  const [lx,ly]=locator(svg,"leaf");
  add(svg,"line",{x1:lx+6,y1:ly+4,x2:122,y2:40,stroke:"var(--ink)","stroke-width":1.5,"stroke-dasharray":"4 4"});
  callout(svg,165,112,100,146,X.guard,"end");
  callout(svg,176,96,100,104,X.pore,"end");
  add(svg,"rect",{x:104,y:0,width:196,height:30,fill:"var(--sunk)"});
  lbl(svg,294,22,X.leafX,"end");
}
function drawPlant(){
  $("pl-seg").innerHTML=PART_ORDER.map(i=>`<button data-i="${i}" aria-pressed="${i===plSel}">${S.parts[i][0]}</button>`).join("");
  const p=S.parts[plSel],svg=$("pl-svg"),v=PART_VIEW[plSel];svg.textContent="";
  if(v==="leaf")drawLeafX(svg);
  else if(v==="root")drawRootX(svg);
  else if(v==="leafsec")drawLeafSec(svg);
  else if(v==="flower")drawFlowerSec(svg);
  else if(v)drawStemX(svg,v);
  else{backdrop(svg,300,250,170);svg.appendChild(plantGroup(PART_ORGAN[plSel]));}
  const X=S.plx,title={root:X.rootX,all:X.stemX,leafsec:X.leafSec,flower:X.flowerSec,leaf:X.leafX}[v]||(v?X.stemX+": "+p[0]:"");
  svg.setAttribute("aria-label",title||fill(S.aria.plWhole,{part:p[0].toLowerCase()}));
  $("pl-name").textContent=p[1];$("pl-what").innerHTML=cites(p[2]);$("pl-farm").innerHTML=cites(p[3]);wireCites();
}
$("pl-seg").addEventListener("click",e=>{const b=e.target.closest("button");if(b){plSel=+b.getAttribute("data-i");drawPlant();}});

/* ---------- from flower to fruit: six steps, plus the seedless exception (step 6) ---------- */
let ffStep=0,ffTimer=null;
function ffFlower(svg,c,opt){
  const PK="#f6c9dd",ink="var(--ink)",o=opt||{};
  add(svg,"rect",{x:c-4,y:214,width:8,height:46,fill:"var(--leaf)"});
  if(!o.noPetals){
    add(svg,"path",{d:`M${c-8} 200C${c-40} 120 ${c-80} 96 ${c-74} 78C${c-50} 82 ${c-22} 130 ${c-4} 196z`,fill:PK,stroke:"#c98aa6","stroke-width":1.5});
    add(svg,"path",{d:`M${c+8} 200C${c+40} 120 ${c+80} 96 ${c+74} 78C${c+50} 82 ${c+22} 130 ${c+4} 196z`,fill:PK,stroke:"#c98aa6","stroke-width":1.5});}
  add(svg,"path",{d:`M${c-10} 206C${c-30} 210 ${c-50} 204 ${c-58} 190C${c-40} 192 ${c-24} 196 ${c-8} 198z`,fill:"var(--leaf)"});
  add(svg,"path",{d:`M${c+10} 206C${c+30} 210 ${c+50} 204 ${c+58} 190C${c+40} 192 ${c+24} 196 ${c+8} 198z`,fill:"var(--leaf)"});
  add(svg,"ellipse",{cx:c,cy:208,rx:22,ry:9,fill:"var(--leaf)"});
  if(!o.noPetals)[[-10,-34,110],[10,34,110],[-14,-50,132],[14,50,132]].forEach(([b,t,y])=>{
    add(svg,"path",{d:`M${c+b} 198Q${c+t*.6} 160 ${c+t} ${y}`,fill:"none",stroke:"#c9b26a","stroke-width":2.5});
    add(svg,"ellipse",{cx:c+t,cy:y-6,rx:5,ry:9,fill:"var(--sun)",stroke:ink,"stroke-width":1});});
  const k=o.swell||1;
  add(svg,"ellipse",{cx:c,cy:186-(k-1)*20,rx:17*k,ry:22*k,fill:o.ripe?"#e0662f":"var(--leaf-soft)",stroke:o.ripe?"#a23a16":"var(--leaf)","stroke-width":2,"class":o.swellAnim?"ffswell":o.ripen?"ffripen":""});
  if(!o.seedless)[[-6,178],[6,178],[-6,192],[6,192]].forEach(([dx,y])=>add(svg,"circle",{cx:c+dx*k,cy:y-(k-1)*20+(y-185)*(k-1),r:4*(o.seeds?1.25:1),fill:o.seeds?"#d9b98a":"var(--surface)",stroke:o.seeds?"#7d5a35":"var(--leaf)","stroke-width":1.2}));
  if(!o.noStyle){add(svg,"rect",{x:c-3,y:98,width:6,height:68,fill:"var(--leaf)"});add(svg,"ellipse",{cx:c,cy:96,rx:12,ry:6,fill:"var(--warn)"});}
}
function drawFF(){
  const F=S.ff,L=F.lab,svg=$("ff-svg"),c=170,st=ffStep;svg.textContent="";
  $("ff-title").textContent=F.title;$("ff-tag").textContent=F.tag;$("ff-farm").innerHTML=cites(F.farm);
  $("ff-seg").innerHTML=F.steps.map((x,i)=>`<button type="button" data-ff="${i}" aria-pressed="${i===st}">${i+1}. ${x[0]}</button>`).join("")+`<button type="button" data-ff="6" aria-pressed="${st===6}">${F.seedless}</button>`;
  $("ff-play").textContent=ffTimer?F.stop:(ffStep>=FF_LAST?F.replay:F.play);
  add(svg,"rect",{width:480,height:260,fill:"var(--sunk)"});
  const num=(x,y,t,anchor)=>lbl(svg,x,y,t,anchor||"start");
  const pollen=(pts)=>pts.forEach(([x,y])=>add(svg,"circle",{cx:x,cy:y,r:2.6,fill:"var(--sunny)",stroke:"var(--ink)","stroke-width":.6}));
  if(st===0){ffFlower(svg,c);pollen([[c-44,94],[c-40,84],[c+44,94],[c+48,102],[c-56,116],[c+58,118]]);
    callout(svg,c+34,104,300,96,L.anther);callout(svg,c+48,100,300,128,L.pollen);callout(svg,c+8,96,300,64,L.stigma);callout(svg,c+2,140,300,160,L.style);callout(svg,c+6,192,300,200,L.ovule);}
  if(st===1){ffFlower(svg,c);pollen([[c-4,92],[c+3,90],[c+6,94]]);
    const bee=add(svg,"g",{"class":calm?"":"fffly"});
    add(bee,"ellipse",{cx:c+40,cy:62,rx:13,ry:9,fill:"#f2c94c",stroke:"#3a2a1a","stroke-width":1.5});
    add(bee,"path",{d:`M${c+34} 54v16M${c+42} 53v18`,stroke:"#3a2a1a","stroke-width":3});
    add(bee,"ellipse",{cx:c+36,cy:50,rx:8,ry:5,fill:"#dff1fb",opacity:.9});add(bee,"ellipse",{cx:c+46,cy:50,rx:8,ry:5,fill:"#dff1fb",opacity:.9});
    [[c+30,70],[c+36,72],[c+44,72]].forEach(([x,y])=>add(bee,"circle",{cx:x,cy:y,r:2.4,fill:"var(--sunny)",stroke:"var(--ink)","stroke-width":.6}));
    add(svg,"path",{d:`M${c+28} 72Q${c+14} 82 ${c+4} 90`,fill:"none",stroke:"var(--muted)","stroke-width":2,"stroke-dasharray":"4 4"});
    callout(svg,c+52,62,300,64,L.bee);callout(svg,c+6,92,300,100,L.stigma);}
  if(st===2){ffFlower(svg,c);pollen([[c+3,90]]);
    add(svg,"path",{d:`M${c+3} 92C${c+1} 120 ${c+1} 150 ${c} 166C${c-1} 172 ${c-4} 175 ${c-6} 177`,fill:"none",stroke:"#e09b2d","stroke-width":2.5,"class":calm?"":"ffgrow"});
    callout(svg,c+1,130,300,124,L.tube);callout(svg,c-6,178,300,190,L.ovule);}
  if(st===3){ffFlower(svg,c);add(svg,"circle",{cx:c-6,cy:178,r:9,fill:"none",stroke:"var(--ink)","stroke-width":2});
    add(svg,"line",{x1:c+3,y1:176,x2:290,y2:130,stroke:"var(--ink)","stroke-width":1.5,"stroke-dasharray":"4 4"});
    const X0=380,Y0=130;add(svg,"ellipse",{cx:X0,cy:Y0,rx:88,ry:100,fill:"var(--surface)",stroke:"var(--leaf)","stroke-width":2.5});
    add(svg,"circle",{cx:X0,cy:Y0+40,r:20,fill:"#f6d8a8",stroke:"#b98a4c","stroke-width":2});
    add(svg,"g",{});const sp1=add(svg,"g",{"class":calm?"":"ffjoin"});add(sp1,"circle",{cx:X0,cy:Y0+40,r:6,fill:"#2f7bb0"});
    [[X0-12,Y0-20],[X0+12,Y0-20]].forEach(([x,y])=>add(svg,"circle",{cx:x,cy:y,r:8,fill:"#f0e3c0",stroke:"#b98a4c","stroke-width":1.5}));
    const sp2=add(svg,"g",{"class":calm?"":"ffjoin"});add(sp2,"circle",{cx:X0,cy:Y0-20,r:5,fill:"#2f7bb0"});
    const t2=(y,a,b)=>{add(svg,"text",{x:X0,y,"text-anchor":"middle",style:"font-weight:700;font-size:12px;fill:var(--ink)"},a);add(svg,"text",{x:X0,y:y+15,"text-anchor":"middle",style:"font-weight:700;font-size:12px;fill:var(--leaf)"},b);};
    t2(Y0+70,`${L.egg} + ${L.sperm}`,`→ ${L.embryo}`);t2(Y0-58,`+ ${L.sperm}`,`→ ${L.endo}`);
    lbl(svg,X0,Y0-74,L.ovule,"middle");}
  if(st===4){ffFlower(svg,c,{noPetals:true,swell:1.6,seeds:true,swellAnim:!calm,noStyle:true});
    [[70,236,-20],[285,234,15]].forEach(([x,y,r])=>add(svg,"ellipse",{cx:x,cy:y,rx:22,ry:6,transform:`rotate(${r} ${x} ${y})`,fill:"#f6c9dd",opacity:.7}));
    add(svg,"rect",{x:c-2,y:116,width:4,height:16,fill:"#8b6b3a"});
    callout(svg,c+26,152,300,120,L.ovary);callout(svg,c+10,170,300,176,L.seed);}
  if(st===5){ffFlower(svg,c,{noPetals:true,swell:2,seeds:true,ripe:true,noStyle:true,ripen:!calm});
    callout(svg,c+32,140,300,110,L.fruit);callout(svg,c+12,170,300,176,L.seed);}
  if(st===6){
    [[0,0],[1,1],[2,2]].forEach(([k])=>{const y=70+k*42;add(svg,"path",{d:`M110 ${y}q60 34 120 0q-60 18-120 0z`,fill:"#f2c94c",stroke:"#6b5a1c","stroke-width":1.5});});
    add(svg,"path",{d:"M100 60L100 200",stroke:"#6b8a3a","stroke-width":6});
    add(svg,"ellipse",{cx:360,cy:130,rx:70,ry:46,fill:"#fff7dc",stroke:"#f2c94c","stroke-width":8});
    [[340,124],[360,138],[380,124]].forEach(([x,y])=>add(svg,"circle",{cx:x,cy:y,r:2,fill:"#8a7a50"}));
    lbl(svg,360,196,L.noseed,"middle");lbl(svg,360,64,L.fruit,"middle");}
  const step=st===6?[F.seedless,F.seedlessText]:F.steps[st];
  $("ff-name").textContent=step[0];$("ff-text").innerHTML=cites(step[1]);
  svg.setAttribute("aria-label",step[0]);wireCites();
}
function ffStop(){if(ffTimer){clearInterval(ffTimer);ffTimer=null;}}
$("ff-seg").addEventListener("click",e=>{const b=e.target.closest("button[data-ff]");if(!b)return;ffStop();ffStep=+b.getAttribute("data-ff");drawFF();});
/* Play runs all seven steps, ending on the seedless banana; at the end the button offers to play again */
const FF_LAST=6;
$("ff-play").onclick=()=>{if(ffTimer){ffStop();drawFF();return;}
  if(ffStep>=FF_LAST)ffStep=0;ffTimer=setInterval(()=>{if(ffStep>=FF_LAST){ffStop();drawFF();return;}ffStep++;if(ffStep>=FF_LAST){ffStop();}drawFF();},3500);drawFF();};

/* ---------- germination: sow a seed under chosen conditions ---------- */
const GSEEDS=[{k:"maize",mono:1,big:1},{k:"bean",mono:0,big:1},{k:"rice",mono:1,big:0},{k:"sawi",mono:0,big:0}];
let gSeed=0,gW=1,gT=1,gD=0,gStage=0,gTimer=null,gWon=store.get("cpfs-germ",{})||{};
function gOutcome(){const s=GSEEDS[gSeed];
  if(gW===0)return{end:0,why:"dry"};
  if(gW===2)return s.k==="rice"?{end:3,why:"riceFlood",shootOnly:1}:{end:1,why:"flood",rot:1};
  if(gT===0)return{end:2,why:"cold",slow:1};
  if(gD===1&&!s.big)return{end:3,why:"deepSmall",stall:1};
  return{end:4,why:gD===1?"deepBig":"ok"};}
function gStop(){if(gTimer){clearInterval(gTimer);gTimer=null;}}
function drawGerm(){
  const G=S.germ,svg=$("gm-svg"),s=GSEEDS[gSeed],o=gOutcome(),st=Math.min(gStage,o.end),SY=112,x=300,y=gD===1?236:150;svg.textContent="";
  $("gm-title").textContent=G.title;$("gm-tag").textContent=G.tag;
  const segs=(id,arr,v,attr)=>{$(id).innerHTML=arr.map((t,i)=>`<button type="button" data-${attr}="${i}" aria-pressed="${i===v}">${t}</button>`).join("");$(id).setAttribute("aria-label",G.labels[attr]);};
  segs("gm-seed",GSEEDS.map(q=>G.seeds[q.k]+(gWon[q.k]?" ★":"")),gSeed,"s");segs("gm-water",G.water,gW,"w");segs("gm-temp",G.temp,gT,"t");segs("gm-depth",G.depth,gD,"d");
  ["s","w","t","d"].forEach(a=>$("gm-l"+a).textContent=G.labels[a]);
  $("gm-play").textContent=gTimer?G.stop:G.sow;
  /* sky, weather, soil */
  add(svg,"rect",{width:480,height:SY,fill:"var(--sunk)"});
  if(gT===1)add(svg,"circle",{cx:446,cy:30,r:15,fill:"var(--sunny)"});
  else add(svg,"path",{d:"M404 44a12 12 0 0 1 6-22a16 16 0 0 1 30 4a10 10 0 0 1 2 18z",fill:"#9fb3c4"});
  const soil=gW===0?"#c9a979":gW===2?"#5a4634":"#7b5a3d";
  add(svg,"rect",{y:SY,width:480,height:270-SY,fill:soil});
  if(gW===0)[[60,150,90,170],[330,140,360,175],[150,220,175,250],[400,210,430,245]].forEach(([a,b,c,d])=>add(svg,"path",{d:`M${a} ${b}L${(a+c)/2+6} ${(b+d)/2}L${c} ${d}`,fill:"none",stroke:"#8f744f","stroke-width":2}));
  if(gW===2)add(svg,"rect",{y:SY-22,width:480,height:22,fill:"var(--water)",opacity:.45});
  if(gW===1)for(let i=0;i<14;i++)add(svg,"circle",{cx:20+i*34,cy:SY+30+(i*37%120),r:2.2,fill:"var(--water)",opacity:.8});
  add(svg,"line",{x1:0,x2:480,y1:SY,y2:SY,stroke:"#4b3826","stroke-width":2});
  /* roots */
  const rootC="#f3ead2",line=(d,w)=>add(svg,"path",{d,fill:"none",stroke:rootC,"stroke-width":w||3,"stroke-linecap":"round"});
  const big=st>=1?1.25:1,sz={maize:[12,9],bean:[14,9],rice:[11,4.5],sawi:[5,5]}[s.k],rx=sz[0]*big,ry=sz[1]*big;
  if(st>=2&&!o.shootOnly){const L=o.slow?18:st>=4?52:34;line(`M${x} ${y+ry}Q${x-3} ${y+ry+L/2} ${x-2} ${y+ry+L}`,s.big?3.5:2.5);
    if(st>=4){if(s.mono){line(`M${x-4} ${y}q-22 14 -34 40`,2.5);line(`M${x+4} ${y}q22 14 32 44`,2.5);}
      else{const b=y+ry;[[14,-16],[26,18],[38,-14]].forEach(([d,w])=>line(`M${x-2} ${b+d}l${w} ${Math.abs(w)*.6}`,1.8));}}}
  /* shoot */
  const top=o.stall?y-46:st>=4?SY-58:o.shootOnly?(st>=3?SY-14:(y+SY)/2):(y+SY)/2;
  if(st>=3||(o.shootOnly&&st>=2)){
    if(s.mono){const pale=o.stall?"#e2d58a":"#cfe3a0";
      add(svg,"path",{d:`M${x} ${y-ry}L${x} ${Math.max(top,SY-14)}`,stroke:pale,"stroke-width":s.big?6:4,"stroke-linecap":"round",fill:"none"});
      if(st>=4){const leaf=(bx,by,tx,ty,w)=>{const mx=(bx+tx)/2,my=(by+ty)/2,dx=tx-bx,dy=ty-by,L=Math.hypot(dx,dy),px=-dy/L*w,py=dx/L*w;
          add(svg,"path",{d:`M${bx} ${by}Q${mx+px} ${my+py} ${tx} ${ty}Q${mx-px} ${my-py} ${bx} ${by}z`,fill:"var(--leaf)"});};
        const k=s.big?1:.75;leaf(x,SY-10,x-44*k,SY-74*k,9*k);leaf(x,SY-14,x+34*k,SY-90*k,8*k);}}
    else if(st>=4){add(svg,"path",{d:`M${x} ${y-ry}L${x} ${SY-56}`,stroke:"var(--leaf)","stroke-width":s.big?5:3,fill:"none"});
      const c=s.big?1:.6;add(svg,"ellipse",{cx:x-14*c,cy:SY-46,rx:12*c,ry:7*c,fill:"#b7c96a"});add(svg,"ellipse",{cx:x+14*c,cy:SY-46,rx:12*c,ry:7*c,fill:"#b7c96a"});
      add(svg,"ellipse",{cx:x-14*c,cy:SY-70,rx:16*c,ry:8*c,transform:`rotate(-30 ${x-14*c} ${SY-70})`,fill:"var(--leaf)"});add(svg,"ellipse",{cx:x+14*c,cy:SY-70,rx:16*c,ry:8*c,transform:`rotate(30 ${x+14*c} ${SY-70})`,fill:"var(--leaf)"});}
    else{const t=top,col=o.stall?"#e2d58a":"#cfe3a0";
      add(svg,"path",{d:`M${x} ${y-ry}L${x} ${t+14}Q${x} ${t} ${x+12} ${t}Q${x+22} ${t} ${x+22} ${t+14}`,stroke:col,"stroke-width":s.big?5:3,fill:"none","stroke-linecap":"round"});}
  }
  /* seed */
  const sc={maize:"#e9b949",bean:"#b5523b",rice:"#d9c07a",sawi:"#6b3b2a"}[s.k];
  if(o.rot&&st>=1)add(svg,"circle",{cx:x,cy:y,r:rx+12,fill:"#2f2a1d",opacity:.55});
  add(svg,"ellipse",{cx:x,cy:y,rx,ry,fill:o.rot&&st>=1?"#6d5a3a":sc,stroke:"#3a2a1a","stroke-width":1.2});
  /* labels */
  const rs=o.shootOnly&&st>=2?G.rice[st-2]:null,stName=rs?rs[0]:G.stages[st],stText=rs?rs[1]:G.stageText[st];
  lbl(svg,14,26,`${st+1}. ${stName}`,"start");
  if(gStage>=o.end&&!gTimer){const m=G.end[o.why];lbl(svg,14,50,m[0],"start",o.end===4?"var(--leaf)":"var(--warn)");}
  /* readout */
  const done=gStage>=o.end&&!gTimer;
  $("gm-name").textContent=done?G.end[o.why][0]:stName;
  $("gm-text").innerHTML=done?cites(G.end[o.why][1]):cites(stText);
  wireCites();
  if(done&&o.end===4&&!gWon[s.k]){gWon[s.k]=1;store.set("cpfs-germ",gWon);drawGerm();}
  mission("germination",GSEEDS.every(q=>gWon[q.k]));
}
function gReset(){gStop();gStage=0;drawGerm();}
["gm-seed","gm-water","gm-temp","gm-depth"].forEach(id=>$(id).addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
  const d=b.dataset;if(d.s!=null)gSeed=+d.s;if(d.w!=null)gW=+d.w;if(d.t!=null)gT=+d.t;if(d.d!=null)gD=+d.d;gReset();}));
$("gm-play").onclick=()=>{if(gTimer){gStop();drawGerm();return;}
  const end=gOutcome().end;gStage=0;
  if(end===0){drawGerm();return;}
  gTimer=setInterval(()=>{gStage++;if(gStage>=end)gStop();drawGerm();},calm?400:1100);drawGerm();};

/* ---------- germination test calculator ---------- */
function drawGt(){const G=S.germ.test,n=Math.max(0,+$("gt-n").value||0),k=Math.min(n,Math.max(0,+$("gt-k").value||0));
  const p=n?k/n*100:0;$("gt-pct").textContent=n?Math.round(p)+"%":"–";
  $("gt-msg").innerHTML=!n?"":p===0?G.none:cites(fill(p>=85?G.good:G.low,{p:Math.round(p),s:Math.ceil(100/(p/100))}));wireCites();}
$("gt-n").oninput=$("gt-k").oninput=drawGt;

/* ---------- glossary: each word in all three languages, linked to its lesson ---------- */
const GLOSS={"sepal": "plant","stamen": "plant","carpel": "plant","petiole": "plant","compound": "plant","meristem": "plant","secondary": "plant","chloroplast": "light","lightreact": "light","calvin": "light","rootpressure": "water","guttation": "water","epigeal": "germination","hypogeal": "germination","plumule": "germination", "cortex": "plant", "monocot": "plant", "dicot": "plant", "cotyledon": "plant", "xylem": "plant", "phloem": "plant", "stomata": "plant", "roothair": "plant", "cambium": "plant", "pollination": "plant", "doublefert": "plant", "photosynthesis": "light", "chlorophyll": "light", "c3": "light", "c4": "light", "cam": "light", "respiration": "respiration", "breakeven": "respiration", "waterpot": "water", "osmosis": "water", "turgor": "water", "transpiration": "water", "cohesion": "water", "vpd": "water", "wilting": "water", "source": "transport", "sink": "transport", "girdling": "transport", "macro": "nutrients", "micro": "nutrients", "mobile": "nutrients", "chlorosis": "nutrients", "minimum": "nutrients", "auxin": "hormones", "cytokinin": "hormones", "gibberellin": "hormones", "aba": "hormones", "ethylene": "hormones", "apical": "hormones", "germination": "germination", "dormancy": "germination", "radicle": "germination", "coleoptile": "germination", "endosperm": "germination", "dampingoff": "germination", "germrate": "germination", "salinity": "stress", "waterlogging": "stress"};
const GL_HOR={"auxin": 0, "cytokinin": 1, "gibberellin": 2, "aba": 3, "ethylene": 4};   // hormone entries reuse the hormone cards' names and descriptions
/* the word in the other languages, skipping repeats (e.g. "Osmosis" in both English and Malay) */
const glAlt=(k,cur)=>{const seen=new Set([cur.toLowerCase()]);return Object.keys(PACKS).filter(x=>x!==lang).map(o=>[o,glItem(o,k)[0]]).filter(([o,t])=>!seen.has(t.toLowerCase())&&seen.add(t.toLowerCase()));};
const glItem=(l,k)=>GL_HOR[k]!=null?PACKS[l].j.hor.hormones[GL_HOR[k]]:PACKS[l].j.gloss.items[k];
function drawGloss(){
  const G=S.gloss;$("gl-eyebrow").textContent=G.eyebrow;$("gl-title").textContent=G.title;$("gl-lede").textContent=G.lede;
  $("gl-q").placeholder=G.search;$("gl-q").setAttribute("aria-label",G.search);
  const others=Object.keys(PACKS).filter(x=>x!==lang),coll=new Intl.Collator(lang==="zh"?"zh-Hans-u-co-pinyin":lang);
  const rows=Object.keys(GLOSS).map(k=>{const [t,d]=glItem(lang,k);return {k,t,d,alt:glAlt(k,t)};}).sort((a,b)=>coll.compare(a.t,b.t));
  const q=$("gl-q").value.trim().toLowerCase(),plain=d=>d.replace(/\[\[\w+\]\]/g,"").replace(/<[^>]+>/g,"");
  const shown=rows.filter(r=>!q||[r.t,...r.alt.map(a=>a[1]),plain(r.d)].some(x=>x.toLowerCase().includes(q)));
  $("gl-list").innerHTML=shown.map(r=>{const v=GLOSS[r.k],i=VIEWS.indexOf(v);
    return `<div class="gl" id="gl-${r.k}"><dt>${r.t}<span class="glalt">${r.alt.map(([o,t])=>`<span lang="${o==="zh"?"zh-Hans":o}">${t}</span>`).join(" · ")}</span></dt>`+
      `<dd>${cites(r.d)}<br><a class="gllink" href="#${v}">→ ${fill(G.go,{n:i,name:S.views[i][0]})}</a></dd></div>`;}).join("");
  $("gl-count").textContent=!shown.length?G.none:shown.length===1?G.count1:fill(G.count,{n:shown.length});
  wireCites();
}
$("gl-q").addEventListener("input",drawGloss);

/* ---------- simple investigations: predict first, then see the result ---------- */
const INV=[["bag", "water", 0], ["dye", "water", 1], ["potato", "water", 1], ["dark", "light", 1], ["ripe", "hormones", 0], ["seedtest", "germination", 1]];   // [key, related lesson, index of the expected answer]
let invTried=store.get("cpfs-inv",{})||{},invPick={};
function drawInv(){
  const I=S.inv;$("inv-eyebrow").textContent=I.eyebrow;$("inv-title").textContent=I.title;$("inv-lede").textContent=I.lede;$("inv-safety").textContent=I.safety;
  $("inv-list").innerHTML=I.items.map((it,n)=>{const [k,v,ans]=INV[n],vi=VIEWS.indexOf(v),pk=invPick[k],open=$("inv-"+k)&&$("inv-"+k).querySelector("details[open]");
    return `<article class="card inv" id="inv-${k}"><h3>${it.title}</h3><svg class="scene invart" data-art="${k}" viewBox="0 0 480 170" role="img" aria-label="${it.title}"></svg><p class="meta">${it.time} · <a href="#${v}">${fill(I.go,{n:vi,name:S.views[vi][0]})}</a></p>`+
      `<details${open?" open":""}><summary>${I.how}</summary><h4>${I.need}</h4><ul>${it.need.map(x=>`<li>${cites(x)}</li>`).join("")}</ul>`+
      `<h4>${I.steps}</h4><ol>${it.steps.map(x=>`<li>${cites(x)}</li>`).join("")}</ol></details>`+
      `<p><b>${I.predict}</b> ${it.q}</p><div class="seg" role="group" aria-label="${it.q}">${it.opts.map((o,j)=>`<button type="button" data-inv="${k}" data-o="${j}" aria-pressed="${pk===j}"${pk!=null?" disabled":""}>${o}</button>`).join("")}</div>`+
      (pk!=null?`<div class="readout" role="status"><p><b>${pk===ans?I.right:I.notQuite}</b> ${cites(it.result)}</p><p><b>${I.why}</b> ${cites(it.why)}</p></div>`:"")+
      `<div class="row">${pk!=null?`<button type="button" class="btn" data-invagain="${k}">${I.again}</button>`:""}<button type="button" class="btn${invTried[k]?" on":""}" data-tried="${k}" aria-pressed="${!!invTried[k]}">${invTried[k]?I.triedDone:I.tried}</button></div></article>`;}).join("");
  document.querySelectorAll("#inv-list svg[data-art]").forEach(svg=>INV_ART[svg.dataset.art](svg));
  wireCites();
}
$("inv-list").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.inv!=null)invPick[d.inv]=+d.o;
  else if(d.invagain)delete invPick[d.invagain];
  else if(d.tried){if(invTried[d.tried])delete invTried[d.tried];else invTried[d.tried]=1;store.set("cpfs-inv",invTried);paintMissions();}
  else return;
  drawInv();});

/* ---------- share the app: QR code (drawn into the page), WhatsApp, copy link, native share ---------- */
const APP_URL="https://stanleywoosweeleong.github.io/PlantPhysiology/";
function drawShare(){const T=S.share;$("sh-title").textContent=T.title;$("sh-text").textContent=T.text;$("sh-qr").setAttribute("aria-label",T.qr);
  $("sh-wa").textContent=T.whatsapp;$("sh-wa").href="https://wa.me/?text="+encodeURIComponent(T.msg+"\n"+APP_URL);
  $("sh-copy").textContent=T.copy;$("sh-more").textContent=T.more;$("sh-more").hidden=!navigator.share;}
async function copyLink(){
  try{await navigator.clipboard.writeText(APP_URL);toast(S.share.copied);return;}catch(e){}
  try{const t=document.createElement("textarea");t.value=APP_URL;t.setAttribute("readonly","");t.style.position="fixed";t.style.opacity="0";document.body.appendChild(t);t.select();
    const ok=document.execCommand("copy");t.remove();toast(ok?S.share.copied:S.share.copyFail);}catch(e){toast(S.share.copyFail);}
}
$("sh-copy").onclick=copyLink;
/* a WhatsApp button under each lesson's introduction, sending that lesson's title and its own link */
const WA_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"/><path d="M8.600 8.200c.3-.6.6-.6.9-.6h.6c.2 0 .4.1.5.4l.8 1.900c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.5.9 1.300 1.700 2.300 2.200.2.1.4.1.5 0l.6-.7c.2-.2.4-.2.6-.1l1.800.9c.2.1.3.3.3.5 0 .6-.3 1.500-1.400 1.800-1 .3-2.800-.2-4.500-1.700-1.700-1.500-2.500-3.200-2.400-4.300z" fill="currentColor"/></svg>';
function paintLessonShare(){
  VIEWS.slice(1,NL+1).forEach((v,i)=>{const head=$("view-"+v).querySelector(".head");let a=head.querySelector(".lshare");
    if(!a){a=document.createElement("a");a.className="btn lshare";a.target="_blank";a.rel="noopener";head.appendChild(a);}
    const n=i+1,msg=fill(S.share.lessonMsg,{n,name:S.views[n][0]});
    a.href="https://wa.me/?text="+encodeURIComponent(msg+"\n"+APP_URL+"#"+v);a.innerHTML=WA_ICON+"<span>"+S.share.shareLesson+"</span>";});
}
$("sh-more").onclick=()=>{navigator.share({title:document.title,text:S.share.msg,url:APP_URL}).catch(()=>{});};

/* printing: open closed "go deeper" panels so their findings print, then restore them */
let printOpened=[];
addEventListener("beforeprint",()=>{document.querySelectorAll(".view:not([hidden]) details:not([open])").forEach(d=>{d.open=true;printOpened.push(d);});});
addEventListener("afterprint",()=>{printOpened.forEach(d=>d.open=false);printOpened=[];});

/* ---------- glossary words in the lessons: the first mention of each word in a lesson gets a dotted link;
   tapping it shows the meaning in a small card, with a way into the glossary and back ---------- */
let glMatch=null,glMatchLang=null,pendingGloss=null,gpopKey=null,gpopFrom=null;
const reEsc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
function glMatchers(){
  if(glMatchLang===lang)return glMatch;
  const out=[];
  Object.keys(GLOSS).forEach(k=>{if(k==="source")return;   // "source" would clash with the Sources page
    const t=glItem(lang,k)[0],v=t.split(/\s*[（(]\s*|\s*[)）]\s*/).filter(Boolean).concat((S.gloss.also[k]||"").split("|").filter(Boolean));
    v.forEach(w=>{w=w.trim();const latin=/[A-Za-z]/.test(w);if(!latin&&[...w].length<2)return;
      const body=reEsc(w)+(lang==="en"&&latin&&!/s$/i.test(w)?"(?:es|s)?":"");
      out.push({k,len:w.length,re:latin?new RegExp("(^|[^\\p{L}\\p{N}])("+body+")(?![\\p{L}\\p{N}])","iu"):new RegExp("()("+body+")","u")});});});
  out.sort((a,b)=>b.len-a.len);glMatch=out;glMatchLang=lang;return out;
}
function linkGloss(views){
  const M=glMatchers();
  (views||VIEWS.slice(1,NL+1)).filter(v=>VIEWS.indexOf(v)>=1&&VIEWS.indexOf(v)<=NL).forEach(v=>{const used=new Set();
    const roots=[...$("view-"+v).querySelectorAll(".lede[data-t], p[data-t], li[data-t], .deeper li, .info dd, .info > p")];
    roots.forEach(root=>{
      const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest("a,button,h1,h2,h3,h4,svg,summary,.eyebrow")?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
      const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
      nodes.forEach(node=>{let n=node;
        while(n){let best=null;
          for(const m of M){if(used.has(m.k))continue;const r=m.re.exec(n.data);if(r){const at=r.index+r[1].length;if(!best||at<best.at)best={m,at,len:r[2].length};}}
          if(!best)break;used.add(best.m.k);
          const word=n.splitText(best.at),rest=word.splitText(best.len),a=document.createElement("a");
          a.className="gw";a.href="#glossary";a.dataset.g=best.m.k;a.setAttribute("aria-haspopup","dialog");a.textContent=word.data;word.replaceWith(a);n=rest;}
      });
    });
  });
}
function openGpop(k,from){
  const [t,d]=glItem(lang,k),others=Object.keys(PACKS).filter(x=>x!==lang);gpopKey=k;
  $("gpop-t").textContent=t;$("gpop-alt").innerHTML=glAlt(k,t).map(([o,x])=>`<span lang="${o==="zh"?"zh-Hans":o}">${x}</span>`).join(" · ");
  $("gpop-d").innerHTML=cites(d);$("gpop-go").textContent="→ "+S.gloss.open;$("gpop-x").setAttribute("aria-label",S.gloss.close);
  $("gpop").hidden=false;wireCites();$("gpop-x").focus({preventScroll:true});$("gpop").dataset.from=from||"";
}
/* closing the card puts focus back on the very word that opened it (or the same word in the lesson on screen) */
function closeGpop(){if($("gpop").hidden)return;$("gpop").hidden=true;
  let a=gpopFrom&&gpopFrom.isConnected&&gpopFrom.offsetParent!==null?gpopFrom:null;
  if(!a)a=document.querySelector(`.view:not([hidden]) a.gw[data-g="${gpopKey}"]`);
  if(a)a.focus({preventScroll:true});gpopFrom=null;}
document.addEventListener("click",e=>{const a=e.target.closest("a.gw");
  if(a){e.preventDefault();gpopFrom=a;openGpop(a.dataset.g);return;}
  if(!$("gpop").hidden&&!e.target.closest("#gpop"))closeGpop();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeGpop();});
$("gpop-x").onclick=closeGpop;
$("gpop-go").addEventListener("click",e=>{e.preventDefault();$("gpop").hidden=true;pendingGloss=gpopKey;
  returnTo={view:VIEWS[cur],y:window.scrollY};if($("gl-q").value){$("gl-q").value="";drawGloss();}location.hash="glossary";});

/* ---------- read a lesson aloud, like a player in the bottom bar: tap to read, tap to pause, tap to carry on.
   It reads one sentence at a time, highlights the paragraph being read and keeps it in view.
   The button is hidden when the phone has no voice for the language (an Indonesian voice is accepted for Malay). ---------- */
const TTS="speechSynthesis" in window;
const TTS_VIEWS=["start",...MKEYS,"investigate","quiz"];   // pages that can be read aloud (not the glossary or source lists)
let tts={view:null,parts:[],i:0,playing:false},ttsTok=0;
/* the right voice: Mandarin for Chinese (never Cantonese, which reads the same characters differently), Malaysian
   Malay before Indonesian, British or American English before other English voices */
const VOICE_PREF={zh:["zh-cn","cmn-hans","cmn-cn","zh-sg","cmn","zh-tw","zh-hans"],ms:["ms-my","ms","id-id","id"],en:["en-gb","en-us","en-au","en-nz","en-ie","en-ca","en"]};
/* within each language, prefer a female voice: phones do not say a voice's gender, so known names decide
   (iPhone/Mac, Windows/Edge, Google); known male voices go last, unknown ones in between */
const FEMALE=/female|woman|tingting|ting-ting|meijia|mei-jia|sinji|sin-ji|yu-?shu|lili|xiaoxiao|xiaoyi|xiaohan|xiaomo|xiaorui|xiaoxuan|huihui|yaoyao|hanhan|hsiaochen|hsiaoyu|yating|xiaochen|yasmin|amira|damayanti|gadis|samantha|karen|moira|tessa|serena|kate|martha|fiona|veena|victoria|allison|ava|susan|hazel|libby|sonia|maisie|jenny|aria|zira|natasha|clara|emma|olivia/i;
const MALE=/\bmale\b|\bman\b|li-?mu|kangkang|yunyang|yunxi|yunjian|yunxia|yunhao|yunfeng|yunze|zhiwei|osman|ardi|daniel|arthur|aaron|fred|rishi|gordon|alex|tom|oliver|ryan|guy|david|mark|george|james|thomas|william|christopher|eric|roger|brian/i;
const vScore=x=>{const n=x.name||"";return FEMALE.test(n)&&!/\bmale\b/i.test(n.replace(/female/ig,""))?2:MALE.test(n)?0:1;};
const ttsVoice=()=>{if(!TTS)return null;const v=speechSynthesis.getVoices().map(x=>[x,x.lang.toLowerCase().replace(/_/g,"-")]);
  for(const w of VOICE_PREF[lang]||[lang]){const f=v.filter(([,l])=>l===w||l.startsWith(w+"-")).map(([x])=>x);
    if(f.length)return f.reduce((best,x)=>vScore(x)>vScore(best)?x:best,f[0]);}return null;};
/* say symbols, units and formulas as words, so the voice does not spell them out or skip them */
const SAY={
  en:[[/6CO₂ \+ 6H₂O → C₆H₁₂O₆ \+ 6O₂/g,"six carbon dioxide plus six water gives one glucose plus six oxygen"],[/CO₂/g,"carbon dioxide"],[/H₂O/g,"water"],[/C₆H₁₂O₆/g,"glucose"],[/O₂/g,"oxygen"],
    [/\b1\s*°C/g,"1 degree Celsius"],[/\s*°C/g," degrees Celsius"],[/dS\/m/g,"decisiemens per metre"],[/µmol/g,"micromoles"],[/\bkPa\b/g,"kilopascals"],[/\bMPa\b/g,"megapascals"],[/m²/g,"square metre"],[/\s*→\s*/g," gives "],[/\s\+\s/g," plus "],[/\s×\s/g," times "],[/\s÷\s/g," divided by "],[/(\d)\s*[–-]\s*(\d)/g,"$1 to $2"]],
  zh:[[/6CO₂ \+ 6H₂O → C₆H₁₂O₆ \+ 6O₂/g,"六个二氧化碳加六个水，变成一个葡萄糖加六个氧气"],[/CO₂/g,"二氧化碳"],[/H₂O/g,"水"],[/C₆H₁₂O₆/g,"葡萄糖"],[/O₂/g,"氧气"],
    [/\s*°C/g,"摄氏度"],[/dS\/m/g,"分西门子每米"],[/µmol/g,"微摩尔"],[/\bkPa\b/g,"千帕"],[/\bMPa\b/g,"兆帕"],[/m²/g,"平方米"],[/\s*→\s*/g,"，变成"],[/\s\+\s/g,"加"],[/\s×\s/g,"乘"],[/\s÷\s/g,"除以"],[/(\d)\s*[–-]\s*(\d)/g,"$1到$2"]],
  ms:[[/6CO₂ \+ 6H₂O → C₆H₁₂O₆ \+ 6O₂/g,"enam karbon dioksida tambah enam air menjadi satu glukosa tambah enam oksigen"],[/CO₂/g,"karbon dioksida"],[/H₂O/g,"air"],[/C₆H₁₂O₆/g,"glukosa"],[/O₂/g,"oksigen"],
    [/\s*°C/g," darjah Celsius"],[/dS\/m/g,"desisiemens per meter"],[/µmol/g,"mikromol"],[/\bkPa\b/g,"kilopascal"],[/\bMPa\b/g,"megapascal"],[/m²/g,"meter persegi"],[/\s*→\s*/g," menjadi "],[/\s\+\s/g," tambah "],[/\s×\s/g," darab "],[/\s÷\s/g," bahagi "],[/(\d)\s*[–-]\s*(\d)/g,"$1 hingga $2"]]};
const sayable=t=>(SAY[lang]||[]).reduce((a,[re,w])=>a.replace(re,w),t).replace(/[₀-₉]/g,d=>"0123456789"["₀₁₂₃₄₅₆₇₈₉".indexOf(d)]);
/* the screen area between the sticky header and the bottom bar */
const viewTop=()=>document.querySelector("header.bar").getBoundingClientRect().bottom,viewBottom=()=>innerHeight-document.querySelector(".dock").offsetHeight;
const onScreen=el=>{const r=el.getBoundingClientRect();return r.bottom>viewTop()+8&&r.top<viewBottom()-8;};
/* the learner's own scrolling wins: no automatic scrolling for a few seconds after they touch, wheel or key-scroll */
let userScrollAt=0;["touchmove","wheel"].forEach(t=>addEventListener(t,()=>{userScrollAt=Date.now();},{passive:true}));
addEventListener("keydown",e=>{if(/^(Arrow(Up|Down)|Page(Up|Down)|Home|End| )$/.test(e.key)&&!(e.target.closest&&e.target.closest("input,textarea,select")))userScrollAt=Date.now();});
function ttsMark(el){document.querySelectorAll(".reading").forEach(e=>e.classList.remove("reading"));if(!el)return;el.classList.add("reading");
  if(Date.now()-userScrollAt<4000)return;
  const r=el.getBoundingClientRect();
  if(r.top<viewTop()+8||r.bottom>viewBottom()-16)window.scrollTo({top:scrollY+r.top-innerHeight*.28,behavior:calm?"auto":"smooth"});}
/* where to start: the first sentence whose paragraph is on screen (the top of the lesson if nothing is) */
const ttsFirstVisible=parts=>{const i=parts.findIndex(p=>onScreen(p.el));return i<0?0:i;};
function ttsStop(){ttsTok++;if(TTS)speechSynthesis.cancel();tts={view:null,parts:[],i:0,playing:false};ttsMark(null);paintListen();}
function ttsBuild(v){
  /* every block of reading text in page order: headings, paragraphs, list items, card text, nutrient rows;
     not controls, drawings, closed sections or the diagnosis questions; an element inside another chosen one is skipped */
  const view=$("view-"+v),SKIP="svg,button:not(.qopt),.seg,.eyebrow,label,output,.ctl,.dxq,.mission,details:not([open]),table,.fields";
  view.querySelectorAll("#quiz-list .opts button").forEach(x=>x.classList.add("qopt"));
  const cand=[...view.querySelectorAll("h2,h3,h4,p,li,dt,dd,.nrow > div,#lessonCards a > span:not(.star),#quiz-list .opts button")]
    .filter(e=>e.offsetParent!==null&&!(e.classList.contains("qopt")?e.parentElement:e).closest(SKIP)&&e.textContent.trim());   // the element itself may be one to skip (e.g. the lesson number)
  const set=new Set(cand),els=cand.filter(e=>{for(let a=e.parentElement;a&&a!==view;a=a.parentElement)if(set.has(a))return false;return true;});
  const parts=[];els.forEach(e=>{const c=e.cloneNode(true);c.querySelectorAll(".cite").forEach(x=>x.remove());const t=c.textContent.trim().replace(/^(\d+)\.\s*/,"$1 ");if(!t)return;   // "1. The plant" is read as one phrase
    /* sentences end at 。！？ or at . ! ? followed by a space: "0.04" and "2.5" are not sentence ends */
    t.replace(/([。！？])\s*/g,"$1\u0001").replace(/([.!?])\s+/g,"$1\u0001").split("\u0001").map(x=>x.trim()).filter(Boolean).forEach(x=>parts.push({el:e,text:sayable(x)}));});
  return parts;
}
function ttsNext(){
  if(!tts.playing)return;
  if(tts.i>=tts.parts.length){ttsStop();return;}
  const voice=ttsVoice();if(!voice){ttsStop();return;}
  const p=tts.parts[tts.i],tok=++ttsTok,u=new SpeechSynthesisUtterance(p.text);u.voice=voice;u.lang=voice.lang;u.rate=.95;
  tts.u=u;   // keep a reference: Chrome can discard an unreferenced utterance and never report its end
  ttsMark(p.el);
  u.onend=u.onerror=()=>{if(tok!==ttsTok||!tts.playing)return;tts.i++;ttsNext();};
  /* right after a cancel some browsers drop the next sentence, so wait a moment; otherwise speak at once,
     inside the tap, which iPhones require for the first sentence */
  if(speechSynthesis.speaking||speechSynthesis.pending)setTimeout(()=>{if(tok===ttsTok&&tts.playing)speechSynthesis.speak(u);},120);
  else speechSynthesis.speak(u);
}
function paintListen(){
  const b=$("listenBtn"),on=TTS_VIEWS.includes(VIEWS[cur])&&!!ttsVoice();b.hidden=!on;
  b.classList.toggle("primary",on);$("nextBtn").classList.toggle("primary",!on);
  $("nextBtn").classList.toggle("play",cur===0&&!on);   // the big "begin" triangle only when it is the main button
  const st=tts.view===VIEWS[cur]?(tts.playing?"playing":"paused"):"idle";b.dataset.state=st;
  const l=st==="playing"?S.ui.listenPause:st==="paused"?S.ui.listenResume:S.ui.listenPlay;b.setAttribute("aria-label",l);b.title=l;
}
$("listenBtn").onclick=()=>{
  const v=VIEWS[cur];
  if(tts.view!==v){ttsStop();const parts=ttsBuild(v);tts={view:v,parts,i:ttsFirstVisible(parts),playing:true};}   // start where the learner is reading
  else if(tts.playing){tts.playing=false;ttsTok++;speechSynthesis.cancel();}          // pause: remember the sentence
  else{tts.playing=true;                                                          // carry on: the same sentence if it is still on screen,
    const p=tts.parts[tts.i];if(p&&!onScreen(p.el))tts.i=ttsFirstVisible(tts.parts);}  // otherwise from what the learner has scrolled to
  paintListen();if(tts.playing)ttsNext();
};
/* while reading (or paused), tapping a paragraph moves reading there; links, glossary words and controls keep their own job */
document.addEventListener("click",e=>{
  if(!tts.view||tts.view!==VIEWS[cur]||e.target.closest("a,button,input,select,label,summary,svg,.gpop,.dock,header"))return;
  const i=tts.parts.findIndex(p=>p.el===e.target||p.el.contains(e.target));if(i<0)return;
  ttsTok++;speechSynthesis.cancel();tts.i=i;tts.playing=true;paintListen();ttsNext();});
/* voices arrive late on many phones, and some (older iPhones) only report them through onvoiceschanged */
if(TTS){speechSynthesis.addEventListener?.("voiceschanged",paintListen);if("onvoiceschanged" in speechSynthesis&&!speechSynthesis.onvoiceschanged)speechSynthesis.onvoiceschanged=paintListen;
  setTimeout(paintListen,1000);setTimeout(paintListen,3000);}

/* ---------- pictures for the syllabus cards and the investigations ---------- */
const sl=(svg,x,y,t,anchor,fill,size)=>add(svg,"text",{x,y,"text-anchor":anchor||"start",style:`font-weight:700;font-size:${size||14}px;fill:${fill||"var(--ink)"}`},t);
/* a straight arrow from (x1,y1) to (x2,y2) */
function arw(svg,x1,y1,x2,y2,col,dash){
  const a=Math.atan2(y2-y1,x2-x1),h=9,bx=x2-h*Math.cos(a),by=y2-h*Math.sin(a);
  add(svg,"line",{x1,y1,x2:bx,y2:by,stroke:col,"stroke-width":3,"stroke-linecap":"round","stroke-dasharray":dash?"6 5":null});
  add(svg,"path",{d:`M${x2} ${y2}L${bx-5*Math.sin(a)} ${by+5*Math.cos(a)}L${bx+5*Math.sin(a)} ${by-5*Math.cos(a)}Z`,fill:col});
}
const sky=(svg,w,h)=>add(svg,"rect",{width:w,height:h,fill:"var(--sunk)"});
function sun(svg,x,y,r){add(svg,"circle",{cx:x,cy:y,r,fill:"var(--sunny)"});for(let k=0;k<8;k++){const a=k*Math.PI/4;add(svg,"line",{x1:x+(r+4)*Math.cos(a),y1:y+(r+4)*Math.sin(a),x2:x+(r+10)*Math.cos(a),y2:y+(r+10)*Math.sin(a),stroke:"var(--sunny)","stroke-width":3,"stroke-linecap":"round"});}}

const INFO_ART={
  /* chloroplast: stage 1 on the thylakoid stacks, stage 2 (Calvin cycle) in the stroma */
  stages:{vb:"0 0 480 300",draw(svg,L){
    sky(svg,480,300);sun(svg,36,40,15);
    sl(svg,175,28,L.s1,"middle","var(--leaf)",15);sl(svg,370,28,L.s2,"middle","var(--leaf)",15);
    add(svg,"ellipse",{cx:250,cy:188,rx:222,ry:100,fill:"var(--leaf-soft)",stroke:"var(--leaf)","stroke-width":3});
    [150,212].forEach(gx=>{for(let i=0;i<5;i++)add(svg,"rect",{x:gx-24,y:150+i*10,width:48,height:7,rx:3.5,fill:"var(--leaf)"});});
    sl(svg,181,222,L.grana,"middle","var(--ink)",13);sl(svg,300,268,L.stroma,"middle","var(--muted)",13);
    arw(svg,52,56,140,146,"var(--sunny)",true);sl(svg,20,96,L.light,"start","var(--ink)",14);
    arw(svg,6,212,118,196,"var(--water)");sl(svg,8,240,L.water,"start","var(--water)",14);
    arw(svg,196,146,232,64,"var(--water)");sl(svg,238,72,S.ui.o2,"start","var(--water)",14);
    arw(svg,240,186,316,186,"var(--sunny)");sl(svg,278,176,L.energy,"middle","var(--ink)",12);
    cycleIcon(svg,352,188,22);
    arw(svg,474,112,386,166,"var(--muted)");sl(svg,474,100,S.ui.co2,"end","var(--ink)",14);
    cubes(svg,382,210,3);sl(svg,400,246,L.sugar,"middle","var(--ink)",14);
  }},
  /* epigeal (bean) beside hypogeal (maize, pea) */
  emerge:{vb:"0 0 480 280",draw(svg,L){
    sky(svg,480,160);add(svg,"rect",{y:160,width:480,height:120,fill:"var(--soil)"});
    add(svg,"line",{x1:240,y1:40,x2:240,y2:280,stroke:"var(--line)","stroke-width":2,"stroke-dasharray":"5 5"});
    sl(svg,120,26,L.epi,"middle","var(--ink)",14);sl(svg,360,26,L.hypo,"middle","var(--ink)",14);
    const root=(x,y)=>{[["0","60"],["-22","48"],["24","46"]].forEach(([dx,dy])=>add(svg,"path",{d:`M${x} ${y}q${dx/2} ${dy/2} ${dx} ${dy}`,stroke:"#f3ead2","stroke-width":3,fill:"none","stroke-linecap":"round"}));};
    /* bean: stem lifts the seed leaves into the air */
    root(120,200);add(svg,"path",{d:"M120 200V64",stroke:"var(--leaf)","stroke-width":5,fill:"none"});
    add(svg,"ellipse",{cx:103,cy:108,rx:16,ry:9,fill:"#b7c96a"});add(svg,"ellipse",{cx:137,cy:108,rx:16,ry:9,fill:"#b7c96a"});
    add(svg,"ellipse",{cx:105,cy:66,rx:17,ry:8,transform:"rotate(-28 105 66)",fill:"var(--leaf)"});add(svg,"ellipse",{cx:135,cy:66,rx:17,ry:8,transform:"rotate(28 135 66)",fill:"var(--leaf)"});
    callout(svg,140,110,200,136,L.seedLeaves,"end");
    /* maize: the seed stays below, the shoot comes up */
    root(360,206);add(svg,"path",{d:"M360 196V70",stroke:"#cfe3a0","stroke-width":5,fill:"none"});
    add(svg,"path",{d:"M360 96C352 80 338 66 326 52C342 64 354 76 362 94Z",fill:"var(--leaf)"});add(svg,"path",{d:"M360 86C368 70 380 56 394 44C382 60 370 74 362 90Z",fill:"var(--leaf)"});
    add(svg,"ellipse",{cx:360,cy:204,rx:15,ry:11,fill:"#e9b949",stroke:"#3a2a1a","stroke-width":1.2});
    {const t=sl(svg,360,264,L.below,"middle","#ffffff",13);   /* white with a soil-coloured outline, so the roots pass behind it */
      t.setAttribute("stroke","var(--soil)");t.setAttribute("stroke-width","6");t.setAttribute("stroke-linejoin","round");t.setAttribute("paint-order","stroke");}
  }},
  /* tips grow longer; the cambium ring makes a dicot trunk thicker; a palm has none */
  growth:{vb:"0 0 480 290",draw(svg,L){
    sky(svg,480,290);add(svg,"rect",{x:0,y:160,width:200,height:130,fill:"var(--soil)",opacity:.85});
    add(svg,"path",{d:"M80 160V52",stroke:"var(--leaf)","stroke-width":5,fill:"none"});add(svg,"path",{d:"M80 160V258",stroke:"#f3ead2","stroke-width":4,fill:"none"});
    add(svg,"ellipse",{cx:64,cy:96,rx:16,ry:7,transform:"rotate(-25 64 96)",fill:"var(--leaf)"});add(svg,"ellipse",{cx:96,cy:118,rx:16,ry:7,transform:"rotate(25 96 118)",fill:"var(--leaf)"});
    [[80,48],[80,262]].forEach(([x,y])=>add(svg,"circle",{cx:x,cy:y,r:7,fill:"var(--sunny)",stroke:"var(--warn)","stroke-width":2}));
    arw(svg,80,40,80,14,"var(--warn)");arw(svg,80,270,80,286,"var(--warn)");
    sl(svg,96,30,L.apical,"start","var(--ink)",13);sl(svg,96,54,L.longer,"start","var(--warn)",13);
    /* durian trunk */
    const cx=330,cy=112;add(svg,"circle",{cx,cy,r:58,fill:"#8b5b37"});add(svg,"circle",{cx,cy,r:51,fill:"#e8d3a8"});
    [14,27,39].forEach(r=>add(svg,"circle",{cx,cy,r,fill:"none",stroke:"#b88a55","stroke-width":2}));
    add(svg,"circle",{cx,cy,r:48,fill:"none",stroke:"var(--warn)","stroke-width":3});
    sl(svg,cx,40,L.durian,"middle","var(--ink)",13);callout(svg,cx+40,cy+28,470,184,L.cambium,"end");sl(svg,470,210,L.thicker,"end","var(--warn)",13);
    /* palm trunk: scattered bundles, no rings */
    const px=300,py=238;add(svg,"circle",{cx:px,cy:py,r:34,fill:"#d9c08c",stroke:"#8b5b37","stroke-width":4});
    for(let k=0;k<26;k++){const a=k*2.4,r=6+(k*7)%26;add(svg,"circle",{cx:px+r*Math.cos(a),cy:py+r*Math.sin(a),r:2.2,fill:"#8b5b37"});}
    sl(svg,346,232,L.palm,"start","var(--ink)",13);sl(svg,346,258,L.none,"start","var(--muted)",13);
  }},
  /* six groups: three with seeds or flowers, two without, and a fungus that is not a plant */
  types:{vb:"0 0 480 300",draw(svg,L){
    sky(svg,480,300);
    const cells=[[80,60],[240,60],[400,60],[80,210],[240,210],[400,210]];
    const D=[
      (x,y)=>{add(svg,"path",{d:`M${x} ${y+40}V${y-14}`,stroke:"var(--leaf)","stroke-width":4});add(svg,"ellipse",{cx:x-14,cy:y+16,rx:14,ry:6,transform:`rotate(-25 ${x-14} ${y+16})`,fill:"var(--leaf)"});
        add(svg,"ellipse",{cx:x+14,cy:y+4,rx:14,ry:6,transform:`rotate(25 ${x+14} ${y+4})`,fill:"var(--leaf)"});for(let k=0;k<5;k++){const a=k*1.257;add(svg,"circle",{cx:x+8*Math.cos(a),cy:y-22+8*Math.sin(a),r:6,fill:"#f2b6d0"});}add(svg,"circle",{cx:x,cy:y-22,r:4,fill:"var(--sunny)"});},
      (x,y)=>{for(let k=-3;k<=3;k++)add(svg,"line",{x1:x,y1:y-30,x2:x+k*9,y2:y-48,stroke:"var(--leaf)","stroke-width":2.5,"stroke-linecap":"round"});
        add(svg,"ellipse",{cx:x,cy:y+4,rx:17,ry:28,fill:"#8b5b37"});for(let r=0;r<4;r++)for(let c=-1;c<=1;c++)add(svg,"path",{d:`M${x+c*10-6} ${y-14+r*12}q6 6 12 0`,stroke:"#d9b27c","stroke-width":2,fill:"none"});},
      (x,y)=>{add(svg,"path",{d:`M${x-34} ${y+38}Q${x} ${y-4} ${x+30} ${y-42}`,stroke:"var(--leaf)","stroke-width":3,fill:"none"});
        for(let k=0;k<7;k++){const t=k/7,bx=x-34+64*t,by=y+38-80*t+18*Math.sin(Math.PI*t);add(svg,"ellipse",{cx:bx-7,cy:by-6,rx:9,ry:4,transform:`rotate(-40 ${bx-7} ${by-6})`,fill:"var(--leaf)"});add(svg,"ellipse",{cx:bx+7,cy:by+6,rx:9,ry:4,transform:`rotate(-40 ${bx+7} ${by+6})`,fill:"var(--leaf)"});add(svg,"circle",{cx:bx+8,cy:by+9,r:1.8,fill:"#8b5b37"});}},
      (x,y)=>{add(svg,"ellipse",{cx:x,cy:y+30,rx:46,ry:12,fill:"#8b5b37",opacity:.6});for(let k=0;k<14;k++){const bx=x-38+k*6;add(svg,"path",{d:`M${bx} ${y+28}q${k%2?3:-3} -12 ${k%3-1} -20`,stroke:"var(--leaf)","stroke-width":3,fill:"none","stroke-linecap":"round"});}},
      (x,y)=>{add(svg,"rect",{x:x-48,y:y-30,width:96,height:64,rx:10,fill:"var(--water)",opacity:.35});for(let k=0;k<4;k++)add(svg,"path",{d:`M${x-36+k*22} ${y+30}c-8 -14 8 -24 0 -40c-6 -10 6 -14 2 -20`,stroke:"var(--leaf)","stroke-width":3,fill:"none","stroke-linecap":"round"});},
      (x,y)=>{add(svg,"rect",{x:x-7,y:y,width:14,height:32,rx:4,fill:"#efe2c4"});add(svg,"path",{d:`M${x-34} ${y+4}Q${x} ${y-44} ${x+34} ${y+4}Z`,fill:"#b0391b"});
        [[-14,-12],[6,-20],[16,-6]].forEach(([dx,dy])=>add(svg,"circle",{cx:x+dx,cy:y+dy,r:3.5,fill:"#fff",opacity:.8}));}
    ];
    cells.forEach(([x,y],i)=>{D[i](x,y);sl(svg,x,y+70,L.groups[i],"middle",i===5?"var(--warn)":"var(--ink)",13);});
  }},
  /* what every crop needs: light, water, air, soil, warmth (labels are the card's own headings) */
  needs:{vb:"0 0 480 150",draw(svg,L){
    sky(svg,480,150);const X=[48,144,240,336,432],y=58,T=L.short;
    sun(svg,X[0],y,17);
    add(svg,"path",{d:`M${X[1]} ${y-26}C${X[1]+20} ${y} ${X[1]+18} ${y+22} ${X[1]} ${y+22}C${X[1]-18} ${y+22} ${X[1]-20} ${y} ${X[1]} ${y-26}Z`,fill:"var(--water)"});
    [[-18,-8,"CO₂"],[14,8,"O₂"]].forEach(([dx,dy,t])=>{add(svg,"circle",{cx:X[2]+dx,cy:y+dy,r:16,fill:"var(--surface)",stroke:"var(--muted)","stroke-width":2});if(lang!=="zh")sl(svg,X[2]+dx,y+dy+5,t,"middle","var(--ink)",12);   /* Chinese spells these out, so the bubbles stay plain there */});
    add(svg,"rect",{x:X[3]-34,y:y-6,width:68,height:32,rx:6,fill:"var(--soil)"});[[-20,4],[-4,12],[14,2],[22,16],[-14,20]].forEach(([dx,dy])=>add(svg,"circle",{cx:X[3]+dx,cy:y+dy,r:2.5,fill:"#c9a979"}));
    add(svg,"path",{d:`M${X[3]} ${y-6}V${y-26}`,stroke:"var(--leaf)","stroke-width":3});add(svg,"ellipse",{cx:X[3]-7,cy:y-26,rx:8,ry:4,fill:"var(--leaf)"});add(svg,"ellipse",{cx:X[3]+7,cy:y-26,rx:8,ry:4,fill:"var(--leaf)"});
    add(svg,"rect",{x:X[4]-6,y:y-30,width:12,height:44,rx:6,fill:"var(--surface)",stroke:"var(--ink)","stroke-width":2});add(svg,"circle",{cx:X[4],cy:y+20,r:10,fill:"var(--warn)"});add(svg,"rect",{x:X[4]-2.5,y:y-14,width:5,height:30,fill:"var(--warn)"});
    X.forEach((x,i)=>sl(svg,x,y+62,T[i],"middle","var(--ink)",13));
  }},
  /* root pressure pushes drops out of the leaf edge; a narrow tube lifts water higher than a wide one */
  lift:{vb:"0 0 480 260",draw(svg,L){
    sky(svg,480,260);add(svg,"rect",{y:220,width:240,height:40,fill:"var(--soil)"});
    add(svg,"path",{d:"M110 220V120",stroke:"var(--leaf)","stroke-width":5,fill:"none"});
    add(svg,"path",{d:"M110 122C80 104 40 70 26 34C64 40 104 70 114 116Z",fill:"var(--leaf)"});add(svg,"path",{d:"M112 118C140 96 184 70 214 50C200 86 160 112 116 122Z",fill:"var(--leaf)"});
    [[30,40],[46,50],[64,62],[208,56],[192,70],[174,82]].forEach(([x,y])=>add(svg,"circle",{cx:x,cy:y+6,r:4,fill:"var(--water)",stroke:"#fff","stroke-width":1}));
    arw(svg,124,214,124,150,"var(--water)");sl(svg,134,190,L.push,"start","var(--water)",13);sl(svg,120,20,L.drops,"middle","var(--ink)",13);
    /* capillary tubes */
    add(svg,"rect",{x:270,y:196,width:190,height:44,rx:6,fill:"var(--water)",opacity:.35});
    add(svg,"rect",{x:308,y:60,width:10,height:170,fill:"none",stroke:"var(--ink)","stroke-width":2});add(svg,"rect",{x:310,y:96,width:6,height:134,fill:"var(--water)"});
    add(svg,"rect",{x:384,y:60,width:44,height:170,fill:"none",stroke:"var(--ink)","stroke-width":2});add(svg,"rect",{x:386,y:186,width:40,height:44,fill:"var(--water)"});
    sl(svg,313,50,L.narrow,"middle","var(--ink)",13);sl(svg,406,50,L.wide,"middle","var(--ink)",13);
  }}
};

/* set-up sketches for the six investigations (no words, so one drawing serves all three languages) */
const INV_ART={
  bag(svg){sky(svg,480,170);sun(svg,450,28,12);
    add(svg,"path",{d:"M90 168L100 130H160L170 168Z",fill:"#b0643a"});add(svg,"path",{d:"M130 130V70",stroke:"var(--leaf)","stroke-width":4});
    [[112,80,-30],[148,74,30],[118,56,-20],[142,52,20]].forEach(([x,y,r])=>add(svg,"ellipse",{cx:x,cy:y,rx:16,ry:7,transform:`rotate(${r} ${x} ${y})`,fill:"var(--leaf)"}));
    add(svg,"path",{d:"M92 92Q90 26 130 22Q170 26 168 92Q130 104 92 92Z",fill:"#ffffff",opacity:.35,stroke:"var(--muted)","stroke-width":2});
    [[104,40],[156,46],[110,64],[150,70],[128,30]].forEach(([x,y])=>add(svg,"circle",{cx:x,cy:y,r:3,fill:"var(--water)"}));
    add(svg,"path",{d:"M330 160V60l6 -12l6 12V160Z",fill:"#f2c94c",stroke:"#3a2a1a","stroke-width":1.5});
    add(svg,"path",{d:"M310 112Q308 30 336 26Q364 30 362 112Q336 122 310 112Z",fill:"#ffffff",opacity:.35,stroke:"var(--muted)","stroke-width":2});},
  dye(svg){sky(svg,480,170);
    add(svg,"path",{d:"M190 70H290L280 166H200Z",fill:"#ffffff",opacity:.5,stroke:"var(--muted)","stroke-width":2});add(svg,"path",{d:"M195 110H285L280 166H200Z",fill:"#c0392b",opacity:.45});
    add(svg,"path",{d:"M240 150V30",stroke:"var(--leaf)","stroke-width":4});for(let k=0;k<8;k++){const a=k*Math.PI/4;add(svg,"ellipse",{cx:240+12*Math.cos(a),cy:24+12*Math.sin(a),rx:9,ry:6,transform:`rotate(${k*45} ${240+12*Math.cos(a)} ${24+12*Math.sin(a)})`,fill:"#fbe3ea",stroke:"#c0392b","stroke-width":1.5});}},
  potato(svg){sky(svg,480,170);
    const cup=x=>{add(svg,"path",{d:`M${x-50} 70H${x+50}L${x+40} 166H${x-40}Z`,fill:"#ffffff",opacity:.5,stroke:"var(--muted)","stroke-width":2});add(svg,"path",{d:`M${x-46} 96H${x+46}L${x+40} 166H${x-40}Z`,fill:"var(--water)",opacity:.35});};
    cup(150);cup(330);add(svg,"rect",{x:118,y:110,width:64,height:22,rx:8,fill:"#f1dca0",stroke:"#b8964e","stroke-width":2});
    add(svg,"path",{d:"M300 136Q330 108 360 136",stroke:"#b8964e","stroke-width":9,fill:"none","stroke-linecap":"round"});
    add(svg,"rect",{x:400,y:20,width:28,height:42,rx:6,fill:"#ffffff",stroke:"var(--muted)","stroke-width":2});[[408,28],[414,26],[420,28]].forEach(([x,y])=>add(svg,"circle",{cx:x,cy:y,r:1.6,fill:"var(--muted)"}));
    for(let k=0;k<6;k++)add(svg,"circle",{cx:398+k*5,cy:70+k*6,r:1.6,fill:"var(--muted)"});},
  dark(svg){sky(svg,480,170);sun(svg,40,30,14);
    const pot=x=>add(svg,"path",{d:`M${x-34} 168L${x-28} 136H${x+28}L${x+34} 168Z`,fill:"#b0643a"});
    pot(130);[[-12,40],[0,46],[12,40]].forEach(([dx,h])=>{add(svg,"path",{d:`M${130+dx} 136V${136-h}`,stroke:"var(--leaf)","stroke-width":3});add(svg,"ellipse",{cx:130+dx-6,cy:136-h,rx:7,ry:4,fill:"var(--leaf)"});add(svg,"ellipse",{cx:130+dx+6,cy:136-h,rx:7,ry:4,fill:"var(--leaf)"});});
    add(svg,"rect",{x:260,y:8,width:150,height:162,rx:8,fill:"var(--night)"});pot(335);
    [[-12,110],[0,118],[12,108]].forEach(([dx,h])=>{add(svg,"path",{d:`M${335+dx} 136V${136-h}`,stroke:"#e8e0a0","stroke-width":2});add(svg,"ellipse",{cx:335+dx+4,cy:136-h,rx:4,ry:2.5,fill:"#e8e0a0"});});},
  ripe(svg){sky(svg,480,170);
    add(svg,"path",{d:"M150 166V60L160 46H260L270 60V166Z",fill:"#c9a26b",stroke:"#8b6b3e","stroke-width":2});
    add(svg,"path",{d:"M176 120Q200 150 236 118",stroke:"#f2c94c","stroke-width":16,fill:"none","stroke-linecap":"round"});for(let k=0;k<4;k++)add(svg,"circle",{cx:186+k*14,cy:128+(k%2)*4,r:1.8,fill:"#6b4b1e"});
    add(svg,"circle",{cx:212,cy:92,r:17,fill:"#7fb24a"});
    add(svg,"circle",{cx:380,cy:140,r:20,fill:"#7fb24a"});add(svg,"path",{d:"M380 120v-6",stroke:"var(--leaf)","stroke-width":3});},
  seedtest(svg){sky(svg,480,170);
    add(svg,"rect",{x:80,y:40,width:320,height:110,rx:6,fill:"#ffffff",stroke:"var(--muted)","stroke-width":2});
    for(let r=0;r<3;r++)for(let c=0;c<6;c++){const x=120+c*48,y=72+r*30,ok=(r*6+c)%5!==3;add(svg,"ellipse",{cx:x,cy:y,rx:7,ry:5,fill:"#c58b4a"});
      if(ok)add(svg,"path",{d:`M${x+6} ${y+2}q10 4 16 -2`,stroke:"#d9e6b0","stroke-width":2.5,fill:"none","stroke-linecap":"round"});}
    add(svg,"rect",{x:400,y:40,width:22,height:110,rx:11,fill:"#ffffff",stroke:"var(--muted)","stroke-width":2});}
};

/* ---------- syllabus cards: short titled lists filled from the language pack ---------- */
function drawInfo(v){
  document.querySelectorAll((v?"#view-"+v+" ":"")+"[data-info]").forEach(box=>{const k=box.dataset.info,I=S.info[k];
    box.innerHTML=`<h3>${I.title}</h3>`+(I.intro?`<p>${cites(I.intro)}</p>`:"")+
      (k==="leaf"?`<svg id="leaf-svg" class="scene" viewBox="0 0 480 300" role="img" aria-label="${I.aria}"></svg>`:"")+
      (INFO_ART[k]?`<svg class="scene art" id="art-${k}" viewBox="${INFO_ART[k].vb}" role="img" aria-label="${I.lab.aria}"></svg>`:"")+
      `<dl>${I.items.map(([t,d])=>`<div><dt>${t}</dt><dd>${cites(d)}</dd></div>`).join("")}</dl>`;});
  drawLeafSvg();
  Object.keys(INFO_ART).forEach(k=>{const svg=$("art-"+k);if(svg)INFO_ART[k].draw(svg,S.info[k].lab);});
}
/* a leaf on its stem with the parts named, and a row of six leaf shapes */
function drawLeafSvg(){
  const svg=$("leaf-svg");if(!svg)return;const L=S.info.leaf,f="var(--leaf)",vein="var(--leaf-soft)";
  add(svg,"rect",{width:480,height:300,fill:"var(--sunk)"});
  add(svg,"path",{d:"M70 160V12",stroke:"#6b8f3a","stroke-width":7,"stroke-linecap":"round",fill:"none"});
  add(svg,"path",{d:"M72 96Q92 84 112 76",stroke:"#6b8f3a","stroke-width":4,fill:"none","stroke-linecap":"round"});
  add(svg,"path",{d:"M112 76C150 36 220 18 260 26C238 64 176 96 112 76Z",fill:f});
  add(svg,"path",{d:"M112 76Q186 50 258 27",stroke:vein,"stroke-width":2,fill:"none"});
  add(svg,"ellipse",{cx:79,cy:102,rx:6,ry:8,fill:"#9cc46a",stroke:"#4f7a2a","stroke-width":1.5});
  callout(svg,200,48,300,40,L.parts[0],"start");callout(svg,96,85,300,74,L.parts[1],"start");
  callout(svg,82,106,300,108,L.parts[2],"start");callout(svg,70,140,300,142,L.parts[3],"start");
  const stub=(x,y)=>add(svg,"path",{d:`M${x} ${y}V${y+10}`,stroke:"#6b8f3a","stroke-width":3,fill:"none"});
  const mid=(x,y1,y2)=>add(svg,"path",{d:`M${x} ${y1}V${y2}`,stroke:vein,"stroke-width":1.5,fill:"none"});
  const cy=222,X=[40,120,200,280,360,440];
  /* linear, lanceolate, obovate, cordate */
  add(svg,"ellipse",{cx:X[0],cy,rx:6,ry:44,fill:f});stub(X[0],cy+44);
  let x=X[1];add(svg,"path",{d:`M${x} ${cy+44}C${x-24} ${cy+28} ${x-10} ${cy-20} ${x} ${cy-46}C${x+10} ${cy-20} ${x+24} ${cy+28} ${x} ${cy+44}Z`,fill:f});stub(x,cy+44);mid(x,cy+40,cy-40);
  x=X[2];add(svg,"path",{d:`M${x} ${cy+44}C${x-8} ${cy+30} ${x-32} ${cy-18} ${x} ${cy-42}C${x+32} ${cy-18} ${x+8} ${cy+30} ${x} ${cy+44}Z`,fill:f});stub(x,cy+44);mid(x,cy+40,cy-38);
  x=X[3];add(svg,"path",{d:`M${x} ${cy-44}C${x+30} ${cy-16} ${x+40} ${cy+22} ${x+22} ${cy+38}C${x+12} ${cy+46} ${x+2} ${cy+36} ${x} ${cy+22}C${x-2} ${cy+36} ${x-12} ${cy+46} ${x-22} ${cy+38}C${x-40} ${cy+22} ${x-30} ${cy-16} ${x} ${cy-44}Z`,fill:f});
  add(svg,"path",{d:`M${x} ${cy+22}V${cy+50}`,stroke:"#6b8f3a","stroke-width":3,fill:"none"});mid(x,cy+20,cy-38);
  /* trifoliate and palmate (compound) */
  x=X[4];add(svg,"path",{d:`M${x} ${cy+48}V${cy+4}`,stroke:"#6b8f3a","stroke-width":3,fill:"none"});
  add(svg,"ellipse",{cx:x,cy:cy-22,rx:10,ry:22,fill:f});
  [[-1,-55],[1,55]].forEach(([sgn,r])=>add(svg,"ellipse",{cx:x+sgn*20,cy:cy+4,rx:9,ry:19,fill:f,transform:`rotate(${r} ${x+sgn*20} ${cy+4})`}));
  x=X[5];add(svg,"path",{d:`M${x} ${cy+48}V${cy+10}`,stroke:"#6b8f3a","stroke-width":3,fill:"none"});
  [-64,-32,0,32,64].forEach(r=>add(svg,"ellipse",{cx:x,cy:cy-14,rx:6.5,ry:22,fill:f,transform:`rotate(${r} ${x} ${cy+10})`}));
  X.forEach((x,i)=>add(svg,"text",{x,y:292,"text-anchor":"middle",style:"font-weight:700;font-size:13px;fill:var(--ink)"},L.shapes[i]));
}

const SORT_TYPE="mdmdmdmdmdmdmdmd";
let soI=0,soOK=0,soN=0,soDone=false,soStreak=0,soLast=null;
function drawSort(){
  const c=S.sort.crops[soI];$("so-crop").textContent=c[0];
  $("so-msg").textContent=soDone?(soLast?S.sort.correct:S.sort.notQuite)+" "+(SORT_TYPE[soI]==="m"?S.sort.isM:S.sort.isD)+" "+c[1]:S.sort.choose;
  $("so-m").disabled=$("so-d").disabled=soDone;
  $("so-score").textContent=soN?fill(S.sort.score,{ok:soOK,n:soN,s:soStreak}):"";
}
function sortAns(a){if(soDone)return;soLast=a===SORT_TYPE[soI];soN++;if(soLast){soOK++;soStreak++;}else soStreak=0;soDone=true;drawSort();mission("plant",soStreak>=5);}
$("so-m").onclick=()=>sortAns("m");$("so-d").onclick=()=>sortAns("d");
$("so-next").onclick=()=>{soI=(soI+1)%SORT_TYPE.length;soDone=false;drawSort();};

/* ---------- photosynthesis ---------- */
let psType="c3";
const rdark=T=>1.2*Math.pow(2,(T-25)/10);
function photo(type,I,T,C){
  const c4=type==="c4",opt=c4?34:25,wd=c4?12:13,K=c4?50:700;
  const tf=Math.exp(-Math.pow((T-opt)/wd,2)),cf=(C/(C+K))/(420/(420+K));
  const amax=(c4?42:28)*tf*cf, phi=c4?0.054:Math.max(0.02,0.078-0.00087*T), th=c4?0.85:0.7, s=phi*I+amax;
  return (s-Math.sqrt(Math.max(0,s*s-4*th*phi*I*amax)))/(2*th)-rdark(T);
}
function drawPsScene(I,T,C,a){
  const svg=$("ps-scene"),f=I/2000;svg.textContent="";
  add(svg,"rect",{width:480,height:150,fill:"var(--sky)"});add(svg,"rect",{width:480,height:150,fill:"var(--night)",opacity:((1-f)*0.75).toFixed(2)});
  sunAt(svg,58,46,10+f*14,(0.25+0.75*f).toFixed(2));
  for(let k=0;k<3;k++)add(svg,"line",{x1:86,y1:54+k*8,x2:180,y2:74+k*10,stroke:"var(--sunny)","stroke-width":3,"stroke-dasharray":"6 6","stroke-linecap":"round",opacity:f.toFixed(2),"class":"ray"});
  add(svg,"path",{d:"M150 96Q240 18 356 84Q262 152 150 96Z",fill:"var(--leaf)",opacity:a>0?1:.6});
  add(svg,"path",{d:"M150 96Q250 78 356 84",stroke:"var(--on-leaf)","stroke-width":2,fill:"none",opacity:.6});
  const nc=2+Math.round(C/250),d=a>0?Math.max(1.4,5-a/9):6;
  for(let k=0;k<nc;k++)add(svg,"circle",{cx:340,cy:86,r:5,fill:"var(--ink)","class":"fin",style:`--d:${d}s;animation-delay:${(-k*d/nc).toFixed(2)}s`,transform:calm?`translate(${30+k*14},${-20-k*5})`:""});
  lbl(svg,lang==="zh"?378:420,36,S.ui.co2,"middle");
  const no=a>0?Math.min(6,1+Math.round(a/7)):0;
  for(let k=0;k<no;k++)add(svg,"circle",{cx:210,cy:70,r:5,fill:"var(--water)","class":"fout",style:`--d:${d}s;animation-delay:${(-k*d/no).toFixed(2)}s`,transform:calm?`translate(${-20-k*10},${-16-k*8})`:""});
  if(no)lbl(svg,138,22,S.ui.o2,"middle");
  const ns=Math.max(0,Math.round(a/5));
  for(let k=0;k<ns;k++)add(svg,"rect",{x:186+(k%7)*20,y:80+Math.floor(k/7)*15-(k%2)*6,width:11,height:11,rx:2.5,fill:"var(--sunny)",stroke:"var(--soil)","stroke-width":1.5});
  lbl(svg,254,142,ns?S.ps.sugar:S.ps.noSugar,"middle");
  const hot=T>36,cold=T<16,h=(T-8)/37*84,tc=hot?"var(--warn)":cold?"var(--water)":"var(--sunny)";
  add(svg,"rect",{x:448,y:20,width:14,height:92,rx:7,fill:"var(--surface)",stroke:"var(--ink)","stroke-width":2});
  add(svg,"rect",{x:451,y:108-h,width:8,height:h,rx:4,fill:tc});
  add(svg,"circle",{cx:455,cy:118,r:11,fill:tc,stroke:"var(--ink)","stroke-width":2});
}
function drawPhoto(){
  const I=+$("ps-light").value,T=+$("ps-temp").value,C=+$("ps-co2").value,P=S.ps;
  $("ps-light-o").textContent=fill(P.fullSun,{p:Math.round(I/20)});$("ps-temp-o").textContent=T+" °C";
  $("ps-co2-o").textContent=(C/10000).toFixed(3)+"%"+(C===420?P.todayAir:"");
  const svg=$("ps-chart"),s=axes(svg,{W:480,H:270,x0:0,x1:2000,y0:-5,y1:60,xt:[0,500,1000,1500,2000],yt:[0,10,20,30,40,50,60],xl:P.axisX,yl:P.axisY});
  const ends={};
  ["c3","c4"].forEach(t=>{const pts=[];for(let x=0;x<=2000;x+=25)pts.push([x,photo(t,x,T,C)]);
    const on=t===psType;path(svg,pts,s,t==="c3"?"var(--leaf)":"var(--sun)",on?3.5:2,on?null:"5 4");ends[t]=pts[pts.length-1][1];});
  ["c3","c4"].forEach(t=>{const hi=ends[t]>=ends[t==="c3"?"c4":"c3"];
    add(svg,"text",{x:s.sx(2000)-4,y:s.sy(ends[t])+(hi?-8:16),"text-anchor":"end",style:"font-weight:700;fill:"+(t==="c3"?"var(--leaf)":"var(--sun)")},P[t]);});
  const a=photo(psType,I,T,C);let be=null;
  for(let x=0;x<=2000;x+=5){if(photo(psType,x,T,C)>=0){be=x;break;}}
  if(be!==null&&be>0){add(svg,"circle",{cx:s.sx(be),cy:s.sy(0),r:4,fill:"var(--warn)"});add(svg,"text",{x:s.sx(be)+8,y:s.sy(0)+15,style:"fill:var(--warn);font-weight:700"},P.breakEven);}
  add(svg,"line",{x1:s.sx(I),x2:s.sx(I),y1:s.sy(-5),y2:s.sy(a),stroke:"var(--muted)","stroke-width":1,"stroke-dasharray":"3 3"});
  add(svg,"circle",{cx:s.sx(I),cy:s.sy(a),r:7,fill:"var(--surface)",stroke:"var(--ink)","stroke-width":3});
  $("ps-rate").innerHTML=a.toFixed(1)+` <span class="unit">${P.unit}</span>`;
  const full=photo(psType,2000,T,C),other=photo(psType==="c3"?"c4":"c3",I,T,C);
  const m=[a<=0?P.mNeg:a<0.6*full?P.mLight:a<0.9*full?P.mFilling:P.mFull];
  if(be!==null&&a>0)m.push(fill(P.be,{x:be}));
  if(Math.abs(T-(psType==="c4"?34:25))>9)m.push(P.far);
  if(C>=600)m.push(psType==="c3"?P.co2c3:P.co2c4);
  if(other>a+2)m.push(psType==="c3"?P.betterC4:P.betterC3);
  $("ps-msg").textContent=m.join(" ");drawPsScene(I,T,C,a);mission("light",psType==="c3"&&a>=30);
}
function setPs(t){psType=t;$("ps-c3").setAttribute("aria-pressed",t==="c3");$("ps-c4").setAttribute("aria-pressed",t==="c4");drawPhoto();}
$("ps-c3").onclick=()=>setPs("c3");$("ps-c4").onclick=()=>setPs("c4");
$("ps-light").oninput=$("ps-temp").oninput=$("ps-co2").oninput=drawPhoto;

/* ---------- C3, C4 and CAM compared: when the pores open over a day ---------- */
let tySel=0;
function drawTypes(){
  const Y=S.types,svg=$("ty-svg");
  $("ty-title").textContent=Y.title;$("ty-tag").textContent=Y.tag;
  $("ty-seg").innerHTML=Y.btn.map((b,i)=>`<button data-i="${i}" aria-pressed="${i===tySel}">${b}</button>`).join("");
  svg.textContent="";const x=h=>24+h*18;
  add(svg,"rect",{x:x(0),y:18,width:x(24)-x(0),height:132,fill:"var(--night)"});
  add(svg,"rect",{x:x(6),y:18,width:x(18)-x(6),height:132,fill:"var(--sky)"});
  sunAt(svg,x(12),40,9);
  add(svg,"circle",{cx:x(2.5),cy:40,r:10,fill:"#f4ecc2"});add(svg,"circle",{cx:x(2.5)+5,cy:36,r:9,fill:"var(--night)"});
  [[x(21),30],[x(22.5),48],[x(4.5),28]].forEach(p=>add(svg,"circle",{cx:p[0],cy:p[1],r:1.8,fill:"#f4ecc2"}));
  const open=tySel===2?[[0,6.5],[18,24]]:[[6.5,18]];
  open.forEach(([a,b])=>{add(svg,"rect",{x:x(a),y:68,width:x(b)-x(a),height:20,rx:6,fill:"var(--leaf)"});
    for(let h=a+.6;h<b-.3;h+=1.5)add(svg,"circle",{cx:x(h),cy:78,r:3,fill:"var(--on-leaf)",opacity:.8});});
  const pill=(px,py,t)=>{const w=[...t].reduce((n,c)=>n+(c.charCodeAt(0)>0x2e80?12.5:7),0)+16;add(svg,"rect",{x:px,y:py-14,width:w,height:19,rx:9,fill:"var(--surface)"});
    add(svg,"text",{x:px+8,y:py,style:"font-weight:700;font-size:12px;fill:var(--ink)"},t);};
  pill(tySel===2?x(18)+2:x(6.5)+2,62,Y.open);
  if(tySel===2){
    const top=110,bot=142,y=h=>h>=18?bot-(h-18)/12*(bot-top):h<=6?bot-(h+6)/12*(bot-top):h<=12?top+(h-6)/6*(bot-top):bot;
    let d=`M${x(18)} ${bot}`;for(let h=18;h<=24;h+=.5)d+=`L${x(h).toFixed(1)} ${y(h).toFixed(1)}`;d+=`L${x(24)} ${bot}Z`;
    let d2=`M${x(0)} ${bot}`;for(let h=0;h<=12;h+=.5)d2+=`L${x(h).toFixed(1)} ${y(h===0?0:h).toFixed(1)}`;d2+=`L${x(12)} ${bot}Z`;
    add(svg,"path",{d,fill:"var(--sunny)",opacity:.85});add(svg,"path",{d:d2,fill:"var(--sunny)",opacity:.85});
    pill(x(8),112,Y.acid);
  }
  [0,6,12,18,24].forEach(h=>add(svg,"text",{x:x(h),y:168,"text-anchor":"middle"},String(h).padStart(2,"0")+":00"));
  $("ty-name").textContent=Y.name[tySel];
  $("ty-dl").innerHTML=[[Y.lblHow,Y.how],[Y.lblCrops,Y.crops],[Y.lblGood,Y.good]].map(r=>`<div><dt>${r[0]}</dt><dd>${cites(r[1][tySel])}</dd></div>`).join("");
  $("ty-tellTitle").textContent=Y.tellTitle;
  $("ty-tell").innerHTML=Y.tell.map(t=>`<li>${cites(t)}</li>`).join("");
  drawCells();wireCites();
}
$("ty-seg").addEventListener("click",e=>{const b=e.target.closest("button");if(b){tySel=+b.getAttribute("data-i");drawTypes();}});

/* ---------- the cells behind C3, C4 and CAM ---------- */
function cycleIcon(svg,x,y,r){add(svg,"circle",{cx:x,cy:y,r,fill:"none",stroke:"var(--leaf)","stroke-width":4,"stroke-dasharray":`${(r*5).toFixed(0)} ${(r*1.3).toFixed(0)}`});
  add(svg,"path",{d:`M${x+r-6} ${y-r+2}l8 2-2 8`,fill:"none",stroke:"var(--leaf)","stroke-width":4,"stroke-linecap":"round","stroke-linejoin":"round"});}
function cubes(svg,x,y,n){for(let k=0;k<n;k++)add(svg,"rect",{x:x+(k%3)*13,y:y+Math.floor(k/3)*13,width:10,height:10,rx:2,fill:"var(--sunny)",stroke:"var(--soil)","stroke-width":1.2});}
function arrowR(svg,x1,y,x2,col){add(svg,"line",{x1,y1:y,x2:x2-6,y2:y,stroke:col,"stroke-width":3,"stroke-dasharray":"6 5","class":"ray"});add(svg,"path",{d:`M${x2-8} ${y-6}L${x2} ${y}L${x2-8} ${y+6}z`,fill:col});}
function pillT(svg,x,y,t,fillc){const w=[...t].reduce((n,c)=>n+(c.charCodeAt(0)>0x2e80?12.5:7),0)+14;add(svg,"rect",{x:x-w/2,y:y-12,width:w,height:20,rx:10,fill:fillc||"var(--surface)"});
  add(svg,"text",{x,y:y+3,"text-anchor":"middle",style:"font-weight:700;font-size:12px;fill:var(--ink)"},t);}
function drawCells(){
  const C=S.cells,svg=$("ty-cells");svg.textContent="";
  /* a long CO2 word (Chinese) goes on two short lines so it fits before the cell */
  const co2=(x,y,col)=>{const t=[...S.ui.co2];if(t.length<4)return lbl(svg,x,y,S.ui.co2,"start",col);const h=Math.ceil(t.length/2);lbl(svg,x,y-17,t.slice(0,h).join(""),"start",col);lbl(svg,x,y,t.slice(h).join(""),"start",col);};
  add(svg,"rect",{width:480,height:200,fill:"var(--sunk)"});
  if(tySel===0){
    add(svg,"rect",{x:150,y:36,width:200,height:110,rx:34,fill:"var(--leaf-soft)",stroke:"var(--leaf)","stroke-width":2.5});
    pillT(svg,250,30,C.meso);arrowR(svg,40,92,150,"var(--muted)");lbl(svg,40,82,S.ui.co2,"start");
    cycleIcon(svg,222,92,20);add(svg,"text",{x:222,y:134,"text-anchor":"middle"},C.cycle);
    arrowR(svg,250,92,282,"var(--sunny)");cubes(svg,288,80,6);
  }else if(tySel===1){
    add(svg,"rect",{x:56,y:36,width:150,height:110,rx:30,fill:"var(--leaf-soft)",stroke:"var(--leaf)","stroke-width":2.5});
    add(svg,"rect",{x:246,y:36,width:150,height:110,rx:30,fill:"var(--surface)",stroke:"var(--warn)","stroke-width":2.5});
    add(svg,"circle",{cx:440,cy:92,r:28,fill:"var(--water)",stroke:"var(--ink)","stroke-width":1.5});
    pillT(svg,131,30,C.meso);pillT(svg,321,30,C.bs);pillT(svg,440,52,C.vein);
    arrowR(svg,6,92,56,"var(--muted)");co2(8,80);
    pillT(svg,131,92,C.acid4,"var(--sunny)");arrowR(svg,206,92,246,"var(--sun)");
    cycleIcon(svg,290,92,18);arrowR(svg,312,92,338,"var(--sunny)");cubes(svg,342,80,6);
  }else{
    add(svg,"rect",{x:0,y:0,width:238,height:160,fill:"var(--night)"});add(svg,"rect",{x:242,y:0,width:238,height:160,fill:"var(--sky)"});
    add(svg,"text",{x:14,y:24,style:"font-weight:700;fill:#fff"},C.night);add(svg,"text",{x:256,y:24,style:"font-weight:700;fill:var(--ink)"},C.day);
    [[50,0],[292,1]].forEach(([x,d])=>add(svg,"rect",{x,y:40,width:168,height:100,rx:30,fill:"var(--leaf-soft)",stroke:"var(--leaf)","stroke-width":2.5}));
    arrowR(svg,12,90,50,"#f4ecc2");co2(12,80,"#fff");
    add(svg,"rect",{x:112,y:64,width:66,height:56,rx:14,fill:"var(--sunny)",opacity:.85});add(svg,"text",{x:145,y:97,"text-anchor":"middle",style:"font-weight:700;font-size:12px;fill:var(--ink)"},C.malic);
    pillT(svg,376,32,C.closed);add(svg,"rect",{x:300,y:72,width:40,height:40,rx:10,fill:"var(--sunny)",opacity:.55});
    arrowR(svg,342,92,362,"var(--sun)");cycleIcon(svg,382,92,16);arrowR(svg,400,92,416,"var(--sunny)");cubes(svg,418,84,3);
  }
  const cap=C.cap[tySel].replace(/\[\[\w+\]\]/g,""),head=(cap.split(/[:：]\s*/)[1].match(/^[^.。]*[.。]?/)||[""])[0];
  add(svg,"text",{x:240,y:tySel===2?184:172,"text-anchor":"middle",style:"font-weight:700;font-size:14px;fill:var(--ink)"},head.charAt(0).toUpperCase()+head.slice(1));
  svg.setAttribute("aria-label",cap);$("ty-cap").innerHTML=cites(C.cap[tySel]);
}

/* ---------- water's journey from soil to air ---------- */
function drawWJ(){
  const W=S.wj,L=W.lab,svg=$("wj-svg");svg.textContent="";
  $("wj-title").textContent=W.title;$("wj-tag").textContent=W.tag;$("wj-intro").innerHTML=cites(W.intro);
  $("wj-steps").innerHTML=W.steps.map(t=>`<li>${cites(t)}</li>`).join("");
  add(svg,"rect",{width:480,height:200,fill:"var(--sky)"});add(svg,"rect",{y:200,width:480,height:90,fill:"var(--soil)"});
  for(let k=0;k<14;k++)add(svg,"circle",{cx:20+k*29,cy:226+(k*17%50),r:4+(k%3),fill:"#f0dfbe",opacity:.25});
  const R="#f0dfbe";
  [[200,200,200,282,8],[200,226,170,262,4],[200,240,232,272,4]].forEach(r=>add(svg,"line",{x1:r[0],y1:r[1],x2:r[2],y2:r[3],stroke:R,"stroke-width":r[4],"stroke-linecap":"round"}));
  add(svg,"path",{d:"M200 252Q160 254 120 262",fill:"none",stroke:R,"stroke-width":2.5});
  add(svg,"rect",{x:193,y:66,width:14,height:136,rx:6,fill:"var(--leaf)"});
  add(svg,"line",{x1:200,y1:200,x2:200,y2:70,stroke:"var(--water)","stroke-width":4});
  add(svg,"ellipse",{cx:262,cy:62,rx:62,ry:18,transform:"rotate(-10 262 62)",fill:"var(--leaf)"});
  add(svg,"ellipse",{cx:140,cy:96,rx:52,ry:15,transform:"rotate(12 140 96)",fill:"var(--leaf)"});
  add(svg,"ellipse",{cx:300,cy:68,rx:6,ry:3,fill:"var(--night)"});
  add(svg,"path",{d:"M176 176V96",stroke:"var(--ink)","stroke-width":2.5});add(svg,"path",{d:"M170 104l6-10 6 10z",fill:"var(--ink)"});
  add(svg,"text",{x:170,y:146,"text-anchor":"end",style:"font-weight:700;fill:var(--ink)"},L.pull);
  const P="M120 262Q160 254 200 250L200 70Q232 60 262 62Q288 64 300 68L306 18";
  const path=add(svg,"path",{d:P,fill:"none",stroke:"none",id:"wjpath"});
  const len=path.getTotalLength?path.getTotalLength():0;
  for(let k=0;k<7;k++){const c=add(svg,"circle",{r:4.5,fill:"var(--water)",stroke:"#fff","stroke-width":1});
    if(calm||!len){const pt=len?path.getPointAtLength(len*k/7):{x:120,y:262};c.setAttribute("cx",pt.x);c.setAttribute("cy",pt.y);}
    else{const m=el("animateMotion",{dur:"7s",repeatCount:"indefinite",begin:`${-k}s`});const mp=el("mpath",{});mp.setAttributeNS("http://www.w3.org/1999/xlink","href","#wjpath");mp.setAttribute("href","#wjpath");m.appendChild(mp);c.appendChild(m);}}
  const num=(x,y,n)=>{add(svg,"circle",{cx:x,cy:y,r:10,fill:"var(--surface)",stroke:"var(--ink)","stroke-width":1.5});add(svg,"text",{x,y:y+4,"text-anchor":"middle",style:"font-weight:700;font-size:12px;fill:var(--ink)"},n);};
  num(112,250,1);num(222,238,2);num(222,150,3);num(250,40,4);num(322,32,5);
  lbl(svg,104,282,L.hair,"end","#fff");lbl(svg,236,282,L.root,"start","#fff");lbl(svg,236,156,L.xylem,"start","var(--water)");
  lbl(svg,330,82,L.leaf,"start");lbl(svg,310,100,L.stoma,"start","var(--muted)");lbl(svg,336,24,L.air,"start");
  const g=el("linearGradient",{id:"wjg",x1:0,y1:1,x2:0,y2:0});g.appendChild(el("stop",{offset:0,style:"stop-color:var(--water)"}));g.appendChild(el("stop",{offset:1,style:"stop-color:var(--surface)"}));
  const defs=add(svg,"defs",{});defs.appendChild(g);
  add(svg,"rect",{x:440,y:34,width:16,height:228,rx:8,fill:"url(#wjg)",stroke:"var(--ink)","stroke-width":1.2});
  add(svg,"path",{d:"M448 14l-9 14h18z",fill:"var(--ink)"});
  add(svg,"text",{x:432,y:46,"text-anchor":"end",style:"font-size:12px;font-weight:700;fill:var(--ink)"},L.driest);
  add(svg,"text",{x:432,y:258,"text-anchor":"end",style:"font-size:12px;font-weight:700;fill:#fff"},L.wettest);
  svg.setAttribute("aria-label",W.title);
}

/* ---------- pressure flow in the phloem ---------- */
function drawPF(){
  const F=S.pf,L=F.lab,svg=$("pf-svg");svg.textContent="";
  $("pf-title").textContent=F.title;$("pf-tag").textContent=F.tag;$("pf-intro").textContent=F.intro;
  $("pf-steps").innerHTML=F.steps.map(t=>`<li>${cites(t)}</li>`).join("");
  add(svg,"rect",{width:480,height:290,fill:"var(--sunk)"});add(svg,"rect",{y:262,width:480,height:28,fill:"var(--soil)"});
  add(svg,"rect",{x:204,y:30,width:12,height:236,rx:5,fill:"var(--water)",opacity:.85});
  add(svg,"rect",{x:224,y:30,width:12,height:236,rx:5,fill:"var(--sunny)"});
  [[230,24,-20],[230,24,20]].forEach(([x,y,r])=>add(svg,"ellipse",{cx:x+r*.6,cy:y,rx:12,ry:6,transform:`rotate(${r} ${x+r*.6} ${y})`,fill:"var(--leaf)"}));
  add(svg,"ellipse",{cx:318,cy:122,rx:74,ry:20,transform:"rotate(-8 318 122)",fill:"var(--leaf)"});
  cubes(svg,262,112,3);
  add(svg,"path",{d:"M224 184Q190 196 160 206",fill:"none",stroke:"var(--sunny)","stroke-width":8,"stroke-linecap":"round"});
  add(svg,"circle",{cx:142,cy:220,r:22,fill:"var(--warn)"});
  [[214,262,190,286],[214,262,240,288],[214,266,214,290]].forEach(r=>add(svg,"line",{x1:r[0],y1:r[1],x2:r[2],y2:r[3],stroke:"#f0dfbe","stroke-width":4,"stroke-linecap":"round"}));
  const flow=(d,end)=>{add(svg,"path",{d,fill:"none",stroke:"var(--sun)","stroke-width":3,"stroke-dasharray":"6 6","class":"ray"});
    add(svg,"path",{d:end,fill:"var(--sun)"});};
  flow("M230 116V44","M224 50l6-10 6 10z");flow("M230 130V250","M224 244l6 10 6-10z");flow("M222 186Q192 198 168 208","M174 202l-10 8 12 2z");
  const wat=(x1,y,x2)=>{add(svg,"line",{x1,y1:y,x2,y2:y,stroke:"var(--water)","stroke-width":3});add(svg,"path",{d:x2>x1?`M${x2} ${y}l-7-5v10z`:`M${x2} ${y}l7-5v10z`,fill:"var(--water)"});};
  wat(212,104,228);wat(228,236,212);
  const num=(x,y,n)=>{add(svg,"circle",{cx:x,cy:y,r:10,fill:"var(--surface)",stroke:"var(--ink)","stroke-width":1.5});add(svg,"text",{x,y:y+4,"text-anchor":"middle",style:"font-weight:700;font-size:12px;fill:var(--ink)"},n);};
  num(272,96,1);num(186,104,2);num(252,70,3);num(252,200,3);num(110,206,4);num(186,236,4);
  lbl(svg,300,160,L.source,"start");lbl(svg,248,26,L.shoot,"start");lbl(svg,142,256,L.fruit,"middle");lbl(svg,250,282,L.root,"start","#fff");
  lbl(svg,198,64,L.xylem,"end","var(--water)");lbl(svg,244,232,L.phloem,"start","var(--sun)");lbl(svg,196,124,L.water,"end","var(--water)");
  svg.setAttribute("aria-label",F.title);
}

/* ---------- respiration budget ---------- */
function drawResp(){
  const I=+$("rs-light").value,Td=+$("rs-day").value,Tn=+$("rs-night").value,R=S.rs;
  $("rs-light-o").textContent=fill(S.ps.fullSun,{p:Math.round(I/20)});$("rs-day-o").textContent=Td+" °C";$("rs-night-o").textContent=Tn+" °C";
  const made=(photo("c3",I,Td,420)+rdark(Td))*12,day=2.5*rdark(Td)*12,night=2.5*rdark(Tn)*12,kept=made-day-night;
  const svg=$("rs-scene");svg.textContent="";
  add(svg,"rect",{width:240,height:70,fill:"var(--sky)"});add(svg,"rect",{x:240,width:240,height:70,fill:"var(--night)"});
  sunAt(svg,44,35,8+I/1800*10);lbl(svg,84,31,R.day,"start");lbl(svg,84,52,Td+" °C","start");
  add(svg,"circle",{cx:284,cy:35,r:15,fill:"#f4ecc2"});add(svg,"circle",{cx:292,cy:29,r:13,fill:"var(--night)"});
  [[400,18],[440,40],[372,50],[458,16]].forEach(p=>add(svg,"circle",{cx:p[0],cy:p[1],r:2,fill:"#f4ecc2"}));
  lbl(svg,320,31,R.night,"start","#fff");lbl(svg,320,52,Tn+" °C","start","#fff");
  add(svg,"rect",{y:70,width:480,height:120,fill:"var(--sunk)"});
  const U=8,n=Math.max(1,Math.round(made/U)),nd=Math.min(n,Math.round(day/U)),nn=Math.min(n-nd,Math.round(night/U)),nk=Math.max(0,n-nd-nn);
  for(let k=0;k<n;k++){const col=k<nk?"var(--leaf)":k<nk+nd?"var(--sunny)":"var(--warn)",spent=k>=nk;
    const x=16+(k%20)*22.6,y=84+Math.floor(k/20)*24;
    add(svg,"rect",{x,y,width:18,height:18,rx:4,fill:col,opacity:spent?.55:1});
    if(spent)add(svg,"path",{d:`M${x+4} ${y+4}l10 10M${x+14} ${y+4}l-10 10`,stroke:"var(--ink)","stroke-width":1.5,opacity:.6});}
  $("rs-legend").innerHTML=[["var(--leaf)",R.kept,Math.max(0,kept)],["var(--sunny)",R.burnDay,day],["var(--warn)",R.burnNight,night]].map(r=>`<span><i style="background:${r[0]}"></i>${r[1]} <b>${Math.round(r[2])}</b></span>`).join("")+`<span>${R.made} <b>${Math.round(made)}</b></span>`;
  const share=Math.round((day+night)/made*100);
  $("rs-val").innerHTML=Math.round(kept)+` <span class="unit">${fill(R.unit,{p:Math.max(0,100-share)})}</span>`;
  const m=[kept<=0?R.mNeg:fill(R.mMain,{p:share})];
  if(Tn>=27&&kept>0)m.push(R.warm);
  if(I<300)m.push(R.dull);
  if(Td>=36)m.push(R.hot);
  $("rs-msg").textContent=m.join(" ");mission("respiration",kept/made>=0.75);
}
$("rs-light").oninput=$("rs-day").oninput=$("rs-night").oninput=drawResp;

/* ---------- osmosis ---------- */
function drawOsm(){
  const v=+$("os-c").value,d=v-35,svg=$("os-svg"),O=S.os;svg.textContent="";
  $("os-c-o").textContent=O.levels[v<10?0:v<30?1:v<45?2:v<70?3:4];
  const sh=d>8?Math.min(1,(d-8)/50):0,sc=1-0.4*sh,W=170,H=140,cx=170,cy=98;
  add(svg,"rect",{width:480,height:190,fill:"var(--sunk)"});
  add(svg,"rect",{x:cx-W/2,y:cy-H/2,width:W,height:H,rx:12,fill:"var(--surface)",stroke:"var(--ink)","stroke-width":4});
  const w=(W-10)*sc,h=(H-10)*sc;
  add(svg,"rect",{x:cx-w/2,y:cy-h/2,width:w,height:h,rx:10,fill:"var(--leaf-soft)",stroke:"var(--leaf)","stroke-width":2.5});
  add(svg,"rect",{x:cx-w*0.36,y:cy-h*0.34,width:w*0.72,height:h*0.68,rx:10,fill:"var(--water)",opacity:.5});
  add(svg,"text",{x:cx,y:cy+4,"text-anchor":"middle",style:"fill:var(--ink);font-weight:700"},O.store);
  add(svg,"text",{x:cx,y:cy-H/2-7,"text-anchor":"middle"},O.rootCell);
  let st,m,aL="",aR="";
  if(d<-8){st=O.sFirm;aL="→ →";aR="← ←";m=O.mFirm;}
  else if(d<=8){st=O.sBal;m=O.mBal;}
  else{st=sh>0.5?O.sShrunk:O.sLimp;aL="← ←";aR="→ →";m=O.mOut;}
  const as="font-size:22px;fill:var(--water);font-weight:700";
  add(svg,"text",{x:cx-W/2-8,y:cy+7,"text-anchor":"end",style:as},aL);add(svg,"text",{x:cx+W/2+8,y:cy+7,style:as},aR);
  if(aL)add(svg,"text",{x:cx-W/2-8,y:cy+28,"text-anchor":"end"},d<0?O.in:O.out);
  /* the whole plant bends over as its cells lose water */
  const b=d<-8?0:d<=8?0.35:0.5+0.5*sh,px=380,tipx=px+b*62,tipy=40+b*72,col=b>0.7?"#b9a04a":"var(--leaf)";
  add(svg,"rect",{x:320,y:160,width:160,height:30,fill:"var(--soil)"});
  add(svg,"path",{d:`M${px} 162Q${px} 90 ${tipx} ${tipy}`,fill:"none",stroke:col,"stroke-width":6,"stroke-linecap":"round"});
  const lf=(x,y,rot)=>add(svg,"ellipse",{cx:x,cy:y,rx:28,ry:10,transform:`rotate(${rot} ${x} ${y})`,fill:col});
  lf(px-22+b*14,112+b*10,-28+b*70);lf(px+24+b*24,96+b*22,24+b*50);lf(tipx+18,tipy+b*14,10+b*70);
  $("os-state").textContent=st;$("os-msg").textContent=m;
}
$("os-c").oninput=drawOsm;

/* ---------- VPD ---------- */
const vpdCalc=(T,RH)=>0.6108*Math.exp(17.27*T/(T+237.3))*(1-RH/100);
function drawVpd(){
  const T=+$("vp-t").value,RH=+$("vp-rh").value,v=vpdCalc(T,RH),V=S.vp;
  $("vp-t-o").textContent=T+" °C";$("vp-rh-o").textContent=RH+" %";
  $("vp-val").innerHTML=v.toFixed(2)+' <span class="unit">kPa</span>';
  $("vp-needle").style.left=Math.min(100,v/5*100)+"%";
  $("vp-msg").textContent=v<0.4?V.mWeak:v<1.6?V.mOk:v<2.5?V.mStrong:V.mVery;
  const svg=$("vp-scene");svg.textContent="";
  /* pores narrow gradually as the air dries; they do not snap shut at one value */
  const gap=v<=1?18:Math.max(3,18-(v-1)*5),cx=150,cy=84;
  add(svg,"rect",{width:480,height:130,fill:"var(--sky)"});add(svg,"rect",{y:52,width:480,height:78,fill:"var(--leaf)"});
  add(svg,"text",{x:470,y:120,"text-anchor":"end",style:"fill:var(--on-leaf);font-weight:700"},V.surface);
  add(svg,"ellipse",{cx,cy,rx:gap/2+1,ry:20,fill:"var(--night)"});
  [-1,1].forEach(sg=>add(svg,"ellipse",{cx:cx+sg*(gap/2+11),cy,rx:12,ry:28,fill:"var(--leaf-soft)",stroke:"var(--ink)","stroke-width":2}));
  const flow=Math.max(1,Math.min(7,Math.round(gap*v/4))),dur=Math.max(1.2,3.2-v/2);
  for(let k=0;k<flow;k++)add(svg,"circle",{cx:cx-10+(k%3)*10,cy:54-(calm?k*6:0),r:4,fill:"var(--water)","class":"rise",style:`--d:${dur}s;animation-delay:${(-k*dur/flow).toFixed(2)}s`});
  lbl(svg,cx+60,24,gap>=16?V.open:gap>=8?V.closing:V.shut,"start");
  lbl(svg,cx+60,44,v<0.4?V.hardly:gap<8?V.none:flow>4?V.rush:V.vapour,"start","var(--muted)");
  mission("water",T>=34&&v>=0.4&&v<1.6);
}
$("vp-t").oninput=$("vp-rh").oninput=drawVpd;

/* ---------- source and sink ---------- */
function drawTrans(){
  const L=+$("tr-l").value,F=+$("tr-f").value,svg=$("tr-svg"),X=S.tr;svg.textContent="";
  $("tr-l-o").textContent=L;$("tr-f-o").textContent=F;
  const supply=0.7*L,size=Math.min(1,supply/(2*F));
  backdrop(svg,480,230,208);
  add(svg,"path",{d:"M228 208Q236 150 232 96H248Q244 150 252 208Z",fill:"var(--soil)"});
  add(svg,"ellipse",{cx:240,cy:58,rx:220,ry:54,fill:"var(--leaf)",opacity:.25});
  for(let i=0;i<L;i++){const lx=40+(i%20)*21,ly=36+Math.floor(i/20)*30+((i%2)*10);add(svg,"ellipse",{cx:lx,cy:ly,rx:11,ry:6.5,fill:"var(--leaf)",transform:`rotate(-22 ${lx} ${ly})`});}
  add(svg,"line",{x1:240,y1:100,x2:240,y2:204,stroke:"var(--sunny)","stroke-width":5,"stroke-dasharray":"2 10","stroke-linecap":"round","class":"ray"});
  const xs=[];for(let k=0;k<15;k++)xs.push(k<7?30+k*28:282+(k-7)*24);
  for(let i=0;i<F;i++){const fx=xs[i%15],fy=128+Math.floor(i/15)*40,r=4+9*Math.sqrt(size);
    add(svg,"line",{x1:fx,y1:fy-r-9,x2:fx,y2:fy-r,stroke:"var(--soil)","stroke-width":2});
    add(svg,"circle",{cx:fx,cy:fy,r:r.toFixed(1),fill:size>=1?"var(--warn)":"var(--sunny)",stroke:"var(--soil)","stroke-width":1.5});}
  $("tr-val").innerHTML=Math.round(size*100)+`<span class="unit">${X.unit}</span>`;
  $("tr-msg").textContent=fill(X.total,{x:(F*size).toFixed(1)})+" "+(size<0.6?X.mMany:size<1?X.mNear:supply>3*F?X.mSurplus:X.mBal);
  mission("transport",F>=12&&size>=1);
}
$("tr-l").oninput=$("tr-f").oninput=drawTrans;

/* ---------- barrel ---------- */
const STAVE_START=[85,70,45,90,95];
$("barrel-ctl").innerHTML=STAVE_START.map((v,i)=>`<div class="ctl"><label for="bar-${i}" id="bar-l-${i}"></label><output id="bar-o-${i}"></output><input type="range" id="bar-${i}" min="5" max="100" step="5" value="${v}"></div>`).join("");
function drawBarrel(){
  const svg=$("barrel"),B=S.barrel;svg.textContent="";
  const vals=STAVE_START.map((s,i)=>{const v=+$("bar-"+i).value;$("bar-l-"+i).textContent=B.staves[i];$("bar-o-"+i).textContent=fill(B.ofNeed,{v});return v});
  const mn=Math.min(...vals),idx=vals.indexOf(mn),n=vals.length,w=76,gap=4,tw=n*w+(n-1)*gap,x0=(480-tw)/2,base=190,H=160;
  add(svg,"rect",{width:480,height:220,fill:"var(--sunk)"});
  vals.forEach((v,i)=>{const x=x0+i*(w+gap),h=v/100*H,low=v===mn;
    add(svg,"rect",{x,y:base-h,width:w,height:h,rx:5,fill:"var(--soil)",stroke:low?"var(--warn)":"none","stroke-width":4});
    add(svg,"text",{x:x+w/2,y:base-h-6,"text-anchor":"middle",style:"font-weight:700;fill:"+(low?"var(--warn)":"var(--muted)")},v+"%");});
  add(svg,"rect",{x:x0,y:base-mn/100*H,width:tw,height:mn/100*H,fill:"var(--water)",opacity:.65});
  add(svg,"rect",{x:x0-4,y:base-7,width:tw+8,height:7,rx:3,fill:"var(--ink)",opacity:.6});
  vals.forEach((v,i)=>add(svg,"text",{x:x0+i*(w+gap)+w/2,y:base+18,"text-anchor":"middle",style:"font-weight:700;fill:"+(v===mn?"var(--warn)":"var(--ink)")},B.staves[i]));
  $("barrel-val").innerHTML=mn+`<span class="unit">${B.unit}</span>`;
  const ties=vals.filter(v=>v===mn).length;
  $("barrel-msg").textContent=mn===100?B.full:(ties>1?B.several:fill(B.shortest,{name:B.staves[idx]}))+" "+B.rest;
  mission("nutrients",mn===100);
}
STAVE_START.forEach((s,i)=>{$("bar-"+i).oninput=drawBarrel});

/* ---------- symptoms ---------- */
function leafPic(kind,i){
  const P="M8 40Q55-4 112 40Q55 84 8 40Z",G="#4c9a3a",Y="#e6d552",B="#8a5a2b";
  const veins=(c,w)=>`<path d="M8 40H112M35 40l14-16M35 40l14 16M58 40l14-18M58 40l14 18M80 40l12-13M80 40l12 13" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const clip=`<clipPath id="lc${i}"><path d="${P}"/></clipPath>`;let b;
  if(kind==="pale")b=`<path d="${P}" fill="#cfdc6c"/>`+veins("#a9bd4e",2);
  else if(kind==="purple")b=`<path d="${P}" fill="#2f6e3a"/><path d="${P}" fill="#8a3f95" opacity=".55"/>`+veins("#33243f",2);
  else if(kind==="margin")b=clip+`<path d="${P}" fill="${G}"/><g clip-path="url(#lc${i})"><path d="${P}" fill="none" stroke="${Y}" stroke-width="28"/><path d="${P}" fill="none" stroke="${B}" stroke-width="13"/></g>`+veins("#2f6e2a",2);
  else if(kind==="inter")b=`<path d="${P}" fill="${Y}"/>`+veins(G,6);
  else if(kind==="white")b=`<path d="${P}" fill="#f4f1cc"/>`+veins(G,3);
  else if(kind==="spots")b=`<path d="${P}" fill="${Y}"/>`+veins(G,5)+`<g fill="${B}"><circle cx="46" cy="30" r="3"/><circle cx="68" cy="52" r="3"/><circle cx="72" cy="28" r="2.500"/><circle cx="44" cy="52" r="2.500"/><circle cx="92" cy="46" r="2.500"/></g>`;
  else if(kind==="small")return `<svg class="leafpic" viewBox="0 0 120 80" aria-hidden="true">${[-40,-14,14,40].map(r=>`<path d="M60 76Q53 46 60 22Q67 46 60 76Z" fill="#9cc257" stroke="#5f8a2c" transform="rotate(${r} 60 76)"/>`).join("")}</svg>`;
  else{b=clip+`<path d="${P}" fill="${G}"/><g clip-path="url(#lc${i})"><rect x="78" width="10" height="80" fill="${Y}"/><rect x="86" width="40" height="80" fill="${B}"/></g>`+veins("#2f6e2a",2);
    if(kind==="crack")b+=`<path d="M40 22l8 10-6 8 9 9-5 9" stroke="#3a2a1a" stroke-width="2.500" fill="none"/>`;}
  return `<svg class="leafpic" viewBox="0 0 120 80" aria-hidden="true">${b}<path d="${P}" fill="none" stroke="#33501f" stroke-opacity=".5"/></svg>`;
}
/* symbol, where it shows first, leaf picture */
const SYM=[["N","old","pale"],["P","old","purple"],["K","old","margin"],["Mg","old","inter"],["S","young","pale"],["Fe","young","white"],["Mn","young","spots"],["Zn","young","small"],["Cu","young","tip"],["Ca","tip","tip"],["B","tip","crack"],["Mo","old","pale"]];
const SYMF=["all","old","young","tip"];let symF="all";
/* small plant showing where a symptom appears: old = lower leaves, young = top leaves, tip = growing tip and fruit */
function wherePlant(where,col){
  const G="#4c9a3a",lf=(x,y,r,c)=>`<ellipse cx="${x}" cy="${y}" rx="13" ry="5" transform="rotate(${r} ${x} ${y})" fill="${c}" stroke="#2f5a22" stroke-width=".8"/>`;
  const o=where==="old"?col:G,yg=where==="young"?col:G,t=where==="tip";
  return `<rect x="2" y="2" width="56" height="86" rx="10" fill="#eaf4f9"/><rect x="2" y="78" width="56" height="10" fill="#8b5b37"/>`+
    `<path d="M30 80V14" stroke="${G}" stroke-width="3"/>`+lf(19,66,-25,o)+lf(41,66,25,o)+lf(19,46,-25,G)+lf(41,46,25,G)+lf(20,26,-30,yg)+lf(40,26,30,yg)+
    `<circle cx="30" cy="12" r="${t?5:3.5}" fill="${t?col:G}"/>`+(t?`<path d="M41 52q6 3 5 9" stroke="${G}" stroke-width="1.5" fill="none"/><circle cx="46" cy="64" r="5" fill="#c2412b" stroke="${col}" stroke-width="2"/>`:"");
}
/* close-ups for shortages that do not show on an ordinary leaf */
function organPic(kind){
  if(kind==="whip")return `<path d="M24 74C38 58 34 42 50 30C62 21 58 12 70 6C72 14 66 22 70 30C60 42 66 56 48 66C40 71 34 72 24 74Z" fill="#cfdc6c" stroke="#7e9a3a" stroke-width="1.5"/><path d="M28 72C44 56 48 38 66 10" stroke="#a9bd4e" stroke-width="1.5" fill="none"/><path d="M82 74C88 50 92 34 98 10" stroke="#7e9a3a" stroke-width="3" fill="none"/><path d="M88 60c-6-2-8-6-6-10M93 40c6 0 9-4 8-9" stroke="#cfdc6c" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if(kind==="fruit")return `<circle cx="60" cy="40" r="32" fill="#d6452f"/><path d="M48 9q12 8 24 0q-4 8 4 12q-12-2-16 4q-4-6-16-4q8-4 4-12z" fill="#3f8a2e"/><ellipse cx="60" cy="62" rx="17" ry="9" fill="#4a2a1a"/><ellipse cx="60" cy="61" rx="11" ry="5" fill="#2e1a10"/><path d="M36 28q6-8 14-10" stroke="#f3a08e" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if(kind==="btip")return `<rect x="52" y="22" width="16" height="56" rx="6" fill="#5e9a3e"/><path d="M60 30l-3 8 4 7-4 8 3 9" stroke="#3a2a1a" stroke-width="2.5" fill="none"/><ellipse cx="60" cy="16" rx="9" ry="10" fill="#2b241c"/><path d="M52 12q-10-8-14 2M68 12q10-8 14 2" stroke="#5a4630" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="30" cy="54" rx="18" ry="8" transform="rotate(-20 30 54)" fill="#4c9a3a"/><ellipse cx="90" cy="54" rx="18" ry="8" transform="rotate(20 90 54)" fill="#4c9a3a"/>`;
  if(kind==="curl")return `<path d="M10 40Q50 0 92 30Q104 40 100 54Q96 64 86 60Q90 50 82 46Q60 70 10 40Z" fill="#7fb35a" stroke="#33501f" stroke-opacity=".5"/><path d="M10 40Q50 30 84 46" stroke="#4c7f33" stroke-width="2" fill="none"/><path d="M92 52Q98 60 88 62" stroke="#8a5a2b" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  return "";
}
/* [close-up kind, colour used on the small plant] for each shortage in the finder (same order as SYM) */
const SYMART=[["pale","#d8e07a"],["purple","#8a3f95"],["margin","#b07a2b"],["inter","#e6d552"],["pale","#d8e07a"],["white","#f4f1cc"],["spots","#e6d552"],["small","#9cc257"],["curl","#b07a2b"],["fruit","#2e1a10"],["btip","#2b241c"],["whip","#d8e07a"]];
function symPic(i){
  const where=i<0?"none":SYM[i][1],[kind,col]=i<0?["healthy","#4c9a3a"]:SYMART[i];
  let close;
  if(kind==="healthy")close=`<g transform="translate(70 5)"><path d="M8 40Q55-4 112 40Q55 84 8 40Z" fill="#4c9a3a"/><path d="M8 40H112M35 40l14-16M35 40l14 16M58 40l14-18M58 40l14 18M80 40l12-13M80 40l12 13" stroke="#2f6e2a" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
  else if(["whip","fruit","btip","curl"].includes(kind))close=`<g transform="translate(70 5)">${organPic(kind)}</g>`;
  else close=`<g transform="translate(70 5)">${leafPic(kind,i).replace(/^<svg[^>]*>/,"").replace(/<\/svg>$/,"")}</g>`;
  return `<svg class="sympic" viewBox="0 0 196 90" aria-hidden="true">${i<0?`<rect x="2" y="2" width="56" height="86" rx="10" fill="#eaf4f9"/><rect x="2" y="78" width="56" height="10" fill="#8b5b37"/><path d="M30 80V14" stroke="#4c9a3a" stroke-width="3"/>`+[[19,66,-25],[41,66,25],[19,46,-25],[41,46,25],[20,26,-30],[40,26,30]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="13" ry="5" transform="rotate(${r} ${x} ${y})" fill="#4c9a3a"/>`).join("")+`<circle cx="30" cy="12" r="3.500" fill="#4c9a3a"/>`:wherePlant(where,col)}${close}</svg>`;
}
function drawSym(){
  $("sym-seg").innerHTML=SYMF.map((f,i)=>`<button data-f="${f}" aria-pressed="${f===symF}">${S.sym.filters[i]}</button>`).join("");
  $("sym-grid").innerHTML=`<div class="card healthy">${symPic(-1)}<h3>${S.sym.healthy[0]}</h3><p>${S.sym.healthy[1]}</p></div>`+SYM.map((s,i)=>symF==="all"||s[1]===symF?`<div class="card">${symPic(i)}<div class="row"><span class="sym">${s[0]}</span><h3>${S.sym.items[i][0]}</h3></div><p>${cites(S.sym.items[i][1])}</p><p class="small">${cites(s[0]==="B"?S.sym.whyB:S.sym.why[s[1]])}</p></div>`:"").join("");wireCites();
}
$("sym-seg").addEventListener("click",e=>{const b=e.target.closest("button");if(b){symF=b.getAttribute("data-f");drawSym();}});

/* ---------- all 17 essential elements (roles, source and mobility from MSU Extension Module 2) ---------- */
/* [symbol, group, source, mobility in the plant: m moves, i stays put, s partly, d depends on the crop, n not applicable, index in the symptom finder or -1]
   Mobility follows MSU Module 2 Table 3, except nickel (phloem-mobile: Neumann & Chamel 1986) and boron (species-dependent: Brown & Hu 1996). */
const NUT17=[["C",0,"air","n",-1],["H",0,"water","n",-1],["O",0,"airwater","n",-1],
 ["N",1,"airsoil","m",0],["P",1,"soil","m",1],["K",1,"soil","m",2],
 ["Ca",2,"soil","i",9],["Mg",2,"soil","m",3],["S",2,"soil","s",4],
 ["B",3,"soil","d",10],["Cl",3,"soil","m",-1],["Cu",3,"soil","i",8],["Fe",3,"soil","i",5],["Mn",3,"soil","i",6],["Mo",3,"soil","m",11],["Ni",3,"soil","m",-1],["Zn",3,"soil","i",7]];
function drawNut(){
  const N=S.nut;$("nut-title").textContent=N.title;$("nut-tag").textContent=N.tag;$("nut-intro").innerHTML=cites(N.intro);$("nut-note").innerHTML=cites(N.note);
  $("nut-list").innerHTML=N.groups.map((g,gi)=>`<h4 class="ngroup">${g}</h4>`+NUT17.filter(r=>r[1]===gi).map(([sym,,src,mob,fi])=>{const row=N.rows[sym];
    return `<div class="nrow"><span class="nsym" aria-hidden="true">${sym}</span><div><b>${row[0]}</b> <span class="small">(${sym})</span><br>${row[1]}<div class="tags"><span class="ntag">${N.src[src]}</span>${N.mob[mob]?`<span class="ntag">${N.mob[mob]}</span>`:""}${fi>=0?`<span class="ntag find">✓ ${N.inFinder}</span>`:""}</div></div></div>`}).join("")).join("");
}

/* ---------- diagnosis guide: a list of things to check, never a verdict ---------- */
/* nutrient candidates (indices into the symptom finder) for where the problem started and what it looks like */
const DXMAP={"old|yellow":[0,11],"old|inter":[3],"old|edges":[2],"old|purple":[1],"young|yellow":[4],"young|inter":[5,6],"young|small":[7],"young|dead":[8,9,10],"young|edges":[9],"tips|dead":[9,10],"tips|small":[7],"tips|edges":[9],"whole|yellow":[0,4],"whole|purple":[1],"whole|small":[7]};
let dx={where:null,look:null,soil:null,roots:null,hist:{}};
function drawDx(){
  const D=S.dx;$("dx-title").textContent=D.title;$("dx-tag").textContent=D.tag;$("dx-intro").innerHTML=cites(D.intro);$("dx-reset").textContent=D.reset;
  const q=(i,key,opts,multi)=>`<div class="dxq"><p>${i+1}. ${D.q[i]}</p><div class="seg" role="group" aria-label="${D.q[i]}">`+Object.keys(opts).map(k=>
    `<button type="button" data-dx="${key}" data-v="${k}" aria-pressed="${multi?!!dx.hist[k]:dx[key]===k}">${opts[k]}</button>`).join("")+`</div></div>`;
  $("dx-qs").innerHTML=q(0,"where",D.where)+q(1,"look",D.look)+q(2,"soil",D.soil)+q(3,"roots",D.roots)+q(4,"hist",D.hist,true);
  let nut;
  if(!dx.where||!dx.look)nut=`<p>${D.pick}</p>`;
  else{const c=DXMAP[dx.where+"|"+dx.look]||[];
    nut=c.length?`<ul>${c.map(i=>`<li><b>${S.sym.items[i][0]} (${SYM[i][0]}).</b> ${S.sym.items[i][1]}</li>`).join("")}</ul>`:`<p>${D.noNut}</p>`;}
  const O=D.other,oth=[];
  if(dx.where==="whole")oth.push(O.whole);
  if(dx.soil==="dry")oth.push(O.dry);if(dx.soil==="wet")oth.push(O.wet);
  if(dx.roots==="bad")oth.push(O.bad);
  ["herb","fert","pests","hard"].forEach(k=>{if(dx.hist[k])oth.push(O[k]);});
  oth.push(O.always);
  $("dx-out").innerHTML=`<h4>${D.rNut}</h4>${nut}<h4>${D.rOther}</h4><ul>${oth.map(t=>`<li>${cites(t)}</li>`).join("")}</ul><h4>${D.rCheck}</h4><ol>${D.checks.map(t=>`<li>${cites(t)}</li>`).join("")}</ol>`;
  wireCites();
}
$("dx-qs").addEventListener("click",e=>{const b=e.target.closest("button[data-dx]");if(!b)return;const k=b.getAttribute("data-dx"),v=b.getAttribute("data-v");
  if(k==="hist")dx.hist[v]=!dx.hist[v];else dx[k]=dx[k]===v?null:v;drawDx();
  const nb=$("dx-qs").querySelector(`button[data-dx="${k}"][data-v="${v}"]`);if(nb)nb.focus();});
$("dx-reset").onclick=()=>{dx={where:null,look:null,soil:null,roots:null,hist:{}};drawDx();};

/* ---------- hormones ---------- */
const HPIC=[
 '<path d="M32 6v34" stroke="var(--leaf)" stroke-width="5" stroke-linecap="round"/><ellipse cx="20" cy="18" rx="12" ry="5" transform="rotate(-25 20 18)" fill="var(--leaf)"/><ellipse cx="44" cy="14" rx="12" ry="5" transform="rotate(25 44 14)" fill="var(--leaf)"/><g stroke="var(--soil)" stroke-width="3" stroke-linecap="round"><path d="M32 40v18M32 42l-14 12M32 42l14 12M32 46l-8 14M32 46l8 14"/></g>',
 '<path d="M32 60V34M32 34L16 16M32 34l16-18M32 44L20 34M32 44l12-10" stroke="var(--leaf)" stroke-width="4" stroke-linecap="round" fill="none"/><g fill="var(--leaf)"><circle cx="16" cy="14" r="6"/><circle cx="48" cy="14" r="6"/><circle cx="18" cy="32" r="5"/><circle cx="46" cy="32" r="5"/><circle cx="32" cy="24" r="5"/></g>',
 '<path d="M24 60V10" stroke="var(--leaf)" stroke-width="5" stroke-linecap="round"/><g fill="var(--leaf)"><ellipse cx="14" cy="46" rx="9" ry="4"/><ellipse cx="34" cy="30" rx="9" ry="4"/><ellipse cx="14" cy="16" rx="9" ry="4"/></g><path d="M50 56V14M50 8l-7 10h14z" stroke="var(--sun)" stroke-width="3" fill="var(--sun)" stroke-linejoin="round"/>',
 '<rect x="4" y="10" width="56" height="44" rx="8" fill="var(--leaf)"/><ellipse cx="25" cy="32" rx="8" ry="17" fill="var(--leaf-soft)" stroke="var(--ink)" stroke-width="2"/><ellipse cx="39" cy="32" rx="8" ry="17" fill="var(--leaf-soft)" stroke="var(--ink)" stroke-width="2"/>',
 '<circle cx="24" cy="40" r="18" fill="var(--sunny)"/><path d="M24 22q2-10 10-12" stroke="var(--soil)" stroke-width="3" fill="none" stroke-linecap="round"/><g stroke="var(--muted)" stroke-width="3" fill="none" stroke-linecap="round"><path d="M46 30q5-5 0-10q-5-5 0-10M56 36q5-5 0-10q-5-5 0-10"/></g>'];
/* which hormone (index into S.hor.hormones) each practice works through */
const PRAC_H=[0,0,4,3,2,2,1];
/* before and after pictures for each farm practice (same order as S.hor.prac), drawn in a 140 x 110 box */
function horScene(i,after){
  const G="#4c9a3a",B="#8b5b37",lf=(x,y,r,s)=>`<ellipse cx="${x}" cy="${y}" rx="${11*(s||1)}" ry="${4.5*(s||1)}" transform="rotate(${r} ${x} ${y})" fill="${G}"/>`,soil=`<rect x="0" y="92" width="140" height="18" fill="${B}"/>`;
  if(i===0){let g=soil+`<path d="M70 92V${after?40:14}" stroke="${G}" stroke-width="4"/>`+lf(58,76,-25)+lf(82,76,25)+lf(58,58,-25)+lf(82,58,25);
    g+=after?`<path d="M64 44l12 0" stroke="#c2412b" stroke-width="3"/><path d="M70 60Q50 44 40 26M70 60Q90 44 100 26M70 76Q48 66 30 54M70 76Q92 66 110 54" stroke="${G}" stroke-width="3" fill="none"/>`+lf(36,24,-40)+lf(46,30,20)+lf(104,24,40)+lf(94,30,-20)+lf(26,52,-20)+lf(114,52,20):lf(60,36,-25)+lf(80,36,25)+`<circle cx="70" cy="12" r="5" fill="#7fbf5a"/>`;return g;}
  if(i===1){let g=`<path d="M70 20V84" stroke="#6f9a3a" stroke-width="5"/>`+lf(58,28,-30,1.2)+lf(82,28,30,1.2);
    g+=after?`<path d="M70 84l-14 18M70 84l-4 22M70 84l8 20M70 84l18 14M70 88l-22 4" stroke="#e8d7b0" stroke-width="2.500" fill="none" stroke-linecap="round"/>`:`<rect x="48" y="80" width="44" height="22" rx="6" fill="#f2efe6" stroke="#9a937f"/><rect x="66" y="76" width="8" height="10" fill="#fff"/>`;return g;}
  if(i===2){const ban=(x,y,r,c)=>`<path d="M${x} ${y}q20 16 40 0q-20 8-40 0z" transform="rotate(${r} ${x} ${y})" fill="${c}" stroke="#6b5a1c" stroke-width="1"/>`;
    const c=after?"#f2c94c":"#7fb35a";let g=ban(18,40,10,c)+ban(20,56,6,c)+ban(22,72,2,c);
    g+=`<path d="M98 50q20 16 34 0q-17 8-34 0z" fill="#f2c94c" stroke="#6b5a1c"/><circle cx="110" cy="60" r="1.500" fill="#6b5a1c"/><circle cx="120" cy="58" r="1.500" fill="#6b5a1c"/>`;
    if(!after)g+=`<path d="M92 40q-6-6 0-12q6-6 0-12M80 46q-6-6 0-12q6-6 0-12" stroke="#9a937f" stroke-width="2.500" fill="none" stroke-linecap="round"/>`;return g;}
  if(i===3){let g=`<rect x="0" y="0" width="140" height="66" fill="#4c9a3a"/>`;const gap=after?2:16;
    g+=`<ellipse cx="70" cy="34" rx="${gap/2+1}" ry="18" fill="#17221a"/>`+[-1,1].map(s=>`<ellipse cx="${70+s*(gap/2+10)}" cy="34" rx="11" ry="25" fill="#cfe9c0" stroke="#1d2f17" stroke-width="2"/>`).join("");
    if(!after)g+=`<circle cx="66" cy="6" r="3" fill="#2f7bb0"/><circle cx="74" cy="-2" r="3" fill="#2f7bb0"/>`;
    g+=`<rect x="0" y="66" width="140" height="44" fill="${after?"#c9a36d":"#6d4529"}"/>`+(after?`<path d="M20 74l10 10-6 12M70 70l-6 14 8 10M112 72l8 12-6 14" stroke="#7d5a35" stroke-width="2" fill="none"/>`:"");return g;}
  if(i===4){const n=after?14:9,sp=after?11:9,r=after?6:4.5;let g=`<path d="M70 6V20" stroke="#6b5a1c" stroke-width="3"/>`;
    for(let k=0;k<n;k++){const row=Math.floor(k/3),col=k%3-1,w=Math.max(0,3-Math.floor(row/2));g+=`<circle cx="${70+col*sp*(w?1:0.5)}" cy="${24+row*sp}" r="${r}" fill="#7d4a8f" stroke="#4a2a5a" stroke-width="1"/>`;}
    return g;}
  if(i===5){let g=soil+`<rect x="0" y="0" width="140" height="92" fill="#eaf4f9"/>`+soil;
    g+=after?`<path d="M70 92Q64 70 72 50" stroke="#6f9a3a" stroke-width="3" fill="none"/>`+lf(64,48,-30,.8)+lf(80,48,30,.8)+`<path d="M70 98l-6 10M70 98l4 11" stroke="#e8d7b0" stroke-width="2" fill="none"/><ellipse cx="70" cy="96" rx="9" ry="6" fill="#b98a4c"/>`:`<ellipse cx="70" cy="98" rx="10" ry="7" fill="#b98a4c" stroke="#7d5a35"/>`;return g;}
  /* 6: roots send cytokinin up; healthy roots keep leaves green */
  let g=soil+`<path d="M70 92V20" stroke="${G}" stroke-width="4"/>`;
  const lc=after?G:"#d8cf5a";g+=[[58,76,-25],[82,76,25]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="11" ry="4.500" transform="rotate(${r} ${x} ${y})" fill="${lc}"/>`).join("")+lf(58,54,-25)+lf(82,54,25)+lf(60,32,-25)+lf(80,32,25);
  g+=after?`<path d="M70 92l-20 14M70 92l-6 18M70 92l8 18M70 92l22 14" stroke="#efe4c8" stroke-width="2.500" fill="none"/><path d="M86 88V40" stroke="#2f7bb0" stroke-width="2" stroke-dasharray="4 4"/><path d="M82 46l4-8 4 8z" fill="#2f7bb0"/>`:`<path d="M70 92l-8 6M70 92l6 5" stroke="#6b4a2a" stroke-width="2.500" fill="none"/>`;return g;
}
let horSel=0,horDone=false,horMsg=null,horStreak=0,horWrong=-1,horSet={};
/* the learner picks the hormone for each practice; three different practices right in a row completes the mission */
function drawHor(){
  const H2=S.hor,hi=PRAC_H[horSel];
  const msg=horDone?`<b>${H2.right} ${H2.hormones[hi][0]}.</b> ${cites(H2.prac[horSel][1])}`:(horMsg||H2.ask);
  $("hor-seg").innerHTML=H2.prac.map((p,i)=>`<button data-i="${i}" aria-pressed="${i===horSel}">${p[0]}</button>`+
    (i===horSel?`<div class="readout hor-inline" id="hor-msg" role="status"><span>${msg}</span>`+
      `<div class="ba"><figure><svg viewBox="0 0 140 110" aria-hidden="true">${horScene(horSel,false)}</svg><figcaption>${H2.before}</figcaption></figure>`+
      `<span class="baarrow"><b>→</b>${horDone?H2.hormones[hi][0]:"?"}</span>`+
      `<figure class="${horDone?"pop":""}"><svg viewBox="0 0 140 110" aria-hidden="true">${horScene(horSel,true)}</svg><figcaption>${H2.after}</figcaption></figure></div>`+
      `<span class="small">${fill(H2.streak,{n:horStreak})}</span></div>`:"")).join("");
  $("hor-grid").innerHTML=H2.hormones.map((h,i)=>`<div class="card${horDone&&i===hi?" on":""}${!horDone&&i===horWrong?" no":""}"><svg class="pic" viewBox="0 0 64 64" aria-hidden="true">${HPIC[i]}</svg><h3>${h[0]}</h3><p>${cites(h[1])}</p>`+
    (horDone?"":`<button type="button" class="pickbtn" data-h="${i}" aria-label="${H2.choose}: ${h[0]}">${H2.choose}</button>`)+`</div>`).join("");wireCites();
  mission("hormones",horStreak>=3);
}
$("hor-seg").addEventListener("click",e=>{const b=e.target.closest("button[data-i]");if(b){horSel=+b.getAttribute("data-i");horDone=false;horMsg=null;horWrong=-1;drawHor();}});
$("hor-grid").addEventListener("click",e=>{const b=e.target.closest("button[data-h]");if(!b||horDone)return;const g=+b.getAttribute("data-h");
  if(g===PRAC_H[horSel]){horDone=true;horWrong=-1;if(!horSet[horSel]){horSet[horSel]=1;horStreak++;}}
  else{horWrong=g;horMsg=S.hor.wrong;horStreak=0;horSet={};}
  drawHor();const m=$("hor-msg");if(m&&m.scrollIntoView)m.scrollIntoView({block:"nearest"});});

/* ---------- stress cards ---------- */
const SPIC=[
 '<circle cx="46" cy="16" r="9" fill="var(--sunny)"/><rect x="4" y="40" width="56" height="18" rx="3" fill="var(--soil)"/><path d="M14 40l6 8-4 10M32 40l-4 7 6 11M48 40l4 9-5 9" stroke="var(--ink)" stroke-width="2" fill="none"/><path d="M22 40q-2-12 8-18" stroke="#b9a04a" stroke-width="4" fill="none" stroke-linecap="round"/>',
 '<rect x="26" y="6" width="12" height="36" rx="6" fill="var(--surface)" stroke="var(--ink)" stroke-width="2.500"/><circle cx="32" cy="48" r="10" fill="var(--warn)" stroke="var(--ink)" stroke-width="2.500"/><rect x="29" y="14" width="6" height="32" rx="3" fill="var(--warn)"/>',
 '<path d="M32 44V16" stroke="var(--leaf)" stroke-width="4" stroke-linecap="round"/><ellipse cx="22" cy="20" rx="11" ry="5" transform="rotate(-20 22 20)" fill="var(--leaf)"/><ellipse cx="43" cy="16" rx="11" ry="5" transform="rotate(20 43 16)" fill="var(--leaf)"/><path d="M2 38q7-7 15 0t15 0 15 0 15 0V60H2z" fill="var(--water)" opacity=".8"/>',
 '<rect x="4" y="38" width="56" height="20" rx="3" fill="var(--soil)"/><g fill="var(--surface)" stroke="var(--ink)" stroke-width="1.500"><rect x="10" y="30" width="9" height="9" transform="rotate(12 14 34)"/><rect x="27" y="27" width="11" height="11" transform="rotate(-8 32 32)"/><rect x="45" y="31" width="8" height="8" transform="rotate(20 49 35)"/></g><path d="M32 26q-2-10 6-18" stroke="#b9a04a" stroke-width="4" fill="none" stroke-linecap="round"/>',
 '<path d="M12 26a10 10 0 0 1 10-12 13 13 0 0 1 25 2 9 9 0 0 1 3 18H14a8 8 0 0 1-2-8z" fill="var(--muted)"/><path d="M32 60V36" stroke="#b9c96a" stroke-width="3" stroke-linecap="round"/><ellipse cx="26" cy="42" rx="6" ry="3" fill="#b9c96a"/><ellipse cx="38" cy="48" rx="6" ry="3" fill="#b9c96a"/>'];
function drawStress(){
  $("stress-grid").innerHTML=S.stress.items.map((s,i)=>`<div class="card"><div class="row"><svg class="pic" viewBox="0 0 64 64" aria-hidden="true">${SPIC[i]}</svg><h3>${s[0]}</h3></div><p>${cites(s[1])}</p><p class="small"><b>${S.stress.act}</b> ${cites(s[2])}</p></div>`).join("");
}

/* ---------- salinity: threshold (dS/m) and % yield lost per dS/m above it ---------- */
const SAL=[[1.0,19],[1.2,16],[1.3,13],[1.7,12],[1.7,12],[1.7,5.9],[1.8,9.7],[2.5,9.9],[3.0,12],[3.2,29],[5.0,20],[6.0,7.1],[7.7,5.2],[8.0,5.0],
 /* added from FAO 29 Table 4; slopes worked out from the table's rounded end points */
 [1.0,14],[1.5,14],[1.5,11],[1.7,12],[1.7,16],[2.0,7.7],[2.5,13],[4.9,12],[6.8,16]];
const RICE=8;
function paintCrops(){const sel=$("sal-crop"),v=sel.options.length?+sel.value:RICE;sel.innerHTML=S.sal.crops.map((c,i)=>`<option value="${i}">${c}</option>`).join("");sel.value=v;}
const salY=(c,ec)=>Math.max(0,Math.min(100,100-c[1]*(ec-c[0])));
function drawSal(){
  const ci=+$("sal-crop").value,c=SAL[ci],ec=+$("sal-ec").value,y=salY(c,ec),A=S.sal,name=A.crops[ci];
  $("sal-ec-o").textContent=ec.toFixed(1)+" dS/m";
  $("sal-val").innerHTML=Math.round(y)+'<span class="unit">%</span>';
  const zero=c[0]+100/c[1],o={crop:name,cropl:name.toLowerCase(),t:c[0],s:c[1],z:zero.toFixed(0)};
  $("sal-msg").textContent=fill(ec<=c[0]?A.mOk:y>0?A.mLoss:A.mNone,o)+" "+fill(A.zero,o);
  const svg=$("sal-chart"),s=axes(svg,{W:480,H:250,x0:0,x1:30,y0:0,y1:100,xt:[0,5,10,15,20,25,30],yt:[0,25,50,75,100],xl:A.axisX,yl:A.axisY});
  path(svg,[[0,100],[c[0],100],[Math.min(30,zero),salY(c,Math.min(30,zero))],[30,salY(c,30)]],s,"var(--leaf)",3.5);
  add(svg,"line",{x1:s.sx(ec),x2:s.sx(ec),y1:s.sy(0),y2:s.sy(y),stroke:"var(--muted)","stroke-width":1,"stroke-dasharray":"3 3"});
  add(svg,"circle",{cx:s.sx(ec),cy:s.sy(y),r:7,fill:"var(--surface)",stroke:"var(--ink)","stroke-width":3});
  mission("stress",ci===RICE&&y>=45&&y<=55);
}
$("sal-crop").onchange=$("sal-ec").oninput=drawSal;

/* ---------- quiz: index of the right option for each question ---------- */
const QKEY=[0,1,2,0,0,0,1,0,1,1,0,1,0,0,0,0,1,2,1,2,0,1,2,0,1,1,0];
/* answers are saved by question id; give a question a new id whenever its options are reordered */
const QID=["q1","q2","q3","q4b","q5","q6","q7","q8","q9","q10","q11","q12","q13","q14","q15","q16","q17","q18","q19","q20","q21","q22","q23","q24","q25","q26","q27"];
let answers=(()=>{let o=store.get("cpfs-quiz3",null);
  if(!o){o={};const old=store.get("cpfs-quiz2",null);   // older saves: question 4's options were reordered, so drop that answer
    if(Array.isArray(old))old.forEach((a,i)=>{if(a!=null&&i!==3&&QID[i])o[QID[i]]=a;});
    try{localStorage.removeItem("cpfs-quiz2")}catch(e){}}
  return QID.map(id=>Number.isInteger(o[id])?o[id]:null);})();
function drawQuiz(){
  const Q=S.quiz;
  $("quiz-list").innerHTML=Q.items.map((q,i)=>{const a=answers[i];
    return `<div class="q"><h3>${i+1}. ${q[0]}</h3><div class="opts">`+q[1].map((o,j)=>{
      const cls=a==null?"":(j===QKEY[i]?"right":(j===a?"wrong":""));
      return `<button data-q="${i}" data-a="${j}" class="${cls}"${a!=null?" disabled":""}>${o}</button>`}).join("")+"</div>"+
      (a!=null?`<p><b>${a===QKEY[i]?Q.correct:Q.notQuite}</b> ${cites(q[2])}</p>`:"")+"</div>"}).join("");
  const done=answers.filter(a=>a!=null).length,ok=answers.filter((a,i)=>a===QKEY[i]).length,n=QKEY.length;
  $("quiz-score").innerHTML=ok+` <span class="unit">${fill(Q.score,{d:done,n})}</span>`;
  $("quiz-rank").textContent=done<n?"":Q.ranks[ok>=n-1?0:ok>=Math.round(n*.65)?1:2];
  const o={};QID.forEach((id,i)=>{if(answers[i]!=null)o[id]=answers[i];});store.set("cpfs-quiz3",o);wireCites();return {done,ok,n};
}
$("quiz-list").addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.disabled)return;const qi=+b.getAttribute("data-q"),a=+b.getAttribute("data-a");answers[qi]=a;
  const r=drawQuiz();if(a===QKEY[qi]&&r.done===r.n&&r.ok>=r.n-1)confetti();});
$("quiz-reset").onclick=()=>{answers=[];drawQuiz();paintMissions();};

/* ---------- replaying a mission, and resetting all progress ---------- */
/* put a lesson's tool back to how it starts, so its mission can be played again */
function resetTool(k){
  const back=ids=>ids.forEach(id=>{const e=$(id);e.value=e.defaultValue;});
  if(k==="plant"){soStreak=0;soOK=0;soN=0;soDone=false;soI=0;drawSort();}
  if(k==="light"){back(["ps-light","ps-temp","ps-co2"]);setPs("c3");}
  if(k==="respiration"){back(["rs-light","rs-day","rs-night"]);drawResp();}
  if(k==="water"){back(["vp-t","vp-rh"]);drawVpd();}
  if(k==="transport"){back(["tr-l","tr-f"]);drawTrans();}
  if(k==="nutrients"){back(STAVE_START.map((v,i)=>"bar-"+i));drawBarrel();}
  if(k==="hormones"){horSel=0;horDone=false;horMsg=null;horStreak=0;horWrong=-1;horSet={};drawHor();}
  if(k==="germination"){gWon={};store.set("cpfs-germ",gWon);gSeed=0;gW=1;gT=1;gD=0;gReset();}
  if(k==="stress"){$("sal-crop").value=RICE;back(["sal-ec"]);drawSal();}
}
function replay(k){delete stars[k];store.set("cpfs-stars",stars);resetTool(k);paintMissions();}
document.addEventListener("click",e=>{const b=e.target.closest("[data-replay]");if(b)replay(b.getAttribute("data-replay"));});
/* reset everything: a second tap within a few seconds confirms (the page cannot show a confirm dialog) */
let resetArm=null;
$("resetAll").onclick=()=>{
  if(!resetArm){$("resetAll").textContent=S.ui.resetConfirm;$("resetAll").classList.add("arm");
    resetArm=setTimeout(()=>{resetArm=null;$("resetAll").classList.remove("arm");$("resetAll").textContent=S.ui.resetAll;},4000);return;}
  clearTimeout(resetArm);resetArm=null;$("resetAll").classList.remove("arm");
  stars={};store.set("cpfs-stars",stars);answers=[];invTried={};store.set("cpfs-inv",invTried);invPick={};drawInv();MKEYS.forEach(resetTool);drawQuiz();paintMissions();toast(S.ui.resetDone);
};

/* ---------- "go deeper" panels: findings taken from the cited sources ---------- */
function drawDeeper(){
  MKEYS.forEach(k=>{const box=$("dp-"+k),items=S.deeper[k]||[],was=box.querySelector("details[open]");
    box.innerHTML=items.length?`<details${was?" open":""}><summary>${S.ui.deeper}</summary><ul>${items.map(t=>`<li>${cites(t)}</li>`).join("")}</ul><p class="small">${S.ui.deeperNote}</p></details>`:"";});
}

/* ---------- apply a language to the whole page ---------- */
/* Drawing every page's pictures and tools at once froze low-end phones for about half a second (on start and on
   each language switch). Now only the page on screen is drawn; each other page is drawn the first time it opens. */
const VIEW_DRAW={start:[()=>drawHero(),()=>drawShare()],plant:[()=>drawPlant(),()=>drawSort(),()=>drawFF(),()=>drawInfo("plant")],
  light:[()=>drawPhoto(),()=>drawTypes(),()=>drawInfo("light")],respiration:[()=>drawResp()],
  water:[()=>drawOsm(),()=>drawVpd(),()=>drawWJ(),()=>drawInfo("water")],transport:[()=>drawTrans(),()=>drawPF()],
  nutrients:[()=>drawBarrel(),()=>drawSym(),()=>drawNut(),()=>drawDx()],hormones:[()=>drawHor()],
  germination:[()=>drawGerm(),()=>drawGt(),()=>drawInfo("germination")],stress:[()=>drawStress(),()=>drawSal()],
  investigate:[()=>drawInv()],quiz:[()=>drawQuiz()],glossary:[()=>drawGloss()],sources:[]};
const drawn=new Set();
function drawView(v){if(!v||drawn.has(v))return;drawn.add(v);(VIEW_DRAW[v]||[]).forEach(f=>f());linkGloss([v]);wireCites();}
function applyLang(){
  S=PACKS[lang].j;H=PACKS[lang].h;
  root.setAttribute("lang",lang==="zh"?"zh-Hans":lang);$("langSel").value=lang;
  document.querySelectorAll("[data-t]").forEach(e=>{const v=H[e.getAttribute("data-t")];if(v!=null)e.innerHTML=cites(v);});
  document.querySelectorAll(".farm h3").forEach(h=>h.insertAdjacentHTML("afterbegin",icon("tractor","24 24")));
  paintNav();paintCrops();drawDeeper();
  const A=S.aria;[["hero","hero"],["md-svg","md"],["ps-scene","psScene"],["ps-chart","psChart"],["ty-svg","ty"],["rs-scene","rs"],["os-svg","os"],["vp-scene","vp"],["tr-svg","tr"],["barrel","barrel"],["sal-chart","sal"]].forEach(([id,k])=>{const e=$(id);if(e)e.setAttribute("aria-label",A[k]);});
  paintLessonShare();ttsStop();$("gt-intro").innerHTML=cites(S.germ.test.intro);["n","k"].forEach(x=>$("gt-l"+x).textContent=S.germ.test[x]);$("gt-lp").textContent=S.germ.test.pct;$("gm-svg").setAttribute("aria-label",S.germ.aria);drawGt();wireCites();
  $("chkIntro").textContent=S.ui.chkIntro;document.querySelectorAll("#refs .chk").forEach(e=>{e.textContent=S.ui.chk[e.className.split("chk-")[1]];});
  drawn.clear();drawView(VIEWS[cur]);
  const LB=S.ui.labels;$("starPill").title=LB.stars;$("starPill").setAttribute("aria-label",LB.stars);$("themeBtn").setAttribute("aria-label",LB.theme);$("themeBtn").title=LB.theme;
  $("langSel").setAttribute("aria-label",LB.language);$("nav").setAttribute("aria-label",LB.lessons);$("pl-seg").setAttribute("aria-label",LB.plantPart);
  $("ps-seg").setAttribute("aria-label",LB.cropType);$("sym-seg").setAttribute("aria-label",LB.symWhere);$("hor-seg").setAttribute("aria-label",LB.practice);
  paintSize();
  $("tg-lbl").textContent=S.ui.forTeachers;$("tg-link").textContent=S.ui.guide;$("tg-note").textContent=S.ui.guideNote;
  $("ab-title").textContent=S.ui.aboutTitle;$("ab-guide").textContent=S.ui.guide;$("ab-note").textContent=S.ui.guideNote;document.querySelectorAll(".wb-more").forEach(e=>{e.textContent=S.ui.moreApps});
  $("ab-ver").textContent=fill(S.ui.version,{id:BUILD.id,date:new Intl.DateTimeFormat(lang==="zh"?"zh-CN":lang==="ms"?"ms-MY":"en-GB",{dateStyle:"long"}).format(new Date(BUILD.date+"T00:00:00"))});
  $("uptoastmsg").textContent=S.ui.update;$("uptoastgo").textContent=S.ui.refresh;
  $("installBtn").textContent=S.ui.install;$("iosHint").textContent=S.ui.iosHint;
  paintMissions();paintDock();
}
/* one place that saves the language: the header switch and the first-launch picker both use it.
   It saves even when the choice equals the current language, so picking it is remembered. */
function setLang(l){if(!PACKS[l])return false;const changed=l!==lang;lang=l;store.set("cpfs-lang",lang);if(changed)applyLang();return true;}
$("langSel").onchange=e=>setLang(e.target.value);
function showLangPick(on){$("langpick").hidden=!on;document.body.classList.toggle("picking",on);
  document.querySelectorAll("header.bar,main,.dock").forEach(n=>{n.inert=on;});}
$("langpick").onclick=e=>{const b=e.target.closest("button");if(b&&setLang(b.getAttribute("data-lang"))){showLangPick(false);window.scrollTo(0,0);}};

/* ---------- offline app: service worker, update toast, install ---------- */
$("uptoastgo").onclick=()=>location.reload();
$("uptoastx").onclick=()=>{$("uptoast").hidden=true;};
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)){
  const askForUpdate=()=>{if(navigator.onLine===false)return;
    navigator.serviceWorker.ready.then(reg=>{if(reg.active)reg.active.postMessage("check");}).catch(()=>{});};
  navigator.serviceWorker.addEventListener("message",e=>{if(e.data==="updated")$("uptoast").hidden=false;});
  window.addEventListener("load",()=>{navigator.serviceWorker.register("./sw.js").then(askForUpdate).catch(()=>{});});
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")askForUpdate();});
}
let installEvt=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvt=e;$("installBtn").hidden=false;});
window.addEventListener("appinstalled",()=>{installEvt=null;$("installBtn").hidden=true;});
$("installBtn").onclick=()=>{if(!installEvt)return;installEvt.prompt();installEvt.userChoice.finally(()=>{installEvt=null;$("installBtn").hidden=true;});};
const standalone=(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true;
const iOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
$("iosHint").hidden=!(iOS&&!standalone&&/^https?:$/.test(location.protocol));

applyLang();route();
if(FIRST_LAUNCH){showLangPick(true);$("langpick").focus();}
ready=true;
})();
