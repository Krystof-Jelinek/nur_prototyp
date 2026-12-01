// Hlavička. Zachováva rozloženie bux.sk (logo, modrá lišta so záložkami, červené podmenu),
// ale vyhľadávanie je veľké a samostatné (JD-02), spúšťa ho lupa s textom „Hľadať“ (JD-03)
// a našepkávač ukazuje dostupnosť namiesto samotnej ceny (JD-01).

import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../lib/store';
import { searchAuthors, searchWorks } from '../lib/search';
import { formatSummary, workStatus, FORMATS } from '../data/books';
import { price } from '../lib/format';
import Cover from './Cover';
import { IconCart, IconHeart, IconSearch, IconUser } from './Icons';

const TABS = [
  { to: '/', label: 'Úvod', end: true },
  { to: '/novinky', label: 'Novinky' },
  { to: '/predpredaj', label: 'Predpredaj' },
  { to: '/rebricek', label: 'Bestsellery' },
  { to: '/e-knihy', label: 'E-knihy' },
  { to: '/audioknihy', label: 'Audioknihy' },
  { to: '/kategoria/darceky', label: 'Tipy na darček' },
];

export default function Header() {
  const { cartCount, state } = useStore();
  return (
    <header className="site-header">
      <div className="proto-strip">
        Prototyp upraveného rozhrania bux.sk · NI-NUR · ukážkové dáta, objednávky sa neodosielajú
      </div>
      <div className="container header-top">
        <Link to="/" className="logo" aria-label="bux.sk – úvodná stránka">
          <span className="logo-leaves" aria-hidden="true">
            <i style={{ background: '#2a6fd6' }} />
            <i style={{ background: '#8cc63f' }} />
            <i style={{ background: '#c22141' }} />
            <i style={{ background: '#7b3fa0' }} />
          </span>
          <span className="logo-text">
            bux<span>.sk</span>
          </span>
          <span className="logo-tag">knihy, ktorými žijete</span>
        </Link>
        <div className="header-contact">
          <Link to="/doprava-a-postovne">Objednajte do 14:00 – knihy skladom odosielame ešte dnes</Link>
        </div>
        <div className="header-actions">
          <Link to="/prihlasenie" className="hdr-btn">
            <IconUser />
            <span>Prihlásenie</span>
          </Link>
          <Link to="/odlozene" className="hdr-btn" aria-label={`Odložené knihy: ${state.wish.length}`}>
            <IconHeart filled={state.wish.length > 0} />
            <span>Odložené</span>
            {state.wish.length > 0 && <b className="badge">{state.wish.length}</b>}
          </Link>
          <Link to="/kosik" className="hdr-btn hdr-cart" aria-label={`Košík: ${cartCount} ks`}>
            <IconCart />
            <span>Košík</span>
            {cartCount > 0 && <b className="badge badge-red">{cartCount}</b>}
          </Link>
        </div>
      </div>
      <nav className="navbar">
        <div className="container navbar-inner">
          {TABS.map((t) => (
            <NavLink key={t.to} to={t.to} end={t.end} className="nav-tab">
              {t.label}
            </NavLink>
          ))}
        </div>
      </nav>
      <div className="searchbar">
        <div className="container">
          <SearchBox />
        </div>
      </div>
      <div className="subnav">
        <div className="container subnav-inner">
          <Link to="/doprava-a-postovne">Doprava a poštovné</Link>
          <Link to="/doprava-a-postovne#terminy">Kedy mi kniha príde?</Link>
          <span className="subnav-note">Doprava zadarmo pri nákupe nad 39 €</span>
        </div>
      </div>
    </header>
  );
}

function SuggestStatus({ work }) {
  const st = workStatus(work);
  const fs = formatSummary(work).filter((f) => f.available);
  if (st === 'nedostupne') return <span className="st st-off">Momentálne nedostupné</span>;
  const first = fs[0];
  return (
    <span className="sug-price">
      {fs.map((f) => (
        <span key={f.format}>
          {FORMATS[f.format].label} {f.multiple ? 'od ' : ''}
          {price(f.min)}
        </span>
      ))}
      {st === 'skladom' && <span className="st st-ok">skladom</span>}
      {st === 'dodavatel' && <span className="st st-warn">u dodávateľa</span>}
      {st === 'predpredaj' && <span className="st st-pre">predpredaj</span>}
      {st === 'len-digital' && first && <span className="st st-warn">tlačená nedostupná</span>}
    </span>
  );
}

function SearchBox() {
  const [params] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const boxRef = useRef(null);

  useEffect(() => {
    if (location.pathname === '/hladat') setQ(params.get('q') || '');
    setOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onDoc = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const results = q.trim().length >= 2 ? searchWorks(q) : [];
  const authors = q.trim().length >= 2 ? searchAuthors(q) : [];
  const shown = results.slice(0, 5);

  const submit = (e) => {
    e?.preventDefault();
    if (active >= 0 && shown[active]) {
      navigate(`/kniha/${shown[active].work.id}`);
    } else if (q.trim()) {
      navigate(`/hladat?q=${encodeURIComponent(q.trim())}`);
    }
    setOpen(false);
  };

  const onKey = (e) => {
    if (!open) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(shown.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(-1, a - 1));
    } else if (e.key === 'Escape') setOpen(false);
  };

  return (
    <form className="search" role="search" onSubmit={submit} ref={boxRef}>
      <label htmlFor="q" className="search-label">
        Vyhľadávanie
      </label>
      <div className="search-field">
        <IconSearch className="search-ico" />
        <input
          id="q"
          type="search"
          autoComplete="off"
          placeholder="Názov knihy, autor alebo séria – napr. Hraničiarov učeň 2"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          aria-expanded={open && q.trim().length >= 2}
          aria-controls="suggest"
        />
        {q && (
          <button type="button" className="search-clear" aria-label="Vymazať" onClick={() => setQ('')}>
            ×
          </button>
        )}
      </div>
      <button type="submit" className="btn btn-search">
        <IconSearch />
        Hľadať
      </button>

      {open && q.trim().length >= 2 && (
        <div className="suggest" id="suggest" role="listbox">
          {shown.length === 0 && authors.length === 0 && (
            <div className="sug-empty">Pre „{q}“ sme nič nenašli. Skúste iný názov alebo meno autora.</div>
          )}
          {shown.length > 0 && <div className="sug-head">Knihy</div>}
          {shown.map(({ work }, i) => (
            <Link
              key={work.id}
              to={`/kniha/${work.id}`}
              className={`sug-item ${i === active ? 'active' : ''}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
            >
              <Cover work={work} size="xs" />
              <span className="sug-main">
                <span className="sug-title">{work.title}</span>
                <span className="sug-meta">
                  {work.authors.join(', ')}
                  {work.series && (
                    <span className="series-pill">
                      {work.series.name} · {work.series.part}. diel
                    </span>
                  )}
                </span>
                <SuggestStatus work={work} />
              </span>
            </Link>
          ))}
          {authors.length > 0 && (
            <>
              <div className="sug-head">Autori</div>
              {authors.map((a) => (
                <Link key={a} to={`/hladat?q=${encodeURIComponent(a)}`} className="sug-author">
                  {a}
                </Link>
              ))}
            </>
          )}
          {results.length > 0 && (
            <button type="submit" className="sug-all">
              Zobraziť všetky výsledky ({results.length})
            </button>
          )}
        </div>
      )}
    </form>
  );
}
