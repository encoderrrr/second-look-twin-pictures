// workshop.js — Scene 3, The Clockmaker's Workshop.
// Paints one panel; alt(id) says which details this copy changes.

import {
  disc, ring, box, roundBox, poly, strokeLine, ellipse,
  label, star, glow,
} from './brush.js';

export function paintWorkshop(c, alt, t) {
  paintWallAndFloor(c);
  paintWindow(c, alt);
  paintWallClock(c, alt);
  paintGearWall(c, alt, t);
  paintBookshelf(c, alt);
  paintBench(c, alt);
  paintDeskLamp(c, alt);
  paintMug(c, alt);
  paintRugAndCat(c);
}

function paintWallAndFloor(c) {
  const g = c.createLinearGradient(0, 0, 0, 486);
  g.addColorStop(0, '#4a3a52');
  g.addColorStop(0.72, '#5d4763');
  g.addColorStop(1, '#3a2c40');
  c.fillStyle = g;
  c.fillRect(0, 0, 596, 486);
  // Wallpaper diamonds, faint.
  c.fillStyle = 'rgba(255,226,180,0.07)';
  for (let y = 24; y < 380; y += 44) {
    for (let x = 24 + ((y / 44) % 2) * 22; x < 596; x += 44) {
      poly(c, [[x, y - 9], [x + 7, y], [x, y + 9], [x - 7, y]], 'rgba(255,226,180,0.07)');
    }
  }
  box(c, 0, 392, 596, 94, '#6b4a2f');
  for (let x = 0; x < 596; x += 74) box(c, x, 392, 4, 94, '#573b24');
  box(c, 0, 386, 596, 8, '#7d5836');
}

function paintWindow(c, alt) {
  roundBox(c, 452, 44, 116, 132, 8, '#2c2438');
  roundBox(c, 460, 52, 100, 116, 5, '#1d2a4a');
  for (const [x, y] of [[478, 72], [500, 140], [546, 150], [474, 120], [540, 66]]) {
    star(c, x, y, 5, '#ffe9b0');
  }
  // The moon sits left in one picture, right in its twin.
  const mx = alt('window-moon') ? 536 : 488;
  disc(c, mx, 96, 19, '#f6ead2');
  disc(c, mx + 8, 90, 16, '#1d2a4a');
  strokeLine(c, 510, 52, 510, 168, '#2c2438', 6);
  strokeLine(c, 460, 110, 560, 110, '#2c2438', 6);
  box(c, 446, 176, 128, 10, '#7d5836');
  // Plant on the sill.
  poly(c, [[466, 176], [492, 176], [487, 156], [471, 156]], '#b4552d');
  disc(c, 479, 146, 13, '#4e9a5f');
  disc(c, 466, 152, 9, '#3e7d4e');
  disc(c, 492, 152, 9, '#5da86b');
}

function paintWallClock(c, alt) {
  disc(c, 150, 140, 58, '#7d5836');
  disc(c, 150, 140, 50, '#f6ead2');
  ring(c, 150, 140, 50, '#5d432a', 3);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const inner = i % 3 === 0 ? 38 : 43;
    strokeLine(c,
      150 + Math.sin(a) * inner, 140 - Math.cos(a) * inner,
      150 + Math.sin(a) * 47, 140 - Math.cos(a) * 47,
      '#4a3a2a', i % 3 === 0 ? 4 : 2);
  }
  label(c, '12', 150, 106, 15, '#4a3a2a');
  label(c, '6', 150, 176, 15, '#4a3a2a');
  // Hands: ten past ten in one picture, half past four in the twin.
  const hourAngle = alt('clock-hands') ? 4.5 / 12 * Math.PI * 2 : 10.17 / 12 * Math.PI * 2;
  const minuteAngle = alt('clock-hands') ? 0.5 * Math.PI * 2 : 10 / 60 * Math.PI * 2;
  strokeLine(c, 150, 140,
    150 + Math.sin(hourAngle) * 28, 140 - Math.cos(hourAngle) * 28, '#2c2438', 7);
  strokeLine(c, 150, 140,
    150 + Math.sin(minuteAngle) * 40, 140 - Math.cos(minuteAngle) * 40, '#2c2438', 5);
  disc(c, 150, 140, 6, '#c8432b');
  // Pendulum case below.
  roundBox(c, 128, 196, 44, 74, 6, '#7d5836');
  roundBox(c, 135, 203, 30, 60, 4, '#3a2c40');
  strokeLine(c, 150, 206, 150, 244, '#c9a86a', 3);
  disc(c, 150, 252, 10, '#e0b45c');
}

