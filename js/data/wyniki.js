// Dane wyświetlane w prawej kolumnie (przykładowy wynik / zakresy referencyjne).

// Skład krwi (objętościowo): [nazwa, etykieta, udział do wykresu, kolor]
export const SKLAD = [
  ['Osocze', '55 %', 55, '#d9b23a'],
  ['Erytrocyty', '41–45 %', 43, '#b8262d'],
  ['Leukocyty', '< 1 %', 1, '#a8c8de'],
  ['Trombocyty', '< 1 %', 1, '#7d61cc'],
];

// Parametry kluczowe: [symbol lub 'drop' (ikona kropli), opis, zakres, podpowiedź]
export const PARAMETRY = [
  ['drop', 'Hemoglobina (HGB)', '13,5 – 17,5 g/dl', 'Stężenie hemoglobiny – białka w erytrocytach, które przenosi tlen'],
  ['drop', 'Hematokryt (HCT)', '40 – 52 %', 'Jaki procent objętości krwi zajmują krwinki czerwone'],
  ['MCV', '(śr. obj. erytrocytu)', '80 – 100 fl', 'Średnia objętość pojedynczego erytrocytu (w femtolitrach)'],
  ['MCH', '(śr. masa Hb w erytr.)', '27 – 34 pg', 'Średnia masa hemoglobiny w jednym erytrocycie (w pikogramach)'],
  ['MCHC', '(śr. stęż. Hb w erytr.)', '32 – 36 g/dl', 'Średnie stężenie hemoglobiny w erytrocytach'],
];
