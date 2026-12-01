// Zobrazenie hodnotenia (len na čítanie). Výrazné plné hviezdičky (pôvodne bledé, 5★ sa dalo
// zameniť s 0★ – posttest RL, IS). Vlastné hodnotenie je samostatný prvok (KJ-11) – pozri RateForm.

import { rating1 } from '../lib/format';
import { ratingInfo } from '../data/books';
import { plural } from '../lib/format';

export function Stars({ value, size = 16 }) {
  return (
    <span className="stars" role="img" aria-label={`Hodnotenie ${rating1(value)} z 5`} style={{ '--s': `${size}px` }}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - (i - 1)));
        return (
          <span key={i} className="star">
            <span className="star-fill" style={{ width: `${fill * 100}%` }} />
          </span>
        );
      })}
    </span>
  );
}

/** Kompaktný riadok: ★★★★☆ 4,0 (15 hodnotení) */
export function RatingInline({ work, link }) {
  const { avg, count } = ratingInfo(work);
  if (!count) return <span className="rating-inline muted">Zatiaľ bez hodnotení</span>;
  const content = (
    <>
      <Stars value={avg} size={14} />
      <b>{rating1(avg)}</b>
      <span className="muted">
        ({count} {plural(count, 'hodnotenie', 'hodnotenia', 'hodnotení')})
      </span>
    </>
  );
  return link ? (
    <a href="#recenzie" className="rating-inline" onClick={link}>
      {content}
    </a>
  ) : (
    <span className="rating-inline">{content}</span>
  );
}
