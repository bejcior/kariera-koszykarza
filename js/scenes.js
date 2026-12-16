// Full-screen scenes: final play, negotiation, roll bar, draft, announcements.

// ---------- Deciding play in a final ----------

// Last-play chance comes from OVR: 50 OVR ≈ 20%, 70 ≈ 44%, 85 ≈ 62%, 95 ≈ 74%.
// Play difficulty and the play-style bonus are added on top.
function clutchFromOvr(ovr) {
  return clamp(.2 + (ovr - 50) * .012, .1, .8);
}

function clutchOptions() {
  const fromOvr = clutchFromOvr(S.ovr);
  const bonus = style().clutch;
  const actions = [
    { key: 'three', label: 'Rzut za trzy',      hint: 'Trudny rzut, ale daje zwycięstwo', win: 'Trójka z syreną!',      difficulty: -.04 },
    { key: 'drive', label: 'Wejście pod kosz',  hint: 'Walka z blokującym środkowym',     win: 'Wsad na zwycięstwo!',   difficulty: .02 },
    { key: 'pass',  label: 'Podanie do kolegi', hint: 'Ufasz wolnemu zawodnikowi',        win: 'Asysta na mistrzostwo!', difficulty: 0 },
  ];
  return actions.map(a => {
    const styleBonus = bonus[a.key] || 0;
    return { ...a, base: fromOvr + a.difficulty, styleBonus, p: clamp(fromOvr + a.difficulty + styleBonus, .08, .9) };
  });
}

function showClutch(final, done) {
  const club = clubByName(final.club);
  const year = FIRST_YEAR + final.age - START_AGE;
  const us = randInt(88, 112);
  const options = clutchOptions();

  const el = openOverlay(`
    <div class="ov-kicker">Finał · ${esc(final.title)} · ${year}/${String(year + 1).slice(2)}</div>
    <div class="scoreboard">
      <div>${badge(club)}<b>${us}</b></div>
      <span class="clock">0:03</span>
      <div><b>${us + 1}</b><span class="badge rival">RYW</span></div>
    </div>
    <h2 class="ov-title">Piłka w twoich rękach</h2>
    <p class="ov-sad">Ostatnia akcja meczu o mistrzostwo. Przegrywacie jednym punktem. Co robisz?</p>
    <p class="clutch-ovr">Szanse z twojego OVR <b>${Math.round(S.ovr)}</b> + premia stylu „${esc(style().name)}”</p>
    <div class="clutch">${options.map((o, i) => `
      <button class="opt" data-clutch="${i}" style="--i:${i}">${kbd(i)}
        <strong>${o.label}</strong><small>${o.hint}</small>
        <span class="calc">OVR ${Math.round(o.base * 100)}%${o.styleBonus ? ` <em>+${Math.round(o.styleBonus * 100)}% styl</em>` : ''}</span>
        <span class="outcome up"><span>Szansa</span><span>${Math.round(o.p * 100)}%</span></span>
      </button>`).join('')}
    </div>`);

  el.querySelectorAll('[data-clutch]').forEach(button => {
    button.onclick = () => {
      const o = options[Number(button.dataset.clutch)];
      const roll = Math.random();
      const won = roll < o.p;
      if (won) {
        award(final.title, 'club', { age: final.age, club: final.club });
        final.row.cups += 1;
        if (chance(.75)) award(`MVP finałów ${final.league}`, 'ind', { age: final.age, club: final.club });
        changeOvr(1);
        checkMilestones();
      }
      S.note = won ? `${o.win} ${final.title}!` : `Pudło w ostatniej akcji – przegrany finał (${final.title}).`;
      const outcomes = [
        { p: o.p, label: o.win, tone: 'up' },
        { p: 1 - o.p, label: 'Pudło. Rywale świętują.', tone: 'down' },
      ];
      showRoll({ title: `Finał · ${final.title}`, label: o.label, outcomes, roll }, () => {
        if (won) showTrophyReveal({ title: final.title, kind: 'club', club, line: `${o.win} ${club.name} wygrywa finał.` }, done);
        else done();
      });
    };
  });
}

// ---------- Contract negotiation ----------

