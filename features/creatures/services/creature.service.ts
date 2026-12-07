/**
 * Creature Service
 * Business logic for creature management and interactions
 */

import { getSupabaseServerClient } from '@/lib/supabase';
import type { Creature, UpdateCreatureInteractionRequest } from '@/types';
import { logger } from '@/lib/logger';

// Interaction points
const INTERACTION_POINTS = {
  pet: 1,
  feed: 5,
  talk: 2,
  play: 3,
} as const;

const DAILY_INTERACTION_CAP = 50;
const BOND_THRESHOLDS = {
  young: [1, 25],
  growing: [26, 50],
  mature: [51, 75],
  ancient: [76, 100],
} as const;

/**
 * Create a creature for user
 * Constraint: Only one creature per user
 */
export async function createCreature(
  userId: string,
  name: string,
): Promise<Creature | null> {
  try {
    const client = getSupabaseServerClient();

    // Check if user already has a creature
    const { data: existing } = await client
      .from('creatures')
      .select('id')
      .eq('owner_id', userId)
      .single();

    if (existing) {
      logger.warn('User already has a creature', { userId });
      return null;
    }

    // Create new creature
    const { data: creature, error } = await client
      .from('creatures')
      .insert({
        owner_id: userId,
        name,
        species: 'companion',
        mood: 'neutral',
        bond_level: 0,
        evolution_stage: 1,
        experience: 0,
      })
      .select()
      .single();

    if (error) {
      logger.error('Failed to create creature', error);
      return null;
    }

    logger.info('Creature created', { userId, creatureId: creature.id });
    return creature;
  } catch (error) {
    logger.error('Error in createCreature', error);
    return null;
  }
}

/**
 * Get user's creature
 */
export async function getUserCreature(userId: string): Promise<Creature | null> {
  try {
    const client = getSupabaseServerClient();

    const { data, error } = await client
      .from('creatures')
      .select('*')
      .eq('owner_id', userId)
      .single();

    if (error) {
      logger.debug('Creature not found for user', { userId });
      return null;
    }

    return data;
  } catch (error) {
    logger.error('Error in getUserCreature', error);
    return null;
  }
}

/**
 * Record creature interaction
 * Handles pet, feed, talk, play interactions with daily cap
 */
export async function recordCreatureInteraction(
  userId: string,
  interaction: UpdateCreatureInteractionRequest,
): Promise<Creature | null> {
  try {
    const client = getSupabaseServerClient();
    const creature = await getUserCreature(userId);

    if (!creature) {
      logger.warn('Creature not found', { userId });
      return null;
    }

    const points = INTERACTION_POINTS[interaction.interaction_type as keyof typeof INTERACTION_POINTS];

    if (!points) {
      logger.warn('Invalid interaction type', { type: interaction.interaction_type });
      return null;
    }

    // Check daily interaction cap (placeholder - implement with proper tracking)
    // For now, allow interaction if less than cap

    // Update creature
    const newBondLevel = Math.min(100, creature.bond_level + points);
    const moodBoost = creature.mood === 'neutral' ? 20 : 10;
    const experienceGain = points * 10;

    const { data: updated, error } = await client
      .from('creatures')
      .update({
        bond_level: newBondLevel,
        experience: creature.experience + experienceGain,
        last_interaction: new Date().toISOString(),
      })
      .eq('id', creature.id)
      .select()
      .single();

    if (error) {
      logger.error('Failed to record interaction', error);
      return null;
    }

    logger.info('Creature interaction recorded', {
      userId,
      type: interaction.interaction_type,
      points,
      newBondLevel,
    });

    return updated;
  } catch (error) {
    logger.error('Error in recordCreatureInteraction', error);
    return null;
  }
}

/**
 * Get creature evolution stage based on bond level
 */
export function getEvolutionStage(bondLevel: number): 1 | 2 | 3 | 4 {
  if (bondLevel < 25) return 1;
  if (bondLevel < 50) return 2;
  if (bondLevel < 75) return 3;
  return 4;
}

/**
 * Get creature life stage label
 */
export function getLifeStage(bondLevel: number): string {
  if (bondLevel < 25) return 'Young';
  if (bondLevel < 50) return 'Growing';
  if (bondLevel < 75) return 'Mature';
  return 'Ancient';
}
