// Game data: modes, positions and play styles, countries with flags, leagues, clubs, events.

const MODES = {
  intense: { label: 'Intensywna', step: 1, desc: 'Decyzje co sezon, pełna kontrola nad karierą.' },
  normal:  { label: 'Normalna',   step: 2, desc: 'Decyzje co 2 sezony, zrównoważone doświadczenie.' },
  express: { label: 'Ekspresowa', step: 3, desc: 'Decyzje co 3 sezony, żeby zagrać szybko.' },
};

const START_AGE = 16;
const END_AGE = 40;
const FIRST_YEAR = 2026;
const DRAFT_PICKS = 60;
const NBA_MIN_GAMES = 65;
// Projected draft pick for a draft score. NBA scouts weigh the current level and the potential
// equally, so the score is (OVR + POT) / 2.
const DRAFT_CENTER = score => 61 - (score - 72) * 4.2;

const POSITIONS = {
  PG: { name: 'Rozgrywający',      x: 50, y: 22, pts: 15, reb: 3.5, ast: 6.5 },
  SG: { name: 'Rzucający obrońca', x: 18, y: 42, pts: 17, reb: 4,   ast: 3.5 },
  SF: { name: 'Niski skrzydłowy',  x: 82, y: 42, pts: 15, reb: 5.5, ast: 3 },
  PF: { name: 'Silny skrzydłowy',  x: 27, y: 72, pts: 13, reb: 7.5, ast: 2 },
  C:  { name: 'Środkowy',          x: 68, y: 80, pts: 12, reb: 9.5, ast: 1.8 },
};

// Play styles belong to positions. base is the general player type that drives awards and
// development; pts/reb/ast multiply stats, clutch adds to the chance of each final-play option.
const STYLES = {
  PG: [
    { id: 'pg-floor',  base: 'playmaker', name: 'Mózg gry',               desc: 'Dużo asyst, dłużej trzyma formę',      pts: .95, reb: .95, ast: 1.4,  clutch: { pass: .18 } },
    { id: 'pg-scorer', base: 'shooter',   name: 'Rozgrywający-strzelec',  desc: 'Punkty z dystansu i z kozła',          pts: 1.15, reb: .9, ast: 1.05, clutch: { three: .15 } },
    { id: 'pg-slash',  base: 'slasher',   name: 'Penetrator',             desc: 'Szybkie wejścia, rośnie szybko',       pts: 1.08, reb: 1,  ast: 1.1,  clutch: { drive: .15 } },
  ],
  SG: [
    { id: 'sg-sniper', base: 'shooter',   name: 'Snajper',                desc: 'Najlepszy rzut za trzy w grze',        pts: 1.18, reb: .95, ast: .95, clutch: { three: .2 } },
    { id: 'sg-3d',     base: 'defender',  name: 'Trójki i obrona',        desc: 'Kryje najlepszego rywala i rzuca',     pts: .95, reb: 1.05, ast: .95, clutch: { three: .08, pass: .05 } },
    { id: 'sg-slash',  base: 'slasher',   name: 'Atleta',                 desc: 'Wsady i kontry, szybki spadek po 30',  pts: 1.08, reb: 1.1, ast: 1,   clutch: { drive: .15 } },
  ],
  SF: [
    { id: 'sf-scorer', base: 'shooter',   name: 'Skrzydłowy-strzelec',    desc: 'Punktuje z każdej pozycji',            pts: 1.15, reb: 1,  ast: 1,    clutch: { three: .12, drive: .05 } },
    { id: 'sf-2way',   base: 'defender',  name: 'Dwustronny skrzydłowy',  desc: 'Mocny w ataku i w obronie',            pts: 1,   reb: 1.1, ast: 1,    clutch: { drive: .06, pass: .06 } },
    { id: 'sf-point',  base: 'playmaker', name: 'Rozgrywający skrzydłowy', desc: 'Kreuje grę jak rozgrywający',         pts: .98, reb: 1.05, ast: 1.35, clutch: { pass: .15 } },
  ],
  PF: [
    { id: 'pf-stretch', base: 'shooter',  name: 'Rozciągający grę',       desc: 'Wysoki zawodnik rzucający za trzy',    pts: 1.1, reb: .95, ast: 1,    clutch: { three: .12 } },
    { id: 'pf-power',   base: 'big',      name: 'Siłacz',                 desc: 'Walczy pod koszem, dużo zbiórek',      pts: 1,   reb: 1.25, ast: .9,  clutch: { drive: .12 } },
    { id: 'pf-athlete', base: 'slasher',  name: 'Atletyczny skrzydłowy',  desc: 'Skacze najwyżej, szybki spadek po 30', pts: 1.05, reb: 1.15, ast: .95, clutch: { drive: .15 } },
  ],
  C: [
    { id: 'c-rim',     base: 'defender',  name: 'Obrońca obręczy',        desc: 'Bloki i zbiórki, nagrody za obronę',   pts: .9,  reb: 1.25, ast: .85, clutch: { drive: .08 } },
    { id: 'c-post',    base: 'big',       name: 'Podkoszowy',             desc: 'Klasyczna gra tyłem do kosza',         pts: 1.05, reb: 1.3, ast: .85, clutch: { drive: .14 } },
    { id: 'c-stretch', base: 'shooter',   name: 'Rozciągający środkowy',  desc: 'Środkowy z rzutem z dystansu',         pts: 1.1, reb: 1.05, ast: .95, clutch: { three: .1 } },
  ],
};

const styleById = id => Object.values(STYLES).flat().find(st => st.id === id);
const style = () => styleById(S.arch);
const isBase = base => style().base === base;

const INJURIES = [
  'Zerwane więzadło krzyżowe w kolanie',
  'Złamanie kości śródstopia',
  'Naderwane ścięgno Achillesa',
  'Poważne skręcenie stawu skokowego',
  'Uraz pleców i przepuklina dysku',
];

const MILESTONES = [
  { id: 'nbaDebut', badge: 'NBA', title: 'Debiut w NBA',                  test: () => inNba() },
  { id: 'pts5k', badge: '5K',    title: '5 000 punktów w karierze',      test: () => S.totals.pts >= 5000 },
  { id: 'pts10k', badge: '10K',   title: '10 000 punktów w karierze',     test: () => S.totals.pts >= 10000 },
  { id: 'pts20k', badge: '20K',   title: '20 000 punktów w karierze',     test: () => S.totals.pts >= 20000 },
  { id: 'pts30k', badge: '30K',   title: '30 000 punktów – legenda',      test: () => S.totals.pts >= 30000 },
  { id: 'g500', badge: '500',     title: '500 meczów w karierze',         test: () => S.totals.g >= 500 },
  { id: 'g1000', badge: '1000',    title: '1000 meczów w karierze',        test: () => S.totals.g >= 1000 },
  { id: 'nba500', badge: '500',   title: '500 meczów w NBA',              test: () => S.nbaGames >= 500 },
  { id: 'allstar', badge: 'ASG',  title: 'Pierwszy Mecz Gwiazd',          test: () => S.trophies.some(t => t.title === 'All-Star NBA') },
  { id: 'ring', badge: 'RING',     title: 'Pierwszy pierścień mistrza NBA', test: () => S.trophies.some(t => t.title === 'Mistrzostwo NBA') },
  { id: 'ovr90', badge: '90',    title: 'OVR 90 – światowa elita',       test: () => S.ovr >= 89.5 },
  { id: 'nat50', badge: '50',    title: '50 meczów w reprezentacji',     test: () => S.nat.g >= 50 },
  { id: 'money', badge: '€100M',    title: '€100M zarobków w karierze',     test: () => S.earned >= 1e8 },
];

// ---------- Countries ----------
// Flags are simplified and drawn as 30×20 SVG from basic shapes:
// ['h'|'v', color, [weight], ...] – horizontal/vertical stripes (a number after a color is its width)
// ['c', color, x, y, r]           – circle            ['s', color, x, y, r] – star
// ['t', color, width]             – triangle at the hoist
// ['p', color, x, y, w, h]        – rectangle         ['poly', color, [x, y, ...]] – polygon
// ['x', color, thickness]         – Nordic cross
// ['cr', color, thickness]        – centered cross    ['plus', color, x, y, size, thickness]
// ['d' | 'd2', color, thickness]  – diagonal band (d: bottom left → top right, d2: top left → bottom right)
// ['uj', x, y, w, h]              – Union Jack in the canton
// ['hc', color, x, y, r]          – lower half of a circle

// Countries with their own league in the game or hand-tuned settings.
// home – starting league; callup – OVR needed for the national team; medal – medal chance.
const COUNTRY_STATS = {
  POL: { home: 'POL', callup: 62, medal: .05 },
  USA: { home: 'HS',  callup: 82, medal: .75 },
  ESP: { home: 'ESP', callup: 72, medal: .35 },
  FRA: { home: 'FRA', callup: 73, medal: .4 },
  GER: { home: 'GER', callup: 70, medal: .3 },
  ITA: { home: 'ITA', callup: 70, medal: .15 },
  GRE: { home: 'GRE', callup: 70, medal: .2 },
  TUR: { home: 'TUR', callup: 70, medal: .12 },
  SRB: { home: 'ABA', callup: 72, medal: .4 },
  LTU: { home: 'LTU', callup: 68, medal: .15 },
  SLO: { home: 'ABA', callup: 68, medal: .15 },
  CRO: { home: 'ABA', callup: 67, medal: .08 },
  LAT: { home: 'LTU', callup: 66, medal: .06 },
  CAN: { home: 'HS',  callup: 75, medal: .3 },
  AUS: { home: 'AUS', callup: 72, medal: .3 },
  ARG: { home: 'ARG', callup: 68, medal: .12 },
  MNE: { home: 'ABA' }, BIH: { home: 'ABA' }, MKD: { home: 'ABA' }, EST: { home: 'LTU' },
  URU: { home: 'ARG' }, PAR: { home: 'ARG' }, CHI: { home: 'ARG' }, BOL: { home: 'ARG' }, PER: { home: 'ARG' },
};

// The region decides where players from countries without a league in the game start:
// E – European academies, A and F – US high schools, S and O – Australian league, M – Turkish league.
const REGION_HOME = { E: 'EUR', A: 'HS', F: 'HS', S: 'AUS', M: 'TUR', O: 'AUS' };

