import { getVariant } from '../data/books';
import { CARRIERS, FREE_SHIPPING_FROM, PAYMENTS, SPLIT_SHIPPING_FEE, isDigital, splitShipments } from './delivery';

export function cartLines(cart) {
  return cart
    .map((item) => {
      const f = getVariant(item.variantId);
      return f ? { ...item, work: f.work, variant: f.variant, total: f.variant.price * item.qty } : null;
    })
    .filter(Boolean);
}

export function cartTotals(lines, checkout, split) {
  const subtotal = lines.reduce((a, l) => a + l.total, 0);
  const physical = lines.filter((l) => !isDigital(l.variant));
  const digital = lines.filter((l) => isDigital(l.variant));
  const shipments = splitShipments(
    physical.map((l) => l.variant),
    split,
  );
  const carrier = CARRIERS.find((c) => c.id === checkout.carrier) || CARRIERS[0];
  const payment = PAYMENTS.find((p) => p.id === checkout.payment) || PAYMENTS[0];
  const free = subtotal >= FREE_SHIPPING_FROM;
  let shipping = 0;
  if (physical.length) {
    shipping = free ? 0 : carrier.price;
    if (shipments.length > 1) shipping += SPLIT_SHIPPING_FEE;
  }
  const payFee = physical.length ? payment.price : 0;
  return {
    subtotal,
    physical,
    digital,
    shipments,
    carrier,
    payment,
    shipping,
    payFee,
    free,
    total: subtotal + shipping + payFee,
    hasPreorder: physical.some((l) => l.variant.stock === 'predpredaj'),
    mixed: physical.some((l) => l.variant.stock === 'predpredaj') && physical.some((l) => l.variant.stock !== 'predpredaj'),
  };
}
