'use strict';
/* =====================================================================
   Küchen-Chaos – Spieldaten: Zutaten, Schnitte, Getränke, Küchen, Gerichte,
   Standorte, Upgrades, Kurse, Stammgäste, Ziele
   ===================================================================== */

/* ---------- Schnittarten ----------
   ph: Phasen [Richtung, Anzahl]  v = quer (Messer von oben nach unten), h = längs */
const CUT={
  scheiben:{n:'Scheiben',ph:[['v',4]],fam:'disc'},
  ringe:{n:'Ringe',ph:[['v',4]],fam:'ring'},
  wuerfel:{n:'Würfel',ph:[['v',3],['h',2]],fam:'cube'},
  fein:{n:'Fein gewürfelt',ph:[['v',4],['h',3]],fam:'cube'},
  grob:{n:'Grob gehackt',ph:[['v',2],['h',1]],fam:'cube'},
  julienne:{n:'Julienne',ph:[['v',1],['h',4]],fam:'stick'},
  stifte:{n:'Stifte',ph:[['h',3],['v',1]],fam:'stick'},
  streifen:{n:'Streifen',ph:[['h',3]],fam:'strip'},
  laengs:{n:'Längs halbiert',ph:[['h',1]],fam:'half'},
  hacken:{n:'Gehackt',ph:[['v',3],['h',3]],fam:'cube'}
};

/* ---------- Zutaten ----------
   n: Name, c: Farbe (Stücke/Soßen), sk/fl: Schale/Fruchtfleisch fürs Brett
   b: Form auf dem Brett: ['k',Modell,Größe,rotZ] | ['cyl',L,R] | ['blk',w,h,d] | ['pot'] | ['bulb'] | ['ball'] | ['maki'] */
