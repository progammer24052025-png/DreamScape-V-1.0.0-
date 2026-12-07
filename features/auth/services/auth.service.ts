/**
 * Authentication Service
 * Business logic for user authentication and profile management
 */

import { getSupabaseServerClient } from '@/lib/supabase';
import type { UserProfile } from '@/types';
import { logger } from '@/lib/logger';

/**
 * Get or create user profile
 */
export async function getOrCreateUserProfile(
  userId: string,
  email: string,
  username?: string,
): Promise<UserProfile | null> {
  try {
    const client = getSupabaseServerClient();

    // Try to get existing profile
    const { data: existing } = await client
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (existing) {
      return existing;
    }

    // Create new profile
    const { data: profile, error } = await client
      .from('profiles')
      .insert({
        id: userId,
        email,
        username: username || email.split('@')[0],
        privacy_level: 'public',
      })
      .select()
      .single();

    if (error) {
      logger.error('Failed to create user profile', error);
      return null;
    }

    logger.info('User profile created', { userId });
    return profile;
  } catch (error) {
    logger.error('Error in getOrCreateUserProfile', error);
    return null;
  }
}

/**
 * Get user profile by ID
 */
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    const client = getSupabaseServerClient();

    const { data, error } = await client
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      logger.debug('User profile not found', { userId });
      return null;
    }

    return data;
  } catch (error) {
    logger.error('Error in getUserProfile', error);
    return null;
  }
}

/**
 * Update user profile
 */
export async function updateUserProfile(
  userId: string,
  updates: Partial<UserProfile>,
): Promise<UserProfile | null> {
  try {
    const client = getSupabaseServerClient();

    const { data, error } = await client
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      logger.error('Failed to update user profile', error);
      return null;
    }

    logger.info('User profile updated', { userId });
    return data;
  } catch (error) {
    logger.error('Error in updateUserProfile', error);
    return null;
  }
}

/**
 * Search for public user profiles
 */
export async function searchUserProfiles(query: string, limit: number = 10): Promise<UserProfile[]> {
  try {
    const client = getSupabaseServerClient();

    const { data, error } = await client
      .from('profiles')
      .select('id, email, username, avatar_url, bio, created_at')
      .or(`username.ilike.%${query}%,email.ilike.%${query}%`)
      .eq('privacy_level', 'public')
      .limit(limit);

    if (error) {
      logger.error('Failed to search user profiles', error);
      return [];
    }

    return data || [];
  } catch (error) {
    logger.error('Error in searchUserProfiles', error);
    return [];
  }
}

/**
 * Check if username is available
 */
export async function isUsernameAvailable(username: string): Promise<boolean> {
  try {
    const client = getSupabaseServerClient();

    const { data } = await client
      .from('profiles')
      .select('id')
      .eq('username', username)
      .single();

    return !data;
  } catch (error) {
    // Assuming error means not found (username is available)
    return true;
  }
}

/**
 * Check if email is registered
 */
export async function isEmailRegistered(email: string): Promise<boolean> {
  try {
    const client = getSupabaseServerClient();

    const { data } = await client
      .from('profiles')
      .select('id')
      .eq('email', email)
      .single();

    return !!data;
  } catch {
    return false;
  }
}
