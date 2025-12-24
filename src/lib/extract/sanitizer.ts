/**
 * HTML Sanitizer using DOMPurify
 * Prevents XSS by cleaning HTML content
 */

import createDOMPurify, { type WindowLike } from 'dompurify';
import { JSDOM } from 'jsdom';

const windowRef = typeof window === 'undefined'
    ? new JSDOM('').window
    : window;
const DOMPurify = createDOMPurify(windowRef as unknown as WindowLike);

// Configure DOMPurify with a conservative allowlist
const ALLOWED_TAGS = [
    // Text content
    'p', 'br', 'hr',
    // Headings
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
    // Lists
    'ul', 'ol', 'li', 'dl', 'dt', 'dd',
    // Text formatting
    'strong', 'b', 'em', 'i', 'u', 's', 'mark', 'small', 'sub', 'sup',
    // Quotes and code
    'blockquote', 'q', 'cite', 'pre', 'code', 'kbd', 'samp',
    // Links and media (limited)
    'a', 'img', 'figure', 'figcaption',
    // Tables
    'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption',
    // Semantic
    'article', 'section', 'aside', 'main', 'header', 'footer', 'nav',
    'details', 'summary', 'time', 'abbr', 'address',
    // Container
    'div', 'span',
];

const ALLOWED_ATTRS = [
    // Links
    'href', 'target', 'rel',
    // Images
    'src', 'alt', 'title', 'width', 'height', 'loading',
    // Tables
    'colspan', 'rowspan', 'scope',
    // Semantic
    'datetime', 'cite',
    // Accessibility
    'role', 'aria-label', 'aria-describedby', 'aria-hidden',
    // Data attributes (for our block IDs)
    'data-block-id', 'data-block-type',
    // Classes (for styling)
    'class',
];

// Configure purify options
const PURIFY_CONFIG = {
    ALLOWED_TAGS,
    ALLOWED_ATTR: ALLOWED_ATTRS,
    ALLOW_DATA_ATTR: false, // Only allow our specific data attrs
    ALLOW_UNKNOWN_PROTOCOLS: false,
    SAFE_FOR_TEMPLATES: true,
    // Block dangerous URI schemes
    ALLOWED_URI_REGEXP: /^(?:(?:(?:f|ht)tps?|mailto|tel):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i,
};

/**
 * Sanitize HTML content to prevent XSS
 */
export function sanitizeHtml(html: string): string {
    // Add hooks to transform content
    DOMPurify.addHook('afterSanitizeAttributes', (node) => {
        // Add rel="noopener noreferrer" to all links
        if (node.tagName === 'A') {
            node.setAttribute('rel', 'noopener noreferrer');
            node.setAttribute('target', '_blank');
        }

        // Add loading="lazy" to all images
        if (node.tagName === 'IMG') {
            node.setAttribute('loading', 'lazy');
        }
    });

    const clean = DOMPurify.sanitize(html, PURIFY_CONFIG);

    // Remove hooks to avoid memory leaks
    DOMPurify.removeHook('afterSanitizeAttributes');

    return clean;
}

/**
 * Sanitize and return as DOM nodes (for more processing)
 */
export function sanitizeToDocument(html: string): Document {
    if (typeof window === 'undefined') {
        throw new Error('sanitizeToDocument requires browser environment');
    }
    const clean = sanitizeHtml(html);
    return new DOMParser().parseFromString(clean, 'text/html');
}
