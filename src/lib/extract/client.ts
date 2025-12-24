/**
 * Client-side Article Extractor
 * Calls the server-side /api/extract endpoint
 */

import { ExtractedArticle, ExtractionError } from '@/types';

export async function extractClientSide(url: string): Promise<ExtractedArticle | ExtractionError> {
    try {
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE
            ? process.env.NEXT_PUBLIC_API_BASE.replace(/\/$/, '')
            : '';
        const response = await fetch(`${baseUrl}/api/extract?url=${encodeURIComponent(url)}`);
        const data = await response.json().catch(() => null);

        if (!response.ok) {
            if (data && typeof data === 'object' && 'error' in data) {
                return data as ExtractionError;
            }
            return {
                error: 'Fetch error',
                code: 'FETCH_ERROR',
                message: 'Could not fetch the article. Please try again.',
            };
        }

        if (!data || typeof data !== 'object') {
            return {
                error: 'Invalid response',
                code: 'FETCH_ERROR',
                message: 'Received an invalid response from the server.',
            };
        }

        return data as ExtractedArticle;
    } catch (error) {
        return {
            error: 'Fetch error',
            code: 'FETCH_ERROR',
            message: error instanceof Error ? error.message : 'Unknown network error',
        };
    }
}
