// Ľavé menu „Výber žánrov“ – zachované z bux.sk (posttest JF2 ho pochválil).

import { NavLink } from 'react-router-dom';
import { CATEGORIES } from '../data/books';

export default function Sidebar() {
  return (
    <aside className="side-box">
      <h2 className="box-title">Výber žánrov</h2>
      <ul className="cat-list">
        {CATEGORIES.filter((c) => !c.parent).map((c) => (
          <li key={c.id}>
            <NavLink to={`/kategoria/${c.id}`}>{c.name}</NavLink>
            {c.children && (
              <ul>
                {c.children.map((id) => {
                  const ch = CATEGORIES.find((x) => x.id === id);
                  return (
                    <li key={id}>
                      <NavLink to={`/kategoria/${id}`}>{ch.name}</NavLink>
                    </li>
                  );
                })}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </aside>
  );
}
