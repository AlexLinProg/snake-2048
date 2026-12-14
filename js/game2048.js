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

function draw(ctx, board) {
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
}

export function start2048(canvas, ui) {
  const ctx = canvas.getContext('2d');
  const board = createBoard();
  ui.setScore(0);
  draw(ctx, board);

  return function stop() {};
}
