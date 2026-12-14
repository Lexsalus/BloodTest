# Historia zmian

## 2026-12-14 (41) – podpis globulin
- Styl opisu ramki (`.co>div>span`) dotyczy tylko jej własnego opisu. Wcześniej `.co span` łapał też elementy, które w tekst wstawia tłumacz lub rozszerzenie przeglądarki – podpis „(m.in. przeciwciała, ok. 36%)” rozpadał się wtedy na wiersze z kreskami.

## 2026-12-14 (40) – zaznaczanie tekstu
- Przeciągnięcie myszą nie zaznacza tekstu (np. po nietrafionym kliknięciu); dwuklik (słowo) i trzyklik (akapit) zaznaczają jak dotąd. Pola formularza, klawiatura i dotyk – bez zmian. Nowy plik `js/ui/selection.js`.

## 2026-12-13 (39) – poprawki po przeglądzie
- Zakres z wydruku oceniany i pokazywany z dokładnością, z jaką go wpisano (HGB 13,998 przy zakresie 13,997–15,2 – w zakresie); zaokrąglenie granic do 0,01 zostaje tylko dla zakresów typowych.
- Wartość, która po przeliczeniu jednostki wychodzi nieskończona (np. 1,2e308 mmol/l), jest odrzucana jako błędna zamiast pokazywać „Infinity”.
- Testy offline działają także na Windowsie (ścieżki przez `fileURLToPath`, separatory `/`, końce wierszy CRLF); w GitHub Actions testy uruchamiają się na Ubuntu i Windows.
- Na telefonie przy osoczu dopisek „białka nie w skali” jest widoczny przy podziałce; przełącznik Kulki / Wstążki nie zasłania podziałki (gdy brak miejsca pod ramką – nad nią).
- Link „Licencja”: przy kliknięciu sprawdzane jest, czy GitHub odpowiada (do 2,5 s) – bez odpowiedzi otwiera się kopia offline, także gdy przeglądarka uważa, że jest w sieci.

## 2026-12-13 (38) – porządki w strukturze, offline bez zbędnych pobrań, podziałka przy osoczu
- Podział na pliki: z `main.js` wydzielone `scene/switcher.js` (przełącznik pod ramką) i `scene/results-scene.js` (scena według wyników); z `cells.js` – `scene/variants.js` (retikulocyt, limfocyt, monocyt, granulocyty); z `proteins.js` – `scene/protein-shapes.js` (kształty białek z kulek); `ocena.js` przeniesione do `js/data/` (reguły bez strony). Geometria sceny identyczna (sprawdzone sumą kontrolną).
- Bez powieleń: fałdy monocytu liczone wspólnymi `foldsOf`/`foldHeight`; jedna funkcja formatowania liczb (`fmtNum(v, miejsca)`); środki norm dla sceny według wyników liczone z `normy.js` (`sceneDensity`, z testem); usunięty martwy parametr falowania leukocytów.
- Service worker: pliki strony podawane z kopii zamiast ponownego pobierania przy każdej wizycie (koniec setek wpisów „Fetch finished loading” w konsoli); kopia odnawiana przy każdej publikacji – GitHub Actions wpisuje do `sw.js` wersję (skrót commitu); lokalnie (`dev`) nic nie jest zapisywane.
- Podziałka przy przybliżonym osoczu i białkach zostaje i się dostosowuje (do nanometrów, z powiększeniem widoku), z dopiskiem „białka nie w skali”.
- Podtytuły ramek opisów zawsze w jednym wierszu.
- Licencja: pod angielskim tekstem tłumaczenie na język polski.
- Link „Licencja” otwiera plik w nowej karcie: z internetem na GitHubie, bez internetu z kopii offline (jako tekst UTF-8, nie do pobrania).
- Dokumentacja (README, ARCHITEKTURA) uporządkowana według nowego podziału.

## 2026-12-13 (37) – testy automatyczne
- Logika oceny wydzielona do `js/ui/ocena.js` (bez zmian w działaniu); `results.js` obsługuje formularz i wyświetlanie.
- Testy `npm test` (`node:test`, bez pakietów): wczytywanie wartości, progi alarmowe (pod/na/nad progiem), granice zakresów, wzorce i podsumowanie, grupy krwi, lista plików offline.
- GitHub Actions: zadanie testów przed publikacją; publikacja tylko po zaliczonych testach. Testy także dla propozycji zmian (bez publikacji).
- Lista offline uzupełniona o `js/ui/ocena.js` i `LICENSE` (wykryte przez nowe testy).

