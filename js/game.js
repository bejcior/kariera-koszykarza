// Game logic: career state, contracts, draft, trades, decisions and season simulation.

// ---------- Helpers ----------

const $ = sel => document.querySelector(sel);
const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const chance = p => Math.random() < p;
const shuffle = arr => arr.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => Math.round(v).toLocaleString('pl-PL');
const perGame = (total, games) => (games ? total / games : 0).toFixed(1).replace('.', ',');
const systemReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Animation speed picked in the header: normal, fast (half the duration) or off.
const SPEED_KEY = 'kariera-koszykarza-tempo';
let speed = (() => { try { return localStorage.getItem(SPEED_KEY) || 'normal'; } catch { return 'normal'; } })();
let reducedMotion = systemReducedMotion || speed === 'off';
const pace = ms => (speed === 'fast' ? ms / 2 : ms);

document.documentElement.classList.toggle('no-motion', speed === 'off');

function setSpeed(value) {
  speed = value;
  reducedMotion = systemReducedMotion || speed === 'off';
  document.documentElement.classList.toggle('no-motion', speed === 'off');
  try { localStorage.setItem(SPEED_KEY, value); } catch {}
}

const clubByName = name => CLUBS.find(c => c.name === name);
const country = () => COUNTRIES.find(c => c.code === S.country);
const countryByCode = code => COUNTRIES.find(c => c.code === code);
const inNba = () => S.club && clubByName(S.club).league === 'NBA';

function initials(name) {
  const words = name.replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(w => w.length > 2 || /\d/.test(w));
  const list = words.length ? words : name.split(' ');
  return list.slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

function badge(club) {
  return `<span class="badge" style="background:${club.c1};color:${readableOn(club.c1, club.c2)};box-shadow:inset 0 0 0 2px ${club.c2}55">${esc(initials(club.name))}</span>`;
}

// WCAG contrast ratio of two #rrggbb colours (1 = identical, 21 = black on white).
function contrast(a, b) {
  const luminance = hex => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map(v => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4));
    return .2126 * r + .7152 * g + .0722 * b;
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + .05) / (dark + .05);
}

// Text keeps the preferred colour (e.g. the club's second colour) when it is readable on the background
// – 4.5:1, the WCAG minimum for small text – and otherwise falls back to white or near-black.
const MIN_TEXT_CONTRAST = 4.5;

function readableOn(bg, preferred = '#ffffff') {
  if (contrast(bg, preferred) >= MIN_TEXT_CONTRAST) return preferred;
  return contrast(bg, '#ffffff') >= contrast(bg, '#141414') ? '#ffffff' : '#141414';
}

function ovrClass(v) {
  if (v >= 80) return 'gold';
  if (v >= 70) return 'silver';
  return 'bronze';
}

function ovrColor(v) {
  if (v >= 80) return '#c98f00';
  if (v >= 70) return '#66717f';
  return '#b8500e';
}

function marketValue(ovr, age) {
  const ageFactor = age < 24 ? 1.3 : age < 28 ? 1 : age < 31 ? .7 : age < 34 ? .4 : .2;
  return 100000 * Math.pow(1.17, ovr - 50) * ageFactor;
}

function money(v) {
  if (v >= 1e6) return '€' + (v / 1e6).toFixed(1).replace('.0', '').replace('.', ',') + 'M';
  return '€' + Math.max(10, Math.round(v / 1000)) + 'K';
}

function yearsLabel(n) {
  if (n === 1) return '1 rok';
  return n >= 2 && n <= 4 ? `${n} lata` : `${n} lat`;
}

function contractLabel(contract) {
  const pay = contract.salary ? `${money(contract.salary)}/sezon` : 'Stypendium';
  return `${pay} · ${yearsLabel(contract.years)}`;
}

function draftYear() {
  return FIRST_YEAR + S.age - START_AGE;
}

// ---------- State ----------

let S = null;
const setup = { mode: 'normal', name: '', number: '23', hand: 'P', arch: null, country: null, pos: null, search: '' };
let screen = 'intro';

const TWO_WAY_SALARY = 550e3;

