// Testy oceny wyników: wczytywanie wartości, progi alarmowe, granice zakresów, wzorce i podsumowanie.
// Uruchomienie: npm test (Node 20+, bez instalowania pakietów)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PARAM, PARAMS, PATTERNS, HGB_MMOL_TO_GDL } from '../js/data/normy.js';
import { parseValue, severe, assess, patterns, summaryLevel, sceneDensity, URGENT_NEXT } from '../js/data/ocena.js';

const G = 'g/dl', MM = 'mmol/l';
// Ocena jednej wartości wpisanej tak jak w formularzu (tekst, jednostka, płeć)
const rate = (id, text, sex = 'k', unit = G) => {
  const p = PARAM[id], v = parseValue(p, text, unit);
  return { v, ...assess(p, v, p.range[sex], unit) };
};
// Wiersze jak w formularzu (wartości w g/dl) → wzorce i podsumowanie
const rowsOf = (vals, sex = 'k') => Object.entries(vals).map(([id, text]) => {
  const p = PARAM[id], v = parseValue(p, text, G);
  return { p, v, ...assess(p, v, p.range[sex], G) };
});

test('wczytywanie wartości z pola', () => {
  assert.equal(parseValue(PARAM.hgb, '13,8', G), 13.8);
  assert.equal(parseValue(PARAM.hgb, ' 13.8 ', G), 13.8);
  assert.equal(parseValue(PARAM.hgb, '', G), null);
  for (const bad of ['abc', '0', '-5', '1,2,3']) assert.ok(Number.isNaN(parseValue(PARAM.hgb, bad, G)), bad);
  assert.ok(Math.abs(parseValue(PARAM.hgb, '8,69', MM) - 8.69 * HGB_MMOL_TO_GDL) < 1e-12);
  assert.equal(parseValue(PARAM.hct, '0,42', G), 42);       // hematokryt jako ułamek
  assert.equal(parseValue(PARAM.hct, '42', G), 42);
  assert.ok(Number.isNaN(parseValue(PARAM.hct, '120', G)));  // ponad 100 %
});

test('progi alarmowe: pod progiem, na progu, nad progiem', () => {
  for (const p of PARAMS.filter((x) => x.severe)) {
    const [lo, hi] = p.severe;
    assert.equal(severe(p, lo - 0.001)?.side, 'low', `${p.id} tuż pod dolnym progiem`);
    assert.equal(severe(p, lo), null, `${p.id} na dolnym progu`);
    assert.equal(severe(p, hi), null, `${p.id} na górnym progu`);
    assert.equal(severe(p, hi + 0.001)?.side, 'high', `${p.id} tuż nad górnym progiem`);
  }
  assert.equal(rate('hgb', '7,999').lvl, 'bad');
  assert.equal(rate('hgb', '8').lvl, 'warn');
  assert.equal(rate('wbc', '30').lvl, 'warn');
  assert.equal(rate('wbc', '30,001').lvl, 'bad');
  // próg obowiązuje także po przeliczeniu z mmol/l: 4,96 mmol/l ≈ 7,99 g/dl
  assert.equal(rate('hgb', '4,96', 'k', MM).lvl, 'bad');
});

test('granice zakresu referencyjnego w postaci wyświetlanej', () => {
  assert.equal(rate('hgb', '14', 'm').lvl, 'ok');
  assert.equal(rate('hgb', '13,99', 'm').lvl, 'warn');
  assert.equal(rate('hgb', '13,999', 'm').lvl, 'warn');
  assert.equal(rate('hgb', '18', 'm').lvl, 'ok');
  assert.equal(rate('hgb', '18,01', 'm').lvl, 'warn');
  // podpowiedź pokazuje 8,69–11,17 mmol/l (M): wpisanie pokazanych granic mieści się w zakresie
  assert.equal(rate('hgb', '8,69', 'm', MM).lvl, 'ok');
  assert.equal(rate('hgb', '11,17', 'm', MM).lvl, 'ok');
  assert.equal(rate('hgb', '8,68', 'm', MM).dir, 'Poniżej normy');
  assert.equal(rate('hgb', '11,18', 'm', MM).dir, 'Powyżej normy');
  // zakres zależny od płci
  assert.equal(rate('hgb', '13', 'k').lvl, 'ok');
  assert.equal(rate('hgb', '13', 'm').lvl, 'warn');
});

test('wzorzec przy wartości alarmowej: pilny, bez „za kilka tygodni”', () => {
  for (const vals of [{ wbc: '1' }, { plt: '30' }]) {
    const pats = patterns(rowsOf(vals));
    assert.equal(pats.length, 1);
    assert.equal(pats[0].urgent, true);
    assert.ok(pats[0].next.startsWith(URGENT_NEXT));
    assert.ok(!/tygodni/.test(pats[0].next), JSON.stringify(vals));
  }
  const mild = patterns(rowsOf({ wbc: '3,5' }));
  assert.equal(mild[0].id, 'wbcLow');
  assert.equal(mild[0].urgent, false);
  assert.match(mild[0].next, /po kilku tygodniach/);
});

