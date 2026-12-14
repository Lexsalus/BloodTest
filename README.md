# Analiza krwi 3D

Animowany panel analizy krwi w stylu futurystycznego HUD. Działa w przeglądarce, w czasie rzeczywistym (Three.js, WebGL).

**Strona:** https://lexsalus.github.io/BloodTest/

![Analiza krwi 3D](assets/og-image.jpg)

## Co jest na stronie

### Scena 3D
- **Widok mikroskopowy.** Płyną w nim erytrocyty (dwuwklęsłe krążki), leukocyty z wypustkami, kolczaste trombocyty, złote osocze i białka osocza zbudowane z kulek: albumina (nieregularne „serce”), globuliny (ziarniste „Y”) i fibrynogen (spirala trzech łańcuchów ze zgrubieniami). Materiały PBR, bloom, głębia ostrości i mgła.
- **Odnośniki.** Ramki opisów połączone liniami z poruszającymi się komórkami.
- **Przybliżanie.** Kliknięcie (lub dotknięcie) opisanego elementu – erytrocytu, leukocytu, trombocytu albo osocza – lub jego ramki (także klawiaturą) płynnie podsuwa do niego kamerę; ostrość pada na przednią powierzchnię komórki, a komórki tła omijają drogę kamery. W trakcie przybliżenia kliknięcie innego elementu przenosi kamerę na niego. Powrót: kliknięcie obok, przycisk „Wróć” albo `Esc`. Komórki tła nie reagują.
- **Wygląd przybliżonej komórki.** Przełącznik pod ramką: erytrocyt – Dojrzały / Retikulocyt; leukocyt – Limfocyt / Monocyt / Neutrofil / Eozynofil / Bazofil (ponowne kliknięcie – model ogólny). Kamera dopasowuje odległość do wielkości wariantu.
- **Przybliżone osocze.** Obraz „rybie oko” (środek powiększony), w osoczu unoszą się trzy duże modele białek, a ramki krwinek ustępują ramkom albuminy, globulin i fibrynogenu. Kliknięcie białka lub jego ramki przybliża cząsteczkę; „Wróć”, `Esc` albo kliknięcie obok wracają do osocza. Przełącznik pod ramką osocza: **Kulki** (model poglądowy) albo **Wstążki (PDB)** – model wstążkowy z eksperymentalnych struktur: helisy jako spirale, kartki β jako strzałki.
- **Podziałka.** Liczona z kamery (1 jednostka sceny = 1 µm). W widoku ogólnym 10, 5, 2 albo 1 µm, zależnie od szerokości. Przy przybliżonym osoczu i białkach zostaje i się dostosowuje (aż do nanometrów, z powiększeniem widoku), z dopiskiem „białka nie w skali” – białka są w scenie mocno powiększone. Przy przybliżonych komórkach jest ukryta.
- **Scena według wyników.** Po ocenie wyników liczba erytrocytów, leukocytów i płytek tła odpowiada wpisanym wartościom (względem środka normy); przycisk ze strzałką w prawym górnym rogu przywraca normę.
- **Pauza.** Przycisk w prawym górnym rogu; przy systemowym ustawieniu „ogranicz ruch” animacja startuje wstrzymana.
- **Pełny ekran.** Dwa przyciski: cała strona (jak F11) albo tylko scena – bez nagłówka i prawej kolumny, z menu zostaje słowniczek.

### Słowniczek
Okno z obracającymi się modelami i opisami: erytrocyt, retikulocyt, leukocyt, limfocyt, monocyt, neutrofil, eozynofil, bazofil, trombocyt, próbka osocza, albumina, globuliny, fibrynogen.
- Karty komórek – przełącznik **Model 3D / SEM**: prawdziwe zdjęcie ze skaningowego mikroskopu elektronowego (erytrocyt, leukocyt, limfocyt, trombocyt; domena publiczna) albo – gdzie zdjęcia brak – obraz w tym stylu wygenerowany z modelu (tak podpisany).
- Karty białek – przełącznik **Kulki / Wstążki (PDB)**.
- Układ zależy od orientacji ekranu (poziomo – przewijanie w bok, pionowo – w dół). Modele to wizualizacja poglądowa.

### Wyniki badań
- **Wprowadź wyniki badań** (lewe menu, pod „Widok mikroskopowy”): wartości morfologii porównane z typowymi zakresami dla dorosłych (zależnie od płci) albo z zakresami z wydruku laboratorium – ✓, żółty lub czerwony wykrzyknik z opisem i zaleceniem konsultacji z lekarzem. Stałe progi alarmowe działają zawsze. Dane nie opuszczają przeglądarki.
- **Co może oznaczać taki układ wyników** – opisy połączeń parametrów (np. niedokrwistość z małymi krwinkami, pancytopenia) z najczęstszymi przyczynami i dalszymi badaniami, bez procentów. Przy wartości alarmowej lub pilnym układzie wyników – wyraźne zalecenie szybkiego kontaktu z lekarzem, także w podsumowaniu.
- **Wydruk / zapis jako PDF** – nagłówek z datą, ocena, interpretacja i źródła.
- Narzędzie poglądowe, nie diagnoza.

