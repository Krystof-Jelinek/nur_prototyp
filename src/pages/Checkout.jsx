// Objednávka – kroky 2 až 4.
// US-07 / KJ-10: nákup bez registrácie je predvolený (aj pre e-knihy).
// KJ-02 / N1: v kroku Doprava a platba je pri každom dopravcovi konkrétny dátum doručenia.
// KJ-06: všetky ceny v jednom formáte.  MH-06: jednoznačné popisy tlačidiel.
// Test MB: chybová hláška pri e-maile hovorí, čo presne je zle.

import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../lib/store';
import { cartLines, cartTotals } from '../lib/cart';
import { CARRIERS, PAYMENTS, SPLIT_SHIPPING_FEE, shipmentWindow } from '../lib/delivery';
import { FORMATS } from '../data/books';
import { fullDate, parseDate, price, shortDate, dayDate } from '../lib/format';
import Steps from '../components/Steps';
import Cover from '../components/Cover';
import { IconInfo } from '../components/Icons';

const TEST_DATA = {
  first: 'Jana',
  last: 'Testová',
  email: 'jana.testova@example.com',
  phone: '+421 900 000 000',
  street: 'Hlavná 1',
  city: 'Bratislava',
  zip: '811 01',
  country: 'Slovensko',
};

const PICKUP = {
  zbox: ['Z-BOX Bratislava, Obchodná 12', 'Z-BOX Bratislava, Mlynské nivy 5', 'Z-BOX Bratislava, Račianska 44'],
  packeta: ['Trafika Hlavná stanica, Bratislava', 'Papiernictvo Centrum, Bratislava', 'Kvetinárstvo Ružinov, Bratislava'],
};

function validate(d, physical) {
  const e = {};
  if (!d.first?.trim()) e.first = 'Vyplňte meno.';
  if (!d.last?.trim()) e.last = 'Vyplňte priezvisko.';
  if (!d.email?.trim()) e.email = 'Vyplňte e-mail – pošleme naň potvrdenie objednávky.';
  else if (!d.email.includes('@')) e.email = 'V e-maile chýba zavináč „@“. Správny tvar je napr. jana@example.com.';
  else if (!/^\S+@\S+\.\S+$/.test(d.email)) e.email = 'E-mail nie je úplný – za „@“ chýba doména, napr. @example.com.';
  if (physical) {
    if (!d.phone?.trim()) e.phone = 'Vyplňte telefón – dopravca vám pošle SMS o doručení.';
    else if (d.phone.replace(/\D/g, '').length < 9) e.phone = 'Telefónne číslo je prikrátke, zadajte aspoň 9 číslic.';
    if (!d.street?.trim()) e.street = 'Vyplňte ulicu a číslo domu.';
    if (!d.city?.trim()) e.city = 'Vyplňte mesto.';
    if (!/^\d{3}\s?\d{2}$/.test(d.zip || '')) e.zip = 'PSČ má 5 číslic, napr. 811 01.';
  }
  return e;
}

