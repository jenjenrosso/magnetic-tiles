#!/usr/bin/env node
/**
 * Generates and mathematically validates 200+ magnetic tile builds across
 * 36, 72, 108 (36+72), 144 (72+72), and 180 (2x72+36) piece sets.
 */
import fs from 'node:fs';
import path from 'node:path';
import { dist, L_TALL, SETS, tileKey } from './catalog/geom.mjs';
import { ARCHITECTURE_MODELS } from './catalog/architecture.mjs';
import { VEHICLE_MODELS } from './catalog/vehicles.mjs';
import { ANIMAL_NATURE_MODELS } from './catalog/animals.mjs';
import { GEOMETRY_MODELS } from './catalog/geometry.mjs';
import { PLAY_THEME_MODELS } from './catalog/play_themes.mjs';
import { EDUCATION_MODELS } from './catalog/education.mjs';
import { EXPANSION_72_MODELS } from './catalog/expansion_72_all.mjs';
import { EXPANSION_CLEAN_MODELS } from './catalog/expansion_clean.mjs';
import { EXPANSION_CAR_MODELS } from './catalog/expansion_cars.mjs';
import { EXPANSION_72_CLEAN_MODELS } from './catalog/expansion_72_clean.mjs';
import { EXPANSION_WINDOW_MOSAICS } from './catalog/expansion_window_mosaics.mjs';
import { EXPANSION_FRIDGE_MOSAICS } from './catalog/expansion_fridge_mosaics.mjs';
import { EXPANSION_WINDOW_THEMES } from './catalog/expansion_window_themes.mjs';
import { EXPANSION_HARD_3D_MODELS } from './catalog/expansion_hard_3d.mjs';
import { EXPANSION_HARD_72_CARS } from './catalog/expansion_hard_72_cars.mjs';
import { EXPANSION_REAL_VEHICLES } from './catalog/expansion_real_vehicles.mjs';
import { EXPANSION_KIDS_ICONS } from './catalog/expansion_kids_icons.mjs';
import { EXPANSION_MASTERPIECES } from './catalog/expansion_masterpieces.mjs';
import { EXPANSION_TRACKS_SCULPTURES } from './catalog/expansion_tracks_sculptures.mjs';
import { EXPANSION_POLYHEDRAL_DECOR } from './catalog/expansion_polyhedral_decor.mjs';
import { validateModelConnectivity } from './validate_connections.mjs';

const ALL_MODELS = [
  ...EXPANSION_POLYHEDRAL_DECOR,
  ...ARCHITECTURE_MODELS,
  ...VEHICLE_MODELS,
  ...ANIMAL_NATURE_MODELS,
  ...GEOMETRY_MODELS,
  ...PLAY_THEME_MODELS,
  ...EDUCATION_MODELS,
  ...EXPANSION_72_MODELS,
  ...EXPANSION_CLEAN_MODELS,
  ...EXPANSION_CAR_MODELS,
  ...EXPANSION_72_CLEAN_MODELS,
  ...EXPANSION_WINDOW_MOSAICS,
  ...EXPANSION_FRIDGE_MOSAICS,
  ...EXPANSION_WINDOW_THEMES,
  ...EXPANSION_HARD_3D_MODELS,
  ...EXPANSION_HARD_72_CARS,
  ...EXPANSION_REAL_VEHICLES,
  ...EXPANSION_KIDS_ICONS,
  ...EXPANSION_MASTERPIECES,
  ...EXPANSION_TRACKS_SCULPTURES,
];

const EXPECTED_EDGES = {
  kare: [1, 1, 1, 1],
  eskenar: [1, 1, 1],
  dik: [1, 1, Math.SQRT2],
  uzun: [1, L_TALL, L_TALL],
};

const errors = [];
const ids = new Set();
const stats = {
  total: ALL_MODELS.length,
  byCategory: {},
  bySet: { s36: 0, s72: 0, s108: 0, s144: 0, s180: 0 },
  count2D: 0,
  count3D: 0,
};