// [code, name, region, national team tier: 2 – strong, 1 – weaker, flag]
const COUNTRY_ROWS = [
  // Europe
  ['ALB', 'Albania', 'E', 1, [['h', '#e41e20'], ['c', '#000', 15, 10, 4]]],
  ['AND', 'Andora', 'E', 1, [['v', '#10069f', '#fedf00', '#d50032']]],
  ['ARM', 'Armenia', 'M', 1, [['h', '#d90012', '#0033a0', '#f2a800']]],
  ['AUT', 'Austria', 'E', 1, [['h', '#ed2939', '#fff', '#ed2939']]],
  ['AZE', 'Azerbejdżan', 'M', 1, [['h', '#00b5e2', '#ef3340', '#509e2f'], ['c', '#fff', 15, 10, 3]]],
  ['BLR', 'Białoruś', 'E', 1, [['h', '#c8313e', 2, '#4aa657', 1], ['p', '#fff', 0, 0, 3, 20]]],
  ['BEL', 'Belgia', 'E', 2, [['v', '#000', '#fdda24', '#ef3340']]],
  ['BIH', 'Bośnia i Hercegowina', 'E', 2, [['h', '#002395'], ['poly', '#fecb00', [8, 0, 22, 0, 22, 20]]]],
  ['BUL', 'Bułgaria', 'E', 2, [['h', '#fff', '#00966e', '#d62612']]],
  ['CRO', 'Chorwacja', 'E', 2, [['h', '#ff0000', '#fff', '#171796'], ['p', '#ff0000', 12.5, 6, 5, 8], ['p', '#fff', 12.5, 6, 2.5, 2.7], ['p', '#fff', 15, 8.7, 2.5, 2.7], ['p', '#fff', 12.5, 11.4, 2.5, 2.6]]],
  ['CYP', 'Cypr', 'E', 1, [['h', '#fff'], ['c', '#d57800', 15, 9, 4]]],
  ['MNE', 'Czarnogóra', 'E', 2, [['h', '#d4af37'], ['p', '#c40308', 1, 1, 28, 18], ['c', '#d4af37', 15, 10, 4]]],
  ['CZE', 'Czechy', 'E', 2, [['h', '#fff', '#d7141a'], ['t', '#11457e', 15]]],
  ['DEN', 'Dania', 'E', 1, [['h', '#c8102e'], ['x', '#fff', 3]]],
  ['EST', 'Estonia', 'E', 2, [['h', '#0072ce', '#000', '#fff']]],
  ['FIN', 'Finlandia', 'E', 2, [['h', '#fff'], ['x', '#002f6c', 3.5]]],
  ['FRA', 'Francja', 'E', 2, [['v', '#0055a4', '#fff', '#ef4135']]],
  ['GRE', 'Grecja', 'E', 2, [['h', '#0d5eaf', '#fff', '#0d5eaf', '#fff', '#0d5eaf', '#fff', '#0d5eaf', '#fff', '#0d5eaf'], ['p', '#0d5eaf', 0, 0, 11.1, 11.1], ['p', '#fff', 4.45, 0, 2.2, 11.1], ['p', '#fff', 0, 4.45, 11.1, 2.2]]],
  ['GEO', 'Gruzja', 'M', 2, [['h', '#fff'], ['cr', '#ff0000', 3.5]]],
  ['ESP', 'Hiszpania', 'E', 2, [['h', '#aa151b', 1, '#f1bf00', 2, '#aa151b', 1]]],
  ['NED', 'Holandia', 'E', 2, [['h', '#ae1c28', '#fff', '#21468b']]],
  ['IRL', 'Irlandia', 'E', 1, [['v', '#169b62', '#fff', '#ff883e']]],
  ['ISL', 'Islandia', 'E', 2, [['h', '#02529c'], ['x', '#fff', 5], ['x', '#dc1e35', 2.4]]],
  ['ISR', 'Izrael', 'E', 2, [['h', '#fff'], ['p', '#0038b8', 0, 2, 30, 2.5], ['p', '#0038b8', 0, 15.5, 30, 2.5], ['s', '#0038b8', 15, 10, 3.6]]],
  ['KOS', 'Kosowo', 'E', 1, [['h', '#244aa5'], ['c', '#d0a650', 15, 11, 3.5]]],
  ['LIE', 'Liechtenstein', 'E', 1, [['h', '#002b7f', '#ce1126'], ['c', '#ffd83d', 7, 5, 1.8]]],
  ['LTU', 'Litwa', 'E', 2, [['h', '#fdb913', '#006a44', '#c1272d']]],
  ['LUX', 'Luksemburg', 'E', 1, [['h', '#ed2939', '#fff', '#00a1de']]],
  ['LAT', 'Łotwa', 'E', 2, [['h', '#9e3039', 2, '#fff', 1, '#9e3039', 2]]],
  ['MKD', 'Macedonia Północna', 'E', 2, [['h', '#d20000'], ['d', '#ffe600', 2.4], ['d2', '#ffe600', 2.4], ['p', '#ffe600', 13.8, 0, 2.4, 20], ['p', '#ffe600', 0, 8.8, 30, 2.4], ['c', '#ffe600', 15, 10, 3.6], ['c', '#d20000', 15, 10, 2.9], ['c', '#ffe600', 15, 10, 2.3]]],
  ['MLT', 'Malta', 'E', 1, [['v', '#fff', '#cf142b']]],
  ['MDA', 'Mołdawia', 'E', 1, [['v', '#0046ae', '#ffd200', '#cc092f']]],
  ['MON', 'Monako', 'E', 1, [['h', '#ce1126', '#fff']]],
  ['GER', 'Niemcy', 'E', 2, [['h', '#000', '#dd0000', '#ffce00']]],
  ['NOR', 'Norwegia', 'E', 1, [['h', '#ba0c2f'], ['x', '#fff', 5], ['x', '#00205b', 2.4]]],
  ['POL', 'Polska', 'E', 2, [['h', '#fff', '#dc143c']]],
  ['POR', 'Portugalia', 'E', 1, [['v', '#006600', 2, '#ff0000', 3], ['c', '#ffe900', 12, 10, 3.5]]],
  ['RUS', 'Rosja', 'E', 2, [['h', '#fff', '#0039a6', '#d52b1e']]],
  ['ROU', 'Rumunia', 'E', 2, [['v', '#002b7f', '#fcd116', '#ce1126']]],
  ['SMR', 'San Marino', 'E', 1, [['h', '#fff', '#5eb6e4']]],
  ['SRB', 'Serbia', 'E', 2, [['h', '#c6363c', '#0c4076', '#fff'], ['p', '#c6363c', 7, 5, 5, 9], ['c', '#fff', 9.5, 9, 1.5]]],
  ['SVK', 'Słowacja', 'E', 1, [['h', '#fff', '#0b4ea2', '#ee1c25'], ['poly', '#fff', [6.5, 4.5, 14, 4.5, 14, 12, 10.25, 15.5, 6.5, 12]], ['poly', '#ee1c25', [7.3, 5.2, 13.2, 5.2, 13.2, 11.6, 10.25, 14.4, 7.3, 11.6]], ['plus', '#fff', 10.25, 9, 5, 1.2]]],
  ['SLO', 'Słowenia', 'E', 2, [['h', '#fff', '#0000ff', '#ff0000'], ['poly', '#0000ff', [6, 4, 11, 4, 11, 10, 8.5, 12, 6, 10]]]],
  ['SUI', 'Szwajcaria', 'E', 1, [['h', '#d52b1e'], ['plus', '#fff', 15, 10, 11, 3.6]]],
  ['SWE', 'Szwecja', 'E', 2, [['h', '#006aa7'], ['x', '#fecc00', 3]]],
  ['TUR', 'Turcja', 'E', 2, [['h', '#e30a17'], ['c', '#fff', 11, 10, 5], ['c', '#e30a17', 12.3, 10, 4], ['s', '#fff', 17.2, 10, 2]]],
  ['UKR', 'Ukraina', 'E', 2, [['h', '#0057b7', '#ffd700']]],
  ['VAT', 'Watykan', 'E', 1, [['v', '#ffe000', '#fff']]],
  ['HUN', 'Węgry', 'E', 2, [['h', '#ce2939', '#fff', '#477050']]],
  ['GBR', 'Wielka Brytania', 'E', 2, [['uj', 0, 0, 30, 20]]],
  ['ITA', 'Włochy', 'E', 2, [['v', '#009246', '#fff', '#ce2b37']]],

  // North and Central America, Caribbean
  ['ANT', 'Antigua i Barbuda', 'A', 1, [['h', '#ce1126'], ['poly', '#000', [3, 0, 27, 0, 15, 20]], ['poly', '#0072c6', [7.5, 7.5, 22.5, 7.5, 15, 20]], ['poly', '#fff', [10.4, 12.5, 19.6, 12.5, 15, 20]], ['c', '#fcd116', 15, 5, 2.4]]],
  ['BAH', 'Bahamy', 'A', 2, [['h', '#00abc9', '#fae042', '#00abc9'], ['t', '#000', 12]]],
  ['BAR', 'Barbados', 'A', 1, [['v', '#00267f', '#ffc726', '#00267f']]],
  ['BIZ', 'Belize', 'A', 1, [['h', '#ce1126', 1, '#003f87', 8, '#ce1126', 1], ['c', '#fff', 15, 10, 5]]],
  ['DMA', 'Dominika', 'A', 1, [['h', '#006b3f'], ['cr', '#fcd116', 3], ['c', '#d41c30', 15, 10, 4]]],
  ['DOM', 'Dominikana', 'A', 2, [['h', '#002d62'], ['p', '#ce1126', 16, 0, 14, 9], ['p', '#ce1126', 0, 11, 14, 9], ['cr', '#fff', 2]]],
  ['GRN', 'Grenada', 'A', 1, [['h', '#ce1126'], ['p', '#007a5e', 2, 2, 26, 16], ['poly', '#fcd116', [2, 2, 28, 2, 15, 10]], ['poly', '#fcd116', [2, 18, 28, 18, 15, 10]], ['c', '#ce1126', 15, 10, 2]]],
  ['GUA', 'Gwatemala', 'A', 1, [['v', '#4997d0', '#fff', '#4997d0']]],
  ['HAI', 'Haiti', 'A', 1, [['h', '#00209f', '#d21034']]],
  ['HON', 'Honduras', 'A', 1, [['h', '#0073cf', '#fff', '#0073cf'], ['s', '#0073cf', 15, 10, 1.6]]],
  ['JAM', 'Jamajka', 'A', 1, [['h', '#009b3a'], ['poly', '#000', [0, 1.5, 0, 18.5, 12.5, 10]], ['poly', '#000', [30, 1.5, 30, 18.5, 17.5, 10]], ['d', '#fed100', 3], ['d2', '#fed100', 3]]],
  ['CAN', 'Kanada', 'A', 2, [['v', '#d80621', 1, '#fff', 2, '#d80621', 1], ['s', '#d80621', 15, 10, 3.8]]],
  ['CRC', 'Kostaryka', 'A', 1, [['h', '#002b7f', 1, '#fff', 1, '#ce1126', 2, '#fff', 1, '#002b7f', 1]]],
  ['CUB', 'Kuba', 'A', 1, [['h', '#002a8f', '#fff', '#002a8f', '#fff', '#002a8f'], ['t', '#cf142b', 13], ['s', '#fff', 4.5, 10, 2.2]]],
  ['MEX', 'Meksyk', 'A', 2, [['v', '#006847', '#fff', '#ce1126'], ['c', '#8c5a2b', 15, 10, 2.5]]],
  ['NCA', 'Nikaragua', 'A', 1, [['h', '#0067c6', '#fff', '#0067c6'], ['c', '#c2b75c', 15, 10, 1.6]]],
  ['PAN', 'Panama', 'A', 2, [['h', '#fff'], ['p', '#d21034', 15, 0, 15, 10], ['p', '#005293', 0, 10, 15, 10], ['s', '#005293', 7.5, 5, 2.2], ['s', '#d21034', 22.5, 15, 2.2]]],
  ['PUR', 'Portoryko', 'A', 2, [['h', '#ed0000', '#fff', '#ed0000', '#fff', '#ed0000'], ['t', '#0050f0', 13], ['s', '#fff', 4.5, 10, 2.2]]],
  ['SKN', 'Saint Kitts i Nevis', 'A', 1, [['h', '#009e49'], ['poly', '#ce1126', [30, 0, 30, 20, 0, 20]], ['d', '#fcd116', 9], ['d', '#000', 6], ['s', '#fff', 12, 12, 1.4], ['s', '#fff', 18, 8, 1.4]]],
  ['LCA', 'Saint Lucia', 'A', 1, [['h', '#65cfff'], ['poly', '#fff', [15, 3, 22, 17, 8, 17]], ['poly', '#000', [15, 5, 20.5, 17, 9.5, 17]], ['poly', '#fcd116', [15, 11, 21, 17, 9, 17]]]],
  ['VIN', 'Saint Vincent i Grenadyny', 'A', 1, [['v', '#0072c6', 1, '#fcd116', 2, '#009e60', 1], ['c', '#009e60', 15, 10, 2]]],
  ['ESA', 'Salwador', 'A', 1, [['h', '#0047ab', '#fff', '#0047ab'], ['c', '#ffcc00', 15, 10, 1.8]]],
  ['TTO', 'Trynidad i Tobago', 'A', 1, [['h', '#ce1126'], ['d2', '#fff', 9], ['d2', '#000', 6]]],
  ['USA', 'USA', 'A', 2, [['h', '#b22234', '#fff', '#b22234', '#fff', '#b22234', '#fff', '#b22234', '#fff', '#b22234', '#fff', '#b22234', '#fff', '#b22234'], ['p', '#3c3b6e', 0, 0, 12, 10.8]]],

  // South America
  ['ARG', 'Argentyna', 'A', 2, [['h', '#74acdf', '#fff', '#74acdf'], ['c', '#f6b40e', 15, 10, 2]]],
  ['BOL', 'Boliwia', 'A', 1, [['h', '#d52b1e', '#f9e300', '#007934']]],
  ['BRA', 'Brazylia', 'A', 2, [['h', '#009c3b'], ['poly', '#ffdf00', [3, 10, 15, 2, 27, 10, 15, 18]], ['c', '#002776', 15, 10, 4.2]]],
  ['CHI', 'Chile', 'A', 1, [['h', '#fff', '#d52b1e'], ['p', '#0039a6', 0, 0, 10, 10], ['s', '#fff', 5, 5, 2.2]]],
  ['ECU', 'Ekwador', 'A', 1, [['h', '#ffd100', 2, '#0072ce', 1, '#ef3340', 1], ['c', '#d4a017', 15, 9, 2.5]]],
  ['GUY', 'Gujana', 'A', 1, [['h', '#009e49'], ['t', '#fff', 30], ['t', '#fcd116', 28], ['t', '#000', 15], ['t', '#ce1126', 13.5]]],
  ['COL', 'Kolumbia', 'A', 1, [['h', '#fcd116', 2, '#003893', 1, '#ce1126', 1]]],
  ['PAR', 'Paragwaj', 'A', 1, [['h', '#d52b1e', '#fff', '#0038a8'], ['c', '#c8a400', 15, 10, 1.6]]],
  ['PER', 'Peru', 'A', 1, [['v', '#d91023', '#fff', '#d91023']]],
  ['SUR', 'Surinam', 'A', 1, [['h', '#377e3f', 2, '#fff', 1, '#b40a2d', 4, '#fff', 1, '#377e3f', 2], ['s', '#ecc81d', 15, 10, 2.5]]],
  ['URU', 'Urugwaj', 'A', 2, [['h', '#fff', '#0038a8', '#fff', '#0038a8', '#fff', '#0038a8', '#fff', '#0038a8', '#fff'], ['p', '#fff', 0, 0, 11, 11], ['c', '#fcd116', 5.5, 5.5, 2.5]]],
  ['VEN', 'Wenezuela', 'A', 2, [['h', '#ffcc00', '#00247d', '#cf142b']]],

  // Africa
  ['ALG', 'Algieria', 'F', 1, [['v', '#006233', '#fff'], ['c', '#d21034', 15, 10, 4.5], ['c', '#fff', 16.3, 10, 3.7], ['s', '#d21034', 17.5, 10, 1.6]]],
  ['ANG', 'Angola', 'F', 2, [['h', '#cc092f', '#000'], ['c', '#ffcb00', 15, 10, 3], ['c', '#cc092f', 15, 10, 2], ['s', '#ffcb00', 15, 10, 1.4]]],
  ['BEN', 'Benin', 'F', 1, [['h', '#fcd116', '#e8112d'], ['p', '#008751', 0, 0, 12, 20]]],
  ['BOT', 'Botswana', 'F', 1, [['h', '#75aadb', 9, '#fff', 1, '#000', 3, '#fff', 1, '#75aadb', 9]]],
  ['BUR', 'Burkina Faso', 'F', 1, [['h', '#ef2b2d', '#009e49'], ['s', '#fcd116', 15, 10, 2.5]]],
  ['BDI', 'Burundi', 'F', 1, [['h', '#ce1126'], ['poly', '#1eb53a', [0, 0, 15, 10, 0, 20]], ['poly', '#1eb53a', [30, 0, 15, 10, 30, 20]], ['d', '#fff', 2.5], ['d2', '#fff', 2.5], ['c', '#fff', 15, 10, 4.5], ['s', '#ce1126', 15, 10, 1.5]]],
  ['CHA', 'Czad', 'F', 1, [['v', '#002664', '#fecb00', '#c60c30']]],
  ['COD', 'Demokratyczna Republika Konga', 'F', 1, [['h', '#007fff'], ['d', '#f7d618', 9], ['d', '#ce1021', 6], ['s', '#f7d618', 5, 4, 2.5]]],
  ['DJI', 'Dżibuti', 'F', 1, [['h', '#6ab2e7', '#12ad2b'], ['t', '#fff', 14], ['s', '#d7141a', 4.5, 10, 1.8]]],
  ['EGY', 'Egipt', 'F', 2, [['h', '#ce1126', '#fff', '#000'], ['c', '#c09300', 15, 10, 1.8]]],
  ['ERI', 'Erytrea', 'F', 1, [['h', '#12ad2b', '#4189dd'], ['poly', '#ea0437', [0, 0, 30, 10, 0, 20]], ['c', '#ffc726', 7, 10, 3]]],
  ['SWZ', 'Eswatini', 'F', 1, [['h', '#3e5eb9', 3, '#ffd900', 1, '#b10c0c', 8, '#ffd900', 1, '#3e5eb9', 3], ['c', '#fff', 15, 10, 3], ['hc', '#000', 15, 10, 3]]],
  ['ETH', 'Etiopia', 'F', 1, [['h', '#078930', '#fcdd09', '#da121a'], ['c', '#0f47af', 15, 10, 4.5], ['s', '#fcdd09', 15, 10, 2.6]]],
  ['GAB', 'Gabon', 'F', 1, [['h', '#009e60', '#fcd116', '#3a75c4']]],
  ['GAM', 'Gambia', 'F', 1, [['h', '#ce1126', 6, '#fff', 1, '#0c1c8c', 4, '#fff', 1, '#3a7728', 6]]],
  ['GHA', 'Ghana', 'F', 1, [['h', '#ce1126', '#fcd116', '#006b3f'], ['s', '#000', 15, 10, 2.8]]],
  ['GUI', 'Gwinea', 'F', 1, [['v', '#ce1126', '#fcd116', '#009460']]],
  ['GBS', 'Gwinea Bissau', 'F', 1, [['h', '#ffce00', '#009e49'], ['p', '#ce1126', 0, 0, 10, 20], ['s', '#000', 5, 10, 2.3]]],
  ['GEQ', 'Gwinea Równikowa', 'F', 1, [['h', '#3e9a00', '#fff', '#e32118'], ['t', '#0073ce', 9]]],
  ['CMR', 'Kamerun', 'F', 2, [['v', '#007a5e', '#ce1126', '#fcd116'], ['s', '#fcd116', 15, 10, 2.5]]],
  ['KEN', 'Kenia', 'F', 1, [['h', '#000', 5, '#fff', 1, '#bb0000', 5, '#fff', 1, '#006600', 5], ['poly', '#bb0000', [15, 3, 18, 10, 15, 17, 12, 10]]]],
  ['COM', 'Komory', 'F', 1, [['h', '#ffc61e', '#fff', '#ce1126', '#3a75c4'], ['t', '#3d8e33', 13], ['c', '#fff', 5, 10, 3], ['c', '#3d8e33', 6, 10, 2.6]]],
  ['CGO', 'Kongo', 'F', 1, [['h', '#009543'], ['poly', '#dc241f', [30, 0, 30, 20, 0, 20]], ['d', '#fbde4a', 8]]],
  ['LES', 'Lesotho', 'F', 1, [['h', '#00209f', '#fff', '#009543'], ['c', '#000', 15, 10, 2.2]]],
  ['LBR', 'Liberia', 'F', 1, [['h', '#bf0a30', '#fff', '#bf0a30', '#fff', '#bf0a30', '#fff', '#bf0a30', '#fff', '#bf0a30', '#fff', '#bf0a30'], ['p', '#002868', 0, 0, 10, 9.1], ['s', '#fff', 5, 4.5, 2.6]]],
  ['LBA', 'Libia', 'F', 1, [['h', '#e70013', 1, '#000', 2, '#239e46', 1], ['c', '#fff', 15, 10, 3.2], ['c', '#000', 16, 10, 2.6], ['s', '#fff', 17.5, 10, 1.3]]],
  ['MAD', 'Madagaskar', 'F', 1, [['h', '#fc3d32', '#007e3a'], ['p', '#fff', 0, 0, 10, 20]]],
  ['MAW', 'Malawi', 'F', 1, [['h', '#000', '#ce1126', '#339e35'], ['c', '#ce1126', 15, 6.6, 3]]],
  ['MLI', 'Mali', 'F', 2, [['v', '#14b53a', '#fcd116', '#ce1126']]],
  ['MAR', 'Maroko', 'F', 1, [['h', '#c1272d'], ['s', '#006233', 15, 10, 4]]],
  ['MTN', 'Mauretania', 'F', 1, [['h', '#cd2a3e', 1, '#00a95c', 8, '#cd2a3e', 1], ['c', '#ffd700', 15, 9.5, 4], ['c', '#00a95c', 15, 8, 4], ['s', '#ffd700', 15, 6, 1.6]]],
  ['MRI', 'Mauritius', 'F', 1, [['h', '#ea2839', '#1a206d', '#ffd500', '#00a551']]],
  ['MOZ', 'Mozambik', 'F', 1, [['h', '#007168', 6, '#fff', 1, '#000', 6, '#fff', 1, '#fce100', 6], ['t', '#d21034', 13], ['s', '#fce100', 4.5, 10, 2.2]]],
  ['NAM', 'Namibia', 'F', 1, [['h', '#003580'], ['poly', '#009543', [30, 0, 30, 20, 0, 20]], ['d', '#fff', 9], ['d', '#d21034', 6.5], ['s', '#ffce00', 6, 5, 2.2]]],
  ['NIG', 'Niger', 'F', 1, [['h', '#e05206', '#fff', '#0db02b'], ['c', '#e05206', 15, 10, 2]]],
  ['NGR', 'Nigeria', 'F', 2, [['v', '#008751', '#fff', '#008751']]],
  ['RSA', 'RPA', 'F', 1, [['h', '#e03c31', '#002395'], ['p', '#fff', 0, 6.7, 30, 6.6], ['p', '#007a4d', 0, 8, 30, 4], ['poly', '#fff', [0, 0, 15, 10, 0, 20]], ['poly', '#007a4d', [0, 1.5, 13, 10, 0, 18.5]], ['poly', '#ffb612', [0, 3.5, 10, 10, 0, 16.5]], ['poly', '#000', [0, 5, 8, 10, 0, 15]]]],
  ['CPV', 'Republika Zielonego Przylądka', 'F', 1, [['h', '#003893', 6, '#fff', 1, '#cf2027', 1, '#fff', 1, '#003893', 3]]],
  ['CAF', 'Republika Środkowoafrykańska', 'F', 1, [['h', '#003082', '#fff', '#289728', '#ffce00'], ['p', '#d21034', 12, 0, 6, 20], ['s', '#ffce00', 4, 2.5, 1.5]]],
  ['RWA', 'Rwanda', 'F', 1, [['h', '#00a1de', 2, '#fad201', 1, '#20603d', 1], ['c', '#fad201', 24, 5, 2]]],
  ['SEN', 'Senegal', 'F', 2, [['v', '#00853f', '#fdef42', '#e31b23'], ['s', '#00853f', 15, 10, 2.5]]],
  ['SEY', 'Seszele', 'F', 1, [['h', '#003f87'], ['poly', '#fcd856', [0, 20, 10, 0, 20, 0]], ['poly', '#d62828', [0, 20, 20, 0, 30, 0, 30, 7]], ['poly', '#fff', [0, 20, 30, 7, 30, 13]], ['poly', '#007a3d', [0, 20, 30, 13, 30, 20]]]],
  ['SLE', 'Sierra Leone', 'F', 1, [['h', '#1eb53a', '#fff', '#0072c6']]],
  ['SOM', 'Somalia', 'F', 1, [['h', '#4189dd'], ['s', '#fff', 15, 10, 4]]],
  ['SUD', 'Sudan', 'F', 1, [['h', '#d21034', '#fff', '#000'], ['t', '#007229', 12]]],
  ['SSD', 'Sudan Południowy', 'F', 2, [['h', '#000', 6, '#fff', 1, '#da121a', 6, '#fff', 1, '#078930', 6], ['t', '#0f47af', 12], ['s', '#fcdd09', 4.5, 10, 2]]],
  ['TAN', 'Tanzania', 'F', 1, [['h', '#1eb53a'], ['poly', '#00a3dd', [30, 0, 30, 20, 0, 20]], ['d', '#fcd116', 9], ['d', '#000', 6]]],
  ['TOG', 'Togo', 'F', 1, [['h', '#006a4e', '#ffce00', '#006a4e', '#ffce00', '#006a4e'], ['p', '#d21034', 0, 0, 12, 12], ['s', '#fff', 6, 6, 2.5]]],
  ['TUN', 'Tunezja', 'F', 2, [['h', '#e70013'], ['c', '#fff', 15, 10, 5], ['c', '#e70013', 15.4, 10, 3.6], ['c', '#fff', 16.6, 10, 2.9], ['s', '#e70013', 16.6, 10, 1.9]]],
  ['UGA', 'Uganda', 'F', 1, [['h', '#000', '#fcdc04', '#d90000', '#000', '#fcdc04', '#d90000'], ['c', '#fff', 15, 10, 3.5]]],
  ['CIV', 'Wybrzeże Kości Słoniowej', 'F', 2, [['v', '#f77f00', '#fff', '#009e60']]],
  ['STP', 'Wyspy Świętego Tomasza i Książęca', 'F', 1, [['h', '#12ad2b', 1, '#ffce00', 2, '#12ad2b', 1], ['t', '#d21034', 9], ['s', '#000', 12.5, 10, 1.8], ['s', '#000', 19, 10, 1.8]]],
  ['ZAM', 'Zambia', 'F', 1, [['h', '#198a00'], ['p', '#de2010', 19, 8, 3.6, 12], ['p', '#000', 22.6, 8, 3.7, 12], ['p', '#ef7d00', 26.3, 8, 3.7, 12]]],
  ['ZIM', 'Zimbabwe', 'F', 1, [['h', '#319208', '#ffd200', '#de2010', '#000', '#de2010', '#ffd200', '#319208'], ['t', '#fff', 12], ['s', '#de2010', 4, 10, 2]]],

  // Asia and the Middle East
  ['AFG', 'Afganistan', 'M', 1, [['v', '#000', '#be0000', '#009900']]],
  ['KSA', 'Arabia Saudyjska', 'M', 1, [['h', '#006c35'], ['p', '#fff', 7, 7, 16, 2], ['p', '#fff', 9, 12, 12, 1]]],
  ['BRN', 'Bahrajn', 'M', 1, [['v', '#fff', 1, '#ce1126', 3]]],
  ['BAN', 'Bangladesz', 'S', 1, [['h', '#006a4e'], ['c', '#f42a41', 13.5, 10, 5.5]]],
  ['BHU', 'Bhutan', 'S', 1, [['poly', '#ffd520', [0, 0, 30, 0, 0, 20]], ['poly', '#ff4e12', [30, 0, 30, 20, 0, 20]], ['c', '#fff', 15, 10, 3]]],
  ['BRU', 'Brunei', 'S', 1, [['h', '#f7e017'], ['d2', '#fff', 6], ['d2', '#000', 3], ['c', '#cf1126', 15, 10, 3]]],
  ['CHN', 'Chiny', 'S', 2, [['h', '#ee1c25'], ['s', '#ffff00', 5, 5, 3], ['s', '#ffff00', 10, 2, 1], ['s', '#ffff00', 12, 4, 1], ['s', '#ffff00', 12, 7, 1], ['s', '#ffff00', 10, 9, 1]]],
  ['PHI', 'Filipiny', 'S', 2, [['h', '#0038a8', '#ce1126'], ['t', '#fff', 15], ['c', '#fcd116', 5, 10, 2.2]]],
  ['IND', 'Indie', 'S', 1, [['h', '#ff9933', '#fff', '#138808'], ['c', '#000080', 15, 10, 2.2], ['c', '#fff', 15, 10, 1.6]]],
  ['INA', 'Indonezja', 'S', 1, [['h', '#ce1126', '#fff']]],
  ['IRQ', 'Irak', 'M', 1, [['h', '#ce1126', '#fff', '#000'], ['p', '#007a3d', 9, 8.5, 12, 3]]],
  ['IRI', 'Iran', 'M', 2, [['h', '#239f40', '#fff', '#da0000'], ['c', '#da0000', 15, 10, 1.8]]],
  ['JPN', 'Japonia', 'S', 2, [['h', '#fff'], ['c', '#bc002d', 15, 10, 6]]],
  ['YEM', 'Jemen', 'M', 1, [['h', '#ce1126', '#fff', '#000']]],
  ['JOR', 'Jordania', 'M', 2, [['h', '#000', '#fff', '#007a3d'], ['t', '#ce1126', 14], ['s', '#fff', 5, 10, 1.5]]],
  ['CAM', 'Kambodża', 'S', 1, [['h', '#032ea1', 1, '#e00025', 2, '#032ea1', 1], ['p', '#fff', 11, 6, 8, 8]]],
  ['QAT', 'Katar', 'M', 1, [['v', '#fff', 1, '#8a1538', 3]]],
  ['KAZ', 'Kazachstan', 'M', 2, [['h', '#00afca'], ['c', '#fec50c', 15, 9, 3.5]]],
  ['KGZ', 'Kirgistan', 'M', 1, [['h', '#e8112d'], ['c', '#ffef00', 15, 10, 5], ['c', '#e8112d', 15, 10, 3]]],
  ['KOR', 'Korea Południowa', 'S', 2, [['h', '#fff'], ['c', '#cd2e3a', 15, 10, 5], ['hc', '#0047a0', 15, 10, 5], ['p', '#000', 4, 3, 4, 1], ['p', '#000', 22, 3, 4, 1], ['p', '#000', 4, 16, 4, 1], ['p', '#000', 22, 16, 4, 1]]],
  ['PRK', 'Korea Północna', 'S', 1, [['h', '#024fa2', 6, '#fff', 1, '#ed1c27', 22, '#fff', 1, '#024fa2', 6], ['c', '#fff', 11, 10, 4], ['s', '#ed1c27', 11, 10, 3.5]]],
  ['KUW', 'Kuwejt', 'M', 1, [['h', '#007a3d', '#fff', '#ce1126'], ['poly', '#000', [0, 0, 8, 6.67, 8, 13.33, 0, 20]]]],
  ['LAO', 'Laos', 'S', 1, [['h', '#ce1126', 1, '#002868', 2, '#ce1126', 1], ['c', '#fff', 15, 10, 4]]],
  ['LBN', 'Liban', 'M', 2, [['h', '#ed1c24', 1, '#fff', 2, '#ed1c24', 1], ['poly', '#00a651', [15, 6, 19, 14, 11, 14]]]],
  ['MDV', 'Malediwy', 'S', 1, [['h', '#d21034'], ['p', '#007e3a', 7, 5, 16, 10], ['c', '#fff', 15, 10, 3.3], ['c', '#007e3a', 16.2, 10, 2.8]]],
  ['MAS', 'Malezja', 'S', 1, [['h', '#cc0001', '#fff', '#cc0001', '#fff', '#cc0001', '#fff', '#cc0001', '#fff', '#cc0001', '#fff', '#cc0001', '#fff', '#cc0001', '#fff'], ['p', '#010066', 0, 0, 15, 11.4], ['c', '#fc0', 6.5, 5.7, 3.2], ['c', '#010066', 7.5, 5.7, 2.6], ['s', '#fc0', 11, 5.7, 2]]],
  ['MYA', 'Mjanma', 'S', 1, [['h', '#fecb00', '#34b233', '#ea2839'], ['s', '#fff', 15, 10.5, 5.5]]],
  ['MGL', 'Mongolia', 'S', 1, [['v', '#c4272f', '#015197', '#c4272f'], ['c', '#f9cf02', 5, 9, 2]]],
  ['NEP', 'Nepal', 'S', 1, [['poly', '#003893', [0, 0, 20, 10, 8, 10, 20, 20, 0, 20]], ['poly', '#dc143c', [1.5, 2, 16, 9.5, 5, 9.5, 16, 18.8, 1.5, 18.8]], ['c', '#fff', 5.5, 6, 1.5], ['c', '#fff', 5.5, 14.5, 2]]],
  ['OMA', 'Oman', 'M', 1, [['h', '#fff', '#db161b', '#008000'], ['p', '#db161b', 0, 0, 8, 20]]],
  ['PAK', 'Pakistan', 'S', 1, [['v', '#fff', 1, '#01411c', 3], ['c', '#fff', 19, 10, 5], ['c', '#01411c', 20.5, 9, 4.4], ['s', '#fff', 22, 7, 1.6]]],
  ['PLE', 'Palestyna', 'M', 1, [['h', '#000', '#fff', '#007a3d'], ['t', '#ce1126', 12]]],
  ['SGP', 'Singapur', 'S', 1, [['h', '#ef3340', '#fff'], ['c', '#fff', 6, 5, 3.2], ['c', '#ef3340', 7.3, 5, 3]]],
  ['SRI', 'Sri Lanka', 'S', 1, [['h', '#ffbe29'], ['p', '#00534e', 1.5, 1.5, 3.5, 17], ['p', '#eb7400', 5, 1.5, 3.5, 17], ['p', '#8d153a', 9.5, 1.5, 19, 17], ['c', '#ffbe29', 19, 10, 3]]],
  ['SYR', 'Syria', 'M', 1, [['h', '#007a3d', '#fff', '#000'], ['s', '#ce1126', 10, 10, 1.6], ['s', '#ce1126', 15, 10, 1.6], ['s', '#ce1126', 20, 10, 1.6]]],
  ['TJK', 'Tadżykistan', 'M', 1, [['h', '#cc0000', 2, '#fff', 3, '#006600', 2], ['c', '#f8c300', 15, 10, 1.8]]],
  ['THA', 'Tajlandia', 'S', 1, [['h', '#a51931', 1, '#f4f5f8', 1, '#2d2a4a', 2, '#f4f5f8', 1, '#a51931', 1]]],
  ['TPE', 'Tajwan', 'S', 1, [['h', '#fe0000'], ['p', '#000095', 0, 0, 15, 10], ['c', '#fff', 7.5, 5, 2.5]]],
  ['TLS', 'Timor Wschodni', 'S', 1, [['h', '#dc241f'], ['t', '#ffc726', 15], ['t', '#000', 10], ['s', '#fff', 3.5, 10, 1.8]]],
  ['TKM', 'Turkmenistan', 'M', 1, [['h', '#00843d'], ['p', '#d22630', 4, 0, 6, 20], ['c', '#fff', 16, 6, 2.5], ['c', '#00843d', 17, 6, 2.2]]],
  ['UZB', 'Uzbekistan', 'M', 1, [['h', '#0099b5', 10, '#ce1126', 1, '#fff', 9, '#ce1126', 1, '#1eb53a', 10], ['c', '#fff', 5, 3.5, 2], ['c', '#0099b5', 6, 3.5, 1.8]]],
  ['VIE', 'Wietnam', 'S', 1, [['h', '#da251d'], ['s', '#ffff00', 15, 10, 5]]],
  ['UAE', 'Zjednoczone Emiraty Arabskie', 'M', 1, [['h', '#00732f', '#fff', '#000'], ['p', '#ff0000', 0, 0, 8, 20]]],

  // Australia and Oceania
  ['AUS', 'Australia', 'O', 2, [['h', '#012169'], ['uj', 0, 0, 15, 10], ['s', '#fff', 7.5, 15, 2.6], ['s', '#fff', 23, 4.5, 1.3], ['s', '#fff', 23, 15.5, 1.3], ['s', '#fff', 19.5, 9, 1.2], ['s', '#fff', 26.5, 8, 1.2]]],
  ['FIJ', 'Fidżi', 'O', 1, [['h', '#68bfe5'], ['uj', 0, 0, 15, 10], ['p', '#fff', 19, 6, 7, 8], ['p', '#ce1126', 19, 6, 7, 2]]],
  ['KIR', 'Kiribati', 'O', 1, [['h', '#ce1126', 5, '#fff', 1, '#003f87', 1, '#fff', 1, '#003f87', 1, '#fff', 1, '#003f87', 1], ['c', '#fcd116', 15, 9, 3]]],
  ['FSM', 'Mikronezja', 'O', 1, [['h', '#75b2dd'], ['s', '#fff', 15, 5, 1.6], ['s', '#fff', 10, 10, 1.6], ['s', '#fff', 20, 10, 1.6], ['s', '#fff', 15, 15, 1.6]]],
  ['NRU', 'Nauru', 'O', 1, [['h', '#002b7f', 9, '#ffc61e', 1, '#002b7f', 10], ['s', '#fff', 8, 14, 2]]],
  ['NZL', 'Nowa Zelandia', 'O', 2, [['h', '#012169'], ['uj', 0, 0, 15, 10], ['s', '#c8102e', 23, 5, 1.4], ['s', '#c8102e', 20, 10, 1.4], ['s', '#c8102e', 26, 9, 1.4], ['s', '#c8102e', 23, 15, 1.6]]],
  ['PLW', 'Palau', 'O', 1, [['h', '#4aadd6'], ['c', '#ffde00', 13, 10, 5]]],
  ['PNG', 'Papua-Nowa Gwinea', 'O', 1, [['poly', '#000', [0, 0, 30, 20, 0, 20]], ['poly', '#ce1126', [0, 0, 30, 0, 30, 20]], ['s', '#fff', 8, 13, 1.3], ['s', '#fff', 6, 16, 1], ['c', '#fcd116', 21, 6, 2.5]]],
  ['SAM', 'Samoa', 'O', 1, [['h', '#ce1126'], ['p', '#002b7f', 0, 0, 15, 10], ['s', '#fff', 7.5, 5, 2]]],
  ['TGA', 'Tonga', 'O', 1, [['h', '#c10000'], ['p', '#fff', 0, 0, 12, 10], ['plus', '#c10000', 6, 5, 6, 2]]],
  ['TUV', 'Tuvalu', 'O', 1, [['h', '#5b97b1'], ['uj', 0, 0, 15, 10], ['s', '#ffce00', 20, 8, 1.2], ['s', '#ffce00', 24, 12, 1.2], ['s', '#ffce00', 26, 5, 1.2]]],
  ['VAN', 'Vanuatu', 'O', 1, [['h', '#d21034', '#009543'], ['t', '#000', 13], ['p', '#fdce12', 13, 9, 17, 2]]],
  ['MHL', 'Wyspy Marshalla', 'O', 1, [['h', '#003893'], ['d', '#fff', 1.6], ['d', '#dd7500', 1], ['s', '#fff', 6, 5, 2.5]]],
  ['SOL', 'Wyspy Salomona', 'O', 1, [['h', '#0051ba'], ['poly', '#215b33', [0, 20, 30, 0, 30, 20]], ['d', '#fcd116', 1.5], ['s', '#fff', 4, 4, 1.2], ['s', '#fff', 9, 4, 1.2], ['s', '#fff', 6.5, 7, 1.2]]],
];

