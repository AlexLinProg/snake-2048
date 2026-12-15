// dark layer with two lines of text over the game
export function overlay(ctx, title, hint) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${Math.round(w / 12)}px system-ui, sans-serif`;
  ctx.fillText(title, w / 2, h / 2);
  ctx.font = `${Math.round(w / 24)}px system-ui, sans-serif`;
  ctx.fillText(hint, w / 2, h / 2 + w / 12);
}
