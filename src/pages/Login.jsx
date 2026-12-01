import { Link } from 'react-router-dom';

export default function Login() {
  return (
    <div className="narrow center-col">
      <h1>Prihlásenie</h1>
      <p>
        Prihlásenie v prototype nie je – a na nákup ani nie je potrebné. Tlačené knihy, e-knihy aj audioknihy sa dajú kúpiť
        bez registrácie a odložené knihy sa ukladajú v prehliadači.
      </p>
      <Link to="/" className="btn btn-primary">
        Späť na nákup
      </Link>
    </div>
  );
}
