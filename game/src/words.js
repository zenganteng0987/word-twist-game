// words.js — the word list for Thaw Words.
// One job: know which strings count as words, and which words can be
// planted on a fresh board so every round always has a playable word.
// All words are plain common English, 3 to 7 letters, no proper names.

export const WORDS = new Set([
  // 3 letters
  "cat", "dog", "sun", "sea", "sky", "star", "moon", "fish", "bird", "tree",
  "rock", "fire", "wind", "rain", "snow", "ice", "hot", "cold", "big", "small",
  "red", "blue", "green", "gold", "fast", "slow", "jump", "run", "walk", "play",
  "fun", "joy", "love", "hope", "kind", "good", "bad", "new", "old", "top",
  "box", "cup", "hat", "key", "map", "pen", "car", "bus", "bee", "ant",
  "egg", "pie", "jam", "tea", "milk", "rice", "corn", "bean", "cake", "soup",
  "king", "queen", "song", "tune", "bell", "drum", "book", "page", "word", "game",
  "ball", "kite", "boat", "ship", "road", "town", "farm", "hill", "lake", "pond",
  // 4 letters
  "frost", "thaw", "melt", "freeze", "chill", "winter", "summer", "spring", "autumn",
  "brave", "bright", "clever", "happy", "lucky", "magic", "music", "dance", "laugh",
  "smile", "dream", "sleep", "awake", "light", "dark", "storm", "cloud", "thunder",
  "river", "ocean", "mount", "forest", "garden", "flower", "petal", "leaf", "seed",
  "apple", "berry", "lemon", "peach", "grape", "mango", "bread", "honey", "sugar",
  "stone", "metal", "silver", "copper", "iron", "glass", "paper", "silk", "wool",
  "chair", "table", "house", "door", "window", "stairs", "bridge", "tower", "castle",
  "sword", "shield", "arrow", "crown", "jewel", "pearl", "ruby", "coin", "gold",
  "wolf", "bear", "lion", "tiger", "eagle", "shark", "whale", "snake", "frog",
  "puzzle", "riddle", "quest", "adventure", "journey", "travel", "sail", "climb",
  // 5 letters
  "frozen", "melted", "glacier", "blizzard", "snowy", "crystal", "diamond", "emerald",
  "wizard", "dragon", "phoenix", "unicorn", "pirate", "knight", "warrior", "hunter",
  "garden", "meadow", "valley", "canyon", "desert", "island", "harbor", "beach",
  "planet", "comet", "galaxy", "cosmos", "rocket", "orbit", "lunar", "solar",
  "melody", "rhythm", "harmony", "chorus", "violin", "guitar", "piano", "trumpet",
  "painter", "sculpt", "poetry", "story", "novel", "legend", "mythic", "heroic",
  "clever", "wisdom", "bravery", "honest", "gentle", "kindly", "joyful", "peaceful",
  "mystery", "secret", "hidden", "puzzle", "enigma", "cipher", "riddle", "clue",
  "marble", "velvet", "satin", "cotton", "leather", "bronze", "marble", "granite",
  // 6 letters
  "thawed", "melted", "frozen", "winter", "spring", "summer", "autumn", "season",
  "breeze", "meadow", "prairie", "savanna", "tundra", "glacier", "avalanche",
  "lantern", "candle", "ember", "flame", "spark", "thunder", "lightning",
  "voyage", "expedition", "odyssey", "wander", "roaming", "sailing",
  "harvest", "orchard", "vineyard", "pasture", "willow", "cedar", "maple",
  "falcon", "raven", "sparrow", "dolphin", "penguin", "leopard", "cheetah",
  "emerald", "sapphire", "topaz", "amethyst", "crystal", "diamond",
  "fortune", "destiny", "journey", "passage", "gateway", "passage",
  // 7 letters
  "blizzard", "avalanche", "glaciers", "snowfall", "hailstorm",
  "adventure", "treasure", "discovery", "explorer", "wanderer",
  "starlight", "moonlight", "sunlight", "daybreak", "twilight",
  "melodies", "symphony", "orchestra", "ballads",
  "kingdoms", "castles", "villages", "gardens",
]);

// Words short enough to plant on a 6x6 board as a guaranteed playable path.
export const PLANT_WORDS = [
  "frost", "thaw", "melt", "freeze", "chill", "winter", "brave", "bright",
  "clever", "happy", "magic", "music", "dance", "dream", "light", "storm",
  "river", "ocean", "forest", "garden", "flower", "apple", "berry", "lemon",
  "stone", "silver", "glass", "paper", "chair", "house", "bridge", "tower",
  "castle", "sword", "crown", "jewel", "pearl", "wolf", "bear", "lion",
  "eagle", "shark", "whale", "snake", "puzzle", "riddle", "quest", "sail",
  "climb", "frozen", "glacier", "crystal", "diamond", "wizard", "dragon",
  "pirate", "knight", "valley", "canyon", "desert", "island", "harbor",
  "planet", "comet", "galaxy", "rocket", "melody", "rhythm", "violin",
  "guitar", "piano", "story", "novel", "legend", "wisdom", "honest",
  "gentle", "joyful", "secret", "hidden", "cipher", "marble", "velvet",
  "bronze", "breeze", "meadow", "lantern", "candle", "flame", "voyage",
  "harvest", "orchard", "willow", "cedar", "falcon", "raven", "dolphin",
  "emerald", "fortune", "destiny", "journey", "blizzard", "treasure",
];

/** True when the string is a word this game accepts (3 letters or more). */
export function isWord(text) {
  return text.length >= 3 && WORDS.has(text.toLowerCase());
}