function showNegotiation(opt, index) {
  const club = clubByName(opt.club);
  const base = opt.contract;
  const rel = S.ovr - club.level;
  const tiers = [
    { label: 'Przyjmuję ofertę', mult: 1, extra: 0, p: 1 },
    { label: 'Żądam +25%', mult: 1.25, extra: 0, p: clamp(.65 + rel * .02, .3, .9) },
    { label: 'Żądam +50% i dłuższej umowy', mult: 1.5, extra: 1, p: clamp(.38 + rel * .02, .15, .75) },
  ].map(t => ({ ...t, contract: { years: Math.min(5, base.years + t.extra), salary: Math.round(base.salary * t.mult / 1000) * 1000 } }));

  const el = openOverlay(`
    <div class="ov-kicker">Negocjacje kontraktu</div>
    <div class="nego-club">${badge(club)}<div><b>${esc(club.name)}</b><span>${LEAGUES[club.league].name}</span></div></div>
    <h2 class="ov-title">Oferta: ${contractLabel(base)}</h2>
    <p class="ov-sad">Im więcej żądasz, tym większe ryzyko, że klub wycofa ofertę.</p>
    <div class="clutch">${tiers.map((t, i) => `
      <button class="opt" data-tier="${i}" style="--i:${i}">${kbd(i)}
        <strong>${t.label}</strong><span class="deal">${contractLabel(t.contract)}</span>
        <span class="outcome ${t.p === 1 ? 'same' : 'up'}"><span>${t.p === 1 ? 'Pewne' : 'Szansa'}</span><span>${Math.round(t.p * 100)}%</span></span>
      </button>`).join('')}
    </div>
    <button class="btn ghost" data-ov="back">Wróć do ofert</button>`);

  // the cards stay on screen, so they lose the highlight of the pick
  el.querySelector('[data-ov=back]').onclick = () => closeOverlay(() =>
    document.querySelectorAll('#side .opt').forEach(o => o.classList.remove('picked', 'dim')));
  el.querySelectorAll('[data-tier]').forEach(button => {
    button.onclick = () => {
      const t = tiers[Number(button.dataset.tier)];
      S.note = '';
      if (t.p === 1) {
        closeOverlay(() => {
          signClub(opt, t.contract);
          simulateBlock();
        });
        return;
      }
      const roll = Math.random();
      const agreed = roll < t.p;
      const outcomes = [
        { p: t.p, label: `Podpisane: ${money(t.contract.salary)}/sezon`, tone: 'up' },
        { p: 1 - t.p, label: `${club.name} wycofuje ofertę`, tone: 'down' },
      ];
      showRoll({ title: 'Negocjacje kontraktu', label: t.label, outcomes, roll }, () => {
        if (agreed) {
          signClub(opt, t.contract);
          S.note += `${S.note ? ' · ' : ''}Wynegocjowano ${contractLabel(t.contract)}`;
          simulateBlock();
          return;
        }
        S.decision.options.splice(index, 1);
        S.note = `${club.name} wycofał ofertę po twoich żądaniach.`;
        if (!S.decision.options.some(o => o.type === 'club')) S.decision = S.club ? contractDecision() : youthDecision();
        render();
      });
    };
  });
}

// ---------- Animations: draft ceremony and announcements ----------

const SIM_DELAY = 1100;
let overlayOpen = false;
let overlayTimers = [];

function wait(ms) {
  return new Promise(resolve => overlayTimers.push(setTimeout(resolve, reducedMotion ? 0 : pace(ms))));
}

// Scenes chain into each other (final → roll bar → trophy), so the control to return to
// is captured only when the first one opens.
let overlayReturn = null;

function openOverlay(html) {
  if (!overlayOpen) {
    rememberFocus();
    overlayReturn = focusTarget;
  }
  overlayOpen = true;
  const el = $('#overlay');
  el.onclick = null;
  el.innerHTML = `<div class="ov-box" tabindex="-1">${html}</div>`;
  el.classList.remove('hidden', 'closing');
  // the page under the scene can't be reached with Tab or by a screen reader
  $('.top').inert = true;
  $('main').inert = true;
  focusOverlay(el);
  return el;
}

// Points the dialog's name at its heading and puts focus on its first button (or the box itself).
function focusOverlay(el) {
  const title = el.querySelector('.ov-title');
  if (title) {
    title.id = title.id || 'ov-heading';
    el.setAttribute('aria-labelledby', title.id);
  }
  (el.querySelector('.ov-box button') || el.querySelector('.ov-box')).focus({ preventScroll: true });
}

function closeOverlay(done) {
  const el = $('#overlay');
  if (!overlayOpen || el.classList.contains('closing')) return;
  overlayTimers.forEach(clearTimeout);
  overlayTimers = [];
  el.classList.add('closing');
  setTimeout(() => {
    el.classList.add('hidden');
    el.innerHTML = '';
    overlayOpen = false;
    $('.top').inert = false;
    $('main').inert = false;
    focusTarget = overlayReturn;
    if (done) done();
    restoreFocus();
  }, reducedMotion ? 0 : 280);
}

