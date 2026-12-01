// Doprava a poštovné – prehľadne v tabuľke s konkrétnymi dátumami (KJ-02, KJ-03).

import { Link } from 'react-router-dom';
import { CARRIERS, CUTOFF_HOUR, FREE_SHIPPING_FROM, PAYMENTS, beforeCutoff, deliveryWindow, dispatchDate } from '../lib/delivery';
import { dayDate, price, shortDate } from '../lib/format';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function Shipping() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);
  const dispatch = dispatchDate({ stock: 'skladom', format: 'viazana' });
  return (
    <div className="narrow">
      <nav className="crumbs">
        <Link to="/">Úvodná stránka</Link> › Doprava a poštovné
      </nav>
      <h1>Doprava a poštovné</h1>
      <p>
        Pri nákupe nad <b>{price(FREE_SHIPPING_FROM)}</b> je doprava zadarmo. Presný dátum doručenia vidíte pri každej knihe hneď vedľa
        tlačidla „Pridať do košíka“ a v objednávke pri každom dopravcovi.
      </p>

      <h2 id="terminy">Kedy mi kniha príde?</h2>
      <ul>
        <li>
          <b>Skladom</b> – objednávky do {CUTOFF_HOUR}:00 v pracovný deň odosielame v ten istý deň.
        </li>
        <li>
          <b>U dodávateľa</b> – knihu objednáme u vydavateľa, odošleme do 4–6 pracovných dní (presný počet je pri knihe).
        </li>
        <li>
          <b>Predpredaj</b> – odošleme v deň vydania. Ak je v objednávke aj kniha skladom, vyberiete si, či poslať oddelene alebo spolu.
        </li>
        <li>
          <b>E-knihy a audioknihy</b> – odkaz na stiahnutie príde e-mailom ihneď po zaplatení. Registrácia nie je potrebná.
        </li>
      </ul>

      <h3>Ak si dnes objednáte knihu skladom {beforeCutoff() ? `(do ${CUTOFF_HOUR}:00)` : ''}</h3>
      <p className="small muted">Odošleme ju {dayDate(dispatch)}. Víkendy a sviatky sú započítané.</p>
      <table className="table">
        <thead>
          <tr>
            <th>Spôsob doručenia</th>
            <th>Cena</th>
            <th>Doba doručenia</th>
            <th>Knihu dostanete</th>
          </tr>
        </thead>
        <tbody>
          {CARRIERS.map((c) => {
            const [a, b] = deliveryWindow(dispatch, c);
            return (
              <tr key={c.id}>
                <td>
                  <b>{c.name}</b>
                  <div className="small muted">{c.desc}</div>
                </td>
                <td>{price(c.price)}</td>
                <td>
                  {c.min === c.max ? c.min : `${c.min}–${c.max}`} prac. {c.max === 1 ? 'deň' : 'dni'} od odoslania
                </td>
                <td>
                  <b>{a.getTime() === b.getTime() ? shortDate(a) : `${shortDate(a)} – ${shortDate(b)}`}</b>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <h2>Platba</h2>
      <table className="table">
        <tbody>
          {PAYMENTS.map((p) => (
            <tr key={p.id}>
              <td>{p.name}</td>
              <td>{p.price ? `+ ${price(p.price)}` : 'zadarmo'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="small muted">Ceny a lehoty sú v prototype ukážkové.</p>
    </div>
  );
}
