// Interfejs bez Three.js: panele wyników, menu, słowniczek, pełny ekran.
import { SKLAD, PARAMETRY, LICZEBNOSC } from '../data/wyniki.js';
import { PARAM, fmtRange, bySex } from '../data/normy.js';
import { GROUPS, describe } from '../data/grupy.js';

const $ = (id) => document.getElementById(id);

const DROP = '<svg width="22" height="24" viewBox="0 0 40 40"><path d="M20 4C14 13 9 19 9 26a11 11 0 0 0 22 0c0-7-5-13-11-22z" fill="none" stroke="#ff3a48" stroke-width="3"/><path d="M15 27a5 5 0 0 0 5 5" stroke="#ff3a48" stroke-width="2.5" fill="none"/></svg>';

// Zakres do panelu: jeden albo osobno dla kobiet (K) i mężczyzn (M); unit – jednostka do wyświetlenia
const rangeHtml = (id, unit) => {
  const p = PARAM[id];
  return bySex(p)
    ? `<span class="two"><span>K ${fmtRange(p.range.k)} ${unit}</span><span>M ${fmtRange(p.range.m)} ${unit}</span></span>`
    : `<span>${fmtRange(p.range.k)} ${unit}</span>`;
};
// Liczebność (jednostka bez „/µl” – jest w nagłówku karty) i parametry kluczowe
$('licz').innerHTML = LICZEBNOSC.map(([id, icon, label, tip]) =>
  `<div data-tip="${tip}"><svg width="34" height="30"><use href="#${icon}"/></svg>${label}${rangeHtml(id, PARAM[id].unit.replace('/µl', ''))}</div>`).join('');
$('par').innerHTML = PARAMETRY.map(([id, sym, label, tip]) =>
  `<div data-tip="${tip}">${sym === 'drop' ? DROP : `<em>${sym}</em>`}${label}${rangeHtml(id, PARAM[id].unit)}</div>`).join('');

// Grupa krwi: strzałki zmieniają grupę; antygeny, przeciwciała i zgodność z js/data/grupy.js
{
  let gi = GROUPS.findIndex((g) => g.id === 'A+');
  const mark = (on) => `<b class="${on ? 'ok' : 'no'}">${on ? '✓' : '—'}</b>`;
  // Grupy w wierszach zgodności: przyciski przełączające kartę na daną grupę (bieżąca – wyróżniona, bez przycisku)
  const chips = (list) => list.map((g) => g === GROUPS[gi]
    ? `<li class="cur" aria-current="true">${g.label}</li>`
    : `<li><button type="button" data-g="${g.id}" data-tip="Pokaż grupę ${g.label}">${g.label}</button></li>`).join('');
  const showGroup = () => {
    const g = GROUPS[gi], d = describe(g);
    $('gVal').textContent = g.label; $('gVal').dataset.tip = d.tip;
    $('gAg').innerHTML = `<li>A ${mark(g.a)}</li><li>B ${mark(g.b)}</li><li>Rh (D) ${mark(g.rh)}</li>`;
    // anty-D: przy Rh+ nie powstają; przy Rh− nie da się ich ustalić na podstawie grupy (mogą powstać po kontakcie z krwinkami Rh+)
    $('gAb').innerHTML = `<li>anty-B ${mark(!g.b)}</li><li>anty-A ${mark(!g.a)}</li><li data-tip="${d.antiDTip}">anty-D ${g.rh ? mark(false) : '<b class="unk">?*</b>'}</li>`;
    $('gAntiD').textContent = g.rh
      ? ' Anty-D: przy typowym antygenie D nie powstają; wyjątkiem są rzadkie warianty (np. częściowe D).'
      : ' * Anty-D: obecności nie da się ustalić na podstawie grupy – mogą powstać po kontakcie z krwinkami Rh+ (przetoczenie, ciąża).';
    $('gFrom').innerHTML = chips(d.receiveFrom); $('gTo').innerHTML = chips(d.giveTo);
  };
  const step = (k) => { gi = (gi + k + GROUPS.length) % GROUPS.length; showGroup(); };
  $('gPrev').onclick = () => step(-1); $('gNext').onclick = () => step(1);
  for (const id of ['gFrom', 'gTo']) $(id).addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-g]');
    if (!btn) return;
    gi = GROUPS.findIndex((g) => g.id === btn.dataset.g); showGroup();
    $('gVal').focus({ preventScroll: true }); // fokus na nazwie grupy – przycisk, w który kliknięto, właśnie zniknął
  });
  showGroup();
}

