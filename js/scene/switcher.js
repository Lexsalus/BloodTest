// Przełącznik pod ramką przybliżonego elementu (#vsw):
// - erytrocyt: Dojrzały / Retikulocyt; leukocyt: Limfocyt / Monocyt / Neutrofil / Eozynofil / Bazofil
//   (bez przycisku „ogólny” – ponowne kliknięcie wybranego wariantu wraca do modelu ogólnego),
// - osocze i białka: styl trzech modeli – kulki (poglądowy) albo wstążki z eksperymentalnych struktur (RCSB PDB).
// Wybrany wygląd zostaje także po powrocie do widoku ogólnego.
const PLASMA = ['c4', 'c5', 'c6', 'c7'];
const STYLES = [{ k: 'kulki', name: 'Kulki', tip: 'Model poglądowy z kulek' },
  { k: 'wstazki', name: 'Wstążki (PDB)', tip: 'Model wstążkowy z eksperymentalnych struktur RCSB PDB (albumina 1AO6, IgG1 1HZH, fibrynogen 3GHG): helisy jako spirale, kartki β jako strzałki' }];

export function createSwitcher({ view, featured, variants, plasmaModels, markDirty }) {
  const vsw = document.getElementById('vsw');
  const chosen = { c1: 0, c2: 0 };
  let style = 0;

  // Pokazuje przyciski dla przybliżonego elementu z (lub chowa, gdy null / brak wariantów)
  function show(z) {
    const plasma = z && PLASMA.includes(z.id), list = plasma ? STYLES : z && variants[z.id], cur = plasma ? style : z && chosen[z.id];
    vsw.hidden = !list;
    if (!list) return;
    vsw.innerHTML = list.map((v, i) => v.hidden ? '' : `<button type="button" data-i="${i}" aria-pressed="${i === cur}" data-tip="${v.tip}">${v.name}</button>`).join('');
    vsw.dataset.id = plasma ? 'c4' : z.id; // przy osoczu i białkach – pod ramką osocza
    place();
  }
  // Pod ramką opisu, wyśrodkowany (w granicach widoku); gdy brak miejsca pod ramką – nad nią.
  // Przy osoczu podziałka zostaje widoczna, więc przyciski nie mogą jej zasłaniać (np. na telefonie)
  const scale = view.querySelector('.scale');
  function place() {
    if (vsw.hidden) return;
    const vr = view.getBoundingClientRect(), b = document.getElementById(vsw.dataset.id).getBoundingClientRect(), w = vsw.offsetWidth;
    const x = Math.max(8, Math.min(b.left - vr.left + b.width / 2 - w / 2, vr.width - w - 8));
    let y = b.bottom - vr.top + 8, lim = vr.height - 8;
    if (vsw.dataset.id === 'c4') {
      const s = scale.getBoundingClientRect();
      if (s.left - vr.left < x + w && s.right - vr.left > x) lim = Math.min(lim, s.top - vr.top - 8);
    }
    if (y + vsw.offsetHeight > lim) y = b.top - vr.top - vsw.offsetHeight - 8;
    vsw.style.left = x + 'px'; vsw.style.top = y + 'px';
  }
  new ResizeObserver(place).observe(view);

  vsw.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-i]'); if (!b) return;
    if (vsw.dataset.id === 'c4') { // styl modeli białek
      style = +b.dataset.i; plasmaModels.setStyle(STYLES[style].k); markDirty();
      vsw.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      return;
    }
    const id = vsw.dataset.id, list = variants[id], def = list.findIndex((v) => v.hidden);
    let i = +b.dataset.i;
    if (i === chosen[id] && def >= 0) i = def; // odznaczenie – powrót do modelu ogólnego
    const v = list[i], o = featured.find((f) => f.id === id);
    chosen[id] = i; o.mesh.geometry = v.geo; o.mesh.material = v.mat; markDirty();
    o.zr = v.zr; o.rad = v.rad || o.rad0; // odległość kamery i strefa omijania przez tło zależą od rozmiaru wariantu
    vsw.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', +x.dataset.i === i));
  });

  return { show };
}
