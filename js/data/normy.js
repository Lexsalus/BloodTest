// Zakresy referencyjne (dorośli), progi znacznych odchyleń i opisy do oceny wpisanych wyników.
// Zakresy: mp.pl (Medycyna Praktyczna, „Morfologia krwi”) – RBC, HGB, HCT, MCHC, WBC, PLT;
// MCV i MCH – typowe zakresy podawane przez laboratoria (MCV 80–100 fl, MCH 27–33 pg).
// Progi „znaczne odchylenie” – orientacyjne, na podstawie list wartości krytycznych laboratoriów szpitalnych
// i kryteriów przeglądu ISLH (hemoglobina < 8 g/dl; płytki < 50 tys./µl – wg mp.pl ok. 50 tys. wystarcza do
// prawidłowego krzepnięcia; leukocyty > 30 tys./µl – wg mp.pl może to wskazywać na chorobę krwi).
// Opisy przyczyn: mp.pl i Zintegrowana Platforma Edukacyjna (zpe.gov.pl). Laboratoria podają własne zakresy.

export const PARAMS = [
  {
    id: 'rbc', name: 'Erytrocyty (RBC)', unit: 'mln/µl', step: '0.01',
    range: { k: [3.5, 5.2], m: [4.2, 5.4] },
    low: 'Obniżona liczba krwinek czerwonych może oznaczać niedokrwistość (anemię) – najczęściej z niedoboru żelaza, witaminy B12 lub kwasu foliowego; także przy chorobach przewlekłych, utracie krwi lub nadmiernym rozpadzie krwinek.',
    high: 'Podwyższona liczba krwinek czerwonych najczęściej wynika z odwodnienia. Może też towarzyszyć przewlekłemu niedotlenieniu (palenie papierosów, pobyt wysoko w górach, choroby płuc lub serca), a rzadko chorobom szpiku.',
  },
  {
    id: 'hgb', name: 'Hemoglobina (HGB)', unit: 'g/dl', step: '0.1', units: ['g/dl', 'mmol/l'],
    range: { k: [12, 16], m: [14, 18] }, severe: [8, 20],
    low: 'Niskie stężenie hemoglobiny to główny wskaźnik niedokrwistości. Najczęstsze przyczyny: niedobór żelaza, witaminy B12 lub kwasu foliowego, utrata krwi, choroby przewlekłe.',
    high: 'Podwyższona hemoglobina najczęściej towarzyszy odwodnieniu lub przewlekłemu niedotlenieniu (np. palenie, choroby płuc); rzadziej chorobom szpiku.',
    severeLow: 'Znacznie obniżona hemoglobina oznacza ciężką niedokrwistość – organizm może nie otrzymywać wystarczająco tlenu.',
    severeHigh: 'Bardzo wysoka hemoglobina zwiększa lepkość krwi i ryzyko zakrzepów.',
  },
  {
    id: 'hct', name: 'Hematokryt (HCT)', unit: '%', step: '0.1',
    range: { k: [37, 47], m: [40, 54] }, severe: [24, 60], max: 100,
    low: 'Obniżony hematokryt zwykle idzie w parze z niską hemoglobiną i może wskazywać na niedokrwistość; rzadziej na przewodnienie organizmu.',
    high: 'Podwyższony hematokryt najczęściej wynika z odwodnienia (upał, wymioty, biegunka, mało płynów); może też towarzyszyć nadkrwistości.',
    severeLow: 'Znacznie obniżony hematokryt – zwykle towarzyszy ciężkiej niedokrwistości.',
    severeHigh: 'Bardzo wysoki hematokryt zwiększa lepkość krwi i ryzyko zakrzepów.',
  },
  {
    id: 'mcv', name: 'MCV – średnia objętość krwinki', unit: 'fl', step: '0.1',
    range: { k: [80, 100], m: [80, 100] },
    low: 'Małe krwinki czerwone (mikrocytoza) – najczęściej przy niedoborze żelaza, rzadziej przy talasemii.',
    high: 'Duże krwinki czerwone (makrocytoza) – m.in. przy niedoborze witaminy B12 lub kwasu foliowego, nadużywaniu alkoholu, niedoczynności tarczycy; bywa też w ciąży.',
  },
  {
    id: 'mch', name: 'MCH – średnia masa Hb w krwince', unit: 'pg', step: '0.1',
    range: { k: [27, 33], m: [27, 33] },
    low: 'Mniej hemoglobiny w krwince – najczęściej przy niedoborze żelaza, rzadziej przy talasemii.',
    high: 'Podwyższone MCH występuje rzadko – zwykle razem z dużymi krwinkami (wysokie MCV), rzadziej np. przy wrodzonej sferocytozie.',
  },
  {
    id: 'mchc', name: 'MCHC – średnie stężenie Hb w krwince', unit: 'g/dl', step: '0.1',
    range: { k: [32, 36], m: [32, 36] },
    low: 'Obniżone MCHC – najczęściej przy niedoborze żelaza, rzadziej przy talasemii.',
    high: 'Podwyższone MCHC występuje rzadko, np. przy wrodzonej sferocytozie; bywa też zakłóceniem pomiaru – warto powtórzyć badanie.',
  },
  {
    id: 'wbc', name: 'Leukocyty (WBC)', unit: 'tys./µl', step: '0.01',
    range: { k: [4, 10], m: [4, 10] }, severe: [2, 30],
    low: 'Mało krwinek białych (leukopenia) – często po niedawnej infekcji wirusowej (np. grypa, przeziębienie); rzadziej przy niedożywieniu, lekach osłabiających odporność lub chorobach szpiku.',
    high: 'Dużo krwinek białych (leukocytoza) – najczęściej infekcja lub stan zapalny. Niewielki, przejściowy wzrost bywa po posiłku, wysiłku lub stresie.',
    severeLow: 'Bardzo mało krwinek białych oznacza osłabioną obronę przed zakażeniami.',
    severeHigh: 'Bardzo wysoka liczba krwinek białych wymaga pilnej diagnostyki – może wskazywać na ciężkie zakażenie lub chorobę krwi.',
  },
  {
    id: 'plt', name: 'Płytki krwi (PLT)', unit: 'tys./µl', step: '1',
    range: { k: [150, 400], m: [150, 400] }, severe: [50, 1000],
    low: 'Mało płytek (małopłytkowość) – może wynikać z zakażeń wirusowych, leków, niedoboru witaminy B12 lub kwasu foliowego, chorób wątroby lub szpiku. Bywa też błędem pomiaru (np. zbyt długi czas od pobrania do badania) – warto powtórzyć badanie.',
    high: 'Dużo płytek (nadpłytkowość) – najczęściej odczynowo: przewlekłe stany zapalne, niedobór żelaza, wysiłek, po usunięciu śledziony, w ciąży; rzadziej choroby szpiku.',
    severeLow: 'Znacznie obniżona liczba płytek zwiększa ryzyko krwawień i siniaków.',
    severeHigh: 'Bardzo wysoka liczba płytek może zwiększać ryzyko zakrzepów, a także krwawień.',
  },
];

