// KJ-07 (doplnok): naposledy prezerané knihy – aby sa Katarína vedela vrátiť k tomu, čo videla.

import { getWork } from '../data/books';
import { useStore } from '../lib/store';
import { MiniCard } from './BookCard';

export default function RecentlyViewed({ exclude }) {
  const { state } = useStore();
  const works = state.recent.filter((id) => id !== exclude).map(getWork).filter(Boolean).slice(0, 6);
  if (!works.length) return null;
  return (
    <section className="section">
      <h2 className="sec-title">Naposledy ste si prezerali</h2>
      <div className="strip">
        {works.map((w) => (
          <MiniCard key={w.id} work={w} />
        ))}
      </div>
    </section>
  );
}
