/**
 * Unit tests for block splitting
 */

import { describe, it, expect } from 'vitest';
import { splitIntoBlocks, calculateReadingTime } from '../lib/extract/blocks';

describe('splitIntoBlocks', () => {
    it('should split paragraphs into blocks', () => {
        const html = '<p>First paragraph.</p><p>Second paragraph.</p>';
        const blocks = splitIntoBlocks(html);
        expect(blocks).toHaveLength(2);
        expect(blocks[0].type).toBe('paragraph');
        expect(blocks[1].type).toBe('paragraph');
    });

    it('should extract headings as heading type', () => {
        const html = '<h1>Title</h1><p>Content</p>';
        const blocks = splitIntoBlocks(html);
        expect(blocks[0].type).toBe('heading');
        expect(blocks[0].level).toBe(1);
    });

    it('should assign unique IDs to each block', () => {
        const html = '<p>First</p><p>Second</p><p>Third</p>';
        const blocks = splitIntoBlocks(html);
        const ids = blocks.map(b => b.id);
        const uniqueIds = new Set(ids);
        expect(uniqueIds.size).toBe(blocks.length);
    });

    it('should extract plain text content', () => {
        const html = '<p>Hello <strong>world</strong>!</p>';
        const blocks = splitIntoBlocks(html);
        expect(blocks[0].content).toBe('Hello world!');
    });

    it('should handle empty HTML', () => {
        const blocks = splitIntoBlocks('');
        expect(blocks).toHaveLength(0);
    });

    it('should recognize blockquotes', () => {
        const html = '<blockquote>A quote</blockquote>';
        const blocks = splitIntoBlocks(html);
        expect(blocks[0].type).toBe('blockquote');
    });

    it('should recognize lists', () => {
        const html = '<ul><li>Item 1</li><li>Item 2</li></ul>';
        const blocks = splitIntoBlocks(html);
        expect(blocks[0].type).toBe('list');
    });
});

describe('calculateReadingTime', () => {
    it('should calculate reading time for short text', () => {
        const text = 'Hello world'; // 2 words
        const time = calculateReadingTime(text);
        expect(time).toBe(1); // Minimum 1 minute
    });

    it('should calculate reading time based on 200 wpm', () => {
        // 400 words should be 2 minutes
        const words = Array(400).fill('word').join(' ');
        const time = calculateReadingTime(words);
        expect(time).toBe(2);
    });

    it('should round up reading time', () => {
        // 250 words at 200wpm = 1.25 minutes, rounds to 2
        const words = Array(250).fill('word').join(' ');
        const time = calculateReadingTime(words);
        expect(time).toBe(2);
    });
});
