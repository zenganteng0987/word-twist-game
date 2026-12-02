// render.js — draw the game state onto the page.
// One job: turn a game object into visible tiles, numbers and panels.
// It never changes the rules; game.js owns those.

import { iceLeft, selectedWord } from "./game.js";

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** Rebuild the letter grid buttons from the board. */
export function renderBoard(game, grid, onTile) {
  grid.innerHTML = "";
  if (!game.board) return;
  game.board.cells.forEach((cell, index) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "tile";
    tile.dataset.index = String(index);
    if (cell.frozen) tile.classList.add("frozen");
    if (cell.fresh) tile.classList.add("fresh");
    if (game.selection.includes(index)) tile.classList.add("picked");
    const order = game.selection.indexOf(index);
    if (order !== -1) tile.classList.add(`pick-${order + 1}`);
    tile.innerHTML = cell.frozen
      ? `<span class="letter">${cell.letter}</span><span class="ice">❄ ICE</span>`
      : `<span class="letter">${cell.letter}</span>`;
    tile.setAttribute(
      "aria-label",
      cell.frozen ? `Frozen letter ${cell.letter}` : `Letter ${cell.letter}`,
    );
    tile.addEventListener("click", () => onTile(index));
    grid.appendChild(tile);
  });
}

/** Refresh the score, round, clock, ice count, word tray and feedback line. */
export function renderHud(game, els) {
  els.score.textContent = String(game.score);
  els.round.textContent = `${game.round} / 3`;
  els.clock.textContent = formatTime(game.timeLeft);
  els.clock.classList.toggle("low", game.timeLeft <= 30 && game.phase === "playing");
  els.ice.textContent = game.board ? `${iceLeft(game)} ice left` : "";
  const word = game.board ? selectedWord(game) : "";
  els.tray.textContent = word === "" ? "Tap touching letters…" : word;
  els.tray.classList.toggle("empty", word === "");
  els.message.textContent = game.message;
  els.message.className = `feedback ${game.messageKind}`;
  els.found.textContent =
    game.found.length === 0 ? "No words yet this round." : `Found: ${game.found.join(" · ")}`;
  els.play.disabled = game.phase !== "playing" || game.selection.length < 3;
  els.clear.disabled = game.phase !== "playing" || game.selection.length === 0;
}

/** Show or hide the how-to-play, round-end and final overlays. */
export function renderPanels(game, els) {
  els.howto.classList.toggle("hidden", game.phase !== "howto");
  els.roundEnd.classList.toggle("hidden", game.phase !== "roundEnd");
  els.final.classList.toggle("hidden", game.phase !== "victory" && game.phase !== "gameOver");
  if (game.phase === "roundEnd") {
    els.roundEndTitle.textContent = `Round ${game.round} cleared!`;
    els.roundEndStats.textContent =
      `Words played: ${game.wordsThisRound} · Ice thawed: ${game.thawedThisRound} · Score: ${game.score}`;
  }
  if (game.phase === "victory" || game.phase === "gameOver") {
    els.finalTitle.textContent =
      game.phase === "victory" ? "You thawed every word!" : "The ice won this time.";
    els.finalStats.textContent =
      game.phase === "victory"
        ? `Final score: ${game.score} · All 3 rounds cleared. Play again to beat it!`
        : `Score: ${game.score} · Round ${game.round} · ${game.message}`;
  }
}

/** Draw everything: board, numbers, panels. */
export function renderAll(game, els, onTile) {
  renderBoard(game, els.grid, onTile);
  renderHud(game, els);
  renderPanels(game, els);
}
