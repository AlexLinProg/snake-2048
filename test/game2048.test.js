import test from 'node:test';
import assert from 'node:assert/strict';
import { slideRow, move, canMove, addTile } from '../js/game2048.js';

test('slideRow merges pairs once', () => {
  assert.deepEqual(slideRow([2, 2, 2, 2]), { row: [4, 4, 0, 0], gained: 8 });
  assert.deepEqual(slideRow([2, 2, 4, 0]), { row: [4, 4, 0, 0], gained: 4 });
  assert.deepEqual(slideRow([4, 0, 4, 8]), { row: [8, 8, 0, 0], gained: 8 });
  assert.deepEqual(slideRow([2, 4, 8, 16]), { row: [2, 4, 8, 16], gained: 0 });
});

test('move right and down', () => {
  const board = [
    2, 2, 0, 0,
    0, 0, 0, 0,
    0, 0, 0, 0,
    2, 0, 0, 0,
  ];
  assert.deepEqual(move(board, 'right'), { moved: true, gained: 4 });
  assert.deepEqual(board.slice(0, 4), [0, 0, 0, 4]);
  assert.deepEqual(board.slice(12), [0, 0, 0, 2]);

  move(board, 'down');
  assert.equal(board[15], 2);
  assert.equal(board[11], 4);
});

test('move that changes nothing is not a move', () => {
  const board = [
    2, 4, 8, 16,
    0, 0, 0, 0,
    0, 0, 0, 0,
    0, 0, 0, 0,
  ];
  assert.equal(move(board, 'left').moved, false);
  assert.equal(move(board, 'up').moved, false);
});

test('canMove', () => {
  const stuck = [
    2, 4, 2, 4,
    4, 2, 4, 2,
    2, 4, 2, 4,
    4, 2, 4, 2,
  ];
  assert.equal(canMove(stuck), false);
  stuck[15] = 4; // same as the tile on the left
  assert.equal(canMove(stuck), true);
});

test('addTile fills an empty cell', () => {
  const board = new Array(16).fill(2);
  board[5] = 0;
  assert.equal(addTile(board, () => 0), true);
  assert.equal(board[5], 2);
  assert.equal(addTile(board), false);
});