// „Co może oznaczać taki układ wyników” – połączenia parametrów (nie pojedyncze wartości). Przyczyny opisowo,
// od najczęstszych, bez procentów: z samej morfologii nie da się policzyć prawdopodobieństwa choroby.
// Podstawy: mp.pl (Interna – podział niedokrwistości wg MCV i retikulocytów; artykuły o MCV, niedokrwistości
// aplastycznej, czerwienicy prawdziwej), zalecenia dot. rzekomej małopłytkowości zależnej od EDTA (PMC11493459).
// s – stan parametru: 'low' | 'high' | 'ok' | undefined (nie wpisano). Pierwszy pasujący wzorzec z grupy wyklucza kolejne z tej grupy.
// params – parametry wzorca: gdy któryś przekracza próg alarmowy, opis dostaje pierwszeństwo pilnego kontaktu z lekarzem
// (zamiast zwykłych dalszych kroków, np. powtórzenia badania za kilka tygodni).
const anemic = (s) => s.hgb === 'low' || (!s.hgb && (s.hct === 'low' || (!s.hct && s.rbc === 'low')));
// Co wskazało niedokrwistość: HGB, a gdy brak jej ocenionego wyniku (pole puste albo błędne) – HCT lub RBC (z zastrzeżeniem)
const anemiaBy = (s) => s.hgb === 'low' ? 'Niska hemoglobina'
  : s.hct === 'low' ? 'Niski hematokryt (brak ocenionego wyniku HGB – bez niego ocena niedokrwistości jest mniej pewna)'
  : 'Niska liczba erytrocytów (brak ocenionego wyniku HGB i HCT – bez nich ocena niedokrwistości jest mniej pewna)';
