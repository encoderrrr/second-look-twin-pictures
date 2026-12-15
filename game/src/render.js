// render.js — draws the whole frame: twin panels, found markers,
// the remaining counter, timer, score, buttons and overlay cards.
// It reads state and never changes it.

import { PANEL, SCENES, VIEW } from './config.js';
import { paintHarbour } from './art/harbour.js';
import { paintGlasshouse } from './art/glasshouse.js';
import { paintWorkshop } from './art/workshop.js';
import { paintMarket } from './art/market.js';

const PAINTERS = {
  harbour: paintHarbour,
  glasshouse: paintGlasshouse,
  workshop: paintWorkshop,
  market: paintMarket,
};

const INK = '#f4ead2';
const DIM = '#b9c2d8';
const GOLD = '#ffd968';
const GREEN = '#57d977';
const RED = '#ff6b5c';

export function layoutButtons(state) {
  if (state.screen === 'menu') {
    const buttons = [{ id: 'start', x: 490, y: 566, w: 300, h: 54, text: 'START THE HUNT' }];
    SCENES.forEach((scene, i) => {
      buttons.push({
        id: `scene-${i}`, x: 196 + i * 228, y: 428, w: 208, h: 104,
        text: scene.title, sceneIndex: i,
      });
    });
    return buttons;
  }
  if (state.screen === 'complete' || state.screen === 'final') {
    return [
      { id: 'next', x: 490, y: 500, w: 300, h: 54, text: state.screen === 'final' ? 'PLAY AGAIN' : 'NEXT SCENE' },
      { id: 'menu', x: 560, y: 566, w: 160, h: 40, text: 'MENU' },
    ];
  }
  if (state.screen === 'timeup') {
    return [
      { id: 'retry', x: 490, y: 500, w: 300, h: 54, text: 'TRY THIS SCENE AGAIN' },
      { id: 'menu', x: 560, y: 566, w: 160, h: 40, text: 'MENU' },
    ];
  }
  return [
    { id: 'hint', x: 24, y: 632, w: 168, h: 48, text: `HINT  (H)  x${state.hintsLeft}` },
    { id: 'pause', x: 204, y: 632, w: 132, h: 48, text: state.paused ? 'RESUME' : 'PAUSE  (P)' },
    { id: 'sound', x: 348, y: 632, w: 132, h: 48, text: state.muted ? 'SOUND OFF' : 'SOUND ON' },
    { id: 'menu', x: 492, y: 632, w: 112, h: 48, text: 'MENU' },
  ];
}

export function drawFrame(c, state, now) {
  paintBackdrop(c);
  drawTwinPanels(c, state, now);
  drawHud(c, state, now);
  drawBottomBar(c, state, now);
  if (state.screen === 'menu') drawMenuCard(c, state);
  if (state.screen === 'complete') drawCompleteCard(c, state);
  if (state.screen === 'final') drawFinalCard(c, state);
  if (state.screen === 'timeup') drawTimeUpCard(c, state);
  if (state.paused && state.screen === 'play') drawPausedCard(c);
}

function paintBackdrop(c) {
  const g = c.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#1b2742');
  g.addColorStop(1, '#111827');
  c.fillStyle = g;
  c.fillRect(0, 0, VIEW.w, VIEW.h);
  c.fillStyle = 'rgba(255,217,104,0.05)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % VIEW.w;
    const y = (i * 97) % VIEW.h;
    c.beginPath();
    c.arc(x, y, 1.6, 0, Math.PI * 2);
    c.fill();
  }
}

function drawTwinPanels(c, state, now) {
  const scene = SCENES[state.sceneIndex];
  const painter = PAINTERS[scene.id];
  const altered = new Set(scene.spots.map((spot) => spot.id));
  drawPanel(c, PANEL.leftX, (ctx) => painter(ctx, () => false, state.sceneTime));
  drawPanel(c, PANEL.rightX, (ctx) => painter(ctx, (id) => altered.has(id), state.sceneTime));
  drawPanelLabels(c, state);
  drawMarkers(c, state, now);
  drawReticle(c, state);
}

function drawPanel(c, x, paint) {
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.5)';
  c.shadowBlur = 18;
  c.shadowOffsetY = 6;
  roundRectPath(c, x - 5, PANEL.y - 5, PANEL.w + 10, PANEL.h + 10, 14);
  c.fillStyle = '#e8dcc0';
  c.fill();
  c.restore();
  c.save();
  roundRectPath(c, x, PANEL.y, PANEL.w, PANEL.h, 9);
  c.clip();
  c.translate(x, PANEL.y);
  paint(c);
  c.restore();
}

function drawPanelLabels(c, state) {
  chip(c, PANEL.leftX + 14, PANEL.y + 12, 'ORIGINAL');
  chip(c, PANEL.rightX + 14, PANEL.y + 12, 'THE TWIN');
  void state;
}

