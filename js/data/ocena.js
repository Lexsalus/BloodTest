// Ocena wyników morfologii – czysta logika, bez strony i formularza (używają jej results.js i results-scene.js; testy: tests/).
// unit – jednostka, w której wpisano HGB ('g/dl' | 'mmol/l'); wartości wewnętrznie w jednostkach z normy.js.
import { PATTERNS, PARAM, HGB_MMOL_TO_GDL } from './normy.js';

export const inMmol = (p, unit) => p.id === 'hgb' && unit === 'mmol/l';
// Wartość w jednostce wyświetlania (HGB wpisana w mmol/l pokazywana w mmol/l)
export const shown = (p, v, unit) => (inMmol(p, unit) ? v / HGB_MMOL_TO_GDL : v);

// Tekst z pola (przecinek lub kropka) → liczba w jednostce oceny: HGB w mmol/l → g/dl, HCT jako ułamek (0,42) → %.
// null – pole puste, NaN – wartość niepoprawna (nie liczba, ≤ 0, ponad maksimum parametru, nieskończona po przeliczeniu)
export function parseValue(p, text, unit) {
  const raw = String(text ?? '').trim().replace(',', '.');
  if (!raw) return null;
  let v = Number(raw);
  if (!Number.isFinite(v) || v <= 0) return NaN;
  if (inMmol(p, unit)) v *= HGB_MMOL_TO_GDL;
  if (p.id === 'hct' && v < 1) v *= 100;
  if (!Number.isFinite(v) || (p.max && v > p.max)) return NaN; // np. 1,2e308 mmol/l × 1,611; hematokryt > 100 %
  return v;
}

// Najpierw stałe progi znacznego odchylenia (niezależne od zakresu, także z wydruku), potem zakres referencyjny.
// Progi alarmowe nie są wyświetlane – porównanie dokładne (HGB 7,999 g/dl < 8 g/dl → alarm)
export function severe(p, v) {
  if (!p.severe || (v >= p.severe[0] && v <= p.severe[1])) return null;
  const low = v < p.severe[0];
  return { side: low ? 'low' : 'high', lvl: 'bad', dir: low ? 'Znacznie obniżone' : 'Znacznie podwyższone', txt: `${low ? p.severeLow : p.severeHigh} ${low ? p.low : p.high}` };
}
// Zakres referencyjny: wpisana wartość (w jednostce wpisu, bez zaokrąglania) porównana z granicami w postaci,
// w jakiej są wyświetlane (0,01) – wpisanie pokazanej granicy (np. HGB 8,69 mmol/l) mieści się w zakresie,
// a wartość tuż pod nią (13,999 przy granicy 14) już nie. exact – zakres z wydruku: granice dokładnie tak, jak je wpisano
const EPS = 1e-9;
export function assess(p, v, [a, b], unit, exact = false) {
  const bound = (x) => (exact ? shown(p, x, unit) : Math.round(shown(p, x, unit) * 100) / 100);
  const sev = severe(p, v);
  if (sev) return sev;
  const u = shown(p, v, unit);
  if (u >= bound(a) - EPS && u <= bound(b) + EPS) return { side: 'ok', lvl: 'ok', txt: 'W zakresie referencyjnym.' };
  const low = u < bound(a) - EPS;
  return { side: low ? 'low' : 'high', lvl: 'warn', dir: low ? 'Poniżej normy' : 'Powyżej normy', txt: low ? p.low : p.high };
}

// Wzorce z połączeń parametrów (normy.js – PATTERNS); z każdej grupy pierwszy pasujący, pancytopenia wyklucza
// osobne opisy leukocytów i płytek. rows: [{ p, side, lvl }]
export const URGENT_NEXT = 'Ten wynik jest w zakresie alarmowym – najpierw jak najszybszy kontakt z lekarzem, który zdecyduje o dalszych badaniach.';
export function patterns(rows) {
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

// Poziom podsumowania: 'bad' (wynik alarmowy), 'urg' (pilny wzorzec przy wartościach poniżej progów), 'warn', 'ok'
export function summaryLevel(rows, pats) {
  return rows.some((r) => r.lvl === 'bad') ? 'bad' : pats.some((P) => P.urgent) ? 'urg' : rows.some((r) => r.lvl === 'warn') ? 'warn' : 'ok';
}

// Scena według wyników: krotność liczby krwinek tła względem środka normy (dla płci), ograniczona do 0,15–3.
// d = { rbc, wbc, plt, sex } (wartości w jednostkach oceny, null – nie wpisano) albo null – norma ({}).
const mid = (id, sex) => { const [a, b] = PARAM[id].range[sex]; return (a + b) / 2; };
const clampK = (x) => Math.max(.15, Math.min(3, x));
export function sceneDensity(d) {
  const k = {};
  if (d) for (const id of ['rbc', 'wbc', 'plt']) if (d[id]) k[id] = clampK(d[id] / mid(id, d.sex));
  return k;
}
