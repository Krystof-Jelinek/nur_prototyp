// Košík.
// KJ-05 / MH-05: cena sa prepočíta hneď po zmene množstva (bez tlačidla „Prepočítať“).
// KJ-04: pri kombinácii predpredaja a kníh na sklade je voľba „poslať oddelene / spolu“ NAD tlačidlom.
// KJ-02: odhad doručenia už v košíku.  KJ-07: „Odložiť na neskôr“ presunie knihu do odložených.
// KJ-10: e-knihy bez registrácie.

import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../lib/store';
import { cartLines, cartTotals } from '../lib/cart';
import { CARRIERS, FREE_SHIPPING_FROM, SPLIT_SHIPPING_FEE, fastestDelivery, isDigital, shipmentWindow } from '../lib/delivery';
import { FORMATS } from '../data/books';
import { fullDate, parseDate, price, shortDate } from '../lib/format';
import Steps from '../components/Steps';
import Cover from '../components/Cover';
import { StockBadge } from '../components/Availability';
import { IconInfo } from '../components/Icons';

export default function Cart() {
  const { state, setQty, removeFromCart, toggleWish, isWished, setSplit, toast } = useStore();
  const navigate = useNavigate();
  const lines = cartLines(state.cart);
  const t = cartTotals(lines, state.checkout, state.split);

  if (!lines.length) {
    return (
      <div className="narrow">
        <Steps current={0} />
        <div className="empty">
          <h1>Košík je prázdny</h1>
          <p>
            Vyberte si z <Link to="/novinky">noviniek</Link>, <Link to="/rebricek">bestsellerov</Link> alebo sa vráťte k{' '}
            <Link to="/odlozene">odloženým knihám</Link>.
          </p>
        </div>
      </div>
    );
  }

  const preVariant = t.physical.find((l) => l.variant.stock === 'predpredaj')?.variant;
  const fastCarrier = CARRIERS[0];

  return (
    <div>
      <Steps current={0} />
      <h1>Košík</h1>
      <div className="checkout-layout">
        <div className="cart-left">
          <ul className="cart-list">
            {lines.map((l) => {
              const digital = isDigital(l.variant);
              const fast = fastestDelivery(l.variant);
              return (
                <li key={l.variantId} className="cart-item">
                  <Link to={`/kniha/${l.work.id}?v=${l.variant.id}`}>
                    <Cover work={l.work} size="sm" variant={l.variant} />
                  </Link>
                  <div className="ci-main">
                    <Link to={`/kniha/${l.work.id}?v=${l.variant.id}`} className="ci-title">
                      {l.work.title}
                    </Link>
                    <div className="muted small">
                      {FORMATS[l.variant.format].long}
                      {l.variant.edition && l.variant.format !== 'ekniha' ? ` · ${l.variant.edition}` : ''}
                    </div>
                    <StockBadge variant={l.variant} />
                    <div className="small">
                      {digital
                        ? l.variant.stock === 'predpredaj'
                          ? `E-mailom v deň vydania ${fullDate(parseDate(l.variant.release))}`
                          : 'Odkaz na stiahnutie príde e-mailom ihneď po zaplatení'
                        : fast?.from && `Doručenie najskôr ${shortDate(fast.from)}`}
                    </div>
                    <div className="ci-actions">
                      {!isWished(l.work.id) && (
                        <button
                          type="button"
                          className="linkbtn"
                          onClick={() => {
                            toggleWish(l.work.id);
                            removeFromCart(l.variantId);
                          }}
                        >
                          Odložiť na neskôr
                        </button>
                      )}
                      <button
                        type="button"
                        className="linkbtn danger"
                        onClick={() => {
                          removeFromCart(l.variantId);
                          toast('Kniha odstránená z košíka', 'info');
                        }}
                      >
                        Odstrániť
                      </button>
                    </div>
                  </div>
                  <div className="ci-qty">
                    {digital ? (
                      <span className="muted small">1 licencia</span>
                    ) : (
                      <div className="qty">
                        <button type="button" onClick={() => setQty(l.variantId, l.qty - 1)} aria-label="Menej" disabled={l.qty <= 1}>
                          −
                        </button>
                        <input
                          type="number"
                          min={1}
                          max={99}
                          value={l.qty}
                          aria-label="Počet kusov"
                          onChange={(e) => setQty(l.variantId, Number(e.target.value) || 1)}
                        />
                        <button type="button" onClick={() => setQty(l.variantId, l.qty + 1)} aria-label="Viac">
                          +
                        </button>
                      </div>
                    )}
                    <div className="muted small">{price(l.variant.price)} / ks</div>
                  </div>
                  <div className="ci-total">{price(l.total)}</div>
                </li>
              );
            })}
          </ul>

          {t.mixed && (
            <div className="choice-box" role="group" aria-labelledby="split-h">
              <h2 id="split-h">
                <IconInfo /> Máte v košíku knihu v predpredaji
              </h2>
              <p>
                „{t.physical.find((l) => l.variant.stock === 'predpredaj').work.title}“ vychádza až{' '}
                <b>{fullDate(parseDate(preVariant.release))}</b>. Ako chcete objednávku poslať?
              </p>
              <label className={`choice ${state.split === 'oddelene' ? 'on' : ''}`}>
                <input type="radio" name="split" checked={state.split === 'oddelene'} onChange={() => setSplit('oddelene')} />
                <span>
                  <b>Poslať oddelene</b> – knihy na sklade doručíme najskôr{' '}
                  {shortDate(shipmentWindow(t.physical.filter((l) => l.variant.stock !== 'predpredaj').map((l) => l.variant), fastCarrier).from)}
                  , predpredaj po vydaní.
                  <span className="muted"> Príplatok za druhú zásielku {price(SPLIT_SHIPPING_FEE)}.</span>
                </span>
              </label>
              <label className={`choice ${state.split === 'spolu' ? 'on' : ''}`}>
                <input type="radio" name="split" checked={state.split === 'spolu'} onChange={() => setSplit('spolu')} />
                <span>
                  <b>Poslať všetko spolu</b> – celú objednávku odošleme až po vydaní, doručíme najskôr{' '}
                  {shortDate(shipmentWindow(t.physical.map((l) => l.variant), fastCarrier).from)}.
                </span>
              </label>
            </div>
          )}

          {t.digital.length > 0 && (
            <p className="ebook-note">
              <IconInfo /> E-knihy a audioknihy kúpite <b>bez registrácie</b>. Odkaz na stiahnutie pošleme na e-mail z ďalšieho kroku.
            </p>
          )}
        </div>

        <aside className="summary">
          <h2>Zhrnutie</h2>
          <dl>
            <dt>Knihy</dt>
            <dd>{price(t.subtotal)}</dd>
            {t.physical.length > 0 && (
              <>
                <dt>Doprava</dt>
                <dd>{t.free ? <span className="ok-text">zadarmo</span> : `od ${price(CARRIERS[0].price)}`}</dd>
              </>
            )}
            {t.shipments.length > 1 && (
              <>
                <dt>Druhá zásielka</dt>
                <dd>{price(SPLIT_SHIPPING_FEE)}</dd>
              </>
            )}
          </dl>
          {t.physical.length > 0 && !t.free && (
            <div className="free-ship">
              Do dopravy zadarmo chýba <b>{price(FREE_SHIPPING_FROM - t.subtotal)}</b>
              <span className="bar">
                <span style={{ width: `${Math.min(100, (t.subtotal / FREE_SHIPPING_FROM) * 100)}%` }} />
              </span>
            </div>
          )}
          <div className="sum-total">
            <span>Spolu {t.physical.length > 0 && !t.free ? 'bez dopravy' : ''}</span>
            <b>{price(t.subtotal + (t.shipments.length > 1 ? SPLIT_SHIPPING_FEE : 0))}</b>
          </div>
          {t.shipments.map((s, i) => {
            const w = shipmentWindow(s.variants, fastCarrier);
            return (
              <div key={i} className="sum-delivery">
                {s.label && <span className="muted small">{s.label}</span>}
                <span>
                  Doručenie najskôr <b>{shortDate(w.from)}</b>
                </span>
              </div>
            );
          })}
          <button type="button" className="btn btn-primary btn-block btn-lg" onClick={() => navigate('/pokladna/udaje')}>
            Pokračovať na dodacie údaje
          </button>
          <p className="small muted center">Objednávate bez registrácie. Nič sa zatiaľ neplatí.</p>
          <Link to="/" className="linkbtn center block">
            ‹ Pokračovať v nákupe
          </Link>
        </aside>
      </div>
    </div>
  );
}
