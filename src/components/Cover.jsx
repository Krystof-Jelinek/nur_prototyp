// Vygenerovaná obálka (skutočné obálky sú chránené – v prototype ich nahrádzame).

export default function Cover({ work, size = 'md', variant }) {
  const [c1, c2] = work.cover;
  const ebook = variant && (variant.format === 'ekniha' || variant.format === 'audiokniha');
  return (
    <div
      className={`cover cover-${size} ${work.coverDark ? 'cover-light' : ''}`}
      style={{ background: `linear-gradient(160deg, ${c1} 0%, ${c1} 55%, ${c2} 100%)` }}
      aria-hidden="true"
    >
      <span className="cover-band" style={{ background: c2 }} />
      {size !== 'xs' && (
        <>
          <span className="cover-author">{work.authors[0]}</span>
          <span className="cover-title">{work.title}</span>
          {work.series && size !== 'sm' && <span className="cover-series">{work.series.part}</span>}
        </>
      )}
      {ebook && size !== 'xs' && <span className="cover-ribbon">{variant.format === 'ekniha' ? 'E-KNIHA' : 'AUDIO'}</span>}
    </div>
  );
}
