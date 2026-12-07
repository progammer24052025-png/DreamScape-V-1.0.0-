/**
 * DreamScape — Game Content Catalog
 * All tunable game data lives here so the world feels authored, not random.
 */

export type BiomeId = 'meadow' | 'forest' | 'shore' | 'peaks' | 'nebula';
export type TerrainId = 'grass' | 'sand' | 'water' | 'stone' | 'blossom' | 'path';
export type ItemCategory = 'nature' | 'dwell' | 'wonder' | 'life';

export interface Biome {
  id: BiomeId;
  name: string;
  emoji: string;
  blurb: string;
  sky: string;
  sea: string;
  accent: string;
  palette: TerrainId[];
}

export const BIOMES: Biome[] = [
  {
    id: 'meadow',
    name: 'Sunlit Meadow',
    emoji: '🌾',
    blurb: 'Warm grass, drifting petals and long golden afternoons.',
    sky: 'linear-gradient(180deg,#2a2350 0%,#6f5ba8 45%,#f0b98a 100%)',
    sea: '#8fd6c4',
    accent: '#ffd966',
    palette: ['grass', 'grass', 'blossom', 'path', 'water', 'sand'],
  },
  {
    id: 'forest',
    name: 'Whispering Forest',
    emoji: '🌲',
    blurb: 'Ancient trees trading secrets with the fireflies.',
    sky: 'linear-gradient(180deg,#0d1a24 0%,#1f4a45 55%,#7fbf8a 100%)',
    sea: '#5fb8ad',
    accent: '#7cc576',
    palette: ['grass', 'grass', 'stone', 'water', 'path', 'blossom'],
  },
  {
    id: 'shore',
    name: 'Moonlit Shore',
    emoji: '🌊',
    blurb: 'Soft tides, salt wind and shells full of old songs.',
    sky: 'linear-gradient(180deg,#101a3a 0%,#2f5f9e 50%,#9fd9ef 100%)',
    sea: '#7fe7ff',
    accent: '#7fe7ff',
    palette: ['sand', 'sand', 'water', 'water', 'path', 'grass'],
  },
  {
    id: 'peaks',
    name: 'Cloudpeak Ridge',
    emoji: '🏔️',
    blurb: 'High air, quiet stone and stars that feel close enough to touch.',
    sky: 'linear-gradient(180deg,#1a1730 0%,#4a4c7a 55%,#c9c4e8 100%)',
    sea: '#a8d0e6',
    accent: '#c9c4e8',
    palette: ['stone', 'stone', 'grass', 'path', 'water', 'sand'],
  },
  {
    id: 'nebula',
    name: 'Nebula Garden',
    emoji: '🌌',
    blurb: 'A floating garden where dreams are grown like flowers.',
    sky: 'linear-gradient(180deg,#120b2e 0%,#4a1f7a 55%,#c86fb4 100%)',
    sea: '#8e7cff',
    accent: '#ffb5d5',
    palette: ['blossom', 'water', 'stone', 'grass', 'path', 'sand'],
  },
];

export const BIOME_BY_ID: Record<BiomeId, Biome> = BIOMES.reduce(
  (acc, biome) => ({ ...acc, [biome.id]: biome }),
  {} as Record<BiomeId, Biome>,
);

export const TERRAIN: Record<
  TerrainId,
  { name: string; emoji: string; swatch: string; top: string }
> = {
  grass: { name: 'Meadow', emoji: '🌿', swatch: '#7cc576', top: '#8fd98a' },
  sand: { name: 'Sand', emoji: '🏖️', swatch: '#f0d9a8', top: '#f7e6c2' },
  water: { name: 'Water', emoji: '💧', swatch: '#7fe7ff', top: '#a5f0ff' },
  stone: { name: 'Stone', emoji: '🪨', swatch: '#b8b6c8', top: '#d3d1e0' },
  blossom: { name: 'Blossom', emoji: '🌸', swatch: '#ffb5d5', top: '#ffcbe2' },
  path: { name: 'Path', emoji: '🛤️', swatch: '#d9c3a2', top: '#e8d6bb' },
};

