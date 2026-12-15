// brush.js — small canvas primitives every scene painter shares.
// Coordinates are panel-local: 0..596 across, 0..486 down.

export function skyGradient(c, top, middle, bottom) {
  const g = c.createLinearGradient(0, 0, 0, 486);
  g.addColorStop(0, top);
  g.addColorStop(0.55, middle);
  g.addColorStop(1, bottom);
  c.fillStyle = g;
  c.fillRect(0, 0, 596, 486);
}

export function disc(c, x, y, r, colour) {
  c.fillStyle = colour;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

export function ring(c, x, y, r, colour, width) {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.stroke();
}

export function box(c, x, y, w, h, colour) {
  c.fillStyle = colour;
  c.fillRect(x, y, w, h);
}

export function roundBox(c, x, y, w, h, r, colour) {
  c.fillStyle = colour;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

export function poly(c, points, colour) {
  c.fillStyle = colour;
  c.beginPath();
  c.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) c.lineTo(points[i][0], points[i][1]);
  c.closePath();
  c.fill();
}

export function strokeLine(c, x1, y1, x2, y2, colour, width) {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}

export function ellipse(c, x, y, rx, ry, colour, turn = 0) {
  c.fillStyle = colour;
  c.beginPath();
  c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  c.fill();
}

export function label(c, text, x, y, size, colour, align = 'center', weight = 'bold') {
  c.fillStyle = colour;
  c.font = `${weight} ${size}px Georgia, serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(text, x, y);
}

export function cloud(c, x, y, scale, colour) {
  ellipse(c, x, y, 44 * scale, 15 * scale, colour);
  ellipse(c, x - 30 * scale, y + 5 * scale, 30 * scale, 12 * scale, colour);
  ellipse(c, x + 32 * scale, y + 5 * scale, 32 * scale, 12 * scale, colour);
  ellipse(c, x + 2 * scale, y - 10 * scale, 28 * scale, 14 * scale, colour);
}

export function star(c, x, y, r, colour) {
  const points = [];
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 === 0 ? r : r * 0.45;
    points.push([x + Math.cos(angle) * radius, y + Math.sin(angle) * radius]);
  }
  poly(c, points, colour);
}

export function gull(c, x, y, scale, colour) {
  c.strokeStyle = colour;
  c.lineWidth = 3 * scale;
  c.lineCap = 'round';
  c.beginPath();
  c.arc(x - 11 * scale, y, 11 * scale, Math.PI * 1.15, Math.PI * 1.95);
  c.stroke();
  c.beginPath();
  c.arc(x + 11 * scale, y, 11 * scale, Math.PI * 1.05, Math.PI * 1.85);
  c.stroke();
}

export function catSilhouette(c, x, y, scale, colour, facing = 1) {
  ellipse(c, x, y, 20 * scale, 13 * scale, colour);
  disc(c, x + 18 * scale * facing, y - 12 * scale, 10 * scale, colour);
  poly(c, [
    [x + 11 * scale * facing, y - 19 * scale],
    [x + 14 * scale * facing, y - 29 * scale],
    [x + 19 * scale * facing, y - 20 * scale],
  ], colour);
  poly(c, [
    [x + 20 * scale * facing, y - 20 * scale],
    [x + 25 * scale * facing, y - 29 * scale],
    [x + 27 * scale * facing, y - 18 * scale],
  ], colour);
  c.strokeStyle = colour;
  c.lineWidth = 5 * scale;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 18 * scale * facing, y - 2 * scale);
  c.quadraticCurveTo(
    x - 34 * scale * facing, y - 16 * scale,
    x - 28 * scale * facing, y - 30 * scale,
  );
  c.stroke();
}

export function leaf(c, x, y, length, angle, colour) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.fillStyle = colour;
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(length * 0.5, -length * 0.28, length, 0);
  c.quadraticCurveTo(length * 0.5, length * 0.28, 0, 0);
  c.fill();
  c.restore();
}

export function glow(c, x, y, r, colour) {
  const g = c.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(255,220,150,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}