## 2026-12-13 (36) – poprawki po ponownym przeglądzie
- Progi alarmowe porównywane dokładnie (HGB 7,999 g/dl i WBC 30,001 tys./µl – alarm); zakres referencyjny: wpisana wartość względem granic w postaci wyświetlanej (8,69 mmol/l przy granicy 8,69 – w normie, 13,99 g/dl przy granicy 14 – poniżej). Wynik pokazywany z dokładnością do 0,001.
- Pilny wzorzec (np. obniżenie trzech linii krwinek poniżej progów alarmowych) podnosi podsumowanie do „Układ wyników wymaga pilnej konsultacji lekarskiej” – także na wydruku.
- Przycisk wydruku najpierw przelicza ocenę i drukuje tylko, gdy jest co najmniej jeden oceniony wynik.
- Bez WebGL karty ze zdjęciem SEM otwierają się od razu na zdjęciu, a niedostępny „Model 3D” jest ukryty.
- Niedokrwistość bez HGB: „brak ocenionego wyniku HGB/HCT” (pole puste albo błędne).
- Grupa krwi Rh+: widoczne wyjaśnienie anty-D pod tabelą (także na ekranach dotykowych).

## 2026-12-12 (35) – poprawki po przeglądzie
- Wydruk zawsze z bieżącej oceny (przeliczenie tuż przed drukiem, bez czekania na opóźnione przeliczenie).
- Interpretacja: gdy parametr wzorca jest w zakresie alarmowym, zamiast zwykłych dalszych kroków (np. powtórzenia za kilka tygodni) – pilny kontakt z lekarzem (`params`, `nextUrgent` w `PATTERNS`).
- Interpretacja niedokrwistości bez HGB: tekst mówi, który parametr ją wskazał (HCT lub RBC), z zastrzeżeniem mniejszej pewności.
- Gdy żadne pole nie zostało ocenione (np. same błędne wartości), scena wraca do normy.
- Service worker: usuwa tylko poprzednie wersje własnej kopii (inne aplikacje pod tą samą domeną zostają); bez sieci stronę startową podaje tylko przy otwieraniu strony, brakujący plik daje zwykły błąd.
- Przybliżone osocze: kliknięcie białka uwzględnia przesunięcie obrazu przez „rybie oko”.
- Bez WebGL: zdjęcia SEM w słowniczku działają (obsługa przeniesiona do `panels.js`), przełączniki wymagające sceny 3D są ukryte, a wyniki nie wspominają o scenie.
- Granice zakresów porównywane w jednostce i z dokładnością, z jaką są wyświetlane (np. HGB 8,69 mmol/l przy pokazanej granicy 8,69 – w normie).
- Grupa krwi Rh+: opis anty-D zaznacza, że dotyczy typowego antygenu D (wyjątek – rzadkie warianty, np. częściowe D).

## 2026-12-12 (34)
- Usunięta animacja krzepnięcia przy trombocycie.

## 2026-12-12 (33)
- Wyniki: „Co może oznaczać taki układ wyników” – połączenia parametrów (niedokrwistość mikro-, makro- i normocytowa, małe/duże krwinki bez niedokrwistości, nadkrwistość, leukocytoza, leukopenia, mało- i nadpłytkowość, pancytopenia) z najczęstszymi przyczynami i dalszymi badaniami, bez procentów; źródła mp.pl i zalecenia dot. małopłytkowości rzekomej.
- Wyniki: wydruk / zapis jako PDF (nagłówek z datą, ocena, interpretacja, źródła).
- Scena według wyników: liczba erytrocytów, leukocytów i płytek tła proporcjonalna do wpisanych wartości; przycisk w prawym górnym rogu przywraca normę.
- Granulocyty: neutrofil, eozynofil, bazofil w przełączniku leukocytu i w słowniczku (z widokiem SEM z modelu).
- Krzepnięcie przy przybliżonym trombocycie: aktywacja płytki, sieć fibryny, erytrocyty w skrzepie.
- Działanie bez internetu po pierwszej wizycie (service worker: najpierw sieć, kopia przy braku połączenia).
- Przybliżenie: ostrość na przedniej powierzchni komórki; komórki tła omijają drogę kamery do celu.
- Leukocyty bez regularnego falowania powierzchni (było widoczne jako kratka przy bliskim przybliżeniu). Ramka trombocytu/fibrynogenu niżej.

