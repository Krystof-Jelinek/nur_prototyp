// N2 / JD-01: pri nedostupnom vydaní namiesto prázdneho cenového boxu jasný stav
// a možnosť nechať si poslať upozornenie.

import { useState } from 'react';
import { useStore } from '../lib/store';
import { IconBell, IconCheck } from './Icons';

export default function NotifyForm({ variant }) {
  const { state, addNotify } = useStore();
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const done = state.notify.includes(variant.id);

  if (done)
    return (
      <div className="notify done">
        <IconCheck /> Hotovo – keď bude toto vydanie znova dostupné, pošleme vám e-mail.
      </div>
    );

  return (
    <form
      className="notify"
      onSubmit={(e) => {
        e.preventDefault();
        if (!/^\S+@\S+\.\S+$/.test(email)) {
          setErr('Zadajte e-mail v tvare meno@domena.sk');
          return;
        }
        addNotify(variant.id);
      }}
      noValidate
    >
      <label htmlFor={`n-${variant.id}`}>
        <IconBell /> Upozorniť e-mailom, keď bude dostupné
      </label>
      <div className="notify-row">
        <input
          id={`n-${variant.id}`}
          type="email"
          placeholder="vas@email.sk"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setErr('');
          }}
          aria-invalid={!!err}
        />
        <button type="submit" className="btn btn-secondary">
          Upozorniť ma
        </button>
      </div>
      {err && <div className="field-err">{err}</div>}
    </form>
  );
}
