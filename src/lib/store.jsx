// Stav aplikácie: košík, odložené knihy (KJ-07), naposledy prezerané, údaje objednávky.
// Ukladá sa do localStorage – nič sa neodosiela na server.

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';

const KEY = 'bux-prototyp-v1';

const initial = {
  cart: [], // { workId, variantId, qty }
  wish: [], // { workId, note, addedAt }
  recent: [], // workId[]
  split: 'oddelene', // KJ-04: 'oddelene' | 'spolu'
  checkout: { address: null, carrier: 'zbox', payment: 'karta' },
  notify: [], // variantId[] – „Upozorniť, keď bude“
};

function load() {
  try {
    const s = localStorage.getItem(KEY);
    if (s) return { ...initial, ...JSON.parse(s) };
  } catch {
    /* súkromné okno / zablokované úložisko */
  }
  return initial;
}

function reducer(state, a) {
  switch (a.type) {
    case 'add': {
      const ex = state.cart.find((i) => i.variantId === a.variantId);
      const cart = ex
        ? state.cart.map((i) => (i.variantId === a.variantId ? { ...i, qty: Math.min(99, i.qty + a.qty) } : i))
        : [...state.cart, { workId: a.workId, variantId: a.variantId, qty: a.qty }];
      return { ...state, cart };
    }
    case 'qty':
      return {
        ...state,
        cart: state.cart.map((i) => (i.variantId === a.variantId ? { ...i, qty: Math.max(1, Math.min(99, a.qty)) } : i)),
      };
    case 'remove':
      return { ...state, cart: state.cart.filter((i) => i.variantId !== a.variantId) };
    case 'clearCart':
      return { ...state, cart: [], split: 'oddelene', checkout: { ...initial.checkout, address: state.checkout.address } };
    case 'wishToggle': {
      const has = state.wish.some((w) => w.workId === a.workId);
      return {
        ...state,
        wish: has
          ? state.wish.filter((w) => w.workId !== a.workId)
          : [{ workId: a.workId, note: '', addedAt: Date.now() }, ...state.wish],
      };
    }
    case 'wishNote':
      return { ...state, wish: state.wish.map((w) => (w.workId === a.workId ? { ...w, note: a.note } : w)) };
    case 'recent':
      return { ...state, recent: [a.workId, ...state.recent.filter((id) => id !== a.workId)].slice(0, 8) };
    case 'split':
      return { ...state, split: a.value };
    case 'checkout':
      return { ...state, checkout: { ...state.checkout, ...a.patch } };
    case 'notify':
      return { ...state, notify: [...new Set([...state.notify, a.variantId])] };
    case 'reset':
      return initial;
    default:
      return state;
  }
}

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const [added, setAdded] = useState(null); // { workId, variantId, qty } → potvrdzovacie okno
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* ignorovať */
    }
  }, [state]);

  const toast = useCallback((text, tone = 'ok') => {
    const id = ++toastId.current;
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  const api = useMemo(
    () => ({
      state,
      added,
      toasts,
      toast,
      closeAdded: () => setAdded(null),
      addToCart: (workId, variantId, qty = 1) => {
        dispatch({ type: 'add', workId, variantId, qty });
        setAdded({ workId, variantId, qty });
      },
      setQty: (variantId, qty) => dispatch({ type: 'qty', variantId, qty }),
      removeFromCart: (variantId) => dispatch({ type: 'remove', variantId }),
      clearCart: () => dispatch({ type: 'clearCart' }),
      toggleWish: (workId) => {
        const has = state.wish.some((w) => w.workId === workId);
        dispatch({ type: 'wishToggle', workId });
        toast(has ? 'Kniha odobratá z odložených' : 'Kniha odložená – nájdete ju vpravo hore pod srdiečkom', has ? 'info' : 'ok');
      },
      setWishNote: (workId, note) => dispatch({ type: 'wishNote', workId, note }),
      isWished: (workId) => state.wish.some((w) => w.workId === workId),
      addRecent: (workId) => dispatch({ type: 'recent', workId }),
      setSplit: (value) => dispatch({ type: 'split', value }),
      setCheckout: (patch) => dispatch({ type: 'checkout', patch }),
      addNotify: (variantId) => dispatch({ type: 'notify', variantId }),
      cartQty: (variantId) => state.cart.find((i) => i.variantId === variantId)?.qty || 0,
      cartCount: state.cart.reduce((a, i) => a + i.qty, 0),
      reset: () => dispatch({ type: 'reset' }),
    }),
    [state, added, toasts, toast],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore() {
  return useContext(Ctx);
}