const ING={
  tomate:{n:'Tomate',c:'#d8241c',sk:'#b81c16',fl:'#e8463a',b:['k','tomato',0.72,0,'#d02018']},
  zwiebel:{n:'Zwiebel',c:'#f2e6c0',sk:'#e0c074',fl:'#fbf4e2',b:['k','onion',0.66,0,'#eacd84']},
  rzwiebel:{n:'Rote Zwiebel',c:'#b9578f',sk:'#7d2a5a',fl:'#e9c2dc',b:['k','onion',0.66,0,'#a04a86']},
  karotte:{n:'Karotte',c:'#f08a24',sk:'#f07a14',fl:'#f9a54e',b:['k','carrot',1.05,Math.PI/2]},
  paprika:{n:'Paprika',c:'#e23b2e',sk:'#d8261c',fl:'#f4ead8',b:['k','paprika',0.66]},
  pilz:{n:'Champignon',c:'#c8a882',sk:'#a87a4c',fl:'#f1e6d0',b:['k','mushroom',0.62]},
  kartoffel:{n:'Kartoffel',c:'#f3d47c',sk:'#b98648',fl:'#f4df9e',b:['pot']},
  kartoffel_g:{n:'Gekochte Kartoffel',c:'#f1d98e',sk:'#d9b56e',fl:'#f6e3a6',b:['pot','#d8b878']},
  gurke:{n:'Gurke',c:'#9fd36a',sk:'#3f8a2c',fl:'#d6f0b0',b:['cyl',1.1,0.17]},
  zucchini:{n:'Zucchini',c:'#a9cf7a',sk:'#2f6a24',fl:'#eaf3c8',b:['cyl',1.05,0.18]},
  aubergine:{n:'Aubergine',c:'#d9c79a',sk:'#4a2350',fl:'#efe3c0',b:['k','eggplant',0.95,Math.PI/2]},
  salat:{n:'Salat',c:'#8fd04e',sk:'#6fb83a',fl:'#d8f0a8',b:['k','cabbage',0.72,0,'#9be06a']},
  kohl:{n:'Weißkohl',c:'#e2efc4',sk:'#b9d98a',fl:'#f2f6dc',b:['k','cabbage',0.74]},
  lauch:{n:'Lauch',c:'#cfe8a0',sk:'#6aa83a',fl:'#eef6d8',b:['k','leek',1.1,Math.PI/2]},
  fzwiebel:{n:'Frühlingszwiebel',c:'#7fc850',sk:'#4f9a2a',fl:'#e4f4cc',b:['cyl',1.15,0.07]},
  knoblauch:{n:'Knoblauch',c:'#f6efd8',sk:'#efe6cc',fl:'#fbf6e6',b:['bulb']},
  ingwer:{n:'Ingwer',c:'#f2d77a',sk:'#c99a58',fl:'#f6e08c',b:['pot','#c99a58',0.55]},
  chili:{n:'Chili',c:'#e0251a',sk:'#d01c12',fl:'#f4b0a0',b:['cyl',0.95,0.07,'#d01c12']},
  avocado:{n:'Avocado',c:'#a8d060',sk:'#3d5a1c',fl:'#cfe68a',b:['k','avocado',0.6]},
  limette:{n:'Limette',c:'#9fdc4a',sk:'#4fae2a',fl:'#d4f08a',b:['k','lemon',0.5,0,'#7fd04a']},
  zitrone:{n:'Zitrone',c:'#f6e04a',sk:'#f2d22a',fl:'#fbf0a0',b:['k','lemon',0.55]},
  mango:{n:'Mango',c:'#ffb12e',sk:'#e9a12a',fl:'#ffc04a',b:['ball','#f0a52a',0.62,0.75]},
  papaya:{n:'Grüne Papaya',c:'#d8ec9a',sk:'#5f9a34',fl:'#eaf6c0',b:['ball','#6aa83a',0.7,0.8]},
  ananas:{n:'Ananas',c:'#f8d84a',sk:'#c99a2a',fl:'#fbe26a',b:['k','pineapple',0.6]},
  brokkoli:{n:'Brokkoli',c:'#4f9e34',sk:'#3f8a2c',fl:'#bfe08a',b:['k','broccoli',0.66]},
  mais:{n:'Mais',c:'#f6d23c',sk:'#f2c82a',fl:'#f8e07a',b:['k','corn',1.0,Math.PI/2]},
  rettich:{n:'Rettich',c:'#f8f6f0',sk:'#f0ece0',fl:'#fbfaf4',b:['cyl',1.05,0.16,'#f2efe4']},
  apfel:{n:'Apfel',c:'#f4e6b0',sk:'#d73a2a',fl:'#f8eec4',b:['k','apple',0.6]},
  sellerie:{n:'Sellerie',c:'#bfe08a',sk:'#8cc45a',fl:'#e2f2c0',b:['k','celery-stick',1.0,Math.PI/2]},
  kuerbis:{n:'Kürbis',c:'#f59a2a',sk:'#e5821a',fl:'#f8b04a',b:['k','pumpkin-basic',0.74]},
  koriander:{n:'Koriander',c:'#3f9a2a',sk:'#3f9a2a',fl:'#6fc04a',b:['k','salad',0.62,0,'#4fae34']},
  petersilie:{n:'Petersilie',c:'#2f8a24',sk:'#2f8a24',fl:'#5fb03a',b:['k','salad',0.62,0,'#3f9a2a']},
  minze:{n:'Minze',c:'#5fc46a',sk:'#4fb45a',fl:'#8fe09a',b:['k','salad',0.6,0,'#5fc46a']},
  zitronengras:{n:'Zitronengras',c:'#d6e88a',sk:'#a9c45a',fl:'#eef6c0',b:['cyl',1.15,0.06,'#b9d06a']},
  /* Fleisch & Fisch */
  rind:{n:'Rindfleisch',c:'#8a3a2a',sk:'#b8423a',fl:'#c9564a',b:['k','meat-raw',0.85]},
  huhn:{n:'Hähnchen',c:'#e8c49a',sk:'#f2c4b0',fl:'#f6d4c4',b:['k','meat-raw',0.85,0,'#ffd8cc']},
  schwein:{n:'Schweinefleisch',c:'#d9a07a',sk:'#f0a8a0',fl:'#f6c0b8',b:['k','meat-raw',0.85,0,'#ffc4bc']},
  lamm:{n:'Lammfleisch',c:'#7a3428',sk:'#a8383a',fl:'#b84a48',b:['k','meat-raw',0.85,0,'#c0605a']},
  kalb:{n:'Kalbfleisch',c:'#d9aa8a',sk:'#f0b8a8',fl:'#f6ccbc',b:['k','meat-raw',0.85,0,'#ffd0c4']},
  ente:{n:'Ente',c:'#8a4a2a',sk:'#c8743a',fl:'#e0a070',b:['k','meat-cooked',0.85,0,'#e09050']},
  ente_g:{n:'Gebratene Ente',c:'#9a4a20',sk:'#a8541e',fl:'#e8b090',b:['k','meat-cooked',0.85,0,'#c86a30']},
  rind_g:{n:'Gegrilltes Steak',c:'#7a4428',sk:'#5a3018',fl:'#c87060',b:['k','meat-cooked',0.85]},
  schwein_g:{n:'Gebratenes Schwein',c:'#c07a4a',sk:'#a8582a',fl:'#f0c4a0',b:['k','meat-cooked',0.85,0,'#d08a50']},
  chashu:{n:'Chashu',c:'#c07a4a',sk:'#a8582a',fl:'#f2c8a8',b:['cyl',0.9,0.3,'#a8582a']},
  braten:{n:'Schweinsbraten',c:'#b06a3a',sk:'#8a4a1e',fl:'#f0c8a8',b:['blk',0.9,0.45,0.6,'#8a4a1e']},
  tafelspitz:{n:'Tafelspitz',c:'#b08060',sk:'#9a6a4a',fl:'#d8a890',b:['blk',0.9,0.35,0.55,'#9a6a4a']},
  leberkaese:{n:'Leberkäse',c:'#e8a890',sk:'#a8642e',fl:'#f2b8a4',b:['blk',0.95,0.5,0.6,'#a8642e']},
  wurst:{n:'Wurst',c:'#c0603a',sk:'#a8482a',fl:'#e8a890',b:['k','sausage',0.95,0]},
  wurst_g:{n:'Gegrillte Wurst',c:'#8a3a1e',sk:'#7a3218',fl:'#e0a088',b:['k','sausage',0.95,0,'#9a4a28']},
  salami:{n:'Salami',c:'#b8323a',sk:'#7a2a24',fl:'#c8404a',b:['cyl',1.0,0.2,'#6a2420']},
  schinken:{n:'Schinken',c:'#f0a0a0',sk:'#f0a8a0',fl:'#f6b8b0',b:['blk',0.8,0.25,0.55,'#f0a8a0']},
  speck:{n:'Speck',c:'#d0604a',sk:'#c8584a',fl:'#f0c0b0',b:['k','bacon-raw',0.85]},
  lachs:{n:'Lachs',c:'#ff8a5a',sk:'#ff8a5a',fl:'#ffa070',b:['blk',0.95,0.32,0.45,'#ff8a5a']},
  thun:{n:'Thunfisch',c:'#d8333a',sk:'#c8283a',fl:'#e04a50',b:['blk',0.95,0.32,0.45,'#c8283a']},
  fisch:{n:'Fischfilet',c:'#f4ece0',sk:'#e8e0d4',fl:'#f8f2ea',b:['blk',0.95,0.25,0.45,'#e8e0d4']},
  tintenfisch:{n:'Tintenfisch',c:'#f6e8e0',sk:'#e8c8c0',fl:'#fbf2ee',b:['cyl',1.0,0.2,'#ecd0c8']},
  krebs:{n:'Surimi',c:'#ff6a4a',sk:'#ff5a3a',fl:'#fbf0ea',b:['cyl',1.0,0.12,'#ff5a3a']},
  tofu:{n:'Tofu',c:'#f6f0dc',sk:'#ece4cc',fl:'#faf6e8',b:['blk',0.8,0.45,0.6,'#ece4cc']},
  paneer:{n:'Paneer',c:'#fbf6e8',sk:'#f2e8d0',fl:'#fdfaf0',b:['blk',0.8,0.45,0.6,'#f2e8d0']},
  mozza:{n:'Mozzarella',c:'#fbf8f0',sk:'#f6f2e6',fl:'#fdfcf6',b:['ball','#f6f2e6',0.6,0.85]},
  feta:{n:'Feta',c:'#fbf8f0',sk:'#f2eee0',fl:'#fdfcf6',b:['blk',0.8,0.4,0.55,'#f2eee0']},
  kaese:{n:'Käse',c:'#ffd84a',sk:'#f6c82a',fl:'#ffe070',b:['k','cheese',0.8]},
  parmesan:{n:'Parmesan',c:'#f6e6a8',sk:'#e8d080',fl:'#f8eab8',b:['k','cheese',0.8,0,'#f2e2a0']},
  baguette:{n:'Baguette',c:'#e8b060',sk:'#d8963a',fl:'#f6e4b8',b:['k','loaf-baguette',1.1,0]},
  brot:{n:'Brot',c:'#d8a058',sk:'#b8782e',fl:'#f2dcb0',b:['k','loaf',0.9,0]},
  ei:{n:'Ei',c:'#ffe48a',sk:'#f8f0e0',fl:'#ffd54a',b:['k','egg',0.45]},
  ei_g:{n:'Gekochtes Ei',c:'#fbf6ea',sk:'#fbf6ea',fl:'#ffc83a',b:['k','egg-cooked',0.45]},
  maki:{n:'Maki-Rolle',c:'#20302a',sk:'#1c2a24',fl:'#f8f6ee',b:['maki']},
  tamago:{n:'Tamago',c:'#ffd84a',sk:'#f0c030',fl:'#ffe070',b:['blk',0.9,0.3,0.45,'#f0c030']},
  tonkatsu:{n:'Tonkatsu',c:'#d8963a',sk:'#c8862a',fl:'#f6ecdc',b:['blk',0.9,0.18,0.55,'#c8862a']},
  schmarrn:{n:'Schmarrn',c:'#f0c060',sk:'#d89a3a',fl:'#f8e0a0',b:['ball','#e0a848',0.8,0.35]},
  /* nicht schneidbar – nur Farben */
  tomsauce:{n:'Tomatensoße',c:'#c8301e'},bechamel:{n:'Béchamel',c:'#f6f0dc'},sahne:{n:'Sahne',c:'#fbf8ee'},
  kokos:{n:'Kokosmilch',c:'#f8f6ee'},joghurt:{n:'Joghurt',c:'#fbfbf6'},sauerrahm:{n:'Sauerrahm',c:'#fbfaf2'},
  soja:{n:'Sojasoße',c:'#3a2414'},sesam:{n:'Sesam',c:'#f2e2b0'},erdnuss:{n:'Erdnüsse',c:'#c8904a'},
  bbq:{n:'BBQ-Soße',c:'#6a2a14'},mayo:{n:'Mayo',c:'#fbf2c8'},ketchup:{n:'Ketchup',c:'#c8201a'},senf:{n:'Senf',c:'#e8b81a'},
  salsa:{n:'Salsa',c:'#d8401e'},sosse:{n:'Knoblauchsoße',c:'#f6f2e6'},currysosse:{n:'Currysoße',c:'#b8401e'},
  currypulver:{n:'Currypulver',c:'#e8a81e'},gewuerz:{n:'Gewürze',c:'#b8642a'},oel:{n:'Olivenöl',c:'#c8b83a'},
  butter:{n:'Butter',c:'#fbe48a'},basilikum:{n:'Basilikum',c:'#3a9a2a'},salbei:{n:'Salbei',c:'#7aa070'},
  bruehe:{n:'Brühe',c:'#d8b060'},dashi:{n:'Dashi',c:'#e0c890'},miso:{n:'Miso',c:'#c8984a'},wakame:{n:'Wakame',c:'#2a5a2a'},
  spaghetti:{n:'Spaghetti',c:'#f6dc8a'},penne:{n:'Penne',c:'#f6d47a'},makkaroni:{n:'Makkaroni',c:'#f6d47a'},
  nudelplatte:{n:'Lasagneblatt',c:'#f6dc9a'},gnocchi:{n:'Gnocchi',c:'#f6e0a8'},spaetzle:{n:'Spätzle',c:'#f8d86a'},
  ramen:{n:'Ramen-Nudeln',c:'#f2d47a'},udon:{n:'Udon',c:'#fbf2d8'},reisnudel:{n:'Reisnudeln',c:'#fbf8ee'},
  glasnudel:{n:'Glasnudeln',c:'#f2f6f6'},mienudel:{n:'Mie-Nudeln',c:'#f6d06a'},breitnudel:{n:'Breite Reisnudeln',c:'#fbf6ea'},
  reis:{n:'Reis',c:'#fbfaf4'},sushireis:{n:'Sushi-Reis',c:'#fbfaf4'},klebreis:{n:'Klebreis',c:'#fbf8f0'},bruchreis:{n:'Bruchreis',c:'#fbf8f0'},
  bulgur:{n:'Bulgur',c:'#e0c078'},linsen:{n:'Linsen',c:'#d88a3a'},kichererbsen:{n:'Kichererbsen',c:'#e8c87a'},
  bohnen:{n:'Bohnen',c:'#6a2a1a'},erbsen:{n:'Erbsen',c:'#7ac04a'},fava:{n:'Gelbe Erbsen',c:'#f2d25a'},spinat:{n:'Spinat',c:'#2f6a24'},
  hack:{n:'Hackfleisch',c:'#9a4a3a'},garnelen:{n:'Garnelen',c:'#ff9a7a',b:['ball','#f4a898',0.4,0.6]},patty:{n:'Patty',c:'#7a3a1e'},
  ribs:{n:'Spareribs',c:'#7a2a14'},wings:{n:'Chicken Wings',c:'#c8783a'},steak:{n:'Steak',c:'#8a3a2a'},
  bratwurst:{n:'Bratwurst',c:'#d8a070'},kaesekrainer:{n:'Käsekrainer',c:'#c87a4a'},koefte:{n:'Köfte',c:'#8a4a2a'},
  adana:{n:'Adana-Spieß',c:'#9a4028'},bifteki:{n:'Bifteki',c:'#8a4a2a'},dorade:{n:'Dorade',c:'#c8ccd0'},
  schnitzel:{n:'Schnitzel',c:'#f2c0b0',b:['ball','#f2b8a8',0.95,0.14]},kotelett:{n:'Kotelett',c:'#e8a898'},haxe:{n:'Kalbshaxe',c:'#c86a4a'},
  huhnkeule:{n:'Hähnchenkeule',c:'#f2c4b0'},roulade:{n:'Roulade',c:'#9a4a2a'},
  doener:{n:'Dönerfleisch',c:'#a8642e'},gyros:{n:'Gyros',c:'#b06a30'},pastor:{n:'Al-Pastor-Fleisch',c:'#c8502a'},
  mehl:{n:'Mehl',c:'#fbf8f2'},ei_v:{n:'Verquirltes Ei',c:'#ffd54a'},broesel:{n:'Semmelbrösel',c:'#e0a850'},panko:{n:'Panko',c:'#f0d08a'},
  staerke:{n:'Stärke',c:'#fbfbf8'},tempurateig:{n:'Tempurateig',c:'#fbf2d8'},bierteig:{n:'Bierteig',c:'#f2d48a'},kmehl:{n:'Kichererbsenmehl',c:'#f2dc8a'},
  zucker:{n:'Zucker',c:'#fbfbfb'},zimt:{n:'Zimt',c:'#9a5a2a'},honig:{n:'Honig',c:'#e8a81e'},sirup:{n:'Sirup',c:'#c8781e'},
  schoko:{n:'Schokoladensoße',c:'#4a2414'},milch:{n:'Milch',c:'#fbfbf6'},kaffee:{n:'Espresso',c:'#3a2010'},kakao:{n:'Kakao',c:'#6a3a1e'},
  mascarpone:{n:'Mascarpone',c:'#fbf6e4'},biskuit:{n:'Biskotten',c:'#f2d08a'},nuesse:{n:'Nüsse',c:'#b8803a'},
  chips:{n:'Tortilla-Chips',c:'#f2c84a'},jalapeno:{n:'Jalapeños',c:'#4f9a2a'},guac:{n:'Guacamole',c:'#9fca4a'},
  hummus:{n:'Hummus',c:'#e8cc8a'},tzatziki:{n:'Tzatziki',c:'#f2f6ea'},pesto:{n:'Pesto',c:'#4a8a24'},
  oliven:{n:'Oliven',c:'#3a3a2a'},kapern:{n:'Kapern',c:'#6a7a3a'},gurken:{n:'Essiggurken',c:'#6a8a2a'},
  kscheibe:{n:'Käsescheibe',c:'#ffc83a'},salatblatt:{n:'Salatblatt',c:'#7ac83a'},sprossen:{n:'Sprossen',c:'#f2f2d8'},
  wasabi:{n:'Wasabi',c:'#8ac04a'},gari:{n:'Ingwer (eingelegt)',c:'#f6c8c0'},nori:{n:'Nori',c:'#1c2a1c'},
  tare:{n:'Tare-Soße',c:'#4a2814'},teriyaki:{n:'Teriyaki',c:'#5a2a10'},hoisin:{n:'Hoisin-Soße',c:'#4a1a10'},
  suesssauer:{n:'Süßsauer-Soße',c:'#e8501e'},austern:{n:'Austernsoße',c:'#4a2a1a'},chilisosse:{n:'Chili-Bohnen-Soße',c:'#b8201a'},
  fischsosse:{n:'Fischsoße',c:'#a8642a'},tamarind:{n:'Tamarinde',c:'#6a3a1e'},curryg:{n:'Grüne Currypaste',c:'#6aa83a'},
  curryr:{n:'Rote Currypaste',c:'#c8301e'},massaman:{n:'Massaman-Paste',c:'#b8642a'},vindaloo:{n:'Vindaloo-Paste',c:'#a8281a'},
  tikka:{n:'Tikka-Gewürz',c:'#d8501e'},tandoori:{n:'Tandoori-Paste',c:'#d8301e'},kurkuma:{n:'Kurkuma',c:'#f2b81a'},
  ghee:{n:'Ghee',c:'#f8d86a'},safran:{n:'Safran',c:'#f2a81e'},raita:{n:'Raita',c:'#f2f8ea'},
  galgant:{n:'Galgant',c:'#f2e0b0'},karamell:{n:'Karamell',c:'#a8641e'},roestreis:{n:'Geröstetes Reispulver',c:'#e0b878'},
  pate:{n:'Pastete',c:'#a8704a'},paprikapulver:{n:'Paprikapulver',c:'#c8301a'},rotwein:{n:'Rotweinsoße',c:'#5a1a1a'},
  kraut:{n:'Sauerkraut',c:'#e8e0a8'},knoedel:{n:'Knödel',c:'#f2e2b0'},preisel:{n:'Preiselbeeren',c:'#a81a2a'},
  apfelmus:{n:'Apfelmus',c:'#f2dc8a'},kren:{n:'Kren',c:'#fbfbf2'},staubzucker:{n:'Staubzucker',c:'#ffffff'},
  roester:{n:'Zwetschkenröster',c:'#4a1a2a'},rosinen:{n:'Rosinen',c:'#5a2a1a'},camembert:{n:'Camembert',c:'#fbf2d8'},
  roestzwiebel:{n:'Röstzwiebeln',c:'#a8642a'},gremolata:{n:'Gremolata',c:'#9ac05a'},lavash:{n:'Lavash',c:'#f2dcaa'},
  yufka:{n:'Yufka-Teig',c:'#f6e6c0'},teigblatt:{n:'Teigblatt',c:'#f6ead0'},reispapier:{n:'Reispapier',c:'#f6f6f0'},
  wanblatt:{n:'Wan-Tan-Blatt',c:'#f6e8c0'},maisblatt:{n:'Maisblatt',c:'#c8b878'},pfannkuchen:{n:'Mandarin-Pfannkuchen',c:'#f8ecd0'},
  pita:{n:'Fladenbrot',c:'#e8c07a',b:['ball','#e2b470',0.95,0.22]},tortilla:{n:'Tortilla',c:'#f2dca0'},bun:{n:'Burger-Brötchen',c:'#d8963a'},
  semmel:{n:'Semmel',c:'#e0a04a'},toast:{n:'Toast',c:'#f2d090'},hotdogbun:{n:'Hot-Dog-Brötchen',c:'#e0a04a'},
  spiess:{n:'Spieß',c:'#c8a070'},krabbenchips:{n:'Krabbenchips',c:'#fbf2f0'},pommes:{n:'Pommes',c:'#f3d47c'},
  fuellung:{n:'Füllung',c:'#b87a4a'},eimasse:{n:'Eimasse',c:'#ffe07a'},masa:{n:'Masa-Teig',c:'#f6e0a0'},
  mole:{n:'Mole-Soße',c:'#4a2014'},umeboshi:{n:'Lachsfüllung',c:'#ff9a7a'},marinade:{n:'Marinade',c:'#d8602a'},
  aioli:{n:'Aioli',c:'#fbf6dc'},kraeuter:{n:'Frische Kräuter',c:'#4fae34'},essig:{n:'Essig',c:'#e8e0b8'},
  creme:{n:'Creme',c:'#fbf2d8'},masala:{n:'Kartoffel-Masala',c:'#f2c84a'},
  rindhack:{n:'Rinderhack',c:'#9a3a2a'},lammhack:{n:'Lammhack',c:'#8a3424'},huhnhack:{n:'Hühnerhack',c:'#e0b49a'},
  weizen:{n:'Weizenteig',c:'#f6e6c0'}
};
/* Teige (Ausrollen) */
const DOUGH={
  pizza:{n:'Pizzateig',c:'#f6e2b8',r:1.0},lahm:{n:'Lahmacun-Teig',c:'#f2dcaa',r:1.05},pide:{n:'Pide-Teig',c:'#f2dcaa',r:0.95,oval:1},
  flamm:{n:'Flammkuchenteig',c:'#f6e6c8',r:1.05,oval:1},naan:{n:'Naan-Teig',c:'#f2e2c0',r:0.85,oval:1},
  pie:{n:'Mürbteig',c:'#f2d8a0',r:0.95},strudel:{n:'Strudelteig',c:'#f8ecd4',r:1.1},manti:{n:'Manti-Teig',c:'#f6e6c0',r:0.9},
  dimsum:{n:'Dim-Sum-Teig',c:'#fbf6ee',r:0.7},bao:{n:'Bao-Teig',c:'#fbf8f2',r:0.75},gnocchi:{n:'Gnocchi-Teig',c:'#f6e0a8',r:0.8},
  pasta:{n:'Nudelteig',c:'#f8dc8a',r:1.0}
};
for(const k in DOUGH)ING['t_'+k]={n:DOUGH[k].n,c:DOUGH[k].c};

