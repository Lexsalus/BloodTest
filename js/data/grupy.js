// Grupy krwi (AB0 i RhD): antygeny, przeciwciała i zgodność krwinek wyliczane z reguł, nie wpisywane ręcznie.
// - antygeny: litery grupy (A, B) i D przy Rh+;
// - przeciwciała naturalne: przeciw antygenom AB0, których grupa nie ma (anty-D naturalnie nie występują);
// - krwinki dawcy są zgodne z biorcą, gdy dawca nie ma antygenu AB0, którego nie ma biorca,
//   a biorca Rh− dostaje tylko krwinki Rh−. Przed każdym przetoczeniem wykonuje się próbę zgodności.
// Źródła: mp.pl („Grupa krwi – jakie są grupy krwi”), doz.pl („Jakie są grupy i rodzaje krwi?”),
// Canadian Blood Services – warianty RhD (częściowe D).

export const GROUPS = ['0-', '0+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'].map((id) => {
  const abo = id.replace(/[+-]/, ''), rh = id.endsWith('+');
  return { id, abo, rh, a: abo.includes('A'), b: abo.includes('B'), label: `${abo} Rh${rh ? '+' : '−'}` };
});

export const canGive = (donor, recipient) =>
  (!donor.a || recipient.a) && (!donor.b || recipient.b) && (!donor.rh || recipient.rh);

export function describe(g) {
  const antigens = [g.a && 'A', g.b && 'B', g.rh && 'D (Rh)'].filter(Boolean);
  const antibodies = [!g.a && 'anty-A', !g.b && 'anty-B'].filter(Boolean);
  return {
    receiveFrom: GROUPS.filter((d) => canGive(d, g)),
    giveTo: GROUPS.filter((r) => canGive(g, r)),
    tip: `Grupa ${g.abo}, Rh ${g.rh ? 'dodatni' : 'ujemny'}: na erytrocytach ${antigens.length ? 'antygen' + (antigens.length > 1 ? 'y ' : ' ') + antigens.join(', ') : 'brak antygenów A, B i D'}; w osoczu ${antibodies.length ? 'przeciwciała ' + antibodies.join(' i ') : 'brak przeciwciał anty-A i anty-B'}`,
    antiDTip: g.rh
      ? 'Przeciwciała anty-D nie występują naturalnie; osoba Rh+ z typowym antygenem D ich nie wytwarza. Wyjątkiem są rzadkie warianty D (np. częściowe D), przy których mogą powstać przeciwciała przeciw brakującym fragmentom antygenu – model pokazuje typowy przypadek'
      : 'Przeciwciała anty-D nie występują naturalnie – osoba Rh− może je wytworzyć po kontakcie z krwinkami Rh+ (przetoczenie, ciąża)',
  };
}
