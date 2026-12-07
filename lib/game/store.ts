'use client';

/**
 * DreamScape — local-first game save.
 * Everything the player builds lives in their browser, so the app works
 * completely offline once installed.
 */

import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  ACHIEVEMENTS,
  BiomeId,
  CareAction,
  ITEMS,
  SPECIES_BY_ID,
  SpeciesId,
  type MetricKey,
} from './content';
import {
  bondInfo,
  careEffect,
  currentEvent,
  dailyQuests,
  dayKey,
  driftNeeds,
  generateIslands,
  isYesterday,
  makeWorld,
  rollArtifact,
  RARITY_ESSENCE,
} from './engine';

export interface OwnedCreature {
  id: string;
  species: SpeciesId;
  name: string;
  bondXp: number;
  hunger: number;
  joy: number;
  lastCareAt: number;
  careCount: number;
  adoptedAt: number;
}

export interface MemoryEntry {
  id: string;
  title: string;
  body: string;
  mood: string;
  createdAt: number;
}

export interface TraceEntry {
  id: string;
  islandName: string;
  dreamer: string;
  message: string;
  createdAt: number;
}

export interface Notice {
  id: string;
  emoji: string;
  title: string;
  body: string;
}

interface DayCounters {
  date: string;
  care: number;
  placed: number;
  visits: number;
  memories: number;
  discoveries: number;
}

const emptyDay = (date = dayKey()): DayCounters => ({
  date,
  care: 0,
  placed: 0,
  visits: 0,
  memories: 0,
  discoveries: 0,
});

const WORLD_SIZE = 9;
const CREATURE_COST = 24;
const MAX_CREATURES = 8;

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function notice(emoji: string, title: string, body: string): Notice {
  return { id: uid('notice'), emoji, title, body };
}

export interface GameState {
  hydratedVersion: number;
  playerName: string;
  biome: BiomeId;
  worldName: string;
  terrain: string[];
  items: (string | null)[];
  creatures: OwnedCreature[];
  activeCreatureId: string | null;
  essence: number;
  discoveries: Record<string, number>;
  visited: string[];
  traces: TraceEntry[];
  memories: MemoryEntry[];
  achievements: string[];
  totalVisits: number;
  streakDays: number;
  lastVisit: string;
  day: DayCounters;
  claimedQuests: string[];
  dailyClaimed: string | null;
  soundOn: boolean;
  onboarded: boolean;
  notices: Notice[];
}

export interface GameActions {
  syncDay: () => void;
  startWorld: (input: {
    playerName: string;
    biome: BiomeId;
    worldName: string;
    species: SpeciesId;
    creatureName: string;
  }) => void;
  renamePlayer: (name: string) => void;
  renameWorld: (name: string) => void;
  setBiome: (biome: BiomeId) => void;
  paintTerrain: (index: number, terrain: string) => void;
  placeItem: (index: number, itemId: string) => void;
  removeItem: (index: number) => void;
  adoptCreature: (species: SpeciesId, name: string) => boolean;
  setActiveCreature: (id: string) => void;
  care: (id: string, action: CareAction) => void;
  addMemory: (title: string, body: string, mood: string) => void;
  removeMemory: (id: string) => void;
  visitIsland: (islandId: string) => void;
  explore: (islandId: string) => { name: string; emoji: string } | null;
  leaveTrace: (islandName: string, dreamer: string, message: string) => void;
  claimQuest: (questId: string) => void;
  claimDaily: (amount: number) => void;
  toggleSound: () => void;
  dismissNotice: (id: string) => void;
  resetGame: () => void;
}

export type GameStore = GameState & GameActions;

const initialWorld = makeWorld('meadow', WORLD_SIZE);

const initialState: GameState = {
  hydratedVersion: 1,
  playerName: '',
  biome: 'meadow',
  worldName: 'My Dreamscape',
  terrain: initialWorld.terrain,
  items: initialWorld.items,
  creatures: [],
  activeCreatureId: null,
  essence: 12,
  discoveries: {},
  visited: [],
  traces: [],
  memories: [],
  achievements: [],
  totalVisits: 0,
  streakDays: 1,
  lastVisit: dayKey(),
  day: emptyDay(),
  claimedQuests: [],
  dailyClaimed: null,
  soundOn: true,
  onboarded: false,
  notices: [],
};

