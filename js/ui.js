// UI: intro, player creation, career and summary screens; saving and event handling.

// ---------- Intro and identity screens ----------

function renderIntro() {
  const saved = loadGame();
  const cont = $('#continue');
  cont.classList.toggle('hidden', !saved);
  if (saved) cont.textContent = saved.ended ? `Zobacz karierę: ${saved.name}` : `Kontynuuj: ${saved.name}, ${saved.age} lat`;

  $('#modes').innerHTML = Object.entries(MODES).map(([key, m]) =>
    `<button data-act="mode" data-key="${key}" aria-pressed="${key === setup.mode}">${m.label}</button>`).join('');
  $('#mode-desc').textContent = MODES[setup.mode].desc;
}

function renderIdentity() {
  const q = setup.search.trim().toLowerCase();
  $('#countries').innerHTML = COUNTRIES
    .filter(c => !q || c.name.toLowerCase().includes(q))
    .map(c => `<button data-act="country" data-key="${c.code}" aria-pressed="${c.code === setup.country}">${flag(c.code)}${c.name}</button>`)
    .join('') || '<p class="mute" style="padding:8px">Brak kraju na liście.</p>';

  const court = $('#court');
  court.querySelectorAll('button').forEach(b => b.remove());
  court.insertAdjacentHTML('beforeend', Object.entries(POSITIONS).map(([key, p]) =>
    `<button data-act="pos" data-key="${key}" aria-pressed="${key === setup.pos}" aria-label="${p.name}" style="left:${p.x}%;top:${p.y}%">${key}</button>`).join(''));
  $('#pos-name').textContent = setup.pos ? POSITIONS[setup.pos].name : 'Wybierz pozycję na boisku';

  $('#j-name').textContent = setup.name.toUpperCase() || 'NAZWISKO';
  $('#j-num').textContent = setup.number || '0';
  document.querySelectorAll('#hand button').forEach(b => b.setAttribute('aria-pressed', b.dataset.hand === setup.hand));

  $('#arch').innerHTML = setup.pos
    ? STYLES[setup.pos].map(st =>
      `<button type="button" data-act="arch" data-key="${st.id}" aria-pressed="${st.id === setup.arch}"><b>${st.name}</b><small>${st.desc}</small></button>`).join('')
    : '<p class="arch-empty">Najpierw wybierz pozycję na boisku.</p>';

  const missing = [!setup.name.trim() && 'nazwisko', !setup.country && 'narodowość', !setup.pos && 'pozycję', !setup.arch && 'styl gry'].filter(Boolean);
  $('#id-hint').textContent = missing.length ? `Uzupełnij: ${missing.join(', ')}` : '';
  $('#confirm').disabled = missing.length > 0;
}

// ---------- Career screen ----------

function toneOf(outcome) {
  const sign = outcome.d || outcome.agent || outcome.pot || 0;
  return outcome.tone || (sign > 0 ? 'up' : sign < 0 ? 'down' : 'same');
}

function outcomesHtml(outcomes) {
  return outcomes.map(o => {
    const tone = toneOf(o);
    const pct = outcomes.length > 1 ? `<span>${Math.round(o.p * 100)}%</span>` : '';
    return `<span class="outcome ${tone}"><span>${o.label}</span>${pct}</span>`;
  }).join('');
}

const kbd = i => `<kbd class="key" aria-hidden="true">${i + 1}</kbd>`;

