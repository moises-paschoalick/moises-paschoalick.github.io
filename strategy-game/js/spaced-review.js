const SpacedReview = (() => {
  const INTERVALS = [1, 3, 7, 15, 30, 90]; // dias
  const PREFIX = 'strategy-game-';

  function key(mode) { return PREFIX + mode + '-reviews'; }

  function markDone(mode) {
    const reviews = JSON.parse(localStorage.getItem(key(mode)) || '[]');
    reviews.push(Date.now());
    localStorage.setItem(key(mode), JSON.stringify(reviews));
  }

  function nextReviewDays(mode) {
    const reviews = JSON.parse(localStorage.getItem(key(mode)) || '[]');
    if (reviews.length === 0) return null;
    const idx = Math.min(reviews.length - 1, INTERVALS.length - 1);
    return INTERVALS[idx];
  }

  function isDue(mode) {
    const reviews = JSON.parse(localStorage.getItem(key(mode)) || '[]');
    if (reviews.length === 0) return false;
    const last = reviews[reviews.length - 1];
    const days = nextReviewDays(mode);
    if (!days) return false;
    const diff = (Date.now() - last) / (1000 * 60 * 60 * 24);
    return diff >= days;
  }

  function getPending() {
    const all = getAllDone();
    return all.filter(m => isDue(m));
  }

  function getAllDone() {
    return Object.keys(localStorage)
      .filter(k => k.startsWith(PREFIX) && k.endsWith('-reviews'))
      .map(k => k.slice(PREFIX.length, -'-reviews'.length));
  }

  return { markDone, isDue, getPending, getAllDone, nextReviewDays };
})();