## 2026-12-12 (32)
- Słowniczek, widok SEM: prawdziwe zdjęcia ze skaningowego mikroskopu elektronowego (wycinki, domena publiczna) dla erytrocytu, leukocytu, limfocytu i trombocytu (płytka aktywowana); retikulocyt i monocyt – obraz w stylu SEM z modelu 3D.
- Styl SEM: ziarno bez wzoru pasów.
- Zdjęcia SEM mają ten sam rozmiar i miejsce co miniatura 3D we wszystkich układach słowniczka (wcześniej na niskich ekranach i telefonach rozciągały się na całą kartę).

## 2026-12-12 (31)
- Słowniczek: w kartach komórek przełącznik „Model 3D / SEM” – obraz w stylu skaningowego mikroskopu elektronowego (szarości, jaśniejsze krawędzie, ziarno), wygenerowany z modelu 3D i tak podpisany. Karta może zamiast tego pokazać zdjęcie SEM (`data-photo` w `.gsem`).

## 2026-12-12 (30)
- Słowniczek: w kartach albuminy, globulin i fibrynogenu przełącznik „Kulki / Wstążki (PDB)” – podmienia miniaturę 3D i dopisek pod nią (z numerem struktury PDB).

## 2026-12-12 (29)
- Przybliżone osocze i białka: przełącznik „Kulki / Wstążki (PDB)” pod ramką osocza. Wstążki to modele z eksperymentalnych struktur RCSB PDB – albumina 1AO6, IgG1 1HZH, fibrynogen 3GHG (helisy jako spirale, kartki β jako strzałki; kolory wg domen albuminy i łańcuchów).
- Przełącznik wyglądu: przy braku miejsca pod ramką pojawia się nad nią; wybrany przycisk nieprzezroczysty.

## 2026-12-12 (28) – wydajność (wygląd i działanie bez zmian)
- Białka: przy scalaniu kulek usuwane są trójkąty schowane w całości w sąsiedniej kulce lub trzonie – w tle ok. 25% mniej trójkątów (2,2 → 1,66 mln), modele w osoczu 30–40% mniej.
- Komórki i białka tła poza kadrem nie są wysyłane do karty graficznej (zwykle rysowane ok. 40% sztuk).
- Słowniczek rysuje tylko widoczne miniatury.
- Szybszy start: wypustki leukocytów liczone przez siatkę przestrzenną (wynik identyczny co do bitu), wspólna ikosfera bazowa – budowa krwinek ok. 2× szybciej, wariantów ok. 3–4× szybciej.

## 2026-12-12 (27)
- Słowniczek: albumina, globuliny i fibrynogen (miniatury 3D i opisy).
- Fonty Rajdhani i Exo 2 w repozytorium (`assets/fonts`, `css/fonts.css`) zamiast Google Fonts – strona nie pobiera niczego z zewnętrznych serwerów.

## 2026-12-12 (26)
- Białka osocza w scenie, zbudowane z kulek: albumina (nieregularne „serce”), globuliny („Y” z ziarnistą warstwą) i fibrynogen (trzy łańcuchy skręcone w spiralę, zgrubienia z kulek).
- Przybliżony erytrocyt i leukocyt: przełącznik wyglądu pod ramką opisu – Dojrzały / Retikulocyt, Limfocyt / Monocyt (ponowne kliknięcie wraca do modelu ogólnego); odległość kamery dopasowana do wielkości wariantu.
- Przybliżone osocze: efekt „rybie oko”, trzy duże modele białek i ramki albuminy, globulin i fibrynogenu w miejscu ramek krwinek; kliknięcie białka lub ramki przybliża cząsteczkę, powrót – do osocza.
- Słowniczek: retikulocyt, limfocyt i monocyt.
- Three.js w repozytorium (`vendor/three`) zamiast CDN.

## 2026-12-12 (25)
- Przybliżanie: kliknięcie obok przybliżonego elementu cofa widok; w trakcie przybliżenia kliknięcie innego elementu lub jego ramki płynnie przenosi kamerę na niego (bez powrotu do widoku ogólnego).
- Osocze też można przybliżyć (ramka „Osocze” albo świecące skupisko w scenie); przy przybliżonym osoczu każde kliknięcie w scenę cofa.
- Wskazówka na ekranie startowym i podpowiedzi zaktualizowane.

## 2026-12-12 (24)
- Kolejność zgodna między menu a panelami: menu – Widok mikroskopowy, Wprowadź wyniki badań, Grupa krwi, Skład krwi, Parametry, Wyniki, Słowniczek; prawa kolumna – Grupa krwi, Skład krwi, Parametry kluczowe, Liczebność.

