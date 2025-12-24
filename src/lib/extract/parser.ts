/**
 * Article Parser using Mozilla Readability
 * Extracts main content from HTML pages
 */

import { Readability } from '@mozilla/readability';
import { JSDOM } from 'jsdom';
import { ExtractionError } from '@/types';

export interface ParsedArticle {
    title: string;
    byline: string | null;
    siteName: string | null;
    excerpt: string | null;
    content: string; // HTML content
    textContent: string; // Plain text
    length: number;
    lang: string | null;
}

/**
 * Parse HTML and extract article content using Readability
 */
export function parseArticle(
    html: string,
    url: string
): ParsedArticle | ExtractionError {
    try {
        // Create a virtual DOM
        const dom = new JSDOM(html, { url });
        const document = dom.window.document;

        // Get language from HTML
        const lang = document.documentElement.lang ||
            document.querySelector('meta[http-equiv="content-language"]')?.getAttribute('content') ||
            null;

        // Run Readability
        const reader = new Readability(document, {
            charThreshold: 100,
        });

        const article = reader.parse();

        if (!article) {
            return {
                error: 'Extraction failed',
                code: 'EXTRACTION_ERROR',
                message: 'Could not extract article content. The page may not contain readable article text.',
            };
        }

        return {
            title: article.title || 'Untitled',
            byline: article.byline ?? null,
            siteName: article.siteName ?? null,
            excerpt: article.excerpt ?? null,
            content: article.content ?? '',
            textContent: article.textContent ?? '',
            length: article.length ?? 0,
            lang,
        };
    } catch (error) {
        console.error('Parse error:', error);
        return {
            error: 'Parse error',
            code: 'EXTRACTION_ERROR',
            message: 'Failed to parse the page content',
        };
    }
}

export function isParseError(result: ParsedArticle | ExtractionError): result is ExtractionError {
    return 'error' in result;
}
