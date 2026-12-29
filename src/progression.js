const storageKey = "ygis.landmarks.challenge-stars.v1";

export function readRatings() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    const local = Object.fromEntries(Object.entries(saved || {}).filter(([,stars]) => [1,2,3].includes(stars)));
    return local;
  } catch { return {}; }
}

export function scoreChallenge(misses, ms) {
  return 1 + Number(misses === 0) + Number(ms <= 60000);
}

export function saveBest(ratings, id, stars) {
  const next = { ...ratings, [id]: Math.max(ratings[id] || 0, stars) };
  try { localStorage.setItem(storageKey, JSON.stringify(next)); }
  catch { /* Keep rewards for this session if storage is unavailable. */ }
  return next;
}


export function unlocked(levels, index, stars) {
  const level = levels[index];
  if (!level) return false;
  if (level.bonus) return levels.every(l => l.bonus || stars[l.id]);
  return index < 2 || !!stars[levels[index - 1].id];
}