## 2026-12-12 (23)
- Pełny ekran samej sceny bez nagłówka „Analiza krwi / Skład i parametry”; słowniczek przesunięty do góry.
- Ekran startowy: tytuł „Analiza krwi” (bez „3D”), podpis „Środowisko krwi w 3D”.

## 2026-12-12 (22) – druga runda poprawek z przeglądu
- Niepełny zakres z wydruku nie ukrywa alarmu: stały próg sprawdzany dla każdej poprawnie odczytanej wartości (wynik z dopiskiem „zakres z wydruku niepełny – sprawdzono tylko próg alarmowy”).
- Podsumowanie mówi o ocenionych pozycjach („Ocenione wyniki…” przy ocenie częściowej) i o zastosowanych zakresach (typowe / z wydruku).
- Przy systemowym „ogranicz ruch” kamera nie reaguje na sam ruch kursora (przybliżenie po kliknięciu zostaje).
- „Skład krwi” przy szerokości do 360 px: legenda pod wykresem – strona nie wystaje w bok przy 320 px.
- „Wyczyść” anuluje zaplanowaną ocenę (nie wraca komunikat o pustym formularzu).
- Przycisk pauzy pokazywany dopiero po uruchomieniu sceny (po awarii biblioteki 3D go nie ma).

## 2026-12-12 (21)
- Grupa krwi: grupy w wierszach „Może przyjąć krwinki od” i „Może oddać krwinki” są przyciskami – kliknięcie (lub Enter) przełącza kartę na tę grupę; bieżąca grupa wyróżniona na czerwono.

## 2026-12-12 (20) – poprawki z zewnętrznego przeglądu kodu
- Ocena wyników: stałe progi znacznego odchylenia sprawdzane przed zakresem – zakres z wydruku nie może już „zazielenić” np. hemoglobiny 5,5 g/dl.
- Błędne pole nie ukrywa ocen pozostałych wyników: pole zaznaczone, komunikat i „ocena częściowa”.
- Podpowiedź zakresu w jednostce wyniku (HGB w mmol/l przeliczona); ocena odświeża się sama po każdej zmianie w formularzu.
- Hematokryt powyżej 100 % (także w zakresie z wydruku) odrzucany.
- Grupa krwi: anty-D przy Rh− jako „?*” z widocznym wyjaśnieniem; widoczna informacja, że zgodność to uproszczenie AB0/RhD dla krwinek czerwonych.
- Okna słowniczka i wyników jako natywne `<dialog>` (fokus zostaje w oknie, tło nieaktywne, po zamknięciu fokus wraca na przycisk); podpowiedzi widoczne w oknach.
- Przycisk pauzy animacji; przy systemowym „ogranicz ruch” scena startuje wstrzymana. W pauzie klatki rysowane tylko przy zmianie.
- Podziałka: długość 10/5/2/1 µm dobierana do miejsca (etykiety zawsze zgodne), ukryta w trybie zbliżenia.
- Podpisy erytrocytu, leukocytu i trombocytu przybliżają swoją komórkę (mysz i klawiatura: Tab + Enter).
- Gdy biblioteka 3D się nie wczyta lub brak WebGL: komunikat w widoku, ekran startowy znika, reszta strony działa. Ekran startowy usuwany także przy ograniczeniu ruchu.
- Telefony do 320 px: menu i nagłówek mieszczą się, nazwa grupy krwi w jednej linii.
- Shader osocza: `smoothstep` z rosnącymi granicami (przenośność GLSL ES).
- Słowniczek: liczebność krwinek z tych samych norm co panel i formularz.

## 2026-12-12 (19)
- Ramka „Erytrocyt” zawsze pod nagłówkiem, a „Leukocyt” pod przyciskami pełnego ekranu (minimalny odstęp od góry na niskich ekranach i przy powiększeniu strony).
- Ramka „Osocze” przypięta od dołu – zawsze nad podziałką µm.

## 2026-12-12 (18)
- Karta „Grupa krwi”: strzałki ‹ › na nazwie grupy przełączają 8 grup (AB0 × RhD). Antygeny, przeciwciała (z wierszem anty-D), „Może przyjąć krwinki od” i „Może oddać krwinki” wyliczane regułami w `js/data/grupy.js`.

## 2026-12-12 (17)
- Przycisk „Wprowadź wyniki badań” przeniesiony do lewego menu, pod „Widok mikroskopowy”; zaznacza się, gdy okno wyników jest otwarte. Usunięty pasek pod widokiem.