/* ---------- Getränke ---------- */
const DRINK={
  chinotto:{n:'Chinotto',c:'#3a1a0e',p:'#2a5a2a',p2:'#1a3a1a'},gassosa:{n:'Gassosa',c:'#eef4e0',p:'#2a8ad8',p2:'#1a5a9a'},mineral:{n:'Mineralwasser',c:'#eaf4fa',p:'#3a8ad8',p2:'#1a5a9a'},
  rootbeer:{n:'Root Beer',c:'#3a1608',p:'#8a3a14',p2:'#5a2008'},orangesoda:{n:'Orangen-Soda',c:'#ff8a1a',p:'#ff8a1a',p2:'#c85a08'},gingerale:{n:'Ginger Ale',c:'#e8c878',p:'#2a8a4a',p2:'#1a5a2a'},
  mandarinlimo:{n:'Mandarinen-Limo',c:'#ffa020',p:'#ff7a1a',p2:'#c84a08'},apfellimo:{n:'Apfel-Limo',c:'#e8c868',p:'#c8201a',p2:'#8a1208'},
  gazoz:{n:'Gazoz',c:'#f2f4e8',p:'#2a7ad8',p2:'#c8201a'},maden:{n:'Maden Suyu',c:'#eaf4fa',p:'#2a8ad8',p2:'#1a5a9a'},
  vissinada:{n:'Vissinada',c:'#a81a2a',p:'#a81a2a',p2:'#6a0a18'},gazoza:{n:'Gazoza',c:'#f2f4e8',p:'#2a7ad8',p2:'#1a4a8a'},
  liangcha:{n:'Kräutertee (Dose)',c:'#8a3a1a',p:'#c8201a',p2:'#e8b81a'},sojamilch:{n:'Sojamilch',c:'#f2e8cc',p:'#3a9a4a',p2:'#1a6a2a'},
  joghurtlimo:{n:'Joghurt-Limo',c:'#f6f4ec',p:'#3a7ad8',p2:'#1a4a9a'},melonensoda:{n:'Melonen-Soda',c:'#5ad83a',p:'#2a9a2a',p2:'#1a6a1a'},gruenflasche:{n:'Grüntee (Flasche)',c:'#c8c86a',p:'#3a8a3a',p2:'#1a5a1a'},
  jaljeera:{n:'Jaljeera',c:'#7a8a3a',p:'#5a7a2a',p2:'#c8401a'},mangolimo:{n:'Mango-Limo',c:'#ffb82a',p:'#ffa01a',p2:'#2a8a3a'},
  rotesoda:{n:'Rote Limo',c:'#e8203a',p:'#e8203a',p2:'#8a0a1a'},saxi:{n:'Sá xị',c:'#5a2a10',p:'#c8201a',p2:'#2a5a2a'},nuocsam:{n:'Kräuter-Kühltee',c:'#c8a050',p:'#2a8a3a',p2:'#c8a01a'},
  orangenlimo:{n:'Orangenlimo',c:'#ff9a1a',p:'#ff8a1a',p2:'#c85a08'},
  limonata:{n:'Limonata',c:'#f4e04a',p:'#e8b800',p2:'#a88400'},aranciata:{n:'Aranciata',c:'#ff8a1e',p:'#ff7a1e',p2:'#b04a0a'},
  eistee:{n:'Eistee',c:'#c8701e',p:'#d8842a',p2:'#8a4a10'},kola:{n:'Kola',c:'#5a2a14',p:'#c0392b',p2:'#8e2418'},
  shake:{n:'Erdbeershake',c:'#ff9ab8',p:'#ff6a9a',p2:'#b0305a',foam:1},limo:{n:'Zitronenlimo',c:'#f2f0a0',p:'#6ac04a',p2:'#3a7a2a'},
  horchata:{n:'Horchata',c:'#f6efe0',p:'#c8a878',p2:'#7a5a3a'},jamaica:{n:'Jamaica',c:'#b81a3a',p:'#d82a4a',p2:'#7a0a20'},
  tamarindo:{n:'Tamarindo',c:'#8a5a2a',p:'#a86a2a',p2:'#5a3410'},ayran:{n:'Ayran',c:'#fbfbf6',p:'#3a8ad8',p2:'#1a4a8a',foam:1},
  cay:{n:'Çay',c:'#b8401a',p:'#c8401a',p2:'#7a200a'},visne:{n:'Kirschsaft',c:'#7a0a1e',p:'#a81a3a',p2:'#5a0a1a'},
  frappe:{n:'Frappé',c:'#a87a4a',p:'#7a4a2a',p2:'#4a2a14',foam:1},portokalada:{n:'Orangenlimo',c:'#ffa82a',p:'#ff8a1e',p2:'#a8500a'},
  zitronada:{n:'Zitronada',c:'#f6ec8a',p:'#2a7ad8',p2:'#1a4a8a'},gruentee:{n:'Grüntee',c:'#c8d86a',p:'#4a9a3a',p2:'#2a5a1a'},
  lychee:{n:'Lychee-Saft',c:'#fbe8e8',p:'#e87a9a',p2:'#a83a5a'},jasmin:{n:'Jasmintee',c:'#e8d07a',p:'#c8a83a',p2:'#7a6418'},
  matcha:{n:'Matcha',c:'#7ab83a',p:'#5a9a2a',p2:'#2a5a14',foam:1},ramune:{n:'Ramune',c:'#d8f0ff',p:'#3aa8f0',p2:'#1a5a9a'},
  mugicha:{n:'Mugicha',c:'#b8782a',p:'#a86a2a',p2:'#5a3410'},lassi:{n:'Mango-Lassi',c:'#ffc04a',p:'#ffa01e',p2:'#a8600a',foam:1},
  chai:{n:'Chai',c:'#c8945a',p:'#a8643a',p2:'#5a3418'},nimbu:{n:'Nimbu Pani',c:'#eef6c0',p:'#8ac83a',p2:'#4a7a1a'},
  thaitee:{n:'Thai-Eistee',c:'#f08a3a',p:'#e8702a',p2:'#8a3a0a',foam:1},kokoswasser:{n:'Kokoswasser',c:'#f2f2ea',p:'#8a6a4a',p2:'#4a3420'},
  lemongrass:{n:'Zitronengras-Tee',c:'#eef0a8',p:'#a8c03a',p2:'#5a7a1a'},caphe:{n:'Eiskaffee',c:'#8a5a34',p:'#5a3418',p2:'#2a1a0a',foam:1},
  zuckerrohr:{n:'Zuckerrohrsaft',c:'#e0eaa0',p:'#7ab83a',p2:'#3a6a1a'},sodachanh:{n:'Limettensoda',c:'#eaf8c8',p:'#3ac07a',p2:'#1a6a3a'},
  spezi:{n:'Spezi',c:'#7a3a1a',p:'#e86a1e',p2:'#8a300a'},apfelschorle:{n:'Apfelschorle',c:'#e8b84a',p:'#d8a02a',p2:'#7a5a0a'},
  kraeuterlimo:{n:'Kräuterlimo',c:'#e8c84a',p:'#f2c01e',p2:'#a87a0a'},wasser:{n:'Mineralwasser',c:'#e8f6ff',p:'#4aa8e8',p2:'#1a5a9a'},
  traube:{n:'Traubensaft',c:'#6a1a3a',p:'#8a2a5a',p2:'#4a0a2a'},holunder:{n:'Holunder-Spritz',c:'#f6f2d8',p:'#c8c8e8',p2:'#6a6a9a'}
};

/* ---------- Küchenrichtungen ---------- */
const CUISINES=[
  {id:'it',n:'Italienisch',c1:'#2a9a4a',c2:'#d8302a',soft:['chinotto','gassosa','mineral'],dr:['limonata','aranciata','eistee'],desc:'Pizza aus dem Steinofen, Pasta & Dolci'},
  {id:'am',n:'Amerikanisch',c1:'#2a4ab8',c2:'#d8302a',soft:['rootbeer','orangesoda','gingerale'],dr:['kola','shake','limo'],desc:'Burger, Hot Dogs, Pommes & BBQ'},
  {id:'mx',n:'Mexikanisch',c1:'#1a8a4a',c2:'#e8401e',soft:['mandarinlimo','apfellimo','mineral'],dr:['horchata','jamaica','tamarindo'],desc:'Tacos, Burritos, Nachos & Salsa'},
  {id:'tr',n:'Türkisch',c1:'#d81a2a',c2:'#f2f2f2',soft:['gazoz','kola','maden'],dr:['ayran','cay','visne'],desc:'Döner vom Spieß, Dürüm, Lahmacun'},
  {id:'gr',n:'Griechisch',c1:'#1a5ad8',c2:'#f2f2f2',soft:['vissinada','gazoza','kola'],dr:['frappe','portokalada','zitronada'],desc:'Gyros, Souvlaki, Tzatziki & Salat'},
  {id:'cn',n:'Chinesisch',c1:'#d8201a',c2:'#f2c81e',soft:['kola','liangcha','sojamilch'],dr:['gruentee','lychee','jasmin'],desc:'Wok-Gerichte, Dim Sum & Frühlingsrollen'},
  {id:'jp',n:'Japanisch',c1:'#f2f2f2',c2:'#d8201a',soft:['joghurtlimo','melonensoda','gruenflasche'],dr:['matcha','ramune','mugicha'],desc:'Sushi, Ramen, Yakitori & Tempura'},
  {id:'in',n:'Indisch',c1:'#f28a1e',c2:'#1a8a3a',soft:['kola','jaljeera','mangolimo'],dr:['lassi','chai','nimbu'],desc:'Currys, Naan aus dem Tandoor, Samosas'},
  {id:'th',n:'Thailändisch',c1:'#1a3a9a',c2:'#d8201a',soft:['rotesoda','kola','sojamilch'],dr:['thaitee','kokoswasser','lemongrass'],desc:'Pad Thai, Currys, Satay & Som Tam'},
  {id:'vn',n:'Vietnamesisch',c1:'#d8201a',c2:'#f2d81e',soft:['saxi','kola','nuocsam'],dr:['caphe','zuckerrohr','sodachanh'],desc:'Pho, Banh Mi & Sommerrollen'},
  {id:'de',n:'Deutsch/Österreichisch',c1:'#2a2a2a',c2:'#d8201a',soft:['kola','orangenlimo','mineral'],dr:['spezi','apfelschorle','kraeuterlimo'],desc:'Currywurst, Schnitzel, Spätzle & Strudel'}
];
const CUI={};CUISINES.forEach(c=>CUI[c.id]=c);

/* ---------- Gerichte ----------
   [id, Name, Kurs-Stufe(1 Grund,2 Aufbau,3 Meister,4 Sterne), Standort-Klasse(1 Streetfood..4 Gourmet), Preis, Optik, Schritte]
   Schritte:
   ['c',Zutat,Schnitt]  schneiden      ['g',Zutat]   reiben        ['m',[Zutaten],Ergebnis] mörsern/rühren
   ['d',Teig]           ausrollen      ['t',Basis,[Lagen],Ergebnis,{r:rollen,f:falten}] belegen/stapeln
   ['k',Stück,[Panade]] panieren       ['b',[Zutaten],Modus,Ergebnis]  Topf (soup,curry,pasta,rice,risotto,steam,boil)
   ['s',[Zutaten],Ergebnis] Pfanne schwenken   ['f',Stück,Ergebnis] Pfanne braten+wenden
   ['w',[Zutaten],Ergebnis] Wok   ['r',Stück,Ergebnis] Grill   ['x',Stück,Ergebnis] Fritteuse
   ['o',Stück,Modus,Ergebnis] Ofen (pizza,bake,tandoor)   ['p',Spieß] Spieß abschneiden
   Optik: 'K:modell' | 'bowl:Farbe:Stückfarben' | 'plate:Farbe,Farbe..' | 'wrap:Farbe' | 'flat:Basis:Belag' | 'stack:Farben' | 'box:Farbe' | 'rolls:aussen:innen' | 'glass:Farbe' | 'skewer:Farbe' | 'dish:Farbe' */
