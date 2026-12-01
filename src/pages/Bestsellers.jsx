// Rebríček. JD-08: nadpis uvádza obdobie a nadväzuje na voľbu z úvodnej stránky,
// aktívne obdobie je zvýraznené. JD-09: pri knihe je anotácia (o čom kniha je), nie reklama.

import { Link, useSearchParams } from 'react-router-dom';
import { WORKS } from '../data/books';
import { RatingInline } from '../components/Stars';
import { FormatLines } from '../components/BookCard';
import { DeliveryLine } from '../components/Availability';
import Cover from '../components/Cover';
import WishButton from '../components/WishButton';

const PERIODS = { week: 'posledných 7 dní', month: 'posledných 30 dní' };

export default function Bestsellers() {
  const [params, setParams] = useSearchParams();
  const period = params.get('obdobie') === 'month' ? 'month' : 'week';
  const list = WORKS.filter((w) => w.rank?.[period]).sort((a, b) => a.rank[period] - b.rank[period]);

  return (
    <div className="narrow-wide">
      <nav className="crumbs">
        <Link to="/">Úvodná stránka</Link> › Bestsellery
      </nav>
      <div className="results-head">
        <h1>Najpredávanejšie knihy – {PERIODS[period]}</h1>
        <div className="seg" role="tablist">
          {Object.entries({ week: 'Tento týždeň', month: 'Tento mesiac' }).map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={period === id} className={period === id ? 'on' : ''} onClick={() => setParams({ obdobie: id })}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <ol className="rank-list">
        {list.map((w, i) => (
          <li key={w.id} className="rank-item">
            <span className="rank-n">{i + 1}.</span>
            <Link to={`/kniha/${w.id}`}>
              <Cover work={w} size="sm" />
            </Link>
            <div className="rank-body">
              <Link to={`/kniha/${w.id}`} className="card-title">
                {w.title}
              </Link>
              <div className="card-author">{w.authors.join(', ')}</div>
              <RatingInline work={w} />
              <p className="small">{w.annotation}</p>
            </div>
            <div className="rank-buy">
              <FormatLines work={w} />
              <DeliveryLine work={w} />
              <Link to={`/kniha/${w.id}`} className="btn btn-primary-outline btn-block">
                Detail a kúpa
              </Link>
            </div>
            <WishButton workId={w.id} />
          </li>
        ))}
      </ol>
    </div>
  );
}
