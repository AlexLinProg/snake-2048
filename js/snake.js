export const SIZE = 20;

const KEYS = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
};

export function createSnake(size = SIZE) {
  const mid = Math.floor(size / 2);
  return {
    size,
    body: [{ x: mid, y: mid }, { x: mid - 1, y: mid }, { x: mid - 2, y: mid }],
    dir: { x: 1, y: 0 },
    nextDir: { x: 1, y: 0 },
  };
}

export function turn(state, dir) {
  // can't go back into yourself
  if (dir.x === -state.dir.x && dir.y === -state.dir.y) return;
  state.nextDir = dir;
}

export function step(state) {
  state.dir = state.nextDir;
  const head = state.body[0];
  const n = state.size;
  const next = {
    x: (head.x + state.dir.x + n) % n,
    y: (head.y + state.dir.y + n) % n,
  };
  state.body.unshift(next);
  state.body.pop();
}

function draw(ctx, state) {
  const cell = ctx.canvas.width / state.size;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = '#7bc47f';
  state.body.forEach(p => {
    ctx.fillRect(p.x * cell + 1, p.y * cell + 1, cell - 2, cell - 2);
  });
}

export function startSnake(canvas) {
  const ctx = canvas.getContext('2d');
  const state = createSnake();

  function onKey(e) {
    const dir = KEYS[e.key];
    if (!dir) return;
    e.preventDefault();
    turn(state, dir);
  }

  document.addEventListener('keydown', onKey);
  draw(ctx, state);
  const timer = setInterval(() => {
    step(state);
    draw(ctx, state);
  }, 150);

  return function stop() {
    clearInterval(timer);
    document.removeEventListener('keydown', onKey);
  };
}
