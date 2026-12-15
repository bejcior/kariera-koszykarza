// Rysunki trofeów do gabloty i powiadomień.

// ---------- Trofea: rysunki do gabloty ----------
// Każda nagroda ma własny rysunek 48×48. Gradienty są zdefiniowane raz w <svg id="trophy-defs">.

const TROPHY_ART = {
  // złota piłka nad obręczą z siatką na smukłej podstawie
  nba: `
    <path d="M19 31h10l-2.5 8h-5z" fill="url(#tGold)"/>
    <rect x="14" y="39" width="20" height="6" rx="1.5" fill="url(#tGoldDeep)"/>
    <rect x="18" y="41" width="12" height="2" rx=".5" fill="#fff3" />
    <path d="M15 23h18l-3.5 8h-11z" fill="url(#tGold)"/>
    <path d="M18.5 23l2 8M24 23v8M29.5 23l-2 8M16.6 27h14.8" stroke="#8a5a00" stroke-width=".8" opacity=".55" fill="none"/>
    <ellipse cx="24" cy="23" rx="9.5" ry="1.8" fill="none" stroke="url(#tGoldDeep)" stroke-width="1.8"/>
    <circle cx="24" cy="13.5" r="8" fill="url(#tGold)"/>
    <path d="M16 13.5h16M24 5.5v16M18.6 7.6q4 5.9 0 11.8M29.4 7.6q-4 5.9 0 11.8" stroke="#8a5a00" stroke-width=".9" fill="none"/>
    <ellipse cx="21" cy="9.6" rx="3" ry="1.5" fill="#fff" opacity=".55"/>`,

  // srebrny puchar z uszami na drewnianej podstawie – mistrzostwa krajowe
  cup: `
    <path d="M14 8h-3.5a4.5 4.5 0 0 0 4.5 8.5M34 8h3.5a4.5 4.5 0 0 1-4.5 8.5" fill="none" stroke="url(#tSilver)" stroke-width="2.4"/>
    <path d="M14 5h20v7a10 10 0 0 1-20 0z" fill="url(#tSilver)"/>
    <path d="M17.5 8v4a7 7 0 0 0 3 5.6" stroke="#fff" stroke-width="1.4" opacity=".7" fill="none"/>
    <path d="M21.5 21.5h5l1 8h-7z" fill="url(#tSilver)"/>
    <rect x="16" y="29.5" width="16" height="3.5" rx="1" fill="url(#tSilver)"/>
    <rect x="13" y="33" width="22" height="10" rx="1.5" fill="url(#tWood)"/>
    <rect x="18.5" y="36" width="11" height="4" rx=".6" fill="url(#tGold)"/>`,

  // wysoka srebrna waza z pomarańczową gwiazdą – Euroliga
  euro: `
    <path d="M15 4h18l-2 12q-1.2 6.6-7 7.4-5.8-.8-7-7.4z" fill="url(#tSilver)"/>
    <path d="M18 6.5l1.3 9" stroke="#fff" stroke-width="1.3" opacity=".7"/>
    <path d="M24 8.6l1.5 3.1 3.4.4-2.5 2.3.7 3.3L24 16l-3.1 1.7.7-3.3-2.5-2.3 3.4-.4z" fill="#f26a1b"/>
    <path d="M22 23.5h4v8h-4z" fill="url(#tSilver)"/>
    <path d="M17 31.5h14l2.5 5h-19z" fill="url(#tSilver)"/>
    <rect x="13" y="36.5" width="22" height="7" rx="1.5" fill="url(#tNavy)"/>
    <rect x="13" y="36.5" width="22" height="1.4" fill="#f26a1b"/>`,

  // złota piłka na schodkowej drewnianej podstawie – NCAA i szkoły
  ncaa: `
    <rect x="12" y="38" width="24" height="6" rx="1.2" fill="url(#tWood)"/>
    <rect x="15" y="32" width="18" height="6" rx="1" fill="url(#tWood)"/>
    <rect x="19.5" y="34" width="9" height="2.2" rx=".5" fill="url(#tGold)"/>
    <path d="M20 26h8l1.5 6h-11z" fill="url(#tGoldDeep)"/>
    <circle cx="24" cy="16" r="10" fill="url(#tGold)"/>
    <path d="M14 16h20M24 6v20M17.3 8.6q5 7.4 0 14.8M30.7 8.6q-5 7.4 0 14.8" stroke="#8a5a00" stroke-width="1" fill="none"/>
    <ellipse cx="20" cy="11" rx="3.4" ry="1.8" fill="#fff" opacity=".5"/>`,

  // złota korona na granatowym postumencie – MVP sezonu
  mvp: `
    <path d="M11 21l3-11 5.5 6.5L24 6l4.5 10.5L34 10l3 11z" fill="url(#tGold)"/>
    <circle cx="14" cy="9.6" r="1.6" fill="url(#tGold)"/><circle cx="24" cy="5.6" r="1.8" fill="url(#tGold)"/><circle cx="34" cy="9.6" r="1.6" fill="url(#tGold)"/>
    <circle cx="24" cy="16.5" r="1.8" fill="#e3263b"/><circle cx="17.5" cy="18" r="1.2" fill="#3a7bff"/><circle cx="30.5" cy="18" r="1.2" fill="#3a7bff"/>
    <rect x="11" y="21" width="26" height="3" rx="1" fill="url(#tGoldDeep)"/>
    <path d="M16 24h16l2 13H14z" fill="url(#tNavy)"/>
    <rect x="12" y="37" width="24" height="6" rx="1.5" fill="url(#tGoldDeep)"/>`,

  // złota piłka z obręczą na czarnej podstawie – MVP finałów
  fmvp: `
    <rect x="13" y="36" width="22" height="8" rx="1.5" fill="#1d1d22"/>
    <rect x="13" y="36" width="22" height="1.6" fill="url(#tGold)"/>
    <path d="M18 30h12l2 6H16z" fill="url(#tGoldDeep)"/>
    <circle cx="24" cy="18" r="11" fill="url(#tGold)"/>
    <path d="M13 18h22M24 7v22M16.7 10.4q5.5 7.6 0 15.2M31.3 10.4q-5.5 7.6 0 15.2" stroke="#8a5a00" stroke-width="1" fill="none"/>
    <circle cx="24" cy="18" r="13.5" fill="none" stroke="url(#tGold)" stroke-width="1.2" stroke-dasharray="2 2.4"/>
    <ellipse cx="20" cy="12.5" rx="3.6" ry="2" fill="#fff" opacity=".5"/>`,

  // niebiesko-srebrna gwiazda na kolumnie – Mecz Gwiazd
  allstar: `
    <path d="M24 3l5.3 10.8 11.9 1.7-8.6 8.4 2 11.8L24 30.1l-10.6 5.6 2-11.8-8.6-8.4 11.9-1.7z" fill="url(#tBlue)"/>
    <path d="M24 9l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L24 23.5" fill="#fff" opacity=".35"/>
    <rect x="21.5" y="31" width="5" height="6" fill="url(#tSilver)"/>
    <rect x="14" y="37" width="20" height="7" rx="1.5" fill="url(#tNavy)"/>`,

  // drewniana tablica z pięcioma gwiazdkami – piątka sezonu
  five: `
    <path d="M10 6h28v26l-14 10-14-10z" fill="url(#tWood)"/>
    <path d="M13 9h22v21.5L24 38.5 13 30.5z" fill="url(#tNavy)"/>
    <g fill="url(#tGold)">
      <path d="M18 13l1.1 2.2 2.4.3-1.8 1.7.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.7 2.4-.3z"/>
      <path d="M30 13l1.1 2.2 2.4.3-1.8 1.7.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.7 2.4-.3z"/>
      <path d="M24 17l1.1 2.2 2.4.3-1.8 1.7.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.7 2.4-.3z"/>
      <path d="M19.5 23.5l1.1 2.2 2.4.3-1.8 1.7.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.7 2.4-.3z"/>
      <path d="M28.5 23.5l1.1 2.2 2.4.3-1.8 1.7.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.7 2.4-.3z"/>
    </g>`,

  // niebieski medalion ze złotą błyskawicą – debiutant roku
  rookie: `
    <rect x="21.5" y="30" width="5" height="7" fill="url(#tSilver)"/>
    <rect x="14" y="37" width="20" height="7" rx="1.5" fill="url(#tNavy)"/>
    <circle cx="24" cy="17" r="14" fill="url(#tSilver)"/>
    <circle cx="24" cy="17" r="11.5" fill="url(#tBlue)"/>
    <path d="M26.5 6.5L17 19h6l-2 10 9.5-13h-6z" fill="url(#tGold)"/>`,

  // złota piłka w płomieniach – król strzelców
  scorer: `
    <path d="M24 2c2 4 9 6 9 14 0 2-.4 3.6-1 5 1.6-1 2.6-3 3-5 2.5 4 1.5 11-3 14H16c-4.5-3-5.5-10-3-14 .4 2 1.4 4 3 5-.6-1.4-1-3-1-5 0-5 5-6 7-9 .6 2 1 3.4 2 4.5.6-3.6.2-6.6 0-9.5z" fill="url(#tFlame)"/>
    <circle cx="24" cy="21" r="8" fill="url(#tGold)"/>
    <path d="M16 21h16M24 13v16M18.6 15q4 6 0 12M29.4 15q-4 6 0 12" stroke="#8a5a00" stroke-width=".9" fill="none"/>
    <path d="M19 30h10l1.5 6h-13z" fill="url(#tGoldDeep)"/>
    <rect x="13" y="36" width="22" height="8" rx="1.5" fill="#1d1d22"/>`,

  // srebrna tarcza z niebieskim środkiem – obrońca roku
  defense: `
    <path d="M24 3l15 5v10c0 10-6.4 17.4-15 20-8.6-2.6-15-10-15-20V8z" fill="url(#tSilver)"/>
    <path d="M24 7l11 3.6V18c0 7.6-4.6 13.2-11 15.4-6.4-2.2-11-7.8-11-15.4v-7.4z" fill="url(#tBlue)"/>
    <path d="M17.5 19l4.5 4.5 8.5-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="15" y="40" width="18" height="5" rx="1.5" fill="url(#tNavy)"/>`,

  // turkusowy medalion z łukiem podania – lider asyst
  assist: `
    <rect x="21.5" y="30" width="5" height="7" fill="url(#tSilver)"/>
    <rect x="14" y="37" width="20" height="7" rx="1.5" fill="url(#tNavy)"/>
    <circle cx="24" cy="17" r="14" fill="url(#tGold)"/>
    <circle cx="24" cy="17" r="11.5" fill="url(#tTeal)"/>
    <path d="M15.5 23c2.5-7 7.5-10.5 14-10.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="3 2.6"/>
    <path d="M27.5 8.5l5.5 4-5.5 4z" fill="#fff"/>
    <circle cx="15.5" cy="23.5" r="2.6" fill="#f26a1b"/>`,

  // zielony medalion ze strzałką zbiórki – lider zbiórek
  rebound: `
    <rect x="21.5" y="30" width="5" height="7" fill="url(#tSilver)"/>
    <rect x="14" y="37" width="20" height="7" rx="1.5" fill="url(#tNavy)"/>
    <circle cx="24" cy="17" r="14" fill="url(#tGold)"/>
    <circle cx="24" cy="17" r="11.5" fill="url(#tGreen)"/>
    <path d="M24 9.5a7.5 7.5 0 1 0 7.5 7.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M28 6.5l4.5 3.2-4.5 3.2z" fill="#fff" transform="rotate(10 30 9.7)"/>
    <circle cx="24" cy="17" r="2.6" fill="#f26a1b"/>`,

  // medal na wstążce; kolor krążka podmieniany na złoty, srebrny albo brązowy
  medal: `
    <path d="M12 2h8l6 16h-8z" fill="#c8102e"/>
    <path d="M36 2h-8l-6 16h8z" fill="#1d4ed8"/>
    <path d="M16 2h4l4.5 12" fill="none" stroke="#fff" stroke-width="1.4" opacity=".6"/>
    <circle cx="24" cy="30" r="13" fill="url(#METAL)"/>
    <circle cx="24" cy="30" r="9.5" fill="none" stroke="#0004" stroke-width="1.2"/>
    <path d="M24 23.5l2 4.1 4.5.6-3.3 3.1.8 4.5-4-2.2-4 2.2.8-4.5-3.3-3.1 4.5-.6z" fill="#fff" opacity=".55"/>`,

  // fioletowa odznaka-sześciokąt z napisem – kamień milowy (LABEL podmieniany na skrót)
  mile: `
    <path d="M24 2l18 10v24L24 46 6 36V12z" fill="url(#tPurple)"/>
    <path d="M24 6.5l14 7.8v19.4L24 41.5 10 33.7V14.3z" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/>
    <path d="M19 9.5l5-2.5 5 2.5" fill="none" stroke="url(#tGold)" stroke-width="1.6" stroke-linecap="round"/>
    <text x="24" y="28.5" text-anchor="middle" font-family="Archivo Black,Impact,sans-serif" font-size="SIZE" fill="url(#tGold)">LABEL</text>
    <path d="M17 35h14" stroke="url(#tGold)" stroke-width="1.6" stroke-linecap="round"/>`,
};

