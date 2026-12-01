// Výpočet termínu doručenia (N1 – KJ-02, KJ-03).
// Pôvodný web uvádza len „Na sklade“ a počet pracovných dní v rozbaľovacom texte v kroku 3.
// Prototyp počíta konkrétny dátum z dnešného dňa vrátane víkendov a sviatkov.
// Lehoty dopravcov sú ukážkové.

import { parseDate } from './format';

const HOLIDAYS_MD = ['1-1', '1-6', '5-1', '5-8', '7-5', '8-29', '9-15', '11-1', '12-24', '12-25', '12-26'];
const HOLIDAYS_EXTRA = ['2027-3-26', '2027-3-29']; // Veľká noc 2027

export const CUTOFF_HOUR = 14;
export const FREE_SHIPPING_FROM = 39;
export const SPLIT_SHIPPING_FEE = 2.5;

export const CARRIERS = [
  { id: 'zbox', name: 'Packeta Z-BOX', desc: 'Vyzdvihnete kedykoľvek, 24 hodín denne', price: 2.5, min: 1, max: 1 },
  { id: 'packeta', name: 'Packeta – výdajné miesto', desc: 'Viac ako 2 500 miest po celom Slovensku', price: 2.5, min: 1, max: 2 },
  { id: 'gls', name: 'Kuriér GLS – na adresu', desc: 'Kuriér vám v deň doručenia pošle SMS', price: 3.9, min: 1, max: 1 },
  { id: 'posta', name: 'Slovenská pošta – na adresu', desc: 'Doručí poštový doručovateľ', price: 3.9, min: 2, max: 3 },
];

export const PAYMENTS = [
  { id: 'karta', name: 'Platobná karta online', price: 0 },
  { id: 'prevod', name: 'Bankový prevod / Pay by square', price: 0 },
  { id: 'dobierka', name: 'Dobierka (platba pri prevzatí)', price: 1, physicalOnly: true },
];

export function today() {
  return new Date();
}

function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function isWorkday(d) {
  const day = d.getDay();
  if (day === 0 || day === 6) return false;
  if (HOLIDAYS_MD.includes(`${d.getMonth() + 1}-${d.getDate()}`)) return false;
  if (HOLIDAYS_EXTRA.includes(`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`)) return false;
  return true;
}

export function addWorkdays(date, n) {
  const d = new Date(date);
  let left = n;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    if (isWorkday(d)) left--;
  }
  return d;
}

function nextWorkdayFrom(date) {
  const d = new Date(date);
  while (!isWorkday(d)) d.setDate(d.getDate() + 1);
  return d;
}

/** Stihne sa ešte dnešná expedícia? */
export function beforeCutoff(ref = today()) {
  return isWorkday(ref) && ref.getHours() < CUTOFF_HOUR;
}

/** Deň, keď balík opustí sklad. null = titul sa nedá dodať (nedostupný) alebo e-kniha. */
export function dispatchDate(variant, ref = today()) {
  const start = startOfDay(ref);
  switch (variant.stock) {
    case 'skladom':
      return beforeCutoff(ref) ? start : addWorkdays(start, 1);
    case 'dodavatel':
      return addWorkdays(start, variant.supplierDays ?? 5);
    case 'predpredaj': {
      const rel = parseDate(variant.release);
      return nextWorkdayFrom(rel < start ? start : rel);
    }
    default:
      return null;
  }
}

export function deliveryWindow(dispatch, carrier) {
  return [addWorkdays(dispatch, carrier.min), addWorkdays(dispatch, carrier.max)];
}

/** Najrýchlejšie doručenie pre jeden variant (na detail a do výsledkov). */
export function fastestDelivery(variant, ref = today()) {
  if (variant.format === 'ekniha' || variant.format === 'audiokniha') return { digital: true };
  const dispatch = dispatchDate(variant, ref);
  if (!dispatch) return null;
  let best = null;
  for (const c of CARRIERS) {
    const [from, to] = deliveryWindow(dispatch, c);
    if (!best || from < best.from) best = { carrier: c, from, to };
  }
  const sameDay = CARRIERS.filter((c) => deliveryWindow(dispatch, c)[0].getTime() === best.from.getTime());
  return { dispatch, ...best, carriers: sameDay };
}

/** Termín doručenia celej zásielky (skupiny položiek) cez daného dopravcu. */
export function shipmentWindow(variants, carrier, ref = today()) {
  const dispatches = variants.map((v) => dispatchDate(v, ref)).filter(Boolean);
  if (!dispatches.length) return null;
  const dispatch = new Date(Math.max(...dispatches.map((d) => d.getTime())));
  const [from, to] = deliveryWindow(dispatch, carrier);
  return { dispatch, from, to };
}

export function isDigital(variant) {
  return variant.format === 'ekniha' || variant.format === 'audiokniha';
}

/** Rozdelí fyzické položky košíka na zásielky podľa voľby zákazníka (KJ-04). */
export function splitShipments(physicalVariants, split) {
  const ready = physicalVariants.filter((v) => v.stock !== 'predpredaj');
  const pre = physicalVariants.filter((v) => v.stock === 'predpredaj');
  if (split === 'oddelene' && ready.length && pre.length) {
    return [
      { label: 'Zásielka 1 – knihy na sklade', variants: ready },
      { label: 'Zásielka 2 – predpredaj (po vydaní)', variants: pre },
    ];
  }
  return physicalVariants.length ? [{ label: null, variants: physicalVariants }] : [];
}