### Pozostałe
- **Grupa krwi.** Strzałki ‹ › przełączają 8 grup (AB0 × RhD); kliknięcie grupy w wierszach zgodności też przełącza kartę. Antygeny, przeciwciała (z anty-D) i zgodność krwinek – od kogo przyjąć, komu oddać – wyliczają się z reguł (uproszczenie AB0/RhD, z wyjaśnieniem przy anty-D).
- **Panele wyników.** Skład krwi (objętościowo), liczebność krwinek i parametry kluczowe (HGB, HCT, MCV, MCH, MCHC) – zakresy z tych samych norm co formularz.
- **Podpowiedzi** po najechaniu myszą lub fokusie z klawiatury.
- **Zaznaczanie tekstu.** Przeciągnięcie myszą (np. po nietrafionym kliknięciu) nie zaznacza tekstu; dwuklik zaznacza słowo, trzyklik akapit. W polach formularza, z klawiatury i dotykiem – jak zwykle.
- **Ekran startowy** z paskiem postępu i wskazówką, jak przybliżać komórki. Jeśli scena 3D się nie uruchomi (brak WebGL), w widoku pojawia się komunikat, a reszta strony – formularz, panele, słowniczek ze zdjęciami SEM – działa.
- **Bez internetu.** Po pierwszej wizycie strona działa także offline (service worker `sw.js`), a pliki podaje z zapisanej kopii. Kopia odnawia się przy każdej publikacji – nowa wersja jest widoczna po ponownym wczytaniu strony.
- **Wersja na telefony.** Menu jest rzędem ikon u dołu widoku (od 320 px szerokości), scena ma mniej komórek i niższą rozdzielczość renderu.
- **Dostępność.** Okna jako natywne `<dialog>` (fokus w oknie), obsługa klawiaturą, podpowiedzi przy fokusie, respektowanie „ogranicz ruch”.

> Modele wstążkowe białek powstały z eksperymentalnych struktur RCSB PDB (dane CC0): albumina – 1AO6 (Sugio i in., Protein Eng 1999, doi:10.1093/protein/12.6.439), IgG1 – 1HZH (Saphire i in., Science 2001, doi:10.1126/science.1061692), fibrynogen – 3GHG (Kollman i in., Biochemistry 2009, doi:10.1021/bi802205g). W `js/data/struktury.js` zapisane są tylko położenia atomów Cα i struktura drugorzędowa.

> Zakresy w panelach i formularzu to typowe zakresy referencyjne dla dorosłych do celów poglądowych (źródła w `js/data/normy.js`); laboratoria podają własne zakresy. Strona nie jest narzędziem diagnostycznym.

## Uruchomienie lokalne

Strona używa modułów ES, więc nie działa po otwarciu pliku z dysku (`file://`). Uruchom dowolny serwer statyczny w katalogu repozytorium:

```bash
python -m http.server 8000
# albo
npx serve .
```

Potem otwórz http://localhost:8000.

Three.js (0.170.0) jest w repozytorium (`vendor/three` – tylko używane pliki) i ładuje się przez `importmap` w `index.html`, a fonty Rajdhani i Exo 2 są w `assets/fonts` (alfabet łaciński z polskimi znakami). Strona nie pobiera niczego z zewnętrznych serwerów. Nie trzeba niczego instalować ani budować. Lokalnie service worker niczego nie zapisuje (wersja „dev”), więc zmiany w plikach widać od razu.

## Struktura