const DISH_RAW={
it:[
 ['margherita','Pizza Margherita',1,1,9,'K:pizza',[['c','mozza','scheiben'],['d','pizza'],['t','t_pizza',['tomsauce','mozza','basilikum'],'pizza'],['o','pizza','pizza']]],
 ['salamipizza','Pizza Salami',1,1,10,'flat:#e8b070:#b8323a,#fbf8f0',[['c','salami','scheiben'],['d','pizza'],['t','t_pizza',['tomsauce','mozza','salami'],'pizza'],['o','pizza','pizza']]],
 ['bruschetta','Bruschetta',1,1,6,'plate:#e8b060,#e5392f,#3a9a2a',[['c','tomate','wuerfel'],['c','baguette','scheiben'],['o','baguette','bake'],['t','teller',['baguette','tomate','basilikum','oel']]]],
 ['pomodoro','Spaghetti Pomodoro',1,1,9,'plate:#f6dc8a,#c8301e,#3a9a2a',[['c','tomate','wuerfel'],['c','knoblauch','fein'],['b',['spaghetti'],'pasta'],['s',['tomate','knoblauch','oel'],'tomsauce'],['t','teller',['spaghetti','tomsauce','basilikum']]]],
 ['arrabbiata','Penne all\'Arrabbiata',1,1,9,'plate:#f6d47a,#c8301e,#e0251a',[['c','chili','ringe'],['c','knoblauch','fein'],['b',['penne'],'pasta'],['s',['tomsauce','chili','knoblauch'],'tomsauce'],['t','teller',['penne','tomsauce','petersilie']]]],
 ['funghi','Pizza Funghi',2,1,10,'flat:#e8b070:#c8a882,#fbf8f0',[['c','pilz','scheiben'],['d','pizza'],['t','t_pizza',['tomsauce','mozza','pilz'],'pizza'],['o','pizza','pizza']]],
 ['calzone','Calzone',2,1,11,'K:pizza-box',[['c','schinken','streifen'],['c','pilz','scheiben'],['d','pizza'],['t','t_pizza',['tomsauce','mozza','schinken','pilz'],'calzone',{f:1}],['o','calzone','pizza']]],
 ['pesto','Trofie al Pesto',2,2,11,'plate:#f6dc8a,#4a8a24,#f6e6a8',[['m',['basilikum','knoblauch','parmesan','oel'],'pesto'],['b',['spaghetti'],'pasta'],['g','parmesan'],['t','teller',['spaghetti','pesto','parmesan']]]],
 ['carbonara','Spaghetti Carbonara',3,2,12,'plate:#f6dc8a,#ffe07a,#d0604a',[['c','speck','streifen'],['m',['ei','parmesan'],'eimasse'],['b',['spaghetti'],'pasta'],['s',['speck'],'speck'],['t','teller',['spaghetti','speck','eimasse']]]],
 ['gnocchi','Gnocchi Burro e Salvia',3,2,12,'plate:#f6e0a8,#fbe48a,#7aa070',[['d','gnocchi'],['b',['gnocchi'],'pasta'],['s',['gnocchi','butter','salbei'],'gnocchi'],['t','teller',['gnocchi','parmesan']]]],
 ['lasagne','Lasagne al Forno',3,2,13,'dish:#c8301e',[['c','zwiebel','fein'],['s',['hack','zwiebel','tomsauce'],'ragu'],['t','auflauf',['nudelplatte','ragu','bechamel','nudelplatte','ragu','kaese'],'lasagne'],['o','lasagne','bake']]],
 ['risotto','Risotto ai Funghi',3,3,14,'plate:#f2e8c8,#c8a882,#f6e6a8',[['c','pilz','scheiben'],['c','zwiebel','fein'],['b',['reis','zwiebel','pilz','bruehe'],'risotto'],['g','parmesan'],['t','teller',['reis','parmesan','petersilie']]]],
 ['tiramisu','Tiramisù',3,3,8,'dish:#6a3a1e',[['m',['mascarpone','ei','zucker'],'creme'],['t','schale',['biskuit','kaffee','creme','biskuit','creme','kakao']]]],
 ['saltimbocca','Saltimbocca alla Romana',4,3,19,'plate:#d9aa8a,#f0a0a0,#7aa070',[['c','kalb','scheiben'],['t','kalb',['schinken','salbei'],'kalb'],['f','kalb'],['t','teller',['kalb','butter','salbei']]]],
 ['ossobuco','Ossobuco mit Gremolata',4,4,24,'plate:#c86a4a,#f08a24,#9ac05a',[['c','karotte','wuerfel'],['c','sellerie','wuerfel'],['f','haxe'],['b',['haxe','karotte','sellerie','tomsauce'],'eintopf','haxe'],['t','teller',['haxe','gremolata']]]]
],
am:[
 ['hamburger','Hamburger',1,1,8,'K:burger',[['r','patty'],['c','tomate','scheiben'],['c','zwiebel','ringe'],['t','bun',['bun','salatblatt','patty','tomate','zwiebel','ketchup','bun'],'burger']]],
 ['cheeseburger','Cheeseburger',1,1,9,'K:burger-cheese',[['r','patty'],['c','tomate','scheiben'],['t','bun',['bun','patty','kscheibe','gurken','tomate','ketchup','bun'],'burger']]],
 ['hotdog','Hot Dog',1,1,6,'K:hot-dog',[['r','wurst','wurst_g'],['c','zwiebel','fein'],['t','hotdogbun',['hotdogbun','wurst_g','zwiebel','senf','ketchup'],'hotdog']]],
 ['fries','Pommes Frites',1,1,4,'K:fries',[['c','kartoffel','stifte'],['x','kartoffel','pommes']]],
 ['nuggets','Chicken Nuggets',1,1,7,'plate:#d8963a,#d8963a,#c8201a',[['c','huhn','wuerfel'],['k','huhn',['mehl','ei_v','broesel']],['x','huhn','nuggets']]],
 ['doublecheese','Double Cheeseburger',2,1,12,'K:burger-cheese-double',[['r','patty'],['r','patty','patty2'],['c','zwiebel','ringe'],['t','bun',['bun','patty','kscheibe','patty2','kscheibe','zwiebel','ketchup','bun'],'burger']]],
 ['baconburger','Bacon Burger',2,1,11,'K:burger-double',[['r','patty'],['r','speck'],['c','tomate','scheiben'],['t','bun',['bun','salatblatt','patty','speck','kscheibe','bbq','bun'],'burger']]],
 ['onionrings','Onion Rings',2,1,6,'plate:#e0a848,#e0a848,#fbf2c8',[['c','zwiebel','ringe'],['k','zwiebel',['mehl','bierteig']],['x','zwiebel','onionrings']]],
 ['pancakes','Pancakes mit Sirup',2,1,7,'K:pancakes',[['m',['mehl','ei','milch'],'teig'],['f','teig','pancake'],['t','teller',['pancake','butter','sirup']]]],
 ['macncheese','Mac & Cheese',2,2,9,'dish:#f2c83a',[['b',['makkaroni'],'pasta'],['g','kaese'],['t','auflauf',['makkaroni','sahne','kaese'],'mac'],['o','mac','bake']]],
 ['clubsandwich','Club Sandwich',2,2,10,'K:sandwich',[['c','huhn','streifen'],['c','tomate','scheiben'],['f','huhn'],['o','toast','bake'],['t','toast',['toast','salatblatt','huhn','tomate','speck','mayo','toast'],'sandwich']]],
 ['wings','Buffalo Wings',3,2,10,'plate:#b8501e,#b8501e,#fbfaf2',[['x','wings'],['s',['wings','bbq'],'wings'],['c','sellerie','stifte'],['t','teller',['wings','sellerie','sauerrahm']]]],
 ['ribs','BBQ Spareribs',3,3,17,'K:meat-ribs',[['c','kohl','julienne'],['c','karotte','julienne'],['m',['kohl','karotte','mayo'],'coleslaw'],['r','ribs'],['t','teller',['ribs','bbq','coleslaw']]]],
 ['applepie','Apple Pie',3,3,8,'K:pie',[['c','apfel','scheiben'],['d','pie'],['t','t_pie',['apfel','zimt','zucker','t_pie'],'pie'],['o','pie','bake']]],
 ['tbone','T-Bone-Steak mit Ofenkartoffel',4,3,24,'plate:#7a3a1e,#f3d47c,#fbfaf2',[['f','steak'],['o','kartoffel','bake','kartoffel_g'],['c','fzwiebel','ringe'],['t','teller',['steak','kartoffel_g','sauerrahm','fzwiebel']]]],
 ['surfturf','Surf & Turf',4,4,32,'plate:#7a3a1e,#ff9a7a,#3a9a2a',[['r','steak'],['s',['garnelen','butter','knoblauch'],'garnelen'],['c','knoblauch','fein'],['t','teller',['steak','garnelen','kraeuter']]]]
],
mx:[
 ['tacospollo','Tacos de Pollo',1,1,7,'K:taco',[['c','huhn','streifen'],['s',['huhn','gewuerz'],'huhn'],['c','tomate','wuerfel'],['c','zwiebel','fein'],['t','tortilla',['tortilla','huhn','tomate','zwiebel','koriander','salsa'],'taco']]],
 ['burrito','Burrito',1,1,9,'wrap:#f2dca0',[['c','rind','streifen'],['b',['reis'],'rice'],['s',['rind','gewuerz'],'rind'],['t','tortilla',['tortilla','reis','bohnen','rind','kaese','salsa'],'burrito',{r:1}]]],
 ['nachos','Nachos überbacken',1,1,7,'plate:#f2c84a,#ffd84a,#9fca4a',[['g','kaese'],['m',['avocado','limette'],'guac'],['t','teller',['chips','kaese','salsa','jalapeno'],'nachos'],['o','nachos','bake']]],
 ['quesadilla','Quesadilla',1,1,7,'plate:#f2c87a,#ffd84a,#d8401e',[['g','kaese'],['c','paprika','streifen'],['t','tortilla',['tortilla','kaese','paprika'],'quesadilla',{f:1}],['f','quesadilla']]],
 ['guacchips','Guacamole & Chips',1,1,6,'bowl:#9fca4a:#f2c84a',[['c','tomate','fein'],['c','zwiebel','fein'],['m',['avocado','limette','tomate','zwiebel'],'guac'],['t','schale',['guac','koriander','chips']]]],
 ['pastor','Tacos al Pastor',2,1,9,'K:taco',[['p','pastor'],['c','ananas','wuerfel'],['c','zwiebel','fein'],['t','tortilla',['tortilla','pastor','ananas','zwiebel','koriander'],'taco']]],
 ['churros','Churros mit Schoko',2,1,5,'plate:#d8963a,#4a2414,#9a5a2a',[['m',['mehl','zucker','butter'],'teig'],['x','teig','churros'],['t','teller',['churros','zimt','schoko']]]],
 ['enchiladas','Enchiladas',2,2,11,'dish:#c8401e',[['c','huhn','streifen'],['s',['huhn','zwiebel'],'huhn'],['t','tortilla',['tortilla','huhn','kaese'],'enchilada',{r:1}],['o','enchilada','bake']]],
 ['chili','Chili con Carne',2,2,10,'bowl:#8a2a1a:#6a2a1a,#e23b2e',[['c','zwiebel','fein'],['c','paprika','wuerfel'],['b',['hack','zwiebel','paprika','bohnen','tomsauce'],'eintopf','chili'],['t','schale',['chili','sauerrahm','koriander']]]],
 ['fajitas','Fajitas',3,2,13,'plate:#e8c49a,#e23b2e,#9fca4a',[['c','huhn','streifen'],['c','paprika','streifen'],['c','zwiebel','streifen'],['m',['avocado','limette'],'guac'],['s',['huhn','paprika','zwiebel','gewuerz'],'fajita'],['t','teller',['fajita','tortilla','guac','sauerrahm']]]],
 ['tamales','Tamales',3,3,12,'plate:#c8b878,#f6e0a0',[['m',['mehl','bruehe','butter'],'masa'],['c','schwein','fein'],['t','maisblatt',['maisblatt','masa','schwein','salsa'],'tamal',{r:1}],['b',['tamal'],'steam']]],
 ['pozole','Pozole Rojo',3,3,13,'bowl:#c8401e:#f6d23c,#f8f6f0',[['c','schwein','wuerfel'],['c','rettich','scheiben'],['c','kohl','julienne'],['b',['schwein','mais','bruehe','chili'],'soup','pozole'],['t','schale',['pozole','rettich','kohl','limette']]]],
 ['carneasada','Carne Asada',3,3,16,'plate:#7a4428,#9fca4a,#d8401e',[['r','rind','rind_g'],['c','rind_g','streifen'],['m',['avocado','limette'],'guac'],['t','teller',['rind_g','guac','salsa','tortilla']]]],
 ['mole','Mole Poblano',4,3,18,'plate:#4a2014,#fbfaf4,#f2e2b0',[['m',['chili','schoko','nuesse'],'mole'],['f','huhn'],['b',['reis'],'rice'],['t','teller',['reis','huhn','mole','sesam']]]],
 ['ceviche','Ceviche',4,4,17,'bowl:#f4ece0:#b9578f,#9fdc4a',[['c','fisch','wuerfel'],['c','rzwiebel','fein'],['c','chili','fein'],['c','limette','laengs'],['t','schale',['fisch','limette','rzwiebel','chili','koriander']]]]
],
tr:[
 ['doener','Döner Kebab',1,1,7,'pita:#a8642e',[['p','doener'],['c','tomate','scheiben'],['c','zwiebel','ringe'],['c','salat','julienne'],['t','pita',['pita','salat','tomate','zwiebel','doener','sosse'],'doener']]],
 ['dueruem','Dürüm',1,1,8,'wrap:#f2dcaa',[['p','doener'],['c','tomate','wuerfel'],['c','salat','julienne'],['t','lavash',['lavash','doener','salat','tomate','sosse'],'dueruem',{r:1}]]],
 ['doenerteller','Dönerteller mit Pommes',1,1,9,'plate:#a8642e,#f3d47c,#8fd04e',[['p','doener'],['c','kartoffel','stifte'],['x','kartoffel','pommes'],['c','salat','julienne'],['t','teller',['doener','pommes','salat','sosse']]]],
 ['lahmacun','Lahmacun',1,1,6,'flat:#e8b070:#9a4a3a,#e23b2e',[['c','zwiebel','fein'],['c','paprika','fein'],['d','lahm'],['t','t_lahm',['hack','zwiebel','paprika','petersilie'],'lahmacun'],['o','lahmacun','pizza']]],
 ['menemen','Menemen',1,1,7,'dish:#e23b2e',[['c','paprika','wuerfel'],['c','tomate','wuerfel'],['s',['paprika','tomate','ei'],'menemen'],['t','teller',['menemen','petersilie','brot']]]],
 ['pide','Pide mit Käse & Ei',2,1,8,'flat:#d8a058:#ffd84a,#ffe48a',[['g','kaese'],['d','pide'],['t','t_pide',['kaese','ei','butter'],'pide'],['o','pide','pizza']]],
 ['koefte','Köfte mit Bulgur',2,1,10,'plate:#8a4a2a,#e0c078,#8fd04e',[['c','zwiebel','fein'],['m',['hack','zwiebel','gewuerz'],'koefte'],['r','koefte'],['b',['bulgur'],'rice'],['t','teller',['koefte','bulgur','salatblatt']]]],
 ['linsensuppe','Linsensuppe',2,2,6,'bowl:#e08a3a:#f6e04a',[['c','zwiebel','fein'],['c','karotte','wuerfel'],['b',['linsen','zwiebel','karotte','bruehe'],'soup','suppe'],['t','schale',['suppe','zitrone','paprikapulver']]]],
 ['adana','Adana Kebab',2,2,12,'skewer:#9a4028',[['c','chili','fein'],['m',['lammhack','chili','gewuerz'],'adana'],['t','spiess',['spiess','adana'],'adana'],['r','adana'],['t','teller',['adana','pita','salat','tomate']]]],
 ['iskender','Iskender Kebab',3,2,13,'plate:#a8642e,#c8301e,#fbfbf6',[['p','doener'],['c','pita','wuerfel'],['o','pita','bake'],['t','teller',['pita','doener','tomsauce','butter','joghurt']]]],
 ['boerek','Sigara Börek',3,2,8,'plate:#f2d08a,#f2d08a,#8fd04e',[['c','petersilie','fein'],['t','yufka',['yufka','feta','petersilie'],'boerek',{r:1}],['x','boerek']]],
 ['manti','Mantı',3,3,12,'plate:#f6e6c0,#fbfbf6,#c8301a',[['d','manti'],['t','t_manti',['hack','zwiebel'],'manti',{f:1}],['b',['manti'],'pasta'],['t','teller',['manti','joghurt','butter','paprikapulver']]]],
 ['baklava','Baklava',3,3,7,'plate:#d8a03a,#b8803a',[['t','yufka',['yufka','butter','nuesse','yufka','butter','nuesse'],'baklava'],['o','baklava','bake'],['t','teller',['baklava','sirup']]]],
 ['imam','Imam Bayıldı',4,3,14,'plate:#4a2350,#e5392f,#efe0b8',[['c','aubergine','laengs'],['c','zwiebel','ringe'],['c','tomate','wuerfel'],['s',['zwiebel','tomate','knoblauch'],'fuellung'],['t','aubergine',['aubergine','fuellung','petersilie'],'imam'],['o','imam','bake']]],
 ['huenkar','Hünkâr Beğendi',4,4,19,'plate:#f2e8d0,#7a3428,#e5392f',[['o','aubergine','bake'],['m',['aubergine','milch','kaese'],'pueree'],['c','lamm','wuerfel'],['b',['lamm','tomate','zwiebel'],'eintopf','lamm'],['t','teller',['pueree','lamm']]]]
],
gr:[
 ['gyrospita','Gyros Pita',1,1,7,'wrap:#e8c07a',[['p','gyros'],['c','tomate','wuerfel'],['c','zwiebel','ringe'],['m',['joghurt','gurke','knoblauch'],'tzatziki'],['t','pita',['pita','gyros','tomate','zwiebel','tzatziki'],'gyrospita',{r:1}]]],
 ['souvlaki','Souvlaki-Spieße',1,1,8,'skewer:#d9a07a',[['c','schwein','wuerfel'],['t','spiess',['spiess','schwein','schwein'],'souvlaki'],['r','souvlaki'],['t','teller',['souvlaki','pita','tzatziki']]]],
 ['bauernsalat','Griechischer Bauernsalat',1,1,7,'bowl:#e5392f:#9fd36a,#fbf8f0,#3a3a2a',[['c','tomate','grob'],['c','gurke','grob'],['c','rzwiebel','ringe'],['c','feta','wuerfel'],['t','schale',['tomate','gurke','rzwiebel','oliven','feta','oel']]]],
 ['tzatzikibrot','Tzatziki mit Brot',1,1,5,'bowl:#f2f6ea:#e8c07a',[['g','gurke'],['c','knoblauch','fein'],['m',['joghurt','gurke','knoblauch','oel'],'tzatziki'],['o','pita','bake'],['t','teller',['tzatziki','pita','oliven']]]],
 ['loukoumades','Loukoumades',1,1,5,'bowl:#d8963a:#e8a81e',[['m',['mehl','zucker','milch'],'teig'],['x','teig','baellchen'],['t','schale',['baellchen','honig','zimt']]]],
 ['spanakopita','Spanakopita',2,1,7,'plate:#f2d08a,#2f6a24',[['c','feta','wuerfel'],['t','yufka',['yufka','spinat','feta'],'spanakopita',{f:1}],['o','spanakopita','bake']]],
 ['gyrosteller','Gyros-Teller',2,2,11,'plate:#b06a30,#f3d47c,#f2f6ea',[['p','gyros'],['c','kartoffel','stifte'],['x','kartoffel','pommes'],['m',['joghurt','gurke','knoblauch'],'tzatziki'],['t','teller',['gyros','pommes','tzatziki','zwiebel']]]],
 ['kalamaria','Kalamaria',2,2,11,'plate:#f2d08a,#f6e04a,#fbf6dc',[['c','tintenfisch','ringe'],['k','tintenfisch',['mehl']],['x','tintenfisch','kalamari'],['c','zitrone','laengs'],['t','teller',['kalamari','zitrone','aioli']]]],
 ['bifteki','Bifteki',2,2,11,'plate:#8a4a2a,#fbf8f0,#f3d47c',[['c','zwiebel','fein'],['m',['hack','feta','zwiebel'],'bifteki'],['r','bifteki'],['t','teller',['bifteki','tzatziki','tomate']]]],
 ['fava','Fava',2,2,6,'bowl:#f2d25a:#b9578f,#6a7a3a',[['c','rzwiebel','fein'],['b',['fava','zwiebel','bruehe'],'eintopf','fava'],['t','schale',['fava','oel','rzwiebel','kapern']]]],
 ['gemista','Gemista',3,2,11,'plate:#e23b2e,#e5392f,#fbfaf4',[['c','paprika','laengs'],['b',['reis'],'rice'],['s',['hack','reis','tomsauce'],'fuellung'],['t','paprika',['paprika','fuellung','kaese'],'gemista'],['o','gemista','bake']]],
 ['moussaka','Moussaka',3,3,14,'dish:#e0c088',[['c','aubergine','scheiben'],['f','aubergine'],['c','zwiebel','fein'],['s',['hack','zwiebel','tomsauce'],'ragu'],['t','auflauf',['aubergine','ragu','aubergine','bechamel'],'moussaka'],['o','moussaka','bake']]],
 ['pastitsio','Pastitsio',3,3,13,'dish:#f0d090',[['b',['makkaroni'],'pasta'],['s',['hack','tomsauce','zimt'],'ragu'],['t','auflauf',['makkaroni','ragu','bechamel','kaese'],'pastitsio'],['o','pastitsio','bake']]],
 ['dorade','Dorade vom Grill',4,3,21,'plate:#c8ccd0,#f6e04a,#4fae34',[['c','zitrone','scheiben'],['r','dorade'],['t','teller',['dorade','zitrone','oel','kraeuter']]]],
 ['kleftiko','Lamm Kleftiko',4,4,22,'plate:#7a3428,#f3d47c,#f6e04a',[['c','lamm','grob'],['c','kartoffel','grob'],['c','knoblauch','fein'],['t','paket',['lamm','kartoffel','knoblauch','zitrone'],'kleftiko'],['o','kleftiko','bake']]]
],
cn:[
 ['friedrice','Gebratener Reis',1,1,7,'bowl:#f6e6b0:#f08a24,#7ac04a,#ffe48a',[['c','karotte','wuerfel'],['c','fzwiebel','ringe'],['b',['reis'],'rice'],['w',['reis','ei','karotte','erbsen','soja','fzwiebel'],'friedrice']]],
 ['chowmein','Gebratene Nudeln',1,1,7,'K:chinese',[['c','paprika','streifen'],['c','kohl','streifen'],['b',['mienudel'],'pasta'],['w',['mienudel','paprika','kohl','soja'],'nudeln']]],
 ['fruehlingsrolle','Frühlingsrollen',1,1,5,'plate:#e0a848,#e0a848,#e8501e',[['c','kohl','julienne'],['c','karotte','julienne'],['t','teigblatt',['teigblatt','kohl','karotte','glasnudel'],'rolle',{r:1}],['x','rolle']]],
 ['suesssauer','Huhn süß-sauer',1,1,9,'plate:#fbfaf4,#e8501e,#f8d84a',[['c','huhn','wuerfel'],['k','huhn',['staerke','ei_v']],['x','huhn'],['c','paprika','wuerfel'],['c','ananas','wuerfel'],['w',['huhn','paprika','ananas','suesssauer'],'huhn'],['b',['reis'],'rice'],['t','teller',['reis','huhn']]]],
 ['kungpao','Kung-Pao-Huhn',2,1,10,'plate:#fbfaf4,#c8783a,#c8904a',[['c','huhn','wuerfel'],['c','chili','ringe'],['w',['huhn','chili','erdnuss','soja'],'huhn'],['b',['reis'],'rice'],['t','teller',['reis','huhn','fzwiebel']]]],
 ['wantan','Wan-Tan-Suppe',2,1,7,'bowl:#e0c890:#f6e8c0,#7fc850',[['c','fzwiebel','ringe'],['m',['hack','ingwer','fzwiebel'],'fuellung'],['t','wanblatt',['wanblatt','fuellung'],'wantan',{f:1}],['b',['wantan','bruehe'],'soup','suppe'],['t','schale',['suppe','fzwiebel']]]],
 ['dimsum','Har Gow (Dim Sum)',2,2,9,'K:dim-sum',[['d','dimsum'],['t','t_dimsum',['garnelen'],'dimsum',{f:1}],['b',['dimsum'],'steam']]],
 ['chopsuey','Chop Suey',2,2,9,'plate:#fbfaf4,#f08a24,#c8a882',[['c','karotte','scheiben'],['c','paprika','streifen'],['c','pilz','scheiben'],['w',['karotte','paprika','pilz','sprossen','soja'],'gemuese'],['b',['reis'],'rice'],['t','teller',['reis','gemuese']]]],
 ['rindbrokkoli','Rind mit Brokkoli',2,2,11,'plate:#fbfaf4,#8a3a2a,#4f9e34',[['c','rind','streifen'],['c','brokkoli','grob'],['w',['rind','brokkoli','austern'],'rind'],['b',['reis'],'rice'],['t','teller',['reis','rind']]]],
 ['scharfsauer','Scharf-saure Suppe',2,2,7,'bowl:#a8501e:#f6f0dc,#c8a882',[['c','tofu','streifen'],['c','pilz','streifen'],['b',['bruehe','tofu','pilz','essig','chili','ei'],'soup','suppe']]],
 ['dandan','Dan-Dan-Nudeln',3,2,10,'bowl:#c8401e:#f6d06a,#9a4a3a',[['c','fzwiebel','ringe'],['b',['mienudel'],'pasta'],['s',['hack','chilisosse','sesam'],'hack'],['t','schale',['mienudel','hack','fzwiebel']]]],
 ['baozi','Baozi',3,2,8,'plate:#fbf8f2,#fbf8f2',[['d','bao'],['c','schwein','fein'],['t','t_bao',['schwein','hoisin'],'bao',{f:1}],['b',['bao'],'steam']]],
 ['mapotofu','Mapo Tofu',3,2,10,'bowl:#c8301e:#f6f0dc,#7fc850',[['c','tofu','wuerfel'],['c','fzwiebel','ringe'],['w',['hack','tofu','chilisosse','fzwiebel'],'mapo'],['b',['reis'],'rice'],['t','schale',['reis','mapo']]]],
 ['charsiu','Char Siu',3,3,15,'plate:#c8401e,#fbfaf4,#7fc850',[['o','schwein','bake','schwein_g'],['c','schwein_g','scheiben'],['b',['reis'],'rice'],['t','teller',['reis','schwein_g','hoisin','fzwiebel']]]],
 ['pekingente','Peking-Ente',4,4,28,'plate:#9a4a20,#f8ecd0,#9fd36a',[['o','ente','bake','ente_g'],['c','ente_g','scheiben'],['c','gurke','julienne'],['c','fzwiebel','julienne'],['t','pfannkuchen',['pfannkuchen','hoisin','ente_g','gurke','fzwiebel'],'ente',{r:1}]]]
],
jp:[
 ['makilachs','Maki Lachs',1,1,8,'K:maki-salmon',[['b',['sushireis'],'rice'],['c','lachs','streifen'],['t','nori',['nori','sushireis','lachs'],'maki',{r:1}],['c','maki','scheiben']]],
 ['makigurke','Maki Gurke',1,1,7,'K:maki-vegetable',[['b',['sushireis'],'rice'],['c','gurke','streifen'],['t','nori',['nori','sushireis','gurke'],'maki',{r:1}],['c','maki','scheiben']]],
 ['nigirilachs','Nigiri Lachs',1,1,9,'K:sushi-salmon',[['b',['sushireis'],'rice'],['c','lachs','scheiben'],['t','reis',['sushireis','wasabi','lachs'],'nigiri']]],
 ['onigiri','Onigiri',1,1,5,'K:rice-ball',[['b',['reis'],'rice'],['t','reis',['reis','umeboshi','nori'],'onigiri']]],
 ['misosuppe','Miso-Suppe',1,1,5,'bowl:#c8984a:#f6f0dc,#2a5a2a',[['c','tofu','wuerfel'],['c','fzwiebel','ringe'],['b',['dashi','miso','tofu','wakame','fzwiebel'],'soup','suppe']]],
 ['california','California Roll',2,1,10,'K:maki-roe',[['b',['sushireis'],'rice'],['c','avocado','streifen'],['c','gurke','streifen'],['c','krebs','streifen'],['t','nori',['nori','sushireis','avocado','gurke','krebs','sesam'],'maki',{r:1}],['c','maki','scheiben']]],
 ['tamagonigiri','Tamago Nigiri',2,1,8,'K:sushi-egg',[['m',['ei','zucker','dashi'],'eimasse'],['f','eimasse','tamago'],['c','tamago','streifen'],['b',['sushireis'],'rice'],['t','reis',['sushireis','tamago','nori'],'nigiri']]],
 ['yakitori','Yakitori',2,1,8,'K:skewer',[['c','huhn','wuerfel'],['c','fzwiebel','grob'],['t','spiess',['spiess','huhn','fzwiebel','huhn'],'yakitori'],['r','yakitori'],['t','teller',['yakitori','tare']]]],
 ['gyoza','Gyoza',2,2,8,'plate:#e8c890,#e8c890,#3a2414',[['c','kohl','fein'],['m',['hack','kohl','ingwer'],'fuellung'],['t','wanblatt',['wanblatt','fuellung'],'gyoza',{f:1}],['f','gyoza'],['t','teller',['gyoza','soja']]]],
 ['udon','Udon-Suppe',2,2,10,'bowl:#e0c890:#fbf2d8,#7fc850',[['c','fzwiebel','ringe'],['b',['udon','dashi','soja'],'soup','udon'],['t','schale',['udon','fzwiebel','tempurateig']]]],
 ['ramen','Shoyu Ramen',3,2,12,'bowl:#c8904a:#f2d47a,#c07a4a,#fbf6ea',[['o','chashu','bake'],['c','chashu','scheiben'],['b',['ei'],'boil','ei_g'],['c','ei_g','laengs'],['c','fzwiebel','ringe'],['b',['ramen','bruehe','soja'],'soup','ramen'],['t','schale',['ramen','chashu','ei_g','nori','fzwiebel']]]],
 ['tempura','Tempura',3,2,11,'plate:#f2e0b0,#f2e0b0,#3a2414',[['c','aubergine','scheiben'],['k','garnelen',['tempurateig']],['x','garnelen','tempura'],['t','teller',['tempura','aubergine','soja']]]],
 ['tonkatsu','Tonkatsu',3,2,12,'plate:#d8963a,#e2efc4,#fbfaf4',[['k','schnitzel',['mehl','ei_v','panko']],['x','schnitzel','tonkatsu'],['c','tonkatsu','streifen'],['c','kohl','julienne'],['t','teller',['tonkatsu','kohl','reis','tare']]]],
 ['teriyaki','Teriyaki-Lachs',3,3,16,'plate:#c86a3a,#fbfaf4,#7fc850',[['f','lachs'],['b',['reis'],'rice'],['s',['lachs','teriyaki'],'lachs'],['t','teller',['reis','lachs','sesam','fzwiebel']]]],
 ['sashimi','Sashimi-Platte',4,3,22,'plate:#ff8a5a,#d8333a,#f8f6f0',[['c','lachs','scheiben'],['c','thun','scheiben'],['c','rettich','julienne'],['t','brett',['rettich','lachs','thun','wasabi','gari'],'sashimi']]],
 ['omakase','Omakase Nigiri',4,4,30,'plate:#d8333a,#ff8a5a,#ffd84a',[['b',['sushireis'],'rice'],['c','thun','scheiben'],['c','lachs','scheiben'],['t','reis',['sushireis','wasabi','thun','lachs','gari'],'omakase']]]
],
in:[
 ['butterchicken','Butter Chicken',1,1,10,'plate:#fbfaf4,#e8702a',[['c','huhn','wuerfel'],['s',['huhn','butter','gewuerz'],'huhn'],['b',['huhn','tomsauce','sahne'],'curry','curry'],['t','teller',['reis','curry','koriander']]]],
 ['samosa','Samosas',1,1,5,'plate:#e0a848,#e0a848,#9ac05a',[['c','kartoffel','wuerfel'],['s',['kartoffel','erbsen','gewuerz'],'fuellung'],['t','teigblatt',['teigblatt','fuellung'],'samosa',{f:1}],['x','samosa']]],
 ['naan','Knoblauch-Naan',1,1,4,'flat:#e8c07a:#fbe48a,#3a9a2a',[['c','knoblauch','fein'],['d','naan'],['o','t_naan','tandoor','naan'],['t','naan',['butter','knoblauch','koriander'],'naan']]],
 ['chana','Chana Masala',1,1,8,'bowl:#d8902a:#e8c87a,#3f9a2a',[['c','zwiebel','fein'],['c','tomate','wuerfel'],['b',['kichererbsen','zwiebel','tomate','gewuerz'],'curry','chana'],['t','schale',['chana','koriander']]]],
 ['dal','Dal Tadka',1,1,7,'bowl:#f2b81a:#d88a3a',[['c','zwiebel','fein'],['c','knoblauch','fein'],['b',['linsen','zwiebel','kurkuma'],'curry','dal'],['s',['ghee','knoblauch','gewuerz'],'tadka'],['t','schale',['dal','tadka','koriander']]]],
 ['tikka','Chicken Tikka',2,1,10,'skewer:#d8501e',[['c','huhn','wuerfel'],['c','paprika','wuerfel'],['m',['joghurt','tikka'],'marinade'],['t','spiess',['spiess','huhn','marinade','paprika','huhn'],'tikka'],['o','tikka','tandoor'],['t','teller',['tikka','zitrone','raita']]]],
 ['bhaji','Onion Bhaji',2,1,6,'plate:#d8963a,#d8963a,#f2f8ea',[['c','zwiebel','streifen'],['k','zwiebel',['kmehl']],['x','zwiebel','bhaji'],['t','teller',['bhaji','raita']]]],
 ['palak','Palak Paneer',2,2,10,'bowl:#2f6a24:#fbf6e8',[['c','paneer','wuerfel'],['f','paneer'],['b',['spinat','sahne','gewuerz','paneer'],'curry','palak'],['t','schale',['palak','sahne']]]],
 ['vindaloo','Vindaloo',2,2,11,'plate:#fbfaf4,#a8281a',[['c','schwein','wuerfel'],['c','kartoffel','wuerfel'],['b',['schwein','vindaloo','kartoffel'],'curry','curry'],['t','teller',['reis','curry']]]],
 ['roganjosh','Rogan Josh',3,2,13,'plate:#fbfaf4,#8a2a1a',[['c','lamm','wuerfel'],['c','zwiebel','fein'],['s',['lamm','zwiebel','gewuerz'],'lamm'],['b',['lamm','joghurt','chili'],'curry','curry'],['t','teller',['reis','curry','koriander']]]],
 ['dosa','Masala Dosa',3,2,9,'plate:#e8c07a,#f2c84a,#fbfbf6',[['m',['mehl','linsen','wasser'],'teig'],['f','teig','dosa'],['c','kartoffel','wuerfel'],['s',['kartoffel','gewuerz','kurkuma'],'masala'],['t','dosa',['dosa','masala'],'dosa',{r:1}]]],
 ['gulabjamun','Gulab Jamun',3,2,6,'bowl:#8a3a14:#e8a81e',[['m',['milch','mehl','ghee'],'teig'],['x','teig','baellchen'],['t','schale',['baellchen','sirup']]]],
 ['biryani','Lamm-Biryani',3,3,14,'bowl:#f2c84a:#7a3428,#a8642a',[['c','zwiebel','streifen'],['s',['zwiebel'],'roestzwiebel'],['c','lamm','wuerfel'],['b',['reis','lamm','gewuerz','safran'],'rice','biryani'],['t','schale',['biryani','roestzwiebel','koriander']]]],
 ['tandoori','Tandoori Huhn',3,3,15,'plate:#d8301e,#f6e04a,#9fd36a',[['m',['joghurt','tandoori'],'marinade'],['t','huhnkeule',['marinade'],'huhnkeule'],['o','huhnkeule','tandoor'],['c','zitrone','laengs'],['t','teller',['huhnkeule','zitrone','rzwiebel']]]],
 ['malaikofta','Malai Kofta',4,3,14,'plate:#f2c88a,#d8963a',[['m',['paneer','kartoffel_g'],'kofta'],['x','kofta'],['b',['sahne','tomate','nuesse'],'curry','sosse'],['t','teller',['kofta','sosse','koriander']]]],
 ['thali','Thali',4,4,22,'plate:#f2b81a,#fbfaf4,#2f6a24,#e8c07a',[['b',['linsen','kurkuma'],'curry','dal'],['d','naan'],['o','t_naan','tandoor','naan'],['s',['spinat','paneer','gewuerz'],'gemuese'],['t','teller',['reis','dal','gemuese','naan','raita']]]]
],
th:[
 ['padthai','Pad Thai',1,1,10,'plate:#f8e0b0,#ff9a7a,#c8904a',[['c','fzwiebel','ringe'],['b',['reisnudel'],'pasta'],['w',['reisnudel','garnelen','ei','tamarind','sprossen'],'padthai'],['t','teller',['padthai','erdnuss','limette','fzwiebel']]]],
 ['gruenescurry','Grünes Curry',1,1,10,'bowl:#c8e0a0:#e8c49a,#d9c79a',[['c','huhn','streifen'],['c','aubergine','wuerfel'],['b',['kokos','curryg','huhn','aubergine','basilikum'],'curry','curry'],['t','teller',['reis','curry']]]],
 ['satay','Satay-Spieße',1,1,8,'skewer:#d8a050',[['c','huhn','streifen'],['t','spiess',['spiess','huhn','huhn'],'satay'],['r','satay'],['m',['erdnuss','kokos','curryr'],'erdnusssosse'],['t','teller',['satay','erdnusssosse','gurke']]]],
 ['somtam','Som Tam',1,1,7,'plate:#d8ec9a,#e5392f,#c8904a',[['c','papaya','julienne'],['c','tomate','laengs'],['m',['chili','knoblauch','limette','fischsosse','papaya'],'somtam'],['t','teller',['somtam','tomate','erdnuss']]]],
 ['khaopad','Khao Pad',1,1,8,'plate:#f6e6b0,#9fd36a,#9fdc4a',[['b',['reis'],'rice'],['c','zwiebel','wuerfel'],['w',['reis','ei','zwiebel','fischsosse'],'khaopad'],['c','gurke','scheiben'],['t','teller',['khaopad','gurke','limette']]]],
 ['mangosticky','Mango Sticky Rice',2,1,6,'plate:#fbf8f0,#ffb12e,#f8f6ee',[['b',['klebreis'],'steam'],['c','mango','scheiben'],['t','teller',['klebreis','mango','kokos','sesam']]]],
 ['tomyum','Tom Yum Goong',2,1,9,'bowl:#e8602a:#ff9a7a,#c8a882',[['c','zitronengras','grob'],['c','pilz','scheiben'],['b',['bruehe','garnelen','zitronengras','pilz','chili','limette'],'soup','suppe']]],
 ['krapow','Pad Krapow',2,1,9,'plate:#fbfaf4,#9a4a3a,#ffe48a',[['c','chili','ringe'],['w',['huhnhack','chili','basilikum','soja'],'krapow'],['f','ei','spiegelei'],['b',['reis'],'rice'],['t','teller',['reis','krapow','spiegelei']]]],
 ['frischrollen','Frische Frühlingsrollen',2,1,7,'plate:#f6f6f0,#ff9a7a,#5fc46a',[['c','karotte','julienne'],['c','salat','julienne'],['t','reispapier',['reispapier','salat','karotte','garnelen','minze'],'rolle',{r:1}]]],
 ['tomkha','Tom Kha Gai',2,2,9,'bowl:#f8f0dc:#e8c49a,#c8a882',[['c','huhn','streifen'],['c','pilz','scheiben'],['b',['kokos','huhn','galgant','pilz','limette'],'soup','suppe']]],
 ['padseeew','Pad See Ew',2,2,10,'plate:#c8a070,#4f9e34,#ffe48a',[['c','brokkoli','grob'],['b',['breitnudel'],'pasta'],['w',['breitnudel','brokkoli','ei','soja'],'nudeln']]],
 ['massaman','Massaman Curry',3,2,12,'bowl:#c8783a:#8a3a2a,#f3d47c',[['c','rind','wuerfel'],['c','kartoffel','wuerfel'],['b',['kokos','massaman','rind','kartoffel','erdnuss'],'curry','curry'],['b',['reis'],'rice'],['t','teller',['reis','curry']]]],
 ['larb','Larb Gai',3,2,10,'plate:#e0b49a,#7ac83a,#b9578f',[['c','rzwiebel','fein'],['c','minze','hacken'],['s',['huhnhack','fischsosse','limette'],'larb'],['t','teller',['salatblatt','larb','roestreis','minze','rzwiebel']]]],
 ['rotesente','Rotes Curry mit Ente',4,3,18,'bowl:#d8602a:#9a4a20,#f8d84a',[['o','ente','bake','ente_g'],['c','ente_g','scheiben'],['c','ananas','wuerfel'],['b',['kokos','curryr','ananas','ente_g'],'curry','curry'],['t','teller',['reis','curry','basilikum']]]],
 ['plapao','Pla Pao (Salzkrusten-Fisch)',4,4,20,'plate:#f2f2ea,#9fdc4a,#d6e88a',[['c','zitronengras','grob'],['t','fisch',['zitronengras','limette','zucker'],'fisch'],['r','fisch'],['t','teller',['fisch','limette','salsa']]]]
],
vn:[
 ['phobo','Phở Bò',1,1,10,'bowl:#d8b060:#fbf8ee,#c9564a,#4fae34',[['c','rind','scheiben'],['c','fzwiebel','ringe'],['b',['reisnudel'],'pasta'],['b',['bruehe','gewuerz'],'soup','bruehe'],['t','schale',['reisnudel','rind','bruehe','sprossen','kraeuter','limette']]]],
 ['banhmi','Bánh Mì',1,1,8,'K:sub',[['c','karotte','julienne'],['c','gurke','streifen'],['c','koriander','hacken'],['f','schwein'],['o','baguette','bake'],['t','baguette',['baguette','pate','schwein','karotte','gurke','koriander','chili'],'banhmi']]],
 ['goicuon','Gỏi Cuốn (Sommerrollen)',1,1,7,'plate:#f6f6f0,#ff9a7a,#e0a04a',[['c','salat','julienne'],['b',['reisnudel'],'pasta'],['m',['erdnuss','hoisin'],'dip'],['t','reispapier',['reispapier','salat','reisnudel','garnelen','minze'],'rolle',{r:1}]]],
 ['chagio','Chả Giò',1,1,6,'plate:#c87a2a,#c87a2a,#a8642a',[['c','karotte','julienne'],['m',['hack','karotte','glasnudel'],'fuellung'],['t','reispapier',['reispapier','fuellung'],'rolle',{r:1}],['x','rolle']]],
 ['phoga','Phở Gà',2,1,9,'bowl:#e8c890:#fbf8ee,#e8c49a,#4fae34',[['c','huhn','streifen'],['b',['reisnudel'],'pasta'],['b',['bruehe','huhn','ingwer'],'soup','bruehe'],['t','schale',['reisnudel','bruehe','kraeuter','limette']]]],
 ['gangnuong','Gà Nướng',2,1,9,'plate:#c87a2a,#fbfaf4,#9fd36a',[['m',['zitronengras','honig','fischsosse'],'marinade'],['t','huhnkeule',['marinade'],'huhnkeule'],['r','huhnkeule'],['t','teller',['huhnkeule','reis','gurke']]]],
 ['buncha','Bún Chả',2,1,10,'bowl:#d8a070:#8a4a2a,#fbf8ee',[['c','knoblauch','fein'],['m',['hack','fischsosse','knoblauch'],'patty'],['r','patty'],['b',['reisnudel'],'pasta'],['t','schale',['reisnudel','patty','kraeuter','fischsosse']]]],
 ['che','Chè Ba Màu',2,1,5,'glass:#e8a8c8',[['b',['bohnen','kokos','zucker'],'eintopf','che'],['t','glas',['che','kokos']]]],
 ['comtam','Cơm Tấm',2,2,10,'plate:#fbf8f0,#c07a4a,#ffe48a',[['r','kotelett'],['b',['bruchreis'],'rice'],['f','ei','spiegelei'],['t','teller',['bruchreis','kotelett','spiegelei','gurke']]]],
 ['bunbohue','Bún Bò Huế',3,2,11,'bowl:#d8501e:#fbf8ee,#8a3a2a',[['c','rind','scheiben'],['c','zitronengras','grob'],['b',['reisnudel'],'pasta'],['b',['bruehe','zitronengras','chili','rind'],'soup','bruehe'],['t','schale',['reisnudel','bruehe','kraeuter']]]],
 ['banhxeo','Bánh Xèo',3,2,10,'plate:#f2c83a,#ff9a7a,#f2f2d8',[['m',['mehl','kokos','kurkuma'],'teig'],['f','teig','crepe'],['s',['garnelen','zwiebel'],'garnelen'],['t','crepe',['crepe','garnelen','sprossen'],'xeo',{f:1}]]],
 ['banhbao','Bánh Bao',3,2,7,'plate:#fbf8f2,#fbf8f2',[['d','bao'],['m',['hack','pilz','ei_g'],'fuellung'],['t','t_bao',['fuellung'],'bao',{f:1}],['b',['bao'],'steam']]],
 ['boluclac','Bò Lúc Lắc',3,3,16,'plate:#8a3a2a,#e5392f,#8fd04e',[['c','rind','wuerfel'],['c','zwiebel','grob'],['w',['rind','zwiebel','soja','butter'],'rind'],['c','tomate','scheiben'],['t','teller',['salatblatt','tomate','rind','reis']]]],
 ['cakho','Cá Kho Tộ',4,3,15,'bowl:#8a4a1e:#c8ccd0',[['c','fisch','grob'],['b',['fisch','karamell','fischsosse'],'eintopf','fisch'],['b',['reis'],'rice'],['t','teller',['reis','fisch','fzwiebel']]]],
 ['bokho','Bò Kho',4,4,18,'bowl:#c8501e:#8a3a2a,#f08a24',[['c','rind','wuerfel'],['c','karotte','grob'],['c','zitronengras','grob'],['b',['rind','karotte','zitronengras','bruehe'],'eintopf','bokho'],['o','baguette','bake'],['t','teller',['bokho','baguette','kraeuter']]]]
],
de:[
 ['currywurst','Currywurst',1,1,6,'plate:#8a3a1e,#b8401e,#e8a81e',[['r','wurst','wurst_g'],['c','wurst_g','scheiben'],['t','schale',['wurst_g','currysosse','currypulver']]]],
 ['bratwurst','Bratwurst im Brötchen',1,1,5,'K:hot-dog',[['r','bratwurst'],['t','semmel',['semmel','bratwurst','senf'],'bratwurst']]],
 ['pommesrw','Pommes rot-weiß',1,1,4,'K:fries',[['c','kartoffel','stifte'],['x','kartoffel','pommes'],['t','schale',['pommes','ketchup','mayo']]]],
 ['kaesekrainer','Käsekrainer',1,1,6,'plate:#c87a4a,#e8b81a,#fbfbf2',[['r','kaesekrainer'],['c','brot','scheiben'],['t','teller',['kaesekrainer','senf','kren','brot']]]],
 ['leberkaese','Leberkässemmel',1,1,5,'K:sandwich',[['o','leberkaese','bake'],['c','leberkaese','scheiben'],['t','semmel',['semmel','leberkaese','senf','semmel'],'semmel']]],
 ['flammkuchen','Flammkuchen',2,1,8,'flat:#f6e6c8:#fbfaf2,#d0604a',[['c','zwiebel','ringe'],['c','speck','streifen'],['d','flamm'],['t','t_flamm',['sauerrahm','zwiebel','speck'],'flammkuchen'],['o','flammkuchen','pizza']]],
 ['puffer','Kartoffelpuffer',2,1,6,'plate:#d8a050,#f2dc8a',[['g','kartoffel'],['c','zwiebel','fein'],['m',['kartoffel','ei','zwiebel','mehl'],'teig'],['f','teig','puffer'],['t','teller',['puffer','apfelmus']]]],
 ['schnitzel','Wiener Schnitzel',2,2,14,'plate:#e0a850,#f1d98e,#f6e04a',[['k','schnitzel',['mehl','ei_v','broesel']],['f','schnitzel'],['b',['kartoffel'],'boil','kartoffel_g'],['c','kartoffel_g','scheiben'],['c','zitrone','scheiben'],['t','teller',['schnitzel','kartoffel_g','zitrone','preisel']]]],
 ['kaesespaetzle','Käsespätzle',2,2,10,'dish:#f8d86a',[['m',['mehl','ei','wasser'],'teig'],['b',['spaetzle'],'pasta'],['c','zwiebel','ringe'],['s',['zwiebel','butter'],'roestzwiebel'],['g','kaese'],['t','auflauf',['spaetzle','kaese','roestzwiebel'],'spaetzle']]],
 ['kaiserschmarrn','Kaiserschmarrn',2,2,8,'plate:#f0c060,#ffffff,#4a1a2a',[['m',['mehl','ei','milch','zucker'],'teig'],['f','teig','schmarrn'],['c','schmarrn','grob'],['t','teller',['schmarrn','staubzucker','roester']]]],
 ['gulasch','Rindsgulasch',3,2,12,'bowl:#8a2a14:#8a3a2a,#f2e2b0',[['c','zwiebel','fein'],['c','rind','wuerfel'],['s',['zwiebel','paprikapulver'],'zwiebel'],['b',['rind','zwiebel','bruehe'],'eintopf','gulasch'],['t','teller',['gulasch','knoedel']]]],
 ['strudel','Apfelstrudel',3,2,7,'plate:#e8c070,#fbfbf6',[['c','apfel','scheiben'],['d','strudel'],['t','t_strudel',['apfel','rosinen','zimt','zucker'],'strudel',{r:1}],['o','strudel','bake']]],
 ['schweinsbraten','Schweinsbraten mit Knödel',3,3,16,'plate:#b06a3a,#f2e2b0,#e8e0a8',[['o','braten','bake'],['c','braten','scheiben'],['b',['knoedel'],'boil'],['t','teller',['braten','knoedel','kraut','bruehe']]]],
 ['tafelspitz','Tafelspitz',4,3,20,'plate:#b08060,#fbfbf2,#f1d98e',[['b',['tafelspitz','karotte','sellerie','bruehe'],'eintopf','tafelspitz'],['c','tafelspitz','scheiben'],['g','apfel'],['m',['apfel','kren'],'apfelkren'],['t','teller',['tafelspitz','apfelkren','kartoffel_g','schnittlauch']]]],
 ['roulade','Rinderroulade',4,4,22,'plate:#9a4a2a,#5a1a1a,#f2e2b0',[['c','gurke','streifen'],['c','zwiebel','fein'],['t','rind',['senf','speck','gurke','zwiebel'],'roulade',{r:1}],['f','roulade'],['b',['roulade','rotwein','bruehe'],'eintopf','roulade'],['t','teller',['roulade','rotwein','knoedel']]]]
]};
ING.schnittlauch={n:'Schnittlauch',c:'#3fa02a'};ING.apfelkren={n:'Apfelkren',c:'#f8f0d0'};ING.pueree={n:'Auberginenpüree',c:'#f2e8d0'};
ING.coleslaw={n:'Coleslaw',c:'#f2f2d8'};ING.erdnusssosse={n:'Erdnusssoße',c:'#c8904a'};ING.dip={n:'Erdnuss-Dip',c:'#a8642a'};
ING.tadka={n:'Tadka',c:'#f2a81e'};ING.ragu={n:'Ragù',c:'#a8301e'};ING.teig={n:'Teig',c:'#f8e8c0'};