export const PATTERNS = [
  { id: 'pan', params: ['hgb', 'hct', 'rbc', 'wbc', 'plt'], group: 'pan', urgent: true, when: (s) => anemic(s) && s.wbc === 'low' && s.plt === 'low',
    title: 'Obniżone wszystkie trzy linie krwinek (pancytopenia)',
    text: 'Jednoczesny niedobór krwinek czerwonych, białych i płytek wymaga pilnej konsultacji lekarskiej.',
    causes: 'Przyczyny bywają różne: znaczny niedobór witaminy B12 lub kwasu foliowego, działanie niektórych leków, infekcje wirusowe, powiększona śledziona, a także choroby szpiku.',
    next: 'Lekarz zwykle zleca rozmaz krwi, retikulocyty, witaminę B12 i kwas foliowy, badania wątroby; czasem konsultację hematologiczną.' },
  { id: 'micro', params: ['hgb', 'hct', 'rbc', 'mcv'], group: 'rbc', when: (s) => anemic(s) && s.mcv === 'low',
    title: 'Niedokrwistość z małymi krwinkami (mikrocytowa)',
    text: (s) => `${anemiaBy(s)} razem z niskim MCV.`,
    causes: 'Najczęściej niedobór żelaza (np. przy obfitych miesiączkach, utracie krwi z przewodu pokarmowego, diecie ubogiej w żelazo). Rzadziej talasemia lub niedokrwistość chorób przewlekłych.',
    next: 'Zwykle: ferrytyna, żelazo i TIBC, retikulocyty; zależnie od sytuacji szukanie źródła utraty krwi.' },
  { id: 'macro', params: ['hgb', 'hct', 'rbc', 'mcv'], group: 'rbc', when: (s) => anemic(s) && s.mcv === 'high',
    title: 'Niedokrwistość z dużymi krwinkami (makrocytowa)',
    text: (s) => `${anemiaBy(s)} razem z wysokim MCV.`,
    causes: 'Między innymi niedobór witaminy B12 lub kwasu foliowego, nadużywanie alkoholu, choroby wątroby, niedoczynność tarczycy, niektóre leki.',
    next: 'Zwykle: witamina B12, kwas foliowy, TSH, badania wątroby, retikulocyty.' },
  { id: 'normo', params: ['hgb', 'hct', 'rbc', 'mcv'], group: 'rbc', when: (s) => anemic(s) && s.mcv === 'ok',
    title: 'Niedokrwistość z krwinkami prawidłowej wielkości (normocytowa)',
    text: (s) => `${anemiaBy(s)} przy prawidłowym MCV.`,
    causes: 'Między innymi świeża utrata krwi, choroby przewlekłe (np. zapalne, choroba nerek), nadmierny rozpad krwinek (hemoliza), wczesna faza niedoboru żelaza lub niedobory mieszane.',
    next: 'Zwykle: retikulocyty, ferrytyna, kreatynina, bilirubina i LDH.' },
  { id: 'anemia', params: ['hgb', 'hct', 'rbc'], group: 'rbc', when: (s) => anemic(s) && !s.mcv,
    title: 'Cechy niedokrwistości',
    text: 'Obniżone parametry krwinek czerwonych. Wpisz MCV, by zobaczyć, z jakim typem niedokrwistości wynik może się wiązać.',
    causes: 'Najczęściej niedobór żelaza, witaminy B12 lub kwasu foliowego, utrata krwi albo choroby przewlekłe.',
    next: 'Lekarz oceni pełną morfologię i zwykle zleci dalsze badania zależnie od typu niedokrwistości.' },
  { id: 'microOnly', params: ['mcv'], group: 'rbc', when: (s) => s.mcv === 'low' && s.hgb === 'ok',
    title: 'Małe krwinki bez niedokrwistości',
    text: 'Niskie MCV przy prawidłowej hemoglobinie.',
    causes: 'Może to być wczesny niedobór żelaza (zapasy już maleją, hemoglobina jeszcze w normie) albo nosicielstwo talasemii.',
    next: 'Zwykle: ferrytyna; przy prawidłowych zapasach żelaza – czasem badanie w kierunku talasemii.' },
  { id: 'macroOnly', params: ['mcv'], group: 'rbc', when: (s) => s.mcv === 'high' && s.hgb === 'ok',
    title: 'Duże krwinki bez niedokrwistości',
    text: 'Wysokie MCV przy prawidłowej hemoglobinie.',
    causes: 'Między innymi alkohol, niektóre leki, początkowy niedobór witaminy B12 lub kwasu foliowego, choroby wątroby, niedoczynność tarczycy.',
    next: 'Zwykle: witamina B12, kwas foliowy, TSH, badania wątroby.' },
  { id: 'ery', params: ['hgb', 'hct'], group: 'rbcHigh', when: (s) => s.hgb === 'high' || s.hct === 'high',
    title: 'Podwyższona hemoglobina lub hematokryt (nadkrwistość)',
    text: 'Za dużo krwinek czerwonych w stosunku do objętości krwi.',
    causes: (s) => 'Najczęściej odwodnienie (wtedy wynik wraca do normy po nawodnieniu). Także palenie papierosów, pobyt wysoko w górach, choroby płuc lub serca, bezdech senny. Rzadko choroba szpiku (czerwienica prawdziwa)'
      + (s.wbc === 'high' && s.plt === 'high' ? ' – na nią może wskazywać zwłaszcza jednoczesne podwyższenie leukocytów i płytek, jak w tym wyniku.' : '.'),
    nextUrgent: 'Lekarz zdecyduje o dalszych badaniach (m.in. wysycenie krwi tlenem, czasem erytropoetyna).',
    next: 'Często najpierw powtórzenie badania po dobrym nawodnieniu; dalej m.in. pomiar wysycenia krwi tlenem, czasem erytropoetyna.' },
  { id: 'wbcHigh', params: ['wbc'], group: 'wbc', when: (s) => s.wbc === 'high',
    title: 'Podwyższone leukocyty (leukocytoza)',
    text: 'Więcej krwinek białych niż zwykle.',
    causes: 'Najczęściej infekcja (zwłaszcza bakteryjna) lub stan zapalny. Także stres, duży wysiłek, palenie papierosów, ciąża, leki sterydowe. Rzadko choroby krwi – częściej przy bardzo wysokich wartościach.',
    nextUrgent: 'Lekarz zwykle zleca rozmaz krwi i CRP.',
    next: 'Zwykle rozmaz krwi (które krwinki białe przeważają) i CRP; ocena objawów.' },
  { id: 'wbcLow', params: ['wbc'], group: 'wbc', when: (s) => s.wbc === 'low',
    title: 'Obniżone leukocyty (leukopenia)',
    text: 'Mniej krwinek białych niż zwykle.',
    causes: 'Często przejściowo po infekcji wirusowej. Także niektóre leki, choroby autoimmunologiczne, niedobory (np. witaminy B12), rzadziej choroby szpiku.',
    nextUrgent: 'Lekarz zwykle zleca rozmaz krwi i szuka przyczyny.',
    next: 'Zwykle rozmaz krwi i powtórzenie morfologii po kilku tygodniach.' },
  { id: 'pltLow', params: ['plt'], group: 'plt', when: (s) => s.plt === 'low',
    title: 'Obniżone płytki (małopłytkowość)',
    text: 'Mniej płytek krwi niż zwykle.',
    causes: 'Między innymi infekcje wirusowe, leki, małopłytkowość immunologiczna, choroby wątroby. Bywa też fałszywie niski wynik: płytki zlepiają się w probówce z antykoagulantem EDTA (małopłytkowość rzekoma).',
    nextUrgent: 'Lekarz zwykle zleca pilne powtórzenie badania (także na innym antykoagulancie – wyklucza zlepianie płytek) i rozmaz krwi.',
    next: 'Zwykle powtórzenie badania – przy podejrzeniu zlepiania na innym antykoagulancie (cytrynian) – i rozmaz krwi.' },
  { id: 'pltHigh', params: ['plt'], group: 'plt', when: (s) => s.plt === 'high',
    title: 'Podwyższone płytki (nadpłytkowość)',
    text: 'Więcej płytek krwi niż zwykle.',
    causes: (s) => 'Najczęściej odczynowo: stan zapalny lub infekcja, niedobór żelaza' + (s.mcv === 'low' ? ' (na który może wskazywać też niskie MCV w tym wyniku)' : '') + ', po krwawieniu lub usunięciu śledziony. Rzadko choroby szpiku.',
    nextUrgent: 'Lekarz zwykle zleca rozmaz krwi, CRP i ferrytynę.',
    next: 'Zwykle CRP, ferrytyna i powtórzenie morfologii.' },
];

