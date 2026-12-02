# Thaw Words

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zenganteng0987/word-twist-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zenganteng0987/word-twist-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete word game that runs in desktop Chrome with no install and no network. Spell words on a 6×6 letter board — with a twist: some letters are frozen solid, and the only way to thaw them is to play a word that touches the ice. Thaw every frozen tile before the clock runs out to clear the round. Three rounds, more ice and less time each round.

## How to play

1. Tap letters that touch each other (sideways, up and down, or diagonally) to spell a word of at least 3 letters.
2. A word you play melts every frozen tile touching one of its letters — frozen letters cannot be picked until thawed.
3. Each word scores 10 points a letter, plus 15 for every ice tile it thaws. Leftover time is a bonus when the round clears.
4. Clear all 3 rounds to win.

Controls: mouse — click letters, then Play word. Keyboard — `Enter` plays the word, `Backspace` clears the pick, `N` starts a new game.

## Run it

Serve `game/` with any static server and open `game/index.html`, or run `node serve.ts` and open http://localhost:8080.
