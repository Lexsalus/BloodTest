# Architektura

## Przepływ

1. `index.html` wczytuje style (fonty lokalnie: `css/fonts.css` → `assets/fonts`, tylko podzbiory latin i latin-ext), `importmap` z Three.js (lokalnie z `vendor/three`; przy zmianie wersji podmienić `build/three.module.js` i pliki w `addons/` – tylko te, które importuje kod, wraz z zależnościami) i moduły:
   - `js/ui/panels.js` – część bez WebGL (panele, grupa krwi, menu, słowniczek, pełny ekran); rysuje się od razu,
   - `js/ui/tooltips.js` – podpowiedzi, `js/ui/results.js` – okno wyników badań,
   - `js/main.js` – scena 3D.
2. `main.js` tworzy renderer, scenę, światła, komórki, osocze i post-processing, kompiluje shadery (`renderer.compile`), a potem uruchamia pętlę `frame()`.
   Między etapami zgłasza postęp przez `window.splashProgress(procent, opis)` (funkcja z `index.html`) i oddaje klatkę (`await tick()`), żeby pasek na ekranie startowym się odświeżał. Po pierwszej klatce ekran startowy znika (najwcześniej ok. 2,5 s od wejścia, żeby dało się przeczytać wskazówkę). Jeśli WebGL jest niedostępny albo moduły się nie wczytają – patrz „Okna, pauza, awaria sceny”.
3. W każdej klatce:
   - liczona jest pozycja kamery (lekkie kołysanie + paralaksa myszy) i ewentualne przybliżenie (`zoom.js`); w pauzie czas sceny stoi,
   - poruszają się opisane komórki i komórki tła (`flow.js`),
   - aktualizują się shadery osocza (`plasma.js`),
   - poruszają się białka osocza (`proteins.js`), a przy przybliżonym osoczu – trzy duże modele,
   - renderuje się `EffectComposer` (RenderPass → BokehPass → UnrealBloomPass → „rybie oko” (`fisheye.js`, włączane tylko przy osoczu) → OutputPass),
   - rysują się linie odnośników (`callouts.js`; elementy SVG tworzone raz, ramki mierzone tylko po zmianie rozmiaru) i – przy otwartym słowniczku – miniatury (`glossary-thumbs.js`).

## Jednostki i układ

- 1 jednostka sceny ≈ 1 µm. Kamera stoi w (0,0,0) i patrzy w −Z.
- Komórki tła żyją w pudle `BOX` (`flow.js`): x ±95, y ±48, z od −18 do −170. Płyną w +X i zawijają się na krawędzi.
- Opisane komórki (`featured` w `main.js`) mają docelowe miejsce na ekranie `ndc` (−1…1) i odległość `dist`; ich pozycje w świecie są przeliczane przy każdej zmianie rozmiaru. Na wąskich ekranach używane jest `ndcSmall`.
- Komórki tła są odpychane od opisanych komórek, żeby ich nie zasłaniały.

## Losowość

`random.js` to generator z ziarnem (seed 7). Kolejność tworzenia obiektów w `main.js` ustala sekwencję liczb, więc scena wygląda tak samo przy każdym uruchomieniu. Zmiana kolejności lub liczby obiektów zmienia układ sceny.

## Komórki (`cells.js`)

- **Erytrocyt** – `LatheGeometry` z profilu Evansa–Funga; materiał `MeshPhysicalMaterial` z sheen, clearcoat i proceduralnym bump mapem w rzucie trójpłaszczyznowym (`triplanarBump` – podmienia `dHdxy_fwd` w shaderze three.js; wzór z trzech osi bryły mieszany wg kierunku powierzchni, bez UV). Skala wzoru: `TRI_SCALE`. Uwaga: zależy od tekstu chunku `bumpmap_pars_fragment` w three.js 0.170 – przy zmianie wersji three.js sprawdzić, czy podmiana nadal trafia.
- **Leukocyt** – ikosfera (szczegółowość 48) z kilkuset gaussowskimi wypustkami; kolor wierzchołków przyciemnia zagłębienia.
- **Trombocyt** – spłaszczona ikosfera z kilkunastoma długimi wypustkami.
- **Warianty** (`createVariants`, tworzone po całej scenie, więc nie zmieniają układu tła): retikulocyt (płytszy profil, grudkowate zniekształcenie, umowny fioletowy odcień), limfocyt (mniejszy, gęste krótkie wypustki), monocyt (większy, nieregularny, fałdy błony). Każdy wariant ma `zr` (rozmiar dla kamery) i opcjonalnie `rad` (strefa omijania przez tło); `hidden` – model ogólny bez własnego przycisku.