function gear(c, x, y, r, teeth, colour, turn) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.fillStyle = colour;
  for (let i = 0; i < teeth; i++) {
    c.save();
    c.rotate((i / teeth) * Math.PI * 2);
    c.fillRect(-r * 0.13, -r * 1.14, r * 0.26, r * 0.3);
    c.restore();
  }
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fill();
  c.restore();
  disc(c, x, y, r * 0.42, '#4a3a52');
  ring(c, x, y, r * 0.42, colour, 4);
  disc(c, x, y, r * 0.14, colour);
}

function paintGearWall(c, alt, t) {
  gear(c, 262, 108, 34, 10, '#8a93a3', t * 0.25);
  // The great gear: brass in one picture, copper in the twin.
  gear(c, 356, 176, 52, 12, alt('brass-gear') ? '#b4653a' : '#e0b45c', -t * 0.16);
  gear(c, 452, 262, 28, 9, '#7d8a99', t * 0.4);
  gear(c, 268, 232, 24, 8, '#c9a86a', -t * 0.5);
  // Hanging pocket watches on chains.
  for (const [x, y] of [[316, 300], [408, 92]]) {
    strokeLine(c, x, y - 52, x, y - 18, '#c9a86a', 2);
    disc(c, x, y, 19, '#e0b45c');
    disc(c, x, y, 15, '#f6ead2');
    strokeLine(c, x, y, x + 8, y - 7, '#2c2438', 3);
    strokeLine(c, x, y, x - 4, y + 10, '#2c2438', 3);
  }
}

function paintBookshelf(c, alt) {
  box(c, 26, 282, 116, 10, '#7d5836');
  box(c, 26, 384, 116, 10, '#7d5836');
  box(c, 26, 282, 8, 112, '#6b4a2f');
  box(c, 134, 282, 8, 112, '#6b4a2f');
  // Two rows of books; the lower row swaps its colours in the twin.
  const topRow = ['#c8432b', '#2e6b8a', '#e0b45c', '#4e7d4e', '#8e5fc0', '#d98a2b'];
  topRow.forEach((colour, i) => book(c, 40 + i * 16, 292, 13, 44, colour));
  const lowA = ['#2e8a8a', '#c8432b', '#e0b45c', '#5d4763', '#4e9a5f'];
  const lowB = ['#c8432b', '#2e8a8a', '#5d4763', '#e0b45c', '#8e5fc0'];
  (alt('book-spines') ? lowB : lowA).forEach((colour, i) =>
    book(c, 42 + i * 18, 338, 15, 46, colour));
  // A leaning book and a small hourglass.
  c.save();
  c.translate(126, 336);
  c.rotate(0.32);
  book(c, -7, 0, 13, 46, '#b4653a');
  c.restore();
}

function book(c, x, y, w, h, colour) {
  box(c, x, y, w, h, colour);
  box(c, x, y + 6, w, 3, 'rgba(255,240,200,0.7)');
  box(c, x, y + h - 9, w, 3, 'rgba(255,240,200,0.7)');
}

function paintBench(c, alt) {
  box(c, 176, 402, 396, 16, '#8a6538');
  box(c, 192, 418, 16, 58, '#6b4a2f');
  box(c, 540, 418, 16, 58, '#6b4a2f');
  box(c, 176, 452, 396, 10, '#7d5836');
  // Open clock case with visible works, centre bench.
  roundBox(c, 300, 322, 92, 80, 8, '#7d5836');
  disc(c, 346, 356, 30, '#f6ead2');
  ring(c, 346, 356, 30, '#5d432a', 3);
  strokeLine(c, 346, 356, 346, 334, '#2c2438', 4);
  strokeLine(c, 346, 356, 362, 364, '#2c2438', 4);
  gear(c, 322, 390, 11, 8, '#e0b45c', 0.4);
  gear(c, 370, 390, 11, 8, '#8a93a3', -0.3);
  // Tools laid out: screwdriver, pliers, and maybe a wrench.
  screwdriver(c, 216, 392, '#c8432b');
  pliers(c, 440, 392);
  if (!alt('missing-wrench')) wrench(c, 262, 388);
  // Screws and a magnifying glass.
  for (const [x, y] of [[402, 398], [414, 404], [396, 408]]) disc(c, x, y, 3, '#c9ccd4');
  ring(c, 228, 356, 17, '#c9a86a', 5);
  disc(c, 228, 356, 14, 'rgba(190,225,240,0.35)');
  strokeLine(c, 240, 368, 256, 386, '#7d5836', 6);
}

