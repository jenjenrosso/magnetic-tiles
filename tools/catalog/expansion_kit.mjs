// Shared helpers for the 72-piece expansion packs.
// Every model made with mk72 is guaranteed to fit the standard 72-piece set:
//   kare <= 40, eskenar <= 16, dik <= 8, uzun <= 8, total <= 72
import {
  X, Y, Z, C, PAL, H_EQ_2D, H_EQ_PYR, L_TALL, H_TALL_2D, H_TALL_PYR, H_TETRA,
  add, sub, mul, dot, cross, nrm, dist, rp,
  sq, tri, tube, rectWalls, floorGrid, pyr, gableX,
  polyVerts, polyWalls, polyCone, mosaicGrid, splitSteps, rotY, cleanSteps, SETS,
} from './geom.mjs';

export const K72 = SETS.s72;

export function countTiles(steps) {
  const counts = { kare: 0, eskenar: 0, dik: 0, uzun: 0 };
  for (const s of steps) for (const t of s.tiles) counts[t.type] = (counts[t.type] || 0) + 1;
  return { ...counts, total: Object.values(counts).reduce((a, b) => a + b, 0) };
}

// Category-aware model factory with a hard 72-piece budget check.
export function mk72(category, id, nameTr, nameEn, level, is2D, tipTr, tipEn, steps) {
  for (let si = 0; si < steps.length; si++) {
    const t = steps[si].tiles;
    if (!Array.isArray(t)) throw new Error(`${id}: step ${si + 1} tiles is not an array`);
    for (let ti = 0; ti < t.length; ti++) {
      if (!t[ti] || !Array.isArray(t[ti].pts)) throw new Error(`${id}: step ${si + 1} tile ${ti} is invalid (${t[ti]})`);
    }
  }
  const model = {
    id, nameTr, nameEn, category, level, is2D, tipTr, tipEn,
    steps: cleanSteps(steps),
  };
  const counts = countTiles(model.steps);
  for (const k of ['kare', 'eskenar', 'dik', 'uzun']) {
    if (counts[k] > K72[k]) throw new Error(`${id}: ${k} limit aşıldı (${counts[k]}/${K72[k]})`);
  }
  if (counts.total > 72) throw new Error(`${id}: toplam ${counts.total} > 72`);
  if (counts.total === 0) throw new Error(`${id}: boş model`);
  return model;
}

// n stacked unit tubes -> a hollow square column of n stories.
export const stack = (x, y, z, n, cols) => {
  const out = [];
  for (let i = 0; i < n; i++) out.push(...tube(x, y + i, z, cols));
  return out;
};

export const railX = (x, y, z, len, col = C.p) =>
  Array.from({ length: len }, (_, i) => sq([x + i, y, z], X, Y, col));

export const railZ = (x, y, z, len, col = C.p) =>
  Array.from({ length: len }, (_, i) => sq([x, y, z + i], Z, Y, col));

// Six equilateral triangles that tile a regular hexagon (side 1) exactly.
export const hexFloor = (cx, y, cz, c1 = C.g, c2 = c1, phase = 0) => {
  const V = polyVerts(6, cx, y, cz, phase);
  return V.map((v, i) => tri('eskenar', [cx, y, cz], v, V[(i + 1) % 6], i % 2 ? c2 : c1));
};

// Cone roof over a regular n-gon.
export const cone = (n, cx, y, cz, type, c1, c2, phase = 0) => polyCone(n, cx, y, cz, type, c1, c2, phase);

// Vertical wall ring around a regular n-gon.
export const ring = (n, cx, y, cz, c1, c2, phase = 0, skip = []) => polyWalls(n, cx, y, cz, c1, c2, phase, skip);

// Gable roof (square slopes + 2 equilateral gable ends) as one list.
export const gableAll = (x, y, z, len, endCols = [C.y, C.y], slopeCols = [C.r, C.o]) =>
  gableX(x, y, z, len, endCols, slopeCols).all;

// A vertical square standing on the XZ plane, facing +Z / -Z.
export const wallX = (x, y, z, col) => sq([x, y, z], X, Y, col);
// A vertical square facing +X / -X.
export const wallZ = (x, y, z, col) => sq([x, y, z], Z, Y, col);

// Horizontal square (floor / roof / deck).
export const deck = (x, y, z, col) => sq([x, y, z], X, Z, col);

// Equilateral triangle standing on the XZ plane, pointing to ±Z.
export const gableZ = (x, z, col, dir = 1, y = 0) =>
  tri('eskenar', [x, y, z], [x + 1, y, z], [x + 0.5, y, z + dir * H_EQ_2D], col);

// Four right triangles bracing a 1x1 gate opening (arch look).
export const archBraces = (x, y, z, col = C.y) => [
  tri('dik', [x, y, z], [x + 1, y, z], [x, y + 1, z], col),
  tri('dik', [x + 1, y, z], [x + 1, y + 1, z], [x, y + 1, z], col),
];

// Stepped terrace block: each tier is a full wall ring + a top deck.
// Returns one flat list so it can be split into build steps.
export const terraceBlock = (x, y, z, w, d, tiers, colA = C.y, colB = C.o) => {
  const out = [];
  for (let i = 0; i < tiers; i++) {
    const ww = w - 2 * i, dd = d - 2 * i;
    if (ww < 1 || dd < 1) break;
    out.push(...rectWalls(x + i, y + i, z + i, ww, dd, i % 2 ? colB : colA, i % 2 ? colA : colB));
    out.push(...floorGrid(x + i, y + i + 1, z + i, ww, dd, i % 2 ? colA : colB));
  }
  return out;
};

// Rotated square in a vertical plane (for windmill sails, wheels, propellers).
// ang in radians, plane normal = Z.
export const vSq = (o, ang, col) => {
  const u = [Math.cos(ang), Math.sin(ang), 0];
  const v = [-Math.sin(ang), Math.cos(ang), 0];
  return sq(o, u, v, col);
};

// Rotated square lying in the XZ plane (for propellers seen from above).
export const hSq = (o, ang, col) => {
  const u = [Math.cos(ang), 0, Math.sin(ang)];
  const v = [-Math.sin(ang), 0, Math.cos(ang)];
  return sq(o, u, v, col);
};
