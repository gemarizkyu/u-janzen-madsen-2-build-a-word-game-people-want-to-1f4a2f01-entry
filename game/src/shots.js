// Screenshot scenes behind ?shot=start|play|end. Each scene plays the real rules
// forward from a fresh board with a fixed seed, steered by the game's own solver:
// it picks the best chain-legal word it can weave, so every frame is what a real
// round looks like and the same seed always gives the same frame.
import { findWords } from './board.js';
import { GOAL_WORDS, snipThread, weave } from './game.js';

/** The best word the solver can weave next, following the thread. */
function nextWord(game) {
  const candidates = findWords(game.letters).filter(
    (c) => !game.woven.some((w) => w.word === c.word)
      && (!game.threadEnd || c.word[0] === game.threadEnd),
  );
  return candidates[0] ?? null;
}

/** Weave `count` words with the solver, snipping the thread when the chain stalls. Returns how many it managed. */
function playWords(game, count) {
  let woven = 0;
  for (let n = 0; n < count; n += 1) {
    let pick = nextWord(game);
    if (!pick && snipThread(game)) pick = nextWord(game);
    if (!pick) break;
    game.selected = [...pick.path];
    const result = weave(game);
    if (!result.ok) break;
    woven += 1;
  }
  game.selected = [];
  return woven;
}

/**
 * Stage the named scene on a live `game` and return the screen to show:
 * start = the title screen over a fresh board; play = mid-round with four words
 * woven and a fifth word half-picked; end = the finished tapestry.
 */
export function stageShot(name, game) {
  if (name === 'play') {
    playWords(game, 4);
    const pick = nextWord(game);
    if (pick) game.selected = pick.path.slice(0, 3);
    game.message = 'Four words woven — the thread is warm. Keep the chain going!';
    game.messageKind = 'good';
    return 'play';
  }
  if (name === 'end') {
    const woven = playWords(game, GOAL_WORDS);
    if (!woven || woven < GOAL_WORDS) {
      // A solver that stalls still shows a finished-looking round: weave what it
      // found and let the end screen tell the truth about the count.
      game.over = true;
    }
    return 'end';
  }
  return 'title';
}