export function metricsOf(
  state: Pick<
    GameState,
    'items' | 'creatures' | 'memories' | 'discoveries' | 'totalVisits' | 'streakDays'
  >,
): Record<MetricKey, number> {
  return {
    placed: state.items.filter(Boolean).length,
    care: state.creatures.reduce((sum, creature) => sum + creature.careCount, 0),
    visits: state.totalVisits,
    memories: state.memories.length,
    discoveries: Object.values(state.discoveries).reduce((sum, count) => sum + count, 0),
    bond: state.creatures.reduce((max, creature) => Math.max(max, creature.bondXp), 0),
    streak: state.streakDays,
  };
}

/** Unlock new achievements and pay out their rewards. */
function settle(state: GameState, notices: Notice[]): GameState {
  const metrics = metricsOf(state);
  const unlocked = ACHIEVEMENTS.filter(
    (achievement) =>
      metrics[achievement.metric] >= achievement.target &&
      !state.achievements.includes(achievement.id),
  );
  if (unlocked.length === 0) return state;
  unlocked.forEach((achievement) => {
    notices.push(
      notice(
        achievement.emoji,
        `Achievement — ${achievement.name}`,
        `+${achievement.reward} dream essence. ${achievement.description}`,
      ),
    );
  });
  return {
    ...state,
    achievements: [...state.achievements, ...unlocked.map((achievement) => achievement.id)],
    essence: state.essence + unlocked.reduce((sum, achievement) => sum + achievement.reward, 0),
  };
}

