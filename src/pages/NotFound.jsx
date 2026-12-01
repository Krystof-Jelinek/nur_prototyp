import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="narrow center-col">
      <h1>Stránka sa nenašla</h1>
      <p>Skúste vyhľadávanie hore alebo sa vráťte na úvod.</p>
      <Link to="/" className="btn btn-primary">
        Úvodná stránka
      </Link>
    </div>
  );
}
