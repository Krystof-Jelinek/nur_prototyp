// Hodnotenia a recenzie čitateľov (N4).
// MH-01: jedna sekcia „Hodnotenia a recenzie čitateľov“ namiesto „Komentáre (7)“ + „Recenzie (0)“.
// MH-02 / KJ-11: priemer číslom + počet + rozloženie hviezdičiek; text „Zobrazené X recenzií z Y hodnotení“.
// KJ-11: vlastné hodnotenie je samostatný formulár, nie tie isté hviezdičky ako priemer.
// MH-03: bez duplicitnej sekcie „Výber komentárov“, dlhé texty skrátené s „Čítať celé“.
// MH-04: zoradenie a filter podľa počtu hviezdičiek.
// Nový nález z testu (SS, JF2): recenzie sú spoločné pre všetky vydania titulu.

import { useMemo, useState } from 'react';
import { getVariant, ratingInfo, FORMATS } from '../data/books';
import { fullDate, parseDate, plural, rating1 } from '../lib/format';
import { useStore } from '../lib/store';
import { Stars } from './Stars';

function ReviewItem({ rv }) {
  const [more, setMore] = useState(false);
  const [showSpoiler, setShowSpoiler] = useState(false);
  const long = rv.text.length > 170;
  const text = !long || more ? rv.text : rv.text.slice(0, 160).replace(/\s+\S*$/, '') + '…';
  const v = rv.variant ? getVariant(rv.variant)?.variant : null;
  return (
    <li className="review">
      <div className="review-head">
        {rv.stars ? <Stars value={rv.stars} size={15} /> : <span className="muted">bez hodnotenia</span>}
        <b>{rv.name}</b>
        <span className="muted">{fullDate(parseDate(rv.date))}</span>
        {v && (
          <span className="review-ed">
            {FORMATS[v.format].label}
            {v.format !== 'ekniha' && v.edition ? ` · ${v.edition}` : ''}
          </span>
        )}
      </div>
      {rv.spoiler && !showSpoiler ? (
        <p className="spoiler">
          Recenzia prezrádza dej.{' '}
          <button type="button" className="linkbtn" onClick={() => setShowSpoiler(true)}>
            Zobraziť aj tak
          </button>
        </p>
      ) : (
        <p>
          {text}{' '}
          {long && (
            <button type="button" className="linkbtn" onClick={() => setMore((m) => !m)}>
              {more ? 'Skryť' : 'Čítať celé'}
            </button>
          )}
        </p>
      )}
    </li>
  );
}

function RateForm() {
  const { toast } = useStore();
  const [val, setVal] = useState(0);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState('');
  const labels = ['', 'Nepáčila sa mi', 'Slabšia', 'Priemerná', 'Dobrá', 'Výborná'];
  const shown = hover || val;
  return (
    <form
      className="rate-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (!val) return;
        toast('Ďakujeme! (Prototyp – hodnotenie sa neukladá.)');
        setVal(0);
        setText('');
      }}
    >
      <h3>Vaše hodnotenie</h3>
      <p className="muted small">Kliknutím na hviezdičku ohodnotíte knihu. Toto je len vaša známka – priemer čitateľov je vľavo.</p>
      <div className="rate-pick" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            type="button"
            key={i}
            className={`rate-star ${i <= shown ? 'on' : ''}`}
            onMouseEnter={() => setHover(i)}
            onClick={() => setVal(i)}
            aria-label={`${i} z 5 – ${labels[i]}`}
            aria-pressed={val === i}
          >
            ★
          </button>
        ))}
        <span className="rate-label">{shown ? labels[shown] : 'Zatiaľ nehodnotené'}</span>
      </div>
      {val > 0 && (
        <>
          <textarea placeholder="Napíšte pár viet o knihe (nepovinné)" value={text} onChange={(e) => setText(e.target.value)} rows={3} />
          <button type="submit" className="btn btn-secondary">
            Odoslať hodnotenie
          </button>
        </>
      )}
    </form>
  );
}

