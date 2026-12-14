// Zaznaczanie tekstu: przeciągnięcie myszą (np. po nietrafionym kliknięciu) nie zaznacza tekstu;
// dwuklik (słowo) i trzyklik (akapit) – tak, łącznie z przeciąganiem po nich. Pola formularza – bez zmian.
// Klawiatura i dotyk (przytrzymanie palca) działają jak zwykle.
let single = false; // wciśnięty lewy przycisk myszy po pojedynczym kliknięciu
addEventListener('mousedown', (e) => { single = e.button === 0 && e.detail === 1; }, true);
addEventListener('mouseup', () => { single = false; }, true);
addEventListener('selectstart', (e) => {
  if (single && !e.target.closest?.('input, textarea, select, [contenteditable]')) e.preventDefault();
}, true);
