// config.js — scene catalogue, difference spots and scoring rules.
// Every scene hides seven differences. A spot is where a player may
// click, in panel-local coordinates (the panel is 596 by 486), plus
// the name the game announces once that difference is found.

export const PANEL = { w: 596, h: 486, leftX: 24, rightX: 660, y: 116 };
export const VIEW = { w: 1280, h: 720 };

export const SCENES = [
  {
    id: 'harbour',
    title: 'Harbour at Dawn',
    subtitle: 'Scene 1 · gentle warm-up',
    seconds: 180,
    hints: 3,
    spots: [
      { id: 'lighthouse-band', x: 508, y: 210, r: 34, label: 'the lighthouse band changed colour' },
      { id: 'sail-star', x: 212, y: 238, r: 38, label: 'the sail emblem became a moon' },
      { id: 'third-gull', x: 356, y: 84, r: 30, label: 'a third gull joined the sky' },
      { id: 'lit-window', x: 96, y: 252, r: 28, label: 'the cottage window went dark' },
      { id: 'buoy-stripes', x: 420, y: 392, r: 34, label: 'the buoy lost its stripes' },
      { id: 'crate-stack', x: 120, y: 386, r: 36, label: 'a crate vanished from the stack' },
      { id: 'harbour-cat', x: 306, y: 430, r: 32, label: 'the pier cat turned around' },
    ],
  },
  {
    id: 'glasshouse',
    title: 'The Botanical Glasshouse',
    subtitle: 'Scene 2 · leaves and wings',
    seconds: 170,
    hints: 3,
    spots: [
      { id: 'rose-colour', x: 128, y: 330, r: 36, label: 'the great rose turned violet' },
      { id: 'butterfly', x: 402, y: 150, r: 32, label: 'a butterfly settled by the arch' },
      { id: 'watering-can', x: 470, y: 414, r: 36, label: 'the watering can changed colour' },
      { id: 'hanging-lantern', x: 298, y: 108, r: 32, label: 'the hanging lantern went out' },
      { id: 'pot-stripe', x: 238, y: 428, r: 32, label: 'the tall pot lost its stripe' },
      { id: 'songbird', x: 512, y: 226, r: 30, label: 'the songbird flew off' },
      { id: 'sign-word', x: 84, y: 150, r: 38, label: 'the plant sign changed its word' },
    ],
  },
  {
    id: 'workshop',
    title: "The Clockmaker's Workshop",
    subtitle: 'Scene 3 · gears and lamplight',
    seconds: 160,
    hints: 3,
    spots: [
      { id: 'clock-hands', x: 150, y: 140, r: 42, label: 'the wall clock shows a new hour' },
      { id: 'brass-gear', x: 356, y: 176, r: 40, label: 'the great gear turned copper' },
      { id: 'desk-lamp', x: 486, y: 286, r: 36, label: 'the desk lamp went out' },
      { id: 'missing-wrench', x: 262, y: 386, r: 34, label: 'a wrench left the bench' },
      { id: 'book-spines', x: 82, y: 330, r: 36, label: 'the book spines swapped colours' },
      { id: 'window-moon', x: 510, y: 104, r: 34, label: 'the moon slid across the window' },
      { id: 'mug-stripe', x: 404, y: 404, r: 30, label: 'the mug gained a stripe' },
    ],
  },
  {
    id: 'market',
    title: 'Night Market on Lantern Row',
    subtitle: 'Scene 4 · the final hunt',
    seconds: 150,
    hints: 2,
    spots: [
      { id: 'round-lantern', x: 150, y: 118, r: 36, label: 'the round lantern turned teal' },
      { id: 'awning-stripes', x: 330, y: 196, r: 42, label: 'the awning stripes changed colour' },
      { id: 'extra-star', x: 514, y: 70, r: 30, label: 'a bright star appeared' },
      { id: 'orange-pile', x: 196, y: 322, r: 44, label: 'oranges left the pile' },
      { id: 'market-cat', x: 452, y: 432, r: 34, label: 'the market cat lost its scarf' },
      { id: 'banner-shape', x: 108, y: 238, r: 34, label: 'the banner changed its shape' },
      { id: 'string-light', x: 440, y: 198, r: 30, label: 'one string light changed colour' },
    ],
  },
];

export const SCORING = {
  findBase: 200,
  streakStep: 40,
  wrongPoints: 120,
  wrongSeconds: 5,
  hintPoints: 150,
  timeBonusPerSecond: 4,
};

export function starsFor(mistakes, hintsUsed) {
  if (mistakes === 0 && hintsUsed === 0) return 3;
  if (mistakes <= 2 && hintsUsed <= 1) return 2;
  return 1;
}