function newCareer() {
  S = {
    mode: setup.mode, step: MODES[setup.mode].step,
    name: setup.name.toUpperCase(), number: setup.number || '0', hand: setup.hand,
    country: setup.country, pos: setup.pos, arch: setup.arch,
    age: START_AGE, ovr: 50, pot: rollPotential(), scoutBias: randInt(-2, 2), peakPot: 0,
    club: null, contract: null, twoWay: null, earned: 0,
    wasPro: false, ncaaSeasons: 0,
    rows: [], trophies: [],
    totals: { g: 0, pts: 0, reb: 0, ast: 0 },
    nat: { g: 0, pts: 0, reb: 0, ast: 0 },
    peakOvr: 50, peakValue: marketValue(50, START_AGE),
    draft: null, draftTries: 0, lastDraftAge: null,
    agentBonus: 0, recentEvents: [], nbaDebut: false,
    decision: null, simulating: false, ended: false, note: '', freshRow: null, celebrate: [], freshCups: [],
    milestones: [], nbaGames: 0, pendingFinal: null, pendingInjury: null, rehab: false,
  };
  S.decision = youthDecision();
}

// High school until 18, NCAA from 18 to 22, at most 4 seasons and amateurs only.
// The NBA is reachable only through the draft. Players who went undrafted or turned 23
// (past draft age) may sign as free agents.
function nbaEligible() {
  return !!S.draft || S.draftTries > 0 || S.age >= 23;
}

function clubAllowed(club) {
  if (club.league === 'HS') return S.age < 18;
  if (club.league === 'NCAA') return S.age >= 18 && S.age < 22 && S.ncaaSeasons < 4 && !S.wasPro;
  if (club.league === 'NBA') return nbaEligible() || S.club === club.name;
  if (club.league === 'GL') return S.age >= 19;
  return true;
}

const isAmateurLeague = league => league === 'HS' || league === 'NCAA';

// ---------- Contracts and offers ----------

function salaryFor(club) {
  const base = LEAGUES[club.league].pay * (club.el ? 1.6 : 1);
  return Math.round(base * Math.pow(1.12, S.ovr - club.level) / 1000) * 1000;
}

function newContract(club, years = randInt(1, 4)) {
  if (club.league === 'NCAA') return { years: 4 - S.ncaaSeasons, salary: 0 };
  if (club.league === 'HS') return { years: 18 - S.age, salary: 0 };
  return { years, salary: salaryFor(club) };
}

// contract === null means the player stays on the current deal
function clubOption(club, verb, contract, twoWay = null) {
  return { type: 'club', club: club.name, verb, contract, twoWay };
}

function offerFor(club, verb = 'Podpisz z') {
  // a two-way contract is a deal with an NBA club, so it also requires going through the draft
  if (club.league === 'GL' && S.age <= 26 && nbaEligible()) {
    return clubOption(club, 'Kontrakt dwustronny', { years: 2, salary: TWO_WAY_SALARY }, club.parent);
  }
  return clubOption(club, verb, newContract(club));
}

