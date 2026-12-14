# Architektura

## Podział na pliki

- `js/data/` – dane i reguły bez strony (testowane w `tests/`): normy, ocena wyników, grupy krwi, dane paneli, szkielety białek z PDB.
- `js/ui/` – interfejs (DOM) działający także bez WebGL: panele, menu, słowniczek ze zdjęciami SEM, formularz wyników z wydrukiem, podpowiedzi, zaznaczanie tekstu (`selection.js`: `selectstart` blokowane, gdy lewy przycisk wciśnięto pojedynczym kliknięciem – `detail === 1`; dwuklik i trzyklik, pola formularza, klawiatura i dotyk bez zmian).
- `js/scene/` – scena 3D; `js/main.js` składa ją w całość (renderer, światła, opisane komórki, post-processing, podziałka, pętla).
- Połączenia między częściami: zdarzenie `wyniki` (formularz → scena), zdarzenie `gl-sem` (słowniczek → render miniatur), atrybut `<html data-scene="ok">` (scena działa → interfejs pokazuje przełączniki wymagające 3D).

## Przepływ

1. `index.html` wczytuje style (fonty lokalnie: `css/fonts.css` → `assets/fonts`, tylko podzbiory latin i latin-ext), `importmap` z Three.js (lokalnie z `vendor/three`; przy zmianie wersji podmienić `build/three.module.js` i pliki w `addons/` – tylko te, które importuje kod, wraz z zależnościami) i moduły:
   - `js/ui/panels.js` – panele, grupa krwi, menu, słowniczek (z przełącznikiem SEM), pełny ekran; rysuje się od razu,
   - `js/ui/tooltips.js` – podpowiedzi, `js/ui/results.js` – okno wyników badań,
   - `js/main.js` – scena 3D.
2. `main.js` tworzy renderer, scenę, światła, komórki, osocze, białka, warianty i post-processing, kompiluje shadery (`renderer.compile`), a potem uruchamia pętlę `frame()`. Między etapami zgłasza postęp przez `window.splashProgress(procent, opis)` (funkcja z `index.html`) i oddaje klatkę (`await tick()`), żeby pasek na ekranie startowym się odświeżał. Po pierwszej klatce ekran startowy znika (najwcześniej ok. 2,5 s od wejścia). Jeśli WebGL jest niedostępny albo moduły się nie wczytają – patrz „Okna, pauza, awaria sceny”.
3. W każdej klatce:
   - liczona jest pozycja kamery (lekkie kołysanie + paralaksa myszy) i ewentualne przybliżenie (`zoom.js`); w pauzie czas sceny stoi,
   - poruszają się opisane komórki, komórki tła (`flow.js`) i białka (`proteins.js`); tło omija opisane komórki i drogę kamery do przybliżanego celu,
   - przy przybliżonym osoczu: trzy duże modele białek, „rybie oko”, ramki białek zamiast ramek krwinek, podziałka dla odległości celu,
   - aktualizują się shadery osocza (`plasma.js`),
   - renderuje się `EffectComposer` (RenderPass → BokehPass → UnrealBloomPass → „rybie oko” (`fisheye.js`, tylko przy osoczu) → OutputPass),
   - rysują się linie odnośników (`callouts.js`) i – przy otwartym słowniczku – widoczne miniatury (`glossary-thumbs.js`).

## Jednostki i układ

- 1 jednostka sceny ≈ 1 µm. Kamera stoi w (0,0,0) i patrzy w −Z.
- Komórki tła żyją w pudle `BOX` (`flow.js`): x ±95, y ±48, z od −18 do −170. Płyną w +X i zawijają się na krawędzi.
- Opisane komórki (`featured` w `main.js`) mają docelowe miejsce na ekranie `ndc` (−1…1) i odległość `dist`; ich pozycje w świecie są przeliczane przy każdej zmianie rozmiaru. Na wąskich ekranach używane jest `ndcSmall`.
- Białka w scenie są mocno powiększone (w rzeczywistości kilka–kilkadziesiąt nm).

