/**
 * Database Schema - Drizzle ORM Definitions
 * All tables with proper relationships and constraints
 * RLS (Row-Level Security) policies defined separately in migrations
 */

import {
  pgTable,
  text,
  uuid,
  timestamp,
  integer,
  numeric,
  boolean,
  jsonb,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

/**
 * Users/Profiles - Linked to Supabase auth.users
 */
export const profiles = pgTable(
  'profiles',
  {
    id: uuid('id').primaryKey(),
    email: text('email').notNull().unique(),
    username: text('username').notNull().unique(),
    avatar_url: text('avatar_url'),
    bio: text('bio'),
    privacy_level: text('privacy_level').notNull().default('public'),
    created_at: timestamp('created_at').notNull().defaultNow(),
    updated_at: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => {
    return {
      idx_profiles_email: index('idx_profiles_email').on(table.email),
      idx_profiles_username: index('idx_profiles_username').on(table.username),
    };
  },
);

/**
 * Islands - Personal worlds
 * Constraint: One island per user
 */
export const islands = pgTable(
  'islands',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    owner_id: uuid('owner_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' })
      .unique(),
    name: text('name').notNull(),
    biome: text('biome').notNull(),
    theme: text('theme').notNull(),
    level: integer('level').notNull().default(1),
    description: text('description'),
    created_at: timestamp('created_at').notNull().defaultNow(),
    updated_at: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => {
    return {
      idx_islands_owner_id: index('idx_islands_owner_id').on(table.owner_id),
    };
  },
);

/**
 * Creatures - Companion creatures
 * Constraint: One creature per user
 */
export const creatures = pgTable(
  'creatures',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    owner_id: uuid('owner_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' })
      .unique(),
    name: text('name').notNull(),
    species: text('species').notNull(),
    mood: text('mood').notNull().default('neutral'),
    bond_level: integer('bond_level').notNull().default(0),
    evolution_stage: integer('evolution_stage').notNull().default(1),
    experience: integer('experience').notNull().default(0),
    last_interaction: timestamp('last_interaction'),
    created_at: timestamp('created_at').notNull().defaultNow(),
    updated_at: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => {
    return {
      idx_creatures_owner_id: index('idx_creatures_owner_id').on(table.owner_id),
    };
  },
);

/**
 * Memories - Recorded moments and thoughts
 */
