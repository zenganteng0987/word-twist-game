// game.js — the rules of Thaw Words: turns, scoring, thawing, timer, rounds.
// One job: the game state and what each player move does to it. It never
// touches the page; render.js draws whatever this returns.

import { areNeighbours, createBoard, makeRng, neighbours, refillCells, settleCells } from "./board.js";
import { isWord } from "./words.js";

export const TOTAL_ROUNDS = 3;
export const ROUND_TIME = [150, 135, 120];
export const ROUND_ICE = [6, 9, 12];
export const MIN_WORD = 3;

/** A new game, still on the how-to-play screen. */
export function createGame(seed) {
  return {
    seed,
    phase: "howto", // howto | playing | roundEnd | victory | gameOver
    round: 1,
    score: 0,
    timeLeft: ROUND_TIME[0],
    board: null,
    selection: [],
    found: [],
    message: "Pick letters that touch to spell a word.",
    messageKind: "info",
    thawedThisRound: 0,
    wordsThisRound: 0,
  };
}

export function iceLeft(game) {
  if (!game.board) return 0;
  return game.board.cells.filter((c) => c.frozen).length;
}

function startRound(game) {
  const seed = game.seed + game.round * 101;
  game.board = createBoard(seed, ROUND_ICE[game.round - 1]);
  game.timeLeft = ROUND_TIME[game.round - 1];
  game.selection = [];
  game.found = [];
  game.thawedThisRound = 0;
  game.wordsThisRound = 0;
  game.message = `Round ${game.round}: thaw all ${ROUND_ICE[game.round - 1]} ice tiles before time runs out!`;
  game.messageKind = "info";
}

/** Leave the how-to-play screen and start round 1. */
export function startGame(game) {
  game.round = 1;
  game.score = 0;
  game.phase = "playing";
  startRound(game);
}

/** The word the player has picked so far, as a string. */
export function selectedWord(game) {
  return game.selection.map((i) => game.board.cells[i].letter).join("");
}

/** Can this tile be added to the current pick? Frozen tiles are locked. */
export function canSelect(game, index) {
  if (game.phase !== "playing" || !game.board) return false;
  const cell = game.board.cells[index];
  if (cell.frozen) return false;
  if (game.selection.includes(index)) return false;
  if (game.selection.length === 0) return true;
  return areNeighbours(game.selection[game.selection.length - 1], index);
}

/** Add a tile to the pick, or drop the pick back to it when re-tapped. */
export function selectCell(game, index) {
  if (!game.board) return;
  const at = game.selection.indexOf(index);
  if (at !== -1) {
    game.selection = game.selection.slice(0, at + 1);
    game.message = "Pick trimmed back to that letter.";
    game.messageKind = "info";
    return;
  }
  if (!canSelect(game, index)) {
    const cell = game.board.cells[index];
    if (cell.frozen) {
      game.message = "That letter is frozen solid — thaw it with a word next to it!";
      game.messageKind = "warn";
    } else {
      game.message = "Letters must touch — pick a neighbour of the last letter.";
      game.messageKind = "warn";
    }
    return;
  }
  game.selection.push(index);
  game.message = "Keep going, or press ENTER to play this word.";
  game.messageKind = "info";
}

/** Drop the current pick. */
export function clearSelection(game) {
  game.selection = [];
  game.message = "Pick cleared. Tap touching letters to spell a word.";
  game.messageKind = "info";
}

/**
 * Play the picked word. A real word scores, clears its tiles, and thaws
 * every frozen tile touching a played letter — that thaw is the twist.
 * A fake word shakes the tray and costs nothing but the turn.
 */
export function submitWord(game) {
  if (game.phase !== "playing" || !game.board) return { ok: false };
  const word = selectedWord(game);
  if (word.length < MIN_WORD) {
    game.message = `Too short — words need at least ${MIN_WORD} letters.`;
    game.messageKind = "bad";
    return { ok: false, reason: "short" };
  }
  if (game.found.includes(word)) {
    game.message = `${word} was already played this round. Find a new word!`;
    game.messageKind = "bad";
    game.selection = [];
    return { ok: false, reason: "repeat" };
  }
  if (!isWord(word)) {
    game.message = `${word} is not a word — try another spelling.`;
    game.messageKind = "bad";
    game.selection = [];
    return { ok: false, reason: "notword" };
  }

  // Thaw: every frozen tile touching any played letter melts.
  const thawed = new Set();
  for (const index of game.selection) {
    for (const n of neighbours(index)) {
      if (game.board.cells[n].frozen) thawed.add(n);
    }
  }
  for (const index of thawed) game.board.cells[index].frozen = false;

  const points = word.length * 10 + thawed.size * 15;
  game.score += points;
  game.wordsThisRound += 1;
  game.thawedThisRound += thawed.size;
  game.found.push(word);
  const used = [...game.selection];
  game.selection = [];
  const rng = makeRng(game.seed + game.round * 1000 + game.wordsThisRound * 7);
  refillCells(game.board.cells, used, rng);
  setTimeout(() => settleCells(game.board.cells), 350);

  if (thawed.size > 0) {
    game.message = `${word}! +${points} points — the word's heat thawed ${thawed.size} ice tile${thawed.size > 1 ? "s" : ""}!`;
  } else {
    game.message = `${word}! +${points} points — no ice touched, play next to the ice to thaw it.`;
  }
  game.messageKind = "good";

  if (iceLeft(game) === 0) {
    endRound(game, true);
  }
  return { ok: true, word, points, thawed: thawed.size };
}

/** One second of the clock. Returns true when the round just ended. */
export function tick(game) {
  if (game.phase !== "playing") return false;
  game.timeLeft -= 1;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    endRound(game, iceLeft(game) === 0);
    return true;
  }
  return false;
}

function endRound(game, cleared) {
  if (!cleared) {
    game.phase = "gameOver";
    game.message = `Time ran out with ${iceLeft(game)} ice tile${iceLeft(game) === 1 ? "" : "s"} still frozen.`;
    game.messageKind = "bad";
    return;
  }
  const bonus = game.timeLeft * 2;
  game.score += bonus;
  if (game.round >= TOTAL_ROUNDS) {
    game.phase = "victory";
    game.message = `All ${TOTAL_ROUNDS} rounds cleared! Time bonus +${bonus}.`;
  } else {
    game.phase = "roundEnd";
    game.message = `Round ${game.round} cleared! Time bonus +${bonus}.`;
  }
  game.messageKind = "good";
}

/** Move on to the next round after a cleared round. */
export function nextRound(game) {
  if (game.phase !== "roundEnd") return;
  game.round += 1;
  game.phase = "playing";
  startRound(game);
}

/** Start over from round 1 after a loss, or replay after a win. */
export function restartGame(game) {
  game.round = 1;
  game.score = 0;
  game.phase = "playing";
  startRound(game);
}
