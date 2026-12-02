// Loomwords rules: weave words on the board; every word after the first must
// start with the last letter of the word before it — the thread. Weave 8 words
// to finish the tapestry. Snips cut the thread (2 a round); hints cost points.
import { findWords, generateBoard, neighbours } from './board.js';
import { MAX_WORD, MIN_WORD, WORDS } from './words.js';

export const GOAL_WORDS = 8;
export const START_SNIPS = 2;
export const HINT_COST = 15;
export const CHAIN_BONUS = 25;
export const LONG_BONUS = 20;
export const LONG_AT = 6;

/** One colour of thread per woven word, cycling. */
export const THREAD_COLORS = ['#e2607f', '#39b8a6', '#f2b544', '#9a7fe0', '#7fc96b', '#e08a3c'];

/** Points for a word: length pays, a chain pays, a long word pays extra. */
export function scoreWord(word, chained) {
  let points = 10 + (word.length - MIN_WORD) * 15;
  if (chained) points += CHAIN_BONUS;
  if (word.length >= LONG_AT) points += LONG_BONUS;
  return points;
}

/** Stars for a finished round, by score. */
export function starsFor(score) {
  if (score >= 500) return 3;
  if (score >= 300) return 2;
  return 1;
}

export function createGame(seed) {
  const deal = generateBoard(seed);
  return {
    seed,
    letters: deal.letters,
    score: 0,
    woven: [], // { word, path, points, chained, color }
    selected: [],
    snips: START_SNIPS,
    threadEnd: null, // last letter the next word must start with, or null
    over: false,
    hintPath: null,
    message: '',
    messageKind: '',
  };
}

/** The word spelled by the current selection, or ''. */
export function currentWord(game) {
  return game.selected.map((i) => game.letters[i]).join('');
}

/** Can cell `index` join the current selection? Adjacent to the last picked tile. */
export function canSelect(game, index) {
  if (game.over || game.selected.includes(index)) return false;
  if (game.selected.length === 0) return true;
  return neighbours(game.selected[game.selected.length - 1], index);
}

/** Pick a tile (tapping the last picked tile unpicks it). Returns true when it changed. */
export function selectCell(game, index) {
  if (game.over) return false;
  if (game.selected.length > 0 && game.selected[game.selected.length - 1] === index) {
    game.selected.pop();
    return true;
  }
  if (!canSelect(game, index)) return false;
  game.selected.push(index);
  return true;
}

export function clearSelection(game) {
  game.selected = [];
  game.hintPath = null;
}

/** Why the current selection cannot be woven, or '' when it can. */
export function weaveBlockReason(game) {
  const word = currentWord(game);
  if (word.length < MIN_WORD) return `Too short — words need ${MIN_WORD}+ letters.`;
  if (word.length > MAX_WORD) return 'Too long.';
  if (!WORDS.has(word.toLowerCase())) return `"${word.toUpperCase()}" is not in the loom's word list.`;
  if (game.woven.some((w) => w.word === word.toLowerCase())) return `"${word.toUpperCase()}" is already woven.`;
  if (game.threadEnd && word[0].toLowerCase() !== game.threadEnd) {
    return `The thread ends in "${game.threadEnd.toUpperCase()}" — start with that letter, or snip the thread.`;
  }
  return '';
}

/** Weave the selected word. Returns { ok, points } and updates the game. */
export function weave(game) {
  const reason = weaveBlockReason(game);
  if (reason) {
    game.message = reason;
    game.messageKind = 'bad';
    return { ok: false, points: 0 };
  }
  const word = currentWord(game).toLowerCase();
  const chained = game.threadEnd !== null;
  const points = scoreWord(word, chained);
  const color = THREAD_COLORS[game.woven.length % THREAD_COLORS.length];
  game.woven.push({ word, path: [...game.selected], points, chained, color });
  game.score += points;
  game.threadEnd = word[word.length - 1];
  game.selected = [];
  game.hintPath = null;
  game.message = chained
    ? `+${points} — "${word.toUpperCase()}" keeps the chain going!`
    : `+${points} — "${word.toUpperCase()}" woven! Next word starts with "${game.threadEnd.toUpperCase()}".`;
  game.messageKind = 'good';
  if (game.woven.length >= GOAL_WORDS) game.over = true;
  return { ok: true, points };
}

/** Cut the thread: the next word may start anywhere. Returns false when no snips are left. */
export function snipThread(game) {
  if (game.snips <= 0 || game.threadEnd === null || game.over) return false;
  game.snips -= 1;
  game.threadEnd = null;
  game.selected = [];
  game.hintPath = null;
  game.message = '✂ Thread snipped — start your next word anywhere.';
  game.messageKind = 'good';
  return true;
}

/**
 * A hint: the best chain-legal word the board still holds, not yet woven.
 * Costs HINT_COST points and highlights its path. Returns the word or null.
 */
export function hint(game) {
  if (game.over) return null;
  const candidates = findWords(game.letters).filter(
    (c) => !game.woven.some((w) => w.word === c.word)
      && (!game.threadEnd || c.word[0] === game.threadEnd),
  );
  if (candidates.length === 0) {
    game.message = 'No word left on this board from here — snip or start a new board.';
    game.messageKind = 'bad';
    return null;
  }
  const best = candidates[0];
  game.hintPath = best.path;
  game.score = Math.max(0, game.score - HINT_COST);
  game.message = `Hint (−${HINT_COST}): try "${best.word.toUpperCase()}".`;
  game.messageKind = 'good';
  return best.word;
}

/** Best woven word so far, or null. */
export function bestWord(game) {
  if (game.woven.length === 0) return null;
  return game.woven.reduce((a, b) => (b.points > a.points ? b : a));
}
