// Ukážkové dáta. Tituly a autori vychádzajú z testov a prechodov (KB2–KB4),
// ceny, sklad, popisy a recenzie sú vymyslené / zjednodušené pre prototyp.
//
// Hlavná zmena oproti bux.sk (N3 – JD-06, JK-01, JK-02):
// jeden TITUL (work) = jedna položka vo výsledkoch. Formáty a vydania sú jeho VARIANTY
// a vyberajú sa až na detaile. Hodnotenia a recenzie patria titulu, nie vydaniu.

export const FORMATS = {
  viazana: { label: 'Viazaná', long: 'Tlačená kniha – viazaná', print: true },
  brozovana: { label: 'Brožovaná', long: 'Tlačená kniha – brožovaná', print: true },
  ekniha: { label: 'E-kniha', long: 'E-kniha (EPUB, PDF, MOBI)', print: false },
  audiokniha: { label: 'Audiokniha', long: 'Audiokniha (MP3 na stiahnutie)', print: false },
};

export const FORMAT_ORDER = ['viazana', 'brozovana', 'ekniha', 'audiokniha'];

export const STOCK = {
  skladom: { label: 'Skladom', tone: 'ok' },
  dodavatel: { label: 'U dodávateľa', tone: 'warn' },
  predpredaj: { label: 'Predpredaj', tone: 'pre' },
  nedostupne: { label: 'Momentálne nedostupné', tone: 'off' },
  digital: { label: 'Ihneď na stiahnutie', tone: 'ok' },
};

export const CATEGORIES = [
  { id: 'beletria', name: 'Beletria pre dospelých', children: ['romany', 'fantasy', 'horor'] },
  { id: 'romany', name: 'Romány', parent: 'beletria' },
  { id: 'fantasy', name: 'Fantasy a sci-fi', parent: 'beletria' },
  { id: 'horor', name: 'Horory a thrillery', parent: 'beletria' },
  { id: 'deti-do-10', name: 'Deti do 10 rokov' },
  { id: 'deti-nad-10', name: 'Deti nad 10 rokov' },
  { id: 'slovenska', name: 'Slovenská literatúra' },
  { id: 'naucna', name: 'Populárne náučná' },
  { id: 'darceky', name: 'Tipy na darček' },
];

const v = (id, format, price, stock, extra = {}) => ({ id, format, price, stock, ...extra });

// Pomocník pre recenzie
const r = (name, date, stars, text, extra = {}) => ({ name, date, stars, text, ...extra });