## Losowość

`random.js` to generator z ziarnem (seed 7). Kolejność tworzenia obiektów w `main.js` ustala sekwencję liczb, więc scena wygląda tak samo przy każdym uruchomieniu: komórki → tło → osocze → białka tła → warianty → modele białek → granulocyty. Nowe obiekty dodawać na końcu, inaczej zmieni się układ sceny. Przy przenoszeniu kodu między plikami warto porównać sumę kontrolną geometrii (tak sprawdzono podział z 2026-12-13 – geometria identyczna).

## Komórki (`cells.js`, `variants.js`)

- **Erytrocyt** – `LatheGeometry` z profilu Evansa–Funga; materiał `MeshPhysicalMaterial` z sheen, clearcoat i proceduralnym bump mapem w rzucie trójpłaszczyznowym (`triplanarBump` – podmienia `dHdxy_fwd` w shaderze three.js; bez UV). Skala wzoru: `TRI_SCALE`. Zależy od tekstu chunku `bumpmap_pars_fragment` w three.js 0.170 – przy zmianie wersji sprawdzić, czy podmiana nadal trafia.
- **Leukocyt** – ikosfera (szczegółowość 48, liczona raz: `ico48()`) z kilkuset gaussowskimi wypustkami (`blobHeights` – siatka przestrzenna zamiast sprawdzania wszystkich par); kolor wierzchołków przyciemnia zagłębienia. `wbcGeometry(r, liczba, opcje)` – wspólna dla wariantów (`extra` – dodatkowy kształt, np. fałdy).
- **Trombocyt** – spłaszczona ikosfera z kilkunastoma długimi wypustkami.
- **Warianty** (`variants.js`): retikulocyt (płytszy profil, grudkowate zniekształcenie, umowny fioletowy odcień), limfocyt, monocyt; granulocyty – neutrofil (fałdy), eozynofil (gładszy, wybrzuszenia), bazofil (grudkowaty). Fałdy błony: `foldsOf` / `foldHeight`. Każdy wariant ma `zr` (rozmiar dla kamery), opcjonalnie `rad` (strefa omijania przez tło); `hidden` – model ogólny bez własnego przycisku.

## Białka osocza (`protein-shapes.js`, `proteins.js`)

- `protein-shapes.js` – kształty z kulek (`IcosahedronGeometry`, kolor wierzchołków): albumina, globulina IgG, fibrynogen. `shell()` losuje kulki tylko przy powierzchni bryły; `mergeVisible` pomija trójkąty schowane w całości w sąsiedniej kulce lub trzonie (promień wpisany wielościanu `inr(d)`). `BG` – prostsze kulki dla tła, `HI` – dla modeli w osoczu.
- `proteins.js` – białka tła (`InstancedMesh`) i `createPlasmaModels`: trzy modele w osoczu (`update(T, środek, f)`, `items` c5–c7 z `parent` = osocze, `setStyle`, `ribbon(i)`).

## Modele wstążkowe (`ribbons.js`, `js/data/struktury.js`)

- `struktury.js` – z plików mmCIF RCSB PDB: położenia Cα (liczby całkowite w 0,1 Å) i struktura drugorzędowa z `_struct_conf` (helisy) i `_struct_sheet_range` (kartki β), łańcuch po łańcuchu; przerwy (Cα dalej niż 4,3 Å) dzielą łańcuch na odcinki. Albumina: łańcuch A 1AO6; IgG1: H, K, L, M 1HZH; fibrynogen: A–F (jedna cząsteczka) 3GHG.
- `ribbonGeometry(klucz, promień, merge)` – krzywa Catmull-Rom przez Cα (6 próbek na resztę), przekrój eliptyczny: helisa szeroka i płaska, kartka β płaska z grotem (zygzak Cα wygładzony), reszta – rurka. Wynik wyśrodkowany i przeskalowany do promienia modelu z kulek.
- Liczone dopiero przy pierwszym wyborze „Wstążki (PDB)”, raz dla osocza i słowniczka.