## Białka osocza (`proteins.js`)

- Każda cząsteczka to scalone kulki (`IcosahedronGeometry`) z kolorem wierzchołków. `shell()` losuje kulki tylko przy powierzchni bryły (wnętrze pomijane), z różnym rozmiarem i zachodzeniem.
- Tło: `InstancedMesh` z prostszymi kulkami (`BG`); modele w osoczu: gęstsze i gładsze (`HI`), ciemniejszy materiał (złote światło osocza rozjaśniało kolory).
- `createPlasmaModels` zwraca `update(T, środek, f)` i `items` (c5–c7) – cele przybliżania (z `parent` = osocze) i odnośników.

## Modele wstążkowe (`ribbons.js`, `js/data/struktury.js`)

- `struktury.js` – z plików mmCIF RCSB PDB: położenia Cα (liczby całkowite w 0,1 Å) i struktura drugorzędowa z `_struct_conf` (helisy) i `_struct_sheet_range` (kartki β), łańcuch po łańcuchu; przerwy (Cα dalej niż 4,3 Å) dzielą łańcuch na odcinki. Albumina: łańcuch A 1AO6; IgG1: H, K, L, M 1HZH; fibrynogen: A–F (jedna cząsteczka) 3GHG.
- `ribbonGeometry(klucz, promień, merge)` – krzywa Catmull-Rom przez Cα (6 próbek na resztę), przekrój eliptyczny: helisa szeroka i płaska, kartka β płaska z grotem w ostatniej reszcie (zygzak Cα wygładzony), reszta – rurka. Orientacja wstęgi z dwusiecznej sąsiednich Cα. Wynik wyśrodkowany i przeskalowany do promienia modelu z kulek.
- Liczone dopiero przy pierwszym wyborze „Wstążki (PDB)”, raz dla osocza i słowniczka (`createPlasmaModels().ribbon(i)`; `setStyle` dla modeli w osoczu). Przełącznik w osoczu: `STYLES` w `main.js`; w kartach słowniczka: `.gsty` w `index.html`, obsługa w `glossary-thumbs.js`.

## Scena według wyników, tryb offline

- Scena wg wyników: `results.js` po ocenie wysyła zdarzenie `wyniki` (`{rbc, wbc, plt, sex}` w jednostkach oceny, `null` po wyczyszczeniu). `main.js` liczy krotność względem środka normy (`MID`, ograniczone do 0,15–3) i woła `flow.setDensity`. `flow.js` ma pojemność `CAP` = 3× (InstancedMesh), a dodatkowe stany komórek tworzy dopiero przy potrzebie – układ sceny w normie bez zmian. Przycisk `#resScene` przywraca normę.
- „Rybie oko” a kliknięcia: `createZoom({ warp })` – `fisheyeSourceNdc` przelicza punkt ekranu na punkt obrazu sceny (to samo co shader), linie odnośników – `fisheyeNdc` (odwrotnie).
- Korytarz kamery: przy przybliżeniu `flow` i `proteins` omijają też kulę na środku odcinka kamera → cel (`corridor` w `main.js`).
- Offline (`sw.js`): przy instalacji zapisuje pliki z `FILES`; zapytania z tej samej domeny – najpierw sieć (i odświeżenie kopii), przy braku sieci kopia; strona startowa jako zastępstwo tylko dla nawigacji. Przy aktywacji usuwa wyłącznie stare kopie `analiza-krwi-*`. Nowy plik strony trzeba dopisać do `FILES`. Rejestracja na końcu `index.html` (tylko http/https).
- Interpretacja wyników: `PATTERNS` w `normy.js` (`when(stan)`, `group` – z grupy tylko pierwszy pasujący; pancytopenia wyklucza osobne opisy leukocytów i płytek; `params` – gdy któryś jest w zakresie alarmowym, wzorzec dostaje pilny komunikat i `nextUrgent` zamiast `next`; `text`/`causes` mogą być funkcjami stanu). Progi alarmowe (`severe`) – porównanie dokładne w jednostce oceny; zakres referencyjny – wpisana wartość względem granic zaokrąglonych tak jak w podpowiedzi (0,01, `bound` w `results.js`). Pilny wzorzec podnosi podsumowanie (`urg`). Przed drukiem ocena jest przeliczana synchronicznie. Wydruk: przed drukiem treść oceny kopiowana do `#printArea` (okno modalne nie dzieli się na strony), styl `@media print` w `results.css`.

## Słowniczek: widok SEM

