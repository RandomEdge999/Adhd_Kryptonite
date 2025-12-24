/**
 * useArticle Hook
 * Manages article fetching and state
 */

'use client';

import { useState, useCallback } from 'react';
import { ExtractedArticle, ExtractionError, isExtractionError } from '@/types';
import { extractClientSide } from '@/lib/extract/client';

export type ArticleState =
    | { status: 'idle' }
    | { status: 'loading'; url: string }
    | { status: 'success'; article: ExtractedArticle }
    | { status: 'error'; error: ExtractionError };

export function useArticle() {
    const [state, setState] = useState<ArticleState>({ status: 'idle' });
    const [history, setHistory] = useState<string[]>([]);

    const loadArticle = useCallback(async (url: string) => {
        // Validate URL format
        try {
            new URL(url);
        } catch {
            setState({
                status: 'error',
                error: {
                    error: 'Invalid URL',
                    code: 'INVALID_URL',
                    message: 'Please enter a valid URL (e.g., https://example.com/article)',
                },
            });
            return;
        }

        setState({ status: 'loading', url });

        try {
            // Server-side extraction via API
            const result = await extractClientSide(url);

            if (isExtractionError(result)) {
                setState({
                    status: 'error',
                    error: result
                });
                return;
            }

            setState({ status: 'success', article: result as ExtractedArticle });

            // Add to history (avoid duplicates)
            setHistory(prev => {
                const filtered = prev.filter(u => u !== url);
                return [url, ...filtered].slice(0, 10); // Keep last 10
            });
        } catch (error) {
            setState({
                status: 'error',
                error: {
                    error: 'Network error',
                    code: 'FETCH_ERROR',
                    message: 'Failed to fetch the article. Please check your connection and try again.',
                },
            });
        }
    }, []);

    const clearArticle = useCallback(() => {
        setState({ status: 'idle' });
    }, []);

    const retry = useCallback(() => {
        if (state.status === 'error' || state.status === 'loading') {
            // Try to get URL from history
            const url = history[0];
            if (url) {
                loadArticle(url);
            }
        }
    }, [state.status, history, loadArticle]);

    return {
        state,
        history,
        loadArticle,
        clearArticle,
        retry,
        isLoading: state.status === 'loading',
        isError: state.status === 'error',
        isSuccess: state.status === 'success',
        article: state.status === 'success' ? state.article : null,
        error: state.status === 'error' ? state.error : null,
    };
}
