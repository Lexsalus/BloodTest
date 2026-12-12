// Okno „Wprowadź wyniki badań”: formularz, ocena wartości względem zakresów (js/data/normy.js) i opis.
// Wyniki nie są nigdzie wysyłane ani zapisywane – wszystko dzieje się w przeglądarce.
import { PARAMS, SOURCES, HGB_MMOL_TO_GDL, fmtNum as fmt, fmtRange } from '../data/normy.js';

const $ = (id) => document.getElementById(id);
const dlg = $('res'), form = $('resForm'), out = $('resOut');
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
    <span class="rfl">zakres z wydruku: <input name="${p.id}-lo" inputmode="decimal" autocomplete="off" placeholder="od" aria-label="${p.name} – dolna granica z wydruku">–<input name="${p.id}-hi" inputmode="decimal" autocomplete="off" placeholder="do" aria-label="${p.name} – górna granica z wydruku"></span>
  </label>`).join('');
$('resSrc').innerHTML = SOURCES.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('');

const sex = () => form.querySelector('input[name=sex]:checked').value;
const labMode = () => form.elements.lab.checked;
function showRanges() {
  for (const p of PARAMS) form.querySelector(`[data-r=${p.id}]`).textContent = `${labMode() ? 'typowo' : 'norma'} ${fmtRange(p.range[sex()])}`;
  $('resFields').classList.toggle('lab', labMode());
}
form.addEventListener('change', (e) => {
  if (e.target.name === 'sex' || e.target.name === 'lab') { showRanges(); if (out.innerHTML) evaluate(); }
});
showRanges();

// Liczba z pola (przecinek lub kropka) w jednostce oceny: HGB w mmol/l → g/dl, HCT jako ułamek (0,42) → %
function readNum(p, name) {
  const raw = form.elements[name].value.trim().replace(',', '.');
  if (!raw) return null;
  let v = Number(raw);
  if (!Number.isFinite(v) || v <= 0) return NaN;
  if (p.id === 'hgb' && form.elements['hgb-unit'].value === 'mmol/l') v *= HGB_MMOL_TO_GDL;
  if (p.id === 'hct' && v < 1) v *= 100;
  return v;
}
// Zakres do oceny: z wydruku (gdy włączony i wpisany w całości), inaczej typowy; NaN – zakres wpisany błędnie
function rangeFor(p) {
  if (labMode()) {
    const lo = readNum(p, p.id + '-lo'), hi = readNum(p, p.id + '-hi');
    if (lo !== null || hi !== null) return lo > 0 && hi > lo ? { r: [lo, hi], lab: true } : NaN;
  }
  return { r: p.range[sex()], lab: false };
}

// Wyświetlanie w jednostce, w której wpisano wynik (HGB w mmol/l pokazywana w mmol/l)
const mmol = (p) => p.id === 'hgb' && form.elements['hgb-unit'].value === 'mmol/l';
const shownUnit = (p) => (mmol(p) ? 'mmol/l' : p.unit);
const shown = (p, v) => (mmol(p) ? v / HGB_MMOL_TO_GDL : v);

function assess(p, v, [a, b]) {
  if (v >= a && v <= b) return { lvl: 'ok', txt: 'W zakresie referencyjnym.' };
  const low = v < a, sev = p.severe && (low ? v < p.severe[0] : v > p.severe[1]);
  const base = low ? p.low : p.high;
  return sev
    ? { lvl: 'bad', dir: low ? 'Znacznie obniżone' : 'Znacznie podwyższone', txt: `${low ? p.severeLow : p.severeHigh} ${base}` }
    : { lvl: 'warn', dir: low ? 'Poniżej normy' : 'Powyżej normy', txt: base };
}

function evaluate() {
  const rows = [], bad = [], badRange = [];
  for (const p of PARAMS) {
    const v = readNum(p, p.id);
    if (v === null) continue;
    if (Number.isNaN(v)) { bad.push(p.name); continue; }
    const rg = rangeFor(p);
    if (Number.isNaN(rg)) { badRange.push(p.name); continue; }
    rows.push({ p, v, rg, ...assess(p, v, rg.r) });
  }
  if (bad.length || badRange.length) {
    out.innerHTML = (bad.length ? `<p class="rerr">Nie rozpoznano wartości: ${bad.map(esc).join(', ')}. Wpisz dodatnią liczbę (np. 13,8).</p>` : '')
      + (badRange.length ? `<p class="rerr">Niepełny lub błędny zakres z wydruku: ${badRange.map(esc).join(', ')}. Wpisz obie granice (dolna mniejsza od górnej) albo zostaw oba pola puste.</p>` : '');
    return;
  }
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
          <div class="rh"><b>${esc(r.p.name)}</b><span class="rv">${fmt(shown(r.p, r.v))} ${shownUnit(r.p)}</span></div>
          <div class="rs">${r.lvl === 'ok' ? '' : `<em>${esc(r.dir)}</em> · `}norma ${fmtRange(r.rg.r.map((x) => shown(r.p, x)))} ${shownUnit(r.p)}${r.rg.lab ? ' (z wydruku)' : ''}</div>
          ${r.lvl === 'ok' ? '' : `<p>${esc(r.txt)}</p>`}
        </div>
      </li>`).join('')}</ul>
    <p class="rdis">To narzędzie poglądowe, a nie diagnoza. ${rows.some((r) => r.rg.lab) ? 'Tam, gdzie wpisano zakres z wydruku, ocena opiera się na nim; progi znacznego odchylenia są stałe.' : 'Zakresy referencyjne różnią się między laboratoriami – możesz wpisać zakresy ze swojego wydruku.'} Ocena dotyczy dorosłych; u dzieci i w ciąży obowiązują inne normy.</p>`;
  out.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

form.addEventListener('submit', (e) => { e.preventDefault(); evaluate(); });
form.addEventListener('reset', () => { out.innerHTML = ''; setTimeout(showRanges); });

// Otwieranie i zamykanie okna
const open = () => { dlg.hidden = false; form.elements[PARAMS[0].id].focus(); };
const close = () => { dlg.hidden = true; document.dispatchEvent(new Event('res-close')); $('resOpen').blur(); };
$('resOpen').addEventListener('click', open);
$('resClose').addEventListener('click', close);
dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !dlg.hidden) close(); });
