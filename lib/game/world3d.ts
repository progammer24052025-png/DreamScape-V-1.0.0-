/**
 * DreamScape — shared world maths for the 3D island.
 * Keeps the grid <-> world-space conversion in one place so the board, the
 * player and the props all agree on where a tile lives.
 */

import type { TerrainId } from './content';

export const GRID = 9;
export const HALF = (GRID - 1) / 2;

/** Surface height of each terrain kind, in world units. */
/** The saved terrain grid is loose (string) — this narrows it to a real kind. */
export type TerrainRow = (string | null | undefined)[];

const KINDS: TerrainId[] = ['grass', 'sand', 'water', 'stone', 'blossom', 'path'];

export function asTerrain(value: string | null | undefined): TerrainId {
  return value && (KINDS as string[]).includes(value) ? (value as TerrainId) : 'grass';
}

export function tileTerrain(terrain: TerrainRow, index: number): TerrainId {
  return asTerrain(terrain[index]);
}

export const TILE_TOP: Record<TerrainId, number> = {
  grass: 0.32,
  path: 0.3,
  blossom: 0.32,
  sand: 0.26,
  stone: 0.46,
  water: 0.02,
};

export const TILE_HEIGHT: Record<TerrainId, number> = {
  grass: 0.36,
  path: 0.34,
  blossom: 0.36,
  sand: 0.3,
  stone: 0.5,
  water: 0.16,
};

export function tileToWorld(index: number): { x: number; z: number } {
  const col = index % GRID;
  const row = Math.floor(index / GRID);
  return { x: col - HALF, z: row - HALF };
}

export function worldToIndex(x: number, z: number): number | null {
  const col = Math.round(x + HALF);
  const row = Math.round(z + HALF);
  if (col < 0 || col >= GRID || row < 0 || row >= GRID) return null;
  return row * GRID + col;
}

export function terrainAt(terrain: TerrainRow, x: number, z: number): TerrainId {
  const index = worldToIndex(x, z);
  if (index === null) return 'water';
  return tileTerrain(terrain, index);
}

export function isWalkable(terrain: TerrainRow, x: number, z: number): boolean {
  return terrainAt(terrain, x, z) !== 'water';
}

const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);
const smoothStep = (value: number) => value * value * (3 - 2 * value);

/** Tile value at a grid corner, clamped to the island. */
function tileValue(col: number, row: number, pick: (index: number) => number): number {
  const safeCol = Math.min(GRID - 1, Math.max(0, col));
  const safeRow = Math.min(GRID - 1, Math.max(0, row));
  return pick(safeRow * GRID + safeCol);
}

/** Bilinear sample of any per-tile value, smoothed so slopes flow instead of stepping. */
function sampleGrid(x: number, z: number, pick: (index: number) => number): number {
  const fx = x + HALF;
  const fz = z + HALF;
  const col = Math.floor(fx);
  const row = Math.floor(fz);
  const tx = smoothStep(clamp01(fx - col));
  const tz = smoothStep(clamp01(fz - row));
  const near = tileValue(col, row, pick);
  const east = tileValue(col + 1, row, pick);
  const south = tileValue(col, row + 1, pick);
  const southEast = tileValue(col + 1, row + 1, pick);
  const top = near + (east - near) * tx;
  const bottom = south + (southEast - south) * tx;
  return top + (bottom - top) * tz;
}

/** Height of the sculpted ground surface — smooth between tile tops. */
export function surfaceAt(terrain: TerrainRow, x: number, z: number): number {
  return sampleGrid(x, z, (index) => TILE_TOP[tileTerrain(terrain, index)]);
}

/** How much of the surrounding ground is water, 0..1, smoothed the same way. */
export function waterDepthAt(terrain: TerrainRow, x: number, z: number): number {
  return sampleGrid(x, z, (index) => (tileTerrain(terrain, index) === 'water' ? 1 : 0));
}

export function groundAt(terrain: TerrainRow, x: number, z: number): number {
  return surfaceAt(terrain, x, z);
}

/** Nearest dry, empty tile to the middle of the island — where the explorer wakes up. */
export function spawnPoint(
  terrain: TerrainRow,
  items?: (string | null | undefined)[],
): { x: number; z: number } {
  let best = { x: 0, z: 0 };
  let bestScore = Number.POSITIVE_INFINITY;
  for (let index = 0; index < GRID * GRID; index += 1) {
    if (tileTerrain(terrain, index) === 'water') continue;
    const { x, z } = tileToWorld(index);
    const score = Math.hypot(x, z) + (items?.[index] ? 4 : 0);
    if (score < bestScore) {
      bestScore = score;
      best = { x, z };
    }
  }
  return best;
}

/** Stable pseudo-random in [0,1) from an integer, for prop variety. */
export function hash01(seed: number): number {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}
