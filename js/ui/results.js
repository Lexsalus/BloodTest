// Okno „Wprowadź wyniki badań”: formularz, ocena wartości względem zakresów (js/data/normy.js) i opis.
// Wyniki nie są nigdzie wysyłane ani zapisywane – wszystko dzieje się w przeglądarce.
import { PARAMS, PATTERNS, SOURCES, HGB_MMOL_TO_GDL, fmtNum as fmt, fmtRange } from '../data/normy.js';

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
// Wyświetlanie w jednostce, w której wpisano wynik (HGB w mmol/l pokazywana w mmol/l)
const mmol = (p) => p.id === 'hgb' && form.elements['hgb-unit'].value === 'mmol/l';
const shownUnit = (p) => (mmol(p) ? 'mmol/l' : p.unit);
const shown = (p, v) => (mmol(p) ? v / HGB_MMOL_TO_GDL : v);
const rangeText = (p, r) => `${fmtRange(r.map((x) => shown(p, x)))} ${shownUnit(p)}`;

function showRanges() {
  for (const p of PARAMS) form.querySelector(`[data-r=${p.id}]`).textContent = `${labMode() ? 'typowo' : 'norma'} ${rangeText(p, p.range[sex()])}`;
  $('resFields').classList.toggle('lab', labMode());
}
// Po każdej zmianie w formularzu: podpowiedzi zakresów, a jeśli ocena jest już widoczna – od razu ją przelicz
let liveTimer = 0;
const onEdit = () => {
  showRanges();
  if (!out.innerHTML) return;
  clearTimeout(liveTimer); liveTimer = setTimeout(() => evaluate(false), 250);
};
form.addEventListener('change', onEdit);
form.addEventListener('input', onEdit);
showRanges();

