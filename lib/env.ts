import { z } from 'zod';

/**
 * Environment variable schema with validation
 * This ensures type safety and fails fast on startup if required variables are missing
 */
const envSchema = z.object({
  // Application
  NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  NEXT_PUBLIC_APP_URL: z.string().url('Invalid NEXT_PUBLIC_APP_URL'),
  NEXT_PUBLIC_API_BASE_URL: z.string().url('Invalid NEXT_PUBLIC_API_BASE_URL'),

  // Supabase
  NEXT_PUBLIC_SUPABASE_URL: z.string().url('Invalid Supabase URL'),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1, 'NEXT_PUBLIC_SUPABASE_ANON_KEY is required'),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, 'SUPABASE_SERVICE_ROLE_KEY is required'),
  DATABASE_URL: z.string().url('Invalid DATABASE_URL'),

  // Sentry (Optional in development)
  NEXT_PUBLIC_SENTRY_DSN: z.string().url().optional().or(z.literal('')),
  SENTRY_AUTH_TOKEN: z.string().optional().or(z.literal('')),
  SENTRY_ORG: z.string().optional().or(z.literal('')),
  SENTRY_PROJECT: z.string().optional().or(z.literal('')),

  // Vercel
  VERCEL_URL: z.string().optional().or(z.literal('')),
  VERCEL_ENV: z.enum(['development', 'preview', 'production']).default('development'),

  // Google OAuth (Optional in development)
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: z.string().optional().or(z.literal('')),
  GOOGLE_CLIENT_SECRET: z.string().optional().or(z.literal('')),

  // Secrets (Required in production)
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  ENCRYPTION_KEY: z.string().min(32, 'ENCRYPTION_KEY must be at least 32 characters').optional(),

  // Feature Flags
  NEXT_PUBLIC_FEATURE_FLAG_CREATURES: z.enum(['true', 'false']).default('true'),
  NEXT_PUBLIC_FEATURE_FLAG_MEMORIES: z.enum(['true', 'false']).default('true'),
  NEXT_PUBLIC_FEATURE_FLAG_EXPLORATION: z.enum(['true', 'false']).default('true'),
  NEXT_PUBLIC_FEATURE_FLAG_EVENTS: z.enum(['true', 'false']).default('true'),
  NEXT_PUBLIC_FEATURE_FLAG_COLLECTIONS: z.enum(['true', 'false']).default('true'),

  // Logging
  NEXT_PUBLIC_LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),

  // Analytics
  NEXT_PUBLIC_ANALYTICS_ID: z.string().optional().or(z.literal('')),
});

type Env = z.infer<typeof envSchema>;

/**
 * Validated environment variables
 * Throws error on startup if validation fails
 */
let validatedEnv: Env | null = null;

export function getEnv(): Env {
  if (validatedEnv) {
    return validatedEnv;
  }

  try {
    validatedEnv = envSchema.parse(process.env);
    return validatedEnv;
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('❌ Environment variable validation failed:');
      error.errors.forEach((err) => {
        console.error(`  - ${err.path.join('.')}: ${err.message}`);
      });
      throw new Error('Invalid environment configuration');
    }
    throw error;
  }
}

/**
 * Type-safe environment access with defaults
 */
export const env = {
  // Application
  get nodeEnv() {
    return getEnv().NODE_ENV;
  },
  get isProduction() {
    return this.nodeEnv === 'production';
  },
  get isDevelopment() {
    return this.nodeEnv === 'development';
  },
  get appUrl() {
    return getEnv().NEXT_PUBLIC_APP_URL;
  },
  get apiBaseUrl() {
    return getEnv().NEXT_PUBLIC_API_BASE_URL;
  },

  // Supabase
  get supabaseUrl() {
    return getEnv().NEXT_PUBLIC_SUPABASE_URL;
  },
  get supabaseAnonKey() {
    return getEnv().NEXT_PUBLIC_SUPABASE_ANON_KEY;
  },
  get supabaseServiceRoleKey() {
    return getEnv().SUPABASE_SERVICE_ROLE_KEY;
  },
  get databaseUrl() {
    return getEnv().DATABASE_URL;
  },

  // Sentry
  get sentryDsn() {
    return getEnv().NEXT_PUBLIC_SENTRY_DSN || undefined;
  },
  get sentryEnabled() {
    return !!this.sentryDsn;
  },

  // Google OAuth
  get googleClientId() {
    return getEnv().NEXT_PUBLIC_GOOGLE_CLIENT_ID || undefined;
  },
  get googleClientSecret() {
    return getEnv().GOOGLE_CLIENT_SECRET || undefined;
  },

  // Feature flags
  get features() {
    const env = getEnv();
    return {
      creatures: env.NEXT_PUBLIC_FEATURE_FLAG_CREATURES === 'true',
      memories: env.NEXT_PUBLIC_FEATURE_FLAG_MEMORIES === 'true',
      exploration: env.NEXT_PUBLIC_FEATURE_FLAG_EXPLORATION === 'true',
      events: env.NEXT_PUBLIC_FEATURE_FLAG_EVENTS === 'true',
      collections: env.NEXT_PUBLIC_FEATURE_FLAG_COLLECTIONS === 'true',
    };
  },

  // Logging
  get logLevel() {
    return getEnv().NEXT_PUBLIC_LOG_LEVEL;
  },
};

// Validate env on module load in non-browser environments
if (typeof window === 'undefined') {
  getEnv();
}