function countryDefaults(region, tier) {
  return {
    home: REGION_HOME[region],
    callup: tier === 2 ? 64 : 56,
    medal: tier === 2 ? .02 : .003,
  };
}

const COUNTRIES = COUNTRY_ROWS
  .map(([code, name, region, tier, flagSpec]) => ({ code, name, region, flagSpec, ...countryDefaults(region, tier), ...COUNTRY_STATS[code] }))
  .sort((a, b) => a.name.localeCompare(b.name, 'pl'));

// European leagues that supply academies for players from countries without a league in the game.
const EUROPEAN_LEAGUES = ['ESP', 'TUR', 'GRE', 'ITA', 'GER', 'FRA', 'ABA', 'LTU', 'POL'];

// ---------- Flag drawing ----------

function starPoints(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 ? r * .42 : r;
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    pts.push((cx + radius * Math.cos(angle)).toFixed(2), (cy + radius * Math.sin(angle)).toFixed(2));
  }
  return pts.join(' ');
}

function stripes(direction, items) {
  const parts = [];
  for (let i = 0; i < items.length; i++) {
    if (typeof items[i] !== 'string') continue;
    const weight = typeof items[i + 1] === 'number' ? items[i + 1] : 1;
    parts.push([items[i], weight]);
  }
  const total = parts.reduce((sum, [, w]) => sum + w, 0);
  let pos = 0;
  return parts.map(([color, w]) => {
    const size = (direction === 'h' ? 20 : 30) * w / total;
    const rect = direction === 'h'
      ? `<rect x="0" y="${pos}" width="30" height="${size + .05}" fill="${color}"/>`
      : `<rect x="${pos}" y="0" width="${size + .05}" height="20" fill="${color}"/>`;
    pos += size;
    return rect;
  }).join('');
}

