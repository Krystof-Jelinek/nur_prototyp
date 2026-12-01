// Detail knihy – jadro zmien.
// N3 (JK-01, JD-06, JD-05): všetky formáty a vydania titulu na jednom mieste, výber prepínačom s cenou.
// N1 (KJ-02, KJ-03): termín doručenia pri tlačidle „Pridať do košíka“, vysvetľujúci „?“.
// N2 (JD-01): nedostupné vydanie = jasný text + posledná cena + upozornenie + odkaz na dostupnú alternatívu.
// N5 (KJ-10): e-kniha sa kupuje bez prihlásenia.
// N6 (JK-05): číslo dielu, odkazy na predchádzajúci / nasledujúci diel, celá séria.
// JK-04: po vložení do košíka sa nákupný blok zmení na „V košíku máte …“.
// KJ-07: Odložiť na neskôr.  KJ-08: zdieľanie oddelené a po slovensky.

import { useEffect, useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  FORMATS,
  FORMAT_ORDER,
  defaultVariant,
  getCategory,
  getWork,
  isAvailable,
  seriesWorks,
} from '../data/books';
import { fullDate, parseDate, price } from '../lib/format';
import { useStore } from '../lib/store';
import Cover from '../components/Cover';
import { RatingInline } from '../components/Stars';
import { DeliveryBox, StockBadge } from '../components/Availability';
import NotifyForm from '../components/NotifyForm';
import Reviews from '../components/Reviews';
import RecentlyViewed from '../components/RecentlyViewed';
import WishButton from '../components/WishButton';
import NotFound from './NotFound';
import { IconCart, IconCheck } from '../components/Icons';
import { useState } from 'react';

