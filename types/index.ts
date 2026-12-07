/**
 * Core TypeScript Type Definitions
 * Domain types for DreamScape entities
 */

export type UserRole = 'user' | 'moderator' | 'admin';
export type PrivacyLevel = 'private' | 'friends_only' | 'public';
export type MemoryType = 'moment' | 'thought' | 'achievement' | 'milestone' | 'reflection';
export type MoodType = 'happy' | 'peaceful' | 'contemplative' | 'inspired' | 'neutral';
export type CreatureSpecies = 'companion' | 'spirit' | 'guardian' | 'friend';
export type EvolutionStage = 1 | 2 | 3 | 4;
export type BiomeType = 'forest' | 'meadow' | 'beach' | 'mountain' | 'space';
export type DiscoveryType = 'artifact' | 'achievement' | 'creature' | 'location';
export type EventStatus = 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
export type TraceType = 'message' | 'visit' | 'gift' | 'memory';
export type CollectionRarity = 'common' | 'uncommon' | 'rare' | 'legendary';

/**
 * User Profile
 */
export interface UserProfile {
  id: string;
  email: string;
  username: string;
  avatar_url?: string;
  bio?: string;
  privacy_level: PrivacyLevel;
  created_at: string;
  updated_at: string;
}

/**
 * Island - The personal world
 */
export interface Island {
  id: string;
  owner_id: string;
  name: string;
  biome: BiomeType;
  theme: string;
  level: number;
  description?: string;
  created_at: string;
  updated_at: string;
}

/**
 * Creature - The companion/creature on the island
 */
export interface Creature {
  id: string;
  owner_id: string;
  name: string;
  species: CreatureSpecies;
  mood: MoodType;
  bond_level: number;
  evolution_stage: EvolutionStage;
  experience: number;
  last_interaction?: string;
  created_at: string;
  updated_at: string;
}

/**
 * Memory - Recorded moments and thoughts
 */
export interface Memory {
  id: string;
  owner_id: string;
  island_id: string;
  title: string;
  content: string;
  memory_type: MemoryType;
  image_url?: string;
  mood_tag: MoodType;
  visibility: PrivacyLevel;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
}

/**
 * Decoration - Objects placed on the island
 */
export interface Decoration {
  id: string;
  owner_id: string;
  island_id: string;
  name: string;
  type: string;
  position_x: number;
  position_y: number;
  position_z: number;
  rotation_x: number;
  rotation_y: number;
  rotation_z: number;
  scale: number;
  created_at: string;
}

/**
 * Collection - Items collected by user
 */
export interface Collection {
  id: string;
  owner_id: string;
  category: string;
  name: string;
  rarity: CollectionRarity;
  acquired_at: string;
}

/**
 * Discovery - Discovered items/achievements
 */
export interface Discovery {
  id: string;
  user_id: string;
  discovery_type: DiscoveryType;
  description: string;
  reward?: number;
  created_at: string;
}

/**
 * Visitor Trace - Messages/traces left by visitors
 */
export interface VisitorTrace {
  id: string;
  island_id: string;
  visitor_id: string;
  visitor_name: string;
  trace_type: TraceType;
  message: string;
  created_at: string;
  archived_at?: string;
}

/**
 * Achievement - Unlocked achievements
 */
export interface Achievement {
  id: string;
  user_id: string;
  achievement_key: string;
  unlocked_at: string;
}

/**
 * Event - Time-limited events
 */
export interface Event {
  id: string;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  status: EventStatus;
  created_at: string;
}

/**
 * Notification - User notifications
 */
export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  data?: Record<string, unknown>;
  created_at: string;
}

/**
 * User Settings
 */
export interface UserSettings {
  id: string;
  user_id: string;
  audio_enabled: boolean;
  notifications_enabled: boolean;
  privacy_level: PrivacyLevel;
}

/**
 * Event Participation
 */
export interface EventParticipation {
  id: string;
  event_id: string;
  user_id: string;
  participated_at: string;
}

/**
 * API Request/Response DTO types
 */

export interface CreateMemoryRequest {
  title: string;
  content: string;
  memory_type: MemoryType;
  image_url?: string;
  mood_tag: MoodType;
  visibility: PrivacyLevel;
}

export interface UpdateMemoryRequest {
  title?: string;
  content?: string;
  image_url?: string;
  mood_tag?: MoodType;
  visibility?: PrivacyLevel;
}

export interface CreateIslandRequest {
  name: string;
  biome: BiomeType;
  theme: string;
}

export interface UpdateCreatureInteractionRequest {
  interaction_type: 'pet' | 'feed' | 'talk' | 'play';
}

/**
 * Pagination
 */
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}