function optionHtml(opt, i) {
  if (opt.type === 'club') {
    const c = clubByName(opt.club);
    const deal = opt.contract ? contractLabel(opt.contract) : `Obecny kontrakt: ${contractLabel(S.contract)}`;
    const league = opt.twoWay ? `G League · z ${esc(opt.twoWay)}` : `${LEAGUES[c.league].name} · ${flag(c.country)}`;
    return `<button class="opt" data-act="choose" data-i="${i}" style="--i:${i}">${kbd(i)}
      <small>${opt.verb}</small><strong>${esc(c.name)}</strong>${badge(c)}
      <span class="league">${league}</span>
      <span class="deal ${opt.contract ? '' : 'keep'}">${deal}</span>
    </button>`;
  }
  if (opt.type === 'retire') {
    return `<button class="opt retire" data-act="choose" data-i="${i}" style="--i:${i}">${kbd(i)}
      <small>Decyzja</small><strong>Zakończ karierę</strong><span class="mute" style="font-size:13px">Koniec gry na zawodowym poziomie</span>
    </button>`;
  }
  return `<button class="opt event" data-act="choose" data-i="${i}" style="--i:${i}">${kbd(i)}<strong>${opt.label}</strong>${outcomesHtml(opt.outcomes)}</button>`;
}

function simLabel() {
  const start = FIRST_YEAR + S.age - START_AGE;
  const label = y => `${y}/${String(y + 1).slice(2)}`;
  const seasons = Math.min(S.step, END_AGE - S.age);
  return seasons > 1 ? `sezony ${label(start)}–${label(start + seasons - 1)}` : `sezon ${label(start)}`;
}

let shownOvr = null;
let shownClub = null;
let shownYears = null;
let shownBar = null;

// Dots show the contract years left; the one just used up fades out.
function contractPips() {
  const years = Math.max(0, S.contract?.years || 0);
  const lost = shownYears !== null && shownYears > years ? Math.min(shownYears, 5) - years : 0;
  shownYears = years;
  let pips = '';
  for (let i = 0; i < Math.min(years, 5); i++) pips += '<i class="pip"></i>';
  for (let i = 0; i < lost; i++) pips += '<i class="pip gone"></i>';
  return pips ? `<span class="pips" title="Pozostałe lata kontraktu">${pips}</span>` : '';
}

function contractLine() {
  if (!S.contract) return 'Bez kontraktu';
  if (S.contract.years <= 0) return '<span class="expired">Kontrakt wygasł</span>';
  if (S.twoWay) return `Kontrakt dwustronny z ${esc(S.twoWay)} · ${yearsLabel(S.contract.years)}${contractPips()}`;
  return `Kontrakt: ${contractLabel(S.contract)}${contractPips()}`;
}

// Growth bar: the fill is the current OVR, the light area is the scouted POT range.
function growthBar() {
  const scale = v => clamp((v - 40) / 59 * 100, 0, 100);
  const spread = S.age < 19 ? 4 : S.age < 22 ? 3 : S.age < 25 ? 2 : 0;
  const center = S.pot + (spread ? S.scoutBias : 0);
  const now = scale(S.ovr);
  const from = shownBar === null ? now : shownBar;
  shownBar = now;
  const left = scale(center - spread);
  const width = Math.max(2, scale(center + spread) - left);
  return `<div class="growth" title="OVR na tle potencjału (POT)">
    <span class="g-pot" style="left:${left}%;width:${width}%"></span>
    <span class="g-fill" style="--from:${from}%;--to:${now}%"></span>
  </div>`;
}