- Karty komórek mają przełącznik `.gsem` („Model 3D / SEM”), obsługiwany w `panels.js` (działa bez WebGL); render w stylu SEM przełącza zdarzenie `gl-sem` w `glossary-thumbs.js`. `main.js` po starcie sceny ustawia `<html data-scene="ok">` – bez tego przełączniki wymagające 3D są ukryte. Bez zdjęcia miniatura renderuje się materiałem `semMaterial()` z `glossary-thumbs.js` (`scene.overrideMaterial`): szarości, jaśniejsze krawędzie zależne od kąta patrzenia, światło od strony detektora, ziarno.
- Z atrybutem `data-photo="assets/sem/…jpg"` (i `data-alt`, opcjonalnie `data-note` – własny dopisek) na `.gsem` karta pokazuje w widoku SEM zdjęcie zamiast modelu. Zdjęcia w `assets/sem/` (erytrocyt, leukocyt, limfocyt, trombocyt) to wycinki zdjęć SEM w domenie publicznej, 400×400 px.

## Ocena wyników i testy

- `js/ui/ocena.js` – czysta logika (bez DOM): `parseValue`, `severe`, `assess`, `bound`, `patterns`, `summaryLevel`. `results.js` woła ją z bieżącą jednostką HGB i buduje HTML.
- `tests/` – `node:test`: `ocena.test.js` (wartości, progi, granice, wzorce, podsumowanie, spójność danych norm), `grupy.test.js` (zgodność AB0/RhD), `offline.test.js` (lista `FILES` w `sw.js` kontra pliki strony i odwołania w `index.html`). `npm test`.
- `.github/workflows/static.yml`: zadanie `test` (Node 22) → `deploy` (`needs: test`, pomijane dla pull requestów).

## Wydajność

- `cull.js`: po ustawieniu kamery (`culler.update()`) `flow.js` i `proteins.js` zapisują do `InstancedMesh` tylko sztuki, których kula otaczająca jest w kadrze (zbite na początek bufora, `count` = liczba widocznych; ruch liczony dla wszystkich). `frustumCulled = false` – odrzucanie robione ręcznie. Erytrocyty mają kolor w stanie (`s.col`), kopiowany razem z macierzą.
- `proteins.js` – `mergeVisible`: trójkąt kulki jest pomijany, gdy wszystkie trzy wierzchołki leżą wewnątrz jednej sąsiedniej bryły wypukłej (kulka – promień wpisany wielościanu `inr(d)`, trzon globuliny – odcinek z promieniem). Bez wpływu na obraz.
- `cells.js` – `blobHeights`: wypustki dodawane w tej samej kolejności, ale tylko do wierzchołków z sąsiednich komórek siatki (rozmiar 0,45 ≥ cięciwa dla progu 0,9) – geometria identyczna z dawną pętlą (sprawdzone sumą kontrolną). `ico48()` – ikosfera bazowa liczona raz.
- `glossary-thumbs.js`: `IntersectionObserver` – rysowane tylko miniatury widoczne w oknie.

## Kontrola modeli

Modele komórek sprawdzono doktorem modeli z GameLaboratory (`tools/doctor/modeldoctor.js`, `examine(root, opts)`), każdy jako osobny model. Geometrie mają `userData.closed = true`, więc doktor traktuje je jako zamknięte bryły (testy `inverted` i `seethrough`). Wynik 2026-12-12: erytrocyt, oba leukocyty i trombocyt bez zgłoszeń. Wcześniejsza wersja erytrocytu (profil w odwrotnej kolejności) miała prawdziwe błędy `inverted` i `seethrough` – poprawione w `cells.js`.

Uwaga przy ponownym sprawdzaniu: katalog `vendor/three/addons` w GameLaboratory nie ma `utils/BufferGeometryUtils.js`, którego używa `cells.js` – trzeba go podpiąć z pakietu `three`.

## Okna, pauza, awaria sceny

- Słowniczek i wyniki to natywne `<dialog>` otwierane `showModal()` (górna warstwa: tło nieaktywne, Esc zamyka, fokus wraca na przycisk menu). Podpowiedzi (`tooltips.js`) dołączane są do otwartego okna albo elementu pełnego ekranu, żeby były widoczne.
- Pauza (`#pause` w `main.js`, widoczna dopiero po uruchomieniu sceny): czas sceny `T` stoi, a klatka jest rysowana tylko przy zmianie kamery, ostrości lub rozmiaru. Przy `prefers-reduced-motion: reduce` start wstrzymany i bez paralaksy kursora.
- Gdy moduł sceny się nie wczyta (`onerror`) albo brak WebGL: `window.sceneFailed(komunikat)` z `index.html` – komunikat w widoku, ekran startowy znika (`window.hideSplash`), reszta strony działa.