// Słowniczek: liczebność z tych samych norm co panel i formularz
document.querySelectorAll('#gl [data-norm]').forEach((li) => {
  const p = PARAM[li.dataset.norm];
  li.textContent = `Liczebność: ${bySex(p) ? `K ${fmtRange(p.range.k)}, M ${fmtRange(p.range.m)}` : fmtRange(p.range.k)} ${p.unit}.`;
});

// Legenda i wykres kołowy składu
$('leg').innerHTML = SKLAD.map((s) =>
  `<div><i style="background:${s[3]}"></i>${s[0]}<span>${s[1]}</span></div>`).join('');
{
  const C = 2 * Math.PI * 58, tot = SKLAD.reduce((a, s) => a + s[2], 0);
  let off = 0, arcs = '';
  for (const s of SKLAD) {
    const L = s[2] / tot * C;
    arcs += `<circle cx="80" cy="80" r="58" fill="none" stroke="${s[3]}" stroke-width="28" stroke-dasharray="${L} ${C - L}" stroke-dashoffset="${-off}" transform="rotate(-90 80 80)"/>`;
    off += L;
  }
  $('donut').innerHTML = `<circle cx="80" cy="80" r="76" fill="none" stroke="rgba(54,220,234,.3)"/>${arcs}<circle cx="80" cy="80" r="42" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="3"/>`;
}

// Menu: zaznacza aktywny przycisk; karty wyników podświetla, słowniczek otwiera w oknie
const buttons = [...document.querySelectorAll('#nav button')];
const gl = $('gl'), glBtn = buttons.find((b) => b.dataset.t === 'slownik');
let active = buttons.find((b) => b.classList.contains('on'));
const setActive = (b) => buttons.forEach((x) => x.classList.toggle('on', x === b));

// Słowniczek jako okno modalne <dialog>: fokus zostaje w oknie, Esc zamyka, po zamknięciu fokus wraca na przycisk
function glOpen() {
  setActive(glBtn); gl.showModal(); $('glx').focus();
  // bez sceny 3D (brak WebGL) miniatury modeli są puste – karty ze zdjęciem SEM pokazują od razu zdjęcie
  if (document.documentElement.dataset.scene !== 'ok') gl.querySelectorAll('.gsem[data-photo] button[data-v=sem][aria-pressed=false]').forEach((b) => b.click());
}
const glClose = () => gl.close();
gl.addEventListener('close', () => { setActive(active); glBtn.focus(); });
$('glx').onclick = glClose;
gl.addEventListener('click', (e) => { if (e.target === gl) glClose(); });

