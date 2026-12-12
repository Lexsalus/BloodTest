# Analiza krwi 3D

Animowany panel analizy krwi w stylu futurystycznego HUD. Działa w przeglądarce, w czasie rzeczywistym (Three.js, WebGL).

**Strona:** https://lexsalus.github.io/BloodTest/

![Analiza krwi 3D](assets/og-image.jpg)

## Co jest na stronie

- **Widok mikroskopowy 3D.** Płyną w nim erytrocyty (dwuwklęsłe krążki), leukocyty z wypustkami, kolczaste trombocyty, złote osocze i białka osocza zbudowane z kulek: albumina (nieregularne „serce”), globuliny (ziarniste „Y”) i fibrynogen (spirala trzech łańcuchów ze zgrubieniami). Materiały są PBR, do tego bloom, głębia ostrości i mgła.
- **Odnośniki.** Ramki opisów są połączone liniami z poruszającymi się komórkami.
- **Przybliżanie.** Kliknięcie (lub dotknięcie) opisanego elementu – erytrocytu, leukocytu, trombocytu albo osocza – lub jego ramki (także klawiaturą) płynnie podsuwa do niego kamerę. W trakcie przybliżenia kliknięcie innego elementu lub jego ramki przenosi kamerę na niego. Powrót: kliknięcie obok, przycisk „Wróć” albo `Esc`. Komórki tła nie reagują.
- **Wygląd przybliżonej komórki.** Pod ramką przybliżonego erytrocytu: Dojrzały / Retikulocyt; leukocytu: Limfocyt / Monocyt / Neutrofil / Eozynofil / Bazofil (ponowne kliknięcie – model ogólny). Kamera dopasowuje odległość do wielkości wariantu, a ostrość ustawia na przedniej powierzchni komórki.
- **Przybliżone osocze.** Obraz „rybie oko” (środek powiększony), w osoczu unoszą się trzy duże modele białek, a ramki krwinek zastępują ramki albuminy, globulin i fibrynogenu. Kliknięcie białka lub jego ramki przybliża tę cząsteczkę; „Wróć”, `Esc` albo kliknięcie obok wracają do osocza. Przełącznik pod ramką osocza: **Kulki** (model poglądowy) albo **Wstążki (PDB)** – model wstążkowy z eksperymentalnych struktur: helisy jako spirale, kartki β jako strzałki.
- **Słowniczek.** Okno z obracającymi się modelami erytrocytu, retikulocytu, leukocytu, limfocytu, monocytu, trombocytu, próbką osocza oraz albuminy, globulin i fibrynogenu (z przełącznikiem „Kulki / Wstążki (PDB)”), z opisami. Karty komórek mają widok SEM: zdjęcie ze skaningowego mikroskopu elektronowego albo – gdzie zdjęcia brak – obraz w tym stylu z modelu 3D. Układ zależy od orientacji ekranu (poziomo – przewijanie w bok, pionowo – w dół). Modele to wizualizacja poglądowa, nie zdjęcia mikroskopowe.
- **Wprowadź wyniki badań.** Przycisk w lewym menu (pod „Widok mikroskopowy”) otwiera formularz: wpisane wartości morfologii są porównywane z typowymi zakresami dla dorosłych (zależnie od płci) albo z zakresami z wydruku laboratorium – ✓, żółty lub czerwony wykrzyknik z opisem możliwych przyczyn i zaleceniem konsultacji z lekarzem. Stałe progi alarmowe działają zawsze. Dane nie opuszczają przeglądarki. Pod oceną – „Co może oznaczać taki układ wyników”: opisy połączeń parametrów (np. niedokrwistość z małymi krwinkami, pancytopenia) z najczęstszymi przyczynami i dalszymi badaniami, bez procentów. Ocenę można wydrukować lub zapisać jako PDF. Scena w tle pokazuje wtedy liczbę erytrocytów, leukocytów i płytek z wyników (przycisk ze strzałką w prawym górnym rogu przywraca normę). Narzędzie poglądowe, nie diagnoza.
- **Grupa krwi.** Strzałki ‹ › na nazwie przełączają 8 grup (AB0 × RhD); kliknięcie grupy w wierszach zgodności też przełącza kartę. Antygeny, przeciwciała (z anty-D) i zgodność krwinek – od kogo przyjąć, komu oddać – wyliczają się z reguł (uproszczenie AB0/RhD).
- **Panele wyników.** Skład krwi (objętościowo), liczebność krwinek i parametry kluczowe (HGB, HCT, MCV, MCH, MCHC) – zakresy z tych samych norm co formularz, osobno dla kobiet i mężczyzn tam, gdzie się różnią.
- **Podziałka µm.** Liczona z kamery (1 jednostka sceny = 1 µm); długość 10, 5, 2 albo 1 µm zależnie od miejsca, ukryta w trybie przybliżenia.
- **Pauza.** Przycisk w prawym górnym rogu; przy systemowym ustawieniu „ogranicz ruch” animacja startuje wstrzymana.
- **Pełny ekran.** Dwa przyciski: cała strona (jak F11) albo tylko scena – bez nagłówka i prawej kolumny, z menu zostaje słowniczek.
- **Podpowiedzi.** Po najechaniu myszą lub fokusie z klawiatury – opis przycisków, komórek i parametrów.
- **Ekran startowy.** Pełnoekranowy, z paskiem postępu pokazującym kolejne etapy ładowania i wskazówką, jak przybliżać komórki. Znika po pierwszej klatce animacji (najwcześniej ok. 2,5 s od wejścia). Jeśli scena 3D się nie uruchomi, w widoku pojawia się komunikat, a reszta strony działa.
- **Bez internetu.** Po pierwszej wizycie strona działa także offline (service worker `sw.js`). Z internetem zawsze pobiera najnowsze pliki, więc nowa wersja jest od razu widoczna.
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

