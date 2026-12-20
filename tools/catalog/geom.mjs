// Exact 3D geometry helpers for the 7.5 cm modular magnetic tile system.
// 1 modular unit = 7.5 cm.

export const X = [1, 0, 0];
export const Y = [0, 1, 0];
export const Z = [0, 0, 1];

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const nrm = (a) => {
  const l = Math.hypot(...a);
  return l > 1e-8 ? mul(a, 1 / l) : [0, 1, 0];
};
export const r4 = (v) => Math.round(v * 10000) / 10000;
export const rp = (p) => p.map(r4);

export const H_EQ_2D = Math.sqrt(3) / 2;            // 0.8660
export const H_EQ_PYR = 1 / Math.SQRT2;             // 0.7071
export const L_TALL = 14 / 7.5;                     // 1.8667
export const H_TALL_2D = Math.sqrt(L_TALL * L_TALL - 0.25); // 1.7985
export const H_TALL_PYR = Math.sqrt(L_TALL * L_TALL - 0.5); // 1.7275
export const H_TETRA = Math.sqrt(2 / 3);            // 0.8165

export const SETS = {
  s36:  { kare: 20,  eskenar: 8,  dik: 4,  uzun: 4 },
  s72:  { kare: 40,  eskenar: 16, dik: 8,  uzun: 8 },
  s108: { kare: 60,  eskenar: 24, dik: 12, uzun: 12 },
  s144: { kare: 80,  eskenar: 32, dik: 16, uzun: 16 },
  s180: { kare: 100, eskenar: 40, dik: 20, uzun: 20 },
};

// Soft translucent pastel tile palette
export const C = {
  b: '#6FB1EA', // sky blue
  r: '#F28B8B', // coral red
  y: '#F6CB5E', // sunny yellow
  g: '#86D19A', // mint green
  p: '#B49AE6', // lavender purple
  o: '#F7A866', // warm orange
  t: '#6BD4CD', // turquoise
  k: '#F49AC2', // soft pink
};
export const PAL = [C.b, C.r, C.y, C.g, C.p, C.o, C.t, C.k];

export const sq = (o, u, v, color) => ({
  type: 'kare',
  pts: [o, add(o, u), add(add(o, u), v), add(o, v)].map(rp),
  color,
});

export const tri = (type, a, b, c, color) => ({
  type,
  pts: [a, b, c].map(rp),
  color,
});

export const tileKey = (t) =>
  t.pts
    .map((p) => p.map((v) => Math.round(v * 20)).join(','))
    .sort()
    .join('|');

// Remove duplicate overlapping faces across steps while preserving first-seen placement
export function cleanSteps(steps) {
  const seen = new Set();
  const out = [];
  for (const s of steps) {
    const kept = [];
    for (const t of s.tiles) {
      const k = tileKey(t);
      if (!seen.has(k)) {
        seen.add(k);
        kept.push(t);
      }
    }
    if (kept.length > 0) {
      out.push({ ...s, tiles: kept });
    }
  }
  return out;
}

// 4 vertical walls of a 1x1x1 tube at (x,y,z)
export function tube(x, y, z, cols = [C.b, C.g, C.b, C.g]) {
  const c = Array.isArray(cols) ? cols : [cols, cols, cols, cols];
  return [
    sq([x, y, z], X, Y, c[0]),
    sq([x, y, z], Z, Y, c[1]),
    sq([x, y, z + 1], X, Y, c[2]),
    sq([x + 1, y, z], Z, Y, c[3]),
  ];
}

// Rectangular prism perimeter walls of size (w along X, d along Z) at (x, y, z)
export function rectWalls(x, y, z, w, d, colFront = C.b, colSide = C.p, opts = {}) {
  const tiles = [];
  for (let i = 0; i < w; i++) {
    if (!opts.openBack) tiles.push(sq([x + i, y, z], X, Y, colFront));
    if (!opts.openFront && !(opts.doorX === i)) {
      tiles.push(sq([x + i, y, z + d], X, Y, colFront));
    }
  }
  for (let j = 0; j < d; j++) {
    if (!opts.openLeft) tiles.push(sq([x, y, z + j], Z, Y, colSide));
    if (!opts.openRight) tiles.push(sq([x + w, y, z + j], Z, Y, colSide));
  }
  return tiles;
}

// Horizontal floor/ceiling grid of size (w along X, d along Z) at (x, y, z)
export function floorGrid(x, y, z, w, d, col1 = C.g, col2 = col1) {
  const tiles = [];
  for (let i = 0; i < w; i++) {
    for (let j = 0; j < d; j++) {
      tiles.push(sq([x + i, y, z + j], X, Z, (i + j) % 2 === 0 ? col1 : col2));
    }
  }
  return tiles;
}

// Square-base pyramid roof at (x, y, z)
export function pyr(x, y, z, type = 'eskenar', cols = [C.r, C.y, C.r, C.y]) {
  const c = Array.isArray(cols) ? cols : [cols, cols, cols, cols];
  const h = type === 'uzun' ? H_TALL_PYR : H_EQ_PYR;
  const apex = [x + 0.5, y + h, z + 0.5];
  return [
    tri(type, [x, y, z], [x + 1, y, z], apex, c[0]),
    tri(type, [x, y, z + 1], [x, y, z], apex, c[1]),
    tri(type, [x + 1, y, z + 1], [x, y, z + 1], apex, c[2]),
    tri(type, [x + 1, y, z], [x + 1, y, z + 1], apex, c[3]),
  ];
}