function FormatPicker({ work, selected, onSelect }) {
  const groups = FORMAT_ORDER.map((f) => ({ f, list: work.variants.filter((v) => v.format === f) })).filter((g) => g.list.length);
  return (
    <div className="picker" role="radiogroup" aria-label="Formát a vydanie">
      {groups.map(({ f, list }) => (
        <div key={f} className="picker-group">
          <div className="picker-label">{FORMATS[f].long}</div>
          <div className="picker-opts">
            {list.map((v) => {
              const on = v.id === selected.id;
              return (
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  key={v.id}
                  className={`opt ${on ? 'on' : ''} ${isAvailable(v) ? '' : 'off'}`}
                  onClick={() => onSelect(v.id)}
                >
                  <span className="opt-ed">
                    {v.edition && v.edition !== 'E-kniha' ? v.edition : FORMATS[f].label}
                    {v.lang && v.lang !== 'slovenský' && <span className="lang"> · {v.lang}</span>}
                  </span>
                  <span className="opt-price">{isAvailable(v) ? price(v.price) : 'nedostupné'}</span>
                  <span className={`opt-st st-${v.stock === 'skladom' || v.stock === 'digital' ? 'ok' : v.stock === 'nedostupne' ? 'off' : v.stock === 'predpredaj' ? 'pre' : 'warn'}`}>
                    {v.stock === 'skladom' && 'skladom'}
                    {v.stock === 'digital' && 'ihneď'}
                    {v.stock === 'dodavatel' && 'u dodávateľa'}
                    {v.stock === 'predpredaj' && `vychádza ${fullDate(parseDate(v.release))}`}
                    {v.stock === 'nedostupne' && 'nie je skladom'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function BuyBlock({ work, variant, onSelect }) {
  const { addToCart, cartQty } = useStore();
  const [qty, setQty] = useState(1);
  const inCart = cartQty(variant.id);
  const digital = !FORMATS[variant.format].print;

  useEffect(() => {
    setQty(1);
  }, [variant.id]);

  if (!isAvailable(variant)) {
    const alternatives = work.variants.filter(isAvailable);
    return (
      <div className="buy">
        <div className="price-row">
          <span className="price-na">Momentálne nedostupné</span>
          {variant.lastPrice && <span className="muted">posledná cena {price(variant.lastPrice)}</span>}
        </div>
        <StockBadge variant={variant} />
        <p className="small">{variant.restock}</p>
        <NotifyForm variant={variant} />
        {alternatives.length > 0 && (
          <div className="alt">
            <b>Dostupné inak:</b>
            {alternatives.map((a) => (
              <button type="button" key={a.id} className="linkbtn" onClick={() => onSelect(a.id)}>
                {FORMATS[a.format].label}
                {a.edition && a.format !== 'ekniha' ? ` (${a.edition})` : ''} za {price(a.price)}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="buy">
      <div className="price-row">
        <span className="price-big">{price(variant.price)}</span>
        <span className="muted small">vrátane DPH</span>
      </div>
      <StockBadge variant={variant} />
      <DeliveryBox variant={variant} />
      {inCart > 0 ? (
        <div className="in-cart">
          <div className="in-cart-msg">
            <IconCheck /> V košíku máte {inCart} ks tohto {digital ? 'formátu' : 'vydania'}
          </div>
          <div className="buy-row">
            <Link to="/kosik" className="btn btn-primary btn-grow">
              Prejsť do košíka
            </Link>
            {!digital && (
              <button type="button" className="btn btn-secondary" onClick={() => addToCart(work.id, variant.id, 1)}>
                + 1 ks
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="buy-row">
          {!digital && (
            <label className="qty">
              <span className="sr">Počet kusov</span>
              <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Menej">
                −
              </button>
              <input type="number" min={1} max={99} value={qty} onChange={(e) => setQty(Math.max(1, Math.min(99, Number(e.target.value) || 1)))} />
              <button type="button" onClick={() => setQty(Math.min(99, qty + 1))} aria-label="Viac">
                +
              </button>
            </label>
          )}
          <button type="button" className="btn btn-primary btn-grow btn-lg" onClick={() => addToCart(work.id, variant.id, digital ? 1 : qty)}>
            <IconCart />
            {variant.stock === 'predpredaj' ? 'Objednať v predpredaji' : 'Pridať do košíka'}
          </button>
        </div>
      )}
      {digital && (
        <p className="ebook-note">
          <IconCheck /> Kúpite <b>bez registrácie</b> – stačí e-mail, na ktorý pošleme odkaz na stiahnutie.
        </p>
      )}
    </div>
  );
}

export default function BookDetail() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const work = getWork(id);
  const { addRecent } = useStore();

  useEffect(() => {
    if (work) addRecent(work.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const variant = useMemo(() => {
    if (!work) return null;
    return work.variants.find((v) => v.id === params.get('v')) || defaultVariant(work);
  }, [work, params]);

  if (!work) return <NotFound />;

  const select = (vid) => setParams({ v: vid }, { replace: true });
  const cat = getCategory(work.category);
  const series = work.series ? seriesWorks(work.series.id) : [];
  const idx = series.findIndex((w) => w.id === work.id);
  const prev = idx > 0 ? series[idx - 1] : null;
  const next = idx >= 0 && idx < series.length - 1 ? series[idx + 1] : null;

  return (
    <>
      <nav className="crumbs" aria-label="Navigácia">
        <Link to="/">Úvodná stránka</Link> ›{' '}
        {cat?.parent && (
          <>
            <Link to={`/kategoria/${cat.parent}`}>{getCategory(cat.parent).name}</Link> ›{' '}
          </>
        )}
        <Link to={`/kategoria/${cat.id}`}>{cat.name}</Link> › {work.title}
      </nav>

      <div className="detail">
        <div className="detail-cover">
          <Cover work={work} size="lg" variant={variant} />
          <WishButton workId={work.id} variant="full" />
          <div className="share">
            <span>Zdieľať:</span>
            <button type="button" className="linkbtn">Facebook</button>
            <button type="button" className="linkbtn">X</button>
            <button type="button" className="linkbtn">Pinterest</button>
          </div>
        </div>

        <div className="detail-info">
          {work.series && (
            <div className="series-line">
              <Link to={`/hladat?q=${encodeURIComponent(work.series.name)}`} className="series-pill">
                Séria {work.series.name} · {work.series.part}. diel z {work.series.total}
              </Link>
              {prev && (
                <Link to={`/kniha/${prev.id}`} className="series-nav">
                  ‹ {prev.series.part}. diel
                </Link>
              )}
              {next && (
                <Link to={`/kniha/${next.id}`} className="series-nav">
                  {next.series.part}. diel ›
                </Link>
              )}
            </div>
          )}
          <h1 className="detail-title">{work.title}</h1>
          {work.original && <div className="muted small">Originálny názov: {work.original}</div>}
          <div className="detail-author">
            {work.authors.map((a) => (
              <Link key={a} to={`/hladat?q=${encodeURIComponent(a)}`}>
                {a}
              </Link>
            ))}
          </div>
          <RatingInline
            work={work}
            link={(e) => {
              e.preventDefault();
              document.getElementById('recenzie')?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
          <p className="annotation">{work.annotation}</p>
          <FormatPicker work={work} selected={variant} onSelect={select} />
        </div>

        <div className="detail-buy">
          <div className="buy-box">
            <div className="buy-chosen">
              <span className="muted small">Vybraté:</span> <b>{FORMATS[variant.format].long}</b>
              {variant.edition && variant.format !== 'ekniha' && <div className="small">{variant.edition}</div>}
            </div>
            <BuyBlock work={work} variant={variant} onSelect={select} />
          </div>
        </div>
      </div>

      <div className="detail-lower">
        <section className="section">
          <h2 className="sec-title">O knihe</h2>
          {work.description.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </section>

        <section className="section">
          <h2 className="sec-title">Údaje o vybranom vydaní</h2>
          <dl className="facts">
            <dt>Formát</dt>
            <dd>{FORMATS[variant.format].long}</dd>
            {variant.edition && (
              <>
                <dt>Vydanie</dt>
                <dd>{variant.edition}</dd>
              </>
            )}
            {variant.altTitle && (
              <>
                <dt>Názov vydania</dt>
                <dd>{variant.altTitle}</dd>
              </>
            )}
            <dt>Vydavateľ</dt>
            <dd>{variant.publisher}</dd>
            <dt>Jazyk</dt>
            <dd>{variant.lang}</dd>
            <dt>Rok vydania</dt>
            <dd>{variant.stock === 'predpredaj' ? `vychádza ${fullDate(parseDate(variant.release))}` : variant.year}</dd>
            {variant.pages && (
              <>
                <dt>Počet strán</dt>
                <dd>{variant.pages}</dd>
              </>
            )}
            {variant.isbn && (
              <>
                <dt>ISBN</dt>
                <dd>{variant.isbn}</dd>
              </>
            )}
          </dl>
        </section>

        {series.length > 1 && (
          <section className="section">
            <h2 className="sec-title">
              Celá séria {work.series.name}{' '}
              <span className="muted small">
                (v ponuke {series.length} z {work.series.total} dielov)
              </span>
            </h2>
            <ol className="series-list">
              {series.map((w) => {
                const cheapest = w.variants.filter(isAvailable).sort((a, b) => a.price - b.price)[0];
                return (
                  <li key={w.id} className={w.id === work.id ? 'cur' : ''}>
                    <Link to={`/kniha/${w.id}`}>
                      <Cover work={w} size="xs" />
                      <span className="sl-part">{w.series.part}. diel</span>
                      <span className="sl-title">{w.title}</span>
                      <span className="sl-price">{cheapest ? `od ${price(cheapest.price)}` : 'nedostupné'}</span>
                      {w.id === work.id && <span className="sl-here">práve prezeráte</span>}
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        <Reviews work={work} />
        <RecentlyViewed exclude={work.id} />
      </div>
    </>
  );
}
