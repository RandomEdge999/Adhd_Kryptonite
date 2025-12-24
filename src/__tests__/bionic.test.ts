/**
 * Unit tests for bionic reading transformation
 */

import { describe, it, expect } from 'vitest';
import { toBionicText, toBionicHtml } from '../lib/bionic';

describe('toBionicText', () => {
    it('should bold first portion of single word', () => {
        const result = toBionicText('hello', 40);
        expect(result).toBe('<span class="bionic-bold">he</span>llo');
    });

    it('should bold first portion based on intensity', () => {
        const result = toBionicText('programming', 50);
        // 11 chars, 50% = 6 chars bolded
        expect(result).toBe('<span class="bionic-bold">progra</span>mming');
    });

    it('should handle single character words', () => {
        const result = toBionicText('a', 40);
        expect(result).toBe('<span class="bionic-bold">a</span>');
    });

    it('should preserve whitespace between words', () => {
        const result = toBionicText('hello world', 40);
        expect(result).toContain('llo');
        expect(result).toContain(' ');
        expect(result).toContain('rld');
    });

    it('should handle multiple spaces', () => {
        const result = toBionicText('hello   world', 40);
        expect(result).toContain('   ');
    });

    it('should handle empty string', () => {
        const result = toBionicText('', 40);
        expect(result).toBe('');
    });
});

describe('toBionicHtml', () => {
    it('should transform text inside HTML tags', () => {
        const result = toBionicHtml('<p>hello world</p>', 40);
        expect(result).toContain('<p>');
        expect(result).toContain('</p>');
        expect(result).toContain('bionic-bold');
    });

    it('should preserve HTML tags', () => {
        const html = '<p><strong>bold</strong> text</p>';
        const result = toBionicHtml(html, 40);
        expect(result).toContain('<strong>');
        expect(result).toContain('</strong>');
    });

    it('should handle nested tags', () => {
        const html = '<div><p>hello</p></div>';
        const result = toBionicHtml(html, 40);
        expect(result).toContain('<div>');
        expect(result).toContain('<p>');
    });
});
