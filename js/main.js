import { startSnake } from './snake.js';
import { start2048 } from './game2048.js';
import { getBest, saveBest } from './scores.js';

const menu = document.getElementById('menu');
const game = document.getElementById('game');
const board = document.getElementById('board');
const score = document.getElementById('score');
const best = document.getElementById('best');

const games = {
  snake: startSnake,
  2048: start2048,
};

let current = null;
let running = null;

// canvas takes the free space, real pixels = css size * dpr so it stays sharp on phones
function fitCanvas() {
  const bar = game.querySelector('.bar');
  const room = Math.min(game.clientWidth, window.innerHeight - bar.offsetHeight - 48);
  const size = Math.max(200, Math.floor(room));
  const dpr = window.devicePixelRatio || 1;
  board.style.width = size + 'px';
  board.style.height = size + 'px';
  board.width = Math.round(size * dpr);
  board.height = Math.round(size * dpr);
  if (running) running.redraw();
}

window.addEventListener('resize', fitCanvas);

const ui = {
  setScore(n) {
    score.textContent = n;
    saveBest(current, n);
    best.textContent = 'best ' + getBest(current);
  },
};

function showBest() {
  document.querySelectorAll('[data-best]').forEach(el => {
    const n = getBest(el.dataset.best);
    el.textContent = n ? 'best ' + n : '';
  });
}

function show(screen) {
  menu.classList.toggle('hidden', screen !== menu);
  game.classList.toggle('hidden', screen !== game);
}

document.querySelectorAll('[data-game]').forEach(btn => {
  btn.addEventListener('click', () => {
    const start = games[btn.dataset.game];
    if (!start) return;
    current = btn.dataset.game;
    show(game);
    fitCanvas();
    running = start(board, ui);
  });
});

document.getElementById('back').addEventListener('click', () => {
  if (running) running.stop();
  running = null;
  current = null;
  showBest();
  show(menu);
});

showBest();
