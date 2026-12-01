// KJ-07: odloženie knihy na neskôr (srdiečko). Funguje bez prihlásenia.

import { useStore } from '../lib/store';
import { IconHeart } from './Icons';

export default function WishButton({ workId, variant = 'icon' }) {
  const { isWished, toggleWish } = useStore();
  const on = isWished(workId);
  if (variant === 'full') {
    return (
      <button type="button" className={`btn btn-wish ${on ? 'on' : ''}`} onClick={() => toggleWish(workId)} aria-pressed={on}>
        <IconHeart filled={on} />
        {on ? 'Odložené' : 'Odložiť na neskôr'}
      </button>
    );
  }
  return (
    <button
      type="button"
      className={`wish-ico ${on ? 'on' : ''}`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWish(workId);
      }}
      aria-pressed={on}
      aria-label={on ? 'Odobrať z odložených' : 'Odložiť na neskôr'}
      title={on ? 'Odobrať z odložených' : 'Odložiť na neskôr'}
    >
      <IconHeart filled={on} />
    </button>
  );
}
