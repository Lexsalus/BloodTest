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

export const HGB_MMOL_TO_GDL = 1.611; // 1 mmol/l hemoglobiny (monomer) ≈ 1,611 g/dl

export const SOURCES = [
  ['Morfologia krwi – mp.pl (Medycyna Praktyczna)', 'https://www.mp.pl/pacjent/badania_zabiegi/99884,morfologia-krwi'],
  ['Wartość diagnostyczna badania laboratoryjnego krwi – zpe.gov.pl', 'https://zpe.gov.pl/a/przeczytaj/DKHdk0im9'],
  ['Kryteria przeglądu morfologii (ISLH) – PMC', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5693276/table/tbl0010'],
  ['Wartości krytyczne w hematologii – przykład listy laboratoryjnej (Avera)', 'https://www.avera.org/app/files/public/cf2d4c33-2a35-412b-b0f8-6650ba3460a4/A_Comprehensive%20Avera%20Critical%20Values%20List_072823-final.pdf'],
];

// Liczba po polsku (przecinek dziesiętny, maks. 2 miejsca)
export const fmtNum = (v) => (Math.round(v * 100) / 100).toString().replace('.', ',');
// Zakres jako tekst: „a–b”
export const fmtRange = ([a, b]) => `${fmtNum(a)}–${fmtNum(b)}`;
// Czy zakres zależy od płci
export const bySex = (p) => p.range.k[0] !== p.range.m[0] || p.range.k[1] !== p.range.m[1];
export const PARAM = Object.fromEntries(PARAMS.map((p) => [p.id, p]));
