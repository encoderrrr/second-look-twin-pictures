// market.js — Scene 4, Night Market on Lantern Row.
// Paints one panel; alt(id) says which details this copy changes.

import {
  skyGradient, disc, ring, box, roundBox, poly, strokeLine, ellipse,
  label, star, catSilhouette, glow,
} from './brush.js';

export function paintMarket(c, alt, t) {
  skyGradient(c, '#141d3d', '#2c2a55', '#4a3560');
  paintSky(c, alt);
  paintRooftops(c);
  paintStringLights(c, alt, t);
  paintStalls(c, alt);
  paintBanner(c, alt);
  paintRoundLantern(c, alt);
  paintStreet(c, alt);
}

function paintSky(c, alt) {
  const stars = [
    [40, 40], [110, 78], [196, 34], [268, 66], [340, 30], [420, 58],
    [70, 130], [560, 120], [300, 110], [486, 150],
  ];
  for (const [x, y] of stars) star(c, x, y, 5, '#ffe9b0');
  // One extra bright star in the twin picture.
  if (alt('extra-star')) {
    glow(c, 514, 70, 44, 'rgba(255,233,176,0.7)');
    star(c, 514, 70, 15, '#fff3c4');
  }
  // Crescent moon, same in both.
  disc(c, 556, 52, 24, '#f6ead2');
  disc(c, 566, 45, 20, '#1a2447');
}

function paintRooftops(c) {
  poly(c, [[0, 240], [0, 150], [70, 116], [140, 150], [140, 240]], '#232048');
  poly(c, [[430, 240], [430, 140], [510, 104], [596, 146], [596, 240]], '#201c42');
  for (const [x, y] of [[34, 176], [88, 196], [470, 168], [530, 190], [492, 210]]) {
    roundBox(c, x, y, 18, 24, 2, '#ffd968');
    strokeLine(c, x + 9, y, x + 9, y + 24, '#8a6538', 2);
  }
}

function paintStringLights(c, alt, t) {
  // Two sagging strings of bulbs; one bulb changes colour in the twin.
  stringOfBulbs(c, -10, 92, 300, 150, 606, 84, 13, -1, t);
  stringOfBulbs(c, -10, 168, 298, 224, 606, 156, 13,
    alt('string-light') ? 9 : -1, t);
}

function stringOfBulbs(c, x1, y1, cx, cy, x2, y2, count, changedIndex, t) {
  c.strokeStyle = 'rgba(20,16,40,0.9)';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(x1, y1);
  c.quadraticCurveTo(cx, cy, x2, y2);
  c.stroke();
  const colours = ['#ffd968', '#ff8a5c', '#7ad0c2', '#ff7a9c', '#a8c8ff'];
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const x = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * cx + u * u * x2;
    const y = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * cy + u * u * y2;
    const twinkle = 0.75 + 0.25 * Math.sin(t * 2 + i * 1.7);
    const colour = i === changedIndex ? '#c05cff' : colours[i % colours.length];
    strokeLine(c, x, y, x, y + 8, '#14102e', 3);
    glow(c, x, y + 15, 17 * twinkle, 'rgba(255,220,150,0.35)');
    disc(c, x, y + 15, 6.5, colour);
  }
}

function paintStalls(c, alt) {
  stall(c, 96, '#8a4a6b', '#f2d492', false);
  // Centre stall: its awning stripes change colour in the twin.
  stall(c, 330, alt('awning-stripes') ? '#2e8a8a' : '#c8432b', '#fdf6e3', true);
  stall(c, 512, '#3a6b8a', '#f2d492', false);
  paintFruitCrates(c, alt);
  paintJarsAndBread(c);
}

function stall(c, cx, stripeA, stripeB, centre) {
  const w = centre ? 196 : 150;
  const top = centre ? 168 : 196;
  // Awning with scalloped edge.
  for (let i = 0; i < 8; i++) {
    const x = cx - w / 2 + (i * w) / 8;
    poly(c, [
      [x, top + 34], [x + w / 16, top], [x + (3 * w) / 16, top],
      [x + w / 8, top + 34],
    ], i % 2 ? stripeB : stripeA);
    disc(c, x + w / 16, top + 34, w / 16, i % 2 ? stripeB : stripeA);
  }
  strokeLine(c, cx - w / 2 + 8, top + 30, cx - w / 2 + 8, 430, '#5d432a', 7);
  strokeLine(c, cx + w / 2 - 8, top + 30, cx + w / 2 - 8, 430, '#5d432a', 7);
  // Counter and cloth.
  box(c, cx - w / 2, 356, w, 16, '#7d5836');
  box(c, cx - w / 2, 372, w, 58, centre ? '#6b3560' : '#4a3a63');
  for (let x = cx - w / 2 + 12; x < cx + w / 2 - 6; x += 24) {
    poly(c, [[x, 430], [x + 8, 414], [x + 16, 430]], 'rgba(255,226,180,0.35)');
  }
  // Warm light inside the stall.
  glow(c, cx, 300, 84, 'rgba(255,196,110,0.30)');
  disc(c, cx, 252, 9, '#ffd968');
  strokeLine(c, cx, 252, cx, 216, '#14102e', 3);
}

