// glasshouse.js — Scene 2, The Botanical Glasshouse.
// Paints one panel; alt(id) says which details this copy changes.

import {
  skyGradient, disc, ring, box, roundBox, poly, strokeLine, ellipse,
  label, leaf, glow,
} from './brush.js';

export function paintGlasshouse(c, alt, t) {
  skyGradient(c, '#bfe3d8', '#e6f2d9', '#cfe0b4');
  paintGlassArches(c);
  glow(c, 298, 108, 90, alt('hanging-lantern')
    ? 'rgba(180,190,190,0)' : 'rgba(255,217,104,0.6)');
  paintBackPlants(c);
  paintStonePath(c);
  paintRoseBush(c, alt);
  paintFernBench(c, alt);
  paintHangingLantern(c, alt);
  paintSign(c, alt);
  paintButterfly(c, alt, t);
  paintSongbird(c, alt);
  paintWateringCan(c, alt);
  paintTallPot(c, alt);
  paintForegroundLeaves(c);
}

function paintGlassArches(c) {
  // Sunlit panes behind everything, then the iron arch ribs.
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? 'rgba(255,255,240,0.20)' : 'rgba(160,210,220,0.18)';
    c.fillRect(i * 100, 0, 100, 486);
  }
  c.strokeStyle = '#3f6b5a';
  c.lineWidth = 7;
  for (const x of [60, 198, 298, 398, 536]) {
    c.beginPath();
    c.moveTo(x - 118, 486);
    c.quadraticCurveTo(x, -90, x + 118, 486);
    c.stroke();
  }
  strokeLine(c, 0, 120, 596, 120, '#3f6b5a', 5);
  strokeLine(c, 0, 250, 596, 250, '#3f6b5a', 4);
  disc(c, 298, 26, 15, '#3f6b5a');
}

function paintBackPlants(c) {
  // Layered shrubs and two small palms along the back wall.
  for (const [x, y, r, colour] of [
    [40, 330, 62, '#4e8a5a'], [150, 350, 52, '#5d9a66'],
    [450, 344, 58, '#4e8a5a'], [556, 326, 64, '#558f60'],
    [298, 356, 48, '#6aa873'],
  ]) {
    disc(c, x, y, r, colour);
    disc(c, x - r * 0.5, y + 12, r * 0.65, colour);
    disc(c, x + r * 0.5, y + 12, r * 0.65, colour);
  }
  palm(c, 196, 372, 1);
  palm(c, 404, 378, -1);
}

function palm(c, x, y, lean) {
  strokeLine(c, x, y, x + 14 * lean, y - 96, '#7a5a3c', 9);
  for (let i = 0; i < 7; i++) {
    const angle = -2.7 + i * 0.42;
    leaf(c, x + 14 * lean, y - 96, 74, angle, i % 2 ? '#3e7d4e' : '#4e9a5f');
  }
}

function paintStonePath(c) {
  poly(c, [[252, 486], [282, 386], [330, 386], [368, 486]], '#d8c9a3');
  for (const [x, y, rx] of [[306, 410, 26], [300, 440, 32], [310, 468, 38]]) {
    ellipse(c, x, y, rx, 10, '#c4b28a');
    ellipse(c, x, y - 2, rx - 6, 7, '#e2d4ae');
  }
  box(c, 0, 452, 596, 34, '#7fae6d');
  for (let i = 0; i < 40; i++) {
    const x = (i * 61) % 596;
    strokeLine(c, x, 486, x + 4, 466 - (i % 5) * 3, '#5d9a52', 3);
  }
}

function paintRoseBush(c, alt) {
  disc(c, 128, 356, 66, '#3e7d4e');
  disc(c, 76, 382, 46, '#4e9a5f');
  disc(c, 182, 384, 48, '#458a55');
  for (let i = 0; i < 22; i++) {
    const x = 62 + ((i * 47) % 140);
    const y = 316 + ((i * 31) % 84);
    leaf(c, x, y, 26, (i * 0.7) % 3.1, i % 2 ? '#5da86b' : '#357047');
  }
  // Small roses everywhere; the great one may turn violet.
  for (const [x, y] of [[82, 352], [168, 340], [104, 398], [176, 396], [66, 392]]) {
    rose(c, x, y, 11, '#e2607a');
  }
  rose(c, 128, 330, 21, alt('rose-colour') ? '#8e5fc0' : '#d63d5c');
}

function rose(c, x, y, r, colour) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    disc(c, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.58, colour);
  }
  disc(c, x, y, r * 0.5, '#f6c95c');
}

function paintFernBench(c, alt) {
  box(c, 386, 392, 190, 12, '#8a6538');
  box(c, 398, 404, 12, 44, '#6b4a2f');
  box(c, 552, 404, 12, 44, '#6b4a2f');
  fernPot(c, 424, 392, '#c96f4a');
  fernPot(c, 500, 392, '#4a7d9b');
  // The songbird's perch twig stands on the bench end.
  strokeLine(c, 512, 392, 512, 252, '#7a5a3c', 5);
  strokeLine(c, 512, 300, 484, 272, '#7a5a3c', 4);
  strokeLine(c, 512, 282, 540, 258, '#7a5a3c', 4);
  leaf(c, 484, 272, 30, -0.7, '#4e9a5f');
  leaf(c, 540, 258, 30, 0.4, '#4e9a5f');
  void alt;
}

