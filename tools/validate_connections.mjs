#!/usr/bin/env node
/**
 * Validates physical magnetic-tile connectivity for all models in models.json.
 * Magnetic tiles only have magnets along their outer edges:
 *  - Every model should form a single connected component via shared edges.
 *  - No tile vertex or edge midpoint may land strictly inside another tile's face.
 *  - No tile vertex should land strictly in the middle of another tile's edge (T-junction).
 */
import fs from 'node:fs';
import path from 'node:path';
import { EXPANSION_72_MODELS } from './catalog/expansion_72_all.mjs';

const EPS = 0.05;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const dist = (a, b) => len(sub(a, b));
const norm = (a) => {
  const l = len(a);
  return l > 1e-9 ? [a[0] / l, a[1] / l, a[2] / l] : [0, 0, 0];
};
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];

const getEdges = (pts) => pts.map((p, i) => [p, pts[(i + 1) % pts.length]]);
const sameEdge = (e1, e2, tol = EPS) =>
  (dist(e1[0], e2[0]) < tol && dist(e1[1], e2[1]) < tol) ||
  (dist(e1[0], e2[1]) < tol && dist(e1[1], e2[0]) < tol);

function pointOnSegmentInterior(p, a, b, tol = EPS) {
  const ab = sub(b, a);
  const abLen = len(ab);
  if (abLen < 1e-6) return false;
  const t = dot(sub(p, a), ab) / (abLen * abLen);
  if (t <= 0.08 || t >= 0.92) return false;
  const proj = [a[0] + t * ab[0], a[1] + t * ab[1], a[2] + t * ab[2]];
  return dist(p, proj) < tol;
}

function pointInPolygonInterior(p, pts, tol = EPS) {
  const n = norm(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
  if (len(n) < 0.5) return false;
  if (Math.abs(dot(sub(p, pts[0]), n)) > tol) return false;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const e = sub(b, a);
    const edgeLen = len(e);
    if (edgeLen < 1e-6) return false;
    if (dot(cross(e, sub(p, a)), n) / edgeLen <= tol) return false;
  }
  return true;
}

export function validateModelConnectivity(m) {
  const tiles = m.steps.flatMap((s) => s.tiles);
  const n = tiles.length;
  const adj = Array.from({ length: n }, () => new Set());
  let faceMiddleHits = 0;
  let edgeMidHits = 0;

  for (let i = 0; i < n; i++) {
    const edgesI = getEdges(tiles[i].pts);
    for (let j = i + 1; j < n; j++) {
      const edgesJ = getEdges(tiles[j].pts);
      let sharedEdge = false;
      for (const ei of edgesI) {
        for (const ej of edgesJ) {
          if (sameEdge(ei, ej)) {
            sharedEdge = true;
            break;
          }
        }
        if (sharedEdge) break;
      }
      if (sharedEdge) {
        adj[i].add(j);
        adj[j].add(i);
      }

      for (const p of tiles[i].pts) {
        if (pointInPolygonInterior(p, tiles[j].pts)) faceMiddleHits++;
      }
      for (const p of tiles[j].pts) {
        if (pointInPolygonInterior(p, tiles[i].pts)) faceMiddleHits++;
      }
      for (const ei of edgesI) {
        if (pointInPolygonInterior(mid(ei[0], ei[1]), tiles[j].pts)) faceMiddleHits++;
      }
      for (const ej of edgesJ) {
        if (pointInPolygonInterior(mid(ej[0], ej[1]), tiles[i].pts)) faceMiddleHits++;
      }

      if (!sharedEdge) {
        for (const p of tiles[i].pts) {
          for (const ej of edgesJ) {
            if (pointOnSegmentInterior(p, ej[0], ej[1])) edgeMidHits++;
          }
        }
        for (const p of tiles[j].pts) {
          for (const ei of edgesI) {
            if (pointOnSegmentInterior(p, ei[0], ei[1])) edgeMidHits++;
          }
        }
      }
    }
  }

  const visited = new Array(n).fill(false);
  let components = 0;
  let isolatedTiles = 0;
  for (let i = 0; i < n; i++) {
    if (adj[i].size === 0) isolatedTiles++;
    if (!visited[i]) {
      components++;
      const stack = [i];
      visited[i] = true;
      while (stack.length) {
        const cur = stack.pop();
        for (const nxt of adj[cur]) {
          if (!visited[nxt]) {
            visited[nxt] = true;
            stack.push(nxt);
          }
        }
      }
    }
  }

  return {
    id: m.id,
    nameTr: m.nameTr,
    category: m.category,
    tileCount: n,
    components,
    isolatedTiles,
    faceMiddleHits,
    edgeMidHits,
    isClean: components <= 1 && faceMiddleHits === 0 && edgeMidHits === 0,
  };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const strict = process.argv.includes('--strict');
  const raw = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'app/src/main/assets/models.json'), 'utf8'));
  const models = Array.isArray(raw) ? raw : raw.models;
  const expansionIds = new Set(EXPANSION_72_MODELS.map((m) => m.id));

  const results = models.map((m) => ({
    ...validateModelConnectivity(m),
    source: expansionIds.has(m.id) ? 'expansion72' : 'original',
  }));

  const invalid = results.filter((r) => !r.isClean);
  const bySource = (src) => {
    const list = results.filter((r) => r.source === src);
    return {
      total: list.length,
      clean: list.filter((r) => r.isClean).length,
      invalid: list.filter((r) => !r.isClean).length,
      faceMiddle: list.filter((r) => r.faceMiddleHits > 0).length,
      disconnected: list.filter((r) => r.components > 1).length,
      tJunction: list.filter((r) => r.edgeMidHits > 0).length,
      isolated: list.filter((r) => r.isolatedTiles > 0).length,
    };
  };

  console.log('Original 208:', bySource('original'));
  console.log('Expansion 100:', bySource('expansion72'));
  console.log(`Total invalid: ${invalid.length}/${results.length}`);

  if (strict && invalid.length > 0) {
    process.exit(1);
  }
}