function chip(c, x, y, text) {
  c.font = 'bold 15px Georgia, serif';
  const w = c.measureText(text).width + 26;
  roundRectPath(c, x, y, w, 28, 14);
  c.fillStyle = 'rgba(17,24,39,0.72)';
  c.fill();
  c.fillStyle = INK;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, x + w / 2, y + 15);
}

function drawMarkers(c, state, now) {
  const scene = SCENES[state.sceneIndex];
  for (const spot of scene.spots) {
    const found = state.found.has(spot.id);
    const revealed = state.screen === 'timeup' && !found;
    const hinted = state.hintSpotId === spot.id && now < state.hintUntil;
    if (!found && !revealed && !hinted) continue;
    for (const panelX of [PANEL.leftX, PANEL.rightX]) {
      const x = panelX + spot.x;
      const y = PANEL.y + spot.y;
      if (found) foundMarker(c, x, y, spot.r, now - (state.foundAt[spot.id] || 0));
      else if (revealed) dashedRing(c, x, y, spot.r, GOLD, now);
      else dashedRing(c, x, y, spot.r + 8 + Math.sin(now * 6) * 4, GOLD, now);
    }
  }
  for (const mark of state.wrongMarks) {
    if (now > mark.until) continue;
    const panelX = mark.side === 'left' ? PANEL.leftX : PANEL.rightX;
    wrongMark(c, panelX + mark.x, PANEL.y + mark.y, mark.until - now);
  }
}