export const TERRAIN_IDS = Object.keys(TERRAIN) as TerrainId[];

export interface Item {
  id: string;
  name: string;
  emoji: string;
  category: ItemCategory;
  cost: number;
  /** Number of discoveries required before this item can be placed. */
  unlock: number;
  lore: string;
}

const itemList: Item[] = [
  {
    id: 'sapling',
    name: 'Sapling',
    emoji: '🌱',
    category: 'nature',
    cost: 0,
    unlock: 0,
    lore: 'Every world starts with one brave little sprout.',
  },
  {
    id: 'tree',
    name: 'Dream Tree',
    emoji: '🌳',
    category: 'nature',
    cost: 0,
    unlock: 0,
    lore: 'Its leaves hum when the wind remembers you.',
  },
  {
    id: 'pine',
    name: 'Whisper Pine',
    emoji: '🌲',
    category: 'nature',
    cost: 0,
    unlock: 0,
    lore: 'Hold a shell to its bark to hear old visitors.',
  },
  {
    id: 'blossomtree',
    name: 'Blossom Tree',
    emoji: '🌸',
    category: 'nature',
    cost: 6,
    unlock: 0,
    lore: 'Petals fall upwards here.',
  },
  {
    id: 'mushroom',
    name: 'Glow Mushroom',
    emoji: '🍄',
    category: 'nature',
    cost: 4,
    unlock: 0,
    lore: 'Light for creatures who are afraid of the dark.',
  },
  {
    id: 'rock',
    name: 'Wishing Stone',
    emoji: '🪨',
    category: 'nature',
    cost: 0,
    unlock: 0,
    lore: 'A small wish pressed into granite.',
  },
  {
    id: 'flowers',
    name: 'Wildflowers',
    emoji: '🌷',
    category: 'nature',
    cost: 2,
    unlock: 0,
    lore: 'Bees that dream, too.',
  },
  {
    id: 'herb',
    name: 'Sleep Herb',
    emoji: '🌾',
    category: 'nature',
    cost: 2,
    unlock: 2,
    lore: 'Creatures nap twice as sweetly nearby.',
  },
  {
    id: 'cabin',
    name: 'Dream Cabin',
    emoji: '🏡',
    category: 'dwell',
    cost: 12,
    unlock: 0,
    lore: 'A room that keeps your favourite weather inside.',
  },
  {
    id: 'tent',
    name: 'Wanderer Tent',
    emoji: '⛺',
    category: 'dwell',
    cost: 6,
    unlock: 0,
    lore: 'Visitors always feel welcome here.',
  },
  {
    id: 'tower',
    name: 'Star Tower',
    emoji: '🗼',
    category: 'dwell',
    cost: 18,
    unlock: 3,
    lore: 'From the top you can see tomorrow.',
  },
  {
    id: 'lantern',
    name: 'Lantern Post',
    emoji: '🏮',
    category: 'wonder',
    cost: 3,
    unlock: 0,
    lore: 'It lights itself when someone is thinking of you.',
  },
  {
    id: 'campfire',
    name: 'Campfire',
    emoji: '🔥',
    category: 'wonder',
    cost: 5,
    unlock: 1,
    lore: 'Stories taste better toasted.',
  },
  {
    id: 'fountain',
    name: 'Wish Fountain',
    emoji: '⛲',
    category: 'wonder',
    cost: 14,
    unlock: 2,
    lore: 'Every coin becomes a firefly.',
  },
  {
    id: 'carousel',
    name: 'Dream Carousel',
    emoji: '🎠',
    category: 'wonder',
    cost: 30,
    unlock: 5,
    lore: 'The horses remember everyone who rode them.',
  },
  {
    id: 'kite',
    name: 'Kite',
    emoji: '🪁',
    category: 'wonder',
    cost: 4,
    unlock: 0,
    lore: 'Tied to the sky with a thread of hope.',
  },
  {
    id: 'moon',
    name: 'Pocket Moon',
    emoji: '🌙',
    category: 'wonder',
    cost: 22,
    unlock: 4,
    lore: 'A moon that only your island can see.',
  },
  {
    id: 'crystal',
    name: 'Star Crystal',
    emoji: '✨',
    category: 'wonder',
    cost: 16,
    unlock: 3,
    lore: 'Formed from a wish that finally came true.',
  },
  {
    id: 'bench',
    name: 'Listening Bench',
    emoji: '🪑',
    category: 'dwell',
    cost: 3,
    unlock: 0,
    lore: 'Sit here. The island will tell you things.',
  },
  {
    id: 'swing',
    name: 'Cloud Swing',
    emoji: '🎪',
    category: 'dwell',
    cost: 9,
    unlock: 1,
    lore: 'Pump your legs and the clouds come closer.',
  },
  {
    id: 'shell',
    name: 'Singing Shell',
    emoji: '🐚',
    category: 'life',
    cost: 2,
    unlock: 0,
    lore: 'Recording of the sea, from a very polite ocean.',
  },
  {
    id: 'beehive',
    name: 'Honey Hollow',
    emoji: '🍯',
    category: 'life',
    cost: 8,
    unlock: 2,
    lore: 'Home to bees who pay rent in sweetness.',
  },
  {
    id: 'butterfly',
    name: 'Butterfly Bush',
    emoji: '🦋',
    category: 'life',
    cost: 5,
    unlock: 1,
    lore: 'A hundred tiny visitors with wings.',
  },
  {
    id: 'pond',
    name: 'Starlight Pond',
    emoji: '🌊',
    category: 'life',
    cost: 20,
    unlock: 4,
    lore: 'Reflects a sky that has not happened yet.',
  },
];