function findOffers(count, low, high, filter = () => true) {
  const ovr = S.ovr + S.agentBonus;
  S.agentBonus = 0;
  const fits = c => c.name !== S.club && clubAllowed(c) && filter(c);
  let pool = [];
  for (let widen = 0; pool.length < count && widen < 30; widen += 3) {
    pool = CLUBS.filter(c => fits(c) && c.level >= ovr + low - widen && c.level <= ovr + high + widen / 3);
  }
  // stronger leagues rank higher; the G League is slightly penalized because its 30 teams would flood the offers
  return pool
    .map(c => ({ c, score: c.level + rand(0, 8) - (c.league === 'GL' ? 3 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map(x => x.c);
}

// ---------- Draft ----------

function draftEligible() {
  if (S.draft || inNba() || S.age < 19 || S.age > 22 || S.lastDraftAge === S.age) return false;
  return draftOdds().none < .85;
}

function draftScore() {
  return (S.ovr + S.pot) / 2;
}

function rollPick(score) {
  return Math.max(1, Math.round(DRAFT_CENTER(score) + rand(-7, 7)));
}

// Weakest teams pick first; the bottom four draw their order (lottery).
function draftOrder() {
  const order = CLUBS.filter(c => c.league === 'NBA')
    .map(c => ({ c, score: c.level + rand(-3, 3) }))
    .sort((a, b) => a.score - b.score)
    .map(x => x.c);
  return [...shuffle(order.slice(0, 4)), ...order.slice(4)];
}

function draftOdds() {
  const tries = 2000;
  let first = 0, second = 0;
  for (let i = 0; i < tries; i++) {
    const p = rollPick(draftScore());
    if (p <= 30) first++;
    else if (p <= DRAFT_PICKS) second++;
  }
  return { first: first / tries, second: second / tries, none: (tries - first - second) / tries };
}

function draftDecision() {
  const odds = draftOdds();
  const center = Math.round(DRAFT_CENTER(draftScore()));
  const range = center > DRAFT_PICKS ? 'poza draftem' : `wybór ${Math.max(1, center - 7)}–${Math.min(DRAFT_PICKS, center + 7)}`;
  const outcomes = [
    { p: odds.first, label: '1. runda (4 lata)', tone: 'up' },
    { p: odds.second, label: '2. runda', tone: 'same' },
    { p: odds.none, label: 'Niewybrany', tone: 'down' },
  ].filter(o => o.p >= .01);
  return {
    kind: 'draft', title: `Draft NBA ${draftYear()}`,
    text: `Skauci z NBA obserwowali cię przez cały sezon. Prognoza: ${range}. Jeśli nikt cię nie wybierze, zostajesz w obecnym klubie.`,
    options: [
      { type: 'draft', label: 'Zgłaszam się do draftu', outcomes },
      { type: 'stay', label: 'Jeszcze nie teraz', outcomes: [{ p: 1, label: 'Zostajesz w klubie', tone: 'same' }] },
    ],
  };
}

// The result is stored before the ceremony plays, so the animation only shows a settled outcome.
function runDraft() {
  S.lastDraftAge = S.age;
  S.draftTries += 1;
  const year = draftYear();
  const order = draftOrder();
  const pickNo = rollPick(draftScore());

  if (pickNo > DRAFT_PICKS) {
    S.note = `Draft ${year}: nikt cię nie wybrał.`;
    return { year, order, pick: null };
  }

  const team = order[(pickNo - 1) % order.length];
  S.wasPro = true;
  S.draft = { pick: pickNo, team: team.name, year };

  // late second-round picks start in the G League on a two-way contract
  if (pickNo > 45) {
    const affiliate = CLUBS.find(c => c.parent === team.name);
    S.club = affiliate.name;
    S.twoWay = team.name;
    S.contract = { years: 2, salary: TWO_WAY_SALARY };
    S.note = `Draft ${year}: wybór nr ${pickNo}, ${team.name}. Zaczynasz w ${affiliate.name} (G League).`;
    return { year, order, pick: pickNo, team, line: `Kontrakt dwustronny · start w ${affiliate.name}` };
  }

  const firstRound = pickNo <= 30;
  S.club = team.name;
  S.twoWay = null;
  S.contract = {
    years: firstRound ? 4 : 2,
    salary: firstRound ? Math.round(11e6 * Math.pow(.946, pickNo - 1) / 1000) * 1000 : 1.3e6,
  };
  S.note = `Draft ${year}: wybór nr ${pickNo}, ${team.name}`;
  return { year, order, pick: pickNo, team, line: contractLabel(S.contract) };
}

// ---------- Trades and G League ----------

function tradeTarget() {
  const [target] = findOffers(1, -6, 3, c => c.league === 'NBA');
  return target;
}

function tradeDecision() {
  const club = clubByName(S.club);
  const options = [
    clubOption(club, 'Zostań w', null),
    { type: 'trade', label: 'Proszę o wymianę', outcomes: [
      { p: .6, label: 'Wymiana do innej drużyny NBA', tone: 'up' },
      { p: .4, label: 'Odmowa, napięcia: −2 OVR', tone: 'down' },
    ] },
  ];
  if (S.age >= 35) options.push({ type: 'retire' });
  return {
    kind: 'event', title: 'Okno wymian',
    text: `Trwa okres wymian w NBA. Masz ważny kontrakt (${contractLabel(S.contract)}), więc możesz zostać albo poprosić o wymianę. Kontrakt przechodzi z tobą.`,
    options,
  };
}

function requestTrade(roll) {
  const target = tradeTarget();
  if (target && roll < .6) {
    const from = S.club;
    S.club = target.name;
    S.note = `Wymiana: przechodzisz do ${target.name}`;
    return { kicker: 'Wymiana w NBA', heading: `${from} zgadza się na wymianę`, club: target, line: contractLabel(S.contract) };
  }
  changeOvr(-2);
  S.note = 'Klub odrzucił prośbę o wymianę: −2 OVR';
  return null;
}

function maybeForcedTrade() {
  if (!inNba() || S.contract.years <= 0 || !chance(Math.min(.12 * S.step, .35))) return null;
  const target = tradeTarget();
  if (!target) return null;
  const from = S.club;
  S.club = target.name;
  S.note = `Niespodziewana wymiana! ${from} oddaje cię do ${target.name}.`;
  return { kicker: 'Niespodziewana wymiana', heading: `${from} oddaje cię w wymianie`, club: target, line: contractLabel(S.contract) };
}

// A two-way player can be called up to a full contract with the parent NBA club.
function maybeCallUp() {
  if (!S.twoWay || clubByName(S.club).league !== 'GL') return null;
  const parent = clubByName(S.twoWay);
  if (S.ovr < parent.level - 6 || !chance(.45)) return null;
  S.club = parent.name;
  S.twoWay = null;
  S.contract = { years: 2, salary: salaryFor(parent) };
  S.note = `Awans do NBA! ${parent.name} daje ci pełny kontrakt.`;
  return { kicker: 'Z G League do NBA', heading: 'Awans do NBA!', club: parent, line: contractLabel(S.contract) };
}

// ---------- Decisions ----------

function youthDecision() {
  const home = country().home;
  // countries without a league in the game start in weaker European academies
  const pool = home === 'EUR'
    ? CLUBS.filter(c => EUROPEAN_LEAGUES.includes(c.league) && c.level <= 62)
    : CLUBS.filter(c => c.league === home);
  const offers = shuffle(pool).slice(0, 3);
  const highSchool = home === 'HS';
  return {
    kind: 'club', title: highSchool ? 'Oferty liceów' : 'Oferta akademii',
    text: highSchool
      ? 'Trzy koszykarskie licea oferują ci miejsce w drużynie. Zagrasz tam do 18. roku życia, a potem wybierzesz uczelnię.'
      : 'Trzy kluby chcą cię w swoim projekcie juniorskim. Wybierz, gdzie zaczniesz karierę.',
    options: offers.map(c => clubOption(c, highSchool ? 'Wybierz' : 'Podpisz z', newContract(c, 3))),
  };
}

function collegeDecision() {
  const colleges = findOffers(2, -6, 4, c => c.league === 'NCAA');
  const [pro] = findOffers(1, -9, 3, c => !isAmateurLeague(c.league));
  const options = colleges.map(c => clubOption(c, 'Stypendium w', newContract(c)));
  if (pro) options.push(offerFor(pro, 'Przejdź na zawodowstwo w'));
  return {
    kind: 'club', title: 'Wybór uczelni',
    text: 'Kończysz liceum. Uczelnie oferują ci stypendium na maks. 4 sezony, ale możesz też od razu przejść na zawodowstwo.',
    options,
  };
}

function freeAgencyDecision() {
  const current = clubByName(S.club);
  if (current.league === 'HS') return collegeDecision();

  const leavingCollege = current.league === 'NCAA';
  const offers = findOffers(2, -9, 3, c => !leavingCollege || c.league !== 'NCAA');
  const options = offers.map(c => offerFor(c));
  if (clubAllowed(current) && S.ovr >= current.level - 8) options.push(offerFor(current, 'Przedłuż w'));
  return {
    kind: 'club',
    title: leavingCollege ? 'Koniec gry w NCAA' : 'Wolny agent',
    text: leavingCollege
      ? 'Wykorzystałeś uprawnienia do gry w college\'u. Czas na zawodową koszykówkę.'
      : 'Twój kontrakt wygasł. Kluby składają oferty. Wybierz, gdzie zagrasz dalej.',
    options,
  };
}

function endOfCycleDecision() {
  const offers = findOffers(2, -14, -2);
  return {
    kind: 'club', title: 'Koniec cyklu',
    text: 'Kontrakt wygasł, a ciało daje znać, że czas płynie. Możesz grać dalej albo zakończyć karierę.',
    options: [...offers.map(c => clubOption(c, 'Podpisz z', newContract(c, randInt(1, 2)))), { type: 'retire' }],
  };
}

// Outside the NBA a stronger club can buy out the contract.
function buyoutDecision() {
  const current = clubByName(S.club);
  const [buyer] = findOffers(1, 0, 6, c => c.level > current.level);
  if (!buyer) return null;
  const options = [offerFor(buyer, 'Przejdź do'), clubOption(current, 'Zostań w', null)];
  if (S.age >= 35) options.push({ type: 'retire' });
  return {
    kind: 'club', title: 'Oferta wykupu',
    text: `${buyer.name} chce wykupić twój kontrakt i proponuje nową umowę. Możesz też dokończyć obecny kontrakt (${contractLabel(S.contract)}).`,
    options,
  };
}

function eventDecision() {
  const pool = EVENTS.filter(e => !S.recentEvents.includes(e.id) && (!e.when || e.when()));
  if (!pool.length) return null;
  const ev = pick(pool);
  S.recentEvents = [ev.id, ...S.recentEvents].slice(0, 4);
  return {
    kind: 'event', title: ev.title, text: ev.text,
    options: ev.options.map(o => ({ type: 'event', label: o.label, outcomes: o.outcomes })),
  };
}

function contractDecision() {
  return S.age >= 35 ? endOfCycleDecision() : freeAgencyDecision();
}

function nextDecision() {
  if (draftEligible()) return draftDecision();
  if (S.contract.years <= 0) return contractDecision();
  if (chance(.45)) {
    const ev = eventDecision();
    if (ev) return ev;
  }
  if (inNba()) return tradeDecision();
  return buyoutDecision() || eventDecision() || tradeDecision();
}

// Also returns where on the roll bar (0–1) the pointer stops, so the animation lands on the drawn outcome.
function resolveOutcome(outcomes) {
  const roll = Math.random();
  let edge = 0;
  for (const o of outcomes) {
    edge += o.p;
    if (roll < edge || o === outcomes[outcomes.length - 1]) {
      if (o.d) changeOvr(o.d);
      if (o.agent) S.agentBonus = o.agent;
      if (o.pot) S.pot = clamp(S.pot + o.pot, 55, 99);
      return { outcome: o, roll };
    }
  }
}

// ---------- Simulation ----------

function award(title, kind, { age = S.age, club = S.club } = {}) {
  S.trophies.push({ title, kind, club, age });
  S.celebrate.push({ title, kind, age });
}

function playSeason(row) {
  const club = clubByName(S.club);
  const L = LEAGUES[club.league];
  const pos = POSITIONS[S.pos];
  const rel = S.ovr - club.level;

  // minutes and games depend on how far the player is from the club's level
  let share = clamp(.6 + rel * .04, .25, .97) * rand(.88, 1.05);
  if (chance(.1)) share *= rand(.35, .7);
  if (S.rehab) {
    share *= .45;
    S.rehab = false;
  }
  // serious injury – the player picks the treatment after this block of seasons
  if (!S.pendingInjury && chance(S.age >= 30 ? .06 : .035)) {
    S.pendingInjury = pick(INJURIES);
    share *= .55;
  }
  const games = Math.max(1, Math.round(L.games * clamp(share, .05, 1)));
  const m = clamp(22 + rel * 1.4, 6, 36) / 32;
  const form = clamp(.85 + rel * .02, .5, 1.4);

  const A = style();
  const ppg = clamp(pos.pts + rel * .55, 2, 34) * m * A.pts * rand(.85, 1.15);
  const rpg = pos.reb * form * m * A.reb * rand(.85, 1.15);
  const apg = pos.ast * form * m * A.ast * rand(.85, 1.15);

  const season = { g: games, pts: ppg * games, reb: rpg * games, ast: apg * games };
  row.seasons = row.seasons || [];
  row.seasons.push({ age: S.age, ...season });
  for (const key in season) {
    row[key] += season[key];
    S.totals[key] += season[key];
  }

  S.earned += S.contract.salary;
  S.contract.years -= 1;
  if (club.league === 'NCAA') S.ncaaSeasons += 1;
  if (club.league === 'NBA') S.nbaGames += games;

  const before = S.trophies.length;
  const top = Math.max(...CLUBS.filter(c => c.league === club.league).map(c => c.level));
  const gap = top - club.level;
  const titleChance = (gap === 0 ? .38 : gap <= 3 ? .2 : gap <= 6 ? .08 : .015) + (rel > 4 ? .05 : 0);
  // the first final in a block is decided by the player in the last play
  const finalChance = Math.min(.9, titleChance * 1.8);
  if (chance(finalChance)) {
    const winChance = titleChance / finalChance;
    if (!S.pendingFinal) S.pendingFinal = { title: L.title, league: L.name, age: S.age, club: S.club, row };
    else if (chance(winChance)) award(L.title, 'club');
  }
  if (club.el && chance(club.level >= 76 ? .16 : .08)) award('Euroliga', 'club');

  // individual awards; the NBA 65-game rule applies
  // (except All-Star, which is voted on, and Rookie of the Year)
  const isNba = club.league === 'NBA';
  if (isNba && games >= L.games * .5) {
    if (ppg >= 18 && chance(.7)) award('All-Star NBA', 'ind');
    if (!S.nbaDebut && ppg >= 10 && chance(.5)) award('Debiutant roku NBA', 'ind');
  }
  const minGames = isNba ? NBA_MIN_GAMES : L.games * .6;
  if (games >= minGames) {
    if (ppg >= 20 && rel >= 8 && chance(.35)) award(`MVP ${L.name}`, 'ind');
    if (ppg >= (isNba ? 18 : 15) && rel >= 4 && chance(isNba ? .5 : .6)) award(`Piątka sezonu ${L.name}`, 'ind');
    if (ppg >= (isBase('shooter') ? 22 : 24) && chance(.4)) award(`Król strzelców ${L.name}`, 'ind');
    if (isBase('defender') ? rel >= 4 && chance(.35) : rel >= 10 && chance(.03)) award(`Obrońca roku ${L.name}`, 'ind');
    if (isBase('playmaker') && apg >= 6.5 && chance(.4)) award(`Lider asyst ${L.name}`, 'ind');
    if (rpg >= 10 && chance(.4)) award(`Lider zbiórek ${L.name}`, 'ind');
    if (club.el && ppg >= 17 && rel >= 9 && chance(.25)) award('MVP Euroligi', 'ind');
  } else if (isNba && (ppg >= 18 || rel >= 6)) {
    S.celebrate.push({ kind: 'drop', title: `Zasada 65 meczów: ${games}/${NBA_MIN_GAMES}, bez nagród`, age: S.age });
  }
  if (isNba) S.nbaDebut = true;
  row.cups += S.trophies.slice(before).filter(t => t.kind === 'club').length;

  playNational();
  develop(club);
  S.age += 1;

  // age or the NCAA season limit ends a school deal
  if (!clubAllowed(club)) S.contract.years = Math.min(S.contract.years, 0);

  S.peakOvr = Math.max(S.peakOvr, Math.round(S.ovr));
  S.peakPot = Math.max(S.peakPot, S.pot);
  checkMilestones();
  S.peakValue = Math.max(S.peakValue, marketValue(S.ovr, S.age));
}

function checkMilestones() {
  for (const m of MILESTONES) {
    if (S.milestones.includes(m.id) || !m.test()) continue;
    S.milestones.push(m.id);
    S.celebrate.push({ kind: 'mile', title: m.title, age: S.age - 1 });
  }
}

function playNational() {
  const c = country();
  if (S.ovr < c.callup) return;
  const pos = POSITIONS[S.pos];
  const games = randInt(5, 9);
  const ppg = clamp(8 + (S.ovr - c.callup) * .7, 3, 26) * rand(.8, 1.2);
  S.nat.g += games;
  S.nat.pts += ppg * games;
  S.nat.reb += pos.reb * .8 * games * rand(.7, 1.2);
  S.nat.ast += pos.ast * .8 * games * rand(.7, 1.2);

  const year = FIRST_YEAR + S.age - START_AGE;
  const tournament = ['Igrzyska olimpijskie', 'Mistrzostwa kontynentu', null, 'Mistrzostwa świata'][year % 4];
  if (tournament && chance(c.medal * clamp((S.ovr - c.callup + 8) / 14, .4, 1.3))) {
    award(`${pick(['Złoto', 'Srebro', 'Brąz'])}: ${tournament}`, 'nat');
  }
}

// Development: fast growth until ~22, peak at 25–28, then decline.
// Potential (POT) is the ceiling. Each season a young player closes part of the gap
// to POT – faster with heavy minutes. After 28 the decline starts.
function rollPotential() {
  return Math.round(60 + Math.pow(Math.random(), .9) * 36);
}

function develop(club) {
  const a = S.age;
  const rel = S.ovr - club.level;
  const role = rel >= -4 ? 1.2 : rel >= -10 ? 1 : .65;

  if (a < 28) {
    const rate = (a < 19 ? .3 : a < 22 ? .25 : a < 25 ? .2 : .15) * (isBase('slasher') ? 1.1 : 1);
    const gap = S.pot - S.ovr;
    S.ovr += gap > 0 ? gap * rate * role + rand(-.8, .8) : rand(-.6, .3);
  } else {
    const archDrop = isBase('slasher') && a >= 30 ? .5 : isBase('playmaker') ? -.3 : 0;
    S.ovr -= (a < 31 ? .6 : a < 34 ? 2 : 3.2) + archDrop + rand(-.6, .6);
  }
  S.ovr = clamp(S.ovr, 35, 97);

  // a breakout season or stagnation moves the ceiling
  if (a < 25 && rel >= -6 && chance(.07)) {
    const gain = randInt(2, 4);
    S.pot = clamp(S.pot + gain, 55, 99);
    S.celebrate.push({ kind: 'boost', title: `Przełomowy sezon! +${gain} POT`, age: a });
  } else if (a < 25 && rel < -10 && chance(.12)) {
    const loss = randInt(2, 3);
    S.pot = clamp(S.pot - loss, 55, 99);
    S.celebrate.push({ kind: 'drop', title: `Siedzisz na ławce: −${loss} POT`, age: a });
  }
}

// Event OVR changes at a young age also move the ceiling.
function changeOvr(delta) {
  S.ovr = clamp(S.ovr + delta, 35, 97);
  if (S.age < 28) S.pot = clamp(S.pot + Math.round(delta / 2), 55, 99);
}

function potRange() {
  const spread = S.age < 19 ? 4 : S.age < 22 ? 3 : S.age < 25 ? 2 : 0;
  const center = S.pot + (spread ? S.scoutBias : 0);
  return spread ? `${Math.min(99, center - spread)}–${Math.min(99, center + spread)}` : `${S.pot}`;
}

function simulateBlock() {
  const row = { age: S.age, club: S.club, ovr: Math.round(S.ovr), g: 0, pts: 0, reb: 0, ast: 0, cups: 0 };
  S.rows.push(row);
  S.simulating = true;
  S.decision = null;
  render();

  setTimeout(() => {
    S.celebrate = [];
    for (let i = 0; i < S.step && S.age < END_AGE; i++) {
      playSeason(row);
      // school ended mid-block, so the next decision comes right away
      if (!clubAllowed(clubByName(S.club))) break;
    }
    S.simulating = false;
    S.freshRow = row;

    let reveal = null;
    if (S.age >= END_AGE) {
      S.ended = true;
    } else {
      reveal = maybeCallUp() || maybeForcedTrade();
      S.decision = S.pendingInjury ? injuryDecision() : nextDecision();
    }

    const finish = () => {
      S.freshCups = S.celebrate.map(c => c.kind + '|' + c.title);
      render();
      showToasts(S.celebrate);
      if (reveal) showReveal(reveal);
    };

    render();
    if (S.pendingFinal) {
      const final = S.pendingFinal;
      S.pendingFinal = null;
      showClutch(final, finish);
    } else {
      finish();
    }
  }, reducedMotion ? 150 : pace(SIM_DELAY));
}

function signClub(opt, contract = opt.contract) {
  const club = clubByName(opt.club);
  if (S.club && S.club !== opt.club) S.note = `Transfer: ${opt.club}`;
  S.club = opt.club;
  if (contract) {
    S.contract = { ...contract };
    S.twoWay = opt.twoWay;
  }
  if (!isAmateurLeague(club.league)) S.wasPro = true;
}

function injuryDecision() {
  return {
    kind: 'injury', title: 'Poważna kontuzja',
    text: `${S.pendingInjury}. Lekarze dają ci wybór: szybki powrót na parkiet albo pełna rehabilitacja.`,
    options: [
      { type: 'injury', label: 'Szybki powrót', outcomes: [
        { p: .55, label: 'Wracasz bez strat', tone: 'up' },
        { p: .45, d: -6, label: 'Nawrót urazu: −6 OVR' },
      ] },
      { type: 'injury', label: 'Pełna rehabilitacja', rehab: true, outcomes: [
        { p: 1, d: -2, label: '−2 OVR i pół sezonu przerwy' },
      ] },
    ],
  };
}

// Undrafted with an expired deal: look for a club right away instead of playing a season.
function continueAfterDraftChoice() {
  if (S.contract.years <= 0 && !S.draft) {
    S.decision = contractDecision();
    render();
    return;
  }
  simulateBlock();
}

function choose(index) {
  if (!S || S.simulating || !S.decision || overlayOpen) return;
  const opt = S.decision.options[index];
  S.note = '';
  S.freshRow = null;
  S.freshCups = [];

  switch (opt.type) {
    case 'retire':
      S.decision = null;
      S.ended = true;
      render();
      return;
    case 'club':
      // the first youth contract is signed without negotiation
      if (S.club && opt.contract && opt.contract.salary > 0 && !opt.twoWay) {
        showNegotiation(opt, index);
        return;
      }
      signClub(opt);
      break;
    case 'injury': {
      S.pendingInjury = null;
      const { outcome, roll } = resolveOutcome(opt.outcomes);
      if (opt.rehab) S.rehab = true;
      S.note = `Kontuzja: ${outcome.label}`;
      const afterInjury = () => {
        S.decision = nextDecision();
        render();
      };
      if (opt.outcomes.length > 1) {
        const title = S.decision.title;
        S.decision = null;
        render();
        showRoll({ title, label: opt.label, outcomes: opt.outcomes, roll }, afterInjury);
      } else {
        afterInjury();
      }
      return;
    }
    case 'event': {
      const { outcome, roll } = resolveOutcome(opt.outcomes);
      S.note = `Wynik: ${outcome.label}`;
      if (opt.outcomes.length > 1) {
        const title = S.decision.title;
        S.decision = null;
        render();
        showRoll({ title, label: opt.label, outcomes: opt.outcomes, roll }, simulateBlock);
        return;
      }
      break;
    }
    case 'draft': {
      const result = runDraft();
      S.decision = null;
      render();
      showDraft(result, continueAfterDraftChoice);
      return;
    }
    case 'trade': {
      const roll = Math.random();
      const reveal = requestTrade(roll);
      const title = S.decision.title;
      S.decision = null;
      render();
      const next = reveal ? () => showReveal(reveal, simulateBlock) : simulateBlock;
      // with no interested club the pointer must still land on the refusal field
      const landing = reveal || roll >= .6 ? roll : .6 + roll * .4;
      showRoll({ title, label: opt.label, outcomes: opt.outcomes, roll: landing }, next);
      return;
    }
    case 'stay':
      if (S.decision.kind === 'draft') {
        S.lastDraftAge = S.age;
        continueAfterDraftChoice();
        return;
      }
      break;
  }
  simulateBlock();
}
