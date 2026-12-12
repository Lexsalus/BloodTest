// Okno „Wprowadź wyniki badań”: formularz, ocena wartości względem zakresów (js/data/normy.js) i opis.
// Wyniki nie są nigdzie wysyłane ani zapisywane – wszystko dzieje się w przeglądarce.
import { PARAMS, SOURCES, HGB_MMOL_TO_GDL } from '../data/normy.js';

const $ = (id) => document.getElementById(id);
const dlg = $('res'), form = $('resForm'), out = $('resOut');
const fmt = (v) => (Math.round(v * 100) / 100).toString().replace('.', ',');
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ICON = {
  ok: '<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
  warn: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 2.5 22.5 21h-21z" fill="currentColor"/><path d="M12 9v6M12 17.6v.4" stroke="#1a1200" stroke-width="2.4" stroke-linecap="round"/></svg>',
  bad: '<svg viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="10.5" fill="currentColor"/><path d="M12 6.5v7.5M12 17v.4" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>',
};

// Pola formularza
$('resFields').innerHTML = PARAMS.map((p) => `
  <label class="rfi" for="r-${p.id}">
    <span class="rfn">${p.name}</span>
    <span class="rfv"><input id="r-${p.id}" name="${p.id}" inputmode="decimal" autocomplete="off" placeholder="—">
    ${p.units ? `<select name="${p.id}-unit" aria-label="Jednostka">${p.units.map((u) => `<option>${u}</option>`).join('')}</select>` : `<span class="rfu">${p.unit}</span>`}</span>
    <span class="rfr" data-r="${p.id}"></span>
  </label>`).join('');
$('resSrc').innerHTML = SOURCES.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('');

const sex = () => form.querySelector('input[name=sex]:checked').value;
function showRanges() {
  for (const p of PARAMS) { const [a, b] = p.range[sex()]; form.querySelector(`[data-r=${p.id}]`).textContent = `norma ${fmt(a)}–${fmt(b)}`; }
}
form.addEventListener('change', (e) => { if (e.target.name === 'sex') { showRanges(); if (out.innerHTML) evaluate(); } });
showRanges();

// Liczba z pola (przecinek lub kropka); hematokryt podany jako ułamek (0,42) przeliczany na %
function readValue(p) {
  const raw = form.elements[p.id].value.trim().replace(',', '.');
  if (!raw) return null;
  let v = Number(raw);
  if (!Number.isFinite(v) || v <= 0) return NaN;
  if (p.id === 'hgb' && form.elements['hgb-unit'].value === 'mmol/l') v *= HGB_MMOL_TO_GDL;
  if (p.id === 'hct' && v < 1) v *= 100;
  return v;
}

function assess(p, v) {
  const [a, b] = p.range[sex()];
  if (v >= a && v <= b) return { lvl: 'ok', txt: 'W zakresie referencyjnym.' };
  const low = v < a, sev = p.severe && (low ? v < p.severe[0] : v > p.severe[1]);
  const base = low ? p.low : p.high;
  return sev
    ? { lvl: 'bad', dir: low ? 'Znacznie obniżone' : 'Znacznie podwyższone', txt: `${low ? p.severeLow : p.severeHigh} ${base}` }
    : { lvl: 'warn', dir: low ? 'Poniżej normy' : 'Powyżej normy', txt: base };
}

function evaluate() {
  const rows = [], bad = [];
  for (const p of PARAMS) {
    const v = readValue(p);
    if (v === null) continue;
    if (Number.isNaN(v)) { bad.push(p.name); continue; }
    rows.push({ p, v, ...assess(p, v) });
  }
  if (bad.length) { out.innerHTML = `<p class="rerr">Nie rozpoznano wartości: ${bad.map(esc).join(', ')}. Wpisz dodatnią liczbę (np. 13,8).</p>`; return; }
  if (!rows.length) { out.innerHTML = '<p class="rerr">Wpisz co najmniej jedną wartość.</p>'; return; }

  const worst = rows.some((r) => r.lvl === 'bad') ? 'bad' : rows.some((r) => r.lvl === 'warn') ? 'warn' : 'ok';
  const SUM = {
    ok: ['Wszystkie wpisane wyniki mieszczą się w typowych zakresach referencyjnych.',
      'Mimo to wynik należy skonsultować z lekarzem – prawidłowa morfologia nie wyklucza choroby, a ocena zależy od objawów, wieku, przyjmowanych leków i historii zdrowia.'],
    warn: ['Część wyników jest poza typowym zakresem.',
      'Skonsultuj wyniki z lekarzem. Niewielkie odchylenia zdarzają się też u osób zdrowych, a błędy laboratoryjne nie są rzadkie – lekarz może zalecić powtórzenie badania.'],
    bad: ['Co najmniej jeden wynik znacznie odbiega od normy.',
      'Skontaktuj się z lekarzem jak najszybciej. Jeśli masz nasilone objawy – np. duszność, omdlenia, krwawienia, wysoką gorączkę – zadzwoń pod numer alarmowy 112.'],
  }[worst];

  out.innerHTML = `
    <div class="rsum lv-${worst}"><span class="ri">${ICON[worst]}</span><div><b>${SUM[0]}</b><p>${SUM[1]}</p></div></div>
    <ul class="rlist">${rows.map((r) => `
      <li class="lv-${r.lvl}">
        <span class="ri" title="${r.lvl === 'ok' ? 'W normie' : esc(r.dir)}">${ICON[r.lvl]}</span>
        <div class="rt">
          <div class="rh"><b>${esc(r.p.name)}</b><span class="rv">${fmt(r.v)} ${r.p.unit}</span></div>
          <div class="rs">${r.lvl === 'ok' ? '' : `<em>${esc(r.dir)}</em> · `}norma ${fmt(r.p.range[sex()][0])}–${fmt(r.p.range[sex()][1])} ${r.p.unit}</div>
          ${r.lvl === 'ok' ? '' : `<p>${esc(r.txt)}</p>`}
        </div>
      </li>`).join('')}</ul>
    <p class="rdis">To narzędzie poglądowe, a nie diagnoza. Zakresy referencyjne różnią się między laboratoriami – porównaj wynik z zakresem na swoim wydruku. Ocena dotyczy dorosłych; u dzieci i w ciąży obowiązują inne normy.</p>`;
  out.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

form.addEventListener('submit', (e) => { e.preventDefault(); evaluate(); });
form.addEventListener('reset', () => { out.innerHTML = ''; setTimeout(showRanges); });

// Otwieranie i zamykanie okna
const open = () => { dlg.hidden = false; form.elements[PARAMS[0].id].focus(); };
const close = () => { dlg.hidden = true; $('resOpen').focus(); };
$('resOpen').addEventListener('click', open);
$('resClose').addEventListener('click', close);
dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !dlg.hidden) close(); });