export const ITEMS: Record<string, Item> = itemList.reduce(
  (acc, item) => ({ ...acc, [item.id]: item }),
  {} as Record<string, Item>,
);

export const ITEM_IDS = itemList.map((item) => item.id);
export const ITEM_BY_EMOJI: Record<string, Item> = itemList.reduce(
  (acc, item) => ({ ...acc, [item.emoji]: item }),
  {} as Record<string, Item>,
);

export type SpeciesId =
  | 'lumifox'
  | 'mossling'
  | 'nimbus'
  | 'tidecaller'
  | 'emberling'
  | 'starwhale'
  | 'petalcat'
  | 'glimmerbat';

export type CareAction = 'pet' | 'feed' | 'play' | 'sing';

export interface Species {
  id: SpeciesId;
  name: string;
  emoji: string;
  element: string;
  trait: string;
  blurb: string;
  aura: string;
  likes: CareAction[];
  stages: [string, string, string, string];
}

const speciesList: Species[] = [
  {
    id: 'lumifox',
    name: 'Lumifox',
    emoji: '🦊',
    element: 'Moonlight',
    trait: 'Curious',
    blurb: 'Collects lost thoughts and arranges them into small constellations.',
    aura: '#ffb46b',
    likes: ['play', 'pet'],
    stages: ['Pup', 'Flickertail', 'Glowfox', 'Aurora Fox'],
  },
  {
    id: 'mossling',
    name: 'Mossling',
    emoji: '🐢',
    element: 'Moss',
    trait: 'Patient',
    blurb: 'Moves slowly on purpose, so it never misses anything.',
    aura: '#7cc576',
    likes: ['feed', 'pet'],
    stages: ['Sproutshell', 'Mossling', 'Bloomshell', 'Elder Grove'],
  },
  {
    id: 'nimbus',
    name: 'Nimbus',
    emoji: '🐑',
    element: 'Cloud',
    trait: 'Dreamy',
    blurb: 'Made of the fluffiest cloud in the sky. Hums when it rains.',
    aura: '#cfd8ff',
    likes: ['sing', 'feed'],
    stages: ['Wisp', 'Nimbus', 'Cumulus', 'Stormheart'],
  },
  {
    id: 'tidecaller',
    name: 'Tidecaller',
    emoji: '🐙',
    element: 'Tide',
    trait: 'Playful',
    blurb: 'Eight arms, eight hobbies, one favourite: making you laugh.',
    aura: '#7fe7ff',
    likes: ['play', 'sing'],
    stages: ['Ripple', 'Tidecaller', 'Currentkeeper', 'Deepchime'],
  },
  {
    id: 'emberling',
    name: 'Emberling',
    emoji: '🐲',
    element: 'Ember',
    trait: 'Brave',
    blurb: 'Sneezes sparks. Guards your island while you sleep.',
    aura: '#ff9b7a',
    likes: ['feed', 'play'],
    stages: ['Cinder', 'Emberling', 'Flarewing', 'Sunscale'],
  },
  {
    id: 'starwhale',
    name: 'Starwhale',
    emoji: '🐋',
    element: 'Cosmos',
    trait: 'Gentle',
    blurb: 'Swims through the sky and sings to falling stars.',
    aura: '#8e7cff',
    likes: ['sing', 'pet'],
    stages: ['Minnow', 'Starwhale', 'Skywhale', 'Galaxies'],
  },
  {
    id: 'petalcat',
    name: 'Petalcat',
    emoji: '🐈',
    element: 'Blossom',
    trait: 'Affectionate',
    blurb: 'Leaves a trail of petals and a warm spot on your heart.',
    aura: '#ffb5d5',
    likes: ['pet', 'feed'],
    stages: ['Kitten', 'Petalcat', 'Rosewhisker', 'Bloomqueen'],
  },
  {
    id: 'glimmerbat',
    name: 'Glimmerbat',
    emoji: '🦇',
    element: 'Dusk',
    trait: 'Mischievous',
    blurb: 'Hides tiny treasures in your hair and giggles about it.',
    aura: '#c9a6ff',
    likes: ['play', 'sing'],
    stages: ['Flitter', 'Glimmerbat', 'Nightwing', 'Eclipse'],
  },
];

