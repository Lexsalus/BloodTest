// Podpowiedzi (tooltipy) w stylu HUD dla elementów z atrybutem data-tip.
// Mysz: po krótkiej chwili najechania; klawiatura: przy fokusie z Tab. Na dotyku wyłączone
// (dotknięcie służy do wyboru komórki), czytniki ekranu korzystają z aria-label / treści elementów.
const tip = document.createElement('div');
tip.className = 'tip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true;
let timer = 0, owner = null;

function place(el) {
  const r = el.getBoundingClientRect(), t = tip.getBoundingClientRect(), m = 8;
  const side = el.closest('[data-tip-pos=right]');
  if (side && getComputedStyle(side).flexDirection === 'column') { // pionowe menu: obok przycisku
    tip.style.left = r.right + m + 'px'; tip.style.top = Math.max(m, r.top + r.height / 2 - t.height / 2) + 'px'; return;
  }
  let x = r.left + r.width / 2 - t.width / 2, y = r.bottom + m;
  if (y + t.height > innerHeight - m) y = r.top - t.height - m;      // brak miejsca pod – nad elementem
  x = Math.max(m, Math.min(x, innerWidth - t.width - m));
  tip.style.left = x + 'px'; tip.style.top = Math.max(m, y) + 'px';
}
function show(el) {
  owner = el;
  // otwarte okno modalne i pełny ekran są w „górnej warstwie” – podpowiedź musi być w ich wnętrzu, by była widoczna
  (el.closest('dialog[open]') || document.fullscreenElement || document.body).append(tip);
  tip.textContent = el.dataset.tip; tip.hidden = false; tip.classList.remove('on');
  place(el); requestAnimationFrame(() => tip.classList.add('on'));
}
function hide() { clearTimeout(timer); owner = null; tip.hidden = true; tip.classList.remove('on'); }

document.addEventListener('pointerover', (e) => {
  if (e.pointerType !== 'mouse') return;
  const el = e.target.closest('[data-tip]');
  if (el === owner) return;
  hide();
  if (el) timer = setTimeout(() => show(el), 350);
});
document.addEventListener('pointerout', (e) => {
  if (owner && !owner.contains(e.relatedTarget)) hide();
  else if (!owner && !e.relatedTarget?.closest?.('[data-tip]')) clearTimeout(timer);
});
document.addEventListener('focusin', (e) => {
  const el = e.target.closest('[data-tip]');
  if (el && el.matches(':focus-visible')) { hide(); show(el); }
});
document.addEventListener('focusout', hide);
document.addEventListener('pointerdown', hide);
addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
addEventListener('scroll', hide, true);
document.addEventListener('fullscreenchange', hide);