const UNION_JACK = '<rect width="60" height="30" fill="#012169"/><path d="M0 0L60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0L60 30M60 0L0 30" stroke="#c8102e" stroke-width="2"/><path d="M30 0V30M0 15H60" stroke="#fff" stroke-width="10"/><path d="M30 0V30M0 15H60" stroke="#c8102e" stroke-width="6"/>';

function flagShape([type, ...a]) {
  switch (type) {
    case 'h':
    case 'v': return stripes(type, a);
    case 'c': return `<circle cx="${a[1]}" cy="${a[2]}" r="${a[3]}" fill="${a[0]}"/>`;
    case 'hc': return `<path d="M${a[1] - a[3]} ${a[2]}a${a[3]} ${a[3]} 0 0 0 ${a[3] * 2} 0z" fill="${a[0]}"/>`;
    case 's': return `<polygon points="${starPoints(a[1], a[2], a[3])}" fill="${a[0]}"/>`;
    case 't': return `<polygon points="0,0 ${a[1]},10 0,20" fill="${a[0]}"/>`;
    case 'p': return `<rect x="${a[1]}" y="${a[2]}" width="${a[3]}" height="${a[4]}" fill="${a[0]}"/>`;
    case 'poly': return `<polygon points="${a[1].join(' ')}" fill="${a[0]}"/>`;
    case 'x': return `<rect x="${10.5 - a[1] / 2}" y="0" width="${a[1]}" height="20" fill="${a[0]}"/><rect x="0" y="${10 - a[1] / 2}" width="30" height="${a[1]}" fill="${a[0]}"/>`;
    case 'cr': return `<rect x="${15 - a[1] / 2}" y="0" width="${a[1]}" height="20" fill="${a[0]}"/><rect x="0" y="${10 - a[1] / 2}" width="30" height="${a[1]}" fill="${a[0]}"/>`;
    case 'plus': return `<rect x="${a[1] - a[4] / 2}" y="${a[2] - a[3] / 2}" width="${a[4]}" height="${a[3]}" fill="${a[0]}"/><rect x="${a[1] - a[3] / 2}" y="${a[2] - a[4] / 2}" width="${a[3]}" height="${a[4]}" fill="${a[0]}"/>`;
    case 'd': return `<line x1="0" y1="20" x2="30" y2="0" stroke="${a[0]}" stroke-width="${a[1]}"/>`;
    case 'd2': return `<line x1="0" y1="0" x2="30" y2="20" stroke="${a[0]}" stroke-width="${a[1]}"/>`;
    case 'uj': return `<svg x="${a[0]}" y="${a[1]}" width="${a[2]}" height="${a[3]}" viewBox="0 0 60 30" preserveAspectRatio="none">${UNION_JACK}</svg>`;
    default: return '';
  }
}