export const SPECIES: Species[] = speciesList;
export const SPECIES_BY_ID: Record<SpeciesId, Species> = speciesList.reduce(
  (acc, species) => ({ ...acc, [species.id]: species }),
  {} as Record<SpeciesId, Species>,
);

export const BOND_STAGES = [0, 80, 240, 560] as const;
export const BOND_TITLES = ['New friends', 'Trusted', 'Bonded', 'Soulbound'] as const;

export type Rarity = 'common' | 'uncommon' | 'rare' | 'legendary';

export const RARITY_STYLE: Record<Rarity, { label: string; color: string }> = {
  common: { label: 'Common', color: '#c9d3e8' },
  uncommon: { label: 'Uncommon', color: '#7cc576' },
  rare: { label: 'Rare', color: '#7fe7ff' },
  legendary: { label: 'Legendary', color: '#ffd966' },
};

export interface Artifact {
  id: string;
  name: string;
  emoji: string;
  rarity: Rarity;
  lore: string;
}

export const ARTIFACTS: Artifact[] = [
  {
    id: 'dewglass',
    name: 'Dewglass Shard',
    emoji: '💠',
    rarity: 'common',
    lore: 'A drop of morning that decided to stay.',
  },
  {
    id: 'feather',
    name: 'Drift Feather',
    emoji: '🪶',
    rarity: 'common',
    lore: 'It points toward whatever you are missing.',
  },
  {
    id: 'pebble',
    name: 'Moon Pebble',
    emoji: '🪨',
    rarity: 'common',
    lore: 'Warm in your hand, even in winter.',
  },
  {
    id: 'shellbell',
    name: 'Shell Bell',
    emoji: '🔔',
    rarity: 'uncommon',
    lore: 'Rings only when the tide is homesick.',
  },
  {
    id: 'seed',
    name: 'Sleeping Seed',
    emoji: '🌰',
    rarity: 'uncommon',
    lore: 'Dreams of the tree it will become.',
  },
  {
    id: 'lanternmoth',
    name: 'Lantern Moth',
    emoji: '🦋',
    rarity: 'uncommon',
    lore: 'Carries a light it borrowed and never returned.',
  },
  {
    id: 'compass',
    name: 'Wandering Compass',
    emoji: '🧭',
    rarity: 'rare',
    lore: 'Never points north. Points where you need to go.',
  },
  {
    id: 'inkwell',
    name: 'Cloud Inkwell',
    emoji: '🖋️',
    rarity: 'rare',
    lore: 'Write a wish and the sky takes it seriously.',
  },
  {
    id: 'musicbox',
    name: 'Hollow Music Box',
    emoji: '🎵',
    rarity: 'rare',
    lore: 'Plays the song you were about to think of.',
  },
  {
    id: 'key',
    name: 'Key of Small Doors',
    emoji: '🗝️',
    rarity: 'rare',
    lore: 'Opens doors you did not know were there.',
  },
  {
    id: 'starheart',
    name: 'Star Heart',
    emoji: '⭐',
    rarity: 'legendary',
    lore: 'The first dream ever dreamt, still beating.',
  },
  {
    id: 'crown',
    name: 'Crown of Quiet',
    emoji: '👑',
    rarity: 'legendary',
    lore: 'Worn by whoever the island trusts most.',
  },
  {
    id: 'hourglass',
    name: 'Patient Hourglass',
    emoji: '⏳',
    rarity: 'legendary',
    lore: 'The sand falls slower when you are happy.',
  },
];

