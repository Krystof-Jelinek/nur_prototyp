// Jednotný zápis cien a dátumov na celom webe (KJ-06: pôvodne „27,57 €“, „27.57 EUR“, „od 3 EUR“ naraz).

export function price(n) {
  return n.toFixed(2).replace('.', ',') + ' €';
}

const DAY_SHORT = ['ne', 'po', 'ut', 'st', 'št', 'pi', 'so'];
const DAY_LONG = ['nedeľa', 'pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota'];

/** „pi 4. 12.“ */
export function shortDate(d) {
  return `${DAY_SHORT[d.getDay()]} ${d.getDate()}. ${d.getMonth() + 1}.`;
}

/** „piatok 4. 12.“ */
export function dayDate(d) {
  return `${DAY_LONG[d.getDay()]} ${d.getDate()}. ${d.getMonth() + 1}.`;
}

/** „22. 1. 2027“ */
export function fullDate(d) {
  return `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}`;
}

export function parseDate(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Slovenské skloňovanie podľa počtu: plural(3, 'kniha', 'knihy', 'kníh') */
export function plural(n, one, few, many) {
  if (n === 1) return one;
  if (n >= 2 && n <= 4) return few;
  return many;
}

export function rating1(n) {
  return n.toFixed(1).replace('.', ',');
}
