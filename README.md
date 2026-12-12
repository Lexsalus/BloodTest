# Analiza krwi 3D

Animowany panel analizy krwi w stylu futurystycznego HUD. Działa w przeglądarce, w czasie rzeczywistym (Three.js, WebGL).

**Strona:** https://lexsalus.github.io/BloodTest/

![Analiza krwi 3D](assets/og-image.jpg)

## Co jest na stronie

- **Widok mikroskopowy 3D.** Płyną w nim erytrocyty (dwuwklęsłe krążki), leukocyty z wypustkami, kolczaste trombocyty i złote osocze. Materiały są PBR, do tego bloom, głębia ostrości i mgła.
- **Odnośniki.** Ramki opisów są połączone liniami z poruszającymi się komórkami.
- **Przybliżanie.** Kliknięcie (lub dotknięcie) jednej z trzech opisanych komórek albo jej podpisu (także klawiaturą) płynnie podsuwa do niej kamerę. Powrót: przycisk „Wróć” (pojawia się obok pełnego ekranu) albo `Esc`. Po przybliżeniu inne komórki nie reagują na kliknięcia.
- **Słowniczek.** Okno z obracającymi się modelami trzech rodzajów komórek i ich opisami. Modele to wizualizacja poglądowa, nie zdjęcia mikroskopowe.
- **Wprowadź wyniki badań.** Przycisk w lewym menu (pod „Widok mikroskopowy”) otwiera formularz: wpisane wartości morfologii są porównywane z typowymi zakresami dla dorosłych (zależnie od płci) – ✓, żółty lub czerwony wykrzyknik z opisem możliwych przyczyn i zaleceniem konsultacji z lekarzem. Dane nie opuszczają przeglądarki. Narzędzie poglądowe, nie diagnoza.
- **Panele wyników.** Grupa krwi – strzałkami ‹ › można przełączać 8 grup; antygeny, przeciwciała i zgodność krwinek (od kogo przyjąć, komu oddać) wyliczają się z reguł – skład krwi (objętościowo), liczebność krwinek i parametry kluczowe (HGB, HCT, MCV, MCH, MCHC).
- **Podziałka µm.** Jest liczona z kamery: 1 jednostka sceny = 1 µm.
- **Pauza.** Przycisk w prawym górnym rogu; przy systemowym ustawieniu „ogranicz ruch” animacja startuje wstrzymana.
- **Pełny ekran.** Dwa przyciski: cała strona (jak F11) albo tylko scena (z menu zostaje słowniczek).
- **Podpowiedzi.** Po najechaniu myszą lub fokusie z klawiatury – opis przycisków, komórek i parametrów.
- **Ekran startowy.** Pełnoekranowy, z paskiem postępu pokazującym kolejne etapy ładowania. Pokazuje wskazówkę, jak przybliżać komórki. Znika płynnie po pierwszej klatce animacji (najwcześniej ok. 2,5 s od wejścia).
- **Wersja na telefony.** Menu jest u dołu widoku, scena ma mniej komórek i niższą rozdzielczość renderu.

> Wartości w panelach to przykładowy wynik / typowe zakresy referencyjne do celów poglądowych. Strona nie jest narzędziem diagnostycznym.

## Uruchomienie lokalne

Strona używa modułów ES, więc nie działa po otwarciu pliku z dysku (`file://`). Uruchom dowolny serwer statyczny w katalogu repozytorium:

```bash
python -m http.server 8000
# albo
npx serve .
```

Potem otwórz http://localhost:8000.

Three.js (0.170.0) ładuje się z CDN jsDelivr przez `importmap` w `index.html`. Nie trzeba niczego instalować ani budować.

## Struktura

```
index.html              strona główna (HTML, meta SEO, importmap)
css/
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
  ui/panels.js          panele, menu, słowniczek, pełny ekran
  ui/tooltips.js        podpowiedzi (atrybut data-tip)
  ui/results.js         okno „Wprowadź wyniki badań” i ocena wartości
  scene/
    random.js           generator liczb losowych z ziarnem
    textures.js         proceduralna tekstura reliefu
    cells.js            geometrie i materiały komórek
    flow.js             płynące komórki tła (InstancedMesh)
    plasma.js           osocze: wstęgi i drobinki (shadery)
    callouts.js         linie odnośników
    zoom.js             przybliżanie kamery po kliknięciu
    glossary-thumbs.js  miniatury 3D w słowniczku
assets/
  og-image.jpg          miniatura do udostępniania (1200×630)
  splash-scene.jpg      kadr sceny na ekranie startowym
  icons/                favicon i ikony aplikacji
docs/ARCHITEKTURA.md    opis działania i miejsca do strojenia
manifest.webmanifest, robots.txt, sitemap.xml
```

Szczegóły techniczne: [docs/ARCHITEKTURA.md](docs/ARCHITEKTURA.md). Historia zmian: [CHANGELOG.md](CHANGELOG.md).

## Publikacja

Każdy push na `main` publikuje repozytorium na GitHub Pages (workflow `.github/workflows/static.yml`).

## Licencja

© 2026 Lexsalus. Wszelkie prawa zastrzeżone. Zobacz [LICENSE](LICENSE).
