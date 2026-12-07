/**
 * API Response Tests
 */

import { ApiResponseBuilder, isSuccessResponse, isErrorResponse } from '@/lib/api-response';

describe('ApiResponseBuilder', () => {
  describe('success', () => {
    it('should create a successful response with data', () => {
      const data = { id: '123', name: 'Test' };
      const response = ApiResponseBuilder.success(data);

      expect(isSuccessResponse(response)).toBe(true);
      expect(response.success).toBe(true);
      expect(response.data).toEqual(data);
      expect(response.error).toBeUndefined();
    });

    it('should include timestamp and version', () => {
      const response = ApiResponseBuilder.success({ test: true });

      expect(response.timestamp).toBeDefined();
      expect(response.version).toBe('1.0.0');
    });
  });

  describe('error', () => {
    it('should create an error response', () => {
      const response = ApiResponseBuilder.error('TEST_ERROR', 'Test error message');

      expect(isErrorResponse(response)).toBe(true);
      expect(response.success).toBe(false);
      expect(response.error?.code).toBe('TEST_ERROR');
      expect(response.error?.message).toBe('Test error message');
    });

    it('should not include data in error response', () => {
      const response = ApiResponseBuilder.error('TEST_ERROR', 'Test error');

      expect(response.data).toBeUndefined();
    });
  });

  describe('predefined errors', () => {
    it('should create not found error', () => {
      const response = ApiResponseBuilder.notFound('User');

      expect(response.error?.code).toBe('NOT_FOUND');
      expect(response.error?.message).toContain('User');
    });

    it('should create unauthorized error', () => {
      const response = ApiResponseBuilder.unauthorized();

      expect(response.error?.code).toBe('UNAUTHORIZED');
    });

    it('should create validation error with details', () => {
      const details = { email: 'Invalid email format' };
      const response = ApiResponseBuilder.validationError(details);

      expect(response.error?.code).toBe('VALIDATION_ERROR');
      expect(response.error?.details).toEqual(details);
    });
  });
});
