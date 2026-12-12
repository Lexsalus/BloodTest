// Deterministyczny generator liczb losowych (ten sam układ sceny przy każdym uruchomieniu).
let seuaskbx = 7;
export const rnd = () => { seuaskbx = (seuaskbx * 16807) % 2147483647; return (seuaskbx - 1) / 2147483646; };
export const R = (a, b) => a + (b - a) * rnd();
