/**
 * Memory Service
 * Business logic for memory management
 */

import { getSupabaseServerClient } from '@/lib/supabase';
import type { Memory, CreateMemoryRequest, UpdateMemoryRequest, PaginatedResponse } from '@/types';
import { logger } from '@/lib/logger';

/**
 * Create a memory
 */
export async function createMemory(
  userId: string,
  islandId: string,
  data: CreateMemoryRequest,
): Promise<Memory | null> {
  try {
    const client = getSupabaseServerClient();

    const { data: memory, error } = await client
      .from('memories')
      .insert({
        owner_id: userId,
        island_id: islandId,
        title: data.title,
        content: data.content,
        memory_type: data.memory_type,
        image_url: data.image_url,
        mood_tag: data.mood_tag,
        visibility: data.visibility,
      })
      .select()
      .single();

    if (error) {
      logger.error('Failed to create memory', error);
      return null;
    }

    logger.info('Memory created', { userId, memoryId: memory.id });
    return memory;
  } catch (error) {
    logger.error('Error in createMemory', error);
    return null;
  }
}

/**
 * Get memory by ID
 */
export async function getMemoryById(memoryId: string): Promise<Memory | null> {
  try {
    const client = getSupabaseServerClient();

    const { data, error } = await client
      .from('memories')
      .select('*')
      .eq('id', memoryId)
      .is('deleted_at', null)
      .single();

    if (error) {
      logger.debug('Memory not found', { memoryId });
      return null;
    }

    return data;
  } catch (error) {
    logger.error('Error in getMemoryById', error);
    return null;
  }
}

/**
 * Get user's memories with pagination
 */
export async function getUserMemories(
  userId: string,
  page: number = 1,
  limit: number = 10,
): Promise<PaginatedResponse<Memory>> {
  try {
    const client = getSupabaseServerClient();
    const offset = (page - 1) * limit;

    // Get total count
    const { count } = await client
      .from('memories')
      .select('id', { count: 'exact' })
      .eq('owner_id', userId)
      .is('deleted_at', null);

    // Get paginated data
    const { data, error } = await client
      .from('memories')
      .select('*')
      .eq('owner_id', userId)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      logger.error('Failed to get user memories', error);
      return { items: [], total: 0, page, limit, hasMore: false };
    }

    const total = count || 0;
    return {
      items: data || [],
      total,
      page,
      limit,
      hasMore: offset + limit < total,
    };
  } catch (error) {
    logger.error('Error in getUserMemories', error);
    return { items: [], total: 0, page, limit, hasMore: false };
  }
}

/**
 * Get island's memories
 */
export async function getIslandMemories(islandId: string): Promise<Memory[]> {
  try {
    const client = getSupabaseServerClient();

    const { data, error } = await client
      .from('memories')
      .select('*')
      .eq('island_id', islandId)
      .eq('visibility', 'public')
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(50); // Max 50 visible memories

    if (error) {
      logger.error('Failed to get island memories', error);
      return [];
    }

    return data || [];
  } catch (error) {
    logger.error('Error in getIslandMemories', error);
    return [];
  }
}

/**
 * Update a memory
 */
export async function updateMemory(
  memoryId: string,
  updates: UpdateMemoryRequest,
): Promise<Memory | null> {
  try {
    const client = getSupabaseServerClient();

    const { data, error } = await client
      .from('memories')
      .update(updates)
      .eq('id', memoryId)
      .select()
      .single();

    if (error) {
      logger.error('Failed to update memory', error);
      return null;
    }

    logger.info('Memory updated', { memoryId });
    return data;
  } catch (error) {
    logger.error('Error in updateMemory', error);
    return null;
  }
}

/**
 * Soft delete a memory
 */
export async function deleteMemory(memoryId: string): Promise<boolean> {
  try {
    const client = getSupabaseServerClient();

    const { error } = await client
      .from('memories')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', memoryId);

    if (error) {
      logger.error('Failed to delete memory', error);
      return false;
    }

    logger.info('Memory deleted', { memoryId });
    return true;
  } catch (error) {
    logger.error('Error in deleteMemory', error);
    return false;
  }
}

/**
 * Search memories by mood tag
 */
export async function searchMemoriesByMood(userId: string, mood: string): Promise<Memory[]> {
  try {
    const client = getSupabaseServerClient();

    const { data, error } = await client
      .from('memories')
      .select('*')
      .eq('owner_id', userId)
      .eq('mood_tag', mood)
      .is('deleted_at', null)
      .order('created_at', { ascending: false });

    if (error) {
      logger.error('Failed to search memories by mood', error);
      return [];
    }

    return data || [];
  } catch (error) {
    logger.error('Error in searchMemoriesByMood', error);
    return [];
  }
}