// The screen closes itself after `ms`; a click anywhere closes it at once.
// A thin bar at the bottom shows the time left.
function autoClose(el, ms, done) {
  const time = reducedMotion ? 800 : pace(ms);
  el.querySelector('.ov-box').insertAdjacentHTML('beforeend', `<div class="auto-bar"><b style="animation-duration:${time}ms"></b></div>`);
  overlayTimers.push(setTimeout(() => closeOverlay(done), time));
  el.onclick = () => {
    el.onclick = null;
    closeOverlay(done);
  };
}

function confetti(colors) {
  return Array.from({ length: 36 }, (_, i) => {
    const left = Math.round(Math.random() * 100);
    const delay = (Math.random() * .5).toFixed(2);
    const dur = (1.4 + Math.random()).toFixed(2);
    return `<i style="left:${left}%;background:${colors[i % colors.length]};animation-delay:${delay}s;animation-duration:${dur}s"></i>`;
  }).join('');
}

function revealCard({ kicker, heading, club, line }) {
  return `
    <div class="confetti">${confetti([club.c1, club.c2, '#f26a1b', '#ffffff'])}</div>
    <div class="ov-kicker">${esc(kicker)}</div>
    <h2 class="ov-title">${esc(heading)}</h2>
    <div class="reveal" style="--c1:${club.c1};--c2:${club.c2};color:${readableOn(club.c1)}">
      <div class="reveal-badge">${badge(club)}</div>
      <strong>${esc(club.name)}</strong>
      <span>${LEAGUES[club.league].name}</span>
      <em>${esc(line)}</em>
    </div>`;
}

function showTrophyReveal({ title, kind, club, line }, done) {
  const el = openOverlay(`
    <div class="confetti">${confetti(['#ffd34d', '#fff1a8', club.c1, club.c2, '#f26a1b'])}</div>
    <div class="ov-kicker">Mistrzostwo!</div>
    <div class="trophy-stage">
      <div class="rays"></div>
      <div class="glow"></div>
      <div class="big-trophy">${trophySvg(title, kind, 170)}</div>
      <div class="shine"></div>
    </div>
    <h2 class="ov-title champ">${esc(title)}</h2>
    <p class="ov-sad">${esc(line)}</p>`);
  autoClose(el, 2800, done);
}

function showReveal(data, done) {
  const el = openOverlay(revealCard(data));
  autoClose(el, 2200, done);
}

// Field widths equal the chances. The pointer bounces off the edges,
// slows down and stops at the pre-drawn spot.
function showRoll({ title, label, outcomes, roll }, done) {
  const segments = outcomes.map((o, i) => {
    return `<div class="seg-part ${toneOf(o)}" data-seg="${i}" style="flex:${o.p}">
      <b>${Math.round(o.p * 100)}%</b><span>${esc(o.label)}</span></div>`;
  }).join('');

  let edge = 0;
  const bounds = outcomes.map(o => [edge, edge += o.p]);
  const winner = bounds.findIndex(([from, to], i) => roll < to || i === bounds.length - 1);

  const el = openOverlay(`
    <div class="ov-kicker">${esc(title)}</div>
    <h2 class="ov-title">${esc(label)}</h2>
    <div class="roll">
      <div class="roll-bar">${segments}</div>
      <div class="roll-pin" id="roll-pin"></div>
    </div>
    <div class="roll-result" id="roll-result">Losowanie…</div>
    <button class="btn ghost" data-ov="skip">Pomiń</button>`);

  const pin = $('#roll-pin');
  const parts = [...el.querySelectorAll('.seg-part')];
  const duration = reducedMotion ? 0 : pace(1000);
  const travel = 2 + roll;                      // one full round trip, then travel to the result
  const start = performance.now();
  let frame = 0;
  let stopped = false;

  const place = x => {
    pin.style.left = `${x * 100}%`;
    const over = bounds.findIndex(([from, to]) => x >= from && x < to);
    parts.forEach((p, i) => p.classList.toggle('hot', i === over));
  };

  const finish = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    place(roll);
    parts.forEach((p, i) => p.classList.toggle('win', i === winner));
    const o = outcomes[winner];
    const result = $('#roll-result');
    result.textContent = o.label;
    result.className = `roll-result done ${toneOf(o)}`;
    el.querySelector('[data-ov=skip]').remove();
    focusOverlay(el);
    autoClose(el, 1100, done);
  };

  const step = now => {
    const t = Math.min(1, (now - start) / (duration || 1));
    const eased = 1 - Math.pow(1 - t, 3.2);
    const d = eased * travel;
    const lap = d % 2;
    place(lap < 1 ? lap : 2 - lap);
    if (t < 1) frame = requestAnimationFrame(step);
    else finish();
  };

  el.querySelector('[data-ov=skip]').onclick = e => {
    e.stopPropagation();
    finish();
  };
  frame = requestAnimationFrame(step);
}

