/**
 * Island Service
 * Business logic for island management
 */

import { getSupabaseServerClient } from '@/lib/supabase';
import type { Island, CreateIslandRequest } from '@/types';
import { logger } from '@/lib/logger';

/**
 * Create a new island for user
 * Constraint: Only one island per user
 */
export async function createIsland(
  userId: string,
  data: CreateIslandRequest,
): Promise<Island | null> {
  try {
    const client = getSupabaseServerClient();

    // Check if user already has an island
    const { data: existing } = await client
      .from('islands')
      .select('id')
      .eq('owner_id', userId)
      .single();

    if (existing) {
      logger.warn('User already has an island', { userId });
      return null;
    }

    // Create new island
    const { data: island, error } = await client
      .from('islands')
      .insert({
        owner_id: userId,
        name: data.name,
        biome: data.biome,
        theme: data.theme,
        level: 1,
      })
      .select()
      .single();

    if (error) {
      logger.error('Failed to create island', error);
      return null;
    }

    logger.info('Island created', { userId, islandId: island.id });
    return island;
  } catch (error) {
    logger.error('Error in createIsland', error);
    return null;
  }
}

/**
 * Get user's island
 */
export async function getUserIsland(userId: string): Promise<Island | null> {
  try {
    const client = getSupabaseServerClient();

    const { data, error } = await client
      .from('islands')
      .select('*')
      .eq('owner_id', userId)
      .single();

    if (error) {
      logger.debug('Island not found for user', { userId });
      return null;
    }

    return data;
  } catch (error) {
    logger.error('Error in getUserIsland', error);
    return null;
  }
}

/**
 * Update island
 */
export async function updateIsland(
  islandId: string,
  updates: Partial<Island>,
): Promise<Island | null> {
  try {
    const client = getSupabaseServerClient();

    const { data, error } = await client
      .from('islands')
      .update(updates)
      .eq('id', islandId)
      .select()
      .single();

    if (error) {
      logger.error('Failed to update island', error);
      return null;
    }

    return data;
  } catch (error) {
    logger.error('Error in updateIsland', error);
    return null;
  }
}

/**
 * Get island by ID (for public/discovery)
 */
export async function getIslandById(islandId: string): Promise<Island | null> {
  try {
    const client = getSupabaseServerClient();

    const { data, error } = await client
      .from('islands')
      .select('*')
      .eq('id', islandId)
      .single();

    if (error) {
      logger.debug('Island not found', { islandId });
      return null;
    }

    return data;
  } catch (error) {
    logger.error('Error in getIslandById', error);
    return null;
  }
}

/**
 * List public islands for discovery
 */
export async function listPublicIslands(
  limit: number = 10,
  offset: number = 0,
): Promise<Island[]> {
  try {
    const client = getSupabaseServerClient();

    const { data, error } = await client
      .from('islands')
      .select('*')
      .range(offset, offset + limit - 1)
      .order('created_at', { ascending: false });

    if (error) {
      logger.error('Failed to list public islands', error);
      return [];
    }

    return data || [];
  } catch (error) {
    logger.error('Error in listPublicIslands', error);
    return [];
  }
}