/* Basen fürs Belegen: Form im 3D */
const BASES={
  t_pizza:'disc',t_lahm:'disc',t_pide:'oval',t_flamm:'oval',t_pie:'pie',t_strudel:'sheet',t_manti:'disc',t_dimsum:'disc',t_bao:'disc',naan:'oval',
  tortilla:'disc',lavash:'disc',pita:'oval',yufka:'sheet',teigblatt:'sheet',reispapier:'disc',wanblatt:'sheet',pfannkuchen:'disc',
  dosa:'disc',crepe:'disc',maisblatt:'leaf',nori:'nori',reis:'nigiri',bun:'bun',semmel:'bun',toast:'toast',hotdogbun:'long',baguette:'long',
  teller:'plate',schale:'bowl',auflauf:'dish',spiess:'stick',brett:'board',glas:'glass',paket:'paper',
  kalb:'slab',rind:'slab',fisch:'fish',huhnkeule:'leg',aubergine:'halfveg',paprika:'halfveg',salatblatt:'leaf'
};

/* ---------- Gerichte aufbereiten ---------- */
const STEPDEF={
  c:{st:'board',v:'SCHNEIDEN'},g:{st:'board',v:'REIBEN'},m:{st:'mix',v:'MÖRSERN'},d:{st:'dough',v:'AUSROLLEN'},
  t:{st:'assemble',v:'BELEGEN'},k:{st:'assemble',v:'PANIEREN'},b:{st:'pot',v:'KOCHEN'},s:{st:'pan',v:'SCHWENKEN'},
  f:{st:'pan',v:'BRATEN'},w:{st:'wok',v:'WOK'},r:{st:'grill',v:'GRILLEN'},x:{st:'fryer',v:'FRITTIEREN'},
  o:{st:'oven',v:'BACKEN'},p:{st:'spit',v:'VOM SPIESS'},z:{st:'drinks',v:'GETRÄNK'}
};
const POTV={soup:'SUPPE KOCHEN',curry:'CURRY KÖCHELN',eintopf:'SCHMOREN',pasta:'NUDELN KOCHEN',rice:'REIS KOCHEN',risotto:'RISOTTO RÜHREN',steam:'DÄMPFEN',boil:'KOCHEN'};
function ingN(id){if(ING[id])return ING[id].n;if(DRINK[id])return DRINK[id].n;return id.charAt(0).toUpperCase()+id.slice(1)}
function ingC(id){if(ING[id])return ING[id].c;let h=0;for(const ch of id)h=(h*31+ch.charCodeAt(0))>>>0;return'hsl('+(h%360)+',55%,55%)'}
const DISHES={},DISH_LIST=[];
for(const cu in DISH_RAW)for(const r of DISH_RAW[cu]){
  const [id,n,lvl,loc,price,look,raw]=r;const steps=[];
  raw.forEach((s,i)=>{
    const t=s[0],o={t,i,st:STEPDEF[t].st};let inp=[],out;
    if(t==='c'){o.ing=s[1];o.style=s[2];out=s[1];inp=[s[1]]}
    else if(t==='g'){o.ing=s[1];out=s[1];inp=[s[1]]}
    else if(t==='m'){o.items=s[1];out=s[2];inp=s[1]}
    else if(t==='d'){o.dough=s[1];out='t_'+s[1];inp=[]}
    else if(t==='t'){o.base=s[1];o.layers=s[2];out=s[3]||id;o.roll=!!(s[4]&&s[4].r);o.fold=!!(s[4]&&s[4].f);inp=[s[1]].concat(s[2])}
    else if(t==='k'){o.ing=s[1];o.layers=s[2];out=s[1];inp=[s[1]]}
    else if(t==='b'){o.items=s[1];o.mode=s[2];out=s[3]||s[1][0];inp=s[1]}
    else if(t==='s'||t==='w'){o.items=s[1];out=s[2]||s[1][0];inp=s[1]}
    else if(t==='f'||t==='r'||t==='x'){o.ing=s[1];out=s[2]||s[1];inp=[s[1]]}
    else if(t==='o'){o.ing=s[1];o.mode=s[2];out=s[3]||s[1];inp=[s[1]]}
    else if(t==='p'){o.ing=s[1];out=s[1];inp=[]}
    o.out=out;o.inp=inp;
    // Abhängigkeiten: Belegen/Ofen brauchen alles davor, sonst nur passende Vorprodukte
    if(t==='t'||t==='o'&&i===raw.length-1)o.need=steps.map(q=>q.i);
    else o.need=steps.filter(q=>inp.includes(q.out)).map(q=>q.i);
    if(t==='o'&&!o.need.length)o.need=steps.filter(q=>q.out===s[1]).map(q=>q.i);
    steps.push(o);
  });
  // Ofen/Belegen dazwischen: Belegen braucht alles davor
  const d={id,n,cu,lvl,loc,price,look,steps};DISHES[id]=d;DISH_LIST.push(d);
}
function stepVerb(s){if(s.t==='b')return POTV[s.mode]||'KOCHEN';if(s.t==='t'&&s.roll)return'BELEGEN & ROLLEN';if(s.t==='t'&&s.fold)return'FÜLLEN & FALTEN';if(s.t==='t'&&s.base==='spiess')return'AUFSPIESSEN';if(s.t==='t'&&(s.base==='teller'||s.base==='schale'||s.base==='brett'))return'ANRICHTEN';if(s.t==='o'&&s.mode==='pizza')return'STEINOFEN';if(s.t==='o'&&s.mode==='tandoor')return'TANDOOR';return STEPDEF[s.t].v}
function stepLabel(s){
  if(s.t==='c')return ingN(s.ing)+' · '+CUT[s.style].n;
  if(s.t==='g')return ingN(s.ing)+' reiben';
  if(s.t==='m')return s.items.map(ingN).join(', ');
  if(s.t==='d')return DOUGH[s.dough].n;
  if(s.t==='t')return(s.base.startsWith('t_')?'':ingN(s.base)+': ')+s.layers.filter(l=>l!==s.base).map(ingN).join(' → ');
  if(s.t==='k')return ingN(s.ing)+': '+s.layers.map(ingN).join(' → ');
  if(s.t==='b'||s.t==='s'||s.t==='w')return s.items.map(ingN).join(', ');
  if(s.t==='p')return ingN(s.ing);
  if(s.t==='z')return DRINK[s.drink].n;
  return ingN(s.ing);
}
BASES.kalb='slab';