## Przybliżanie i przełącznik (`zoom.js`, `switcher.js`, `fisheye.js`)

- `zoom.js` – `RADIUS` (odległość kamery = 3,2 × promień, nadpisywana przez `zr` wariantu), wygładzony cel `sm`, ostrość na przedniej powierzchni (`odległość − 0,85 × promień`); cele dodatkowe `extra` (białka – powrót do rodzica); `warp` – przeliczenie punktu kliknięcia przy „rybim oku”. Zwraca `{ apply, reset, zoomTo, info }` i woła `onChange(cel)`.
- `switcher.js` – przyciski pod ramką przybliżonego elementu: warianty komórek (`variants`) albo styl białek (`STYLES`); umieszczenie pod ramką, a gdy brak miejsca – nad nią (przy osoczu podziałka liczy się jako zajęte miejsce).
- `fisheye.js` – shader (`s` = siła; środek powiększony 1/(1−s)), `fisheyeSourceNdc` (ekran → obraz sceny, dla kliknięć) i `fisheyeNdc` (odwrotnie, dla linii odnośników).
- Korytarz kamery: przy przybliżeniu tło omija kulę na środku odcinka kamera → cel (`corridor` w `main.js`).

## Podziałka (`main.js` – `drawScale`)

- W widoku ogólnym liczona dla odległości opisanego erytrocytu (`pxAt(dist)`); belka – największa z `UNITS` (10 µm … 50 nm), która mieści się w 35% szerokości; „Zbliżenie” proporcjonalnie do 5 000×.
- Przy osoczu i białkach (klasa `plz` na widoku): odległość celu (płynnie od widoku ogólnego) i powiększenie środka przez „rybie oko”; dopisek „białka nie w skali” (na telefonie, gdzie „Zbliżenie” jest ukryte – osobny element `.nis`). Przy przybliżonych komórkach ukryta. DOM przebudowywany tylko przy zmianie wyniku.

## Ocena wyników (`js/data/ocena.js`, `js/data/normy.js`, `js/ui/results.js`)

- `normy.js` – `PARAMS`: zakres dla kobiet i mężczyzn (`range.k`, `range.m`), opcjonalnie próg alarmowy (`severe` – HGB, HCT, WBC, PLT), opisy `low`/`high`, `severeLow`/`severeHigh`, `max` (HCT: 100); `PATTERNS` – wzorce interpretacji; `SOURCES`.
- `ocena.js` – czysta logika: `parseValue` (przecinek, HGB mmol/l × 1,611 → g/dl, HCT < 1 jako ułamek), `severe` (próg alarmowy – porównanie dokładne), `assess` (zakres typowy – wpisana wartość względem granic zaokrąglonych tak jak w podpowiedzi, 0,01; zakres z wydruku – `exact`, granice dokładnie jak wpisane), `patterns` (z grupy pierwszy pasujący; pancytopenia wyklucza osobne opisy leukocytów i płytek; parametr w zakresie alarmowym → pilny komunikat i `nextUrgent`), `summaryLevel` (`bad` > `urg` – pilny wzorzec > `warn` > `ok`), `sceneDensity` (scena według wyników).
- `results.js` – formularz, ocena częściowa przy błędnych polach (`aria-invalid`), przeliczanie po każdej zmianie, zakresy z wydruku (zastępują typowe, progi alarmowe zostają), wydruk: przed drukiem ocena przeliczana synchronicznie i kopiowana do `#printArea` (okno modalne nie dzieli się na strony); przycisk drukuje tylko, gdy jest oceniony wynik. Po ocenie wysyła zdarzenie `wyniki` (`{rbc, wbc, plt, sex}` albo `null`).
- `results-scene.js` – na zdarzenie `wyniki` ustawia `flow.setDensity(sceneDensity(d))`; `flow.js` ma pojemność `CAP` = 3×, dodatkowe stany tworzy dopiero przy potrzebie (układ w normie bez zmian). Przycisk `#resScene` przywraca normę.
- Prawy panel („Liczebność”, „Parametry kluczowe”) generuje `panels.js` z `normy.js` – panel i ocena zawsze zgodne. Nic nie jest zapisywane ani wysyłane. Zmiana zakresów lub opisów: tylko `normy.js` (tam też źródła); testy pokażą, co trzeba poprawić.

