// Dane wyświetlane w prawej kolumnie.

// Skład krwi (objętościowo): [nazwa, etykieta, udział do wykresu, kolor]
export const SKLAD = [
  ['Osocze', '55 %', 55, '#d9b23a'],
  ['Erytrocyty', '41–45 %', 43, '#b8262d'],
  ['Leukocyty', '< 1 %', 1, '#a8c8de'],
  ['Trombocyty', '< 1 %', 1, '#7d61cc'],
];

// Wiersze paneli „Liczebność” i „Parametry kluczowe”. Zakresy pochodzą z js/data/normy.js (te same co w formularzu
// oceny wyników), więc panel i ocena są zawsze zgodne. [id parametru, ikona lub symbol, etykieta, podpowiedź]
export const LICZEBNOSC = [
  ['rbc', 'i-rbc', 'Erytrocyty', 'Zakres referencyjny liczby krwinek czerwonych w 1 µl krwi'],
  ['wbc', 'i-wbc', 'Leukocyty', 'Zakres referencyjny liczby krwinek białych w 1 µl krwi'],
  ['plt', 'i-plt', 'Trombocyty', 'Zakres referencyjny liczby płytek krwi w 1 µl krwi'],
];
export const PARAMETRY = [
  ['hgb', 'drop', 'Hemoglobina (HGB)', 'Stężenie hemoglobiny – białka w erytrocytach, które przenosi tlen'],
  ['hct', 'drop', 'Hematokryt (HCT)', 'Jaki procent objętości krwi zajmują krwinki czerwone'],
  ['mcv', 'MCV', '(śr. obj. erytrocytu)', 'Średnia objętość pojedynczego erytrocytu (w femtolitrach)'],
  ['mch', 'MCH', '(śr. masa Hb w erytr.)', 'Średnia masa hemoglobiny w jednym erytrocycie (w pikogramach)'],
  ['mchc', 'MCHC', '(śr. stęż. Hb w erytr.)', 'Średnie stężenie hemoglobiny w erytrocytach'],
];