function sideHtml() {
  const club = S.club && clubByName(S.club);
  const ovr = Math.round(S.ovr);
  const delta = shownOvr === null ? 0 : ovr - shownOvr;
  const clubChanged = shownClub !== null && shownClub !== S.club;
  shownOvr = ovr;
  shownClub = S.club;
  const deltaTag = delta ? `<span class="ovr-delta ${delta > 0 ? 'up' : 'down'}">${delta > 0 ? '+' : ''}${delta}</span>` : '';
  const t = S.totals;

  let panel;
  if (S.ended) {
    panel = `<div class="ended"><h2>Twoja kariera dobiegła końca</h2>
      <div class="actions"><button class="btn" data-act="summary">Zobacz podsumowanie</button><button class="btn ghost" data-act="restart">Zagraj ponownie</button></div></div>`;
  } else if (S.simulating) {
    panel = `${S.note ? `<p class="result">${esc(S.note)}</p>` : ''}<div class="status">Symulacja: ${simLabel()}…</div><div class="sim-bar"><b style="animation-duration:${pace(SIM_DELAY)}ms"></b></div>`;
  } else if (!S.decision) {
    panel = '<div class="status">Ogłoszenie…</div>';
  } else {
    const d = S.decision;
    panel = `${S.note ? `<p class="result">${esc(S.note)}</p>` : ''}
      <h2 class="fade">${d.title}</h2><p class="fade">${d.text}</p>
      ${S.rows.length === 0 ? '<p class="hint">Kliknij kartę, żeby wybrać <span>↓</span></p>' : ''}
      <div class="options">${d.options.map(optionHtml).join('')}</div>`;
  }

  const draftTag = S.draft ? `<span class="tag draft">Draft ${S.draft.year} · nr ${S.draft.pick}</span>` : '';
  return `
    <div class="pcard">
      <div class="ovr-wrap">
        <div class="ovr ${ovrClass(ovr)} ${delta ? 'pulse' : ''}"><div><small>OVR</small>${ovr}</div>${deltaTag}</div>
        <div class="pot" title="Potencjał – szacunek skautów">POT ${potRange()}</div>
        ${growthBar()}
      </div>
      <div>
        <div class="tags"><span class="tag">${flag(S.country)}${S.country}</span><span class="tag pos">#${esc(S.number)} ${S.pos}</span><span class="tag">${style().name}</span>${draftTag}</div>
        <div class="club-line ${club ? '' : 'free'} ${clubChanged ? 'swap' : ''}">${club ? badge(club) + esc(club.name) : 'Wolny zawodnik'}</div>
        <div class="deal-line">${contractLine()}</div>
      </div>
      <div class="pc-right">Wiek${counter('age', S.age, 'int')}Wartość${counter('value', marketValue(S.ovr, S.age), 'money')}</div>
    </div>
    <div class="totals">
      <div title="Mecze w karierze"><small>Mecze</small>${counter('tg', t.g, 'int')}</div>
      <div title="Punkty na mecz"><small>PPG</small>${counter('tp', t.g ? t.pts / t.g : 0, 'dec')}</div>
      <div title="Zbiórki na mecz"><small>RPG</small>${counter('tr', t.g ? t.reb / t.g : 0, 'dec')}</div>
      <div title="Asysty na mecz"><small>APG</small>${counter('ta', t.g ? t.ast / t.g : 0, 'dec')}</div>
    </div>
    <div class="showcase">${trophiesHtml(S.trophies) || '<span class="empty">Gablota jest pusta</span>'}</div>
    <div class="decision">${panel}</div>`;
}

// The side panel is rebuilt as a whole, which screen readers don't announce;
// a short summary of what changed goes to a separate live region instead.
function careerAnnouncement() {
  if (S.ended) return 'Twoja kariera dobiegła końca.';
  if (S.simulating) return `${S.note ? S.note + '. ' : ''}Symulacja: ${simLabel()}.`;
  if (!S.decision) return '';
  return `${S.note ? S.note + '. ' : ''}${S.decision.title}. Opcji do wyboru: ${S.decision.options.length}.`;
}

function announce(text) {
  const box = $('#announce');
  if (text && box.textContent !== text) box.textContent = text;
}

// A number that counts from its previous value to the new one when it changes.
function counter(key, value, format) {
  return `<b data-k="${key}" data-v="${value}" data-f="${format}">${formatValue(value, format)}</b>`;
}

function formatValue(v, format) {
  if (format === 'dec') return v.toFixed(1).replace('.', ',');
  if (format === 'money') return money(v);
  return num(v);
}

