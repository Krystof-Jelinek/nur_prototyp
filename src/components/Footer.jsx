import { Link } from 'react-router-dom';
import { useStore } from '../lib/store';

export default function Footer() {
  const { reset, toast } = useStore();
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <b>Nakupovanie</b>
          <Link to="/doprava-a-postovne">Doprava a poštovné</Link>
          <Link to="/doprava-a-postovne#terminy">Termíny doručenia</Link>
          <Link to="/odlozene">Odložené knihy</Link>
        </div>
        <div>
          <b>Ponuka</b>
          <Link to="/novinky">Novinky</Link>
          <Link to="/predpredaj">Predpredaj</Link>
          <Link to="/rebricek">Bestsellery</Link>
          <Link to="/e-knihy">E-knihy</Link>
        </div>
        <div className="footer-proto">
          <b>O prototype</b>
          <span>
            Semestrálna práca NI-NUR (FIT ČVUT). Upravené rozhranie e-shopu bux.sk podľa heuristickej analýzy a
            používateľského testovania. Dáta, ceny a recenzie sú ukážkové, nič sa neodosiela.
          </span>
          <button
            type="button"
            className="linkbtn"
            onClick={() => {
              reset();
              toast('Prototyp vynulovaný – košík aj odložené knihy sú prázdne', 'info');
            }}
          >
            Vynulovať prototyp (košík, odložené, údaje)
          </button>
        </div>
      </div>
    </footer>
  );
}