## 2026-12-12 (16)
- Prawy panel („Liczebność”, „Parametry kluczowe”) bierze zakresy z `js/data/normy.js` – tych samych co ocena wyników; zakresy zależne od płci pokazane osobno (K / M).
- Formularz wyników: przełącznik „Mam zakresy z wydruku laboratorium” – przy każdym parametrze pola od–do; ocena według zakresu z wydruku (oznaczona „z wydruku”), progi znacznego odchylenia stałe. Niepełny zakres – komunikat. Hemoglobina wpisana w mmol/l pokazywana w mmol/l.

## 2026-12-12 (15)
- Przycisk „Wprowadź wyniki badań” pod widokiem mikroskopowym: okno z formularzem (płeć, RBC, HGB w g/dl lub mmol/l, HCT w % lub jako ułamek, MCV, MCH, MCHC, WBC, PLT). Ocena każdej wartości: ✓ w normie, żółty wykrzyknik – poza zakresem, czerwony – znaczne odchylenie; opis możliwych przyczyn. Zawsze informacja o konsultacji z lekarzem (przy znacznych odchyleniach – jak najszybciej, przy nasilonych objawach 112). Dane nie są wysyłane ani zapisywane. Zakresy, progi i opisy w `js/data/normy.js` ze źródłami (mp.pl, zpe.gov.pl, kryteria ISLH, listy wartości krytycznych).

## 2026-12-12 (14)
- Dwa przyciski pełnego ekranu: „cała strona” (jak F11) i „tylko scena” – w trybie samej sceny z lewego menu zostaje tylko „Słowniczek” (pozostałe przyciski podświetlają karty prawej kolumny, której wtedy nie widać). Słowniczek działa w obu trybach. Na urządzeniach bez API pełnego ekranu (iPhone) przyciski są ukryte.
- Podpowiedzi (tooltipy) w stylu HUD: menu, przyciski, opisy komórek, podziałka, grupa krwi, antygeny i przeciwciała, skład, liczebność i parametry (HGB, HCT, MCV, MCH, MCHC). Mysz i klawiatura (Tab); na dotyku wyłączone.
- Lewe menu: widoczny cienki pasek przewijania po lewej stronie przycisków; menu ma wysokość zawartości (pasek można chwycić, puste miejsce nie zasłania sceny).
- Przybliżanie tylko trzech opisanych komórek (erytrocyt, leukocyt, trombocyt); komórki w tle nie reagują i nie blokują kliknięcia. Usunięty kod zatrzymywania komórek tła.

## 2026-12-12 (13)
- Ekran startowy przy powiększeniu strony (np. 150–200%): rozmiary zależne też od wysokości okna, kropla chowa się w bardzo niskim oknie, w ostateczności ekran przewija się w pionie – nic nie wychodzi poza ekran górą ani dołem. Układ telefoniczny tylko w pionie; na wąskich ekranach poziomych mocniejsze przyciemnienie kadru pod tekstem.
- Pasek postępu skalowany przez `transform` – nadąża za procentami także podczas kompilacji shaderów (wcześniej przy 97% bywał wypełniony w jednej trzeciej).

## 2026-12-12 (12)
- Prawa kolumna z wynikami przewija się tylko w pionie: zbędny poziomy pasek (pojawiał się przy klasycznych paskach przewijania, bo narożniki ramek kart wychodzą 1 px poza kartę) usunięty.

## 2026-12-12 (11)
- Paski przewijania w stylu HUD (ciemny tor, cyjanowy suwak) na całej stronie; w Firefoksie przez `scrollbar-color`.
- Słowniczek wg orientacji ekranu: poziomo karty w rzędzie i przewijanie tylko w bok (także kółkiem myszy), pionowo karty jedna pod drugą i przewijanie tylko w dół. Na niskich ekranach poziomych karta szersza, miniatura obok opisu – treść mieści się bez ucinania (sprawdzone od 667×375 do 1600×900).
- Lewe menu na niskich ekranach przewija się; przyciski płynnie znikają w gradiencie u góry i na dole, tylko po stronie, gdzie są schowane przyciski. Puste miejsce menu nie blokuje kliknięć w scenę.

## 2026-12-12 (10)
- Paralaksa: kamera śledzi mysz w całym oknie (nie tylko nad sceną) i zawsze dochodzi do celu płynnie; po wyjściu kursora z okna (lub zdjęciu palca) wraca powoli na środek zamiast skakać.