## Słowniczek: widok SEM

- Karty komórek mają przełącznik `.gsem` („Model 3D / SEM”), obsługiwany w `panels.js` (działa bez WebGL); render w stylu SEM przełącza zdarzenie `gl-sem` w `glossary-thumbs.js` (`semMaterial()` przez `scene.overrideMaterial`: szarości, jaśniejsze krawędzie, światło od strony detektora, ziarno).
- `data-photo="assets/sem/…jpg"` (i `data-alt`, opcjonalnie `data-note`) na `.gsem` – w widoku SEM zdjęcie zamiast modelu. Zdjęcia w `assets/sem/` (erytrocyt, leukocyt, limfocyt, trombocyt) to wycinki zdjęć SEM w domenie publicznej, 400×400 px.
- Bez sceny 3D (brak `data-scene="ok"`) przełączniki wymagające 3D są ukryte, a karty ze zdjęciem otwierają się od razu na zdjęciu.

## Tryb offline (`sw.js`)

- `VERSION` – lokalnie `'dev'`: service worker nic nie zapisuje ani nie podmienia. Przy publikacji GitHub Actions wpisuje skrót commitu; nowa wersja `sw.js` = instalacja nowej kopii plików (`FILES`, pobierane z pominięciem pamięci HTTP), a przy aktywacji usunięcie starych kopii `analiza-krwi-*` (inne aplikacje pod tą samą domeną zostają).
- Zapytania o pliki z `FILES` są podawane z kopii (bez ponownego pobierania przy każdej wizycie); pozostałe – zwykłe pobieranie przez przeglądarkę.
- `LICENSE` (bez rozszerzenia – serwer może go podać do pobrania) service worker podaje jako `text/plain; charset=utf-8`, więc otwiera się w karcie. Link „Licencja” (`#licLink`, `panels.js`): bez sieci (`navigator.onLine`) – kopia offline; w sieci kliknięcie otwiera kartę od razu i sprawdza (do 2,5 s, `no-cors`), czy GitHub odpowiada – tak: plik na GitHubie, nie: kopia offline.
- Nowy plik strony trzeba dopisać do `FILES` – test `tests/offline.test.js` to sprawdza. Rejestracja na końcu `index.html` (tylko http/https).

## Testy i publikacja

- `tests/` – `node:test`, bez pakietów (`npm test`): `ocena.test.js` (wartości, progi pod/na/nad, granice, wzorce, podsumowanie, scena według wyników, spójność norm), `grupy.test.js` (zgodność AB0/RhD), `offline.test.js` (lista `FILES` kontra pliki strony i odwołania w `index.html`, wersja kopii).
- `.github/workflows/static.yml`: zadanie `test` (Node 22, Ubuntu i Windows) → `deploy` (`needs: test`; wpisanie wersji do `sw.js`; pomijane dla pull requestów).

## Wydajność

- `cull.js`: po ustawieniu kamery (`culler.update()`) `flow.js` i `proteins.js` zapisują do `InstancedMesh` tylko sztuki w kadrze (zbite na początek bufora, `count` = liczba widocznych; ruch liczony dla wszystkich). `frustumCulled = false` – odrzucanie robione ręcznie.
- Białka: `mergeVisible` (mniej trójkątów bez zmiany obrazu); leukocyty: `blobHeights` i `ico48()` (szybszy start, geometria identyczna).
- `glossary-thumbs.js`: `IntersectionObserver` – rysowane tylko miniatury widoczne w oknie.
- W pauzie klatka jest rysowana tylko przy zmianie kamery, ostrości lub rozmiaru.

## Kontrola modeli

