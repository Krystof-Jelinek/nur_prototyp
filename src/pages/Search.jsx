// Výsledky vyhľadávania, kategórie a výpisy (Novinky, Predpredaj, E-knihy).
// JD-04: výsledky sú hneď hore, filtre v bočnom paneli (pôvodne zaberali celú obrazovku nad výsledkami).
// KJ-09: filter „Skladom“ nezahŕňa predpredaj – ten má vlastnú voľbu.
// JK-05 / N6: „hraničiarov učeň 2“ nájde 2. diel a zobrazí ho prvý.

import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { WORKS, FORMATS, getCategory, inCategory, isAvailable, minPrice, ratingInfo, workStatus } from '../data/books';
import { searchWorks } from '../lib/search';
import { parseDate, plural } from '../lib/format';
import BookCard from '../components/BookCard';
import Sidebar from '../components/Sidebar';

const PRESETS = {
  predpredaj: { title: 'Predpredaj', intro: 'Knihy, ktoré ešte len vyjdú. Pri každej je presný dátum vydania – odošleme ich v ten deň.' },
  novinky: { title: 'Novinky', intro: 'Knihy, ktoré vyšli za posledné tri mesiace.' },
  ekniha: { title: 'E-knihy', intro: 'E-knihy kúpite aj bez registrácie – odkaz na stiahnutie príde e-mailom hneď po zaplatení.' },
  audiokniha: { title: 'Audioknihy', intro: 'Audioknihy na stiahnutie vo formáte MP3, aj bez registrácie.' },
};

const SORTS = [
  { id: 'rel', label: 'Najrelevantnejšie' },
  { id: 'pop', label: 'Najpredávanejšie' },
  { id: 'cheap', label: 'Od najlacnejších' },
  { id: 'exp', label: 'Od najdrahších' },
  { id: 'rating', label: 'Najlepšie hodnotené' },
  { id: 'new', label: 'Najnovšie' },
  { id: 'release', label: 'Podľa dátumu vydania' },
];

const FORMAT_FILTERS = [
  { id: 'print', label: 'Tlačená kniha', test: (v) => FORMATS[v.format].print },
  { id: 'ekniha', label: 'E-kniha', test: (v) => v.format === 'ekniha' },
  { id: 'audiokniha', label: 'Audiokniha', test: (v) => v.format === 'audiokniha' },
];

const AVAIL_FILTERS = [
  { id: 'all', label: 'Všetky tituly' },
  { id: 'skladom', label: 'Skladom – odosielame hneď' },
  { id: 'objednat', label: 'Dá sa objednať (aj u dodávateľa)' },
  { id: 'predpredaj', label: 'V predpredaji' },
];

function releaseOf(w) {
  const v = w.variants.find((x) => x.stock === 'predpredaj');
  return v ? parseDate(v.release) : parseDate(w.published);
}

