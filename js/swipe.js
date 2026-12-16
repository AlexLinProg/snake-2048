const MIN_DIST = 30;

// calls cb('left' | 'right' | 'up' | 'down') on a swipe over el, returns a function to remove it
export function onSwipe(el, cb) {
  let start = null;

  function down(e) {
    const t = e.changedTouches[0];
    start = { x: t.clientX, y: t.clientY };
  }

  function up(e) {
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    start = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < MIN_DIST) return; // just a tap
    if (Math.abs(dx) > Math.abs(dy)) cb(dx > 0 ? 'right' : 'left');
    else cb(dy > 0 ? 'down' : 'up');
  }

  el.addEventListener('touchstart', down, { passive: true });
  el.addEventListener('touchend', up);

  return function off() {
    el.removeEventListener('touchstart', down);
    el.removeEventListener('touchend', up);
  };
}