export default function Reviews({ work }) {
  const { avg, count, dist } = ratingInfo(work);
  const [filter, setFilter] = useState(0);
  const [sort, setSort] = useState('new');

  const list = useMemo(() => {
    let l = [...work.reviews];
    if (filter) l = l.filter((x) => x.stars === filter);
    if (sort === 'new') l.sort((a, b) => b.date.localeCompare(a.date));
    if (sort === 'best') l.sort((a, b) => (b.stars || 0) - (a.stars || 0));
    if (sort === 'worst') l.sort((a, b) => (a.stars || 9) - (b.stars || 9));
    return l;
  }, [work, filter, sort]);

  const max = Math.max(1, ...dist);
  const nRev = work.reviews.length;

  return (
    <section className="section" id="recenzie">
      <h2 className="sec-title">Hodnotenia a recenzie čitateľov</h2>
      <div className="reviews-top">
        <div className="rating-summary">
          {count ? (
            <>
              <div className="big-rating">
                {rating1(avg)}
                <span> z 5</span>
              </div>
              <Stars value={avg} size={22} />
              <div className="muted">
                {count} {plural(count, 'hodnotenie', 'hodnotenia', 'hodnotení')} · {nRev}{' '}
                {plural(nRev, 'recenzia', 'recenzie', 'recenzií')} s textom
              </div>
            </>
          ) : (
            <div className="muted">Kniha zatiaľ nemá žiadne hodnotenie. Buďte prvá/prvý.</div>
          )}
          <p className="small muted">Hodnotenia sú spoločné pre všetky vydania a formáty tohto titulu.</p>
        </div>
        {count > 0 && (
          <div className="dist" aria-label="Rozloženie hodnotení">
            {dist.map((n, i) => {
              const stars = 5 - i;
              return (
                <button
                  type="button"
                  key={stars}
                  className={`dist-row ${filter === stars ? 'on' : ''}`}
                  onClick={() => setFilter(filter === stars ? 0 : stars)}
                  title={`Zobraziť recenzie s ${stars} ★`}
                >
                  <span className="dist-lbl">{stars} ★</span>
                  <span className="dist-bar">
                    <span style={{ width: `${(n / max) * 100}%` }} />
                  </span>
                  <span className="dist-n">{n}</span>
                </button>
              );
            })}
          </div>
        )}
        <RateForm />
      </div>

      {nRev > 0 && (
        <>
          <div className="reviews-ctrl">
            <span>
              Zobrazené <b>{list.length}</b> {plural(list.length, 'recenzia', 'recenzie', 'recenzií')} s textom z {count}{' '}
              {plural(count, 'hodnotenia', 'hodnotení', 'hodnotení')}
              {filter ? ` · len ${filter} ★ ` : ''}
              {filter > 0 && (
                <button type="button" className="linkbtn" onClick={() => setFilter(0)}>
                  zrušiť filter
                </button>
              )}
            </span>
            <span className="chips">
              {[0, 5, 4, 3, 2, 1].map((s) => (
                <button key={s} type="button" className={`chip ${filter === s ? 'on' : ''}`} onClick={() => setFilter(s)}>
                  {s ? `${s} ★` : 'Všetky'}
                </button>
              ))}
            </span>
            <label className="sort">
              Zoradiť:{' '}
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="new">Najnovšie</option>
                <option value="best">Najlepšie hodnotené</option>
                <option value="worst">Najhoršie hodnotené</option>
              </select>
            </label>
          </div>
          {list.length ? (
            <ul className="review-list">
              {list.map((rv, i) => (
                <ReviewItem key={i} rv={rv} />
              ))}
            </ul>
          ) : (
            <p className="muted">S týmto hodnotením zatiaľ nikto nenapísal recenziu.</p>
          )}
        </>
      )}
    </section>
  );
}