// W układzie poziomym kółko myszy przewija rząd kart w bok
const glRow = gl.querySelector('.gg');
glRow.addEventListener('wheel', (e) => {
  if (glRow.scrollWidth <= glRow.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  glRow.scrollLeft += e.deltaY; e.preventDefault();
}, { passive: false });

// Okno wyników (js/ui/results.js) otwiera się tym samym przyciskiem; po zamknięciu zaznaczenie wraca
const resBtn = buttons.find((b) => b.dataset.t === 'res');
document.addEventListener('res-close', () => setActive(active));

buttons.forEach((b) => b.addEventListener('click', () => {
  if (b === glBtn) { glOpen(); return; }
  if (b === resBtn) { setActive(b); return; }
  active = b; setActive(b);
  b.scrollIntoView({ block: 'nearest' });
  const el = $(b.dataset.t);
  if (!el || b.dataset.t === 'view') return;
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  el.classList.add('pulse');
  setTimeout(() => el.classList.remove('pulse'), 1400);
}));

// Lewe menu na niskich ekranach przewija się; gradient u góry/dołu tylko tam, gdzie są schowane przyciski
const nav = $('nav');
const navFade = () => {
  nav.classList.toggle('ft', nav.scrollTop > 2);
  nav.classList.toggle('fb', nav.scrollTop + nav.clientHeight < nav.scrollHeight - 2);
};
nav.addEventListener('scroll', navFade, { passive: true });
new ResizeObserver(navFade).observe(nav);
buttons.forEach((b) => new ResizeObserver(navFade).observe(b)); // zaznaczony przycisk jest wyższy

// Pełny ekran: cała strona (jak F11) albo tylko scena; ponowne kliknięcie wychodzi
const fsPage = $('fsPage'), fsScene = $('fsScene'), view = $('view');
if (!document.fullscreenEnabled) fsPage.hidden = fsScene.hidden = true; // np. iPhone – brak API pełnego ekranu
function toggleFullscreen(target) {
  const cur = document.fullscreenElement;
  const go = () => target.requestFullscreen().catch(() => {});
  if (cur === target) document.exitFullscreen().catch(() => {});
  else if (cur) document.exitFullscreen().then(go, go);
  else go();
}
fsPage.onclick = () => toggleFullscreen(document.documentElement);
fsScene.onclick = () => toggleFullscreen(view);
const FS_TIPS = { page: fsPage.dataset.tip, scene: fsScene.dataset.tip };
document.addEventListener('fullscreenchange', () => {
  const cur = document.fullscreenElement;
  fsPage.dataset.tip = cur === document.documentElement ? 'Wyjdź z pełnego ekranu' : FS_TIPS.page;
  fsScene.dataset.tip = cur === view ? 'Wyjdź z pełnego ekranu' : FS_TIPS.scene;
  fsPage.setAttribute('aria-label', fsPage.dataset.tip); fsScene.setAttribute('aria-label', fsScene.dataset.tip);
});

// Słowniczek – przełącznik „Model 3D / SEM” w kartach komórek. Zdjęcie SEM (data-photo) działa także bez WebGL;
// gdy zdjęcia brak, scena 3D (glossary-thumbs.js, zdarzenie gl-sem) renderuje miniaturę w stylu SEM.
document.getElementById('gl').addEventListener('click', (e) => {
  const b = e.target.closest('.gsem button'); if (!b) return;
  const card = b.closest('.gc'), cv = card.querySelector('canvas'), sem = b.dataset.v === 'sem', photo = b.parentNode.dataset.photo;
  let img = card.querySelector('img.semph');
  if (photo && !img) { img = document.createElement('img'); img.className = 'semph'; img.alt = b.parentNode.dataset.alt || ''; img.src = photo; img.hidden = true; cv.after(img); }
  if (img) { img.hidden = !sem; cv.hidden = sem; }
  card.classList.toggle('sem', sem);
  b.parentNode.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
  const note = card.querySelector('.note');
  note.dataset.model ??= note.textContent;
  note.textContent = !sem ? note.dataset.model : photo ? (b.parentNode.dataset.note || 'Zdjęcie ze skaningowego mikroskopu elektronowego (SEM), wycinek.')
    : 'Obraz w stylu skaningowego mikroskopu elektronowego (SEM), wygenerowany z modelu 3D – nie zdjęcie.';
  e.currentTarget.dispatchEvent(new CustomEvent('gl-sem', { detail: { i: +cv.id.slice(2), sem, photo: !!photo } }));
});

// Link „Licencja”: z internetem – plik w repozytorium na GitHubie, bez internetu – kopia offline; zawsze w nowej karcie.
// navigator.onLine mówi tylko o połączeniu z siecią (Wi-Fi bez internetu też daje true), więc przy kliknięciu
// sprawdzane jest, czy GitHub odpowiada (do 2,5 s); karta otwierana od razu, żeby przeglądarka jej nie zablokowała.
const licLink = document.getElementById('licLink');
const LIC_ONLINE = 'https://github.com/Lexsalus/BloodTest/blob/main/LICENSE';
const LIC_LOCAL = new URL('LICENSE', location.href).href;
const licHref = () => { licLink.href = navigator.onLine ? LIC_ONLINE : 'LICENSE'; };
licHref();
addEventListener('online', licHref);
addEventListener('offline', licHref);
licLink.addEventListener('click', (e) => {
  if (!navigator.onLine) return; // bez sieci link już wskazuje kopię offline
  const w = window.open('about:blank', '_blank');
  if (!w) return; // okno zablokowane – zwykłe działanie linku
  e.preventDefault();
  w.opener = null;
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 2500);
  fetch(`https://github.com/favicon.ico?t=${Date.now()}`, { mode: 'no-cors', signal: ctl.signal }) // parametr – nie z pamięci przeglądarki
    .then(() => LIC_ONLINE, () => LIC_LOCAL)
    .then((u) => { clearTimeout(t); w.location.replace(u); });
});
