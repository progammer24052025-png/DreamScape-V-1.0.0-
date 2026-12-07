/**
 * Rate Limiting Infrastructure
 * Placeholder for rate limiting logic with Redis-compatible interface
 * To be integrated with Redis in future phases
 */

import { ApiResponseBuilder } from './api-response';

export interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Max requests per window
  keyPrefix?: string;
}

export interface RateLimitResult {
  allowed: boolean;
  current: number;
  limit: number;
  resetTime: number;
  retryAfter?: number;
}

/**
 * In-memory rate limiter (for development)
 * In production, replace with Redis implementation
 */
class MemoryRateLimiter {
  private counters = new Map<string, { count: number; resetTime: number }>();

  check(key: string, config: RateLimitConfig): RateLimitResult {
    const now = Date.now();
    const counter = this.counters.get(key);

    if (!counter || now >= counter.resetTime) {
      // Reset counter
      const resetTime = now + config.windowMs;
      this.counters.set(key, { count: 1, resetTime });
      return {
        allowed: true,
        current: 1,
        limit: config.maxRequests,
        resetTime,
      };
    }

    // Increment counter
    counter.count += 1;
    const allowed = counter.count <= config.maxRequests;

    return {
      allowed,
      current: counter.count,
      limit: config.maxRequests,
      resetTime: counter.resetTime,
      retryAfter: !allowed ? Math.ceil((counter.resetTime - now) / 1000) : undefined,
    };
  }

  reset(key: string): void {
    this.counters.delete(key);
  }

  clear(): void {
    this.counters.clear();
  }
}

// Global rate limiter instance
const rateLimiter = new MemoryRateLimiter();

/**
 * Check rate limit for a given key
 */
export function checkRateLimit(key: string, config: RateLimitConfig): RateLimitResult {
  return rateLimiter.check(key, config);
}

/**
 * Reset rate limit for a given key
 */
export function resetRateLimit(key: string): void {
  rateLimiter.reset(key);
}

/**
 * API Rate Limit Config Presets
 */
export const RATE_LIMIT_PRESETS = {
  // General API endpoints: 100 requests per minute
  API: {
    windowMs: 60 * 1000,
    maxRequests: 100,
  },
  // Authentication endpoints: 5 requests per minute
  AUTH: {
    windowMs: 60 * 1000,
    maxRequests: 5,
  },
  // Memory/content submission: 10 requests per hour
  CREATE_CONTENT: {
    windowMs: 60 * 60 * 1000,
    maxRequests: 10,
  },
  // Discovery/visit endpoints: 50 per hour
  EXPLORATION: {
    windowMs: 60 * 60 * 1000,
    maxRequests: 50,
  },
  // Notifications: 5 per day
  NOTIFICATIONS: {
    windowMs: 24 * 60 * 60 * 1000,
    maxRequests: 5,
  },
} satisfies Record<string, RateLimitConfig>;

/**
 * Middleware helper to check rate limits
 * Usage: const result = checkApiRateLimit(userId, RATE_LIMIT_PRESETS.API)
 */
export function checkApiRateLimit(identifier: string, config: RateLimitConfig): RateLimitResult | ApiResponseBuilder {
  const result = checkRateLimit(identifier, config);

  if (!result.allowed) {
    return ApiResponseBuilder.rateLimited(result.retryAfter);
  }

  return result;
}