const flagCache = new Map();

function flag(code) {
  const c = countryByCode(code);
  if (!c) return `<span class="tag">${code}</span>`;
  if (!flagCache.has(code)) {
    flagCache.set(code, `<svg class="flag" viewBox="0 0 30 20" preserveAspectRatio="none" aria-hidden="true">${c.flagSpec.map(flagShape).join('')}</svg>`);
  }
  return flagCache.get(code);
}

// pay – base salary per season (in euro) for a player at the club's level
const LEAGUES = {
  NBA:  { name: 'NBA',               country: 'USA', games: 82, pay: 10e6, title: 'Mistrzostwo NBA' },
  GL:   { name: 'G League',          country: 'USA', games: 50, pay: 60e3, title: 'Mistrzostwo G League' },
  NCAA: { name: 'NCAA',              country: 'USA', games: 34, pay: 0, title: 'Mistrzostwo NCAA' },
  HS:   { name: 'Liceum (USA)',      country: 'USA', games: 28, pay: 0, title: 'Mistrzostwo szkół średnich' },
  ESP:  { name: 'Liga ACB',          country: 'ESP', games: 38, pay: 800e3, title: 'Mistrzostwo Hiszpanii' },
  TUR:  { name: 'BSL',               country: 'TUR', games: 34, pay: 800e3, title: 'Mistrzostwo Turcji' },
  GRE:  { name: 'GBL',               country: 'GRE', games: 30, pay: 700e3, title: 'Mistrzostwo Grecji' },
  ITA:  { name: 'Serie A',           country: 'ITA', games: 34, pay: 550e3, title: 'Mistrzostwo Włoch' },
  GER:  { name: 'BBL',               country: 'GER', games: 36, pay: 500e3, title: 'Mistrzostwo Niemiec' },
  FRA:  { name: 'Betclic Élite',     country: 'FRA', games: 34, pay: 500e3, title: 'Mistrzostwo Francji' },
  ABA:  { name: 'Liga ABA',          country: 'SRB', games: 30, pay: 450e3, title: 'Mistrzostwo Ligi ABA' },
  LTU:  { name: 'LKL',               country: 'LTU', games: 36, pay: 300e3, title: 'Mistrzostwo Litwy' },
  POL:  { name: 'ORLEN Basket Liga', country: 'POL', games: 34, pay: 150e3, title: 'Mistrzostwo Polski' },
  POL1: { name: '1. liga',           country: 'POL', games: 30, pay: 40e3, title: 'Mistrzostwo 1. ligi' },
  AUS:  { name: 'NBL',               country: 'AUS', games: 30, pay: 300e3, title: 'Mistrzostwo NBL' },
  ARG:  { name: 'Liga Nacional',     country: 'ARG', games: 38, pay: 100e3, title: 'Mistrzostwo Argentyny' },
};