function foundMarker(c, x, y, r, age) {
  const pop = age < 0.45 ? 1 + Math.sin((age / 0.45) * Math.PI) * 0.35 : 1;
  const radius = r * pop;
  c.strokeStyle = 'rgba(10,40,20,0.55)';
  c.lineWidth = 9;
  c.beginPath(); c.arc(x, y, radius, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = GREEN;
  c.lineWidth = 5;
  c.beginPath(); c.arc(x, y, radius, 0, Math.PI * 2); c.stroke();
  // Tick badge on the ring's upper right.
  const bx = x + radius * 0.72;
  const by = y - radius * 0.72;
  c.fillStyle = GREEN;
  c.beginPath(); c.arc(bx, by, 13, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#0d2b16';
  c.lineWidth = 3.5;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(bx - 6, by);
  c.lineTo(bx - 1.5, by + 5);
  c.lineTo(bx + 7, by - 6);
  c.stroke();
}

function dashedRing(c, x, y, r, colour, now) {
  c.save();
  c.strokeStyle = colour;
  c.lineWidth = 4;
  c.setLineDash([10, 8]);
  c.lineDashOffset = -now * 26;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
  c.restore();
}

function wrongMark(c, x, y, lifeLeft) {
  const alpha = Math.min(1, lifeLeft * 2);
  c.save();
  c.globalAlpha = alpha;
  c.strokeStyle = RED;
  c.lineWidth = 6;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 14, y - 14); c.lineTo(x + 14, y + 14);
  c.moveTo(x + 14, y - 14); c.lineTo(x - 14, y + 14);
  c.stroke();
  c.restore();
}

function drawReticle(c, state) {
  if (state.screen !== 'play' || state.paused || !state.reticle.visible) return;
  const { x, y, side } = state.reticle;
  const mainX = (side === 'left' ? PANEL.leftX : PANEL.rightX) + x;
  const ghostX = (side === 'left' ? PANEL.rightX : PANEL.leftX) + x;
  reticleRing(c, ghostX, PANEL.y + y, 'rgba(244,234,210,0.45)', 2);
  reticleRing(c, mainX, PANEL.y + y, GOLD, 3);
}

function reticleRing(c, x, y, colour, width) {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.beginPath(); c.arc(x, y, 17, 0, Math.PI * 2); c.stroke();
  c.beginPath();
  c.moveTo(x - 24, y); c.lineTo(x - 10, y);
  c.moveTo(x + 10, y); c.lineTo(x + 24, y);
  c.moveTo(x, y - 24); c.lineTo(x, y - 10);
  c.moveTo(x, y + 10); c.lineTo(x, y + 24);
  c.stroke();
  c.fillStyle = colour;
  c.beginPath(); c.arc(x, y, 2.4, 0, Math.PI * 2); c.fill();
}

function drawHud(c, state, now) {
  const scene = SCENES[state.sceneIndex];
  const remaining = scene.spots.length - state.found.size;
  text(c, 'SECOND LOOK', 24, 30, 25, GOLD, 'left');
  text(c, scene.title, 24, 60, 21, INK, 'left');
  text(c, scene.subtitle, 24, 86, 15, DIM, 'left', 'normal');

  // The remaining counter: the heart of the HUD, centre stage.
  roundRectPath(c, 512, 12, 256, 88, 16);
  c.fillStyle = remaining === 0 ? '#1e4d2c' : '#26365c';
  c.fill();
  c.strokeStyle = remaining === 0 ? GREEN : GOLD;
  c.lineWidth = 2.5;
  c.stroke();
  const pulse = state.counterPulseUntil > now ? 1 + Math.sin(now * 18) * 0.05 : 1;
  c.save();
  c.translate(640, 46);
  c.scale(pulse, pulse);
  text(c, remaining === 0 ? 'ALL FOUND!' : `${remaining} LEFT`, 0, 0, 40, INK, 'center');
  c.restore();
  text(c, `${state.found.size} of ${scene.spots.length} differences found`, 640, 76, 15, DIM, 'center', 'normal');
  scene.spots.forEach((spot, i) => {
    const x = 640 + (i - (scene.spots.length - 1) / 2) * 22;
    c.fillStyle = state.found.has(spot.id) ? GREEN : 'rgba(244,234,210,0.28)';
    c.beginPath(); c.arc(x, 92, 5, 0, Math.PI * 2); c.fill();
  });

  // Timer, score and streak on the right.
  const seconds = Math.max(0, Math.ceil(state.timeLeft));
  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const urgent = state.timeLeft <= 30 && state.screen === 'play';
  text(c, clock, 1256, 32, 34, urgent && Math.sin(now * 8) > 0 ? RED : INK, 'right');
  const frac = Math.max(0, Math.min(1, state.timeLeft / scene.seconds));
  roundRectPath(c, 1016, 54, 240, 12, 6);
  c.fillStyle = 'rgba(244,234,210,0.16)';
  c.fill();
  roundRectPath(c, 1016, 54, Math.max(12, 240 * frac), 12, 6);
  c.fillStyle = urgent ? RED : '#57b8d9';
  c.fill();
  text(c, `SCORE ${state.score.toLocaleString('en-GB')}`, 1256, 86, 19, GOLD, 'right');
  if (state.streak >= 2) {
    text(c, `STREAK x${state.streak}`, 1016, 86, 17, '#ff9c5c', 'left');
  }
}

function drawBottomBar(c, state, now) {
  const buttons = layoutButtons(state).filter((b) => b.y >= 620);
  for (const button of buttons) drawButton(c, button, state);
  const message = now < state.toastUntil ? state.toast : state.standingMessage;
  text(c, message, 938, 634, 19, INK, 'center');
  text(c, 'Click either picture · arrows + Enter mark · H hint · P pause',
    938, 664, 15, DIM, 'center', 'normal');
  text(c, `Mistakes ${state.mistakes} · best streak x${Math.max(1, state.bestStreak)}`,
    938, 692, 14, DIM, 'center', 'normal');
}

function drawButton(c, button, state) {
  const hovered = state.hoverButtonId === button.id;
  const disabled = button.id === 'hint' && state.hintsLeft <= 0;
  roundRectPath(c, button.x, button.y, button.w, button.h, 12);
  c.fillStyle = disabled ? '#2a3247' : hovered ? '#3d5484' : '#2c3c63';
  c.fill();
  c.strokeStyle = disabled ? '#46506b' : GOLD;
  c.lineWidth = 1.8;
  c.stroke();
  text(c, button.text, button.x + button.w / 2, button.y + button.h / 2 + 1,
    button.h > 50 ? 21 : 16, disabled ? DIM : INK, 'center');
}

function overlayCard(c, x, y, w, h) {
  c.fillStyle = 'rgba(10,14,26,0.62)';
  c.fillRect(0, 0, VIEW.w, VIEW.h);
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.6)';
  c.shadowBlur = 30;
  roundRectPath(c, x, y, w, h, 20);
  c.fillStyle = '#1e2a47';
  c.fill();
  c.restore();
  c.strokeStyle = GOLD;
  c.lineWidth = 2.5;
  roundRectPath(c, x, y, w, h, 20);
  c.stroke();
}

function drawMenuCard(c, state) {
  overlayCard(c, 156, 108, 968, 540);
  text(c, 'SECOND LOOK', 640, 172, 58, GOLD, 'center');
  text(c, 'The Twin Pictures', 640, 216, 27, INK, 'center', 'normal');
  text(c, 'Four painted scenes, each shown twice. Seven details differ between the twins.',
    640, 262, 19, DIM, 'center', 'normal');
  text(c, 'Click a difference in either picture to ring it. Wrong guesses cost time.',
    640, 292, 19, DIM, 'center', 'normal');
  text(c, 'Hints shimmer over one unfound spot. Clear a scene to unlock the next.',
    640, 322, 19, DIM, 'center', 'normal');
  text(c, `TOTAL SCORE ${state.score.toLocaleString('en-GB')}`, 640, 366, 20, GOLD, 'center');
  for (const button of layoutButtons(state)) {
    if (button.id.startsWith('scene-')) drawSceneCard(c, button, state);
    else drawButton(c, button, state);
  }
}