function trophyArtName(title, kind) {
  if (kind === 'nat') return 'medal';
  if (kind === 'mile') return 'mile';
  if (title === 'Mistrzostwo NBA') return 'nba';
  if (title === 'Euroliga') return 'euro';
  if (title === 'Mistrzostwo NCAA' || title === 'Mistrzostwo szkół średnich') return 'ncaa';
  if (kind === 'club') return 'cup';
  if (title.startsWith('MVP finałów')) return 'fmvp';
  if (title.startsWith('MVP')) return 'mvp';
  if (title.startsWith('All-Star')) return 'allstar';
  if (title.startsWith('Piątka')) return 'five';
  if (title.startsWith('Debiutant')) return 'rookie';
  if (title.startsWith('Król strzelców')) return 'scorer';
  if (title.startsWith('Obrońca')) return 'defense';
  if (title.startsWith('Lider asyst')) return 'assist';
  if (title.startsWith('Lider zbiórek')) return 'rebound';
  return 'cup';
}

function medalColor(title) {
  if (title.startsWith('Złoto')) return 'gold';
  if (title.startsWith('Srebro')) return 'silver';
  if (title.startsWith('Brąz')) return 'bronze';
  return '';
}

function trophySvg(title, kind, size = 40) {
  const metal = { gold: 'tGold', silver: 'tSilver', bronze: 'tBronze' }[medalColor(title)] || 'tGold';
  let art = TROPHY_ART[trophyArtName(title, kind)].replace('METAL', metal);
  if (kind === 'mile') {
    const label = MILESTONES.find(m => m.title === title)?.badge || '★';
    const fontSize = label.length <= 2 ? 15 : label.length === 3 ? 12 : label.length === 4 ? 10 : 8;
    art = art.replace('LABEL', esc(label)).replace('SIZE', fontSize);
  }
  return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true">${art}</svg>`;
}

// Kafelek w gablocie: sam rysunek, nazwa w dymku po najechaniu (albo po dotknięciu na telefonie).
// mini = mały kafelek w wąskim wierszu tabeli; tam dymek przeglądarki, bo własny zostałby przycięty
function trophyTile(title, kind, count = 1, { size = 40, fresh = false, mini = false } = {}) {
  const tip = count > 1 ? `${title} ×${count}` : title;
  const tipAttr = mini ? `title="${esc(tip)}"` : `data-tip="${esc(tip)}"`;
  return `<span class="trophy ${fresh ? 'fresh' : ''} ${mini ? 'small' : ''}" tabindex="0" role="img" aria-label="${esc(tip)}" ${tipAttr}>
    ${trophySvg(title, kind, size)}${count > 1 ? `<b class="cnt">×${count}</b>` : ''}
  </span>`;
}

function trophiesHtml(list, size = 40) {
  const counts = new Map();
  for (const t of list) {
    const key = t.kind + '|' + t.title;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return [...counts].map(([key, n]) => {
    const [kind, title] = key.split('|');
    return trophyTile(title, kind, n, { size, fresh: S.freshCups.includes(key) });
  }).join('');
}
