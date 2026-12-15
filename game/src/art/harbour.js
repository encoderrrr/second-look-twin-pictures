// harbour.js — Scene 1, Harbour at Dawn.
// Paints one panel; alt(id) says which details this copy changes.

import {
  skyGradient, disc, box, roundBox, poly, strokeLine, ellipse,
  cloud, star, gull, catSilhouette, glow,
} from './brush.js';

export function paintHarbour(c, alt, t) {
  skyGradient(c, '#7fb2d9', '#f6c98b', '#f9e3b8');
  glow(c, 452, 96, 120, 'rgba(255,214,140,0.75)');
  disc(c, 452, 96, 34, '#ffdf9e');
  disc(c, 452, 96, 27, '#ffeec2');
  cloud(c, 120, 66, 1, 'rgba(255,244,224,0.9)');
  cloud(c, 300, 44, 0.75, 'rgba(255,244,224,0.8)');
  cloud(c, 540, 150, 0.65, 'rgba(255,238,214,0.75)');
  gull(c, 250, 104, 1, '#33506b');
  gull(c, 300, 128, 0.8, '#33506b');
  if (alt('third-gull')) gull(c, 356, 84, 1.05, '#27435e');

  // Far headland and the row of harbour cottages.
  poly(c, [[0, 300], [90, 238], [210, 262], [300, 300]], '#5d7d8c');
  cottage(c, 34, 196, '#f3e2c2', '#b4552d');
  cottage(c, 128, 214, '#e8d7ef', '#6b4e8e');
  // The lit cottage window is one of the seven.
  roundBox(c, 84, 240, 24, 24, 3, alt('lit-window') ? '#4a5a6b' : '#ffd968');
  strokeLine(c, 96, 240, 96, 264, '#7a5a38', 2);
  strokeLine(c, 84, 252, 108, 252, '#7a5a38', 2);

  paintLighthouse(c, alt);
  paintSea(c, t);
  paintSailboat(c, alt, t);
  paintFishingBoat(c, t);
  paintBuoy(c, alt, t);
  paintPier(c, alt);
}

function cottage(c, x, y, wall, roof) {
  box(c, x, y, 74, 62, wall);
  poly(c, [[x - 8, y], [x + 37, y - 34], [x + 82, y]], roof);
  box(c, x + 30, y + 28, 16, 34, '#6b4a2f');
  roundBox(c, x + 8, y + 12, 15, 15, 2, '#bfe0ea');
  roundBox(c, x + 52, y + 12, 15, 15, 2, '#bfe0ea');
  box(c, x + 54, y - 30, 10, 20, '#9a8a7a');
}

function paintLighthouse(c, alt) {
  poly(c, [[478, 330], [492, 150], [524, 150], [538, 330]], '#f7f2e6');
  // The broad middle band: red in one picture, teal in its twin.
  poly(c, [[486, 238], [490, 182], [526, 182], [530, 238]],
    alt('lighthouse-band') ? '#1f8a8a' : '#c8432b');
  poly(c, [[482, 330], [486, 282], [530, 282], [534, 330]], '#c8432b');
  box(c, 484, 138, 48, 14, '#33475c');
  roundBox(c, 494, 112, 28, 28, 3, '#ffd968');
  glow(c, 508, 126, 46, 'rgba(255,217,104,0.65)');
  poly(c, [[488, 112], [508, 88], [528, 112]], '#33475c');
  roundBox(c, 500, 300, 16, 30, 6, '#33475c');
  poly(c, [[452, 348], [486, 322], [540, 322], [572, 348], [560, 366], [466, 366]], '#6d7c84');
}

function paintSea(c, t) {
  const g = c.createLinearGradient(0, 318, 0, 486);
  g.addColorStop(0, '#3f8fae');
  g.addColorStop(1, '#1d5f7d');
  c.fillStyle = g;
  c.fillRect(0, 318, 596, 168);
  // Sun path and drifting wave strokes (frozen by t in screenshots).
  for (let i = 0; i < 26; i++) {
    const y = 332 + i * 6;
    const w = 26 + ((i * 37) % 40);
    const x = 452 - w / 2 + Math.sin(t * 0.8 + i) * 8;
    ellipse(c, x, y, w / 2, 2, 'rgba(255,223,158,0.5)');
  }
  c.strokeStyle = 'rgba(220,242,248,0.55)';
  c.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    const x = (i * 83 + Math.sin(t + i * 2) * 6 + 596) % 596;
    const y = 336 + ((i * 29) % 130);
    c.beginPath();
    c.arc(x, y, 12, Math.PI * 1.1, Math.PI * 1.7);
    c.stroke();
  }
}

