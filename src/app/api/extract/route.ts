import { NextRequest, NextResponse } from 'next/server';
import { safeFetch, isFetchError } from '@/lib/extract/fetcher';
import { parseArticle, isParseError } from '@/lib/extract/parser';
import { sanitizeHtml } from '@/lib/extract/sanitizer';
import { splitIntoBlocks, calculateReadingTime } from '@/lib/extract/blocks';
import { ExtractionError } from '@/types';

export const runtime = 'nodejs';

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 10;
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function getClientIp(request: NextRequest): string {
    const forwarded = request.headers.get('x-forwarded-for');
    if (forwarded) {
        return forwarded.split(',')[0].trim();
    }
    const realIp = request.headers.get('x-real-ip');
    if (realIp) {
        return realIp;
    }
    return 'unknown';
}

function checkRateLimit(ip: string): ExtractionError | null {
    const now = Date.now();
    const existing = rateLimitStore.get(ip);
    if (!existing || now > existing.resetAt) {
        rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
        return null;
    }
    if (existing.count >= RATE_LIMIT_MAX) {
        return {
            error: 'Rate limit exceeded',
            code: 'RATE_LIMIT',
            message: 'Too many requests. Please wait a minute and try again.',
        };
    }
    existing.count += 1;
    return null;
}

function statusForError(code: ExtractionError['code']): number {
    switch (code) {
        case 'INVALID_URL':
            return 400;
        case 'BLOCKED_URL':
            return 403;
        case 'TOO_LARGE':
            return 413;
        case 'TIMEOUT':
            return 504;
        case 'EXTRACTION_ERROR':
            return 422;
        case 'RATE_LIMIT':
            return 429;
        case 'FETCH_ERROR':
        default:
            return 502;
    }
}

export async function GET(request: NextRequest) {
    const url = request.nextUrl.searchParams.get('url');
    if (!url) {
        return NextResponse.json(
            {
                error: 'Missing URL',
                code: 'INVALID_URL',
                message: 'Please provide a URL to extract.',
            },
            { status: 400 }
        );
    }

    const rateLimitError = checkRateLimit(getClientIp(request));
    if (rateLimitError) {
        return NextResponse.json(rateLimitError, { status: statusForError(rateLimitError.code) });
    }

    const fetchResult = await safeFetch(url);
    if (isFetchError(fetchResult)) {
        return NextResponse.json(fetchResult, { status: statusForError(fetchResult.code) });
    }

    const parsed = parseArticle(fetchResult.html, fetchResult.finalUrl);
    if (isParseError(parsed)) {
        return NextResponse.json(parsed, { status: statusForError(parsed.code) });
    }

    const sanitizedHtml = sanitizeHtml(parsed.content);
    const blocks = splitIntoBlocks(sanitizedHtml);
    const plainText = blocks.map(block => block.content).join('\n\n').trim();
    const readingTime = calculateReadingTime(plainText || parsed.textContent);

    return NextResponse.json(
        {
            url: fetchResult.finalUrl,
            title: parsed.title,
            byline: parsed.byline,
            siteName: parsed.siteName,
            excerpt: parsed.excerpt,
            htmlContent: sanitizedHtml,
            plainText: plainText || parsed.textContent,
            language: parsed.lang || 'en',
            blocks,
            readingTime,
            fetchedAt: new Date().toISOString(),
        },
        {
            headers: {
                'Cache-Control': 'no-store',
            },
        }
    );
}
