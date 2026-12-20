// Aggregates every 72-piece expansion pack into a single validated list.
import { EXPANSION_ARCH_MODELS } from './expansion_72_arch.mjs';
import { EXPANSION_VEHICLE_MODELS } from './expansion_72_vehicles.mjs';
import { EXPANSION_ANIMAL_MODELS } from './expansion_72_animals.mjs';
import { EXPANSION_GEOMETRY_MODELS, EXPANSION_PLAY_MODELS } from './expansion_72_geom_play.mjs';

export const EXPANSION_72_MODELS = [
  ...EXPANSION_ARCH_MODELS,
  ...EXPANSION_VEHICLE_MODELS,
  ...EXPANSION_ANIMAL_MODELS,
  ...EXPANSION_GEOMETRY_MODELS,
  ...EXPANSION_PLAY_MODELS,
];

export {
  EXPANSION_ARCH_MODELS,
  EXPANSION_VEHICLE_MODELS,
  EXPANSION_ANIMAL_MODELS,
  EXPANSION_GEOMETRY_MODELS,
  EXPANSION_PLAY_MODELS,
};
