import { overlay } from './overlay.js';
import { onSwipe } from './swipe.js';

export const N = 4;

const COLORS = {
  2: '#3b4252',
  4: '#434c5e',
  8: '#d08770',
  16: '#c96f4a',
  32: '#bf616a',
  64: '#b0414c',
  128: '#ebcb8b',
  256: '#e5c06a',
  512: '#dbb44f',
  1024: '#a3be8c',
  2048: '#88c0d0',
};

// board is a flat array of N*N numbers, 0 means empty
export function createBoard(rand = Math.random) {
  const board = new Array(N * N).fill(0);
  addTile(board, rand);
  addTile(board, rand);
  return board;
}

export function addTile(board, rand = Math.random) {
  const empty = [];
  board.forEach((v, i) => {
    if (!v) empty.push(i);
  });
  if (!empty.length) return false;
  const i = empty[Math.floor(rand() * empty.length)];
  board[i] = rand() < 0.9 ? 2 : 4;
  return true;
}

// slides one line towards index 0, each tile merges only once per move
export function slideRow(row) {
  const tiles = row.filter(v => v);
  const out = [];
  let gained = 0;
  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i] === tiles[i + 1]) {
      out.push(tiles[i] * 2);
      gained += tiles[i] * 2;
      i++;
    } else {
      out.push(tiles[i]);
    }
  }
  while (out.length < row.length) out.push(0);
  return { row: out, gained };
}

// indexes of each line, starting from the side tiles move to
function lines(dir) {
  const res = [];
  for (let a = 0; a < N; a++) {
    const line = [];
    for (let b = 0; b < N; b++) {
      if (dir === 'left') line.push(a * N + b);
      if (dir === 'right') line.push(a * N + (N - 1 - b));
      if (dir === 'up') line.push(b * N + a);
      if (dir === 'down') line.push((N - 1 - b) * N + a);
    }
    res.push(line);
  }
  return res;
}

export function move(board, dir) {
  let moved = false;
  let gained = 0;
  lines(dir).forEach(idx => {
    const res = slideRow(idx.map(i => board[i]));
    idx.forEach((i, k) => {
      if (board[i] !== res.row[k]) moved = true;
      board[i] = res.row[k];
    });
    gained += res.gained;
  });
  return { moved, gained };
}

const KEYS = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

export function canMove(board) {
  for (let i = 0; i < board.length; i++) {
    if (!board[i]) return true;
    const right = (i % N) < N - 1 ? board[i + 1] : null;
    const down = i + N < board.length ? board[i + N] : null;
    if (board[i] === right || board[i] === down) return true;
  }
  return false;
}

function draw(ctx, game) {
  const board = game.board;
  const w = ctx.canvas.width;
  const gap = w / 40;
  const cell = (w - gap * (N + 1)) / N;
  ctx.fillStyle = '#2b2f38';
  ctx.fillRect(0, 0, w, ctx.canvas.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  board.forEach((v, i) => {
    const x = gap + (i % N) * (cell + gap);
    const y = gap + Math.floor(i / N) * (cell + gap);
    ctx.fillStyle = v ? (COLORS[v] || '#5e81ac') : '#353a45';
    ctx.fillRect(x, y, cell, cell);
    if (!v) return;
    const digits = String(v).length;
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${Math.round(cell / (digits > 3 ? 3.2 : 2.4))}px system-ui, sans-serif`;
    ctx.fillText(v, x + cell / 2, y + cell / 2);
  });

  if (game.over) {
    overlay(ctx, 'No moves left', 'Enter or tap to try again');
  } else if (game.won && !game.keepGoing) {
    overlay(ctx, 'You got 2048!', 'Enter or tap to keep going');
  }
}

export function start2048(canvas, ui) {
  const ctx = canvas.getContext('2d');
  let game;

  function restart() {
    game = { board: createBoard(), score: 0, won: false, keepGoing: false, over: false };
    ui.setScore(0);
    draw(ctx, game);
  }

  // Enter and tap do the same thing: close the message on top
  function confirm() {
    if (game.over) restart();
    else if (game.won && !game.keepGoing) {
      game.keepGoing = true;
      draw(ctx, game);
    }
  }

  function play(dir) {
    if (game.over || (game.won && !game.keepGoing)) return;
    const res = move(game.board, dir);
    if (!res.moved) return;
    game.score += res.gained;
    ui.setScore(game.score);
    addTile(game.board);
    if (!game.won && game.board.indexOf(2048) !== -1) game.won = true;
    if (!canMove(game.board)) game.over = true;
    draw(ctx, game);
  }

  function onKey(e) {
    if (e.key === 'Enter') {
      confirm();
      return;
    }
    const dir = KEYS[e.key];
    if (!dir) return;
    e.preventDefault();
    play(dir);
  }

  document.addEventListener('keydown', onKey);
  canvas.addEventListener('click', confirm);
  const offSwipe = onSwipe(canvas, play);
  restart();

  return {
    redraw() {
      draw(ctx, game);
    },
    stop() {
      offSwipe();
      document.removeEventListener('keydown', onKey);
      canvas.removeEventListener('click', confirm);
    },
  };
}
