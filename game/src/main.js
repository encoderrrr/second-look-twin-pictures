// main.js — Second Look game state, input and the hunt itself.
// Click a difference in either twin to ring it on both. Wrong guesses
// cost points and seconds; hints shimmer over one unfound spot; the
// counter always says how many differences remain.

import { PANEL, SCENES, SCORING, starsFor } from './config.js';
import { drawFrame, layoutButtons } from './render.js';
import {
  setMuted, soundFind, soundWrong, soundHint, soundTick,
  soundClick, soundWin, soundLose,
} from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  screen: 'menu',
  sceneIndex: 0,
  sceneTime: 0,
  found: new Set(),
  foundAt: {},
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: SCENES[0].seconds,
  paused: false,
  muted: false,
  frozen: false,
  unlocked: 0,
  stars: [0, 0, 0, 0],
  toast: '',
  toastUntil: 0,
  standingMessage: 'Find the seven differences between the twins.',
  wrongMarks: [],
  hintSpotId: null,
  hintUntil: 0,
  counterPulseUntil: 0,
  lastTimeBonus: 0,
  lastTickSecond: -1,
  hoverButtonId: null,
  reticle: { x: PANEL.w / 2, y: PANEL.h / 2, side: 'left', visible: false },
};

let clock = 0;
let previousStamp = performance.now();

function startScene(index, options = {}) {
  const scene = SCENES[index];
  state.sceneIndex = index;
  state.screen = 'play';
  state.found = new Set();
  state.foundAt = {};
  state.streak = 0;
  state.bestStreak = 0;
  state.mistakes = 0;
  state.hintsLeft = scene.hints;
  state.hintsUsed = 0;
  state.timeLeft = scene.seconds;
  state.paused = false;
  state.wrongMarks = [];
  state.hintSpotId = null;
  state.hintUntil = 0;
  state.lastTickSecond = -1;
  if (!options.keepScore) state.score = options.score ?? state.score;
  say(`Scene ${index + 1}: ${scene.title} — seven differences hide here.`, 4);
}

function say(message, seconds = 3) {
  state.toast = message;
  state.toastUntil = clock + seconds;
}

function remainingSpots() {
  return SCENES[state.sceneIndex].spots.filter((spot) => !state.found.has(spot.id));
}

function guessAt(panelX, panelY, side) {
  if (state.screen !== 'play' || state.paused) return;
  const scene = SCENES[state.sceneIndex];
  const spot = scene.spots.find((candidate) => {
    const dx = panelX - candidate.x;
    const dy = panelY - candidate.y;
    return dx * dx + dy * dy <= candidate.r * candidate.r;
  });
  if (spot && !state.found.has(spot.id)) {
    findSpot(spot);
    return;
  }
  if (spot) {
    say('That one is already ringed — keep hunting.', 2);
    return;
  }
  registerMistake(panelX, panelY, side);
}

function findSpot(spot) {
  state.found.add(spot.id);
  state.foundAt[spot.id] = clock;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const points = SCORING.findBase + (state.streak - 1) * SCORING.streakStep;
  state.score += points;
  state.counterPulseUntil = clock + 0.5;
  if (state.hintSpotId === spot.id) state.hintSpotId = null;
  soundFind(state.streak);
  const left = remainingSpots().length;
  say(`Found: ${spot.label}  (+${points})${left ? ` — ${left} to go` : ''}`, 3.4);
  if (left === 0) completeScene();
}

function registerMistake(panelX, panelY, side) {
  state.mistakes += 1;
  state.streak = 0;
  state.score = Math.max(0, state.score - SCORING.wrongPoints);
  state.timeLeft = Math.max(0, state.timeLeft - SCORING.wrongSeconds);
  state.wrongMarks.push({ x: panelX, y: panelY, side, until: clock + 0.9 });
  soundWrong();
  say(`Not a difference — minus ${SCORING.wrongSeconds} seconds. Look again.`, 2.6);
  if (state.timeLeft <= 0) timeUp();
}

