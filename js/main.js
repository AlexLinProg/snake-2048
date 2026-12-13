import { startSnake } from './snake.js';

const menu = document.getElementById('menu');
const game = document.getElementById('game');
const board = document.getElementById('board');
const score = document.getElementById('score');

const ui = {
  setScore(n) {
    score.textContent = n;
  },
};

const games = {
  snake: startSnake,
};

let stopGame = null;

function show(screen) {
  menu.classList.toggle('hidden', screen !== menu);
  game.classList.toggle('hidden', screen !== game);
}

document.querySelectorAll('[data-game]').forEach(btn => {
  btn.addEventListener('click', () => {
    const start = games[btn.dataset.game];
    if (!start) return;
    show(game);
    stopGame = start(board, ui);
  });
});

document.getElementById('back').addEventListener('click', () => {
  if (stopGame) stopGame();
  stopGame = null;
  show(menu);
});