function screwdriver(c, x, y, colour) {
  roundBox(c, x - 26, y - 6, 30, 12, 6, colour);
  strokeLine(c, x + 4, y, x + 34, y, '#c9ccd4', 5);
}

function pliers(c, x, y) {
  strokeLine(c, x - 18, y + 12, x + 16, y - 8, '#8a93a3', 6);
  strokeLine(c, x - 18, y - 12, x + 16, y + 8, '#8a93a3', 6);
  disc(c, x, y, 6, '#5d6673');
  strokeLine(c, x - 18, y + 12, x - 28, y + 18, '#c8432b', 7);
  strokeLine(c, x - 18, y - 12, x - 28, y - 18, '#c8432b', 7);
}

function wrench(c, x, y) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.5);
  roundBox(c, -30, -5, 52, 10, 5, '#aab3c0');
  ring(c, 28, 0, 11, '#aab3c0', 8);
  poly(c, [[30, -12], [44, -6], [44, 6], [30, 12]], '#5d4763');
  c.restore();
}

function paintDeskLamp(c, alt) {
  const lit = !alt('desk-lamp');
  if (lit) glow(c, 486, 282, 110, 'rgba(255,217,104,0.55)');
  ellipse(c, 522, 402, 30, 8, '#2c2438');
  strokeLine(c, 522, 400, 500, 322, '#2c2438', 8);
  strokeLine(c, 500, 322, 478, 292, '#2c2438', 8);
  disc(c, 500, 322, 8, '#c9a86a');
  poly(c, [[452, 300], [478, 262], [512, 282], [492, 316]], lit ? '#2e8a6b' : '#3d4a4a');
  disc(c, 484, 296, 11, lit ? '#ffd968' : '#6b7a7a');
  if (lit) {
    poly(c, [[462, 308], [500, 312], [540, 402], [420, 402]],
      'rgba(255,226,150,0.13)');
  }
}

function paintMug(c, alt) {
  roundBox(c, 386, 386, 36, 34, 5, '#2e6b8a');
  c.strokeStyle = '#2e6b8a';
  c.lineWidth = 6;
  c.beginPath();
  c.arc(426, 403, 11, -Math.PI / 2, Math.PI / 2);
  c.stroke();
  ellipse(c, 404, 388, 17, 4, '#4a2f22');
  // A cream stripe appears on the twin's mug.
  if (alt('mug-stripe')) box(c, 386, 400, 36, 7, '#f6ead2');
  // Steam curls.
  c.strokeStyle = 'rgba(240,240,250,0.6)';
  c.lineWidth = 3;
  for (const dx of [-8, 6]) {
    c.beginPath();
    c.moveTo(404 + dx, 378);
    c.quadraticCurveTo(398 + dx, 364, 406 + dx, 352);
    c.stroke();
  }
}

function paintRugAndCat(c) {
  ellipse(c, 300, 462, 150, 20, '#7d3a4a');
  ellipse(c, 300, 462, 118, 14, '#93505f');
  ellipse(c, 300, 462, 82, 9, '#7d3a4a');
  // Sleeping cat, curled on the rug in both pictures.
  ellipse(c, 118, 458, 34, 15, '#3a3f4a');
  disc(c, 146, 450, 13, '#3a3f4a');
  poly(c, [[136, 440], [139, 428], [145, 439]], '#3a3f4a');
  poly(c, [[148, 439], [154, 428], [157, 440]], '#3a3f4a');
  c.strokeStyle = '#3a3f4a';
  c.lineWidth = 6;
  c.beginPath();
  c.arc(112, 456, 26, Math.PI * 0.2, Math.PI * 1.1);
  c.stroke();
  label(c, 'z', 168, 428, 16, 'rgba(240,240,250,0.75)');
  label(c, 'z', 182, 412, 21, 'rgba(240,240,250,0.55)');
}