function paintFruitCrates(c, alt) {
  // Orange pile on the left counter; the twin's pile is smaller.
  crateOfFruit(c, 196, 356, alt('orange-pile') ? 5 : 10, '#e2913d');
  crateOfFruit(c, 118, 356, 8, '#c8432b');
  crateOfFruit(c, 330, 356, 9, '#a8c256');
  crateOfFruit(c, 512, 356, 8, '#8e5fc0');
  // Hanging scale over the centre stall.
  strokeLine(c, 404, 232, 404, 286, '#c9a86a', 3);
  poly(c, [[378, 306], [430, 306], [404, 284]], '#c9a86a');
  disc(c, 404, 298, 7, '#e2913d');
}

function crateOfFruit(c, cx, baseY, count, colour) {
  const rows = [5, 4, 3, 2, 1];
  let placed = 0;
  for (let row = 0; row < rows.length && placed < count; row++) {
    for (let i = 0; i < rows[row] && placed < count; i++) {
      const x = cx + (i - (rows[row] - 1) / 2) * 21;
      const y = baseY - 14 - row * 17;
      disc(c, x, y, 11, colour);
      disc(c, x - 3, y - 4, 3.5, 'rgba(255,255,255,0.5)');
      placed++;
    }
  }
  poly(c, [[cx - 52, baseY], [cx + 52, baseY], [cx + 44, baseY - 16], [cx - 44, baseY - 16]], '#8a6538');
}

function paintJarsAndBread(c) {
  // Jars of preserves on the right counter, loaves on the left.
  for (const [x, colour] of [[470, '#c8432b'], [498, '#e2913d'], [526, '#7a9a3d'], [554, '#8e5fc0']]) {
    roundBox(c, x - 11, 316, 22, 40, 5, colour);
    box(c, x - 12, 310, 24, 8, '#c9a86a');
    box(c, x - 7, 330, 14, 14, '#f6ead2');
  }
  for (const [x, y] of [[52, 340], [84, 346], [66, 326]]) {
    ellipse(c, x, y, 22, 12, '#d9a45c', -0.15);
    strokeLine(c, x - 10, y - 6, x - 4, y + 2, '#b98a52', 3);
    strokeLine(c, x + 2, y - 7, x + 8, y + 1, '#b98a52', 3);
  }
  label(c, 'TEA', 512, 300, 15, '#ffe9b0');
}

function paintBanner(c, alt) {
  strokeLine(c, 86, 196, 86, 356, '#5d432a', 6);
  // Banner: pointed pennant in one picture, square flag in the twin.
  if (alt('banner-shape')) {
    box(c, 86, 212, 54, 52, '#2e8a8a');
    star(c, 113, 238, 14, '#ffd968');
  } else {
    poly(c, [[86, 212], [148, 238], [86, 264]], '#c8432b');
    star(c, 104, 238, 11, '#ffd968');
  }
}

function paintRoundLantern(c, alt) {
  strokeLine(c, 150, 30, 150, 84, '#14102e', 4);
  const body = alt('round-lantern') ? '#2ec4b6' : '#e4572e';
  glow(c, 150, 118, 66, 'rgba(255,196,110,0.45)');
  ellipse(c, 150, 118, 34, 30, body);
  c.strokeStyle = 'rgba(90,30,20,0.45)';
  c.lineWidth = 2;
  for (const dx of [-22, -11, 0, 11, 22]) {
    c.beginPath();
    c.ellipse(150, 118, Math.abs(dx) + 4, 30, 0, 0, Math.PI * 2);
    c.stroke();
  }
  box(c, 136, 84, 28, 8, '#8a6538');
  box(c, 136, 144, 28, 8, '#8a6538');
  strokeLine(c, 150, 152, 150, 172, '#c8432b', 4);
  disc(c, 150, 176, 5, '#ffd968');
  // A smaller companion lantern, same in both.
  ellipse(c, 452, 96, 20, 18, '#e2913d');
  box(c, 442, 74, 20, 6, '#8a6538');
  strokeLine(c, 452, 30, 452, 74, '#14102e', 3);
}

function paintStreet(c, alt) {
  box(c, 0, 430, 596, 56, '#33294d');
  for (let i = 0; i < 14; i++) {
    ellipse(c, 24 + i * 43, 452 + (i % 2) * 16, 19, 7, '#41355e');
  }
  // The market cat, with or without its scarf.
  catSilhouette(c, 452, 434, 1.05, '#1c1830', 1);
  if (!alt('market-cat')) {
    c.strokeStyle = '#e4572e';
    c.lineWidth = 8;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(462, 414);
    c.quadraticCurveTo(476, 424, 472, 440);
    c.stroke();
    ring(c, 468, 420, 9, '#e4572e', 6);
  }
  // Baskets and a stool on the cobbles.
  poly(c, [[246, 466], [292, 466], [284, 438], [254, 438]], '#a87c4a');
  disc(c, 262, 434, 10, '#a8c256');
  disc(c, 280, 434, 10, '#e2607a');
  box(c, 96, 448, 44, 8, '#7d5836');
  box(c, 102, 456, 8, 24, '#6b4a2f');
  box(c, 126, 456, 8, 24, '#6b4a2f');
}
