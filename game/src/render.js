// Loomwords rendering: the board, the thread lines, the HUD, the tapestry bar
// and the end screen — plain DOM, no library, so the screenshots show exactly
// what a player sees.
import { GOAL_WORDS, bestWord, currentWord, starsFor, weaveBlockReason } from './game.js';
import { SIZE, cellPos } from './board.js';
import { WORDS } from './words.js';

/** Scrabble-style point printed small on each tile, for flavour. */
const LETTER_POINTS = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

const $ = (id) => document.getElementById(id);

/** Build the 25 tile buttons for a fresh board. `onPick` fires with the cell index. */
export function buildBoard(game, onPick) {
  const board = $('board');
  board.innerHTML = '';
  game.letters.forEach((letter, index) => {
    const tile = document.createElement('button');
    tile.className = 'tile';
    tile.type = 'button';
    tile.dataset.index = String(index);
    tile.textContent = letter;
    const sub = document.createElement('span');
    sub.className = 'sub';
    sub.textContent = String(LETTER_POINTS[letter] ?? 1);
    tile.appendChild(sub);
    tile.addEventListener('click', () => onPick(index));
    board.appendChild(tile);
  });
  drawThread(game);
}

/** Centre of a tile in board-zone coordinates (the SVG overlays the board). */
function tileCentre(index) {
  const tile = document.querySelector(`.tile[data-index="${index}"]`);
  const zone = document.querySelector('.board-zone');
  const board = $('board');
  if (!tile || !zone || !board) return { x: 0, y: 0 };
  const t = tile.getBoundingClientRect();
  const z = zone.getBoundingClientRect();
  const b = board.getBoundingClientRect();
  void b;
  return { x: t.left - z.left + t.width / 2, y: t.top - z.top + t.height / 2 };
}

/** Draw the thread: a gold line through the current selection, coloured lines for woven words. */
export function drawThread(game) {
  const svg = $('thread-svg');
  if (!svg) return;
  const zone = document.querySelector('.board-zone');
  if (!zone) return;
  const rect = zone.getBoundingClientRect();
  svg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
  svg.innerHTML = '';
  const line = (path, color, width, dash) => {
    if (path.length < 2) return;
    const pts = path.map(tileCentre);
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    el.setAttribute('points', pts.map((p) => `${p.x},${p.y}`).join(' '));
    el.setAttribute('fill', 'none');
    el.setAttribute('stroke', color);
    el.setAttribute('stroke-width', String(width));
    el.setAttribute('stroke-linecap', 'round');
    el.setAttribute('stroke-linejoin', 'round');
    if (dash) el.setAttribute('stroke-dasharray', dash);
    el.setAttribute('opacity', '0.85');
    svg.appendChild(el);
  };
  for (const w of game.woven) line(w.path, w.color, 4, '2 6');
  line(game.selected, '#f2b544', 6);
  if (game.selected.length === 1) {
    const c = tileCentre(game.selected[0]);
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('cx', String(c.x));
    dot.setAttribute('cy', String(c.y));
    dot.setAttribute('r', '7');
    dot.setAttribute('fill', '#f2b544');
    svg.appendChild(dot);
  }
}

/** Refresh every tile's state: selected, woven dye, hint glow, thread-start hint. */
export function refreshTiles(game) {
  const tiles = document.querySelectorAll('.tile');
  tiles.forEach((tile) => {
    const index = Number(tile.dataset.index);
    tile.classList.remove('selected', 'woven', 'hint', 'last-letter');
    tile.style.background = '';
    tile.style.borderColor = '';
    const wovenHere = game.woven.find((w) => w.path.includes(index));
    if (wovenHere) {
      tile.classList.add('woven');
      tile.style.background = wovenHere.color;
      tile.style.borderColor = wovenHere.color;
    }
    if (game.selected.includes(index)) tile.classList.add('selected');
    if (game.hintPath && game.hintPath.includes(index)) tile.classList.add('hint');
    if (game.threadEnd && game.letters[index].toLowerCase() === game.threadEnd
      && !game.selected.includes(index) && !wovenHere) {
      tile.classList.add('last-letter');
    }
  });
  drawThread(game);
}