// [name, league, level, main color, second color, plays in EuroLeague, country (when not the league's)]
const CLUB_ROWS = [
  ['Boston Celtics', 'NBA', 84, '#007a33', '#ffffff'], ['Oklahoma City Thunder', 'NBA', 84, '#007ac1', '#ef3b24'],
  ['Denver Nuggets', 'NBA', 82, '#0e2240', '#fec524'], ['Cleveland Cavaliers', 'NBA', 82, '#860038', '#fdbb30'],
  ['Minnesota Timberwolves', 'NBA', 81, '#0c2340', '#78be20'], ['New York Knicks', 'NBA', 81, '#006bb6', '#f58426'],
  ['Houston Rockets', 'NBA', 80, '#ce1141', '#ffffff'], ['Los Angeles Lakers', 'NBA', 80, '#552583', '#fdb927'],
  ['Golden State Warriors', 'NBA', 80, '#1d428a', '#ffc72c'], ['Dallas Mavericks', 'NBA', 79, '#00538c', '#ffffff'],
  ['Milwaukee Bucks', 'NBA', 79, '#00471b', '#eee1c6'], ['Indiana Pacers', 'NBA', 79, '#002d62', '#fdbb30'],
  ['Orlando Magic', 'NBA', 78, '#0077c0', '#ffffff'], ['Memphis Grizzlies', 'NBA', 78, '#12173f', '#5d76a9'],
  ['Miami Heat', 'NBA', 78, '#98002e', '#f9a01b'], ['San Antonio Spurs', 'NBA', 78, '#1d1d1f', '#c4ced4'],
  ['Detroit Pistons', 'NBA', 77, '#c8102e', '#ffffff'], ['Atlanta Hawks', 'NBA', 77, '#e03a3e', '#c1d32f'],
  ['Philadelphia 76ers', 'NBA', 76, '#006bb6', '#ffffff'], ['Chicago Bulls', 'NBA', 76, '#ce1141', '#000000'],
  ['Sacramento Kings', 'NBA', 76, '#5a2d81', '#ffffff'], ['Toronto Raptors', 'NBA', 75, '#ce1141', '#ffffff'],
  ['Portland Trail Blazers', 'NBA', 75, '#e03a3e', '#000000'], ['Utah Jazz', 'NBA', 74, '#002b5c', '#f9a01b'],
  ['Charlotte Hornets', 'NBA', 74, '#1d1160', '#00a7b5'], ['Washington Wizards', 'NBA', 73, '#002b5c', '#e31837'],
  ['Phoenix Suns', 'NBA', 77, '#1d1160', '#e56020'], ['Los Angeles Clippers', 'NBA', 78, '#c8102e', '#1d428a'],
  ['New Orleans Pelicans', 'NBA', 75, '#0c2340', '#c8102e'], ['Brooklyn Nets', 'NBA', 73, '#1d1d1f', '#ffffff'],

  ['IMG Academy', 'HS', 52, '#1d1d1f', '#c8102e'], ['Montverde Academy', 'HS', 52, '#00205b', '#ffffff'],
  ['Oak Hill Academy', 'HS', 50, '#c8102e', '#ffffff'], ['Sierra Canyon', 'HS', 50, '#003b7a', '#ffd400'],
  ['La Lumiere', 'HS', 49, '#00205b', '#ffffff'], ['Brewster Academy', 'HS', 48, '#003b7a', '#ffffff'],

  ['Duke', 'NCAA', 63, '#003087', '#ffffff'], ['Kentucky', 'NCAA', 62, '#0033a0', '#ffffff'],
  ['North Carolina', 'NCAA', 61, '#7bafd4', '#13294b'], ['Kansas', 'NCAA', 61, '#0051ba', '#e8000d'],
  ['UCLA', 'NCAA', 60, '#2d68c4', '#f2a900'], ['Gonzaga', 'NCAA', 60, '#041e42', '#c8102e'],
  ['Michigan State', 'NCAA', 59, '#18453b', '#ffffff'], ['Villanova', 'NCAA', 58, '#00205b', '#13b5ea'],

  ['Real Madrid', 'ESP', 77, '#3d195b', '#ffffff', true], ['FC Barcelona', 'ESP', 76, '#a50044', '#edbb00', true],
  ['Baskonia', 'ESP', 73, '#00205b', '#c8102e', true], ['Valencia Basket', 'ESP', 72, '#f57d0d', '#000000', true],
  ['Unicaja', 'ESP', 72, '#00843d', '#ffffff'], ['Gran Canaria', 'ESP', 67, '#ffde00', '#003da5'],
  ['Joventut', 'ESP', 65, '#00843d', '#000000'], ['Bilbao Basket', 'ESP', 63, '#1d1d1f', '#e30613'],
  ['Manresa', 'ESP', 62, '#e30613', '#ffffff'],

  ['Fenerbahçe', 'TUR', 77, '#002d72', '#ffed00', true], ['Anadolu Efes', 'TUR', 76, '#004b93', '#ffffff', true],
  ['Beşiktaş', 'TUR', 67, '#1d1d1f', '#ffffff'], ['Galatasaray', 'TUR', 66, '#a90432', '#fdb912'],
  ['Türk Telekom', 'TUR', 64, '#e2001a', '#ffffff'],

  ['Olympiacos', 'GRE', 77, '#d6001c', '#ffffff', true], ['Panathinaikos', 'GRE', 77, '#007a33', '#ffffff', true],
  ['AEK Ateny', 'GRE', 66, '#ffd400', '#000000'], ['PAOK', 'GRE', 64, '#1d1d1f', '#ffffff'],
  ['Aris Saloniki', 'GRE', 62, '#ffd400', '#000000'],

  ['Olimpia Milano', 'ITA', 74, '#e30613', '#ffffff', true], ['Virtus Bologna', 'ITA', 73, '#1d1d1f', '#ffffff', true],
  ['Reyer Venezia', 'ITA', 67, '#8b0d1c', '#d4a017'], ['Derthona Tortona', 'ITA', 65, '#003b7a', '#ffffff'],
  ['Aquila Trento', 'ITA', 64, '#003876', '#ffffff'], ['Dinamo Sassari', 'ITA', 62, '#003b7a', '#ffffff'],

  ['Bayern Monachium', 'GER', 73, '#dc052d', '#ffffff', true], ['Alba Berlin', 'GER', 70, '#ffd400', '#003a80', true],
  ['ratiopharm Ulm', 'GER', 65, '#f39200', '#ffffff'], ['Telekom Baskets Bonn', 'GER', 64, '#e20074', '#ffffff'],
  ['Riesen Ludwigsburg', 'GER', 62, '#1d1d1f', '#ffd400'],

  ['AS Monaco', 'FRA', 75, '#e30613', '#ffffff', true], ['Paris Basketball', 'FRA', 72, '#1d1d1f', '#ffffff', true],
  ['ASVEL', 'FRA', 70, '#1d1d1f', '#e30613', true], ['SIG Strasbourg', 'FRA', 62, '#e30613', '#ffffff'],
  ['Cholet Basket', 'FRA', 60, '#e30613', '#ffffff'],

  ['Partizan', 'ABA', 74, '#1d1d1f', '#ffffff', true], ['Crvena zvezda', 'ABA', 74, '#d0021b', '#ffffff', true],
  ['Budućnost', 'ABA', 66, '#003b7a', '#ffffff', false, 'MNE'], ['Cedevita Olimpija', 'ABA', 64, '#00843d', '#ffffff', false, 'SLO'],
  ['FMP', 'ABA', 61, '#003b7a', '#ffffff'], ['Cibona', 'ABA', 58, '#003b7a', '#ffffff', false, 'CRO'],

  ['Žalgiris', 'LTU', 73, '#006a44', '#ffffff', true], ['Rytas', 'LTU', 66, '#003b7a', '#ffffff'],
  ['VEF Ryga', 'LTU', 60, '#9e3039', '#ffffff', false, 'LAT'], ['Neptūnas', 'LTU', 58, '#003b7a', '#ffd400'],
  ['Šiauliai', 'LTU', 54, '#e30613', '#ffffff'],

  ['Trefl Sopot', 'POL', 61, '#ffd400', '#1d1d1f'], ['Śląsk Wrocław', 'POL', 61, '#007a33', '#ffffff'],
  ['King Szczecin', 'POL', 60, '#f4c300', '#1d1d1f'], ['Anwil Włocławek', 'POL', 59, '#003b7a', '#ffffff'],
  ['Legia Warszawa', 'POL', 58, '#00843d', '#ffffff'], ['Start Lublin', 'POL', 56, '#d4002a', '#ffd400'],
  ['Stal Ostrów Wlkp.', 'POL', 56, '#003b7a', '#ffd400'], ['Zastal Zielona Góra', 'POL', 55, '#00843d', '#ffd400'],
  ['Czarni Słupsk', 'POL', 54, '#1d1d1f', '#e30613'], ['Arka Gdynia', 'POL', 53, '#ffd400', '#003b7a'],
  ['Górnik Wałbrzych', 'POL', 52, '#003b7a', '#ffffff'], ['MKS Dąbrowa Górnicza', 'POL', 52, '#e30613', '#ffffff'],

  ['AZS Koszalin', 'POL1', 47, '#003b7a', '#ffffff'], ['Sokół Łańcut', 'POL1', 47, '#00843d', '#ffffff'],
  ['Kotwica Kołobrzeg', 'POL1', 46, '#e30613', '#ffffff'], ['Polonia Warszawa', 'POL1', 46, '#1d1d1f', '#e30613'],
  ['ŁKS Łódź', 'POL1', 45, '#c8102e', '#ffffff'], ['Znicz Pruszków', 'POL1', 45, '#ffd400', '#003b7a'],

  ['Sydney Kings', 'AUS', 65, '#4b2e83', '#ffc72c'], ['Melbourne United', 'AUS', 65, '#1d1d4b', '#ffffff'],
  ['Perth Wildcats', 'AUS', 63, '#e30613', '#ffffff'], ['Tasmania JackJumpers', 'AUS', 62, '#006a44', '#ffd400'],

  ['Boca Juniors', 'ARG', 57, '#003b7a', '#ffd400'], ['Quimsa', 'ARG', 56, '#e30613', '#ffffff'],
  ['Instituto', 'ARG', 55, '#e30613', '#ffffff'], ['Obras Basket', 'ARG', 53, '#1d1d1f', '#ffffff'],
];