export default function Search({ preset }) {
  const { catId } = useParams();
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const cat = catId ? getCategory(catId) : null;
  const P = preset ? PRESETS[preset] : null;

  const defaultSort = q ? 'rel' : preset === 'predpredaj' ? 'release' : preset === 'novinky' ? 'new' : 'pop';
  const [sort, setSort] = useState(defaultSort);
  const [formats, setFormats] = useState(preset === 'ekniha' ? ['ekniha'] : preset === 'audiokniha' ? ['audiokniha'] : []);
  const [avail, setAvail] = useState('all');
  const [langs, setLangs] = useState([]);
  const [minRating, setMinRating] = useState(0);

  useEffect(() => {
    setSort(defaultSort);
    setFormats(preset === 'ekniha' ? ['ekniha'] : preset === 'audiokniha' ? ['audiokniha'] : []);
    setAvail('all');
    setLangs([]);
    setMinRating(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, catId, preset]);

  // 1) základná množina
  const base = useMemo(() => {
    if (q) return searchWorks(q);
    let list = WORKS;
    if (cat) list = list.filter((w) => inCategory(w, cat.id));
    if (preset === 'predpredaj') list = list.filter((w) => w.variants.some((v) => v.stock === 'predpredaj'));
    if (preset === 'novinky') {
      const limit = new Date();
      limit.setMonth(limit.getMonth() - 3);
      list = list.filter((w) => w.novinka || (parseDate(w.published) >= limit && parseDate(w.published) <= new Date()));
    }
    return list.map((w) => ({ work: w, score: 0, partMatch: false }));
  }, [q, cat, preset]);

  // 2) filtre
  const passes = (w, skip) => {
    const vs = w.variants;
    if (skip !== 'fmt' && formats.length) {
      const fs = FORMAT_FILTERS.filter((f) => formats.includes(f.id));
      if (!vs.some((v) => fs.some((f) => f.test(v)))) return false;
    }
    if (skip !== 'avail' && avail !== 'all') {
      const relevant = formats.length ? vs.filter((v) => FORMAT_FILTERS.some((f) => formats.includes(f.id) && f.test(v))) : vs;
      if (avail === 'skladom' && !relevant.some((v) => v.stock === 'skladom' || v.stock === 'digital')) return false;
      if (avail === 'objednat' && !relevant.some((v) => ['skladom', 'digital', 'dodavatel'].includes(v.stock))) return false;
      if (avail === 'predpredaj' && !relevant.some((v) => v.stock === 'predpredaj')) return false;
    }
    if (skip !== 'lang' && langs.length && !vs.some((v) => langs.includes(v.lang))) return false;
    if (skip !== 'rating' && minRating && ratingInfo(w).avg < minRating) return false;
    return true;
  };

  const filtered = base.filter(({ work }) => passes(work));

  const sorted = useMemo(() => {
    const l = [...filtered];
    const cmp = {
      rel: (a, b) => b.score - a.score,
      pop: (a, b) => (b.work.popularity || 0) - (a.work.popularity || 0),
      cheap: (a, b) => minPrice(a.work) - minPrice(b.work),
      exp: (a, b) => {
        const pa = minPrice(a.work) === Infinity ? -1 : minPrice(a.work);
        const pb = minPrice(b.work) === Infinity ? -1 : minPrice(b.work);
        return pb - pa;
      },
      rating: (a, b) => ratingInfo(b.work).avg - ratingInfo(a.work).avg,
      new: (a, b) => parseDate(b.work.published) - parseDate(a.work.published),
      release: (a, b) => releaseOf(a.work) - releaseOf(b.work),
    }[sort];
    return l.sort(cmp);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtered.map((x) => x.work.id).join(), sort]);

  const countFor = (skip, fn) => base.filter(({ work }) => passes(work, skip) && fn(work)).length;
  const langsAll = [...new Set(base.flatMap(({ work }) => work.variants.map((v) => v.lang)))].filter(Boolean);
  const partHit = q && base.some((x) => x.partMatch);
  const activeFilters = formats.length + (avail !== 'all') + langs.length + (minRating > 0) - (preset === 'ekniha' || preset === 'audiokniha' ? 1 : 0);

  const title = q ? (
    <>
      Výsledky pre <q>{q}</q>
    </>
  ) : cat ? (
    cat.name
  ) : (
    P?.title || 'Všetky knihy'
  );

  return (
    <div className="layout-2">
      <div className="col-side">
        <aside className="side-box filters" aria-label="Filtre">
          <h2 className="box-title">Filtrovať výsledky</h2>
          <fieldset>
            <legend>Formát</legend>
            {FORMAT_FILTERS.map((f) => (
              <label key={f.id} className="check">
                <input
                  type="checkbox"
                  checked={formats.includes(f.id)}
                  onChange={(e) => setFormats(e.target.checked ? [...formats, f.id] : formats.filter((x) => x !== f.id))}
                />
                {f.label}
                <span className="cnt">{countFor('fmt', (w) => w.variants.some(f.test))}</span>
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Dostupnosť</legend>
            {AVAIL_FILTERS.map((f) => (
              <label key={f.id} className="check">
                <input type="radio" name="avail" checked={avail === f.id} onChange={() => setAvail(f.id)} />
                {f.label}
              </label>
            ))}
          </fieldset>
          {langsAll.length > 1 && (
            <fieldset>
              <legend>Jazyk</legend>
              {langsAll.map((l) => (
                <label key={l} className="check">
                  <input
                    type="checkbox"
                    checked={langs.includes(l)}
                    onChange={(e) => setLangs(e.target.checked ? [...langs, l] : langs.filter((x) => x !== l))}
                  />
                  {l}
                  <span className="cnt">{countFor('lang', (w) => w.variants.some((v) => v.lang === l))}</span>
                </label>
              ))}
            </fieldset>
          )}
          <fieldset>
            <legend>Hodnotenie čitateľov</legend>
            {[0, 4, 3].map((n) => (
              <label key={n} className="check">
                <input type="radio" name="rating" checked={minRating === n} onChange={() => setMinRating(n)} />
                {n ? `${n} ★ a viac` : 'Akékoľvek'}
              </label>
            ))}
          </fieldset>
          {activeFilters > 0 && (
            <button
              type="button"
              className="linkbtn"
              onClick={() => {
                setFormats(preset === 'ekniha' ? ['ekniha'] : preset === 'audiokniha' ? ['audiokniha'] : []);
                setAvail('all');
                setLangs([]);
                setMinRating(0);
              }}
            >
              Zrušiť všetky filtre
            </button>
          )}
        </aside>
        <Sidebar />
      </div>

      <div className="col-main">
        <nav className="crumbs" aria-label="Navigácia">
          <Link to="/">Úvodná stránka</Link> › {q ? 'Vyhľadávanie' : cat?.parent ? <><Link to={`/kategoria/${cat.parent}`}>{getCategory(cat.parent).name}</Link> › {cat.name}</> : cat ? cat.name : P?.title}
        </nav>
        <div className="results-head">
          <h1>
            {title} <span className="muted count">({sorted.length} {plural(sorted.length, 'titul', 'tituly', 'titulov')})</span>
          </h1>
          <label className="sort">
            Zoradiť:{' '}
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORTS.filter((s) => q || s.id !== 'rel').map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {P && !q && <p className="intro">{P.intro}</p>}
        {q && (
          <p className="intro small muted">
            Každý titul je vo výsledkoch len raz – tlačenú knihu, e-knihu, audioknihu aj jednotlivé vydania vyberiete na detaile knihy.
            {partHit && ' Hľadaný diel série zobrazujeme ako prvý.'}
          </p>
        )}
        {sorted.length ? (
          <div className="grid">
            {sorted.map(({ work, partMatch }) => (
              <BookCard key={work.id} work={work} highlightPart={partMatch} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <h2>Nič sme nenašli</h2>
            {base.length ? (
              <p>Zvoleným filtrom nevyhovuje žiadny titul. Skúste niektorý filter zrušiť.</p>
            ) : (
              <p>
                Skúste iný názov alebo meno autora. Pri sériách stačí napísať názov série a číslo dielu, napr. <Link to="/hladat?q=Hraničiarov učeň 2">Hraničiarov učeň 2</Link>.
              </p>
            )}
          </div>
        )}
        {sorted.some(({ work }) => workStatus(work) === 'nedostupne' || !work.variants.every(isAvailable)) && (
          <p className="small muted legend">
            „nedostupná“ = formát momentálne nevieme dodať. Na detaile knihy si môžete nechať poslať upozornenie, keď bude znova.
          </p>
        )}
      </div>
    </div>
  );
}