function paintSailboat(c, alt, t) {
  const bob = Math.sin(t * 1.4) * 3;
  strokeLine(c, 212, 168 + bob, 212, 318 + bob, '#5a4030', 5);
  poly(c, [[218, 178 + bob], [218, 306 + bob], [292, 306 + bob]], '#fdf6e3');
  poly(c, [[206, 196 + bob], [206, 306 + bob], [146, 306 + bob]], '#f2d492');
  // Sail emblem: a gold star in one picture, a crescent in the twin.
  if (alt('sail-star')) {
    disc(c, 240, 244 + bob, 17, '#31577f');
    disc(c, 248, 238 + bob, 14, '#fdf6e3');
  } else {
    star(c, 240, 244 + bob, 19, '#d98a2b');
  }
  poly(c, [[206, 168 + bob], [238, 176 + bob], [206, 186 + bob]], '#c8432b');
  poly(c, [[132, 318 + bob], [300, 318 + bob], [272, 348 + bob], [158, 348 + bob]], '#8a4b2a');
  box(c, 132, 312 + bob, 168, 8, '#6b3820');
  ellipse(c, 216, 356 + bob, 74, 6, 'rgba(255,255,255,0.35)');
}

function paintFishingBoat(c, t) {
  const bob = Math.cos(t * 1.1) * 2.5;
  poly(c, [[330, 344 + bob], [446, 344 + bob], [424, 372 + bob], [350, 372 + bob]], '#2e6b6b');
  box(c, 330, 338 + bob, 116, 8, '#215050');
  roundBox(c, 366, 306 + bob, 44, 34, 4, '#f3e2c2');
  roundBox(c, 376, 314 + bob, 12, 12, 2, '#bfe0ea');
  roundBox(c, 392, 314 + bob, 12, 12, 2, '#bfe0ea');
  strokeLine(c, 388, 306 + bob, 388, 272 + bob, '#5a4030', 4);
  disc(c, 388, 268 + bob, 5, '#ffd968');
  ellipse(c, 388, 380 + bob, 56, 5, 'rgba(255,255,255,0.3)');
}

function paintBuoy(c, alt, t) {
  const bob = Math.sin(t * 1.8 + 2) * 3;
  ellipse(c, 420, 424 + bob, 30, 6, 'rgba(255,255,255,0.4)');
  poly(c, [[398, 420 + bob], [406, 372 + bob], [434, 372 + bob], [442, 420 + bob]], '#e4572e');
  // Stripes in one picture, plain orange in the twin.
  if (!alt('buoy-stripes')) {
    poly(c, [[403, 404 + bob], [437, 404 + bob], [440, 416 + bob], [400, 416 + bob]], '#fdf6e3');
    poly(c, [[406, 384 + bob], [434, 384 + bob], [436, 394 + bob], [404, 394 + bob]], '#fdf6e3');
  }
  disc(c, 420, 364 + bob, 8, '#ffd968');
  strokeLine(c, 420, 372 + bob, 420, 358 + bob, '#7a4a2a', 4);
}

function paintPier(c, alt) {
  box(c, 0, 446, 380, 40, '#7a5a3c');
  for (let x = 8; x < 380; x += 46) box(c, x, 446, 4, 40, '#64482e');
  box(c, 0, 440, 380, 8, '#8f6c46');
  for (const x of [30, 150, 270, 356]) box(c, x, 446, 12, 40, '#5d432a');
  // Crate stack: three crates, or two in the twin.
  crate(c, 76, 404);
  crate(c, 122, 404);
  if (!alt('crate-stack')) crate(c, 99, 364);
  // Coiled rope, lantern post and the cat who may face either way.
  c.strokeStyle = '#c9a86a';
  c.lineWidth = 5;
  c.beginPath(); c.arc(196, 432, 16, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.arc(196, 432, 9, 0, Math.PI * 2); c.stroke();
  strokeLine(c, 252, 440, 252, 372, '#33475c', 6);
  roundBox(c, 238, 344, 28, 30, 4, '#33475c');
  roundBox(c, 243, 349, 18, 20, 3, '#ffd968');
  glow(c, 252, 359, 40, 'rgba(255,217,104,0.55)');
  catSilhouette(c, 306, 428, 1, '#2c3444', alt('harbour-cat') ? -1 : 1);
  // Barrels at the pier end.
  roundBox(c, 470, 404, 34, 42, 8, '#8a5a34');
  box(c, 470, 416, 34, 5, '#6b4426');
  box(c, 470, 432, 34, 5, '#6b4426');
}

function crate(c, x, y) {
  box(c, x, y, 42, 38, '#b98a52');
  c.strokeStyle = '#8a6538';
  c.lineWidth = 3;
  c.strokeRect(x + 2, y + 2, 38, 34);
  strokeLine(c, x + 2, y + 2, x + 40, y + 36, '#8a6538', 3);
  strokeLine(c, x + 40, y + 2, x + 2, y + 36, '#8a6538', 3);
}