function useHint() {
  if (state.screen !== 'play' || state.paused) return;
  if (state.hintsLeft <= 0) {
    say('No hints left in this scene.', 2.4);
    return;
  }
  const candidates = remainingSpots();
  if (!candidates.length) return;
  const spot = candidates[Math.floor(Math.random() * candidates.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - SCORING.hintPoints);
  state.hintSpotId = spot.id;
  state.hintUntil = clock + 2.6;
  soundHint();
  say('A gold ring shimmers over one unfound difference…', 2.6);
}

function completeScene() {
  const bonus = Math.ceil(state.timeLeft) * SCORING.timeBonusPerSecond;
  state.lastTimeBonus = bonus;
  state.score += bonus;
  state.stars[state.sceneIndex] = Math.max(
    state.stars[state.sceneIndex],
    starsFor(state.mistakes, state.hintsUsed),
  );
  state.unlocked = Math.max(state.unlocked, Math.min(SCENES.length - 1, state.sceneIndex + 1));
  state.screen = state.sceneIndex === SCENES.length - 1 ? 'final' : 'complete';
  soundWin();
}

function timeUp() {
  state.screen = 'timeup';
  state.hintSpotId = null;
  soundLose();
}

function pressButton(id) {
  soundClick();
  if (id === 'start') startScene(0, { score: 0 });
  else if (id.startsWith('scene-')) {
    const index = Number(id.slice('scene-'.length));
    if (index <= state.unlocked) startScene(index, { score: index === 0 ? 0 : state.score });
    else say('Clear the earlier scene to unlock this one.', 2.4);
  } else if (id === 'next') {
    if (state.screen === 'final') startScene(0, { score: 0 });
    else startScene(state.sceneIndex + 1);
  } else if (id === 'retry') startScene(state.sceneIndex);
  else if (id === 'menu') state.screen = 'menu';
  else if (id === 'hint') useHint();
  else if (id === 'pause') togglePause();
  else if (id === 'sound') toggleSound();
}

function togglePause() {
  if (state.screen !== 'play') return;
  state.paused = !state.paused;
}

function toggleSound() {
  state.muted = !state.muted;
  setMuted(state.muted);
  say(state.muted ? 'Sound off.' : 'Sound on.', 1.6);
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function panelAt(point) {
  if (point.y < PANEL.y || point.y > PANEL.y + PANEL.h) return null;
  if (point.x >= PANEL.leftX && point.x <= PANEL.leftX + PANEL.w) {
    return { side: 'left', x: point.x - PANEL.leftX, y: point.y - PANEL.y };
  }
  if (point.x >= PANEL.rightX && point.x <= PANEL.rightX + PANEL.w) {
    return { side: 'right', x: point.x - PANEL.rightX, y: point.y - PANEL.y };
  }
  return null;
}

function buttonAt(point) {
  return layoutButtons(state).find((button) =>
    point.x >= button.x && point.x <= button.x + button.w &&
    point.y >= button.y && point.y <= button.y + button.h);
}

canvas.addEventListener('pointermove', (event) => {
  const point = canvasPoint(event);
  const button = buttonAt(point);
  state.hoverButtonId = button ? button.id : null;
  const panel = panelAt(point);
  if (panel && state.screen === 'play') {
    state.reticle = { x: panel.x, y: panel.y, side: panel.side, visible: true };
  }
});

canvas.addEventListener('pointerdown', (event) => {
  const point = canvasPoint(event);
  const button = buttonAt(point);
  if (button && (state.screen !== 'play' || button.y >= 620)) {
    pressButton(button.id);
    return;
  }
  const panel = panelAt(point);
  if (panel) guessAt(panel.x, panel.y, panel.side);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') toggleSound();
  else if (key === 'p' || key === 'escape') togglePause();
  else if (key === 'h') useHint();
  else if (key === 'r' && state.screen === 'play') startScene(state.sceneIndex);
  else if (key === 'enter' && state.screen === 'menu') startScene(0, { score: 0 });
  else if (key === 'enter' && (state.screen === 'complete' || state.screen === 'final')) pressButton('next');
  else if (key === 'enter' && state.screen === 'timeup') pressButton('retry');
  else if (['1', '2', '3', '4'].includes(key) && state.screen === 'menu') {
    pressButton(`scene-${Number(key) - 1}`);
  } else if (state.screen === 'play' && !state.paused) {
    moveReticleWithKey(event);
  }
});

function moveReticleWithKey(event) {
  const step = event.shiftKey ? 42 : 16;
  const reticle = state.reticle;
  reticle.visible = true;
  if (event.key === 'ArrowLeft') reticle.x = Math.max(0, reticle.x - step);
  else if (event.key === 'ArrowRight') reticle.x = Math.min(PANEL.w, reticle.x + step);
  else if (event.key === 'ArrowUp') reticle.y = Math.max(0, reticle.y - step);
  else if (event.key === 'ArrowDown') reticle.y = Math.min(PANEL.h, reticle.y + step);
  else if (event.key === 'Tab') {
    reticle.side = reticle.side === 'left' ? 'right' : 'left';
  } else if (event.key === ' ' || event.key === 'Enter') {
    guessAt(reticle.x, reticle.y, reticle.side);
  } else return;
  event.preventDefault();
}

function tick(stamp) {
  const dt = Math.min(0.05, (stamp - previousStamp) / 1000);
  previousStamp = stamp;
  if (!state.frozen) {
    clock += dt;
    if (state.screen === 'play' && !state.paused) {
      state.sceneTime += dt;
      state.timeLeft = Math.max(0, state.timeLeft - dt);
      const whole = Math.ceil(state.timeLeft);
      if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
        state.lastTickSecond = whole;
        soundTick();
      }
      if (state.timeLeft <= 0) timeUp();
    } else if (state.screen === 'menu') {
      state.sceneTime += dt;
    }
  }
  drawFrame(ctx, state, state.frozen ? 2.4 : clock);
  requestAnimationFrame(tick);
}

const shotName = new URLSearchParams(window.location.search).get('shot');
if (shotName) applyShot(state, shotName, startScene);

// A small handle for the headless playtest driver.
window.__secondLook = { state, startScene, guessAt, useHint, pressButton };

requestAnimationFrame(tick);