Three.js (0.170.0) jest w repozytorium (`vendor/three` – tylko używane pliki) i ładuje się przez `importmap` w `index.html`, a fonty Rajdhani i Exo 2 są w `assets/fonts` (alfabet łaciński z polskimi znakami). Strona nie pobiera niczego z zewnętrznych serwerów. Nie trzeba niczego instalować ani budować.

## Struktura

```
index.html              strona główna (HTML, meta SEO, importmap, ekran startowy)
css/
  fonts.css             fonty lokalne (@font-face)
  base.css              zmienne, typografia, ramki HUD
  view.css              widok mikroskopowy, menu, odnośniki, wersja na telefon
  panels.css            prawa kolumna z wynikami
  glossary.css          okno słowniczka
  splash.css            ekran startowy z paskiem postępu
  results.css           okno wyników
js/
  main.js               punkt wejścia sceny 3D i pętla animacji
  data/wyniki.js        dane paneli (skład krwi, parametry)
  data/grupy.js         grupy krwi: antygeny, przeciwciała, zgodność krwinek (reguły)
  data/normy.js         zakresy referencyjne, progi i opisy do oceny wyników (ze źródłami)
  data/struktury.js     szkielety białek (Cα, helisy, kartki β) z RCSB PDB 1AO6, 1HZH, 3GHG
  ui/ocena.js           ocena wyników bez strony: wczytywanie wartości, progi, zakresy, wzorce (testowana)
  ui/panels.js          panele, grupa krwi, menu, słowniczek, pełny ekran
  ui/tooltips.js        podpowiedzi (atrybut data-tip)
  ui/results.js         okno „Wprowadź wyniki badań” i ocena wartości
  scene/
    random.js           generator liczb losowych z ziarnem
    textures.js         proceduralna tekstura reliefu
    cells.js            geometrie i materiały komórek
    flow.js             płynące komórki tła (InstancedMesh)
    plasma.js           osocze: wstęgi i drobinki (shadery)
    proteins.js         białka osocza z kulek (tło i trzy modele w przybliżonym osoczu)
    fisheye.js          efekt „rybie oko” przy przybliżonym osoczu
    cull.js             pomijanie komórek i białek tła poza kadrem
    ribbons.js          modele wstążkowe białek z danych PDB
    callouts.js         linie odnośników
    zoom.js             przybliżanie kamery po kliknięciu
    glossary-thumbs.js  miniatury 3D w słowniczku
vendor/three/            Three.js 0.170.0 (build/three.module.js, używane addons, LICENSE)
assets/
  og-image.jpg          miniatura do udostępniania (1200×630)
  splash-scene.jpg      kadr sceny na ekranie startowym
  icons/                favicon i ikony aplikacji
  fonts/                Rajdhani i Exo 2 (woff2, licencja SIL OFL 1.1)
  sem/                  zdjęcia SEM do słowniczka (wycinki, domena publiczna)
docs/ARCHITEKTURA.md    opis działania i miejsca do strojenia
sw.js                   działanie bez internetu (lista plików do zapisania: FILES)
tests/                  testy (npm test): ocena wyników, grupy krwi, lista plików offline
package.json            tylko polecenie testów – strona nie wymaga instalacji ani budowania
manifest.webmanifest, robots.txt, sitemap.xml
```

Szczegóły techniczne: [docs/ARCHITEKTURA.md](docs/ARCHITEKTURA.md). Historia zmian: [CHANGELOG.md](CHANGELOG.md).

## Publikacja

Każdy push na `main` publikuje repozytorium na GitHub Pages (workflow `.github/workflows/static.yml`).

## Licencja

© 2026 Lexsalus. Wszelkie prawa zastrzeżone. Zobacz [LICENSE](LICENSE).

## Testy

Testy sprawdzają logikę, od której zależy ocena wyników i działanie bez internetu:
- wczytywanie wartości (przecinek, jednostki, hematokryt jako ułamek, błędne wpisy),
- progi alarmowe tuż pod progiem, na progu i nad nim,
- granice zakresów referencyjnych (także HGB w mmol/l),
- wzorce „Co może oznaczać taki układ wyników” i poziom podsumowania,
- zgodność grup krwi,
- kompletność listy plików offline w `sw.js` (każdy plik strony musi na niej być).

Uruchomienie: `npm test` (Node 20 lub nowszy, bez instalowania pakietów). Na GitHubie testy uruchamiają się przy każdym wysłaniu zmian (i dla propozycji zmian); strona publikuje się tylko wtedy, gdy wszystkie przejdą.