/* ---------- Standorte (Karriere) ---------- */
const STAGES=[
  {id:'truck_s',n:'Kleiner Foodtruck',maxO:2,front:'truck',seats:0,locMax:1,cost:0,ruf:0,cuisine:'one',pay:1.0,spawn:[16,11],desc:'Allein im Wagen. Die Kunden kommen ans Fenster – während etwas kocht, kannst du schon die nächste Bestellung vorbereiten.'},
  {id:'truck_l',n:'Großer Foodtruck',maxO:3,front:'truck',seats:0,locMax:1,cost:350,ruf:12,cuisine:'one',pay:1.1,spawn:[14,9],desc:'Mehr Platz, mehrere Bestellungen gleichzeitig.'},
  {id:'truck_t',n:'Foodtruck mit Terrasse',maxO:4,front:'truck',seats:3,locMax:1,cost:900,ruf:30,cuisine:'one',pay:1.2,spawn:[13,8],desc:'Mit Tischen draußen – das Essen bringst du an den Tisch.'},
  {id:'imbiss',n:'Imbissbude',maxO:4,front:'imbiss',seats:4,locMax:2,cost:2200,ruf:55,cuisine:'one',pay:1.35,spawn:[12,7.5],desc:'Eigener Laden mit Theke. Herzhaftere Gerichte möglich.'},
  {id:'restaurant',n:'Restaurant',maxO:8,front:'restaurant',seats:5,locMax:3,cost:5500,ruf:90,cuisine:'mix',pay:1.6,spawn:[12,7],desc:'Gäste platzieren, am Tisch bestellen, servieren, abräumen. Eigene Speisekarte mit allen Küchen.'},
  {id:'gourmet',n:'Gourmet-Restaurant',maxO:8,front:'gourmet',seats:4,locMax:4,cost:14000,ruf:140,cuisine:'mix',pay:2.2,spawn:[14,9],desc:'Feinste Küche, anspruchsvolle Gäste und Restaurantkritiker.'}
];
const LOCN=['','Streetfood','Imbiss','Restaurant','Gourmet'];
function dishAllowed(d,stage){const S=STAGES[stage];if(S.id==='gourmet')return d.loc>=3;return d.loc<=S.locMax}