export const WORKS = [
  {
    id: 'harry-potter-2',
    title: 'Harry Potter a Tajomná komnata',
    altTitles: ['Harry Potter 2', 'Harry Potter a tajemná komnata'],
    authors: ['J. K. Rowlingová'],
    series: { id: 'harry-potter', name: 'Harry Potter', part: 2, total: 7 },
    category: 'deti-nad-10',
    extraCategories: ['darceky', 'fantasy'],
    published: '2024-08-15',
    popularity: 90,
    rank: { week: 4, month: 8 },
    cover: ['#7a1f2b', '#d9a441'],
    annotation:
      'Druhý rok na Rokfortskej škole čarodejníckej sa pre Harryho začína varovaním domáceho škriatka Dobbyho. Na hrade sa objavujú záhadné nápisy, študenti skamenievajú a všetko vedie k starej legende o Tajomnej komnate.',
    description: [
      'Harry Potter sa po lete u Dursleyovcov nevie dočkať návratu na Rokfort. Domáci škriatok Dobby ho však varuje, že sa v škole stane niečo hrozné – a čoskoro sa ukáže, že mal pravdu.',
      'Na stenách hradu sa objavujú nápisy napísané krvou, študenti nachádzajú svojich spolužiakov skamenených a medzi deťmi sa šíri šepot o dedičovi Slizolinu. Harry, Ron a Hermiona sa rozhodnú zistiť, čo sa za tým skrýva.',
    ],
    variants: [
      v('hp2-rev', 'viazana', 14.14, 'skladom', { edition: '5., revidované vydanie', publisher: 'IKAR', year: 2024, pages: 360, lang: 'slovenský', isbn: '978-80-551-9620-4', lowStock: true }),
      v('hp2-ilu', 'viazana', 33.5, 'skladom', { edition: 'Ilustrované vydanie (veľký formát)', publisher: 'IKAR', year: 2016, pages: 272, lang: 'slovenský', isbn: '978-80-551-5142-5' }),
      v('hp2-int', 'viazana', 25.9, 'dodavatel', { edition: 'Interaktívne ilustrované vydanie', publisher: 'IKAR', year: 2023, pages: 400, lang: 'slovenský', isbn: '978-80-551-8825-4', supplierDays: 4 }),
      v('hp2-e', 'ekniha', 11.6, 'digital', { edition: 'E-kniha', publisher: 'Pottermore Publishing', year: 2017, lang: 'slovenský', isbn: '978-1-78110-920-5' }),
    ],
    ratings: [41, 12, 4, 1, 1],
    reviews: [
      r('Zuzana K.', '2026-10-02', 5, 'Kupovala som dcére ako darček k narodeninám, revidované vydanie má krásnu novú obálku a väčšie písmo. Dcéra ju prečítala za víkend.', { variant: 'hp2-rev' }),
      r('Matúš H.', '2026-07-18', 5, 'Druhý diel mám zo všetkých najradšej. Atmosféra hradu, záhada s nápismi na stenách a Gilderoy Lockhart sú výborné.', {}),
      r('Ivana P.', '2026-03-09', 4, 'Ilustrované vydanie je nádherné, ale je veľké a ťažké, na čítanie v posteli sa veľmi nehodí. Ako darček super.', { variant: 'hp2-ilu' }),
      r('Peter Š.', '2025-12-21', 2, 'Kniha je skvelá, ale interaktívne vydanie má podľa mňa až príliš veľa vyskakovacích prvkov, ktoré sa u menších detí rýchlo potrhajú.', { variant: 'hp2-int' }),
    ],
  },
  {
    id: 'harry-potter-1',
    title: 'Harry Potter a Kameň mudrcov',
    altTitles: ['Harry Potter 1', 'Harry Potter a kámen mudrců'],
    authors: ['J. K. Rowlingová'],
    series: { id: 'harry-potter', name: 'Harry Potter', part: 1, total: 7 },
    category: 'deti-nad-10',
    extraCategories: ['darceky', 'fantasy'],
    published: '2024-06-01',
    popularity: 85,
    rank: { week: 9, month: 5 },
    cover: ['#3a2a6b', '#e6b94a'],
    annotation:
      'Jedenásťročný Harry Potter sa dozvie, že je čarodejník, a nastúpi na Rokfortskú školu čarodejnícku. Začiatok jednej z najčítanejších sérií na svete.',
    description: [
      'Harry žije u svojich nepríjemných príbuzných v pristienku pod schodmi. V deň jeho jedenástych narodenín sa všetko zmení – dostane list z Rokfortu.',
    ],
    variants: [
      v('hp1-v', 'viazana', 14.14, 'skladom', { edition: '6. vydanie', publisher: 'IKAR', year: 2024, pages: 336, lang: 'slovenský', isbn: '978-80-551-9619-8' }),
      v('hp1-e', 'ekniha', 11.6, 'digital', { edition: 'E-kniha', publisher: 'Pottermore Publishing', year: 2017, lang: 'slovenský', isbn: '978-1-78110-919-9' }),
      v('hp1-a', 'audiokniha', 15.99, 'digital', { edition: 'Audiokniha, 9 h 46 min', publisher: 'Pottermore Publishing', year: 2019, lang: 'slovenský', isbn: '978-1-78110-901-4' }),
    ],
    ratings: [88, 20, 6, 2, 1],
    reviews: [
      r('Lenka B.', '2026-09-11', 5, 'Klasika, ku ktorej sa vraciam každé Vianoce. Teraz ju čítam synovi.', {}),
      r('Tomáš V.', '2026-05-30', 4, 'Audiokniha je príjemne načítaná, hodí sa na dlhé cesty autom s deťmi.', { variant: 'hp1-a' }),
    ],
  },
  {
    id: 'harry-potter-3',
    title: 'Harry Potter a väzeň z Azkabanu',
    altTitles: ['Harry Potter 3'],
    authors: ['J. K. Rowlingová'],
    series: { id: 'harry-potter', name: 'Harry Potter', part: 3, total: 7 },
    category: 'deti-nad-10',
    extraCategories: ['fantasy'],
    published: '2024-10-01',
    popularity: 70,
    cover: ['#1f3d5c', '#8fb3d9'],
    annotation: 'Z väzenia Azkaban utiekol nebezpečný Sirius Black a zdá sa, že ide po Harrym. Tretí ročník na Rokforte je temnejší než kedykoľvek predtým.',
    description: ['Tretí diel série, v ktorom sa Harry dozvie viac o minulosti svojich rodičov.'],
    variants: [
      v('hp3-v', 'viazana', 15.72, 'skladom', { edition: '5. vydanie', publisher: 'IKAR', year: 2024, pages: 432, lang: 'slovenský', isbn: '978-80-551-9621-1' }),
      v('hp3-e', 'ekniha', 11.6, 'digital', { edition: 'E-kniha', publisher: 'Pottermore Publishing', year: 2017, lang: 'slovenský' }),
    ],
    ratings: [52, 15, 3, 1, 0],
    reviews: [r('Marek D.', '2026-02-14', 5, 'Najlepší diel celej série, zvrat na konci ma dostal.', {})],
  },
  {
    id: 'hranicar-1',
    title: 'Hraničiarov učeň – Ruiny Gorlanu',
    altTitles: ['Hraničářův učeň – Rozvaliny Gorlanu'],
    authors: ['John Flanagan'],
    series: { id: 'hranicar', name: 'Hraničiarov učeň', part: 1, total: 12 },
    category: 'fantasy',
    extraCategories: ['deti-nad-10'],
    published: '2019-03-01',
    popularity: 55,
    cover: ['#2f4a2a', '#a5c26b'],
    annotation: 'Pätnásťročný Will chce byť rytierom, no namiesto toho sa stane učňom tajomného hraničiara Halta. Začiatok obľúbenej fantasy série.',
    description: ['Prvý diel série Hraničiarov učeň.'],
    variants: [
      v('hu1-v', 'viazana', 11.84, 'skladom', { edition: 'Slovenské vydanie', publisher: 'Slovart', year: 2019, pages: 272, lang: 'slovenský' }),
      v('hu1-e', 'ekniha', 9.29, 'digital', { edition: 'E-kniha (české vydanie)', publisher: 'Egmont', year: 2018, lang: 'český', altTitle: 'Hraničářův učeň – Rozvaliny Gorlanu' }),
    ],
    ratings: [30, 9, 3, 0, 0],
    reviews: [r('Samuel R.', '2026-04-03', 5, 'Syn (12) sa od knihy nevedel odtrhnúť, hneď chcel ďalší diel.', {})],
  },
  {
    id: 'hranicar-2',
    title: 'Hraničiarov učeň – Horiaci most',
    altTitles: ['Hraničářův učeň – Hořící most'],
    authors: ['John Flanagan'],
    series: { id: 'hranicar', name: 'Hraničiarov učeň', part: 2, total: 12 },
    category: 'fantasy',
    extraCategories: ['deti-nad-10'],
    published: '2020-02-10',
    popularity: 60,
    rank: { month: 7 },
    cover: ['#5a2b16', '#e08a3c'],
    annotation: 'Will a jeho priateľ Horace sprevádzajú hraničiara Gilana na tajnej výprave. Pri horiacom moste odhalia plán, ktorý ohrozuje celé kráľovstvo Araluen.',
    description: [
      'Druhý diel série Hraničiarov učeň. Will sa so svojím mentorom Haltom a priateľom Horaceom vydáva na nebezpečnú misiu za hranice kráľovstva.',
      'Na severe objavia most, ktorý by mohol nepriateľovi otvoriť cestu do srdca Araluenu – a jediný, kto ho môže zastaviť, je mladý hraničiarsky učeň.',
    ],
    variants: [
      v('hu2-sk', 'viazana', 11.84, 'skladom', { edition: 'Slovenské vydanie', publisher: 'Slovart', year: 2020, pages: 296, lang: 'slovenský', isbn: '978-80-556-4321-0' }),
      v('hu2-cz', 'brozovana', 9.47, 'dodavatel', { edition: 'České vydanie', publisher: 'Egmont', year: 2019, pages: 288, lang: 'český', supplierDays: 5, altTitle: 'Hraničářův učeň – Hořící most' }),
      v('hu2-old', 'viazana', null, 'nedostupne', { edition: '1. slovenské vydanie (2011)', publisher: 'Slovart', year: 2011, pages: 280, lang: 'slovenský', lastPrice: 10.9, restock: 'Vydanie je vypredané a dotlač sa neplánuje. Kúpite aktuálne slovenské vydanie.' }),
      v('hu2-e', 'ekniha', 9.29, 'digital', { edition: 'E-kniha (české vydanie)', publisher: 'Egmont', year: 2019, lang: 'český', altTitle: 'Hraničářův učeň – Hořící most' }),
    ],
    ratings: [24, 10, 2, 1, 0],
    reviews: [
      r('Adam T.', '2026-08-20', 5, 'Ešte lepšie ako prvý diel, viac akcie a Horace dostáva konečne väčší priestor.', { variant: 'hu2-sk' }),
      r('Kristína M.', '2026-01-12', 4, 'Čítala som českú e-knihu, preklad je v poriadku. Dej trochu predvídateľný, ale deťom sa bude páčiť.', { variant: 'hu2-e' }),
      r('Juraj L.', '2025-11-05', 2, 'Druhá polovica sa mi zdala zbytočne naťahovaná.', {}),
    ],
  },
  {
    id: 'hranicar-3',
    title: 'Hraničiarov učeň – Ľadová krajina',
    altTitles: ['Hraničářův učeň – Ledová země'],
    authors: ['John Flanagan'],
    series: { id: 'hranicar', name: 'Hraničiarov učeň', part: 3, total: 12 },
    category: 'fantasy',
    extraCategories: ['deti-nad-10'],
    published: '2020-09-01',
    popularity: 45,
    cover: ['#1d4e63', '#9fd3e6'],
    annotation: 'Will a princezná Cassandra sa ocitnú v zajatí Skandiancov ďaleko na severe. Halt sa ich vydáva hľadať napriek kráľovmu zákazu.',
    description: ['Tretí diel série Hraničiarov učeň.'],
    variants: [
      v('hu3-v', 'viazana', 11.84, 'skladom', { edition: 'Slovenské vydanie', publisher: 'Slovart', year: 2020, pages: 304, lang: 'slovenský' }),
      v('hu3-e', 'ekniha', 9.29, 'digital', { edition: 'E-kniha (české vydanie)', publisher: 'Egmont', year: 2019, lang: 'český' }),
    ],
    ratings: [18, 6, 1, 0, 0],
    reviews: [],
  },
  {
    id: 'hranicar-4',
    title: 'Hraničiarov učeň – Bitka o Skandiu',
    altTitles: ['Hraničářův učeň – Bitva o Skandii'],
    authors: ['John Flanagan'],
    series: { id: 'hranicar', name: 'Hraničiarov učeň', part: 4, total: 12 },
    category: 'fantasy',
    extraCategories: ['deti-nad-10'],
    published: '2021-03-01',
    popularity: 40,
    cover: ['#4b3b1a', '#d6c27a'],
    annotation: 'Will a Halt musia spojiť sily s dávnymi nepriateľmi, aby zastavili inváziu, ktorá hrozí Skandii aj Araluenu.',
    description: ['Štvrtý diel série Hraničiarov učeň.'],
    variants: [
      v('hu4-v', 'viazana', 11.84, 'dodavatel', { edition: 'Slovenské vydanie', publisher: 'Slovart', year: 2021, pages: 312, lang: 'slovenský', supplierDays: 5 }),
      v('hu4-e', 'ekniha', 9.29, 'digital', { edition: 'E-kniha (české vydanie)', publisher: 'Egmont', year: 2020, lang: 'český' }),
    ],
    ratings: [12, 4, 1, 0, 0],
    reviews: [],
  },
  {
    id: 'red-rising-1',
    title: 'Červený úsvit',
    original: 'Red Rising',
    altTitles: ['Red Rising', 'Red Rising Trilogy 1'],
    authors: ['Pierce Brown'],
    series: { id: 'red-rising', name: 'Red Rising', part: 1, total: 6 },
    category: 'fantasy',
    published: '2019-05-01',
    popularity: 50,
    cover: ['#3b0d0d', '#d9342b'],
    annotation: 'Darrow je baník na Marse, ktorý celý život verí, že pracuje pre budúcnosť ľudstva. Keď zistí pravdu o svete, v ktorom žije, rozhodne sa ho zničiť zvnútra.',
    description: [
      'Prvý diel sci-fi série Red Rising. Spoločnosť je rozdelená podľa farieb a Červení stoja na samom dne.',
      'Darrow sa nechá premeniť na jedného z vládnucich Zlatých, aby sa dostal do ich elitnej akadémie – a tam zistí, že boj o moc je krutejší, ako si vedel predstaviť.',
    ],
    variants: [
      v('rr1-sk', 'viazana', null, 'nedostupne', { edition: 'Slovenské vydanie', publisher: 'Lindeni', year: 2019, pages: 400, lang: 'slovenský', lastPrice: 17.9, restock: 'Dotlač sa pripravuje, presný termín zatiaľ nepoznáme.' }),
      v('rr1-en', 'brozovana', null, 'nedostupne', { edition: 'Anglické vydanie', publisher: 'Hodder & Stoughton', year: 2015, pages: 416, lang: 'anglický', lastPrice: 15.17, restock: 'Dodávateľ titul momentálne nemá, termín nového naskladnenia nepoznáme.', altTitle: 'Red Rising' }),
      v('rr1-e', 'ekniha', 9.9, 'digital', { edition: 'E-kniha', publisher: 'Lindeni', year: 2019, lang: 'slovenský' }),
    ],
    ratings: [14, 6, 1, 1, 0],
    reviews: [
      r('Martin B.', '2026-06-01', 5, 'Hunger Games pre dospelých. Prvých 50 strán sa to rozbieha, potom sa nedá prestať čítať.', {}),
      r('Ema S.', '2025-10-15', 4, 'Brutálne, ale veľmi dobre napísané. Škoda, že tlačená verzia je vypredaná, čítala som e-knihu.', { variant: 'rr1-e' }),
    ],
  },
  {
    id: 'red-rising-2',
    title: 'Zlatý syn',
    original: 'Golden Son',
    altTitles: ['Golden Son', 'Red Rising 2'],
    authors: ['Pierce Brown'],
    series: { id: 'red-rising', name: 'Red Rising', part: 2, total: 6 },
    category: 'fantasy',
    published: '2027-02-12',
    popularity: 35,
    preorder: true,
    cover: ['#3d2a05', '#e8b923'],
    annotation: 'Darrow sa prepracoval medzi elitu Zlatých. Teraz musí rozhodnúť, komu je skutočne verný – a koľko je ochotný obetovať.',
    description: ['Druhý diel série Red Rising, nové slovenské vydanie.'],
    variants: [
      v('rr2-v', 'viazana', 18.9, 'predpredaj', { edition: 'Slovenské vydanie', publisher: 'Lindeni', year: 2027, pages: 448, lang: 'slovenský', release: '2027-02-12' }),
      v('rr2-e', 'ekniha', 10.9, 'digital', { edition: 'E-kniha', publisher: 'Lindeni', year: 2020, lang: 'slovenský' }),
    ],
    ratings: [9, 3, 0, 0, 0],
    reviews: [],
  },
  {
    id: 'takmer-dokonala',
    title: 'Takmer dokonalá',
    authors: ['Michala Ries'],
    category: 'romany',
    extraCategories: ['slovenska', 'darceky'],
    published: '2025-09-10',
    popularity: 75,
    rank: { week: 5, month: 6 },
    cover: ['#7d3c5c', '#f2b5c8'],
    annotation: 'Nina má dokonalú prácu, dokonalý byt aj dokonalý plán na život. Kým sa jej jedného dňa celý ten plán nerozpadne pod rukami.',
    description: [
      'Romantický román slovenskej autorky o tom, že život sa nedá naplánovať do poslednej položky v kalendári.',
      'Nina sa po rozchode vracia do rodného mesta, kde musí čeliť nielen rodine, ale aj ľuďom, pred ktorými kedysi utiekla.',
    ],
    variants: [
      v('td-b', 'brozovana', 13.9, 'skladom', { edition: 'Bežné vydanie', publisher: 'IKAR', year: 2025, pages: 320, lang: 'slovenský', isbn: '978-80-551-9988-5' }),
      v('td-p', 'brozovana', 15.9, 'skladom', { edition: 'Kniha s podpisom autorky', publisher: 'IKAR', year: 2025, pages: 320, lang: 'slovenský', lowStock: true }),
      v('td-e', 'ekniha', 9.99, 'digital', { edition: 'E-kniha', publisher: 'IKAR', year: 2025, lang: 'slovenský' }),
    ],
    ratings: [7, 4, 2, 1, 1],
    reviews: [
      r('Monika V.', '2026-11-08', 5, 'Prečítala som ju za dva večery. Nina je postava, s ktorou sa dá stotožniť, a dialógy s mamou sú na smiech aj na plač zároveň. Odporúčam každému, kto má rád romány zo slovenského prostredia.', {}),
      r('Katarína Z.', '2026-10-21', 4, 'Príjemné oddychové čítanie na jeseň. Prvá polovica je výborná, záver mi prišiel trochu uponáhľaný, ale celkovo som spokojná.', { variant: 'td-p' }),
      r('Jana H.', '2026-09-30', 5, 'Kúpila som verziu s podpisom ako darček pre sestru a mala obrovskú radosť. Kniha samotná je milá a vtipná.', { variant: 'td-p' }),
      r('Lucia F.', '2026-09-02', 3, 'Čítala sa dobre, no príbeh je dosť predvídateľný. Asi po tretine som tušila, ako to dopadne.', { spoiler: false }),
      r('Michaela T.', '2026-08-14', 4, 'Na konci sa ukáže, že Ninin bývalý snúbenec celý čas vedel o predaji domu, a to celé vysvetľuje ich hádku z prvej kapitoly. Tento zvrat sa mi páčil.', { spoiler: true }),
      r('Andrea P.', '2026-07-27', 2, 'Očakávala som viac. Postavy sú plytké a niektoré situácie pôsobia nasilu. Autorkine predchádzajúce knihy sa mi páčili viac.', {}),
      r('Simona K.', '2026-06-19', 5, 'Skvelá kniha na dovolenku. Ľahká, ale nie hlúpa.', { variant: 'td-e' }),
      r('Daniela M.', '2026-05-03', 1, 'Nedočítala som. Na môj vkus príliš veľa opisov a málo deja.', {}),
    ],
  },
  {
    id: '7-vianocnych-listov',
    title: '7 vianočných listov',
    authors: ['Michala Ries'],
    category: 'romany',
    extraCategories: ['slovenska', 'darceky'],
    published: '2026-11-12',
    popularity: 72,
    novinka: true,
    rank: { week: 6 },
    cover: ['#0f4d3a', '#e6cf7a'],
    annotation: 'Sedem listov, sedem adventných večerov a jedno tajomstvo, ktoré stará pani Elena celý život nikomu nepovedala. Vianočný príbeh o odpúšťaní.',
    description: ['Novinka slovenskej autorky na vianočné obdobie.'],
    variants: [
      v('vl-b', 'brozovana', 14.9, 'skladom', { edition: '1. vydanie', publisher: 'IKAR', year: 2026, pages: 256, lang: 'slovenský' }),
      v('vl-e', 'ekniha', 10.99, 'digital', { edition: 'E-kniha', publisher: 'IKAR', year: 2026, lang: 'slovenský' }),
    ],
    ratings: [0, 0, 0, 0, 0],
    reviews: [],
  },
  {
    id: 'evelyn-hugo',
    title: 'Sedem manželov Evelyn Hugovej',
    authors: ['Taylor Jenkins Reidová'],
    category: 'romany',
    extraCategories: ['darceky'],
    published: '2025-04-01',
    popularity: 80,
    rank: { week: 7, month: 4 },
    cover: ['#0d3b4f', '#3fb6a8'],
    annotation: 'Hollywoodska hviezda Evelyn Hugová sa po rokoch mlčania rozhodne vyrozprávať svoj život neznámej novinárke. Prečo práve jej?',
    description: ['Bestseller o sláve, láske a cene, ktorú za ne treba zaplatiť.'],
    variants: [
      v('ev-b', 'brozovana', 16.9, 'skladom', { edition: '2. vydanie', publisher: 'Tatran', year: 2025, pages: 384, lang: 'slovenský' }),
      v('ev-e', 'ekniha', 12.99, 'digital', { edition: 'E-kniha', publisher: 'Tatran', year: 2025, lang: 'slovenský' }),
    ],
    ratings: [60, 18, 5, 2, 1],
    reviews: [r('Veronika J.', '2026-03-22', 5, 'Jedna z najlepších kníh, aké som za posledné roky čítala.', {})],
  },
  {
    id: 'thrawn',
    title: 'Star Wars – Thrawn',
    authors: ['Timothy Zahn'],
    series: { id: 'thrawn', name: 'Star Wars: Thrawn', part: 1, total: 3 },
    category: 'fantasy',
    published: '2027-01-22',
    popularity: 40,
    preorder: true,
    cover: ['#0b1a33', '#6fa3ff'],
    annotation: 'Príbeh vzostupu admirála Thrawna – jedného z najobávanejších stratégov Impéria. Nové slovenské vydanie.',
    description: ['Prvý diel trilógie o admirálovi Thrawnovi.'],
    variants: [
      v('th-v', 'viazana', 19.9, 'predpredaj', { edition: 'Slovenské vydanie', publisher: 'Egmont', year: 2027, pages: 464, lang: 'slovenský', release: '2027-01-22' }),
      v('th-e', 'ekniha', 14.99, 'predpredaj', { edition: 'E-kniha', publisher: 'Egmont', year: 2027, lang: 'slovenský', release: '2027-01-22' }),
    ],
    ratings: [0, 0, 0, 0, 0],
    reviews: [],
  },
  {
    id: 'peklo-na-ostrove',
    title: 'Peklo na ostrove',
    authors: ['Darcy Coates'],
    category: 'horor',
    published: '2026-10-20',
    popularity: 50,
    novinka: true,
    cover: ['#1a1a1a', '#7c8a91'],
    annotation: 'Skupina výskumníkov uviazne na opustenom ostrove po tom, čo im zmizne loď. Čoskoro zistia, že nie sú na ostrove sami.',
    description: ['Napínavý horor od autorky bestsellerov.'],
    variants: [
      v('po-b', 'brozovana', 15.9, 'skladom', { edition: '1. vydanie', publisher: 'Slovart', year: 2026, pages: 352, lang: 'slovenský' }),
      v('po-e', 'ekniha', 11.99, 'digital', { edition: 'E-kniha', publisher: 'Slovart', year: 2026, lang: 'slovenský' }),
    ],
    ratings: [8, 5, 2, 0, 0],
    reviews: [],
  },
  {
    id: 'pribeh-vianocneho-stromceka',
    title: 'Príbeh vianočného stromčeka',
    authors: ['Ester van den Bergová'],
    category: 'deti-do-10',
    extraCategories: ['darceky'],
    published: '2026-10-05',
    popularity: 45,
    novinka: true,
    cover: ['#11502c', '#f0c75e'],
    annotation: 'Ilustrovaná rozprávka o malej jedličke, ktorá túžila stáť v obývačke ozdobená svetielkami. Na čítanie pred spaním v adventnom čase.',
    description: ['Ilustrovaná kniha pre deti od 4 rokov.'],
    variants: [v('pvs-v', 'viazana', 12.9, 'skladom', { edition: '1. vydanie', publisher: 'IKAR', year: 2026, pages: 48, lang: 'slovenský' })],
    ratings: [6, 1, 0, 0, 0],
    reviews: [],
  },
  {
    id: 'v-moci-havrana',
    title: 'V moci havrana',
    authors: ['Andrea Paráčová'],
    category: 'fantasy',
    extraCategories: ['slovenska'],
    published: '2026-09-15',
    popularity: 48,
    cover: ['#14141f', '#6a5acd'],
    annotation: 'Mladá liečiteľka uzavrie dohodu s tajomným mužom, ktorý sa v noci mení na havrana. Slovenská romantická fantasy.',
    description: ['Romantická fantasy slovenskej autorky.'],
    variants: [
      v('vmh-b', 'brozovana', 16.9, 'skladom', { edition: '1. vydanie', publisher: 'Slovart', year: 2026, pages: 416, lang: 'slovenský' }),
      v('vmh-e', 'ekniha', 12.9, 'digital', { edition: 'E-kniha', publisher: 'Slovart', year: 2026, lang: 'slovenský' }),
    ],
    ratings: [11, 3, 1, 0, 0],
    reviews: [],
  },
  {
    id: 'nechcena-dedicka',
    title: 'Nechcená dedička',
    authors: ['Jana Pronská'],
    category: 'romany',
    published: '2026-10-28',
    popularity: 88,
    novinka: true,
    rank: { week: 1, month: 3 },
    cover: ['#4a2511', '#c98b52'],
    annotation: 'Mladá vdova zdedí panstvo, o ktoré stojí celá manželova rodina. Historický román zo 17. storočia plný intríg a lásky.',
    description: ['Historický román obľúbenej autorky.'],
    variants: [v('nd-v', 'viazana', 13.4, 'skladom', { edition: '1. vydanie', publisher: 'Baronet', year: 2026, pages: 368, lang: 'slovenský' })],
    ratings: [20, 8, 2, 1, 0],
    reviews: [],
  },
  {
    id: 'maly-svet',
    title: 'Malý svet',
    authors: ['Táňa Keleová-Vasilková'],
    category: 'romany',
    extraCategories: ['slovenska'],
    published: '2026-10-10',
    popularity: 86,
    novinka: true,
    rank: { week: 2, month: 2 },
    cover: ['#1e4a7a', '#f4d06f'],
    annotation: 'Príbeh troch generácií žien z jedného malého mesta, ktoré spája viac, ako by si chceli priznať.',
    description: ['Nový román najpredávanejšej slovenskej autorky.'],
    variants: [
      v('ms-v', 'viazana', 14.9, 'skladom', { edition: '1. vydanie', publisher: 'IKAR', year: 2026, pages: 400, lang: 'slovenský' }),
      v('ms-e', 'ekniha', 10.9, 'digital', { edition: 'E-kniha', publisher: 'IKAR', year: 2026, lang: 'slovenský' }),
      v('ms-a', 'audiokniha', 13.9, 'digital', { edition: 'Audiokniha, 11 h 20 min', publisher: 'IKAR', year: 2026, lang: 'slovenský' }),
    ],
    ratings: [25, 10, 3, 0, 1],
    reviews: [],
  },
  {
    id: 'atomove-navyky',
    title: 'Atómové návyky',
    authors: ['James Clear'],
    category: 'naucna',
    extraCategories: ['darceky'],
    published: '2023-01-20',
    popularity: 84,
    rank: { week: 3, month: 1 },
    cover: ['#f2f2f2', '#e8a33d'],
    coverDark: true,
    annotation: 'Malé zmeny, pozoruhodné výsledky. Praktický návod, ako si vybudovať dobré návyky a zbaviť sa zlých.',
    description: ['Svetový bestseller o sile malých každodenných zmien.'],
    variants: [
      v('an-b', 'brozovana', 17.9, 'skladom', { edition: '3. vydanie', publisher: 'Motýľ', year: 2023, pages: 320, lang: 'slovenský' }),
      v('an-e', 'ekniha', 13.99, 'digital', { edition: 'E-kniha', publisher: 'Motýľ', year: 2023, lang: 'slovenský' }),
      v('an-a', 'audiokniha', 16.99, 'digital', { edition: 'Audiokniha, 5 h 35 min', publisher: 'Motýľ', year: 2024, lang: 'slovenský' }),
    ],
    ratings: [140, 30, 8, 3, 2],
    reviews: [r('Roman G.', '2026-01-05', 5, 'Konečne kniha o návykoch, ktorá nie je len motivačné rečnenie, ale dá sa podľa nej reálne postupovať.', {})],
  },
  {
    id: 'hobit',
    title: 'Hobit',
    authors: ['J. R. R. Tolkien'],
    category: 'fantasy',
    extraCategories: ['darceky'],
    published: '2022-09-01',
    popularity: 65,
    cover: ['#2c4a1e', '#d8b26e'],
    annotation: 'Pohodlný hobit Bilbo Pytliak sa nečakane vydá s trinástimi trpaslíkmi a čarodejníkom Gandalfom na cestu za pokladom draka Smauga.',
    description: ['Klasika fantasy literatúry.'],
    variants: [
      v('ho-v', 'viazana', 24.9, 'dodavatel', { edition: 'Ilustrované vydanie', publisher: 'Slovart', year: 2022, pages: 320, lang: 'slovenský', supplierDays: 6 }),
      v('ho-b', 'brozovana', 12.9, 'skladom', { edition: 'Vreckové vydanie', publisher: 'Slovart', year: 2021, pages: 304, lang: 'slovenský' }),
      v('ho-e', 'ekniha', 8.99, 'digital', { edition: 'E-kniha', publisher: 'Slovart', year: 2021, lang: 'slovenský' }),
    ],
    ratings: [70, 12, 3, 1, 0],
    reviews: [],
  },
  {
    id: 'duna',
    title: 'Duna',
    authors: ['Frank Herbert'],
    series: { id: 'duna', name: 'Duna', part: 1, total: 6 },
    category: 'fantasy',
    published: '2021-10-01',
    popularity: 62,
    cover: ['#7a4a12', '#f1c27d'],
    annotation: 'Na púštnej planéte Arrakis sa ťaží najcennejšia látka vesmíru. Mladý Paul Atreides sa ocitne v strede boja o moc nad ňou.',
    description: ['Najslávnejší sci-fi román všetkých čias.'],
    variants: [
      v('du-v', 'viazana', 22.9, 'skladom', { edition: 'Jubilejné vydanie', publisher: 'Slovart', year: 2021, pages: 624, lang: 'slovenský' }),
      v('du-b', 'brozovana', null, 'nedostupne', { edition: 'Brožované vydanie', publisher: 'Slovart', year: 2019, pages: 612, lang: 'slovenský', lastPrice: 15.9, restock: 'Nová dotlač je ohlásená na marec 2027.' }),
      v('du-e', 'ekniha', 11.99, 'digital', { edition: 'E-kniha', publisher: 'Slovart', year: 2021, lang: 'slovenský' }),
      v('du-a', 'audiokniha', 19.99, 'digital', { edition: 'Audiokniha, 21 h 10 min', publisher: 'Slovart', year: 2022, lang: 'slovenský' }),
    ],
    ratings: [45, 15, 4, 2, 1],
    reviews: [],
  },
  {
    id: 'stoparov-sprievodca',
    title: 'Stopárov sprievodca galaxiou',
    authors: ['Douglas Adams'],
    category: 'fantasy',
    published: '2020-05-01',
    popularity: 42,
    cover: ['#0a0a2a', '#43c6ac'],
    annotation: 'Pár minút predtým, než Zem zbúrajú kvôli hyperpriestorovej diaľnici, ju Arthur Dent opustí so svojím priateľom z Betelgeuse.',
    description: ['Kultová humoristická sci-fi.'],
    variants: [
      v('sg-b', 'brozovana', 11.9, 'skladom', { edition: '4. vydanie', publisher: 'Slovart', year: 2020, pages: 208, lang: 'slovenský' }),
      v('sg-e', 'ekniha', 7.99, 'digital', { edition: 'E-kniha', publisher: 'Slovart', year: 2020, lang: 'slovenský' }),
    ],
    ratings: [33, 8, 2, 1, 0],
    reviews: [],
  },
];