function ensureDay(state: GameState): GameState {
  const today = dayKey();
  if (state.day.date === today && state.lastVisit === today) return state;
  const streakDays = isYesterday(state.lastVisit, today) ? state.streakDays + 1 : 1;
  return {
    ...state,
    lastVisit: today,
    streakDays,
    day: emptyDay(today),
    claimedQuests: [],
    dailyClaimed: null,
  };
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => {
      const commit = (
        updater: (state: GameState, notices: Notice[]) => GameState,
        ...extraNotices: Notice[]
      ) => {
        const notices = [...extraNotices];
        const next = settle(ensureDay(updater(get(), notices)), notices);
        set({ ...next, notices: [...next.notices.slice(-6), ...notices] });
      };

      return {
        ...initialState,

        syncDay: () => {
          const state = get();
          const next = ensureDay(state);
          if (next !== state) set(next);
        },

        startWorld: ({ playerName, biome, worldName, species, creatureName }) => {
          const world = makeWorld(biome, WORLD_SIZE);
          const creature: OwnedCreature = {
            id: uid('creature'),
            species,
            name: creatureName.trim() || SPECIES_BY_ID[species].name,
            bondXp: 0,
            hunger: 72,
            joy: 74,
            lastCareAt: Date.now(),
            careCount: 0,
            adoptedAt: Date.now(),
          };
          const notices = [
            notice('🌱', 'Your world is born', `${worldName} is waiting for its first decoration.`),
            notice(
              '✨',
              'A companion arrives',
              `${creature.name} the ${SPECIES_BY_ID[species].name} has chosen you.`,
            ),
          ];
          const next = settle(
            {
              ...get(),
              playerName: playerName.trim() || 'Dreamer',
              biome,
              worldName: worldName.trim() || 'My Dreamscape',
              terrain: world.terrain,
              items: world.items,
              creatures: [creature],
              activeCreatureId: creature.id,
              onboarded: true,
              essence: 16,
              day: emptyDay(),
            },
            notices,
          );
          set({ ...next, notices });
        },

        renamePlayer: (name) => set({ playerName: name.trim().slice(0, 24) || 'Dreamer' }),
        renameWorld: (name) => set({ worldName: name.trim().slice(0, 32) || 'My Dreamscape' }),

        setBiome: (biome) => {
          commit(
            (state) => {
              const world = makeWorld(biome, WORLD_SIZE);
              return {
                ...state,
                biome,
                terrain: world.terrain,
              };
            },
            notice(
              '🎨',
              'A new sky',
              'Your island has been repainted. Everything you built is still where you left it.',
            ),
          );
        },

        paintTerrain: (index, terrain) => {
          commit((state) => {
            const nextTerrain = [...state.terrain];
            nextTerrain[index] = terrain;
            return { ...state, terrain: nextTerrain };
          });
        },

        placeItem: (index, itemId) => {
          const item = ITEMS[itemId];
          if (!item) return;
          const state = get();
          if (
            item.unlock > Object.values(state.discoveries).reduce((sum, count) => sum + count, 0)
          ) {
            set({
              notices: [
                ...state.notices,
                notice(
                  '🔒',
                  'Still hidden',
                  `Discover ${item.unlock} artifacts to reveal the ${item.name}.`,
                ),
              ],
            });
            return;
          }
          if (state.essence < item.cost) {
            set({
              notices: [
                ...state.notices,
                notice(
                  '💤',
                  'Not enough essence',
                  `${item.name} needs ${item.cost} dream essence.`,
                ),
              ],
            });
            return;
          }
          commit((current) => {
            const items = [...current.items];
            items[index] = itemId;
            return {
              ...current,
              items,
              essence: current.essence - item.cost,
              day: { ...current.day, placed: current.day.placed + 1 },
            };
          });
        },

        removeItem: (index) => {
          commit((state) => {
            const items = [...state.items];
            items[index] = null;
            return { ...state, items };
          });
        },

        adoptCreature: (species, name) => {
          const state = get();
          if (state.creatures.length >= MAX_CREATURES) {
            set({
              notices: [
                ...state.notices,
                notice('🏝️', 'The island is full', 'Your island can hold eight companions.'),
              ],
            });
            return false;
          }
          if (state.creatures.some((creature) => creature.species === species)) {
            set({
              notices: [
                ...state.notices,
                notice('💞', 'Already home', 'This companion already lives on your island.'),
              ],
            });
            return false;
          }
          if (state.essence < CREATURE_COST) {
            if (state.essence < CREATURE_COST) {
              const message = 'A new companion needs ' + CREATURE_COST + ' dream essence.';
              set({ notices: [...state.notices, notice('💤', 'Not enough essence', message)] });
              return false;
            }
            return false;
          }
          const creature: OwnedCreature = {
            id: uid('creature'),
            species,
            name: name.trim().slice(0, 20) || SPECIES_BY_ID[species].name,
            bondXp: 0,
            hunger: 70,
            joy: 72,
            lastCareAt: Date.now(),
            careCount: 0,
            adoptedAt: Date.now(),
          };
          const next = settle(
            {
              ...state,
              creatures: [...state.creatures, creature],
              activeCreatureId: state.activeCreatureId ?? creature.id,
              essence: state.essence - CREATURE_COST,
            },
            [notice('🐾', 'A new friend', `${creature.name} has moved onto ${state.worldName}.`)],
          );
          set(next);
          return true;
        },

        setActiveCreature: (id) => set({ activeCreatureId: id }),

        care: (id, action) => {
          const state = get();
          const creature = state.creatures.find((entry) => entry.id === id);
          if (!creature) return;
          const species = SPECIES_BY_ID[creature.species];
          const now = Date.now();
          const drifted = driftNeeds(creature, now);
          const event = currentEvent().id === 'starfall';
          const result = careEffect(species, drifted, action, event);
          const stageBefore = bondInfo(species, creature.bondXp).stage;
          const bondXp = creature.bondXp + result.bondGain;
          const stageAfter = bondInfo(species, bondXp).stage;

          const notices: Notice[] = [notice(species.emoji, species.name, result.message)];
          if (stageAfter > stageBefore) {
            notices.push(
              notice(
                '🌟',
                `${creature.name} evolved`,
                `Now a ${species.stages[stageAfter]}. Your bond is ${bondInfo(species, bondXp).title.toLowerCase()}.`,
              ),
            );
          }

          const hungerDelta = action === 'feed' ? 26 : action === 'play' ? -6 : 2;
          const joyDelta =
            action === 'pet' ? 10 : action === 'play' ? 18 : action === 'sing' ? 16 : 6;

          const updated: OwnedCreature = {
            ...creature,
            bondXp,
            hunger: Math.min(100, Math.max(0, drifted.hunger + hungerDelta)),
            joy: Math.min(100, Math.max(0, drifted.joy + joyDelta)),
            lastCareAt: now,
            careCount: creature.careCount + 1,
          };

          const next = settle(
            {
              ...state,
              creatures: state.creatures.map((entry) => (entry.id === id ? updated : entry)),
              essence: state.essence + result.essence,
              day: { ...state.day, care: state.day.care + 1 },
            },
            notices,
          );
          set({ ...next, notices: [...next.notices, ...notices] });
        },

        addMemory: (title, body, mood) => {
          if (!body.trim()) return;
          const memory: MemoryEntry = {
            id: uid('memory'),
            title: title.trim() || 'A quiet moment',
            body: body.trim().slice(0, 600),
            mood,
            createdAt: Date.now(),
          };
          const bonus = currentEvent().id === 'petal-wind' ? 3 : 2;
          commit(
            (state) => ({
              ...state,
              memories: [memory, ...state.memories],
              essence: state.essence + bonus,
              day: { ...state.day, memories: state.day.memories + 1 },
            }),
            notice(
              '🌼',
              'Planted in the garden',
              `Your memory is growing a new flower. +${bonus} essence.`,
            ),
          );
        },

        removeMemory: (id) =>
          commit((state) => ({
            ...state,
            memories: state.memories.filter((memory) => memory.id !== id),
          })),

        visitIsland: (islandId) => {
          const state = get();
          if (state.visited.includes(islandId)) return;
          commit((current) => ({
            ...current,
            visited: [...current.visited, islandId],
            totalVisits: current.totalVisits + 1,
            day: { ...current.day, visits: current.day.visits + 1 },
          }));
        },

        explore: (islandId) => {
          const state = get();
          const island = generateIslands(islandId.split('-').slice(0, -1).join('-'), 6).find(
            (entry) => entry.id === islandId,
          );
          const event = currentEvent();
          const luck = event.id === 'deep-dream' ? 2 : 0;
          const artifact = rollArtifact(
            `${islandId}-${state.totalVisits}-${Date.now() % 1000}`,
            luck,
          );
          let essence = RARITY_ESSENCE[artifact.rarity];
          if (event.id === 'lantern-tide') essence *= 2;
          const already = (state.discoveries[artifact.id] ?? 0) > 0;
          commit(
            (current) => ({
              ...current,
              discoveries: {
                ...current.discoveries,
                [artifact.id]: (current.discoveries[artifact.id] ?? 0) + 1,
              },
              essence: current.essence + essence,
              day: { ...current.day, discoveries: current.day.discoveries + 1 },
              visited: current.visited.includes(islandId)
                ? current.visited
                : [...current.visited, islandId],
            }),
            notice(
              artifact.emoji,
              already ? `Another ${artifact.name}` : artifact.name,
              `${artifact.lore} +${essence} essence${island ? ` from ${island.name}` : ''}.`,
            ),
          );
          return { name: artifact.name, emoji: artifact.emoji };
        },

        leaveTrace: (islandName, dreamer, message) => {
          if (!message.trim()) return;
          const trace: TraceEntry = {
            id: uid('trace'),
            islandName,
            dreamer,
            message: message.trim().slice(0, 160),
            createdAt: Date.now(),
          };
          commit(
            (state) => ({
              ...state,
              traces: [trace, ...state.traces].slice(0, 30),
              essence: state.essence + 1,
            }),
            notice(
              '💌',
              'A trace left behind',
              `${dreamer} will find your words on ${islandName}.`,
            ),
          );
        },

        claimQuest: (questId) => {
          const state = get();
          const quest = dailyQuests().find((entry) => entry.id === questId);
          if (!quest || state.claimedQuests.includes(questId)) return;
          const progress = state.day[quest.metric];
          if (progress < quest.target) return;
          commit(
            (current) => ({
              ...current,
              claimedQuests: [...current.claimedQuests, questId],
              essence: current.essence + quest.reward,
            }),
            notice('🎁', 'Quest complete', `${quest.label} — +${quest.reward} dream essence.`),
          );
        },

        claimDaily: (amount) => {
          const state = get();
          const today = dayKey();
          if (state.dailyClaimed === today) return;
          const bonus = currentEvent().id === 'quiet-hours' ? 4 : 0;
          const total = amount + bonus;
          commit(
            (current) => ({
              ...current,
              dailyClaimed: today,
              essence: current.essence + total,
              streakDays: current.streakDays,
            }),
            notice(
              '🌟',
              `Day ${state.streakDays} gift`,
              `+${total} dream essence. The island noticed you came back.`,
            ),
          );
        },

        toggleSound: () => set({ soundOn: !get().soundOn }),

        dismissNotice: (id) => set({ notices: get().notices.filter((entry) => entry.id !== id) }),

        resetGame: () => {
          const world = makeWorld('meadow', WORLD_SIZE);
          set({ ...initialState, terrain: world.terrain, items: world.items, notices: [] });
        },
      };
    },
    {
      name: 'dreamscape.save.v1',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => {
        const { notices, ...rest } = state;
        void notices;
        return rest;
      },
    },
  ),
);

/** True once the local save has been read from the browser. */
export function useGameHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const unsubscribe = useGameStore.persist.onFinishHydration(() => setHydrated(true));
    void useGameStore.persist.rehydrate();
    if (useGameStore.persist.hasHydrated()) setHydrated(true);
    return unsubscribe;
  }, []);
  return hydrated;
}

export { CREATURE_COST, MAX_CREATURES, WORLD_SIZE };