function statCells(s, pending = false, key = '', prev = null) {
  if (pending) return '<span class="n">…</span><span class="n">…</span><span class="n">…</span><span class="n">…</span>';
  const g = s.g || 0;
  const avg = v => (g ? v / g : 0);
  // the PPG arrow compares the average with the previous stint
  let trend = '';
  if (prev && prev.g && g) {
    const diff = avg(s.pts) - prev.pts / prev.g;
    if (Math.abs(diff) >= .5) trend = `<i class="trend ${diff > 0 ? 'up' : 'down'}" title="Zmiana PPG względem poprzedniego etapu">${diff > 0 ? '▲' : '▼'}</i>`;
  }
  if (!key) {
    return `<span class="n">${num(g)}</span><span class="n">${perGame(s.pts, g)}</span><span class="n">${perGame(s.reb, g)}</span><span class="n">${perGame(s.ast, g)}</span>`;
  }
  return `<span class="n">${counter(key + 'g', g, 'int')}</span><span class="n">${trend}${counter(key + 'p', avg(s.pts), 'dec')}</span>`
    + `<span class="n">${counter(key + 'r', avg(s.reb), 'dec')}</span><span class="n">${counter(key + 'a', avg(s.ast), 'dec')}</span>`;
}

function rowTrophies(row) {
  const won = S.trophies.filter(t => t.kind === 'club' && t.club === row.club && t.age >= row.age && t.age < row.age + S.step);
  return won.length ? `<span class="row-cups">${won.map(t => trophyTile(t.title, t.kind, 1, { size: 20, mini: true })).join('')}</span>` : '';
}

const openRows = new Set();

function seasonsHtml(row) {
  const lines = row.seasons.map(se => {
    const year = FIRST_YEAR + se.age - START_AGE;
    const won = S.trophies.filter(t => t.age === se.age);
    const cups = won.length ? `<span class="row-cups">${won.map(t => trophyTile(t.title, t.kind, 1, { size: 18, mini: true })).join('')}</span>` : '';
    return `<div class="trow season">
      <span></span>
      <span class="cname"><span>${year}/${String(year + 1).slice(2)} · ${se.age} l.</span>${cups}</span>
      <span></span>
      ${statCells(se)}
    </div>`;
  }).join('');
  return `<div class="seasons">${lines}</div>`;
}

function timelineHtml() {
  const head = `<div class="trow head"><span>Wiek</span><span>Klub</span><span>OVR</span><span class="n">M</span><span class="n">PPG</span><span class="n">RPG</span><span class="n">APG</span></div>`;

  const played = S.rows.map((row, i) => {
    const c = clubByName(row.club);
    const pending = S.simulating && i === S.rows.length - 1;
    const cls = pending ? 'sim' : row === S.freshRow ? 'fresh' : '';
    const open = openRows.has(i) && !pending;
    const clickable = !pending && row.seasons?.length;
    const attrs = clickable ? `data-row="${i}" role="button" tabindex="0" aria-expanded="${open}" title="Pokaż sezon po sezonie"` : '';
    return `<div class="trow done ${cls} ${clickable ? 'click' : ''} ${open ? 'open' : ''}" ${attrs}>
      <span class="age" style="background:${c.c1};color:${readableOn(c.c1, c.c2)}">${row.age}</span>
      <span class="cname">${badge(c)}<span>${esc(c.name)}</span>${rowTrophies(row)}${clickable ? '<i class="caret">▸</i>' : ''}</span>
      <span class="o" style="background:${ovrColor(row.ovr)};color:${readableOn(ovrColor(row.ovr))}">${row.ovr}</span>
      ${statCells(row, pending, `row${i}`, S.rows[i - 1])}
    </div>${open ? seasonsHtml(row) : ''}`;
  }).join('');

  let current = '';
  if (!S.ended && !S.simulating) {
    const kind = S.decision?.kind;
    const label = kind === 'draft' ? 'Draft NBA…' : kind === 'injury' ? 'Leczenie kontuzji…' : kind === 'event' ? 'Decyzja kariery…' : 'Wybór klubu…';
    const ovr = Math.round(S.ovr);
    current = `<div class="trow now"><span class="age" style="background:#34343c">${S.age}</span><span class="cname"><span>${label}</span></span>
      <span class="o" style="background:${ovrColor(ovr)};color:${readableOn(ovrColor(ovr))}">${ovr}</span><span></span><span></span><span></span><span></span></div>`;
  }

  const next = S.simulating ? S.rows[S.rows.length - 1].age + S.step : S.age + S.step;
  let future = '';
  let futureCount = 0;
  if (!S.ended) {
    for (let age = next; age < END_AGE; age += S.step) {
      future += `<div class="trow"><span class="age">${age}</span><span></span><span></span><span></span><span></span><span></span><span></span></div>`;
      futureCount++;
    }
  }

  // On desktop the age rows shrink to fit the window; CSS needs their count for that.
  const rowCount = S.rows.length + (current ? 1 : 0) + futureCount;
  const rows = `<div class="rows" style="--rows:${rowCount}">${played}${current}${future}</div>`;
  const nat = `<div class="trow nat"><span>${flag(S.country)}</span><span class="cname"><span>${country().name}</span></span><span></span>${statCells(S.nat, false, 'nat')}</div>`;
  return head + rows + nat + '<p class="tnote">M – mecze w sezonach. PPG, RPG i APG to średnie punktów, zbiórek i asyst na mecz.</p>';
}

