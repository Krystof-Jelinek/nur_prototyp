import { Link, useLocation } from 'react-router-dom';
import { dayDate, price, shortDate } from '../lib/format';
import { IconCheck } from '../components/Icons';

export default function OrderDone() {
  const { state } = useLocation();
  return (
    <div className="narrow center-col">
      <div className="done-ico">
        <IconCheck width={40} height={40} />
      </div>
      <h1>Objednávka by bola odoslaná</h1>
      <p className="proto-note">Toto je prototyp – nič sa neodoslalo, nič sa neplatí a žiadny e-mail neodišiel.</p>
      {state && (
        <div className="done-box">
          <p>
            Potvrdenie by prišlo na <b>{state.email}</b>. Spolu {price(state.total)}.
          </p>
          {state.shipments.map((s, i) => {
            const from = new Date(s.from);
            const to = new Date(s.to);
            return (
              <p key={i}>
                {s.label ? `${s.label}: ` : ''}
                {state.carrier}, doručenie <b>{from.getTime() === to.getTime() ? dayDate(from) : `${shortDate(from)} – ${shortDate(to)}`}</b>
              </p>
            );
          })}
          {state.digital && <p>E-knihy: odkaz na stiahnutie by prišiel e-mailom hneď po zaplatení.</p>}
        </div>
      )}
      <Link to="/" className="btn btn-primary">
        Späť na úvodnú stránku
      </Link>
    </div>
  );
}