export const HGB_MMOL_TO_GDL = 1.611; // 1 mmol/l hemoglobiny (monomer) ≈ 1,611 g/dl

export const SOURCES = [
  ['Morfologia krwi – mp.pl (Medycyna Praktyczna)', 'https://www.mp.pl/pacjent/badania_zabiegi/99884,morfologia-krwi'],
  ['Wartość diagnostyczna badania laboratoryjnego krwi – zpe.gov.pl', 'https://zpe.gov.pl/a/przeczytaj/DKHdk0im9'],
  ['Kryteria przeglądu morfologii (ISLH) – PMC', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5693276/table/tbl0010'],
  ['Podział niedokrwistości wg MCV – Interna mp.pl', 'https://www.mp.pl/interna/table/B16.15.1-1.'],
  ['MCV – co oznacza wynik – mp.pl', 'https://www.mp.pl/pacjent/badania_zabiegi/341391,mcv-badanie-krwi-co-to-normy-przyczyny-podwyzszonego-mcv-i-ponizej-normy'],
  ['Niedokrwistość aplastyczna (pancytopenia) – mp.pl', 'https://www.mp.pl/pacjent/hematologia/choroby/302676,niedokrwistosc-aplastyczna'],
  ['Czerwienica prawdziwa – mp.pl', 'https://www.mp.pl/pacjent/hematologia/choroby/170462,czerwienica-prawdziwa'],
  ['Małopłytkowość rzekoma zależna od EDTA – zalecenia (PMC)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11493459/'],
  ['Wartości krytyczne w hematologii – przykład listy laboratoryjnej (Avera)', 'https://www.avera.org/app/files/public/cf2d4c33-2a35-412b-b0f8-6650ba3460a4/A_Comprehensive%20Avera%20Critical%20Values%20List_072823-final.pdf'],
];

// Liczba po polsku (przecinek dziesiętny, maks. 2 miejsca)
export const fmtNum = (v, digits = 2) => { const k = 10 ** digits; return (Math.round(v * k) / k).toString().replace('.', ','); };
// Zakres jako tekst: „a–b”
export const fmtRange = ([a, b], digits = 2) => `${fmtNum(a, digits)}–${fmtNum(b, digits)}`;
// Czy zakres zależy od płci
export const bySex = (p) => p.range.k[0] !== p.range.m[0] || p.range.k[1] !== p.range.m[1];
export const PARAM = Object.fromEntries(PARAMS.map((p) => [p.id, p]));
