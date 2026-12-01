// Úvodná stránka. Rozloženie ako bux.sk (žánre vľavo, obsah v strede, bestsellery vpravo),
// ale bez bočných reklám a s jedným nenápadným bannerom (N7 / H8: JD-02, posttesty RL, MB, SS, IS, JF2).
// JD-07: aktívna záložka Týždeň/Mesiac je jednoznačne zvýraznená.
// JD-10: pri knihe s jednou cenou sa nepíše „Od:“.
// KJ-01: predpredaj s presným dátumom vydania.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { WORKS, isAvailable } from '../data/books';
import { parseDate, price } from '../lib/format';
import Sidebar from '../components/Sidebar';
import { MiniCard } from '../components/BookCard';
import RecentlyViewed from '../components/RecentlyViewed';
import Cover from '../components/Cover';
import { useStore } from '../lib/store';

function Bestsellers() {
  const [period, setPeriod] = useState('week');
  const list = WORKS.filter((w) => w.rank?.[period]).sort((a, b) => a.rank[period] - b.rank[period]).slice(0, 5);
  return (
    <section className="side-box best">
      <h2 className="box-title">Bestsellery</h2>
      <div className="seg" role="tablist" aria-label="Obdobie rebríčka">
        {[
          ['week', 'Tento týždeň'],
          ['month', 'Tento mesiac'],
        ].map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={period === id} className={period === id ? 'on' : ''} onClick={() => setPeriod(id)}>
            {label}
          </button>
        ))}
      </div>
      <ol className="best-list">
        {list.map((w, i) => {
          const av = w.variants.filter(isAvailable);
          const prices = av.map((x) => x.price);
          const min = Math.min(...prices);
          const multi = new Set(prices).size > 1;
          return (
            <li key={w.id}>
              <span className="best-n">{i + 1}</span>
              <Link to={`/kniha/${w.id}`} className="best-item">
                <Cover work={w} size="xs" />
                <span>
                  <span className="best-title">{w.title}</span>
                  <span className="muted small">{w.authors[0]}</span>
                  <span className="best-price">
                    {multi && <span className="muted">od </span>}
                    {price(min)}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      <Link to={`/rebricek?obdobie=${period}`} className="box-more">
        Celý rebríček za {period === 'week' ? 'týždeň' : 'mesiac'} ›
      </Link>
    </section>
  );
}

function Wishteaser() {
  const { state } = useStore();
  if (state.wish.length) {
    return (
      <Link to="/odlozene" className="side-box wish-teaser">
        <b>Odložené knihy ({state.wish.length})</b>
        <span>Pokračujte tam, kde ste skončili.</span>
      </Link>
    );
  }
  return (
    <div className="side-box wish-teaser">
      <b>♡ Novinka: odložte si knihu</b>
      <span>Klikom na srdiečko si knihu uložíte na neskôr – aj bez prihlásenia.</span>
    </div>
  );
}

export default function Home() {
  const novinky = WORKS.filter((w) => w.novinka).sort((a, b) => parseDate(b.published) - parseDate(a.published));
  const pre = WORKS.filter((w) => w.variants.some((v) => v.stock === 'predpredaj'));
  const tipy = WORKS.filter((w) => w.extraCategories?.includes('darceky')).sort((a, b) => b.popularity - a.popularity).slice(0, 5);

  return (
    <div className="layout-3">
      <div className="col-side">
        <Sidebar />
        <Wishteaser />
      </div>
      <div className="col-main">
        <Link to="/kategoria/darceky" className="promo">
          <span>
            <b>Vianočné tipy na knižné darčeky</b>
            <span>Objednajte do 18. 12. a knihy skladom budú pod stromčekom včas. Termín doručenia vidíte pri každej knihe.</span>
          </span>
          <span className="promo-cta">Pozrieť tipy ›</span>
        </Link>

        <section className="section">
          <div className="sec-head">
            <h2 className="sec-title">Novinky</h2>
            <Link to="/novinky">Všetky novinky ›</Link>
          </div>
          <div className="strip">
            {novinky.slice(0, 5).map((w) => (
              <MiniCard key={w.id} work={w} />
            ))}
          </div>
        </section>

        <section className="section">
          <div className="sec-head">
            <h2 className="sec-title">Predpredaj</h2>
            <Link to="/predpredaj">Celý predpredaj ›</Link>
          </div>
          <div className="strip">
            {pre.map((w) => (
              <MiniCard key={w.id} work={w} />
            ))}
          </div>
        </section>

        <section className="section">
          <div className="sec-head">
            <h2 className="sec-title">Tipy na darček</h2>
            <Link to="/kategoria/darceky">Všetky tipy ›</Link>
          </div>
          <div className="strip">
            {tipy.map((w) => (
              <MiniCard key={w.id} work={w} />
            ))}
          </div>
        </section>

        <RecentlyViewed />
      </div>
      <div className="col-right">
        <Bestsellers />
      </div>
    </div>
  );
}
