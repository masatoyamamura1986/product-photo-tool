import { describe, it, expect } from 'vitest';
import {
  DEFAULT_PROCESSING_OPTIONS,
  UPLOAD_CONSTRAINTS,
  type ProcessingOptions,
  type BatchProgress,
  type UploadedFile,
  type ProcessingResult,
} from '@/types';

describe('ProcessingOptions', () => {
  it('DEFAULT_PROCESSING_OPTIONS has valid default values', () => {
    expect(DEFAULT_PROCESSING_OPTIONS.reflectionEnabled).toBe(false);
    expect(DEFAULT_PROCESSING_OPTIONS.outputWidth).toBeNull();
    expect(DEFAULT_PROCESSING_OPTIONS.outputHeight).toBeNull();
  });

  it('type satisfies interface contract', () => {
    const options: ProcessingOptions = {
      reflectionEnabled: true,
      outputWidth: 800,
      outputHeight: 600,
    };
    expect(options.reflectionEnabled).toBe(true);
  });
});

describe('UPLOAD_CONSTRAINTS', () => {
  it('MAX_FILE_SIZE is 20MB', () => {
    expect(UPLOAD_CONSTRAINTS.MAX_FILE_SIZE).toBe(20 * 1024 * 1024);
  });

  it('accepts JPEG, PNG, WebP', () => {
    expect(UPLOAD_CONSTRAINTS.ACCEPTED_MIME_TYPES).toContain('image/jpeg');
    expect(UPLOAD_CONSTRAINTS.ACCEPTED_MIME_TYPES).toContain('image/png');
    expect(UPLOAD_CONSTRAINTS.ACCEPTED_MIME_TYPES).toContain('image/webp');
  });
});
