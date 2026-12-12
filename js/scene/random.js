// Deterministyczny generator liczb losowych (ten sam układ sceny przy każdym uruchomieniu).
let seed = 7;
export const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export const R = (a, b) => a + (b - a) * rnd();
