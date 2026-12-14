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
    over: false,
    paused: false,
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

// a bit faster for every apple, but not crazy
export function tickMs(score) {
  return Math.max(60, 150 - score * 4);
}

export function turn(state, dir) {
  // can't go back into yourself
  if (dir.x === -state.dir.x && dir.y === -state.dir.y) return;
  state.nextDir = dir;
}

export function step(state, rand = Math.random) {
  state.dir = state.nextDir;
  const head = state.body[0];
  const next = { x: head.x + state.dir.x, y: head.y + state.dir.y };
  const eats = state.food && next.x === state.food.x && next.y === state.food.y;

  // the tail moves away this tick, so it doesn't count (unless we grow)
  const body = eats ? state.body : state.body.slice(0, -1);
  const out = next.x < 0 || next.y < 0 || next.x >= state.size || next.y >= state.size;
  if (out || body.some(b => b.x === next.x && b.y === next.y)) {
    state.over = true;
    return 'dead';
  }

  state.body.unshift(next);
  if (eats) {
    state.score += 1;
    placeFood(state, rand);
    return 'eat';
  }
  state.body.pop();
  return 'move';
}

function draw(ctx, state) {
  const w = ctx.canvas.width;
  const cell = w / state.size;
  ctx.clearRect(0, 0, w, ctx.canvas.height);
  if (state.food) {
    ctx.fillStyle = '#e06c75';
    ctx.fillRect(state.food.x * cell + 2, state.food.y * cell + 2, cell - 4, cell - 4);
  }
  ctx.fillStyle = '#7bc47f';
  state.body.forEach(p => {
    ctx.fillRect(p.x * cell + 1, p.y * cell + 1, cell - 2, cell - 2);
  });

  if (state.over) {
    overlay(ctx, 'Game over', 'Enter or tap to play again');
  } else if (state.paused) {
    overlay(ctx, 'Paused', 'Space or tap to go on');
  }
}

function overlay(ctx, title, hint) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = `bold ${Math.round(w / 12)}px system-ui, sans-serif`;
  ctx.fillText(title, w / 2, h / 2);
  ctx.font = `${Math.round(w / 24)}px system-ui, sans-serif`;
  ctx.fillText(hint, w / 2, h / 2 + w / 12);
}

export function startSnake(canvas, ui) {
  const ctx = canvas.getContext('2d');
  let state;

  function restart() {
    state = createSnake();
    ui.setScore(0);
    draw(ctx, state);
  }

  function setPaused(on) {
    if (state.over) return;
    state.paused = on;
    draw(ctx, state);
  }

  function onKey(e) {
    if (e.key === 'Enter' && state.over) {
      restart();
      return;
    }
    if (e.key === ' ') {
      e.preventDefault();
      setPaused(!state.paused);
      return;
    }
    const dir = KEYS[e.key];
    if (!dir || state.paused) return;
    e.preventDefault();
    turn(state, dir);
  }

  function onTap() {
    if (state.over) restart();
    else if (state.paused) setPaused(false);
  }

  function onHide() {
    if (document.hidden) setPaused(true);
  }

  let timer = null;
  function tick() {
    if (!state.over && !state.paused) {
      if (step(state) === 'eat') ui.setScore(state.score);
      draw(ctx, state);
    }
    timer = setTimeout(tick, tickMs(state.score));
  }

  document.addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', onHide);
  canvas.addEventListener('click', onTap);
  restart();
  timer = setTimeout(tick, tickMs(0));

  return function stop() {
    clearTimeout(timer);
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('visibilitychange', onHide);
    canvas.removeEventListener('click', onTap);
  };
}