// ---------- pomocné funkcie ----------

const WORK_MAP = new Map(WORKS.map((w) => [w.id, w]));
const VARIANT_MAP = new Map();
for (const w of WORKS) for (const vv of w.variants) VARIANT_MAP.set(vv.id, { work: w, variant: vv });

export const getWork = (id) => WORK_MAP.get(id);
export const getVariant = (id) => VARIANT_MAP.get(id);
export const getCategory = (id) => CATEGORIES.find((c) => c.id === id);

export function authorList() {
  return [...new Set(WORKS.flatMap((w) => w.authors))];
}

export function isAvailable(variant) {
  return variant.stock !== 'nedostupne';
}

export function ratingInfo(work) {
  const dist = work.ratings; // [5★, 4★, 3★, 2★, 1★]
  const count = dist.reduce((a, b) => a + b, 0);
  const sum = dist.reduce((acc, n, i) => acc + n * (5 - i), 0);
  return { count, avg: count ? sum / count : 0, dist };
}

/** Variant, ktorý sa zobrazí ako predvolený na detaile (prvý dostupný v poradí z dát). */
export function defaultVariant(work) {
  return work.variants.find(isAvailable) || work.variants[0];
}

/** Zhrnutie formátov pre kartu vo výsledkoch: jeden riadok na formát. */
export function formatSummary(work) {
  const out = [];
  for (const f of FORMAT_ORDER) {
    const list = work.variants.filter((x) => x.format === f);
    if (!list.length) continue;
    const avail = list.filter(isAvailable);
    const prices = avail.map((x) => x.price);
    const min = prices.length ? Math.min(...prices) : null;
    const multiple = new Set(prices).size > 1;
    const pre = avail.length && avail.every((x) => x.stock === 'predpredaj');
    out.push({ format: f, min, multiple, count: list.length, available: avail.length > 0, preorder: pre });
  }
  return out;
}