/* ---------- Upgrades ---------- */
const UPGRADES=[
  {id:'messer',n:'Profi-Messer',d:'Der grüne Bereich beim Schneiden wird größer.',cost:150,st:0,ic:'knife'},
  {id:'timer',n:'Küchenwecker',d:'Klingelt, sobald etwas auf den Punkt gar ist.',cost:120,st:0,ic:'bell'},
  {id:'antihaft',n:'Antihaft-Pfannen',d:'Pfannenwender-Symbol läuft 25 % langsamer (Pfanne, Wok, Grill).',cost:200,st:0,ic:'pan'},
  {id:'deckel',n:'Topf mit Glasdeckel',d:'Löffel-Symbol läuft 25 % langsamer – weniger Überkochen.',cost:180,st:0,ic:'pot'},
  {id:'lichter',n:'Lichterkette',d:'Gemütlicher: Kunden warten 10 % länger.',cost:150,st:0,ic:'lights'},
  {id:'korb',n:'Turbo-Fritteuse',d:'Frittiert 20 % schneller.',cost:220,st:1,ic:'fry'},
  {id:'ofen',n:'Steinofen-Upgrade',d:'Ofen backt 20 % schneller.',cost:300,st:1,ic:'oven'},
  {id:'motor',n:'Spieß-Motor',d:'Der Spieß bräunt gleichmäßiger, Kruste brennt langsamer an.',cost:250,st:1,ic:'spit'},
  {id:'musik',n:'Musikbox',d:'Gute Laune: 15 % mehr Trinkgeld.',cost:260,st:1,ic:'music'},
  {id:'herd2',n:'Zweite Pfanne',d:'Eine zusätzliche Pfanne in der Küche.',cost:450,st:1,ic:'pan2'},
  {id:'schild',n:'Leuchtschild',d:'Lockt 15 % mehr Kunden an.',cost:350,st:1,ic:'sign'},
  {id:'kasse',n:'Kartenzahlung',d:'5 % mehr Umsatz pro Gericht.',cost:240,st:2,ic:'card'},
  {id:'topf2',n:'Zweiter Topf',d:'Ein zusätzlicher Topf in der Küche.',cost:500,st:2,ic:'pot2'},
  {id:'deko',n:'Pflanzen & Deko',d:'Kunden warten nochmals 10 % länger.',cost:400,st:2,ic:'plant'},
  {id:'zapf',n:'Profi-Zapfanlage',d:'Getränke laufen schneller ein.',cost:300,st:2,ic:'drink'},
  {id:'spuele',n:'Profi-Spülmaschine',d:'Tische abräumen geht doppelt so schnell.',cost:380,st:3,ic:'clean'},
  {id:'brett2',n:'Zweites Schneidebrett',d:'Ein zusätzliches Brett zum Schneiden.',cost:600,st:3,ic:'board'},
  {id:'aushilfe',n:'Aushilfe',d:'Räumt Tische automatisch ab.',cost:1200,st:4,ic:'helper'},
  {id:'weinkarte',n:'Edle Tischdeko',d:'Gourmet-Gäste zahlen 10 % mehr.',cost:1500,st:5,ic:'candle'}
];
const UPG={};UPGRADES.forEach(u=>UPG[u.id]=u);

