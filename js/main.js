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
let stopGame = null;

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
    stopGame = start(board, ui);
  });
});

document.getElementById('back').addEventListener('click', () => {
  if (stopGame) stopGame();
  stopGame = null;
  current = null;
  showBest();
  show(menu);
});

showBest();
