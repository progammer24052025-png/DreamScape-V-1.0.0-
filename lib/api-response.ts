/**
 * Standard API Response Contract
 * All API endpoints must follow this structure for consistency and type safety
 */

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: ApiError;
  timestamp: string;
  version: string;
}

/**
 * Utility functions for creating standardized API responses
 */
export class ApiResponseBuilder {
  private static readonly VERSION = '1.0.0';
  private static readonly TIMESTAMP = () => new Date().toISOString();

  /**
   * Create a successful API response
   */
  static success<T>(data: T): ApiResponse<T> {
    return {
      success: true,
      data,
      timestamp: this.TIMESTAMP(),
      version: this.VERSION,
    };
  }

  /**
   * Create an error API response
   */
  static error(
    code: string,
    message: string,
    details?: Record<string, unknown>,
  ): ApiResponse<never> {
    return {
      success: false,
      error: {
        code,
        message,
        details,
      },
      timestamp: this.TIMESTAMP(),
      version: this.VERSION,
    };
  }

  /**
   * Create a validation error response
   */
  static validationError(details: Record<string, unknown>): ApiResponse<never> {
    return this.error('VALIDATION_ERROR', 'Request validation failed', details);
  }

  /**
   * Create a not found error response
   */
  static notFound(resource: string): ApiResponse<never> {
    return this.error('NOT_FOUND', `${resource} not found`);
  }

  /**
   * Create an unauthorized error response
   */
  static unauthorized(): ApiResponse<never> {
    return this.error('UNAUTHORIZED', 'Authentication required');
  }

  /**
   * Create a forbidden error response
   */
  static forbidden(): ApiResponse<never> {
    return this.error('FORBIDDEN', 'You do not have permission to access this resource');
  }

  /**
   * Create a conflict error response
   */
  static conflict(message: string): ApiResponse<never> {
    return this.error('CONFLICT', message);
  }

  /**
   * Create a rate limit error response
   */
  static rateLimited(retryAfter?: number): ApiResponse<never> {
    return this.error('RATE_LIMITED', 'Too many requests, please try again later', {
      retryAfter,
    });
  }

  /**
   * Create an internal server error response
   */
  static internalError(message = 'An unexpected error occurred'): ApiResponse<never> {
    return this.error('INTERNAL_ERROR', message);
  }
}

/**
 * Type guard to check if response is successful
 */
export function isSuccessResponse<T>(response: ApiResponse<T>): response is ApiResponse<T> & { data: T } {
  return response.success && response.data !== undefined;
}

/**
 * Type guard to check if response is an error
 */
export function isErrorResponse(response: ApiResponse): response is ApiResponse & { error: ApiError } {
  return !response.success && response.error !== undefined;
}
