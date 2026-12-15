// shots.js — frozen scenes for the entry screenshots (?shot=name).
// Each one is a real mid-hunt moment: some differences already ringed
// on both pictures, several still unfound, the counter showing how
// many remain. The clock and animations hold still for the camera.

const SHOT_SETUPS = {
  harbour: {
    sceneIndex: 0,
    foundIds: ['sail-star', 'buoy-stripes', 'third-gull'],
    timeLeft: 128,
    score: 1450,
    streak: 3,
    bestStreak: 3,
    mistakes: 1,
    hintsLeft: 2,
    hintsUsed: 1,
    toast: 'Found: a third gull joined the sky',
    reticle: { x: 452, y: 300, side: 'right', visible: true },
  },
  glasshouse: {
    sceneIndex: 1,
    foundIds: ['rose-colour', 'watering-can'],
    timeLeft: 104,
    score: 2680,
    streak: 2,
    bestStreak: 4,
    mistakes: 2,
    hintsLeft: 2,
    hintsUsed: 1,
    toast: 'Found: the watering can changed colour',
    hintSpotId: 'butterfly',
    reticle: { x: 298, y: 240, side: 'left', visible: true },
  },
  workshop: {
    sceneIndex: 2,
    foundIds: ['clock-hands', 'brass-gear', 'book-spines', 'window-moon'],
    timeLeft: 71,
    score: 4120,
    streak: 4,
    bestStreak: 4,
    mistakes: 1,
    hintsLeft: 1,
    hintsUsed: 2,
    toast: 'Found: the moon slid across the window',
    reticle: { x: 404, y: 330, side: 'right', visible: true },
  },
  market: {
    sceneIndex: 3,
    foundIds: ['round-lantern', 'awning-stripes'],
    timeLeft: 96,
    score: 5390,
    streak: 2,
    bestStreak: 5,
    mistakes: 3,
    hintsLeft: 1,
    hintsUsed: 1,
    toast: 'Found: the awning stripes changed colour',
    hintSpotId: 'orange-pile',
    reticle: { x: 452, y: 360, side: 'left', visible: true },
  },
};

export function applyShot(state, name, startScene) {
  const setup = SHOT_SETUPS[name];
  if (!setup) return false;
  startScene(setup.sceneIndex, { keepScore: true });
  state.frozen = true;
  state.screen = 'play';
  state.found = new Set(setup.foundIds);
  state.foundAt = {};
  for (const id of setup.foundIds) state.foundAt[id] = -10;
  state.timeLeft = setup.timeLeft;
  state.score = setup.score;
  state.streak = setup.streak;
  state.bestStreak = setup.bestStreak;
  state.mistakes = setup.mistakes;
  state.hintsLeft = setup.hintsLeft;
  state.hintsUsed = setup.hintsUsed;
  state.toast = setup.toast;
  state.toastUntil = Number.POSITIVE_INFINITY;
  state.hintSpotId = setup.hintSpotId || null;
  state.hintUntil = setup.hintSpotId ? Number.POSITIVE_INFINITY : 0;
  state.reticle = { ...setup.reticle };
  state.sceneTime = 2.4;
  state.unlocked = 3;
  return true;
}