// G League teams: [name, parent NBA club, level]. Colors come from the parent club.
const G_LEAGUE = [
  ['Austin Spurs', 'San Antonio Spurs', 64], ['Birmingham Squadron', 'New Orleans Pelicans', 62],
  ['Capital City Go-Go', 'Washington Wizards', 61], ['Cleveland Charge', 'Cleveland Cavaliers', 65],
  ['College Park Skyhawks', 'Atlanta Hawks', 63], ['Delaware Blue Coats', 'Philadelphia 76ers', 64],
  ['Grand Rapids Gold', 'Denver Nuggets', 64], ['Greensboro Swarm', 'Charlotte Hornets', 61],
  ['Noblesville Boom', 'Indiana Pacers', 63], ['Iowa Wolves', 'Minnesota Timberwolves', 63],
  ['Long Island Nets', 'Brooklyn Nets', 61], ['Maine Celtics', 'Boston Celtics', 66],
  ['Memphis Hustle', 'Memphis Grizzlies', 63], ['Motor City Cruise', 'Detroit Pistons', 62],
  ['Oklahoma City Blue', 'Oklahoma City Thunder', 66], ['Osceola Magic', 'Orlando Magic', 63],
  ['Raptors 905', 'Toronto Raptors', 64], ['Rio Grande Valley Vipers', 'Houston Rockets', 65],
  ['Rip City Remix', 'Portland Trail Blazers', 61], ['Salt Lake City Stars', 'Utah Jazz', 62],
  ['San Diego Clippers', 'Los Angeles Clippers', 63], ['Santa Cruz Warriors', 'Golden State Warriors', 65],
  ['Sioux Falls Skyforce', 'Miami Heat', 65], ['South Bay Lakers', 'Los Angeles Lakers', 64],
  ['Stockton Kings', 'Sacramento Kings', 62], ['Texas Legends', 'Dallas Mavericks', 63],
  ['Valley Suns', 'Phoenix Suns', 62], ['Westchester Knicks', 'New York Knicks', 64],
  ['Windy City Bulls', 'Chicago Bulls', 62], ['Wisconsin Herd', 'Milwaukee Bucks', 63],
];
for (const [name, parent, level] of G_LEAGUE) {
  const [, , , c1, c2] = CLUB_ROWS.find(row => row[0] === parent);
  CLUB_ROWS.push([name, 'GL', level, c1, c2, false, undefined, parent]);
}