export const memories = pgTable(
  'memories',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    owner_id: uuid('owner_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    island_id: uuid('island_id')
      .notNull()
      .references(() => islands.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    content: text('content').notNull(),
    memory_type: text('memory_type').notNull(),
    image_url: text('image_url'),
    mood_tag: text('mood_tag').notNull(),
    visibility: text('visibility').notNull().default('private'),
    created_at: timestamp('created_at').notNull().defaultNow(),
    updated_at: timestamp('updated_at').notNull().defaultNow(),
    deleted_at: timestamp('deleted_at'),
  },
  (table) => {
    return {
      idx_memories_owner_id: index('idx_memories_owner_id').on(table.owner_id),
      idx_memories_island_id: index('idx_memories_island_id').on(table.island_id),
      idx_memories_created_at: index('idx_memories_created_at').on(table.created_at),
    };
  },
);

/**
 * Decorations - Objects placed on islands
 * Constraint: Max 500 decorations per island
 */
export const decorations = pgTable(
  'decorations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    owner_id: uuid('owner_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    island_id: uuid('island_id')
      .notNull()
      .references(() => islands.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    type: text('type').notNull(),
    position_x: numeric('position_x').notNull(),
    position_y: numeric('position_y').notNull(),
    position_z: numeric('position_z').notNull(),
    rotation_x: numeric('rotation_x').notNull().default('0'),
    rotation_y: numeric('rotation_y').notNull().default('0'),
    rotation_z: numeric('rotation_z').notNull().default('0'),
    scale: numeric('scale').notNull().default('1'),
    created_at: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => {
    return {
      idx_decorations_island_id: index('idx_decorations_island_id').on(table.island_id),
    };
  },
);

/**
 * Collections - Items collected by users
 */
export const collections = pgTable(
  'collections',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    owner_id: uuid('owner_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    category: text('category').notNull(),
    name: text('name').notNull(),
    rarity: text('rarity').notNull(),
    acquired_at: timestamp('acquired_at').notNull().defaultNow(),
  },
  (table) => {
    return {
      idx_collections_owner_id: index('idx_collections_owner_id').on(table.owner_id),
      idx_collections_category: index('idx_collections_category').on(table.category),
    };
  },
);

/**
 * Discoveries - Found items and achievements
 */
export const discoveries = pgTable(
  'discoveries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    user_id: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    discovery_type: text('discovery_type').notNull(),
    description: text('description').notNull(),
    reward: integer('reward'),
    created_at: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => {
    return {
      idx_discoveries_user_id: index('idx_discoveries_user_id').on(table.user_id),
    };
  },
);

/**
 * Visitor Traces - Messages from island visitors
 * Constraint: Max 1000 traces per island, 90-day archive
 */
export const visitor_traces = pgTable(
  'visitor_traces',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    island_id: uuid('island_id')
      .notNull()
      .references(() => islands.id, { onDelete: 'cascade' }),
    visitor_id: uuid('visitor_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    visitor_name: text('visitor_name').notNull(),
    trace_type: text('trace_type').notNull(),
    message: text('message').notNull(),
    created_at: timestamp('created_at').notNull().defaultNow(),
    archived_at: timestamp('archived_at'),
  },
  (table) => {
    return {
      idx_visitor_traces_island_id: index('idx_visitor_traces_island_id').on(table.island_id),
      idx_visitor_traces_created_at: index('idx_visitor_traces_created_at').on(
        table.created_at,
      ),
    };
  },
);

/**
 * Achievements - Unlocked achievements
 * Constraint: No duplicate achievements per user
 */
export const achievements = pgTable(
  'achievements',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    user_id: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    achievement_key: text('achievement_key').notNull(),
    unlocked_at: timestamp('unlocked_at').notNull().defaultNow(),
  },
  (table) => {
    return {
      idx_achievements_user_id: index('idx_achievements_user_id').on(table.user_id),
      unq_achievements_user_key: uniqueIndex('unq_achievements_user_key').on(
        table.user_id,
        table.achievement_key,
      ),
    };
  },
);

/**
 * Events - Time-limited events
 */
export const events = pgTable(
  'events',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: text('name').notNull(),
    description: text('description').notNull(),
    start_date: timestamp('start_date').notNull(),
    end_date: timestamp('end_date').notNull(),
    status: text('status').notNull().default('upcoming'),
    created_at: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => {
    return {
      idx_events_status: index('idx_events_status').on(table.status),
      idx_events_start_date: index('idx_events_start_date').on(table.start_date),
    };
  },
);

/**
 * Notifications - User notifications
 */
export const notifications = pgTable(
  'notifications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    user_id: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    type: text('type').notNull(),
    title: text('title').notNull(),
    message: text('message').notNull(),
    is_read: boolean('is_read').notNull().default(false),
    data: jsonb('data'),
    created_at: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => {
    return {
      idx_notifications_user_id: index('idx_notifications_user_id').on(table.user_id),
      idx_notifications_created_at: index('idx_notifications_created_at').on(table.created_at),
    };
  },
);

/**
 * User Settings
 */
export const user_settings = pgTable(
  'user_settings',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    user_id: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' })
      .unique(),
    audio_enabled: boolean('audio_enabled').notNull().default(true),
    notifications_enabled: boolean('notifications_enabled').notNull().default(true),
    privacy_level: text('privacy_level').notNull().default('public'),
  },
  (table) => {
    return {
      idx_user_settings_user_id: index('idx_user_settings_user_id').on(table.user_id),
    };
  },
);

/**
 * Event Participations
 * Constraint: No duplicate participants per event
 */
export const event_participations = pgTable(
  'event_participations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    event_id: uuid('event_id')
      .notNull()
      .references(() => events.id, { onDelete: 'cascade' }),
    user_id: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    participated_at: timestamp('participated_at').notNull().defaultNow(),
  },
  (table) => {
    return {
      idx_event_participations_event_id: index('idx_event_participations_event_id').on(
        table.event_id,
      ),
      unq_event_participations: uniqueIndex('unq_event_participations').on(
        table.event_id,
        table.user_id,
      ),
    };
  },
);