export const ARTIFACT_BY_ID: Record<string, Artifact> = ARTIFACTS.reduce(
  (acc, artifact) => ({ ...acc, [artifact.id]: artifact }),
  {} as Record<string, Artifact>,
);

export type MetricKey =
  | 'placed'
  | 'care'
  | 'visits'
  | 'memories'
  | 'discoveries'
  | 'bond'
  | 'streak';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  emoji: string;
  metric: MetricKey;
  target: number;
  reward: number;
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-seed',
    name: 'First Seed',
    description: 'Place your very first decoration.',
    emoji: '🌱',
    metric: 'placed',
    target: 1,
    reward: 3,
  },
  {
    id: 'gardener',
    name: 'Gardener',
    description: 'Place 10 decorations.',
    emoji: '🌷',
    metric: 'placed',
    target: 10,
    reward: 8,
  },
  {
    id: 'worldsmith',
    name: 'Worldsmith',
    description: 'Place 40 decorations.',
    emoji: '🏝️',
    metric: 'placed',
    target: 40,
    reward: 20,
  },
  {
    id: 'gentle-hands',
    name: 'Gentle Hands',
    description: 'Care for a creature 10 times.',
    emoji: '🫶',
    metric: 'care',
    target: 10,
    reward: 8,
  },
  {
    id: 'kindred',
    name: 'Kindred Spirit',
    description: 'Care for a creature 50 times.',
    emoji: '💞',
    metric: 'care',
    target: 50,
    reward: 20,
  },
  {
    id: 'wanderer',
    name: 'Wanderer',
    description: 'Visit 3 dream islands.',
    emoji: '🧭',
    metric: 'visits',
    target: 3,
    reward: 10,
  },
  {
    id: 'far-traveler',
    name: 'Far Traveler',
    description: 'Visit 12 dream islands.',
    emoji: '🌍',
    metric: 'visits',
    target: 12,
    reward: 25,
  },
  {
    id: 'keeper',
    name: 'Keeper of Moments',
    description: 'Write 5 memories.',
    emoji: '📖',
    metric: 'memories',
    target: 5,
    reward: 12,
  },
  {
    id: 'garden-mind',
    name: 'Garden Mind',
    description: 'Write 20 memories.',
    emoji: '🌻',
    metric: 'memories',
    target: 20,
    reward: 30,
  },
  {
    id: 'curator',
    name: 'Curator',
    description: 'Discover 5 artifacts.',
    emoji: '🏺',
    metric: 'discoveries',
    target: 5,
    reward: 15,
  },
  {
    id: 'legend-keeper',
    name: 'Legend Keeper',
    description: 'Discover 12 artifacts.',
    emoji: '📜',
    metric: 'discoveries',
    target: 12,
    reward: 40,
  },
  {
    id: 'soulbound',
    name: 'Soulbound',
    description: 'Reach the final bond stage with a creature.',
    emoji: '✨',
    metric: 'bond',
    target: 560,
    reward: 35,
  },
  {
    id: 'returning',
    name: 'The Island Remembers You',
    description: 'Return for 7 days in a row.',
    emoji: '🌙',
    metric: 'streak',
    target: 7,
    reward: 25,
  },
];