// ---------- Summary screen ----------

function mini(s) {
  return `<div class="mini">
    <div><small>M</small><b>${num(s.g)}</b></div><div><small>PPG</small><b>${perGame(s.pts, s.g)}</b></div>
    <div><small>RPG</small><b>${perGame(s.reb, s.g)}</b></div><div><small>APG</small><b>${perGame(s.ast, s.g)}</b></div></div>`;
}

function draftSummary() {
  if (S.draft) return `Draft ${S.draft.year}: wybór nr ${S.draft.pick} (${esc(S.draft.team)})`;
  if (S.draftTries) return 'Niewybrany w drafcie NBA';
  return 'Nie zgłaszał się do draftu NBA';
}

function milestonesHtml() {
  return MILESTONES.filter(m => S.milestones.includes(m.id))
    .map(m => trophyTile(m.title, 'mile', 1, { size: 48 })).join('');
}

let copyFallback = '';

function resultText() {
  const t = S.totals;
  const counts = new Map();
  for (const tr of S.trophies) counts.set(tr.title, (counts.get(tr.title) || 0) + 1);
  const trophies = [...counts].map(([title, n]) => (n > 1 ? `${title} ×${n}` : title)).join(', ');
  const clubs = S.rows.map(r => r.club).filter((c, i, all) => c !== all[i - 1]).join(' → ');
  return [
    `Kariera koszykarza – ${S.name} #${S.number} (${S.pos}, ${style().name}, ${country().name})`,
    `Szczyt: OVR ${S.peakOvr} · POT ${S.peakPot}`,
    `${num(t.g)} meczów · ${perGame(t.pts, t.g)} PPG · ${perGame(t.reb, t.g)} RPG · ${perGame(t.ast, t.g)} APG`,
    draftSummary(),
    `Trofea: ${trophies || 'brak'}`,
    `Kluby: ${clubs}`,
  ].join('\n');
}

// When the browser refuses clipboard access, fall back to a text box for manual copying.
function copyResult() {
  const text = resultText();
  const done = () => showToasts([{ kind: 'info', title: 'Skopiowano wynik kariery' }]);
  const fallback = () => {
    copyFallback = text;
    render();
    $('.copy-box')?.select();
  };
  try {
    navigator.clipboard.writeText(text).then(done, fallback);
  } catch {
    fallback();
  }
}

