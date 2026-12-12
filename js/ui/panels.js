// Interfejs bez Three.js: panele wyników, menu, słowniczek, pełny ekran.
import { SKLAD, PARAMETRY } from '../data/wyniki.js';

const $ = (id) => document.getElementById(id);

const DROP = '<svg width="22" height="24" viewBox="0 0 40 40"><path d="M20 4C14 13 9 19 9 26a11 11 0 0 0 22 0c0-7-5-13-11-22z" fill="none" stroke="#ff3a48" stroke-width="3"/><path d="M15 27a5 5 0 0 0 5 5" stroke="#ff3a48" stroke-width="2.5" fill="none"/></svg>';

// Parametry kluczowe
$('par').innerHTML = PARAMETRY.map(([sym, opis, zakres]) =>
  `<div>${sym === 'drop' ? DROP : `<em>${sym}</em>`}${opis}<span>${zakres}</span></div>`).join('');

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

// Słowniczek
const gl = $('gl');
const glClose = () => gl.classList.remove('open');
$('glx').onclick = glClose;
gl.addEventListener('click', (e) => { if (e.target === gl) glClose(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') glClose(); });

// Menu: podświetla odpowiednią kartę albo otwiera słowniczek
const buttons = document.querySelectorAll('#nav button');
buttons.forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.t === 'slownik') { gl.classList.add('open'); $('glx').focus(); return; }
  buttons.forEach((x) => x.classList.toggle('on', x === b));
  const el = $(b.dataset.t);
  if (!el || b.dataset.t === 'view') return;
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  el.classList.add('pulse');
  setTimeout(() => el.classList.remove('pulse'), 1400);
}));

// Pełny ekran widoku mikroskopowego
const fullscreen = () => {
  try {
    if (document.fullscreenElement) document.exitFullscreen();
    else $('view').requestFullscreen().catch(() => {});
  } catch (e) { /* przeglądarka nie pozwala */ }
};
$('fs1').onclick = fullscreen;
$('fs2').onclick = fullscreen;
