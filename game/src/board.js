// board.js — the letter board: build it, plant words in it, freeze tiles.
// One job: everything about the 6x6 grid of letter tiles. It knows nothing
// about score, timer or rounds; game.js owns those.

import { PLANT_WORDS } from "./words.js";

export const SIZE = 6;

// Letters weighted the way they show up in English, so boards feel playable.
const BAG = "EEEEEEEEAAAAAAAARRRRIIIOOOTTTNNNSSSLLLCCCUUDDPMMHHGG BBFFYYWWKVVXXZJJQQ".replace(/ /g, "");

/** Small seeded random generator (mulberry32) so a board can be replayed. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomLetter(rng) {
  return BAG[Math.floor(rng() * BAG.length)];
}

function cellIndex(row, col) {
  return row * SIZE + col;
}

function rowOf(index) {
  return Math.floor(index / SIZE);
}

function colOf(index) {
  return index % SIZE;
}

/** True when two cells touch, including diagonally. */
export function areNeighbours(a, b) {
  const dr = Math.abs(rowOf(a) - rowOf(b));
  const dc = Math.abs(colOf(a) - colOf(b));
  return dr <= 1 && dc <= 1 && !(dr === 0 && dc === 0);
}

/** All neighbours of a cell, inside the board. */
export function neighbours(index) {
  const out = [];
  const r = rowOf(index);
  const c = colOf(index);
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) out.push(cellIndex(nr, nc));
    }
  }
  return out;
}

// A random walk of `length` distinct cells, each step to a neighbour.
function randomWalk(rng, length, blocked) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const start = Math.floor(rng() * SIZE * SIZE);
    if (blocked.has(start)) continue;
    const path = [start];
    const used = new Set([start]);
    let ok = true;
    while (path.length < length) {
      const options = neighbours(path[path.length - 1]).filter(
        (n) => !used.has(n) && !blocked.has(n),
      );
      if (options.length === 0) {
        ok = false;
        break;
      }
      const next = options[Math.floor(rng() * options.length)];
      path.push(next);
      used.add(next);
    }
    if (ok) return path;
  }
  return null;
}

/**
 * Build a fresh board for a round.
 * `iceCount` tiles start frozen. Two or three words are planted along random
 * walks first, so the board always has a playable word, and ice never lands
 * on a planted word's letters.
 */
export function createBoard(seed, iceCount) {
  const rng = makeRng(seed);
  const letters = new Array(SIZE * SIZE);
  for (let i = 0; i < letters.length; i++) letters[i] = randomLetter(rng);

  const planted = [];
  const blocked = new Set();
  const shuffled = [...PLANT_WORDS].sort(() => rng() - 0.5);
  for (const word of shuffled.slice(0, 3)) {
    const path = randomWalk(rng, word.length, blocked);
    if (!path) continue;
    path.forEach((cell, i) => {
      letters[cell] = word[i].toUpperCase();
      blocked.add(cell);
    });
    planted.push({ word: word.toUpperCase(), path });
  }

  const frozen = new Set();
  let guard = 0;
  while (frozen.size < iceCount && guard < 500) {
    guard++;
    const cell = Math.floor(rng() * SIZE * SIZE);
    if (!blocked.has(cell)) frozen.add(cell);
  }

  const cells = letters.map((letter, i) => ({
    letter,
    frozen: frozen.has(i),
    fresh: false,
  }));
  return { cells, planted };
}

/** Replace used cells with fresh random letters (they drop in from above). */
export function refillCells(cells, used, rng) {
  for (const index of used) {
    cells[index] = { letter: randomLetter(rng), frozen: false, fresh: true };
  }
}

/** Clear the "just arrived" flag after the drop animation has played. */
export function settleCells(cells) {
  for (const cell of cells) cell.fresh = false;
}
