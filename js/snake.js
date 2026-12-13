export const SIZE = 20;

const KEYS = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
};

export function createSnake(size = SIZE, rand = Math.random) {
  const mid = Math.floor(size / 2);
  const state = {
    size,
    body: [{ x: mid, y: mid }, { x: mid - 1, y: mid }, { x: mid - 2, y: mid }],
    dir: { x: 1, y: 0 },
    nextDir: { x: 1, y: 0 },
    food: null,
    score: 0,
  };
  placeFood(state, rand);
  return state;
}

function onSnake(state, p) {
  return state.body.some(b => b.x === p.x && b.y === p.y);
}

export function placeFood(state, rand = Math.random) {
  // pick from free cells, so it never lands on the snake
  const free = [];
  for (let y = 0; y < state.size; y++) {
    for (let x = 0; x < state.size; x++) {
      if (!onSnake(state, { x, y })) free.push({ x, y });
    }
  }
  state.food = free.length ? free[Math.floor(rand() * free.length)] : null;
}

export function turn(state, dir) {
  // can't go back into yourself
  if (dir.x === -state.dir.x && dir.y === -state.dir.y) return;
  state.nextDir = dir;
}

export function step(state, rand = Math.random) {
  state.dir = state.nextDir;
  const head = state.body[0];
  const n = state.size;
  const next = {
    x: (head.x + state.dir.x + n) % n,
    y: (head.y + state.dir.y + n) % n,
  };
  state.body.unshift(next);
  if (state.food && next.x === state.food.x && next.y === state.food.y) {
    state.score += 1;
    placeFood(state, rand);
    return 'eat';
  }
  state.body.pop();
  return 'move';
}

function draw(ctx, state) {
  const cell = ctx.canvas.width / state.size;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  if (state.food) {
    ctx.fillStyle = '#e06c75';
    ctx.fillRect(state.food.x * cell + 2, state.food.y * cell + 2, cell - 4, cell - 4);
  }
  ctx.fillStyle = '#7bc47f';
  state.body.forEach(p => {
    ctx.fillRect(p.x * cell + 1, p.y * cell + 1, cell - 2, cell - 2);
  });
}

export function startSnake(canvas, ui) {
  const ctx = canvas.getContext('2d');
  const state = createSnake();
  ui.setScore(0);

  function onKey(e) {
    const dir = KEYS[e.key];
    if (!dir) return;
    e.preventDefault();
    turn(state, dir);
  }

  document.addEventListener('keydown', onKey);
  draw(ctx, state);
  const timer = setInterval(() => {
    if (step(state) === 'eat') ui.setScore(state.score);
    draw(ctx, state);
  }, 150);

  return function stop() {
    clearInterval(timer);
    document.removeEventListener('keydown', onKey);
  };
}
