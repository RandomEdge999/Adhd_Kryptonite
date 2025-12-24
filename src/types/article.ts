/**
 * Types for extracted article content
 */

export interface ArticleBlock {
    id: string;
    type: 'paragraph' | 'heading' | 'list' | 'blockquote' | 'image';
    content: string;
    htmlContent: string;
    level?: number; // for headings
}

export interface ExtractedArticle {
    title: string;
    byline: string | null;
    siteName: string | null;
    excerpt: string | null;
    htmlContent: string;
    plainText: string;
    language: string;
    blocks: ArticleBlock[];
    readingTime: number; // in minutes
    url: string;
    fetchedAt: string;
}

export interface ExtractionError {
    error: string;
    code: 'INVALID_URL' | 'FETCH_ERROR' | 'EXTRACTION_ERROR' | 'BLOCKED_URL' | 'TIMEOUT' | 'TOO_LARGE' | 'RATE_LIMIT';
    message: string;
}

export type ExtractionResult = ExtractedArticle | ExtractionError;

export function isExtractionError(result: ExtractionResult): result is ExtractionError {
    return 'error' in result;
}
