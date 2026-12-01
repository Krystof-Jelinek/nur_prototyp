// Dostupnosť a termín doručenia.
// KJ-03: „?“ pri dostupnosti pôvodne ukazoval len „Posledná zmena: …“. Teraz vysvetľuje, čo stav znamená
//        a kedy kniha príde.
// KJ-02 / N1: konkrétny dátum doručenia priamo pri tlačidle „Pridať do košíka“.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CARRIERS, CUTOFF_HOUR, beforeCutoff, deliveryWindow, dispatchDate, fastestDelivery, today } from '../lib/delivery';
import { dayDate, fullDate, parseDate, price, shortDate } from '../lib/format';
import { FORMATS, STOCK, isAvailable } from '../data/books';
import { IconCalendar, IconDownload, IconInfo, IconTruck } from './Icons';

function stockKey(v) {
  return v.stock === 'digital' ? 'digital' : v.stock;
}

function explain(v) {
  const isE = v.format === 'ekniha';
  switch (v.stock) {
    case 'skladom':
      return (
        <>
          Kniha je u nás na sklade. Objednávky prijaté v pracovný deň do {CUTOFF_HOUR}:00 odosielame ešte v ten deň,
          neskoršie nasledujúci pracovný deň. Doručenie trvá 1–3 pracovné dni podľa dopravcu – presný dátum vidíte nižšie.
        </>
      );
    case 'dodavatel':
      return (
        <>
          Knihu nemáme na sklade, objednáme ju u vydavateľa. Odošleme ju do {v.supplierDays ?? 5} pracovných dní, potom
          ju dopravca doručí za 1–3 pracovné dni. Presný odhad vidíte nižšie.
        </>
      );
    case 'predpredaj':
      return (
        <>
          Kniha ešte nevyšla – vychádza {fullDate(parseDate(v.release))}. {isE ? 'E-knihu vám pošleme e-mailom v deň vydania.' : 'Odošleme ju v deň vydania.'}{' '}
          Platíte až pri odoslaní a objednávku môžete dovtedy kedykoľvek zrušiť.
        </>
      );
    case 'nedostupne':
      return <>{v.restock || 'Titul momentálne nevieme dodať a termín nového naskladnenia nepoznáme.'} Nechajte si poslať upozornenie, keď bude znova dostupný.</>;
    case 'digital':
      return (
        <>
          {FORMATS[v.format].label} je k dispozícii hneď po zaplatení. Odkaz na stiahnutie vám pošleme e-mailom – na nákup
          nepotrebujete účet ani registráciu.
        </>
      );
    default:
      return null;
  }
}

export function StockBadge({ variant, withHelp = true }) {
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hover || pinned;
  const k = stockKey(variant);
  let label = STOCK[k].label;
  if (variant.stock === 'skladom' && variant.lowStock) label = 'Skladom – posledné kusy';
  if (variant.stock === 'predpredaj') label = `Predpredaj – vychádza ${fullDate(parseDate(variant.release))}`;
  if (variant.stock === 'dodavatel') label = `U dodávateľa – odosielame do ${variant.supplierDays ?? 5} prac. dní`;
  return (
    <span className="stock-wrap">
      <span className={`st st-${STOCK[k].tone}`}>{label}</span>
      {withHelp && (
        <span className="help" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
          <button
            type="button"
            className="help-btn"
            aria-label="Čo znamená tento stav?"
            aria-expanded={open}
            onClick={() => setPinned((o) => !o)}
            onBlur={() => setPinned(false)}
          >
            ?
          </button>
          {open && (
            <span className="help-pop" role="tooltip">
              <b>Čo to znamená?</b>
              <span>{explain(variant)}</span>
              <Link to="/doprava-a-postovne">Spôsoby a ceny dopravy →</Link>
            </span>
          )}
        </span>
      )}
    </span>
  );
}

function useMinuteTick() {
  const [, set] = useState(0);
  useEffect(() => {
    const t = setInterval(() => set((x) => x + 1), 30000);
    return () => clearInterval(t);
  }, []);
}

