const PREFIX = 'snake-2048:best:';

// localStorage can throw in private mode or when it's off, then we just don't save
export function getBest(game) {
  try {
    return Number(localStorage.getItem(PREFIX + game)) || 0;
  } catch (e) {
    return 0;
  }
}

export function saveBest(game, score) {
  if (score <= getBest(game)) return false;
  try {
    localStorage.setItem(PREFIX + game, String(score));
  } catch (e) {
    return false;
  }
  return true;
}
