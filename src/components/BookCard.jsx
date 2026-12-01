// Karta titulu vo výsledkoch / kategóriách.
// N3: jedna karta = jeden titul, formáty sú vypísané v karte s cenou (JD-06, JK-02, JD-05).
// N2: nedostupný formát má text „nedostupná“ namiesto prázdnej ceny (JD-01).
// N6: číslo dielu série (JK-05). Celý názov – nie orezaný (posttest RL).
// Hodnotenie už vo výpise (posttest RL, MB).

import { Link, useNavigate } from 'react-router-dom';
import { FORMATS, formatSummary, isAvailable, workStatus } from '../data/books';
import { price, fullDate, parseDate } from '../lib/format';
import { useStore } from '../lib/store';
import Cover from './Cover';
import { RatingInline } from './Stars';
import WishButton from './WishButton';
import { DeliveryLine } from './Availability';
import { IconBell, IconCart } from './Icons';

export function FormatLines({ work }) {
  const fs = formatSummary(work);
  return (
    <ul className="fmt-lines">
      {fs.map((f) => (
        <li key={f.format} className={f.available ? '' : 'off'}>
          <span className="fmt-name">
            {FORMATS[f.format].label}
            {f.count > 1 && <span className="muted"> ({f.count} vydania)</span>}
          </span>
          <span className="fmt-price">
            {f.available ? (
              <>
                {f.multiple && <span className="muted">od </span>}
                {price(f.min)}
              </>
            ) : (
              <span className="fmt-off">nedostupná</span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function BookCard({ work, highlightPart }) {
  const { addToCart } = useStore();
  const navigate = useNavigate();
  const st = workStatus(work);
  const avail = work.variants.filter(isAvailable);
  const single = avail.length === 1 ? avail[0] : null;

  return (
    <article className="card">
      <Link to={`/kniha/${work.id}`} className="card-cover">
        <Cover work={work} size="md" />
        {work.novinka && <span className="tag tag-new">Novinka</span>}
        {work.preorder && <span className="tag tag-pre">Predpredaj</span>}
      </Link>
      <WishButton workId={work.id} />
      <div className="card-body">
        {work.series && (
          <Link to={`/hladat?q=${encodeURIComponent(work.series.name)}`} className={`series-pill ${highlightPart ? 'hl' : ''}`}>
            {work.series.name} · {work.series.part}. diel
          </Link>
        )}
        <Link to={`/kniha/${work.id}`} className="card-title">
          {work.title}
        </Link>
        {work.original && <div className="muted small">Originál: {work.original}</div>}
        <div className="card-author">{work.authors.join(', ')}</div>
        <RatingInline work={work} />
        <FormatLines work={work} />
        <DeliveryLine work={work} />
      </div>
      <div className="card-foot">
        {st === 'nedostupne' ? (
          <Link to={`/kniha/${work.id}`} className="btn btn-secondary btn-block">
            <IconBell /> Upozorniť, keď bude
          </Link>
        ) : single ? (
          <button type="button" className="btn btn-primary btn-block" onClick={() => addToCart(work.id, single.id)}>
            <IconCart /> Do košíka{work.variants.length > 1 ? ` – ${FORMATS[single.format].label.toLowerCase()}` : ''}
          </button>
        ) : (
          <button type="button" className="btn btn-primary-outline btn-block" onClick={() => navigate(`/kniha/${work.id}`)}>
            Vybrať formát a kúpiť
          </button>
        )}
      </div>
    </article>
  );
}

/** Menšia karta do vodorovných pásov na úvode. */
export function MiniCard({ work }) {
  const st = workStatus(work);
  const avail = work.variants.filter(isAvailable);
  const min = avail.length ? Math.min(...avail.map((x) => x.price)) : null;
  const multi = new Set(avail.map((x) => x.price)).size > 1;
  const pre = work.variants.find((x) => x.stock === 'predpredaj');
  return (
    <Link to={`/kniha/${work.id}`} className="mini">
      <div className="mini-cover">
        <Cover work={work} size="sm" />
        <WishButton workId={work.id} />
      </div>
      <span className="mini-title">{work.title}</span>
      <span className="mini-author">{work.authors[0]}</span>
      {st === 'nedostupne' ? (
        <span className="st st-off">Momentálne nedostupné</span>
      ) : (
        <span className="mini-price">
          {multi && <span className="muted">od </span>}
          {price(min)}
        </span>
      )}
      {pre && st === 'predpredaj' && <span className="mini-date">Vychádza {fullDate(parseDate(pre.release))}</span>}
    </Link>
  );
}
