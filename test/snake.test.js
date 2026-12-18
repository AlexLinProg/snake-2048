import test from 'node:test';
import assert from 'node:assert/strict';
import { createSnake, step, turn, tickMs, placeFood } from '../js/snake.js';

test('snake moves right by default', () => {
  const s = createSnake(10);
  s.food = null;
  const head = s.body[0];
  assert.equal(step(s), 'move');
  assert.deepEqual(s.body[0], { x: head.x + 1, y: head.y });
  assert.equal(s.body.length, 3);
});

test('no turning back into itself', () => {
  const s = createSnake(10);
  turn(s, { x: -1, y: 0 });
  assert.deepEqual(s.nextDir, { x: 1, y: 0 });
  turn(s, { x: 0, y: 1 });
  assert.deepEqual(s.nextDir, { x: 0, y: 1 });
});

test('eating grows the snake', () => {
  const s = createSnake(10);
  const head = s.body[0];
  s.food = { x: head.x + 1, y: head.y };
  assert.equal(step(s), 'eat');
  assert.equal(s.body.length, 4);
  assert.equal(s.score, 1);
  assert.ok(s.food);
});

test('wall kills', () => {
  const s = createSnake(10);
  s.food = null;
  let res;
  for (let i = 0; i < 10; i++) res = step(s);
  assert.equal(res, 'dead');
  assert.equal(s.over, true);
});

test('food never lands on the snake', () => {
  const s = createSnake(4);
  for (let i = 0; i < 50; i++) {
    placeFood(s);
    const f = s.food;
    assert.ok(!s.body.some(b => b.x === f.x && b.y === f.y));
  }
});

test('speed has a floor', () => {
  assert.equal(tickMs(0), 150);
  assert.equal(tickMs(1000), 60);
});
