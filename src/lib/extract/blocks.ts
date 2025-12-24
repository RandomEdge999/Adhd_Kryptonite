/**
 * Block Splitter
 * Splits article HTML into paragraph blocks with stable IDs
 */

import { ArticleBlock } from '@/types';
import { JSDOM } from 'jsdom';

// Block-level elements that should be treated as separate blocks
const BLOCK_ELEMENTS = [
    'P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
    'BLOCKQUOTE', 'PRE', 'UL', 'OL', 'LI',
    'FIGURE', 'TABLE', 'DIV', 'SECTION', 'ARTICLE'
];

/**
 * Generate a stable ID for a block based on content hash
 */
function generateBlockId(content: string, index: number): string {
    // Simple hash function for stable IDs
    let hash = 0;
    for (let i = 0; i < Math.min(content.length, 100); i++) {
        const char = content.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    return `block-${index}-${Math.abs(hash).toString(36)}`;
}

/**
 * Get block type from element
 */
function getBlockType(tagName: string): ArticleBlock['type'] {
    if (['H1', 'H2', 'H3', 'H4', 'H5', 'H6'].includes(tagName)) {
        return 'heading';
    }
    if (['UL', 'OL', 'LI'].includes(tagName)) {
        return 'list';
    }
    if (tagName === 'BLOCKQUOTE') {
        return 'blockquote';
    }
    if (tagName === 'FIGURE' || tagName === 'IMG') {
        return 'image';
    }
    return 'paragraph';
}

/**
 * Get heading level from tag
 */
function getHeadingLevel(tagName: string): number | undefined {
    const match = tagName.match(/H(\d)/);
    return match ? parseInt(match[1]) : undefined;
}

/**
 * Split HTML content into blocks with stable IDs
 */
export function splitIntoBlocks(html: string): ArticleBlock[] {
    const doc = typeof window === 'undefined'
        ? new JSDOM(html).window.document
        : new DOMParser().parseFromString(html, 'text/html');
    const root = doc.body;

    if (!root) return [];

    const blocks: ArticleBlock[] = [];
    let blockIndex = 0;

    function processNode(node: Node) {
        if (node.nodeType === 3) { // Text node
            const text = node.textContent?.trim();
            if (text && text.length > 0) {
                // Wrap orphan text in a paragraph
                blocks.push({
                    id: generateBlockId(text, blockIndex++),
                    type: 'paragraph',
                    content: text,
                    htmlContent: `<p>${text}</p>`,
                });
            }
            return;
        }

        if (node.nodeType !== 1) return; // Only process element nodes

        const element = node as Element;
        const tagName = element.tagName;

        // Check if this is a block element
        if (BLOCK_ELEMENTS.includes(tagName)) {
            const textContent = element.textContent?.trim() || '';

            // Skip empty blocks
            if (!textContent && !['FIGURE', 'IMG'].includes(tagName)) {
                // But still process children
                element.childNodes.forEach(child => processNode(child));
                return;
            }

            // Add data attributes for client-side identification
            const id = generateBlockId(textContent, blockIndex++);
            element.setAttribute('data-block-id', id);
            element.setAttribute('data-block-type', getBlockType(tagName));

            const block: ArticleBlock = {
                id,
                type: getBlockType(tagName),
                content: textContent,
                htmlContent: element.outerHTML,
            };

            // Add heading level if applicable
            const level = getHeadingLevel(tagName);
            if (level) {
                block.level = level;
            }

            blocks.push(block);
        } else {
            // Process children of non-block elements
            element.childNodes.forEach(child => processNode(child));
        }
    }

    // Process all top-level children
    root.childNodes.forEach(child => processNode(child));

    return blocks;
}

/**
 * Calculate reading time in minutes
 */
export function calculateReadingTime(text: string): number {
    const wordsPerMinute = 200;
    const words = text.trim().split(/\s+/).length;
    return Math.ceil(words / wordsPerMinute);
}

/**
 * Reconstruct HTML with block IDs from blocks array
 */
export function blocksToHtml(blocks: ArticleBlock[]): string {
    return blocks.map(block => block.htmlContent).join('\n');
}