## 2026-12-12 (9)
- Menu: przycisk „Słowniczek” zaznacza się (powiększa) po otwarciu okna, a po zamknięciu zaznaczenie wraca do poprzedniego przycisku.
- Ramka „Osocze” odsunięta od menu (nie nachodzi na nie na niższych ekranach).
- Porządki w kodzie bez zmiany wyglądu i działania:
  - ikony SVG (kropla, krwinki, płytka, osocze) i gradienty zdefiniowane raz jako symbole i używane przez `<use>` (wcześniej kopie w kilku miejscach),
  - CSS: jeden blok reguł dla telefonu (były dwa, część reguł nadpisywała się nawzajem), układ `.app` w jednym miejscu, usunięte nieużywane zmienne,
  - osocze: wspólne funkcje materiału wstęg i chmury drobinek (było powielone dla sceny i miniatury),
  - komórki: wspólne funkcje guzków dla leukocytu i trombocytu; geometrie identyczne co do bitu (sprawdzone sumą kontrolną),
  - wspólna stała ostrości (DOF) dla sceny i przybliżania; podziałka µm liczona z kamery i odległości erytrocytu zamiast stałych wpisanych na sztywno.

## 2026-12-12 (8)
- Erytrocyt: relief w rzucie trójpłaszczyznowym (triplanar, bez UV) – wzór nie rozciąga się już na zaokrąglonym boku krążka ani nie ściska we wgłębieniu.

## 2026-12-12 (7)
- Grafika: filtrowanie anizotropowe reliefu erytrocytów – ostry wzór także pod ostrym kątem patrzenia; drobna zmiana wzoru wstęg osocza.
- Optymalizacja: linie odnośników budowane raz i aktualizowane atrybutami; położenia ramek mierzone tylko po zmianie rozmiaru (wcześniej w każdej klatce przeliczanie układu strony i przebudowa SVG).

## 2026-12-12 (6)
- Erytrocyt: relief powierzchni ściskał się we wgłębieniu (współrzędne tekstury z obrotu zbiegały się w środku krążka). Teraz tekstura jest rzutowana płasko z góry, z równą gęstością wzoru na całej powierzchni. Kształt bryły bez zmian.

## 2026-12-12 (5)
- Poprawka: erytrocyt był zbudowany na lewą stronę (profil obrotu w złej kolejności, normalne do środka) – z boku było widać wnętrze krwinki. Wykryte przez doktora modeli z GameLaboratory (`inverted`, `seethrough`) i potwierdzone pomiarem objętości.
- Słowniczek: dodane osocze (miniatura z próbką osocza i opis); układ 4 kolumny, 2 na średnich ekranach, 1 na telefonie.

## 2026-12-12 (4)
- Po przybliżeniu komórki kliknięcia w inne komórki (i w tło) są zablokowane do czasu powrotu przyciskiem „Wróć” lub Esc.

## 2026-12-12 (3)
- Wskazówka na ekranie startowym: kliknij (na telefonie: dotknij) komórkę, by ją przybliżyć; ekran widoczny min. ok. 2,5 s.
- Przycisk „Wróć” widoczny po przybliżeniu komórki (obok pełnego ekranu; na telefonie nad menu).

## 2026-12-12 (2)
- Ekran startowy na cały ekran (kadr sceny, napis, frazy) z paskiem postępu etapów ładowania; zastępuje napis „Ładowanie sceny 3D…”.
- Usunięty drugi przycisk pełnego ekranu (dolny lewy); został przycisk w prawym górnym rogu.

## 2026-12-12
- Podział na pliki i foldery: `css/`, `js/` (moduły ES), `assets/`, `docs/`.
- Słowniczek: okno z obracającymi się modelami 3D erytrocytu, leukocytu i trombocytu, z opisami i dopiskiem, że to wizualizacja poglądowa.
- Optymalizacja pod telefony: menu u dołu widoku, przestawione opisy, mniej komórek i niższa rozdzielczość renderu.
- SEO i udostępnianie: meta opis, Open Graph, Twitter Card, JSON-LD, miniatura `og-image.jpg`, favicon i ikony, manifest, `robots.txt`, `sitemap.xml`.
- Dyskretny link do licencji w prawym dolnym rogu animacji.
- Dokumentacja: `README.md`, `docs/ARCHITEKTURA.md`, ten plik.

## 2026-12-11
- Pierwsza wersja: scena 3D (PBR, bloom, głębia ostrości), HUD z odnośnikami, panele wyników.
- Przybliżanie kamery do klikniętej komórki.