/** Celkový stav titulu pre výpis. */
export function workStatus(work) {
  const avail = work.variants.filter(isAvailable);
  const printAvail = avail.filter((x) => FORMATS[x.format].print);
  if (printAvail.some((x) => x.stock === 'skladom')) return 'skladom';
  if (printAvail.some((x) => x.stock === 'dodavatel')) return 'dodavatel';
  if (avail.some((x) => x.stock === 'predpredaj')) return 'predpredaj';
  if (avail.length) return 'len-digital';
  return 'nedostupne';
}

export function minPrice(work) {
  const p = work.variants.filter(isAvailable).map((x) => x.price);
  return p.length ? Math.min(...p) : Infinity;
}

export function seriesWorks(seriesId) {
  return WORKS.filter((w) => w.series?.id === seriesId).sort((a, b) => a.series.part - b.series.part);
}

export function inCategory(work, catId) {
  if (work.category === catId || work.extraCategories?.includes(catId)) return true;
  const cat = getCategory(catId);
  return !!cat?.children?.some((c) => work.category === c || work.extraCategories?.includes(c));
}

export function variantLabel(variant) {
  return `${FORMATS[variant.format].label}${variant.edition && !['E-kniha'].includes(variant.edition) ? ' · ' + variant.edition : ''}`;
}