export function updateHud(game) {
  $('hud-score').textContent = String(game.score);
  $('hud-thread').textContent = game.threadEnd
    ? `…${game.threadEnd.toUpperCase()} → next word starts here`
    : '— start anywhere —';
  $('hud-woven').textContent = `${game.woven.length} / ${GOAL_WORDS} words`;
  $('hud-snips').textContent = '✂ '.repeat(game.snips) || '—';
  const strands = $('tapestry').children;
  for (let i = 0; i < strands.length; i += 1) {
    const strand = strands[i];
    const woven = game.woven[i];
    strand.classList.toggle('filled', Boolean(woven));
    strand.style.background = woven ? woven.color : '';
  }
  $('btn-snip').disabled = game.snips <= 0 || game.threadEnd === null;
  $('btn-hint').disabled = game.over;
  $('btn-weave').disabled = game.over;
}

export function buildTapestry() {
  const bar = $('tapestry');
  bar.innerHTML = '';
  for (let i = 0; i < GOAL_WORDS; i += 1) {
    const strand = document.createElement('div');
    strand.className = 'strand';
    bar.appendChild(strand);
  }
}

/** The word preview above the buttons: the spelling so far, green when it weaves. */
export function updatePreview(game) {
  const preview = $('word-preview');
  const word = currentWord(game);
  if (word === '') {
    preview.innerHTML = '<span class="placeholder">Pick letters to spell a word…</span>';
    preview.classList.remove('valid', 'invalid');
    return;
  }
  preview.textContent = word.toUpperCase();
  preview.classList.remove('valid', 'invalid');
  if (word.length >= 3) {
    preview.classList.add(weaveBlockReason(game) === '' ? 'valid' : 'invalid');
  }
}

export function updateMessage(game) {
  const el = $('message');
  el.textContent = game.message || '';
  el.className = `message${game.messageKind ? ` ${game.messageKind}` : ''}`;
}

export function updateWordList(game) {
  const list = $('woven-list');
  list.innerHTML = '';
  for (const w of game.woven) {
    const li = document.createElement('li');
    li.textContent = w.word.toUpperCase();
    const pts = document.createElement('span');
    pts.className = 'pts';
    pts.textContent = `+${w.points}`;
    li.appendChild(pts);
    if (w.chained) {
      const chain = document.createElement('span');
      chain.className = 'chain';
      chain.textContent = '⛓ chained';
      li.appendChild(chain);
    }
    list.appendChild(li);
  }
  $('no-words').style.display = game.woven.length === 0 ? '' : 'none';
  const best = bestWord(game);
  $('best-word').textContent = best
    ? `"${best.word.toUpperCase()}" — +${best.points} points`
    : '—';
}

/** One call refreshes the whole play screen after any move. */
export function refreshPlay(game) {
  refreshTiles(game);
  updateHud(game);
  updatePreview(game);
  updateMessage(game);
  updateWordList(game);
}

export function showScreen(name) {
  for (const s of ['title', 'play', 'end']) {
    $(`screen-${s}`).classList.toggle('hidden', s !== name);
  }
  window.scrollTo(0, 0);
}

/** The round-complete screen: stars, score, best word and the woven list. */
export function showEnd(game) {
  const stars = starsFor(game.score);
  $('end-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  $('end-score').textContent = String(game.score);
  $('end-words').textContent = `${game.woven.length} words woven`;
  const best = bestWord(game);
  $('end-best').textContent = best
    ? `Best word: "${best.word.toUpperCase()}" for +${best.points} points.`
    : '';
  const list = $('end-list');
  list.innerHTML = '';
  for (const w of game.woven) {
    const li = document.createElement('li');
    li.textContent = w.word.toUpperCase();
    const pts = document.createElement('span');
    pts.className = 'pts';
    pts.textContent = `+${w.points}`;
    li.appendChild(pts);
    list.appendChild(li);
  }
  showScreen('end');
}

/** Best score line on the title screen (local only, never sent anywhere). */
export function showBestLine() {
  let best = 0;
  try {
    best = Number(localStorage.getItem('loomwords-best') || 0);
  } catch {
    best = 0;
  }
  $('best-line').textContent = best > 0 ? `Your best tapestry: ${best} points` : '';
}

export function saveBest(score) {
  try {
    const prev = Number(localStorage.getItem('loomwords-best') || 0);
    if (score > prev) localStorage.setItem('loomwords-best', String(score));
  } catch {
    // Private mode: best score simply is not kept.
  }
}

export { WORDS, SIZE };