/* ---------- Kochkurse ---------- */
const COURSES=[];
for(const c of CUISINES){
  COURSES.push({id:c.id+'2',cu:c.id,lvl:2,n:'Aufbaukurs '+c.n,cost:220,st:1});
  COURSES.push({id:c.id+'3',cu:c.id,lvl:3,n:'Meisterkurs '+c.n,cost:700,st:3});
  COURSES.push({id:c.id+'4',cu:c.id,lvl:4,n:'Sterneküche '+c.n,cost:1800,st:4});
}
const LVLN=['','Grundrezepte','Aufbaukurs','Meisterkurs','Sterneküche'];

/* ---------- Meisterschaft ---------- */
const MASTER=[0,3,8,15,25];// Anzahl Zubereitungen für Stufe 1..5
function masterLvl(n){let l=1;for(let i=1;i<MASTER.length;i++)if(n>=MASTER[i])l=i+1;return l}
function masterNext(n){const l=masterLvl(n);return l>=5?null:MASTER[l]}

/* ---------- Stammgäste ---------- */
const REGULARS=[
  {id:'huber',n:'Herr Huber',look:{skin:1,hair:5,hat:'cap',shirt:'#3a6ea5',beard:1,glasses:0,body:1.15,age:1}},
  {id:'yilmaz',n:'Frau Yılmaz',look:{skin:2,hair:0,hat:'scarf',shirt:'#c0392b',beard:0,glasses:1,body:1.0,fem:1}},
  {id:'luca',n:'Luca',look:{skin:1,hair:1,hat:null,shirt:'#27ae60',beard:0,glasses:0,body:0.95}},
  {id:'mei',n:'Mei',look:{skin:0,hair:4,hat:'bow',shirt:'#e84393',beard:0,glasses:1,body:0.9,fem:1}},
  {id:'jonas',n:'Jonas',look:{skin:0,hair:2,hat:'beanie',shirt:'#f39c12',beard:1,glasses:0,body:1.05}},
  {id:'gerti',n:'Oma Gerti',look:{skin:0,hair:6,hat:'hut',shirt:'#8e44ad',beard:0,glasses:1,body:0.95,fem:1,age:2}},
  {id:'ravi',n:'Ravi',look:{skin:3,hair:4,hat:null,shirt:'#16a085',beard:1,glasses:1,body:1.0}},
  {id:'sofia',n:'Sofia',look:{skin:1,hair:3,hat:null,shirt:'#2980b9',beard:0,glasses:0,body:0.92,fem:1}},
  {id:'kenji',n:'Kenji',look:{skin:0,hair:4,hat:'headband',shirt:'#2c3e50',beard:0,glasses:0,body:1.0}},
  {id:'amara',n:'Amara',look:{skin:4,hair:4,hat:null,shirt:'#d35400',beard:0,glasses:0,body:0.95,fem:1}}
];

/* ---------- Tagesziele ---------- */
const GOALS=[
  {id:'earn',f:s=>({n:'Verdiene '+Math.round(60*s)+' €',k:'earn',v:Math.round(60*s)})},
  {id:'serve',f:s=>({n:'Bediene '+Math.round(4+s*1.6)+' Kunden',k:'serve',v:Math.round(4+s*1.6)})},
  {id:'perfect',f:s=>({n:Math.round(2+s)+'× ein perfektes Gericht',k:'perfect',v:Math.round(2+s)})},
  {id:'noangry',f:s=>({n:'Kein Kunde geht wütend',k:'noangry',v:1})},
  {id:'tips',f:s=>({n:'Sammle '+Math.round(10*s)+' € Trinkgeld',k:'tips',v:Math.round(10*s)})},
  {id:'drinks',f:s=>({n:'Zapfe '+Math.round(2+s*0.6)+' Getränke',k:'drinks',v:Math.round(2+s*0.6)})},
  {id:'cuts',f:s=>({n:Math.round(12+s*4)+' perfekte Schnitte',k:'pcuts',v:Math.round(12+s*4)})}
];
