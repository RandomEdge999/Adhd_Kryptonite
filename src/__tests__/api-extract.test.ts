/**
 * Integration tests for /api/extract
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import { GET } from '../app/api/extract/route';
import { safeFetch } from '../lib/extract/fetcher';

vi.mock('../lib/extract/fetcher', async () => {
    const actual = await vi.importActual<typeof import('../lib/extract/fetcher')>('../lib/extract/fetcher');
    return {
        ...actual,
        safeFetch: vi.fn(),
    };
});

const safeFetchMock = vi.mocked(safeFetch);

const SAMPLE_HTML = `
<!doctype html>
<html lang="en">
  <head>
    <title>Test Article</title>
  </head>
  <body>
    <article>
      <h1>Test Article</h1>
      <p>First paragraph.</p>
      <p>Second paragraph with <img src="https://example.com/image.jpg" onerror="alert(1)" alt="Test" /></p>
    </article>
    <script>alert('xss')</script>
  </body>
</html>
`;

function makeRequest(targetUrl: string, ip = '203.0.113.10') {
    return new NextRequest(
        `http://localhost:3000/api/extract?url=${encodeURIComponent(targetUrl)}`,
        { headers: { 'x-forwarded-for': ip } }
    );
}

describe('/api/extract', () => {
    beforeEach(() => {
        safeFetchMock.mockReset();
    });

    afterEach(() => {
        safeFetchMock.mockReset();
    });

    it('returns extracted article payload', async () => {
        safeFetchMock.mockResolvedValue({
            html: SAMPLE_HTML,
            contentType: 'text/html',
            finalUrl: 'https://example.com/article',
        });

        const response = await GET(makeRequest('https://example.com/article'));
        expect(response.status).toBe(200);

        const body = await response.json();
        expect(body.title).toBe('Test Article');
        expect(body.blocks.length).toBeGreaterThan(0);
        expect(body.plainText).toContain('First paragraph.');
        expect(body.htmlContent).not.toContain('<script>');
        expect(body.htmlContent).not.toContain('onerror=');
    });

    it('returns error when url is missing', async () => {
        const request = new NextRequest('http://localhost:3000/api/extract');
        const response = await GET(request);
        expect(response.status).toBe(400);

        const body = await response.json();
        expect(body.code).toBe('INVALID_URL');
    });

    it('returns blocked url errors from fetcher', async () => {
        safeFetchMock.mockResolvedValue({
            error: 'Blocked hostname',
            code: 'BLOCKED_URL',
            message: 'This URL points to a restricted address',
        });

        const response = await GET(makeRequest('http://localhost/admin', '203.0.113.11'));
        expect(response.status).toBe(403);

        const body = await response.json();
        expect(body.code).toBe('BLOCKED_URL');
    });
});
