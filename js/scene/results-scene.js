// Scena według wpisanych wyników: formularz (results.js) wysyła zdarzenie „wyniki” ({ rbc, wbc, plt, sex } albo null),
// a liczba erytrocytów, leukocytów i płytek tła zmienia się proporcjonalnie (ocena.js – sceneDensity).
// Przycisk #resScene (prawy górny róg) przywraca normę.
import { sceneDensity } from '../data/ocena.js';

export function attachResultsScene({ flow, view, markDirty }) {
  const btn = document.getElementById('resScene');
  const set = (d) => {
    flow.setDensity(sceneDensity(d)); markDirty();
    btn.hidden = !d; view.classList.toggle('res-on', !!d);
  };
  document.addEventListener('wyniki', (e) => set(e.detail));
  btn.addEventListener('click', () => set(null));
}
