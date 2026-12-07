/**
 * Supabase Client Initialization
 * Provides server and client-side Supabase instances
 */

import { createClient } from '@supabase/supabase-js';
import { env } from './env';
import { logger } from './logger';

// Server-side client with service role key (for admin operations)
let serverClient: ReturnType<typeof createClient> | null = null;

export function getSupabaseServerClient() {
  if (!serverClient) {
    try {
      serverClient = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      });
      logger.debug('Supabase server client initialized');
    } catch (error) {
      logger.error('Failed to initialize Supabase server client', error);
      throw error;
    }
  }
  return serverClient;
}

// Client-side client with anon key (for public access)
let clientClient: ReturnType<typeof createClient> | null = null;

export function getSupabaseClientSide() {
  if (typeof window === 'undefined') {
    throw new Error('Supabase client should only be used on client-side');
  }

  if (!clientClient) {
    try {
      clientClient = createClient(env.supabaseUrl, env.supabaseAnonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
        },
      });
      logger.debug('Supabase client-side initialized');
    } catch (error) {
      logger.error('Failed to initialize Supabase client-side', error);
      throw error;
    }
  }
  return clientClient;
}

/**
 * Health check for Supabase connection
 */
export async function checkSupabaseHealth(): Promise<{
  connected: boolean;
  latency: number;
  error?: string;
}> {
  try {
    const startTime = Date.now();
    const client = getSupabaseServerClient();

    // Attempt a simple query to verify connection
    const { error } = await client.from('profiles').select('count').limit(1);

    const latency = Date.now() - startTime;

    if (error) {
      return {
        connected: false,
        latency,
        error: error.message,
      };
    }

    return {
      connected: true,
      latency,
    };
  } catch (error) {
    return {
      connected: false,
      latency: -1,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Verify user authentication
 */
export async function verifyUserAuth(token: string) {
  try {
    const client = getSupabaseServerClient();
    const {
      data: { user },
      error,
    } = await client.auth.getUser(token);

    if (error || !user) {
      return null;
    }

    return user;
  } catch (error) {
    logger.error('Failed to verify user auth', error);
    return null;
  }
}

/**
 * Get or create user profile
 */
export async function getOrCreateUserProfile(userId: string, email: string) {
  try {
    const client = getSupabaseServerClient();

    // Try to get existing profile
    const { data: profile, error } = await client
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (!error && profile) {
      return profile;
    }

    // Create new profile
    const { data: newProfile, error: createError } = await client
      .from('profiles')
      .insert({
        id: userId,
        email,
        username: email.split('@')[0],
      })
      .select()
      .single();

    if (createError) {
      logger.error('Failed to create user profile', createError);
      return null;
    }

    logger.info('Created new user profile', { userId });
    return newProfile;
  } catch (error) {
    logger.error('Failed to get or create user profile', error);
    return null;
  }
}