export interface Quest {
  id: string;
  label: string;
  metric: 'care' | 'placed' | 'visits' | 'memories' | 'discoveries';
  target: number;
  reward: number;
}

export const QUEST_POOL: Quest[] = [
  { id: 'care-3', label: 'Tend to a creature 3 times', metric: 'care', target: 3, reward: 6 },
  { id: 'place-5', label: 'Place 5 decorations', metric: 'placed', target: 5, reward: 6 },
  { id: 'visit-2', label: 'Visit 2 dream islands', metric: 'visits', target: 2, reward: 7 },
  {
    id: 'memory-1',
    label: 'Write a memory in your journal',
    metric: 'memories',
    target: 1,
    reward: 5,
  },
  { id: 'discover-2', label: 'Discover 2 artifacts', metric: 'discoveries', target: 2, reward: 8 },
  { id: 'care-6', label: 'Tend to a creature 6 times', metric: 'care', target: 6, reward: 10 },
  { id: 'place-12', label: 'Place 12 decorations', metric: 'placed', target: 12, reward: 11 },
];

export interface WorldEvent {
  id: string;
  name: string;
  emoji: string;
  description: string;
  perk: string;
}

export const WORLD_EVENTS: WorldEvent[] = [
  {
    id: 'lantern-tide',
    name: 'Lantern Tide',
    emoji: '🏮',
    description: 'Paper lanterns drift in from a sea you have never seen.',
    perk: 'Discoveries grant double dream essence.',
  },
  {
    id: 'starfall',
    name: 'Starfall',
    emoji: '🌠',
    description: 'The sky is shedding light, gently, like it is tired of holding it.',
    perk: 'Care actions build bond twice as fast.',
  },
  {
    id: 'petal-wind',
    name: 'Petal Wind',
    emoji: '🌸',
    description: 'A warm wind carries petals from every island at once.',
    perk: 'Every memory you write brings a bonus flower.',
  },
  {
    id: 'quiet-hours',
    name: 'Quiet Hours',
    emoji: '🌙',
    description: 'The whole world lowers its voice. Even the waves.',
    perk: 'The daily gift is richer while it lasts.',
  },
  {
    id: 'deep-dream',
    name: 'Deep Dream',
    emoji: '🫧',
    description: 'The ocean is dreaming, and you are inside the dream.',
    perk: 'Rare artifacts appear more often on journeys.',
  },
];

export const DREAMER_NAMES = [
  'Wisp',
  'Juniper',
  'Moth',
  'Sol',
  'Pebble',
  'Aster',
  'Lark',
  'Nori',
  'Vesper',
  'Clover',
  'Onyx',
  'Hazel',
];

export const ISLAND_PREFIXES = [
  'Sleeping',
  'Hollow',
  'Paper',
  'Gentle',
  'Amber',
  'Silver',
  'Quiet',
  'Wandering',
  'Hidden',
  'Velvet',
  'Second',
  'Little',
];

export const ISLAND_NOUNS = [
  'Harbor',
  'Orchard',
  'Lanterns',
  'Tides',
  'Stairs',
  'Meadow',
  'Bell',
  'Garden',
  'Cove',
  'Rooftops',
  'Comet',
  'Hollow',
];

export const ISLAND_NOTES = [
  'Someone here leaves tea out for the wind.',
  'The trees were planted in the shape of an old lullaby.',
  'A path that only appears when you are not looking for it.',
  'Every stone has a name written underneath.',
  'The island hums when you say something true.',
  'There is a bench facing a view that is not there yet.',
  'A flower that blooms when someone is remembered.',
  'The water is warm, even in the coldest month.',
];
