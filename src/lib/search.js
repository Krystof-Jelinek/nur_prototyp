// Vyhľadávanie: bez diakritiky, toleruje preklep a rozumie číslu dielu série
// („hraničiarov učeň 2“, „harry potter druhá“) – JK-05 / N6.

import { WORKS, authorList } from '../data/books';

export function norm(s) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const ORDINALS = {
  prva: 1, prvy: 1, prve: 1, jedna: 1,
  druha: 2, druhy: 2, druhe: 2, dva: 2,
  tretia: 3, treti: 3, tretie: 3, tri: 3,
  stvrta: 4, stvrty: 4, ctvrta: 4, ctvrty: 4, styri: 4,
  piata: 5, piaty: 5, pata: 5, paty: 5,
  diel: 0, dil: 0, cast: 0, kniha: 0, knize: 0, book: 0,
};

function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return dp[a.length][b.length];
}

function tokenScore(q, words) {
  let best = 0;
  for (const w of words) {
    if (w === q) return 3;
    if (w.startsWith(q) && q.length >= 2) best = Math.max(best, 2);
    else if (q.length >= 4 && (lev(q, w) <= 1 || lev(q, w.slice(0, q.length)) <= 1)) best = Math.max(best, 1.5);
    else if (q.length >= 7 && lev(q, w) <= 2) best = Math.max(best, 1);
  }
  return best;
}

const INDEX = WORKS.map((w) => {
  const titleText = [w.title, ...(w.altTitles || []), ...w.variants.map((v) => v.altTitle || '')].join(' ');
  return {
    work: w,
    title: norm(titleText).split(' '),
    author: norm(w.authors.join(' ')).split(' '),
    series: w.series ? norm(w.series.name).split(' ') : [],
    titleNorm: norm(w.title),
  };
});

/** Vráti zoradené výsledky [{ work, score, partMatch }] */
export function searchWorks(query) {
  const q = norm(query || '');
  if (!q) return [];
  const tokens = q.split(' ');
  let wantedPart = null;
  const words = [];
  for (const t of tokens) {
    if (/^\d{1,2}$/.test(t)) wantedPart = Number(t);
    else if (t in ORDINALS) {
      if (ORDINALS[t] > 0) wantedPart = ORDINALS[t];
    } else words.push(t);
  }
  const results = [];
  for (const it of INDEX) {
    let score = 0;
    let ok = true;
    for (const t of words) {
      const s = Math.max(tokenScore(t, it.title) * 3, tokenScore(t, it.author) * 2.5, tokenScore(t, it.series) * 3);
      if (s === 0) {
        ok = false;
        break;
      }
      score += s;
    }
    if (!ok) continue;
    if (!words.length && wantedPart == null) continue;
    let partMatch = false;
    if (wantedPart != null) {
      if (it.work.series && it.work.series.part === wantedPart) {
        score += 30;
        partMatch = true;
      } else if (!words.length) continue;
    }
    if (it.titleNorm.startsWith(words.join(' '))) score += 5;
    score += (it.work.popularity || 0) / 100;
    results.push({ work: it.work, score, partMatch });
  }
  return results.sort((a, b) => b.score - a.score);
}

export function searchAuthors(query) {
  const q = norm(query || '');
  if (q.length < 2) return [];
  const tokens = q.split(' ').filter((t) => !/^\d+$/.test(t));
  return authorList()
    .filter((a) => {
      const words = norm(a).split(' ');
      return tokens.every((t) => tokenScore(t, words) >= 1.5);
    })
    .slice(0, 3);
}