const CLUBS = CLUB_ROWS.map(([name, league, level, c1, c2, el = false, country, parent = null]) =>
  ({ name, league, level, c1, c2, el, parent, country: country || LEAGUES[league].country }));

// Random events. d – OVR change, agent – bonus to upcoming offers.
const EVENTS = [
  { id: 'altitude', title: 'Obóz w górach Kolorado', text: 'Trener przygotowania proponuje trzy tygodnie treningów na wysokości 3000 m. Organizm albo zyska ogromną wydolność, albo odmówi posłuszeństwa.',
    options: [
      { label: 'Lecę w góry', outcomes: [{ p: .5, d: 5, label: '+5 OVR' }, { p: .5, d: -2, label: 'Choroba wysokościowa: −2 OVR' }] },
      { label: 'Trenuję w hali', outcomes: [{ p: 1, d: 0, label: 'Bez zmian' }] },
    ] },
  { id: 'mobility', title: 'Joga i mobilność', text: 'Fizjoterapeuta chce dodać do twojego planu codzienne zajęcia z mobilności. Mało efektowne, ale prawie bez ryzyka.',
    options: [
      { label: 'Wchodzę w to', outcomes: [{ p: .85, d: 1, label: '+1 OVR' }, { p: .15, d: 0, label: 'Brak efektu' }] },
      { label: 'Szkoda czasu', outcomes: [{ p: 1, d: 0, label: 'Bez zmian' }] },
    ] },
  { id: 'sneakers', title: 'Własny model butów', text: 'Marka sportowa chce zaprojektować z tobą sygnowane buty. To rozgłos, ale też sesje zdjęciowe zamiast treningów.',
    options: [
      { label: 'Podpisuję umowę', outcomes: [{ p: .75, agent: 3, label: 'Rozgłos: lepsze oferty' }, { p: .25, d: -2, label: 'Rozproszenie: −2 OVR' }] },
      { label: 'Skupiam się na grze', outcomes: [{ p: 1, d: 0, label: 'Bez zmian' }] },
    ] },
  { id: 'analytics', title: 'Analityk danych', text: 'Były analityk z laboratorium badawczego oferuje ci rozbiór każdego twojego rzutu i ruchu bez piłki. To może zmienić twoje rozumienie gry.',
    options: [
      { label: 'Analizuję wszystko', outcomes: [{ p: .8, pot: 2, label: '+2 POT' }, { p: .2, d: 0, label: 'Za dużo liczb, bez efektu' }] },
      { label: 'Gram na wyczucie', outcomes: [{ p: 1, d: 0, label: 'Bez zmian' }] },
    ] },
  { id: 'threes', title: 'Turniej 3×3 w Europie', text: 'Zaproszenie na wakacyjny cykl turniejów 3×3. Szybka gra, twarde boiska i mnóstwo meczów w krótkim czasie.',
    options: [
      { label: 'Jadę na cykl', outcomes: [{ p: .45, d: 4, label: '+4 OVR' }, { p: .35, d: 0, label: 'Bez zmian' }, { p: .2, d: -3, label: 'Uraz kolana: −3 OVR' }] },
      { label: 'Odpuszczam', outcomes: [{ p: 1, d: 0, label: 'Bez zmian' }] },
    ] },
  { id: 'sleep', title: 'Specjalista od snu', text: 'Klub zatrudnia eksperta od regeneracji. Proponuje ci zmianę całego rytmu dnia: stałe godziny snu, zero ekranów wieczorem.',
    options: [
      { label: 'Zmieniam nawyki', outcomes: [{ p: .9, d: 2, label: '+2 OVR' }, { p: .1, d: -1, label: 'Bezsenność: −1 OVR' }] },
      { label: 'Zostaję przy swoim', outcomes: [{ p: 1, d: 0, label: 'Bez zmian' }] },
    ] },
  { id: 'boxing', title: 'Trening bokserski', text: 'Znajomy trener boksu twierdzi, że poprawi twoją pracę nóg i refleks. Sparingi są jednak prawdziwe.',
    options: [
      { label: 'Wchodzę na ring', outcomes: [{ p: .55, d: 3, label: '+3 OVR' }, { p: .45, d: -3, label: 'Rozcięty łuk brwiowy: −3 OVR' }] },
      { label: 'Zostaję przy koszykówce', outcomes: [{ p: 1, d: 0, label: 'Bez zmian' }] },
    ] },
  { id: 'veteran', title: 'Mentor dla debiutanta', text: 'Trener prosi, żebyś zaopiekował się młodym zawodnikiem. Dodatkowe treningi z nim mogą odświeżyć też ciebie.',
    when: () => S.age >= 28,
    options: [
      { label: 'Biorę go pod skrzydła', outcomes: [{ p: .65, d: 2, label: '+2 OVR, druga młodość' }, { p: .35, d: -1, label: 'Zmęczenie: −1 OVR' }] },
      { label: 'Dbam tylko o siebie', outcomes: [{ p: 1, d: 0, label: 'Bez zmian' }] },
    ] },
  { id: 'contract-year', title: 'Rok kontraktowy', text: 'To ostatni rok twojej umowy. Możesz grać ponad siły, żeby wywalczyć wielki kontrakt, albo spokojnie dograć sezon.',
    when: () => S.contract?.years === 1 && !isAmateurLeague(clubByName(S.club).league),
    options: [
      { label: 'Gram ponad siły', outcomes: [{ p: .5, agent: 5, label: 'Wielkie oferty' }, { p: .5, d: -3, label: 'Przeciążenie: −3 OVR' }] },
      { label: 'Spokojnie dogrywam', outcomes: [{ p: 1, d: 0, label: 'Bez zmian' }] },
    ] },
  { id: 'reality', title: 'Program reality TV', text: 'Telewizja proponuje serial dokumentalny o twoim życiu. Kamery będą wszędzie, także w szatni.',
    options: [
      { label: 'Zgadzam się', outcomes: [{ p: .3, agent: 4, label: 'Sława: lepsze oferty' }, { p: .7, d: -2, label: 'Chaos w szatni: −2 OVR' }] },
      { label: 'Odmawiam', outcomes: [{ p: 1, d: 0, label: 'Bez zmian' }] },
    ] },
  { id: 'rival', title: 'Walka o miejsce', text: 'Klub sprowadził gwiazdę na twoją pozycję. Musisz wywalczyć minuty.',
    options: [
      { label: 'Walczę o miejsce', outcomes: [{ p: .55, d: 3, label: '+3 OVR' }, { p: .45, d: -3, label: '−3 OVR' }] },
      { label: 'Akceptuję rolę zmiennika', outcomes: [{ p: 1, d: -1, label: '−1 OVR' }] },
    ] },
  { id: 'summer', title: 'Liga letnia', text: 'Zaproszenie na ligę letnią w Las Vegas. Szansa, żeby się pokazać, ale też ryzyko urazu.',
    options: [
      { label: 'Gram w lidze letniej', outcomes: [{ p: .6, d: 3, label: '+3 OVR' }, { p: .4, d: -3, label: 'Uraz: −3 OVR' }] },
      { label: 'Odpoczywam', outcomes: [{ p: 1, d: 0, label: 'Bez zmian' }] },
    ] },
  { id: 'shot', title: 'Trener od rzutu', text: 'Prywatny trener obiecuje przebudować twoją mechanikę rzutu.',
    options: [
      { label: 'Przebudowuję rzut', outcomes: [{ p: .55, d: 4, label: '+4 OVR' }, { p: .45, d: -2, label: '−2 OVR' }] },
      { label: 'Zostaję przy swoim rzucie', outcomes: [{ p: 1, d: 0, label: 'Bez zmian' }] },
    ] },
  { id: 'pain', title: 'Gra mimo bólu', text: 'Przed meczem playoff czujesz ból w kostce. Drużyna bardzo cię potrzebuje.',
    options: [
      { label: 'Gram', outcomes: [{ p: .7, d: 2, label: '+2 OVR, bohater meczu' }, { p: .3, d: -5, label: 'Poważny uraz: −5 OVR' }] },
      { label: 'Odpuszczam mecz', outcomes: [{ p: 1, d: 0, label: 'Bez zmian' }] },
    ] },
  { id: 'agent', title: 'Nowy agent', text: 'Znany agent chce cię reprezentować. Może otworzyć drzwi do lepszych klubów albo je zamknąć.',
    options: [
      { label: 'Podpisuję z agentem', outcomes: [{ p: .6, agent: 4, label: 'Lepsze oferty' }, { p: .4, agent: -4, label: 'Gorsze oferty' }] },
      { label: 'Zostaję przy starym', outcomes: [{ p: 1, d: 0, label: 'Bez zmian' }] },
    ] },
  { id: 'party', title: 'Świętowanie do rana', text: 'Po wielkim zwycięstwie drużyna świętuje całą noc.',
    options: [
      { label: 'Idę z drużyną', outcomes: [{ p: .5, d: 2, label: '+2 OVR, chemia w zespole' }, { p: .5, d: -3, label: '−3 OVR' }] },
      { label: 'Zostaję w domu', outcomes: [{ p: 1, d: 0, label: 'Bez zmian' }] },
    ] },
  { id: 'mentor', title: 'Lato z legendą', text: 'Emerytowana gwiazda NBA proponuje ci indywidualne treningi przez całe wakacje.',
    when: () => S.age < 26,
    options: [
      { label: 'Trenuję z legendą', outcomes: [{ p: .6, pot: 4, label: '+4 POT' }, { p: .4, d: -1, label: 'Przemęczenie: −1 OVR' }] },
      { label: 'Wakacje z rodziną', outcomes: [{ p: 1, d: 0, label: 'Bez zmian' }] },
    ] },
  { id: 'national', title: 'Letnie zgrupowanie', text: 'Selekcjoner zaprasza cię na letnie zgrupowanie reprezentacji.',
    when: () => S.ovr >= country().callup - 6,
    options: [
      { label: 'Jadę na kadrę', outcomes: [{ p: .6, d: 3, label: '+3 OVR' }, { p: .4, d: -2, label: 'Zmęczenie: −2 OVR' }] },
      { label: 'Odpoczywam', outcomes: [{ p: 1, d: 0, label: 'Bez zmian' }] },
    ] },
];
