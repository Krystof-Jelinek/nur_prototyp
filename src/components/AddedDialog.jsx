// JK-03: potvrdenie po vložení do košíka – plné pozadie, stmavená stránka, čitateľný text,
// zreteľné tlačidlá. JK-04: zároveň sa mení nákupný blok na detaile („V košíku máte …“).

import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { getVariant, FORMATS } from '../data/books';
import { price } from '../lib/format';
import { fastestDelivery, FREE_SHIPPING_FROM } from '../lib/delivery';
import { shortDate } from '../lib/format';
import Cover from './Cover';
import { IconCheck } from './Icons';

export default function AddedDialog() {
  const { added, closeAdded, state } = useStore();
  const navigate = useNavigate();
  const primaryRef = useRef(null);

  useEffect(() => {
    if (!added) return;
    primaryRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && closeAdded();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [added, closeAdded]);

  if (!added) return null;
  const found = getVariant(added.variantId);
  if (!found) return null;
  const { work, variant } = found;
  const inCart = state.cart.find((i) => i.variantId === variant.id)?.qty || added.qty;
  const total = state.cart.reduce((sum, i) => sum + (getVariant(i.variantId)?.variant.price || 0) * i.qty, 0);
  const fast = fastestDelivery(variant);
  const missing = FREE_SHIPPING_FROM - total;

  return (
    <div className="modal-backdrop" onMouseDown={closeAdded}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="added-title" onMouseDown={(e) => e.stopPropagation()}>
        <button type="button" className="modal-x" onClick={closeAdded} aria-label="Zavrieť">
          ×
        </button>
        <h2 id="added-title" className="modal-title">
          <span className="ok-circle">
            <IconCheck />
          </span>
          Kniha je v košíku
        </h2>
        <div className="added-row">
          <Cover work={work} size="sm" variant={variant} />
          <div>
            <div className="added-name">{work.title}</div>
            <div className="muted">
              {FORMATS[variant.format].long}
              {variant.edition && variant.format !== 'ekniha' ? ` · ${variant.edition}` : ''}
            </div>
            <div className="added-qty">
              V košíku: <b>{inCart} ks</b> · {price(variant.price * inCart)}
            </div>
            {fast?.digital && <div className="dl dl-ok">E-mailom ihneď po zaplatení, bez registrácie</div>}
            {fast?.from && <div className="dl dl-ok">Doručenie najskôr {shortDate(fast.from)}</div>}
          </div>
        </div>
        {missing > 0 && !fast?.digital && (
          <div className="free-ship">
            Do dopravy zadarmo vám chýba <b>{price(missing)}</b>
          </div>
        )}
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={closeAdded}>
            Pokračovať v nákupe
          </button>
          <button
            type="button"
            ref={primaryRef}
            className="btn btn-primary"
            onClick={() => {
              closeAdded();
              navigate('/kosik');
            }}
          >
            Prejsť do košíka
          </button>
        </div>
      </div>
    </div>
  );
}
