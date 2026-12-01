// KJ-07 (US-08): odložené knihy. Bez prihlásenia, s poznámkou („pre mamu“), oddelené od košíka.

import { Link } from 'react-router-dom';
import { useStore } from '../lib/store';
import { getWork, isAvailable, defaultVariant, FORMATS } from '../data/books';
import { FormatLines } from '../components/BookCard';
import { DeliveryLine } from '../components/Availability';
import { RatingInline } from '../components/Stars';
import Cover from '../components/Cover';
import RecentlyViewed from '../components/RecentlyViewed';
import { IconHeart } from '../components/Icons';

export default function Wishlist() {
  const { state, setWishNote, toggleWish, addToCart } = useStore();
  const items = state.wish.map((w) => ({ ...w, work: getWork(w.workId) })).filter((x) => x.work);

  return (
    <div className="narrow-wide">
      <nav className="crumbs">
        <Link to="/">Úvodná stránka</Link> › Odložené knihy
      </nav>
      <h1>
        Odložené knihy <span className="muted count">({items.length})</span>
      </h1>
      <p className="intro small muted">
        Knihy sú uložené v tomto prehliadači a vydržia aj po jeho zatvorení. Po prihlásení by sa preniesli do vášho účtu (v prototype
        nie je). Ku každej knihe si môžete pripísať poznámku, napríklad pre koho je.
      </p>
      {items.length === 0 ? (
        <div className="empty">
          <IconHeart width={40} height={40} />
          <h2>Zatiaľ nemáte nič odložené</h2>
          <p>
            Pri každej knihe je srdiečko – kliknutím si ju odložíte na neskôr. Skúste napríklad <Link to="/novinky">novinky</Link>.
          </p>
        </div>
      ) : (
        <ul className="rank-list">
          {items.map(({ work, note }) => {
            const dv = defaultVariant(work);
            const avail = work.variants.filter(isAvailable);
            return (
              <li key={work.id} className="rank-item wish-item">
                <Link to={`/kniha/${work.id}`}>
                  <Cover work={work} size="sm" />
                </Link>
                <div className="rank-body">
                  <Link to={`/kniha/${work.id}`} className="card-title">
                    {work.title}
                  </Link>
                  <div className="card-author">{work.authors.join(', ')}</div>
                  <RatingInline work={work} />
                  <label className="note">
                    <span className="small muted">Poznámka</span>
                    <input type="text" value={note} placeholder="napr. darček pre mamu, na Vianoce" onChange={(e) => setWishNote(work.id, e.target.value)} />
                  </label>
                </div>
                <div className="rank-buy">
                  <FormatLines work={work} />
                  <DeliveryLine work={work} />
                  {avail.length === 1 ? (
                    <button type="button" className="btn btn-primary btn-block" onClick={() => addToCart(work.id, avail[0].id)}>
                      Do košíka
                    </button>
                  ) : avail.length > 1 ? (
                    <>
                      <button type="button" className="btn btn-primary btn-block" onClick={() => addToCart(work.id, dv.id)}>
                        Do košíka ({FORMATS[dv.format].label.toLowerCase()})
                      </button>
                      <Link to={`/kniha/${work.id}`} className="linkbtn center block">
                        Vybrať iný formát
                      </Link>
                    </>
                  ) : (
                    <Link to={`/kniha/${work.id}`} className="btn btn-secondary btn-block">
                      Upozorniť, keď bude
                    </Link>
                  )}
                  <button type="button" className="linkbtn danger center block" onClick={() => toggleWish(work.id)}>
                    Odobrať z odložených
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <RecentlyViewed />
    </div>
  );
}