function Field({ id, label, value, onChange, error, type = 'text', autoComplete, hint }) {
  return (
    <div className={`field ${error ? 'has-err' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type={type} value={value || ''} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} />
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && (
        <span className="field-err" id={`${id}-err`}>
          {error}
        </span>
      )}
    </div>
  );
}

function SummaryBox({ t, step }) {
  return (
    <aside className="summary">
      <h2>Vaša objednávka</h2>
      <ul className="sum-items">
        {[...t.physical, ...t.digital].map((l) => (
          <li key={l.variantId}>
            <span>
              {l.qty}× {l.work.title}
              <span className="muted small"> · {FORMATS[l.variant.format].label}</span>
            </span>
            <span>{price(l.total)}</span>
          </li>
        ))}
      </ul>
      <dl>
        <dt>Knihy</dt>
        <dd>{price(t.subtotal)}</dd>
        {t.physical.length > 0 && (
          <>
            <dt>Doprava{step >= 2 ? ` (${t.carrier.name})` : ''}</dt>
            <dd>{step >= 2 ? (t.shipping - (t.shipments.length > 1 ? SPLIT_SHIPPING_FEE : 0) === 0 ? 'zadarmo' : price(t.shipping - (t.shipments.length > 1 ? SPLIT_SHIPPING_FEE : 0))) : 'v ďalšom kroku'}</dd>
            {t.shipments.length > 1 && (
              <>
                <dt>Druhá zásielka</dt>
                <dd>{price(SPLIT_SHIPPING_FEE)}</dd>
              </>
            )}
          </>
        )}
        {step >= 2 && t.payFee > 0 && (
          <>
            <dt>Dobierka</dt>
            <dd>{price(t.payFee)}</dd>
          </>
        )}
      </dl>
      <div className="sum-total">
        <span>Spolu</span>
        <b>{price(step >= 2 ? t.total : t.subtotal + (t.shipments.length > 1 ? SPLIT_SHIPPING_FEE : 0))}</b>
      </div>
    </aside>
  );
}

export default function Checkout() {
  const { step } = useParams();
  const { state, setCheckout, clearCart } = useStore();
  const navigate = useNavigate();
  const lines = cartLines(state.cart);
  const t = cartTotals(lines, state.checkout, state.split);
  const physical = t.physical.length > 0;

  const [data, setData] = useState(state.checkout.address || { country: 'Slovensko' });
  const [errors, setErrors] = useState({});
  const [tried, setTried] = useState(false);
  const [agree, setAgree] = useState(false);
  const [agreeErr, setAgreeErr] = useState(false);

  if (!lines.length) return <Navigate to="/kosik" replace />;
  const addr = state.checkout.address;
  if ((step === 'doprava' || step === 'suhrn') && !addr) return <Navigate to="/pokladna/udaje" replace />;

  const set = (k) => (v) => {
    const nd = { ...data, [k]: v };
    setData(nd);
    if (tried) setErrors(validate(nd, physical));
  };

  // ---------------- krok 2 ----------------
  if (step === 'udaje') {
    const submit = (e) => {
      e.preventDefault();
      setTried(true);
      const errs = validate(data, physical);
      setErrors(errs);
      if (Object.keys(errs).length) {
        document.getElementById(Object.keys(errs)[0])?.focus();
        return;
      }
      setCheckout({ address: data });
      navigate('/pokladna/doprava');
    };
    return (
      <div>
        <Steps current={1} />
        <h1>Dodacie údaje</h1>
        <div className="checkout-layout">
          <form onSubmit={submit} noValidate className="form-card">
            <div className="guest-note">
              <b>Nakupujete bez registrácie.</b> Účet nepotrebujete – stačia údaje na doručenie.{' '}
              <Link to="/prihlasenie">Máte účet? Prihláste sa</Link>
            </div>
            <button type="button" className="linkbtn test-fill" onClick={() => { setData(TEST_DATA); setErrors({}); }}>
              Vyplniť testovacie údaje (Jana Testová)
            </button>
            <h2 className="form-h">Kontakt</h2>
            <div className="field-row">
              <Field id="first" label="Meno" value={data.first} onChange={set('first')} error={errors.first} autoComplete="given-name" />
              <Field id="last" label="Priezvisko" value={data.last} onChange={set('last')} error={errors.last} autoComplete="family-name" />
            </div>
            <div className="field-row">
              <Field id="email" label="E-mail" type="email" value={data.email} onChange={set('email')} error={errors.email} autoComplete="email" hint={physical ? 'Pošleme naň potvrdenie a sledovanie zásielky.' : 'Pošleme naň odkaz na stiahnutie e-knihy.'} />
              {physical && <Field id="phone" label="Telefón" type="tel" value={data.phone} onChange={set('phone')} error={errors.phone} autoComplete="tel" />}
            </div>
            {physical ? (
              <>
                <h2 className="form-h">Adresa doručenia</h2>
                <Field id="street" label="Ulica a číslo" value={data.street} onChange={set('street')} error={errors.street} autoComplete="street-address" />
                <div className="field-row">
                  <Field id="city" label="Mesto" value={data.city} onChange={set('city')} error={errors.city} autoComplete="address-level2" />
                  <Field id="zip" label="PSČ" value={data.zip} onChange={set('zip')} error={errors.zip} autoComplete="postal-code" />
                </div>
                <div className="field">
                  <label htmlFor="country">Krajina</label>
                  <select id="country" value={data.country || 'Slovensko'} onChange={(e) => set('country')(e.target.value)}>
                    <option>Slovensko</option>
                    <option>Česko</option>
                  </select>
                </div>
              </>
            ) : (
              <p className="ebook-note">
                <IconInfo /> V košíku máte len e-knihy, adresu doručenia preto nepotrebujeme.
              </p>
            )}
            <label className="check">
              <input type="checkbox" checked={!!data.account} onChange={(e) => set('account')(e.target.checked)} /> Zároveň si chcem vytvoriť účet (nepovinné)
            </label>
            <div className="form-nav">
              <Link to="/kosik" className="btn btn-secondary">
                ‹ Späť do košíka
              </Link>
              <button type="submit" className="btn btn-primary btn-lg">
                Pokračovať na dopravu a platbu
              </button>
            </div>
          </form>
          <SummaryBox t={t} step={1} />
        </div>
      </div>
    );
  }

  // ---------------- krok 3 ----------------
  if (step === 'doprava') {
    const lastShipment = (c) => {
      const wins = t.shipments.map((s) => shipmentWindow(s.variants, c));
      return wins;
    };
    const needsPoint = PICKUP[state.checkout.carrier];
    return (
      <div>
        <Steps current={2} />
        <h1>Doprava a platba</h1>
        <div className="checkout-layout">
          <div className="form-card">
            {physical && (
              <>
                <h2 className="form-h">Spôsob doručenia</h2>
                {t.shipments.length > 1 && (
                  <p className="small muted">Objednávku pošleme v dvoch zásielkach (podľa voľby v košíku) – pri dopravcovi vidíte termín pre obe.</p>
                )}
                {t.hasPreorder && t.shipments.length === 1 && (
                  <p className="small muted">Objednávku odošleme v deň vydania knihy v predpredaji, termíny s tým už počítajú.</p>
                )}
                <div className="radio-list">
                  {CARRIERS.map((c) => {
                    const wins = lastShipment(c);
                    const on = state.checkout.carrier === c.id;
                    return (
                      <label key={c.id} className={`radio-card ${on ? 'on' : ''}`}>
                        <input type="radio" name="carrier" checked={on} onChange={() => setCheckout({ carrier: c.id, point: null })} />
                        <span className="rc-main">
                          <b>{c.name}</b>
                          <span className="muted small">{c.desc}</span>
                        </span>
                        <span className="rc-date">
                          {wins.map((w, i) => (
                            <span key={i}>
                              {wins.length > 1 && <span className="muted small">{i + 1}. zásielka: </span>}
                              Doručenie <b>{w.from.getTime() === w.to.getTime() ? dayDate(w.from) : `${shortDate(w.from)} – ${shortDate(w.to)}`}</b>
                            </span>
                          ))}
                        </span>
                        <span className="rc-price">{t.free ? <span className="ok-text">zadarmo</span> : price(c.price)}</span>
                      </label>
                    );
                  })}
                </div>
                {needsPoint && (
                  <div className="field">
                    <label htmlFor="point">Vyberte miesto vyzdvihnutia</label>
                    <select id="point" value={state.checkout.point || needsPoint[0]} onChange={(e) => setCheckout({ point: e.target.value })}>
                      {needsPoint.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                    <span className="field-hint">V prototype sú len ukážkové miesta.</span>
                  </div>
                )}
              </>
            )}
            {t.digital.length > 0 && (
              <p className="ebook-note">
                <IconInfo /> E-knihy pošleme na <b>{addr.email}</b> ihneď po zaplatení{physical ? ', nezávisle od tlačených kníh' : ''}.
              </p>
            )}
            <h2 className="form-h">Platba</h2>
            <div className="radio-list">
              {PAYMENTS.filter((p) => physical || !p.physicalOnly).map((p) => {
                const on = state.checkout.payment === p.id;
                return (
                  <label key={p.id} className={`radio-card ${on ? 'on' : ''}`}>
                    <input type="radio" name="payment" checked={on} onChange={() => setCheckout({ payment: p.id })} />
                    <span className="rc-main">
                      <b>{p.name}</b>
                    </span>
                    <span />
                    <span className="rc-price">{p.price ? `+ ${price(p.price)}` : 'zadarmo'}</span>
                  </label>
                );
              })}
            </div>
            <div className="form-nav">
              <Link to="/pokladna/udaje" className="btn btn-secondary">
                ‹ Späť na dodacie údaje
              </Link>
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => {
                  if (!physical && state.checkout.payment === 'dobierka') setCheckout({ payment: 'karta' });
                  navigate('/pokladna/suhrn');
                }}
              >
                Pokračovať na súhrn objednávky
              </button>
            </div>
          </div>
          <SummaryBox t={t} step={2} />
        </div>
      </div>
    );
  }

  // ---------------- krok 4 ----------------
  if (step === 'suhrn') {
    const point = PICKUP[t.carrier.id] ? state.checkout.point || PICKUP[t.carrier.id][0] : null;
    const submit = () => {
      if (!agree) {
        setAgreeErr(true);
        return;
      }
      const summary = {
        email: addr.email,
        total: t.total,
        shipments: t.shipments.map((s) => {
          const w = shipmentWindow(s.variants, t.carrier);
          return { label: s.label, from: w.from.toISOString(), to: w.to.toISOString() };
        }),
        digital: t.digital.length > 0,
        carrier: physical ? t.carrier.name : null,
      };
      clearCart();
      navigate('/objednavka-prijata', { state: summary });
    };
    return (
      <div>
        <Steps current={3} />
        <h1>Súhrn a objednanie</h1>
        <div className="checkout-layout">
          <div className="form-card">
            <h2 className="form-h">Knihy</h2>
            <ul className="review-items">
              {[...t.physical, ...t.digital].map((l) => (
                <li key={l.variantId}>
                  <Cover work={l.work} size="xs" />
                  <span>
                    <b>{l.work.title}</b>
                    <span className="muted small">
                      {' '}
                      · {FORMATS[l.variant.format].long}
                      {l.variant.edition && l.variant.format !== 'ekniha' ? `, ${l.variant.edition}` : ''}
                    </span>
                  </span>
                  <span>{l.qty} ks</span>
                  <span>{price(l.total)}</span>
                </li>
              ))}
            </ul>
            <div className="sum-grid">
              <div>
                <h3>Kontakt {physical && 'a doručenie'}</h3>
                <p>
                  {addr.first} {addr.last}
                  <br />
                  {addr.email}
                  {physical && (
                    <>
                      <br />
                      {addr.phone}
                      <br />
                      {point ? point : `${addr.street}, ${addr.zip} ${addr.city}`}
                    </>
                  )}
                </p>
                <Link to="/pokladna/udaje">Zmeniť</Link>
              </div>
              <div>
                <h3>Doprava a platba</h3>
                <p>
                  {physical && (
                    <>
                      {t.carrier.name}
                      <br />
                      {t.shipments.map((s, i) => {
                        const w = shipmentWindow(s.variants, t.carrier);
                        return (
                          <span key={i}>
                            {t.shipments.length > 1 && `${i + 1}. zásielka: `}Doručenie <b>{w.from.getTime() === w.to.getTime() ? dayDate(w.from) : `${shortDate(w.from)} – ${shortDate(w.to)}`}</b>
                            <br />
                          </span>
                        );
                      })}
                    </>
                  )}
                  {t.digital.length > 0 && (
                    <>
                      E-knihy: e-mailom ihneď po zaplatení
                      <br />
                    </>
                  )}
                  {t.payment.name}
                </p>
                <Link to="/pokladna/doprava">Zmeniť</Link>
              </div>
            </div>
            {t.hasPreorder && (
              <p className="small muted">
                Kniha v predpredaji vychádza {fullDate(parseDate(t.physical.find((l) => l.variant.stock === 'predpredaj').variant.release))}. Objednávku môžete do odoslania zrušiť.
              </p>
            )}
            <label className={`check agree ${agreeErr ? 'has-err' : ''}`}>
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => {
                  setAgree(e.target.checked);
                  setAgreeErr(false);
                }}
              />
              Súhlasím s obchodnými podmienkami a beriem na vedomie spracovanie osobných údajov.
            </label>
            {agreeErr && <span className="field-err">Pred odoslaním objednávky potvrďte súhlas s obchodnými podmienkami.</span>}
            <div className="form-nav">
              <Link to="/pokladna/doprava" className="btn btn-secondary">
                ‹ Späť na dopravu a platbu
              </Link>
              <button type="button" className="btn btn-primary btn-lg" onClick={submit}>
                Objednať s povinnosťou platby · {price(t.total)}
              </button>
            </div>
            <p className="small muted right">Toto je posledný krok – až týmto tlačidlom objednávku záväzne odošlete. (V prototype sa nič neodošle.)</p>
          </div>
          <SummaryBox t={t} step={3} />
        </div>
      </div>
    );
  }

  return <Navigate to="/kosik" replace />;
}