function drawSceneCard(c, button, state) {
  const i = button.sceneIndex;
  const scene = SCENES[i];
  const locked = i > state.unlocked;
  roundRectPath(c, button.x, button.y, button.w, button.h, 14);
  c.fillStyle = locked ? '#232c42' : state.hoverButtonId === button.id ? '#3d5484' : '#2c3c63';
  c.fill();
  c.strokeStyle = locked ? '#46506b' : GOLD;
  c.lineWidth = 1.8;
  c.stroke();
  text(c, `SCENE ${i + 1}`, button.x + button.w / 2, button.y + 24, 14, GOLD, 'center');
  wrapTitle(c, scene.title, button.x + button.w / 2, button.y + 50, locked ? DIM : INK);
  const stars = state.stars[i] || 0;
  text(c, locked ? 'LOCKED' : '★'.repeat(stars) + '☆'.repeat(3 - stars),
    button.x + button.w / 2, button.y + 86, 17, locked ? DIM : GOLD, 'center');
}

function wrapTitle(c, title, x, y, colour) {
  const words = title.split(' ');
  if (words.length <= 2) {
    text(c, title, x, y, 17, colour, 'center');
    return;
  }
  const mid = Math.ceil(words.length / 2);
  text(c, words.slice(0, mid).join(' '), x, y - 11, 17, colour, 'center');
  text(c, words.slice(mid).join(' '), x, y + 12, 17, colour, 'center');
}

function drawCompleteCard(c, state) {
  overlayCard(c, 390, 196, 500, 420);
  const scene = SCENES[state.sceneIndex];
  text(c, 'SCENE CLEAR!', 640, 262, 42, GREEN, 'center');
  text(c, scene.title, 640, 304, 21, INK, 'center', 'normal');
  const stars = state.stars[state.sceneIndex] || 1;
  text(c, '★'.repeat(stars) + '☆'.repeat(3 - stars), 640, 352, 44, GOLD, 'center');
  text(c, `Time left ${Math.ceil(state.timeLeft)}s · time bonus +${state.lastTimeBonus}`,
    640, 400, 18, DIM, 'center', 'normal');
  text(c, `Mistakes ${state.mistakes} · hints used ${state.hintsUsed} · best streak x${Math.max(1, state.bestStreak)}`,
    640, 430, 18, DIM, 'center', 'normal');
  text(c, `SCORE ${state.score.toLocaleString('en-GB')}`, 640, 466, 24, GOLD, 'center');
  for (const button of layoutButtons(state)) drawButton(c, button, state);
}

function drawFinalCard(c, state) {
  overlayCard(c, 390, 196, 500, 420);
  text(c, 'ALL FOUR SCENES CLEAR!', 640, 262, 38, GREEN, 'center');
  text(c, 'Every twin has given up its secrets.', 640, 304, 20, INK, 'center', 'normal');
  const totalStars = state.stars.reduce((sum, n) => sum + (n || 0), 0);
  text(c, `★ ${totalStars} of 12 stars`, 640, 356, 34, GOLD, 'center');
  text(c, `FINAL SCORE ${state.score.toLocaleString('en-GB')}`, 640, 420, 28, GOLD, 'center');
  text(c, 'Play again for a cleaner, faster hunt.', 640, 458, 17, DIM, 'center', 'normal');
  for (const button of layoutButtons(state)) drawButton(c, button, state);
}

function drawTimeUpCard(c, state) {
  overlayCard(c, 390, 196, 500, 420);
  const scene = SCENES[state.sceneIndex];
  const remaining = scene.spots.length - state.found.size;
  text(c, "TIME'S UP", 640, 262, 42, RED, 'center');
  text(c, scene.title, 640, 304, 21, INK, 'center', 'normal');
  text(c, `${remaining} difference${remaining === 1 ? '' : 's'} stayed hidden —`,
    640, 356, 19, DIM, 'center', 'normal');
  text(c, 'the gold dashed rings show where they were.', 640, 384, 19, DIM, 'center', 'normal');
  text(c, `SCORE ${state.score.toLocaleString('en-GB')}`, 640, 438, 24, GOLD, 'center');
  for (const button of layoutButtons(state)) drawButton(c, button, state);
}

function drawPausedCard(c) {
  overlayCard(c, 440, 256, 400, 210);
  text(c, 'PAUSED', 640, 330, 40, GOLD, 'center');
  text(c, 'Press P or the resume button to keep hunting.', 640, 382, 17, DIM, 'center', 'normal');
}

function text(c, value, x, y, size, colour, align, weight = 'bold') {
  c.fillStyle = colour;
  c.font = `${weight} ${size}px Georgia, serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(value, x, y);
}

function roundRectPath(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
