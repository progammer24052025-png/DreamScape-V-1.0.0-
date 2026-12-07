/**
 * DreamScape — painted art registry.
 * Every raster asset lives under /public/art so the UI can reference art by game id.
 */

import type { SpeciesId, TerrainId } from './content';

export const TERRAIN_ART: Record<TerrainId, string> = {
  grass: '/art/terrain/grass.jpg',
  sand: '/art/terrain/sand.jpg',
  water: '/art/terrain/water.jpg',
  stone: '/art/terrain/stone.jpg',
  blossom: '/art/terrain/blossom.jpg',
  path: '/art/terrain/path.jpg',
};

export const SPECIES_ART: Record<SpeciesId, string> = {
  lumifox: '/art/creatures/lumifox.jpg',
  mossling: '/art/creatures/mossling.jpg',
  nimbus: '/art/creatures/nimbus.jpg',
  tidecaller: '/art/creatures/tidecaller.jpg',
  emberling: '/art/creatures/emberling.jpg',
  starwhale: '/art/creatures/starwhale.jpg',
  petalcat: '/art/creatures/petalcat.jpg',
  glimmerbat: '/art/creatures/glimmerbat.jpg',
};

export const SCENE_ART = {
  hero: '/art/scenes/island-hero.jpg',
  clouds: '/art/scenes/cloud-sea.jpg',
} as const;

/** Deterministic crop offsets so a repeated texture never reads as a tiled grid. */
export const TILE_CROPS = ['18% 22%', '62% 38%', '38% 74%', '82% 14%', '46% 92%'] as const;