## Telefony

`main.js` wykrywa `(max-width:700px), (pointer:coarse)` i wtedy zmniejsza: pixel ratio (1.25), liczbę komórek (170/70/4 zamiast 300/110/6) i drobinek osocza (1300 zamiast 2200). Układ na telefon jest w `css/view.css` (sekcja „Telefon” i reguły do 480 / 360 px), słowniczek wg orientacji – w `css/glossary.css`.

## Miejsca do strojenia

| Co | Gdzie |
|---|---|
| Kolory tła i mgły, ekspozycja | `main.js` – początek |
| Światła | `main.js` – sekcja „Światła” |
| Głębia ostrości (focus, aperture, maxblur) | `main.js` – `BokehPass`; ostrość przy przybliżeniu – `zoom.js` |
| Bloom (siła, promień, próg) | `main.js` – `UnrealBloomPass` |
| Liczba komórek tła | `flow.js` – `counts`, `main.js` – wariant dla telefonów |
| Wstęgi osocza | `plasma.js` – `RIBBONS` |
| Dane w panelach (wiersze, podpowiedzi, skład krwi) | `js/data/wyniki.js`; zakresy – `js/data/normy.js` |
| Grupy krwi (antygeny, przeciwciała, zgodność) | `js/data/grupy.js` – reguły; widok – `panels.js` |
| Podziałka µm | `main.js` – `layout()` |
| Przybliżanie (odległość, szybkość, przycisk „Wróć”) | `zoom.js` – `RADIUS` (odległość kamery = 3,2 × promień, nadpisywana przez `zr` wariantu), wygładzony cel `sm`; cele dodatkowe `extra` (białka, z `parent` – powrót do rodzica); zwraca `{ apply, reset, zoomTo, info }` i woła `onChange(cel)`; podpisy elementów wołają `zoomTo` |
| Siła „rybiego oka” | `main.js` – `FISH` |
| Białka (liczba, kształt, kolory, położenie modeli w osoczu) | `proteins.js` – `counts`, funkcje `…Geo`, `spots` |
| Treść słowniczka i opisów | `index.html` (liczebność w słowniczku – z `normy.js`); miniatury i odległość kamery – `glossary-thumbs.js` (`items`, kolejność = numery `gt0…gt9`) |

## Ocena wpisanych wyników (`js/ui/results.js`, `js/data/normy.js`)

- Każdy parametr w `PARAMS`: zakres dla kobiet i mężczyzn (`range.k`, `range.m`), opcjonalnie próg znacznego odchylenia (`severe: [dół, góra]` – tylko HGB, HCT, WBC, PLT), opisy `low`/`high` i `severeLow`/`severeHigh`.
- Poziomy: najpierw stały próg `severe` (czerwony – niezależnie od zakresu, także z wydruku), potem zakres: w zakresie → ✓, poza → żółty. Podsumowanie bierze najgorszy poziom. Błędne pola są oznaczane (`aria-invalid`), a poprawne nadal oceniane („ocena częściowa”). `max` w parametrze (HCT: 100) odrzuca wartości niemożliwe.
- Po wyświetleniu oceny każda zmiana w formularzu przelicza ją od razu.
- Przeliczenia: HGB w mmol/l × 1,611 → g/dl; HCT < 1 traktowany jako ułamek (× 100).
- Zakres z wydruku (przełącznik „Mam zakresy z wydruku laboratorium”): gdy obie granice wpisane, zastępuje zakres typowy; w tej samej jednostce co wynik (te same przeliczenia). Progi `severe` pozostają stałe.
- Prawy panel („Liczebność”, „Parametry kluczowe”) generuje `panels.js` z `normy.js` – panel i ocena zawsze zgodne.
- Nic nie jest zapisywane (bez localStorage) ani wysyłane.
- Zmiana zakresów lub opisów: tylko `normy.js` (tam też źródła). Przy zmianie zakresów warto zaktualizować podpowiedzi parametrów.

## SEO i udostępnianie

`index.html` zawiera opis, słowa kluczowe, `canonical`, Open Graph, Twitter Card i dane strukturalne JSON-LD (`WebApplication`). Miniatura: `assets/og-image.jpg` (1200×630). Do tego `robots.txt`, `sitemap.xml` i `manifest.webmanifest`. Adres strony (`https://lexsalus.github.io/BloodTest/`) jest wpisany w `index.html` (canonical, Open Graph, Twitter, JSON-LD), `robots.txt` i `sitemap.xml`.