test('pancytopenia poniżej progów alarmowych: pilne podsumowanie', () => {
  const rows = rowsOf({ hgb: '11', wbc: '3', plt: '120' });
  const pats = patterns(rows);
  assert.equal(pats[0].id, 'pan');
  assert.ok(!pats.some((P) => P.id === 'wbcLow' || P.id === 'pltLow')); // nie powtarza osobnych opisów
  assert.equal(summaryLevel(rows, pats), 'urg');
});

test('podsumowanie: alarm > pilny wzorzec > odchylenie > norma', () => {
  const lvl = (vals) => { const r = rowsOf(vals); return summaryLevel(r, patterns(r)); };
  assert.equal(lvl({ hgb: '13' }), 'ok');
  assert.equal(lvl({ hgb: '11' }), 'warn');
  assert.equal(lvl({ hgb: '7' }), 'bad');
  assert.equal(lvl({ hgb: '7', wbc: '3', plt: '120' }), 'bad');
});

test('typ niedokrwistości wg MCV i opis źródła wniosku', () => {
  const id = (vals) => patterns(rowsOf(vals)).map((P) => P.id);
  assert.deepEqual(id({ hgb: '10', mcv: '72' }), ['micro']);
  assert.deepEqual(id({ hgb: '10', mcv: '105' }), ['macro']);
  assert.deepEqual(id({ hgb: '10', mcv: '90' }), ['normo']);
  assert.deepEqual(id({ hgb: '10' }), ['anemia']);
  assert.deepEqual(id({ hgb: '14', mcv: '72' }), ['microOnly']);
  assert.match(patterns(rowsOf({ hgb: '10', mcv: '72' }))[0].text, /^Niska hemoglobina/);
  // bez ocenionego HGB i HCT wniosek z RBC – z zastrzeżeniem
  const byRbc = patterns(rowsOf({ rbc: '3', mcv: '72' }))[0];
  assert.equal(byRbc.id, 'micro');
  assert.match(byRbc.text, /brak ocenionego wyniku HGB i HCT/);
  const byHct = patterns(rowsOf({ hct: '30', mcv: '72' }))[0];
  assert.match(byHct.text, /^Niski hematokryt/);
});

test('nadkrwistość: wzmianka o czerwienicy przy wysokich WBC i PLT', () => {
  const only = patterns(rowsOf({ hgb: '19' }))[0];
  assert.equal(only.id, 'ery');
  assert.ok(!/jak w tym wyniku/.test(only.causes));
  const all = patterns(rowsOf({ hgb: '19', wbc: '14', plt: '520' })).find((P) => P.id === 'ery');
  assert.match(all.causes, /jak w tym wyniku/);
});

test('dane norm: spójne zakresy, progi i wzorce', () => {
  for (const p of PARAMS) {
    for (const sex of ['k', 'm']) {
      const [a, b] = p.range[sex];
      assert.ok(a > 0 && a < b, `${p.id} ${sex}`);
      if (p.severe) assert.ok(p.severe[0] < a && p.severe[1] > b, `${p.id}: progi alarmowe poza zakresem`);
    }
    assert.ok(p.low && p.high, `${p.id}: opisy odchyleń`);
  }
  for (const P of PATTERNS) {
    assert.ok(P.id && P.group && P.title && P.next, P.id);
    assert.ok(Array.isArray(P.params) && P.params.every((id) => PARAM[id]), `${P.id}: params`);
  }
});

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≈ ${b}`);
test('scena według wyników: krotność względem środka normy', () => {
  assert.deepEqual(sceneDensity(null), {});
  const k = sceneDensity({ rbc: 4.35, wbc: 14, plt: 27.5, sex: 'k' });
  near(k.rbc, 1);                          // środek normy kobiet (3,5–5,2)
  near(k.wbc, 2);                          // 14 / 7
  assert.equal(k.plt, .15);                // ograniczenie od dołu
  near(sceneDensity({ rbc: 4.8, sex: 'm' }).rbc, 1); // środek normy mężczyzn (4,2–5,4)
  assert.equal(sceneDensity({ wbc: 100, sex: 'k' }).wbc, 3); // ograniczenie od góry
  assert.ok(!('plt' in sceneDensity({ rbc: 4, wbc: null, plt: null, sex: 'k' })));
});

test('zakres z wydruku oceniany z dokładnością, z jaką go wpisano', () => {
  const p = PARAM.hgb, v = parseValue(p, '13,998', G), lab = [parseValue(p, '13,997', G), parseValue(p, '15,2', G)];
  assert.equal(assess(p, v, lab, G, true).side, 'ok');                         // 13,997 ≤ 13,998 – w zakresie z wydruku
  assert.equal(assess(p, parseValue(p, '13,996', G), lab, G, true).side, 'low');
  const mm = [parseValue(p, '8,6875', MM), parseValue(p, '9,9', MM)];         // to samo w mmol/l
  assert.equal(assess(p, parseValue(p, '8,688', MM), mm, MM, true).side, 'ok');
  assert.equal(assess(p, parseValue(p, '8,687', MM), mm, MM, true).side, 'low');
  assert.equal(rate('hgb', '8,69', 'k', MM).side, 'ok');                       // typowy zakres – granica jak w podpowiedzi
});

test('wartość nieskończona po przeliczeniu jednostki jest odrzucana', () => {
  assert.ok(Number.isNaN(parseValue(PARAM.hgb, '1.2e308', MM)));
  assert.ok(Number.isNaN(parseValue(PARAM.hgb, '1e400', G)));
});