function summaryHtml() {
  const clubs = [];
  for (const row of S.rows) {
    let entry = clubs.find(c => c.name === row.club);
    if (!entry) clubs.push(entry = { name: row.club, g: 0, pts: 0, reb: 0, ast: 0 });
    for (const key of ['g', 'pts', 'reb', 'ast']) entry[key] += row[key];
  }

  const clubCards = clubs.map(entry => {
    const c = clubByName(entry.name);
    const cups = S.trophies.filter(t => t.kind === 'club' && t.club === entry.name);
    const text = readableOn(c.c1);
    return `<div class="ccard" style="color:${text};background:linear-gradient(170deg,${c.c1} 0%,color-mix(in srgb,${c.c1} 45%,#0b0b0d) 100%)">
      ${badge(c)}<strong>${esc(c.name)}</strong>${mini(entry)}
      ${cups.length ? `<div class="showcase club-cups">${trophiesHtml(cups, 40)}</div>` : ''}
    </div>`;
  }).join('');

  const ind = S.trophies.filter(t => t.kind === 'ind');
  const nat = S.trophies.filter(t => t.kind === 'nat');
  const empty = '<span class="mute" style="font-size:13px;font-weight:700">Gablota jest pusta</span>';

  return `
    <div class="sum-body">
    <div class="sum-top">
      <div class="scard">
        <span class="label">Kariera zakończona</span>
        <div class="row">
          <div><h2>${esc(S.name)}</h2><div class="tags" style="margin-top:6px"><span class="tag">#${esc(S.number)}</span><span class="tag pos">${S.pos}</span><span class="tag">${style().name}</span></div></div>
          <div class="pc-right">Wartość (szczyt)<b>${money(S.peakValue)}</b>Potencjał<b>${S.peakPot}</b></div>
          <div class="ovr ${ovrClass(S.peakOvr)}"><div><small>OVR</small>${S.peakOvr}</div></div>
        </div>
        ${mini(S.totals)}
        <div class="facts"><span>${draftSummary()}</span><span>Zarobki w karierze: <b>${money(S.earned)}</b></span></div>
      </div>
      <div class="scard">
        <span class="label">Reprezentacja</span>
        <div class="row" style="justify-content:flex-start">${flag(S.country)}<h2 class="nat-name">${country().name}</h2></div>
        ${mini(S.nat)}
        <div class="showcase" style="border:0;padding:0">${trophiesHtml(nat, 52) || empty}</div>
      </div>
      <div class="scard">
        <span class="label">Nagrody indywidualne</span>
        <div class="showcase" style="border:0;padding:0;justify-content:flex-start">${trophiesHtml(ind, 52) || empty}</div>
        <span class="label">Kamienie milowe</span>
        <div class="showcase" style="border:0;padding:0;justify-content:flex-start">${milestonesHtml() || empty}</div>
      </div>
    </div>
    <div class="clubs">${clubCards}</div>
    </div>
    <div class="sum-actions"><button class="btn" data-act="copy">Kopiuj wynik</button><button class="btn ghost" data-act="restart">Zagraj ponownie</button></div>
    ${copyFallback ? `<textarea class="copy-box" readonly aria-label="Wynik kariery do skopiowania">${esc(copyFallback)}</textarea>` : ''}`;
}

// ---------- Saving ----------

const SAVE_KEY = 'kariera-koszykarza-zapis';

// Only save calm moments (a pending decision or a finished career), never mid-simulation.
function saveGame() {
  if (!S || S.simulating || (!S.decision && !S.ended)) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ ...S, freshRow: null, celebrate: [], freshCups: [], note: '' }));
  } catch {}
}

function loadGame() {
  try {
    const data = JSON.parse(localStorage.getItem(SAVE_KEY));
    return data && Array.isArray(data.rows) ? data : null;
  } catch {
    return null;
  }
}

function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch {}
}

// ---------- Rendering and events ----------

const shownValues = new Map();

function animateCounters() {
  document.querySelectorAll('[data-k]').forEach(el => {
    const key = el.dataset.k;
    const to = Number(el.dataset.v);
    const from = shownValues.has(key) ? shownValues.get(key) : to;
    shownValues.set(key, to);
    if (from === to || reducedMotion) return;
    el.classList.add(to > from ? 'rise' : 'fall');
    const start = performance.now();
    const step = now => {
      const t = Math.min(1, (now - start) / 750);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = formatValue(from + (to - from) * eased, el.dataset.f);
      if (t < 1) requestAnimationFrame(step);
      else setTimeout(() => el.classList.remove('rise', 'fall'), 500);
    };
    requestAnimationFrame(step);
  });
}

// ---------- Keyboard focus ----------