Modele komórek sprawdzono doktorem modeli z GameLaboratory (`tools/doctor/modeldoctor.js`, `examine(root, opts)`), każdy jako osobny model. Geometrie mają `userData.closed = true`, więc doktor traktuje je jako zamknięte bryły (testy `inverted` i `seethrough`). Wynik 2026-12-12: erytrocyt, oba leukocyty i trombocyt bez zgłoszeń. Wcześniejsza wersja erytrocytu (profil w odwrotnej kolejności) miała prawdziwe błędy `inverted` i `seethrough` – poprawione w `cells.js`. Przy ponownym sprawdzaniu: katalog `vendor/three/addons` w GameLaboratory nie ma `utils/BufferGeometryUtils.js` – trzeba go podpiąć z pakietu `three`.

## Okna, pauza, awaria sceny

- Słowniczek i wyniki to natywne `<dialog>` otwierane `showModal()` (tło nieaktywne, Esc zamyka, fokus wraca na przycisk menu). Podpowiedzi (`tooltips.js`) dołączane są do otwartego okna albo elementu pełnego ekranu.
- Pauza (`#pause`, widoczna po uruchomieniu sceny): czas sceny `T` stoi. Przy `prefers-reduced-motion: reduce` start wstrzymany i bez paralaksy kursora.
- Gdy moduł sceny się nie wczyta (`onerror`) albo brak WebGL: `window.sceneFailed(komunikat)` z `index.html` – komunikat w widoku, ekran startowy znika (`window.hideSplash`), reszta strony działa (formularz bez wzmianki o scenie, słowniczek ze zdjęciami SEM).

## Telefony

`main.js` wykrywa `(max-width:700px), (pointer:coarse)` i wtedy zmniejsza: pixel ratio (1.25), liczbę komórek (170/70/4 zamiast 300/110/6), drobinek osocza (1300 zamiast 2200) i białek tła. Układ na telefon jest w `css/view.css` (sekcja „Telefon” i reguły do 480 / 360 px), słowniczek wg orientacji – w `css/glossary.css`.

## Miejsca do strojenia

| Co | Gdzie |
|---|---|
| Kolory tła i mgły, ekspozycja | `main.js` – początek |
| Światła | `main.js` – sekcja „Światła” |
| Głębia ostrości (focus, aperture, maxblur) | `main.js` – `BokehPass`; ostrość przy przybliżeniu – `zoom.js` |
| Bloom (siła, promień, próg) | `main.js` – `UnrealBloomPass` |
| Siła „rybiego oka” | `main.js` – `FISH` |
| Liczba komórek tła | `flow.js` – `counts`, `main.js` – wariant dla telefonów |
| Wstęgi osocza | `plasma.js` – `RIBBONS` |
| Warianty komórek (kształt, rozmiar, opisy przycisków) | `variants.js` |
| Białka (liczba, kształt, kolory, położenie modeli w osoczu) | `protein-shapes.js` – funkcje `…Geo`; `proteins.js` – `counts`, `spots` |
| Przybliżanie (odległość, szybkość) | `zoom.js` – `RADIUS`, `sm` |
| Podziałka | `main.js` – `drawScale`, `UNITS` |
| Dane w panelach | `js/data/wyniki.js`; zakresy, progi, opisy, wzorce – `js/data/normy.js` |
| Grupy krwi | `js/data/grupy.js` – reguły; widok – `panels.js` |
| Treść słowniczka i opisów | `index.html`; miniatury i odległość kamery – `glossary-thumbs.js` (`items`, kolejność = numery `gt0…gt12`) |

## SEO i udostępnianie

`index.html` zawiera opis, słowa kluczowe, `canonical`, Open Graph, Twitter Card i dane strukturalne JSON-LD (`WebApplication`). Miniatura: `assets/og-image.jpg` (1200×630). Do tego `robots.txt`, `sitemap.xml` i `manifest.webmanifest`. Adres strony (`https://lexsalus.github.io/BloodTest/`) jest wpisany w `index.html` (canonical, Open Graph, Twitter, JSON-LD), `robots.txt` i `sitemap.xml`.
