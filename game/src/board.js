// Loomwords board: a 5x5 grid of letters, seeded, with a solver that finds
// every word the board holds. A board is only dealt when the solver finds
// enough words on it, so a round never starts on a dead board.
import { drawLetter, makeRng, shuffle } from './random.js';
import { WORDS } from './words.js';

export const SIZE = 5;
export const CELLS = SIZE * SIZE;

/** Row and column of a cell index. */
export function cellPos(index) {
  return { row: Math.floor(index / SIZE), col: index % SIZE };
}

/** True when two cells touch (sideways, up/down or diagonal) without being the same cell. */
export function neighbours(a, b) {
  const pa = cellPos(a);
  const pb = cellPos(b);
  return a !== b && Math.abs(pa.row - pb.row) <= 1 && Math.abs(pa.col - pb.col) <= 1;
}

/** All cells adjacent to `index` (up to 8). */
export function neighbourCells(index) {
  const out = [];
  for (let i = 0; i < CELLS; i += 1) if (neighbours(index, i)) out.push(i);
  return out;
}

/**
 * Lay `word` along a random walk of free cells starting at `start`, using `rng`.
 * Returns the path, or null when the walk gets stuck.
 */
function plantWord(word, board, used, start, rng) {
  const path = [start];
  const taken = new Set(used);
  taken.add(start);
  let at = start;
  for (let step = 1; step < word.length; step += 1) {
    const options = shuffle(rng, neighbourCells(at)).filter((c) => !taken.has(c));
    if (options.length === 0) return null;
    at = options[0];
    path.push(at);
    taken.add(at);
  }
  for (let step = 0; step < word.length; step += 1) board[path[step]] = word[step].toUpperCase();
  return path;
}

/**
 * Deal a board from `seed`: plant two or three real words on it, fill the rest
 * from the letter bag, and keep the deal only when the solver finds at least
 * 14 words of 3+ letters on it. Retries with derived seeds, so a seed always
 * deals the same board.
 */
export function generateBoard(seed) {
  const wordList = [...WORDS].filter((w) => w.length >= 4 && w.length <= 6);
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const rng = makeRng(seed * 1000 + attempt * 7919 + 13);
    const board = new Array(CELLS).fill('');
    const used = new Set();
    const planted = shuffle(rng, wordList).slice(0, 3);
    for (const word of planted) {
      const starts = shuffle(rng, [...Array(CELLS).keys()].filter((c) => !used.has(c)));
      for (const start of starts) {
        const path = plantWord(word, board, used, start, rng);
        if (path) {
          for (const c of path) used.add(c);
          break;
        }
      }
    }
    for (let i = 0; i < CELLS; i += 1) if (board[i] === '') board[i] = drawLetter(rng);
    const found = findWords(board);
    if (found.length >= 14) return { letters: board, seed, attempt };
  }
  // Fallback (practically unreachable): a plain bag draw.
  const rng = makeRng(seed + 1);
  return { letters: Array.from({ length: CELLS }, () => drawLetter(rng)), seed, attempt: -1 };
}

/**
 * Every word the board holds: depth-first search over all paths up to 7 letters,
 * scored longest-and-best first. Each result is { word, path }.
 */
export function findWords(letters, maxLen = 7) {
  const results = [];
  const seen = new Set();
  const stack = [];
  function dfs(index, word) {
    const next = word + letters[index].toLowerCase();
    if (next.length >= 3 && WORDS.has(next) && !seen.has(next)) {
      seen.add(next);
      results.push({ word: next, path: [...stack, index] });
    }
    if (next.length >= maxLen) return;
    stack.push(index);
    for (const nb of neighbourCells(index)) {
      if (!stack.includes(nb)) dfs(nb, next);
    }
    stack.pop();
  }
  for (let i = 0; i < CELLS; i += 1) dfs(i, '');
  results.sort((a, b) => b.word.length - a.word.length || a.word.localeCompare(b.word));
  return results;
}
