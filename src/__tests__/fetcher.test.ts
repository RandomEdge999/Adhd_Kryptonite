/**
 * Unit tests for URL validation and SSRF protection
 */

import { describe, it, expect } from 'vitest';
import { validateUrl } from '../lib/extract/fetcher';

describe('validateUrl', () => {
    it('should accept valid HTTP URL', () => {
        const result = validateUrl('http://example.com');
        expect(result.valid).toBe(true);
    });

    it('should accept valid HTTPS URL', () => {
        const result = validateUrl('https://example.com/article/test');
        expect(result.valid).toBe(true);
    });

    it('should reject file:// protocol', () => {
        const result = validateUrl('file:///etc/passwd');
        expect(result.valid).toBe(false);
        expect(result.error?.code).toBe('BLOCKED_URL');
    });

    it('should reject javascript: protocol', () => {
        const result = validateUrl('javascript:alert(1)');
        expect(result.valid).toBe(false);
    });

    it('should reject localhost', () => {
        const result = validateUrl('http://localhost/admin');
        expect(result.valid).toBe(false);
        expect(result.error?.code).toBe('BLOCKED_URL');
    });

    it('should reject 127.0.0.1', () => {
        const result = validateUrl('http://127.0.0.1/admin');
        expect(result.valid).toBe(false);
        expect(result.error?.code).toBe('BLOCKED_URL');
    });

    it('should reject private IP 192.168.x.x', () => {
        const result = validateUrl('http://192.168.1.1/admin');
        expect(result.valid).toBe(false);
        expect(result.error?.code).toBe('BLOCKED_URL');
    });

    it('should reject private IP 10.x.x.x', () => {
        const result = validateUrl('http://10.0.0.1/admin');
        expect(result.valid).toBe(false);
        expect(result.error?.code).toBe('BLOCKED_URL');
    });

    it('should reject AWS metadata endpoint', () => {
        const result = validateUrl('http://169.254.169.254/latest/meta-data/');
        expect(result.valid).toBe(false);
        expect(result.error?.code).toBe('BLOCKED_URL');
    });

    it('should reject invalid URL format', () => {
        const result = validateUrl('not-a-url');
        expect(result.valid).toBe(false);
        expect(result.error?.code).toBe('INVALID_URL');
    });

    it('should reject empty string', () => {
        const result = validateUrl('');
        expect(result.valid).toBe(false);
        expect(result.error?.code).toBe('INVALID_URL');
    });
});