function cutoffText(ref) {
  const end = new Date(ref);
  end.setHours(CUTOFF_HOUR, 0, 0, 0);
  const mins = Math.max(0, Math.round((end - ref) / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h ? `${h} h ${m} min` : `${m} min`;
}

/** Box s termínom doručenia na detaile knihy. */
export function DeliveryBox({ variant }) {
  useMinuteTick();
  const [all, setAll] = useState(false);
  const ref = today();

  if (!isAvailable(variant)) return null;

  if (variant.format === 'ekniha' || variant.format === 'audiokniha') {
    const pre = variant.stock === 'predpredaj';
    return (
      <div className="delivery">
        <IconDownload className="delivery-ico" />
        <div>
          <div className="delivery-main">
            {pre ? (
              <>
                Pošleme e-mailom v deň vydania <b>{dayDate(parseDate(variant.release))}</b>
              </>
            ) : (
              <>
                <b>Ihneď po zaplatení</b> – odkaz na stiahnutie príde e-mailom
              </>
            )}
          </div>
          <div className="delivery-sub">Nákup bez registrácie · čítate v čítačke, mobile aj počítači</div>
        </div>
      </div>
    );
  }

  const fast = fastestDelivery(variant, ref);
  if (!fast) return null;
  const dispatch = dispatchDate(variant, ref);
  const pre = variant.stock === 'predpredaj';

  return (
    <div className="delivery">
      {pre ? <IconCalendar className="delivery-ico" /> : <IconTruck className="delivery-ico" />}
      <div>
        <div className="delivery-main">
          {pre ? 'Po vydaní doručíme už ' : 'Doručíme už '}
          <b>{dayDate(fast.from)}</b>
        </div>
        <div className="delivery-sub">
          {variant.stock === 'skladom' &&
            (beforeCutoff(ref) ? (
              <>
                pri objednávke dnes do {CUTOFF_HOUR}:00 (ešte {cutoffText(ref)}) ·{' '}
              </>
            ) : (
              <>pri objednávke dnes · odošleme {shortDate(dispatch)} · </>
            ))}
          {variant.stock === 'dodavatel' && <>odošleme najneskôr {shortDate(dispatch)} · </>}
          {pre && <>odošleme v deň vydania {shortDate(dispatch)} · </>}
          {fast.carriers.length > 2
            ? `${fast.carriers[0].name} a ${fast.carriers.length - 1} ďalšie spôsoby`
            : fast.carriers.map((c) => c.name).join(' alebo ')}
        </div>
        <button type="button" className="linkbtn" onClick={() => setAll((a) => !a)} aria-expanded={all}>
          {all ? 'Skryť ostatné možnosti' : 'Termíny pre všetky spôsoby doručenia'}
        </button>
        {all && (
          <table className="delivery-table">
            <tbody>
              {CARRIERS.map((c) => {
                const [a, b] = deliveryWindow(dispatch, c);
                return (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td className="nowrap">{price(c.price)}</td>
                    <td className="nowrap">
                      <b>{a.getTime() === b.getTime() ? shortDate(a) : `${shortDate(a)} – ${shortDate(b)}`}</b>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/** Krátky riadok pre kartu vo výsledkoch. */
export function DeliveryLine({ work }) {
  const ref = today();
  const print = work.variants.filter((x) => FORMATS[x.format].print && isAvailable(x));
  const digital = work.variants.filter((x) => !FORMATS[x.format].print && isAvailable(x));
  const best = print
    .map((x) => ({ x, f: fastestDelivery(x, ref) }))
    .filter((o) => o.f)
    .sort((a, b) => a.f.from - b.f.from)[0];
  if (best) {
    if (best.x.stock === 'predpredaj')
      return (
        <div className="dl dl-pre">
          <IconCalendar /> Vychádza {fullDate(parseDate(best.x.release))}
        </div>
      );
    return (
      <div className={`dl ${best.x.stock === 'skladom' ? 'dl-ok' : 'dl-warn'}`}>
        <IconTruck /> {best.x.stock === 'skladom' ? 'Skladom' : 'U dodávateľa'} · doručíme už {shortDate(best.f.from)}
      </div>
    );
  }
  if (digital.length) {
    const pre = digital.every((x) => x.stock === 'predpredaj');
    return (
      <div className="dl dl-warn">
        <IconInfo /> Tlačená kniha nedostupná · {pre ? 'e-kniha v predpredaji' : `${FORMATS[digital[0].format].label.toLowerCase()} ihneď`}
      </div>
    );
  }
  return (
    <div className="dl dl-off">
      <IconInfo /> Momentálne nedostupné
    </div>
  );
}