// Gable roof along X (len squares wide, depth 1)
export function gableX(x, y, z, len, endCols = [C.y, C.y], slopeCols = [C.r, C.o]) {
  const ends = [
    tri('eskenar', [x, y, z], [x, y, z + 1], [x, y + H_EQ_2D, z + 0.5], endCols[0]),
    tri('eskenar', [x + len, y, z], [x + len, y, z + 1], [x + len, y + H_EQ_2D, z + 0.5], endCols[1]),
  ];
  const back = [];
  const front = [];
  for (let i = 0; i < len; i++) {
    back.push(sq([x + i, y, z], X, [0, H_EQ_2D, 0.5], slopeCols[i % slopeCols.length]));
    front.push(sq([x + i, y, z + 1], X, [0, H_EQ_2D, -0.5], slopeCols[(i + 1) % slopeCols.length]));
  }
  return { ends, back, front, all: [...ends, ...back, ...front] };
}

// Regular n-gon vertices on horizontal plane y, side length = 1.0
export function polyVerts(n, cx, y, cz, phase = 0) {
  const R = 1 / (2 * Math.sin(Math.PI / n));
  return Array.from({ length: n }, (_, i) => {
    const a = phase + (i * 2 * Math.PI) / n;
    return [cx + R * Math.cos(a), y, cz + R * Math.sin(a)];
  });
}

// Vertical square walls around a regular n-gon (side length 1.0)
export function polyWalls(n, cx, y, cz, c1 = C.b, c2 = C.p, phase = 0, skipIndices = []) {
  const V = polyVerts(n, cx, y, cz, phase);
  const tiles = [];
  for (let i = 0; i < n; i++) {
    if (skipIndices.includes(i)) continue;
    const a = V[i];
    const b = V[(i + 1) % n];
    tiles.push(sq(a, sub(b, a), Y, i % 2 === 0 ? c1 : c2));
  }
  return tiles;
}

// Conical roof over a regular n-gon (n <= 5 for equilateral, n <= 11 for tall)
export function polyCone(n, cx, y, cz, type = 'uzun', c1 = C.r, c2 = C.y, phase = 0, inverted = false) {
  const R = 1 / (2 * Math.sin(Math.PI / n));
  const L = type === 'uzun' ? L_TALL : 1.0;
  const h = Math.sqrt(Math.max(0.01, L * L - R * R));
  const V = polyVerts(n, cx, y, cz, phase);
  const apex = [cx, inverted ? y - h : y + h, cz];
  return Array.from({ length: n }, (_, i) =>
    tri(type, V[i], V[(i + 1) % n], apex, i % 2 === 0 ? c1 : c2)
  );
}

// Horizontal 2D mosaic from ASCII art grid on XZ plane (y=0)
// Legend:
//  '#' or color char (b,r,y,g,p,o,t,k) -> 1x1 square
//  '1','2','3','4' -> right triangles inside cell (four 90-degree corners)
//  '^','v','<','>' -> equilateral triangles attached outside cell edges? Even simpler:
//    we support explicit square cells + optional extra triangles!
export function mosaicGrid(rows, colorMap = {}, extraTiles = [], originX = 0, originZ = 0) {
  const defaultMap = {
    '#': C.b, B: C.b, R: C.r, Y: C.y, G: C.g, P: C.p, O: C.o, T: C.t, K: C.k,
  };
  const cmap = { ...defaultMap, ...colorMap };
  const tiles = [];
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      if (ch === '.' || ch === ' ') continue;
      const x = originX + c;
      const z = originZ + r;
      if (cmap[ch]) {
        tiles.push(sq([x, 0, z], X, Z, cmap[ch]));
      } else if (ch === '/') {
        // Right triangle occupying bottom-right corner
        tiles.push(tri('dik', [x + 1, 0, z + 1], [x, 0, z + 1], [x + 1, 0, z], C.y));
      } else if (ch === '\\') {
        // Right triangle occupying bottom-left corner
        tiles.push(tri('dik', [x, 0, z + 1], [x, 0, z], [x + 1, 0, z + 1], C.y));
      } else if (ch === 'L') {
        // Right triangle top-left corner
        tiles.push(tri('dik', [x, 0, z], [x + 1, 0, z], [x, 0, z + 1], C.o));
      } else if (ch === '7') {
        // Right triangle top-right corner
        tiles.push(tri('dik', [x + 1, 0, z], [x, 0, z], [x + 1, 0, z + 1], C.o));
      }
    }
  }
  return [...tiles, ...extraTiles];
}

// Split a list of tiles cleanly into N roughly equal progressive steps
export function splitSteps(tiles, stepDescs) {
  const n = stepDescs.length;
  const per = Math.ceil(tiles.length / n);
  const steps = [];
  for (let i = 0; i < n; i++) {
    const chunk = tiles.slice(i * per, (i + 1) * per);
    if (chunk.length > 0) {
      steps.push({ tr: stepDescs[i][0], en: stepDescs[i][1], tiles: chunk });
    }
  }
  return steps;
}

// Rotate a 3D point around Y by angle rad
export function rotY(p, rad) {
  const c = Math.cos(rad), s = Math.sin(rad);
  return [p[0] * c - p[2] * s, p[1], p[0] * s + p[2] * c];
}