// Liczba z pola (przecinek lub kropka) w jednostce oceny: HGB w mmol/l → g/dl, HCT jako ułamek (0,42) → %
function readNum(p, name) {
  const raw = form.elements[name].value.trim().replace(',', '.');
  if (!raw) return null;
  let v = Number(raw);
  if (!Number.isFinite(v) || v <= 0) return NaN;
  if (p.id === 'hgb' && form.elements['hgb-unit'].value === 'mmol/l') v *= HGB_MMOL_TO_GDL;
  if (p.id === 'hct' && v < 1) v *= 100;
  if (p.max && v > p.max) return NaN; // np. hematokryt nie może przekraczać 100 %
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

// Najpierw stałe progi znacznego odchylenia (niezależne od zakresu, także z wydruku), potem zakres referencyjny
function severe(p, v) {
  // progi alarmowe nie są wyświetlane – porównanie dokładne (HGB 7,999 g/dl < 8 g/dl → alarm)
  if (!p.severe || (v >= p.severe[0] && v <= p.severe[1])) return null;
  const low = v < p.severe[0];
  return { side: low ? 'low' : 'high', lvl: 'bad', dir: low ? 'Znacznie obniżone' : 'Znacznie podwyższone', txt: `${low ? p.severeLow : p.severeHigh} ${low ? p.low : p.high}` };
}
// Zakres referencyjny: wpisana wartość (w jednostce wpisu, bez zaokrąglania) porównana z granicami w postaci,
// w jakiej są wyświetlane (0,01) – wpisanie pokazanej granicy (np. HGB 8,69 mmol/l) mieści się w zakresie,
// a wartość tuż pod nią (13,999 przy granicy 14) już nie
const bound = (p, x) => Math.round(shown(p, x) * 100) / 100, EPS = 1e-9;
function assess(p, v, [a, b]) {
  const sev = severe(p, v);
  if (sev) return sev;
  const u = shown(p, v);
  if (u >= bound(p, a) - EPS && u <= bound(p, b) + EPS) return { side: 'ok', lvl: 'ok', txt: 'W zakresie referencyjnym.' };
  const low = u < bound(p, a) - EPS;
  return { side: low ? 'low' : 'high', lvl: 'warn', dir: low ? 'Poniżej normy' : 'Powyżej normy', txt: low ? p.low : p.high };
}

// Wzorce z połączeń parametrów (normy.js – PATTERNS); z każdej grupy pierwszy pasujący, pancytopenia wyklucza
// osobne opisy leukocytów i płytek
const URGENT_NEXT = 'Ten wynik jest w zakresie alarmowym – najpierw jak najszybszy kontakt z lekarzem, który zdecyduje o dalszych badaniach.';
function patterns(rows) {
  const st = {}, sev = new Set();
  for (const r of rows) { if (r.side) st[r.p.id] = r.side; if (r.lvl === 'bad') sev.add(r.p.id); }
  const used = new Set(), out = [];
  const val = (x) => (typeof x === 'function' ? x(st) : x);
  for (const P of PATTERNS) {
    if (used.has(P.group) || !P.when(st)) continue;
    used.add(P.group); if (P.group === 'pan') used.add('wbc').add('plt');
    const alarm = P.params.some((id) => sev.has(id)); // np. WBC 1 tys./µl – nie „powtórzyć za kilka tygodni”
    out.push({ ...P, text: val(P.text), causes: val(P.causes), urgent: P.urgent || alarm,
      next: alarm && !P.urgent ? `${URGENT_NEXT} ${P.nextUrgent ?? val(P.next)}` : val(P.next) });
  }
  return out;
}
const patternHtml = (list) => !list.length ? '' : `
  <section class="rpat"><h3>Co może oznaczać taki układ wyników</h3>
  <p class="rpi">Na podstawie połączenia wpisanych parametrów. To możliwe przyczyny, od najczęstszych, a nie diagnoza – rozpoznanie wymaga lekarza, wywiadu i często dalszych badań.</p>
  ${list.map((P) => `<article class="${P.urgent ? 'urg' : ''}"><h4>${P.urgent ? ICON.bad : ''}${esc(P.title)}</h4><p>${esc(P.text)}</p><p><b>Najczęstsze przyczyny:</b> ${esc(P.causes)}</p><p><b>Dalsze badania:</b> ${esc(P.next)}</p></article>`).join('')}
  </section>`;

// Wpisana wartość: do 3 miejsc po przecinku (7,999 nie zaokrągla się do 8)
const fmtVal = (v) => (Math.round(v * 1000) / 1000).toString().replace('.', ',');
const markInvalid = (el, on) => (on ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid'));

function evaluate(scroll = true) {
  const rows = [], bad = [], badRange = [];
  for (const p of PARAMS) {
    const fv = form.elements[p.id], v = readNum(p, p.id);
    const rg = v === null || Number.isNaN(v) ? null : rangeFor(p);
    markInvalid(fv, Number.isNaN(v));
    for (const k of ['-lo', '-hi']) markInvalid(form.elements[p.id + k], Number.isNaN(rg));
    if (v === null) continue;
    if (Number.isNaN(v)) { bad.push(p); continue; }
    if (Number.isNaN(rg)) {
      // zakres z wydruku niepełny: bez oceny względem zakresu, ale stały próg alarmowy obowiązuje zawsze
      badRange.push(p);
      const sev = severe(p, v);
      if (sev) rows.push({ p, v, rg: { r: null, lab: true }, ...sev });
      continue;
    }
    rows.push({ p, v, rg, ...assess(p, v, rg.r) });
  }
  const errs = (bad.length ? `<p class="rerr">Nie rozpoznano wartości: ${bad.map((p) => esc(p.name) + (p.max ? ` (dopuszczalnie do ${p.max} ${p.unit})` : '')).join(', ')}. Wpisz dodatnią liczbę (np. 13,8).</p>` : '')
    + (badRange.length ? `<p class="rerr">Niepełny lub błędny zakres z wydruku: ${badRange.map((p) => esc(p.name)).join(', ')}. Wpisz obie granice (dolna mniejsza od górnej) albo zostaw oba pola puste.</p>` : '');
  if (!rows.length) {
    out.innerHTML = errs || '<p class="rerr">Wpisz co najmniej jedną wartość.</p>';
    document.dispatchEvent(new CustomEvent('wyniki', { detail: null })); // nic nie oceniono – scena wraca do normy
    return;
  }

  const pats = patterns(rows), urgentPat = pats.some((P) => P.urgent);
  // pilny wzorzec (np. obniżenie trzech linii krwinek przy wartościach poniżej progów alarmowych) podnosi podsumowanie
  const worst = rows.some((r) => r.lvl === 'bad') ? 'bad' : urgentPat ? 'urg' : rows.some((r) => r.lvl === 'warn') ? 'warn' : 'ok';
  const labAll = rows.every((r) => r.rg.lab), labAny = rows.some((r) => r.rg.lab);
  const scope = labAll ? 'w zakresach z wydruku' : labAny ? 'w zastosowanych zakresach (typowych i z wydruku)' : 'w typowych zakresach referencyjnych';
  const SUM = {
    ok: [`${errs ? 'Ocenione wyniki mieszczą się' : 'Wszystkie wpisane wyniki mieszczą się'} ${scope}.`,
      'Mimo to wynik należy skonsultować z lekarzem – prawidłowa morfologia nie wyklucza choroby, a ocena zależy od objawów, wieku, przyjmowanych leków i historii zdrowia.'],
    warn: [`Część ${errs ? 'ocenionych ' : ''}wyników jest poza zakresem referencyjnym.`,
      'Skonsultuj wyniki z lekarzem. Niewielkie odchylenia zdarzają się też u osób zdrowych, a błędy laboratoryjne nie są rzadkie – lekarz może zalecić powtórzenie badania.'],
    urg: ['Układ wyników wymaga pilnej konsultacji lekarskiej.',
      'Pojedyncze wartości nie przekraczają progów alarmowych, ale ich połączenie (opisane niżej) warto jak najszybciej omówić z lekarzem. Jeśli masz nasilone objawy – np. duszność, omdlenia, krwawienia, wysoką gorączkę – zadzwoń pod numer alarmowy 112.'],
    bad: ['Co najmniej jeden wynik znacznie odbiega od normy.',
      'Skontaktuj się z lekarzem jak najszybciej. Jeśli masz nasilone objawy – np. duszność, omdlenia, krwawienia, wysoką gorączkę – zadzwoń pod numer alarmowy 112.'],
  }[worst];

  out.innerHTML = `${errs ? errs + '<p class="rpart">Ocena częściowa – poniżej wyniki z poprawnie wpisanych pól.</p>' : ''}
    <div class="rsum lv-${worst === 'urg' ? 'bad' : worst}"><span class="ri">${ICON[worst === 'urg' ? 'bad' : worst]}</span><div><b>${SUM[0]}</b><p>${SUM[1]}</p></div></div>
    <ul class="rlist">${rows.map((r) => `
      <li class="lv-${r.lvl}">
        <span class="ri" title="${r.lvl === 'ok' ? 'W normie' : esc(r.dir)}">${ICON[r.lvl]}</span>
        <div class="rt">
          <div class="rh"><b>${esc(r.p.name)}</b><span class="rv">${fmtVal(shown(r.p, r.v))} ${shownUnit(r.p)}</span></div>
          <div class="rs">${r.lvl === 'ok' ? '' : `<em>${esc(r.dir)}</em> · `}${r.rg.r ? `norma ${rangeText(r.p, r.rg.r)}${r.rg.lab ? ' (z wydruku)' : ''}` : 'zakres z wydruku niepełny – sprawdzono tylko próg alarmowy'}</div>
          ${r.lvl === 'ok' ? '' : `<p>${esc(r.txt)}</p>`}
        </div>
      </li>`).join('')}</ul>
    ${patternHtml(pats)}
    ${document.documentElement.dataset.scene === 'ok' && ['rbc', 'wbc', 'plt'].some((id) => rows.some((r) => r.p.id === id)) ? '<p class="rscene">Scena w tle pokazuje teraz liczbę krwinek z Twoich wyników (erytrocyty, leukocyty i płytki – proporcjonalnie do normy). Przycisk ze strzałką w prawym górnym rogu sceny przywraca normę.</p>' : ''}
    <div class="rbtn rprt"><button type="button" class="act ghost" id="resPrint">Drukuj / zapisz jako PDF</button></div>
    <p class="rdis">To narzędzie poglądowe, a nie diagnoza. ${rows.some((r) => r.rg.lab) ? 'Tam, gdzie wpisano zakres z wydruku, ocena opiera się na nim; progi znacznego odchylenia są stałe i obowiązują także wtedy.' : 'Zakresy referencyjne różnią się między laboratoriami – możesz wpisać zakresy ze swojego wydruku.'} Ocena dotyczy dorosłych; u dzieci i w ciąży obowiązują inne normy.</p>`;
  // Scena w tle pokazuje liczebność krwinek z wyników (main.js – zdarzenie „wyniki”)
  const val = (id) => { const r = rows.find((x) => x.p.id === id); return r ? r.v : null; };
  const det = { rbc: val('rbc'), wbc: val('wbc'), plt: val('plt'), sex: sex() };
  document.dispatchEvent(new CustomEvent('wyniki', { detail: det.rbc || det.wbc || det.plt ? det : null }));
  if (scroll) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Wydruk (lub zapis do PDF w oknie drukowania): tylko ocena – nagłówek z datą, wyniki, interpretacja, źródła
out.addEventListener('click', (e) => {
  if (e.target.id !== 'resPrint') return;
  clearTimeout(liveTimer); evaluate(false);
  if (out.querySelector('.rlist')) window.print(); // nic do wydrukowania (np. same błędne pola) – komunikat błędu zostaje na ekranie
});
const printArea = document.createElement('div'); printArea.id = 'printArea'; document.body.append(printArea);
addEventListener('beforeprint', () => {
  if (!dlg.open || !out.innerHTML) return;
  clearTimeout(liveTimer); evaluate(false); // ocena z bieżących pól (bez czekania na opóźnione przeliczenie)
  if (!out.querySelector('.rlist')) return;
  const when = new Date().toLocaleString('pl-PL', { dateStyle: 'long', timeStyle: 'short' });
  printArea.innerHTML = `<h1>Analiza krwi – ocena wyników morfologii</h1><p class="rph">${esc(when)} · płeć: ${sex() === 'k' ? 'kobieta' : 'mężczyzna'}</p>${out.innerHTML}<h3>Źródła zakresów i opisów</h3><ul>${$('resSrc').innerHTML}</ul>`;
  document.documentElement.classList.add('print-res');
});
addEventListener('afterprint', () => { document.documentElement.classList.remove('print-res'); printArea.innerHTML = ''; });

form.addEventListener('submit', (e) => { e.preventDefault(); evaluate(); });
form.addEventListener('reset', () => { clearTimeout(liveTimer); out.innerHTML = ''; document.dispatchEvent(new CustomEvent('wyniki', { detail: null })); setTimeout(() => { showRanges(); form.querySelectorAll('[aria-invalid]').forEach((e) => e.removeAttribute('aria-invalid')); }); });

// Okno modalne (<dialog>): fokus zostaje w oknie, Esc zamyka, po zamknięciu fokus wraca na przycisk menu
$('resOpen').addEventListener('click', () => { dlg.showModal(); form.elements[PARAMS[0].id].focus(); });
$('resClose').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => { document.dispatchEvent(new Event('res-close')); $('resOpen').focus(); });