for (const m of ALL_MODELS) {
  if (ids.has(m.id)) errors.push(`Duplicate model id: ${m.id}`);
  ids.add(m.id);

  if (!m.steps || m.steps.length === 0) errors.push(`${m.id}: empty steps`);

  const counts = { kare: 0, eskenar: 0, dik: 0, uzun: 0 };
  const seenTiles = new Set();

  m.steps.forEach((step, si) => {
    if (!step.tiles || step.tiles.length === 0) {
      errors.push(`${m.id} step ${si + 1}: empty tiles`);
    }
    step.tiles.forEach((t, ti) => {
      counts[t.type]++;
      const expected = EXPECTED_EDGES[t.type];
      if (!expected) {
        errors.push(`${m.id} step ${si + 1}: unknown type ${t.type}`);
        return;
      }
      if (t.pts.length !== expected.length) {
        errors.push(`${m.id} step ${si + 1} tile ${ti}: expected ${expected.length} vertices, got ${t.pts.length}`);
        return;
      }
      const edges = [];
      for (let i = 0; i < t.pts.length; i++) {
        edges.push(dist(t.pts[i], t.pts[(i + 1) % t.pts.length]));
      }
      edges.sort((a, b) => a - b);
      const expSorted = [...expected].sort((a, b) => a - b);
      for (let i = 0; i < edges.length; i++) {
        if (Math.abs(edges[i] - expSorted[i]) > 0.035) {
          errors.push(
            `${m.id} step ${si + 1} tile ${ti} (${t.type}): edge ${edges[i].toFixed(3)} != expected ${expSorted[i].toFixed(3)}`
          );
        }
      }
      const key = tileKey(t);
      if (seenTiles.has(key)) {
        errors.push(`${m.id} step ${si + 1} tile ${ti}: overlapping tile ${key}`);
      }
      seenTiles.add(key);
    });
  });

  const fits = (inv) => Object.keys(counts).every((k) => counts[k] <= inv[k]);
  if (!fits(SETS.s180)) {
    errors.push(`${m.id}: exceeds 180-piece set! counts=${JSON.stringify(counts)}`);
  }

  stats.byCategory[m.category] = (stats.byCategory[m.category] || 0) + 1;
  if (m.is2D) stats.count2D++; else stats.count3D++;
  for (const [k, inv] of Object.entries(SETS)) {
    if (fits(inv)) stats.bySet[k]++;
  }
}

// Explicit inventory guard for every new 72-piece expansion design.
for (const m of EXPANSION_72_MODELS) {
  const counts = { kare: 0, eskenar: 0, dik: 0, uzun: 0 };
  for (const s of m.steps) for (const t of s.tiles) counts[t.type]++;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  for (const [k, inv] of Object.entries(SETS.s72)) {
    if (counts[k] > inv) {
      errors.push(`${m.id}: 72'lik set sınırını aşıyor — ${k} ${counts[k]}/${inv}`);
    }
  }
  if (total > 72) errors.push(`${m.id}: 72'lik set sınırını aşıyor — toplam ${total}/72`);
}

if (errors.length > 0) {
  console.error(`VALIDATION FAILED (${errors.length} errors):\n` + errors.slice(0, 40).join('\n'));
  process.exit(1);
}

const LEVEL_MAP = { kolay: 1, orta: 2, zor: 3 };
const normalizeModel = (m) => ({
  ...m,
  level: typeof m.level === 'number' ? m.level : (LEVEL_MAP[m.level] ?? 1),
  steps: m.steps.map((s) => ({
    tr: s.tr ?? s.labelTr ?? '',
    en: s.en ?? s.labelEn ?? '',
    tiles: s.tiles,
  })),
});

const validModels = ALL_MODELS.filter((m) => validateModelConnectivity(m).isClean).map(normalizeModel);
const excludedCount = ALL_MODELS.length - validModels.length;

const outPath = path.resolve(process.cwd(), 'app/src/main/assets/models.json');
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify({ version: 2, unitCm: 7.5, models: validModels }));

const sizeKb = (fs.statSync(outPath).size / 1024).toFixed(1);
console.log(
  `SUCCESS: Generated & validated ${validModels.length} clean models (${excludedCount} excluded for invalid connectivity) -> ${outPath} (${sizeKb} KB)`
);
console.log('By category (all):', stats.byCategory);
console.log('3D vs 2D (all):', { '3D': stats.count3D, '2D': stats.count2D });
console.log('Buildable per set (all):', stats.bySet);