function fernPot(c, x, y, colour) {
  poly(c, [[x - 24, y], [x + 24, y], [x + 17, y - 34], [x - 17, y - 34]], colour);
  box(c, x - 26, y - 40, 52, 9, colour);
  for (let i = 0; i < 8; i++) {
    leaf(c, x, y - 40, 52, -2.6 + i * 0.34, i % 2 ? '#3e7d4e' : '#5da86b');
  }
}

function paintHangingLantern(c, alt) {
  strokeLine(c, 298, 30, 298, 78, '#33475c', 4);
  roundBox(c, 276, 78, 44, 58, 8, '#33475c');
  roundBox(c, 283, 86, 30, 42, 5, alt('hanging-lantern') ? '#5a6b72' : '#ffd968');
  if (!alt('hanging-lantern')) disc(c, 298, 107, 9, '#fff3c4');
  poly(c, [[270, 78], [298, 60], [326, 78]], '#33475c');
  disc(c, 298, 142, 5, '#33475c');
}

function paintSign(c, alt) {
  strokeLine(c, 84, 196, 84, 252, '#6b4a2f', 7);
  roundBox(c, 34, 122, 100, 56, 6, '#f6ead2');
  c.strokeStyle = '#8a6538';
  c.lineWidth = 3;
  c.strokeRect(38, 126, 92, 48);
  // The sign names a different plant in the twin picture.
  label(c, alt('sign-word') ? 'FERNS' : 'ROSES', 84, 144, 21, '#4a5a3a');
  label(c, alt('sign-word') ? 'shade bed' : 'old bed', 84, 166, 13, '#7a8a6a', 'center', 'normal');
}

function paintButterfly(c, alt, t) {
  // One butterfly always drifts left; the twin adds a second.
  butterfly(c, 196 + Math.sin(t) * 6, 196 + Math.cos(t * 1.3) * 5, '#e2913d');
  if (alt('butterfly')) {
    butterfly(c, 402, 150 + Math.sin(t * 1.2) * 4, '#7a5fc0');
  }
}

function butterfly(c, x, y, colour) {
  ellipse(c, x - 15, y - 8, 16, 10, colour, -0.6);
  ellipse(c, x + 15, y - 8, 16, 10, colour, 0.6);
  ellipse(c, x - 12, y + 9, 12, 8, colour, 0.5);
  ellipse(c, x + 12, y + 9, 12, 8, colour, -0.5);
  ellipse(c, x, y, 4, 13, '#33475c');
  disc(c, x - 15, y - 8, 4, '#fdf6e3');
  disc(c, x + 15, y - 8, 4, '#fdf6e3');
}

function paintSongbird(c, alt) {
  if (alt('songbird')) return; // flown off in the twin
  ellipse(c, 512, 232, 19, 14, '#4a90c2', -0.25);
  disc(c, 528, 220, 11, '#5da8d8');
  ellipse(c, 510, 238, 12, 8, '#fdf0d5', -0.25);
  poly(c, [[538, 220], [552, 224], [538, 228]], '#e2913d');
  disc(c, 531, 218, 2.6, '#1c2733');
  poly(c, [[494, 238], [472, 254], [496, 250]], '#35709e');
  strokeLine(c, 508, 246, 508, 254, '#7a5a3c', 3);
  strokeLine(c, 518, 246, 518, 254, '#7a5a3c', 3);
}

function paintWateringCan(c, alt) {
  const body = alt('watering-can') ? '#c8432b' : '#2e8a8a';
  roundBox(c, 442, 396, 58, 42, 8, body);
  poly(c, [[442, 404], [408, 380], [400, 392], [442, 424]], body);
  disc(c, 402, 384, 10, body);
  c.strokeStyle = body;
  c.lineWidth = 7;
  c.beginPath();
  c.arc(471, 396, 22, Math.PI, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.arc(504, 417, 16, -Math.PI / 2, Math.PI / 2);
  c.stroke();
  ring(c, 471, 417, 11, 'rgba(255,255,255,0.55)', 3);
}

function paintTallPot(c, alt) {
  poly(c, [[206, 462], [270, 462], [258, 398], [218, 398]], '#b4552d');
  box(c, 210, 390, 56, 12, '#9a4526');
  // Painted stripe present in one picture only.
  if (!alt('pot-stripe')) {
    poly(c, [[214, 436], [262, 436], [260, 422], [216, 422]], '#f6ead2');
  }
  for (let i = 0; i < 9; i++) {
    leaf(c, 238, 392, 62, -2.75 + i * 0.36, i % 2 ? '#357047' : '#4e9a5f');
  }
  rose(c, 214, 348, 10, '#e2913d');
  rose(c, 264, 356, 10, '#e2607a');
}

function paintForegroundLeaves(c) {
  leaf(c, -6, 470, 96, -0.5, 'rgba(46,102,64,0.85)');
  leaf(c, 602, 474, 96, Math.PI + 0.5, 'rgba(46,102,64,0.85)');
  leaf(c, 20, 486, 78, -0.95, 'rgba(62,125,78,0.8)');
  leaf(c, 576, 486, 78, Math.PI + 0.95, 'rgba(62,125,78,0.8)');
}