```
index.html                strona (HTML, meta SEO, importmap, ekran startowy, słowniczek, formularz)
css/
  fonts.css               fonty lokalne (@font-face)
  base.css                zmienne, typografia, ramki HUD, podpowiedzi
  view.css                widok mikroskopowy, menu, odnośniki, przełącznik, podziałka, wersja na telefon
  panels.css              prawa kolumna z wynikami
  glossary.css            okno słowniczka (także widok SEM)
  splash.css              ekran startowy z paskiem postępu
  results.css             okno wyników i wydruk
js/
  main.js                 punkt wejścia sceny 3D: renderer, światła, komórki, post-processing, podziałka, pętla
  data/                   dane i reguły (bez strony – testowane)
    normy.js              zakresy referencyjne, progi alarmowe, opisy, wzorce interpretacji (ze źródłami)
    ocena.js              ocena wyników: wczytywanie wartości, progi, zakresy, wzorce, podsumowanie, scena wg wyników
    grupy.js              grupy krwi: antygeny, przeciwciała, zgodność krwinek
    wyniki.js             dane paneli (skład krwi, liczebność, parametry)
    struktury.js          szkielety białek (Cα, helisy, kartki β) z RCSB PDB 1AO6, 1HZH, 3GHG
  ui/                     interfejs (DOM)
    panels.js             panele, grupa krwi, menu, słowniczek (z widokiem SEM), pełny ekran
    results.js            okno „Wprowadź wyniki badań”, ocena na ekranie, wydruk
    tooltips.js           podpowiedzi (atrybut data-tip)
    selection.js          zaznaczanie tekstu: bez przeciągania myszą, dwuklik i trzyklik zostają
  scene/                  scena 3D
    random.js             generator liczb losowych z ziarnem
    textures.js           proceduralna tekstura reliefu
    cells.js              erytrocyt, leukocyt, trombocyt: geometrie i materiały
    variants.js           warianty: retikulocyt, limfocyt, monocyt, neutrofil, eozynofil, bazofil
    flow.js               płynące komórki tła (InstancedMesh, liczebność wg wyników)
    plasma.js             osocze: wstęgi i drobinki (shadery)
    protein-shapes.js     kształty białek z kulek (albumina, IgG, fibrynogen)
    proteins.js           białka w tle i trzy modele w przybliżonym osoczu
    ribbons.js            modele wstążkowe białek z danych PDB
    fisheye.js            efekt „rybie oko” (i przeliczenia dla kliknięć i odnośników)
    cull.js               pomijanie sztuk tła poza kadrem
    callouts.js           linie odnośników
    zoom.js               przybliżanie kamery po kliknięciu
    switcher.js           przełącznik pod ramką (warianty komórek, styl białek)
    results-scene.js      scena według wyników (zdarzenie „wyniki”, przycisk przywracania normy)
    glossary-thumbs.js    miniatury 3D w słowniczku (i render w stylu SEM)
vendor/three/             Three.js 0.170.0 (build/three.module.js, używane addons, LICENSE)
assets/
  og-image.jpg            miniatura do udostępniania (1200×630)
  splash-scene.jpg        kadr sceny na ekranie startowym
  icons/                  favicon i ikony aplikacji
  fonts/                  Rajdhani i Exo 2 (woff2, licencja SIL OFL 1.1)
  sem/                    zdjęcia SEM do słowniczka (wycinki, domena publiczna)
sw.js                     działanie bez internetu (wersja, lista plików FILES)
tests/                    testy: ocena wyników, grupy krwi, lista plików offline
package.json              tylko polecenie testów – strona nie wymaga instalacji ani budowania
docs/ARCHITEKTURA.md      opis działania i miejsca do strojenia
manifest.webmanifest, robots.txt, sitemap.xml
```

Szczegóły techniczne: [docs/ARCHITEKTURA.md](docs/ARCHITEKTURA.md). Historia zmian: [CHANGELOG.md](CHANGELOG.md).

## Testy

Testy sprawdzają logikę, od której zależy ocena wyników i działanie bez internetu:
- wczytywanie wartości (przecinek, jednostki, hematokryt jako ułamek, błędne wpisy),
- progi alarmowe tuż pod progiem, na progu i nad nim,
- granice zakresów referencyjnych (także HGB w mmol/l i zakresy zależne od płci),
- wzorce „Co może oznaczać taki układ wyników” i poziom podsumowania,
- liczebność krwinek w scenie według wyników,
- zgodność grup krwi,
- lista plików offline w `sw.js` (każdy plik strony musi na niej być) i wersja kopii.

Uruchomienie: `npm test` (Node 20 lub nowszy, Linux, macOS i Windows, bez instalowania pakietów).

## Publikacja

Każdy push na `main` uruchamia workflow `.github/workflows/static.yml`: najpierw testy (Ubuntu i Windows), potem – tylko jeśli przejdą – publikacja na GitHub Pages. Przy publikacji do `sw.js` wpisywana jest wersja (skrót commitu), dzięki czemu przeglądarki odnawiają kopię offline. Dla propozycji zmian (pull request) uruchamiają się same testy.

## Licencja

© 2026 Lexsalus. Wszelkie prawa zastrzeżone. Zobacz [LICENSE](LICENSE) (tekst angielski z tłumaczeniem na język polski). Link „Licencja” w rogu sceny otwiera ją w nowej karcie: gdy GitHub odpowiada – tam, inaczej z kopii offline.
