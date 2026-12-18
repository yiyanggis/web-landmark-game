const key = level => "landmarks:v1:" + level.id;

export function scores(level) {
  const saved = JSON.parse(localStorage.getItem(key(level)) || "[]");
  return saved.filter(row => typeof row?.name === "string" && Number.isFinite(row.timeMs) && Number.isInteger(row.misses));
}

export function recordScore(level, entry) {
  const top = [...scores(level), entry].sort((a, b) => a.timeMs - b.timeMs || a.misses - b.misses);
  localStorage.setItem(key(level), JSON.stringify(top.slice(0, 10)));
}