function toastHtml(item) {
  if (item.kind === 'info') return `<div class="toast info"><span class="t-icon">✓</span><div><b>${esc(item.title)}</b></div></div>`;
  const year = FIRST_YEAR + item.age - START_AGE;
  const season = `Sezon ${year}/${String(year + 1).slice(2)}`;
  if (item.kind === 'mile') {
    return `<div class="toast mile"><span class="t-icon">${trophySvg(item.title, 'mile', 40)}</span><div><small>Kamień milowy</small><b>${esc(item.title)}</b><small>${season}</small></div></div>`;
  }
  if (item.kind === 'boost' || item.kind === 'drop') {
    const arrow = item.kind === 'boost' ? '▲' : '▼';
    return `<div class="toast ${item.kind}"><span class="t-icon">${arrow}</span><div><b>${esc(item.title)}</b><small>${season}</small></div></div>`;
  }
  const heading = item.kind === 'nat' ? 'Medal z reprezentacją' : item.kind === 'ind' ? 'Nagroda indywidualna' : 'Trofeum zdobyte!';
  return `<div class="toast ${item.kind} ${medalColor(item.title)}">
    <span class="t-icon">${trophySvg(item.title, item.kind, 42)}</span>
    <div><small>${heading}</small><b>${esc(item.title)}</b><small>${season}</small></div>
  </div>`;
}

function showToasts(items) {
  const box = $('#toasts');
  items.forEach((item, i) => {
    setTimeout(() => {
      box.insertAdjacentHTML('beforeend', toastHtml(item));
      const el = box.lastElementChild;
      setTimeout(() => el.classList.add('out'), reducedMotion ? 2500 : 3400);
      setTimeout(() => el.remove(), reducedMotion ? 2600 : 3900);
    }, i * (reducedMotion ? 0 : pace(450)));
  });
}

async function showDraft(result, done) {
  const last = result.pick || DRAFT_PICKS;
  const el = openOverlay(`
    <div class="ov-kicker">Draft NBA ${result.year}</div>
    <h2 class="ov-title" id="ov-title">Komisarz podchodzi do mównicy…</h2>
    <div class="ticker" id="ticker"></div>
    <div class="ov-progress"><b id="ov-bar"></b></div>
    <button class="btn ghost" data-ov="skip">Pomiń</button>`);

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    overlayTimers.forEach(clearTimeout);
    overlayTimers = [];
    if (result.pick) {
      el.querySelector('.ov-box').innerHTML = revealCard({
        kicker: `Draft NBA ${result.year} · wybór nr ${result.pick}`,
        heading: `${result.team.name} wybiera ${S.name}!`,
        club: result.team,
        line: result.line,
      });
    } else {
      el.querySelector('.ov-box').innerHTML = `
        <div class="ov-kicker">Draft NBA ${result.year}</div>
        <h2 class="ov-title">Draft dobiegł końca</h2>
        <p class="ov-sad">Padło ${DRAFT_PICKS} nazwisk, ale nie twoje. Wracasz do gry i możesz spróbować za rok.</p>`;
    }
    focusOverlay(el);
    autoClose(el, result.pick ? 2600 : 2200, done);
  };
  el.querySelector('[data-ov=skip]').onclick = e => {
    e.stopPropagation();
    finish();
  };

  await wait(600);
  const ticker = $('#ticker');
  const bar = $('#ov-bar');
  const tick = Math.max(22, Math.min(160, 1800 / last));
  for (let n = 1; n < last && !finished; n++) {
    const team = result.order[(n - 1) % result.order.length];
    ticker.innerHTML = `<div class="tick">${badge(team)}<span>Wybór nr ${n}</span><b>${esc(team.name)}</b></div>`;
    bar.style.width = `${(n / last) * 100}%`;
    await wait(tick);
  }
  if (finished) return;
  if (result.pick) {
    $('#ov-title').textContent = `Z wyborem numer ${result.pick}…`;
    ticker.innerHTML = '';
    bar.style.width = '100%';
    await wait(800);
  }
  finish();
}
