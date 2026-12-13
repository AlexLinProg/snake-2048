const menu = document.getElementById('menu');
const game = document.getElementById('game');

function show(screen) {
  menu.classList.toggle('hidden', screen !== menu);
  game.classList.toggle('hidden', screen !== game);
}

document.querySelectorAll('[data-game]').forEach(btn => {
  btn.addEventListener('click', () => {
    show(game);
  });
});

document.getElementById('back').addEventListener('click', () => show(menu));
