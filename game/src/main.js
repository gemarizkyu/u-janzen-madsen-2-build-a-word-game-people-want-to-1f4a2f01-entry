// Loomwords bootstrap: wire the screens, the buttons and the keyboard, deal a
// board, and — only when the page is opened with ?shot= — stage a screenshot
// scene and raise window.__shotReady for the capture script.
import { createGame, selectCell, clearSelection, weave, snipThread, hint } from './game.js';
import {
  buildBoard, buildTapestry, refreshPlay, showEnd, showScreen, showBestLine, saveBest,
} from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isFinite(seedParam) ? seedParam : (Date.now() % 2147483647);
const shot = params.get('shot') ?? '';

let game = createGame(seed);

function startRound(nextSeed) {
  game = createGame(nextSeed);
  buildBoard(game, onPick);
  buildTapestry();
  refreshPlay(game);
  showScreen('play');
}

function onPick(index) {
  if (game.over) return;
  if (selectCell(game, index)) refreshPlay(game);
}

function finishIfOver() {
  if (game.over) {
    saveBest(game.score);
    showEnd(game);
  }
}

document.getElementById('btn-play').addEventListener('click', () => startRound(seed));
document.getElementById('btn-again').addEventListener('click', () => startRound((Math.random() * 2147483647) | 0));
document.getElementById('btn-title').addEventListener('click', () => {
  showBestLine();
  showScreen('title');
});
document.getElementById('btn-weave').addEventListener('click', () => {
  weave(game);
  refreshPlay(game);
  finishIfOver();
});
document.getElementById('btn-clear').addEventListener('click', () => {
  clearSelection(game);
  game.message = '';
  game.messageKind = '';
  refreshPlay(game);
});
document.getElementById('btn-hint').addEventListener('click', () => {
  hint(game);
  refreshPlay(game);
});
document.getElementById('btn-snip').addEventListener('click', () => {
  snipThread(game);
  refreshPlay(game);
});
document.getElementById('btn-new').addEventListener('click', () => startRound((Math.random() * 2147483647) | 0));
document.getElementById('btn-how').addEventListener('click', () => {
  document.getElementById('overlay-how').classList.remove('hidden');
});
document.getElementById('btn-close-how').addEventListener('click', () => {
  document.getElementById('overlay-how').classList.add('hidden');
});
document.addEventListener('keydown', (event) => {
  if (document.getElementById('screen-play').classList.contains('hidden')) return;
  if (event.key === 'Enter') {
    weave(game);
    refreshPlay(game);
    finishIfOver();
  } else if (event.key === 'Escape') {
    clearSelection(game);
    game.message = '';
    game.messageKind = '';
    refreshPlay(game);
  } else if (event.key === 'h' || event.key === 'H') {
    hint(game);
    refreshPlay(game);
  } else if (event.key === 's' || event.key === 'S') {
    snipThread(game);
    refreshPlay(game);
  }
});
window.addEventListener('resize', () => {
  if (!document.getElementById('screen-play').classList.contains('hidden')) refreshPlay(game);
});

// First paint: the board is dealt so the title screen sits over a real game.
buildBoard(game, onPick);
buildTapestry();
refreshPlay(game);
showBestLine();
showScreen('title');

if (shot) {
  const screen = stageShot(shot, game);
  if (screen === 'end') {
    refreshPlay(game);
    saveBest(game.score);
    showEnd(game);
  } else if (screen === 'play') {
    refreshPlay(game);
    showScreen('play');
  } else {
    showScreen('title');
  }
  // Let the layout settle (thread SVG measures tiles), then signal the capture.
  requestAnimationFrame(() => {
    refreshPlay(game);
    window.__shotReady = true;
  });
}
