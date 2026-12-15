// Test symulacyjny: rozgrywa wiele losowych karier bez przeglądarki i sprawdza zasady gry.
// Uruchomienie: node tests/simulation.mjs [liczba karier]

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const CAREERS = Number(process.argv[2]) || 400;
const root = fileURLToPath(new URL('..', import.meta.url));
const FILES = ['data.js', 'trophies.js', 'game.js', 'scenes.js', 'ui.js'];

// Atrapa strony: tyle, ile potrzebuje kod gry, żeby się uruchomić bez przeglądarki.
const fakeElement = () => ({
  addEventListener() {}, setAttribute() {}, insertAdjacentHTML() {}, select() {},
  querySelector: () => fakeElement(), querySelectorAll: () => [],
  classList: { toggle() {}, add() {}, remove() {}, contains: () => false },
  lastElementChild: { classList: { add() {} }, remove() {} },
  style: { setProperty() {} }, dataset: {},
  set innerHTML(v) {}, set textContent(v) {},
});

const context = vm.createContext({
  console, Math, JSON, Map, Set, WeakMap, Promise, Number, String, Array, Object,
  document: { documentElement: fakeElement(), querySelector: () => fakeElement(), querySelectorAll: () => [], addEventListener() {} },
  window: { scrollTo() {}, innerWidth: 1200 },
  matchMedia: () => ({ matches: true }),
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  navigator: {},
  performance: { now: () => 0 },
  requestAnimationFrame: () => 0,
  cancelAnimationFrame() {},
  setTimeout: fn => { fn(); return 0; },
  clearTimeout() {},
});

for (const file of FILES) {
  vm.runInContext(readFileSync(`${root}js/${file}`, 'utf8'), context, { filename: file });
}

// Sceny z wyborem gracza zastępujemy losowymi decyzjami, a animacje pomijamy.
const test = `
showRoll = (data, done) => done();
showReveal = (data, done) => done && done();
showTrophyReveal = (data, done) => done && done();
showDraft = (result, done) => done();
showToasts = () => {};
showClutch = (final, done) => {
  const o = pick(clutchOptions());
  if (chance(o.p)) {
    award(final.title, 'club', { age: final.age, club: final.club });
    final.row.cups += 1;
    checkMilestones();
  }
  done();
};
showNegotiation = (opt, index) => {
  const mult = pick([1, 1.25, 1.5]);
  if (chance(mult === 1 ? 1 : mult === 1.25 ? .7 : .4)) {
    signClub(opt, { ...opt.contract, salary: opt.contract.salary * mult });
    simulateBlock();
  } else {
    S.decision.options.splice(index, 1);
    if (!S.decision.options.some(o => o.type === 'club')) S.decision = S.club ? contractDecision() : youthDecision();
  }
};

const errors = [];
const fail = (msg) => errors.push(msg);
let nbaSeasons = 0;
const peaks = [];

const playOriginal = playSeason;
playSeason = row => {
  const club = clubByName(S.club);
  const age = S.age;
  const before = S.trophies.length;
  const gamesBefore = row.g;
  if (club.league === 'NBA' && !S.draft && !S.draftTries && age < 23) fail('NBA przed draftem w wieku ' + age);
  if (club.league === 'NCAA' && (age >= 22 || age < 18)) fail('NCAA w wieku ' + age);
  if (club.league === 'HS' && age >= 18) fail('liceum w wieku ' + age);
  playOriginal(row);
  if (club.league === 'NBA') {
    nbaSeasons++;
    const games = row.g - gamesBefore;
    const awards = S.trophies.slice(before).filter(t => t.kind === 'ind' && !['All-Star NBA', 'Debiutant roku NBA'].includes(t.title));
    if (games < 65 && awards.length) fail('nagroda NBA przy ' + games + ' meczach');
  }
};

for (let r = 0; r < ${CAREERS}; r++) {
  setup.name = 'Test';
  setup.country = pick(COUNTRIES).code;
  setup.pos = pick(Object.keys(POSITIONS));
  setup.arch = pick(STYLES[setup.pos]).id;
  setup.mode = pick(Object.keys(MODES));
  newCareer();
  screen = 'career';

  let guard = 0;
  while (!S.ended && guard++ < 150) {
    const d = S.decision;
    if (!d || !d.options.length) { fail('brak decyzji w wieku ' + S.age); break; }
    let i = Math.floor(Math.random() * d.options.length);
    const retire = d.options.findIndex(o => o.type === 'retire');
    // przed 37. rokiem życia gramy dalej, później kończymy karierę
    if (retire >= 0) i = S.age >= 37 ? retire : d.options.findIndex(o => o.type !== 'retire');
    choose(Math.max(0, i));
    sideHtml();
    timelineHtml();
  }
  if (!S.ended) fail('kariera się nie zakończyła');
  summaryHtml();
  resultText();
  JSON.parse(JSON.stringify({ ...S, freshRow: null }));
  peaks.push(S.peakOvr);
}

peaks.sort((a, b) => a - b);
({ errors, nbaSeasons, median: peaks[Math.floor(peaks.length / 2)], best: peaks[Math.floor(peaks.length * .9)] });
`;

const result = vm.runInContext(test, context, { filename: 'test' });
console.log(`Kariery: ${CAREERS}, sezony w NBA: ${result.nbaSeasons}`);
console.log(`Szczytowy OVR – mediana: ${result.median}, najlepsze 10%: ${result.best}+`);

if (result.errors.length) {
  console.error(`Błędy (${result.errors.length}):`);
  for (const e of [...new Set(result.errors)].slice(0, 20)) console.error(' - ' + e);
  process.exit(1);
}
console.log('Wszystkie zasady zachowane ✔');
