// =============================================================================
// Pixel icons drawn for each cartridge (10x10 grid, one ink colour).
// Rendered as crisp SVG rects so they stay sharp at any size and take
// `currentColor` from the surrounding text.
// =============================================================================

const MAPS = {
  // a snake in an S, head up with one eye
  snake: [
    '....####..',
    '...######.',
    '...##.#.##',
    '...##.....',
    '....####..',
    '.......##.',
    '.......##.',
    '.##...##..',
    '..#####...',
    '..........'
  ],
  // a closed fist, knuckles up
  combat: [
    '..........',
    '..##.##...',
    '.########.',
    '.##.##.##.',
    '.#########',
    '.#########',
    '.########.',
    '..######..',
    '...####...',
    '...####...'
  ],
  // a small saucer with a beam
  space: [
    '....##....',
    '...####...',
    '..######..',
    '.#.#..#.#.',
    '##########',
    '.########.',
    '..#....#..',
    '..........',
    '...#..#...',
    '..#....#..'
  ],
  // three rows of bricks, the ball, the paddle
  breaker: [
    '###.###.##',
    '###.###.##',
    '..........',
    '##.###.###',
    '##.###.###',
    '..........',
    '......#...',
    '..........',
    '...####...',
    '..........'
  ],
  // a corner of a labyrinth with the way out
  maze: [
    '##########',
    '#........#',
    '#.####.#.#',
    '#.#....#.#',
    '#.#.####.#',
    '#.#.#..#.#',
    '#...#.##.#',
    '###.#....#',
    '#...######',
    '#.########'
  ]
};

export function pixelIcon(id, cls = 'px-icon') {
  const map = MAPS[id];
  if (!map) return '';
  let rects = '';
  map.forEach((row, y) => {
    [...row].forEach((c, x) => { if (c === '#') rects += `<rect x="${x}" y="${y}" width="1" height="1"/>`; });
  });
  return `<svg class="${cls}" viewBox="0 0 10 10" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">${rects}</svg>`;
}

/** Canvas version of the same icon (used inside the hub screen). */
export function drawPixelIcon(ctx, id, x, y, size, color) {
  const map = MAPS[id];
  if (!map) return;
  const p = size / 10;
  ctx.fillStyle = color;
  map.forEach((row, ry) => {
    [...row].forEach((c, rx) => { if (c === '#') ctx.fillRect(Math.round(x + rx * p), Math.round(y + ry * p), Math.ceil(p), Math.ceil(p)); });
  });
}

/** Red seal (hanko) with a kanji, slightly rough like a real stamp. */
export function hanko(kanji, cls = 'hanko') {
  return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true">
  <defs><filter id="inkbleed-${kanji.codePointAt(0)}" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${kanji.codePointAt(0) % 97}" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2"/>
  </filter></defs>
  <g filter="url(#inkbleed-${kanji.codePointAt(0)})">
    <rect x="6" y="6" width="88" height="88" rx="9" fill="none" stroke="currentColor" stroke-width="6"/>
    <text x="50" y="52" text-anchor="middle" dominant-baseline="central" font-size="62" fill="currentColor" font-family="'Shippori Mincho B1', serif" font-weight="800">${kanji}</text>
  </g>
</svg>`;
}
