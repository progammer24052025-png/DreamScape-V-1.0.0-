/**
 * DreamScape — game engine helpers
 * Pure functions: seeded randomness, daily rhythms, creature growth, achievements.
 */

import {
  ACHIEVEMENTS,
  ARTIFACTS,
  Artifact,
  BIOMES,
  BOND_STAGES,
  BOND_TITLES,
  DREAMER_NAMES,
  ISLAND_NOUNS,
  ISLAND_NOTES,
  ISLAND_PREFIXES,
  ITEM_IDS,
  QUEST_POOL,
  Quest,
  SPECIES,
  Species,
  WORLD_EVENTS,
  WorldEvent,
  type BiomeId,
  type CareAction,
  type Rarity,
} from './content';

export const DAY_MS = 24 * 60 * 60 * 1000;

export function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickFrom<T>(rng: () => number, list: readonly T[]): T {
  return list[Math.floor(rng() * list.length)];
}

export function dayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, '0');
  const d = `${date.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function weekKey(date: Date = new Date()): string {
  const monday = new Date(date);
  const day = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - day);
  return `week-${dayKey(monday)}`;
}

export function isYesterday(previous: string, today: string): boolean {
  return dayKey(new Date(new Date(`${today}T12:00:00`).getTime() - DAY_MS)) === previous;
}

export function currentEvent(date: Date = new Date()): WorldEvent {
  const rng = mulberry32(hashString(weekKey(date)));
  return WORLD_EVENTS[Math.floor(rng() * WORLD_EVENTS.length)];
}

export function dailyQuests(date: Date = new Date()): Quest[] {
  const rng = mulberry32(hashString(`quests-${dayKey(date)}`));
  const pool = [...QUEST_POOL];
  const chosen: Quest[] = [];
  while (chosen.length < 3 && pool.length > 0) {
    const index = Math.floor(rng() * pool.length);
    chosen.push(pool.splice(index, 1)[0]);
  }
  return chosen;
}

export interface BondInfo {
  stage: number;
  title: string;
  stageName: string;
  into: number;
  need: number;
  percent: number;
  isMax: boolean;
}

export function bondInfo(species: Species, xp: number): BondInfo {
  let stage = 0;
  for (let i = BOND_STAGES.length - 1; i >= 0; i -= 1) {
    if (xp >= BOND_STAGES[i]) {
      stage = i;
      break;
    }
  }
  const isMax = stage === BOND_STAGES.length - 1;
  const floor = BOND_STAGES[stage];
  const next = BOND_STAGES[stage + 1] ?? floor;
  const need = Math.max(1, next - floor);
  const into = isMax ? need : Math.min(need, xp - floor);
  return {
    stage,
    title: BOND_TITLES[stage],
    stageName: species.stages[stage],
    into,
    need,
    percent: isMax ? 100 : Math.round((into / need) * 100),
    isMax,
  };
}

export interface CreatureNeeds {
  hunger: number;
  joy: number;
  bondXp: number;
  lastCareAt: number;
  careCount: number;
}

/** Needs drift gently: a creature misses you after a day away, but never catastrophically. */
export function driftNeeds(creature: CreatureNeeds, now: number) {
  const hours = Math.max(0, (now - creature.lastCareAt) / (60 * 60 * 1000));
  const decay = Math.min(55, hours * 1.6);
  return {
    hunger: Math.max(6, Math.round(creature.hunger - decay)),
    joy: Math.max(6, Math.round(creature.joy - decay * 0.8)),
  };
}

export type MoodKey = 'thriving' | 'content' | 'lonely' | 'dreamy';

export function creatureMood(
  hunger: number,
  joy: number,
): { key: MoodKey; label: string; emoji: string } {
  if (hunger > 60 && joy > 60) return { key: 'thriving', label: 'Thriving', emoji: '💖' };
  if (hunger > 35 || joy > 35) return { key: 'content', label: 'Content', emoji: '🙂' };
  if (joy < 30 && hunger < 30) return { key: 'dreamy', label: 'Dreaming', emoji: '😴' };
  return { key: 'lonely', label: 'Missing you', emoji: '🥺' };
}

export interface CareResult {
  bondGain: number;
  essence: number;
  message: string;
}

export function careEffect(
  species: Species,
  needs: { hunger: number; joy: number },
  action: CareAction,
  eventBonus: boolean,
): CareResult {
  const favourite = species.likes.includes(action);
  const base: Record<CareAction, { xp: number; message: string }> = {
    pet: { xp: 4, message: 'purrs and leans into your hand' },
    feed: { xp: 6, message: 'eats happily, then thanks you twice' },
    play: { xp: 7, message: 'bounces around the island with joy' },
    sing: { xp: 5, message: 'hums along in a voice like warm rain' },
  };
  const hungry = action === 'feed' && needs.hunger < 70;
  const playful = action === 'play' && needs.joy < 75;
  const bonus = hungry || playful ? 6 : 2;
  let gain = base[action].xp + bonus;
  if (favourite) gain += 4;
  if (eventBonus) gain = Math.round(gain * 2);
  return {
    bondGain: gain,
    essence: favourite ? 1 : 0,
    message: `${species.name} ${base[action].message}.`,
  };
}

export type DreamScene = { emoji: string; x: number; y: number };

export interface DreamIsland {
  id: string;
  name: string;
  dreamer: string;
  biome: BiomeId;
  species: Species;
  note: string;
  blurb: string;
  scene: DreamScene[];
}

const SCENE_EMOJI = ['🌳', '🌸', '🏮', '⛲', '🪁', '🍄', '🪑', '✨', '🐚', '🎠', '🌙', '🛖'];

export function generateIslands(seedKey: string, count = 6): DreamIsland[] {
  const rng = mulberry32(hashString(`islands-${seedKey}`));
  return Array.from({ length: count }, (_, index) => {
    const biome = pickFrom(rng, BIOMES);
    const species = pickFrom(rng, SPECIES);
    const itemCount = 4 + Math.floor(rng() * 4);
    const scene: DreamScene[] = Array.from({ length: itemCount }, () => ({
      emoji: pickFrom(rng, SCENE_EMOJI),
      x: 8 + Math.round(rng() * 80),
      y: 12 + Math.round(rng() * 70),
    }));
    return {
      id: `${seedKey}-${index}`,
      name: `${pickFrom(rng, ISLAND_PREFIXES)} ${pickFrom(rng, ISLAND_NOUNS)}`,
      dreamer: pickFrom(rng, DREAMER_NAMES),
      biome: biome.id,
      species,
      note: pickFrom(rng, ISLAND_NOTES),
      blurb: `A ${biome.name.toLowerCase()} kept by ${pickFrom(rng, DREAMER_NAMES)}.`,
      scene,
    };
  });
}

const RARITY_WEIGHTS: Record<Rarity, number> = {
  common: 52,
  uncommon: 30,
  rare: 14,
  legendary: 4,
};

export function rollArtifact(seed: string, luck = 0): Artifact {
  const rng = mulberry32(hashString(seed));
  const weights: Record<Rarity, number> = {
    common: RARITY_WEIGHTS.common,
    uncommon: RARITY_WEIGHTS.uncommon,
    rare: RARITY_WEIGHTS.rare + luck * 4,
    legendary: RARITY_WEIGHTS.legendary + luck,
  };
  const total = Object.values(weights).reduce((sum, value) => sum + value, 0);
  let roll = rng() * total;
  let rarity: Rarity = 'common';
  (Object.keys(weights) as Rarity[]).forEach((key) => {
    if (roll > weights[key]) {
      roll -= weights[key];
    } else {
      rarity = key;
    }
  });
  const pool = ARTIFACTS.filter((artifact) => artifact.rarity === rarity);
  return pool[Math.floor(rng() * pool.length)] ?? ARTIFACTS[0];
}

export const RARITY_ESSENCE: Record<Rarity, number> = {
  common: 3,
  uncommon: 5,
  rare: 9,
  legendary: 16,
};

export function achievementTargets(metrics: Record<string, number>) {
  return ACHIEVEMENTS.map((achievement) => {
    const value = metrics[achievement.metric] ?? 0;
    return {
      achievement,
      value,
      percent: Math.min(100, Math.round((value / achievement.target) * 100)),
      complete: value >= achievement.target,
    };
  });
}

export function freeRoamTile(
  items: (string | null)[],
  seed: number,
  creatureEmojiFree: boolean,
): number {
  if (!creatureEmojiFree) return -1;
  const free = items.reduce<number[]>((acc, item, index) => {
    if (!item) acc.push(index);
    return acc;
  }, []);
  if (free.length === 0) return -1;
  return free[Math.abs(seed) % free.length];
}

export function makeWorld(
  biome: BiomeId,
  size = 9,
): { terrain: string[]; items: (string | null)[] } {
  const definition = BIOMES.find((entry) => entry.id === biome) ?? BIOMES[0];
  const rng = mulberry32(hashString(`world-${biome}`));
  const terrain: string[] = [];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const edge = x === 0 || y === 0 || x === size - 1 || y === size - 1;
      if (edge) {
        terrain.push(biome === 'peaks' ? 'stone' : 'water');
      } else if (rng() < 0.12) {
        terrain.push(definition.palette[Math.floor(rng() * definition.palette.length)]);
      } else {
        terrain.push(definition.palette[0]);
      }
    }
  }
  return { terrain, items: Array<string | null>(size * size).fill(null) };
}

export function randomItemForUnlock(seed: string, unlocked: Set<string>): string | null {
  const available = ITEM_IDS.filter((id) => unlocked.has(id));
  if (available.length === 0) return null;
  const rng = mulberry32(hashString(seed));
  return available[Math.floor(rng() * available.length)];
}

export function formatRelative(timestamp: number, now = Date.now()): string {
  const diff = now - timestamp;
  if (diff < 60_000) return 'just now';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < DAY_MS) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / DAY_MS)}d ago`;
}

export function nextEventEndsIn(date = new Date()): string {
  const end = new Date(date);
  const days = (7 - ((end.getDay() + 6) % 7)) % 7;
  end.setDate(end.getDate() + days);
  end.setHours(23, 59, 59, 999);
  const diff = end.getTime() - date.getTime();
  const hours = Math.floor(diff / 3_600_000);
  if (hours < 1) return 'ending soon';
  if (hours < 24) return `${hours}h left`;
  return `${Math.ceil(hours / 24)}d left`;
}