// Re-rendering replaces buttons, which would drop focus to <body>. We remember the focused control
// by its data attributes and give focus back to its new copy, possibly a few renders later
// (a chosen card comes back only after the season simulation).
const FOCUS_ATTRS = ['act', 'key', 'i', 'row', 'tab', 'hand'];
let focusTarget = null;

function focusSelector(el) {
  const parts = FOCUS_ATTRS.filter(a => el.dataset[a] !== undefined).map(a => `[data-${a}="${CSS.escape(el.dataset[a])}"]`);
  return parts.length ? parts.join('') : null;
}

function rememberFocus() {
  const el = document.activeElement;
  if (el && el !== document.body && $('#app').contains(el)) focusTarget = focusSelector(el);
}

function restoreFocus() {
  const active = document.activeElement;
  if (!focusTarget || overlayOpen || (active && active !== document.body)) return;
  const fallback = focusTarget.includes('"choose"') ? '#side .opt' : null;
  const el = $(`#app ${focusTarget}`) || (fallback && $(fallback));
  if (!el) return;
  el.focus({ preventScroll: true });
  focusTarget = null;
}

// After a screen change focus goes to the new screen's heading, so keyboard and screen-reader users start at its top.
function focusScreen() {
  focusTarget = null;
  const heading = $('main section:not(.hidden) :is(h1, h2)');
  if (!heading) return;
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

function render() {
  rememberFocus();
  $('#s-intro').classList.toggle('hidden', screen !== 'intro');
  $('#s-identity').classList.toggle('hidden', screen !== 'identity');
  $('#s-career').classList.toggle('hidden', screen !== 'career');
  $('#s-summary').classList.toggle('hidden', screen !== 'summary');

  if (screen === 'intro') renderIntro();
  if (screen === 'identity') renderIdentity();
  if (screen === 'career') {
    setHtml($('#side'), sideHtml());
    setHtml($('#timeline'), timelineHtml());
    renderTabs();
    animateCounters();
    announce(careerAnnouncement());
    saveGame();
  }
  if (screen === 'summary') setHtml($('#s-summary'), summaryHtml());
  renderTempo();
  restoreFocus();
}

// Swap content only when the HTML really changed, to avoid rebuilding the DOM (and losing focus).
const renderedHtml = new WeakMap();

function setHtml(el, html) {
  if (renderedHtml.get(el) === html) return;
  el.innerHTML = html;
  renderedHtml.set(el, html);
}

function renderTempo() {
  document.querySelectorAll('#tempo button').forEach(b => b.setAttribute('aria-pressed', b.dataset.speed === speed));
}

// On a phone the player card and the career timeline sit in separate tabs.
let mobileTab = 'side';
let unseenRow = false;

function renderTabs() {
  if (S.freshRow && mobileTab === 'side') unseenRow = true;
  $('#board').dataset.tab = mobileTab;
  document.querySelectorAll('#tabs [data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === mobileTab));
  $('#tabs .dot').classList.toggle('on', unseenRow);
}

function resetShown() {
  shownOvr = null;
  shownClub = null;
  shownYears = null;
  shownBar = null;
  shownValues.clear();
}

const actions = {
  mode: key => { setup.mode = key; },
  toIdentity: () => { screen = 'identity'; },
  toIntro: () => { screen = 'intro'; },
  country: key => { setup.country = key; },
  pos: key => {
    if (setup.pos !== key) setup.arch = null;
    setup.pos = key;
  },
  arch: key => { setup.arch = key; },
  confirm: () => {
    resetShown();
    openRows.clear();
    newCareer();
    screen = 'career';
  },
  choose: (_, i) => choose(i),
  summary: () => {
    copyFallback = '';
    screen = 'summary';
  },
  restart: () => {
    S = null;
    clearSave();
    resetShown();
    openRows.clear();
    screen = 'intro';
  },
  continue: () => {
    S = loadGame();
    if (!S) return;
    resetShown();
    openRows.clear();
    S.simulating = false;
    screen = 'career';
  },
  copy: () => copyResult(),
};

let picking = false;

// Shift the trophy tooltip so it doesn't overflow the screen edge.
function placeTip(e) {
  const tile = e.target.closest?.('.trophy[data-tip]');
  if (!tile) return;
  const rect = tile.getBoundingClientRect();
  const half = (tile.dataset.tip.length * 7 + 22) / 2;
  // On desktop the side column scrolls on its own and would clip a tooltip at its edges.
  const box = tile.closest('#side')?.getBoundingClientRect() ?? { left: 0, right: window.innerWidth };
  const center = rect.left + rect.width / 2;
  const shift = Math.max(0, box.left + half + 8 - center) - Math.max(0, center + half + 8 - box.right);
  tile.style.setProperty('--shift', `${shift}px`);
}
document.addEventListener('mouseover', placeTip);
document.addEventListener('focusin', placeTip);

$('#tempo').addEventListener('click', e => {
  const btn = e.target.closest('[data-speed]');
  if (!btn) return;
  setSpeed(btn.dataset.speed);
  render();
});

function toggleRow(el) {
  const i = Number(el.dataset.row);
  if (openRows.has(i)) openRows.delete(i);
  else openRows.add(i);
  render();
}

$('#app').addEventListener('click', e => {
  const tab = e.target.closest('[data-tab]');
  if (tab && tab.closest('#tabs')) {
    mobileTab = tab.dataset.tab;
    if (mobileTab === 'timeline') unseenRow = false;
    render();
    return;
  }
  const rowEl = e.target.closest('[data-row]');
  if (rowEl) {
    toggleRow(rowEl);
    return;
  }
  const hand = e.target.closest('[data-hand]');
  if (hand) {
    setup.hand = hand.dataset.hand;
    render();
    return;
  }
  const btn = e.target.closest('[data-act]');
  if (!btn || btn.disabled || picking) return;
  if (btn.dataset.act === 'choose' && !reducedMotion && !overlayOpen) {
    picking = true;
    btn.classList.add('picked');
    btn.parentElement.querySelectorAll('.opt').forEach(o => o !== btn && o.classList.add('dim'));
    setTimeout(() => {
      picking = false;
      choose(Number(btn.dataset.i));
    }, pace(260));
    return;
  }
  const before = screen;
  actions[btn.dataset.act](btn.dataset.key, Number(btn.dataset.i));
  render();
  if (screen !== before) {
    window.scrollTo(0, 0);
    focusScreen();
  }
});

// Shortcuts: 1–9 pick an option, Space/Enter skips an animation, Esc leaves the negotiation.
document.addEventListener('keydown', e => {
  if (e.target.matches('input, textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
  const n = Number(e.key);
  const ov = $('#overlay');

  if (overlayOpen) {
    if (n >= 1) {
      const btn = ov.querySelectorAll('[data-clutch], [data-tier]')[n - 1];
      if (btn) { btn.click(); e.preventDefault(); }
      return;
    }
    if (e.key === 'Escape') {
      ov.querySelector('[data-ov=back]')?.click();
      return;
    }
    if (e.key === ' ' || e.key === 'Enter') {
      if (e.target.closest('#overlay button')) return;
      e.preventDefault();
      const skip = ov.querySelector('[data-ov=skip]');
      if (skip) skip.click();
      else if (ov.onclick) ov.onclick();
    }
    return;
  }

  if (screen === 'career' && n >= 1) {
    const btn = document.querySelectorAll('#side .options .opt')[n - 1];
    if (btn) { btn.click(); e.preventDefault(); }
    return;
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-row]')) {
    e.preventDefault();
    toggleRow(e.target);
  }
});

$('#f-name').addEventListener('input', e => { setup.name = e.target.value.replace(/[^\p{L} '-]/gu, ''); render(); });
$('#f-num').addEventListener('input', e => {
  e.target.value = e.target.value.replace(/\D/g, '');
  setup.number = e.target.value;
  render();
});
$('#f-country').addEventListener('input', e => { setup.search = e.target.value; render(); });

render();
