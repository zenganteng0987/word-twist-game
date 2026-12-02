// main.js — wire the game to the page: clicks, keys, the clock, buttons.
// One job: connect game.js + render.js to the DOM. It holds no rules itself.
// Query shots for screenshots: ?shot=start | play | end (with ?seed=N).

import {
  clearSelection,
  createGame,
  nextRound,
  restartGame,
  selectCell,
  startGame,
  submitWord,
  tick,
} from "./game.js";
import { renderAll } from "./render.js";

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get("seed") || "7") || 7;
const shot = params.get("shot") || "";

const game = createGame(seed);

const els = {
  grid: document.getElementById("grid"),
  score: document.getElementById("score"),
  round: document.getElementById("round"),
  clock: document.getElementById("clock"),
  ice: document.getElementById("ice"),
  tray: document.getElementById("tray"),
  message: document.getElementById("message"),
  found: document.getElementById("found"),
  play: document.getElementById("play"),
  clear: document.getElementById("clear"),
  howto: document.getElementById("howto"),
  roundEnd: document.getElementById("roundEnd"),
  final: document.getElementById("final"),
  roundEndTitle: document.getElementById("roundEndTitle"),
  roundEndStats: document.getElementById("roundEndStats"),
  finalTitle: document.getElementById("finalTitle"),
  finalStats: document.getElementById("finalStats"),
  status: document.getElementById("status"),
};

function draw() {
  renderAll(game, els, onTile);
  els.status.textContent = game.message;
}

function onTile(index) {
  selectCell(game, index);
  draw();
}

els.play.addEventListener("click", () => {
  submitWord(game);
  draw();
});

els.clear.addEventListener("click", () => {
  clearSelection(game);
  draw();
});

document.getElementById("start").addEventListener("click", () => {
  startGame(game);
  draw();
});

document.getElementById("nextRound").addEventListener("click", () => {
  nextRound(game);
  draw();
});

document.getElementById("again").addEventListener("click", () => {
  restartGame(game);
  draw();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && game.phase === "playing") {
    submitWord(game);
    draw();
  } else if (event.key === "Backspace" && game.phase === "playing") {
    clearSelection(game);
    draw();
  } else if ((event.key === "n" || event.key === "N") && game.phase !== "howto") {
    restartGame(game);
    draw();
  }
});

// The clock runs once a second while a round is being played.
// Screenshot shots freeze the clock so the picture is stable.
if (!shot) {
  window.setInterval(() => {
    if (tick(game)) draw();
    else if (game.phase === "playing") draw();
  }, 1000);
}

// ---- screenshot presets: fixed, readable states of a real game ----

function playWordAlongPath(path) {
  for (const index of path) selectCell(game, index);
  submitWord(game);
}

if (shot === "play" || shot === "end") {
  startGame(game);
  // Play the first planted word for real, so the log, the score and a thaw show.
  const planted = game.board.planted[0];
  if (planted) playWordAlongPath(planted.path);
  if (shot === "play") {
    // Then pick a second planted word and leave it on the tray, mid-round.
    const second = game.board.planted[1];
    if (second) {
      for (const index of second.path) selectCell(game, index);
      game.message = `${second.word} on the tray — press ENTER to play it and thaw the ice it touches!`;
      game.messageKind = "info";
    }
    game.timeLeft = 118;
  } else {
    // End of round 1: clear the ice by thawing what is left, then the panel shows.
    for (const cell of game.board.cells) cell.frozen = false;
    game.timeLeft = 64;
    game.score += 128;
    game.phase = "roundEnd";
    game.wordsThisRound = 4;
    game.thawedThisRound = 6;
    game.message = "Round 1 cleared! Time bonus +128.";
    game.messageKind = "good";
  }
}

draw();
