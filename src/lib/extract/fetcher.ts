/**
 * Safe URL Fetcher with SSRF Protection
 * Validates URLs and blocks private IP ranges
 */

import { ExtractionError } from '@/types';
import dns from 'dns';
import { promisify } from 'util';

const dnsLookup = promisify(dns.lookup);

// Private IP ranges to block
const PRIVATE_IP_RANGES = [
    /^127\./,                    // Loopback
    /^10\./,                     // Private Class A
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./, // Private Class B
    /^192\.168\./,               // Private Class C
    /^169\.254\./,               // Link-local
    /^0\./,                      // This network
    /^100\.(6[4-9]|[7-9][0-9]|1[0-1][0-9]|12[0-7])\./, // Carrier-grade NAT
    /^::1$/,                     // IPv6 loopback
    /^fe80:/i,                   // IPv6 link-local
    /^fc00:/i,                   // IPv6 unique local
    /^fd00:/i,                   // IPv6 unique local
];

// Blocked hostnames
const BLOCKED_HOSTNAMES = [
    'localhost',
    '0.0.0.0',
    '[::1]',
    'metadata.google.internal',
    '169.254.169.254',
];

const MAX_RESPONSE_SIZE = 5 * 1024 * 1024; // 5MB
const FETCH_TIMEOUT = 20000; // 20 seconds
const MAX_REDIRECTS = 5;

const USER_AGENT = 'ADHD-Kryptonite/1.0 (Reader View Bot; https://github.com/adhd-kryptonite)';

export interface FetchResult {
    html: string;
    contentType: string;
    finalUrl: string;
}

/**
 * Check if an IP address is private/reserved
 */
function isPrivateIP(ip: string): boolean {
    return PRIVATE_IP_RANGES.some(pattern => pattern.test(ip));
}

/**
 * Validate URL for safety
 */
export function validateUrl(urlString: string): { valid: boolean; error?: ExtractionError } {
    try {
        const url = new URL(urlString);

        // Only allow http/https
        if (!['http:', 'https:'].includes(url.protocol)) {
            return {
                valid: false,
                error: {
                    error: 'Invalid protocol',
                    code: 'BLOCKED_URL',
                    message: 'Only HTTP and HTTPS URLs are allowed',
                },
            };
        }

        // Block known dangerous hostnames
        const hostname = url.hostname.toLowerCase();
        if (BLOCKED_HOSTNAMES.includes(hostname)) {
            return {
                valid: false,
                error: {
                    error: 'Blocked hostname',
                    code: 'BLOCKED_URL',
                    message: 'This URL points to a restricted address',
                },
            };
        }

        // Block IP addresses in URL (safer to just block them)
        const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
        const ipv6Pattern = /^\[.*\]$/;
        if (ipv4Pattern.test(hostname) || ipv6Pattern.test(hostname)) {
            if (isPrivateIP(hostname.replace(/[\[\]]/g, ''))) {
                return {
                    valid: false,
                    error: {
                        error: 'Private IP address',
                        code: 'BLOCKED_URL',
                        message: 'URLs pointing to private IP addresses are not allowed',
                    },
                };
            }
        }

        return { valid: true };
    } catch {
        return {
            valid: false,
            error: {
                error: 'Invalid URL format',
                code: 'INVALID_URL',
                message: 'Please provide a valid URL (e.g., https://example.com/article)',
            },
        };
    }
}

/**
 * Resolve hostname and check if it points to private IP
 */
async function checkDNS(hostname: string): Promise<{ safe: boolean; error?: ExtractionError }> {
    try {
        const result = await dnsLookup(hostname);
        const ip = result.address;

        if (isPrivateIP(ip)) {
            return {
                safe: false,
                error: {
                    error: 'DNS resolves to private IP',
                    code: 'BLOCKED_URL',
                    message: 'This URL resolves to a restricted IP address',
                },
            };
        }

        return { safe: true };
    } catch {
        return {
            safe: false,
            error: {
                error: 'DNS resolution failed',
                code: 'FETCH_ERROR',
                message: 'Could not resolve the hostname',
            },
        };
    }
}

function isRedirectStatus(status: number): boolean {
    return status >= 300 && status < 400;
}

async function ensureSafeUrl(urlString: string): Promise<{ ok: true } | { ok: false; error: ExtractionError }> {
    const validation = validateUrl(urlString);
    if (!validation.valid) {
        return { ok: false, error: validation.error! };
    }

    const url = new URL(urlString);
    const dnsCheck = await checkDNS(url.hostname);
    if (!dnsCheck.safe) {
        return { ok: false, error: dnsCheck.error! };
    }

    return { ok: true };
}

async function fetchWithRedirects(
    urlString: string,
    redirectCount: number
): Promise<{ response: Response; finalUrl: string } | ExtractionError> {
    if (redirectCount > MAX_REDIRECTS) {
        return {
            error: 'Too many redirects',
            code: 'FETCH_ERROR',
            message: 'The URL redirected too many times',
        };
    }

    const safety = await ensureSafeUrl(urlString);
    if (!safety.ok) {
        return safety.error;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT);

    try {
        const response = await fetch(urlString, {
            method: 'GET',
            headers: {
                'User-Agent': USER_AGENT,
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
            },
            redirect: 'manual',
            signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (isRedirectStatus(response.status)) {
            const location = response.headers.get('location');
            if (!location) {
                return {
                    error: 'Redirect error',
                    code: 'FETCH_ERROR',
                    message: 'Received a redirect without a location header',
                };
            }
            const nextUrl = new URL(location, urlString).toString();
            return fetchWithRedirects(nextUrl, redirectCount + 1);
        }

        return { response, finalUrl: urlString };
    } catch (error) {
        clearTimeout(timeoutId);
        if (error instanceof Error && error.name === 'AbortError') {
            return {
                error: 'Request timeout',
                code: 'TIMEOUT',
                message: 'The page took too long to load (max 20 seconds)',
            };
        }
        return {
            error: 'Fetch failed',
            code: 'FETCH_ERROR',
            message: 'Could not fetch the page. Please check the URL and try again.',
        };
    }
}

/**
 * Safely fetch URL with SSRF protection
 */
export async function safeFetch(urlString: string): Promise<FetchResult | ExtractionError> {
    // Step 1: Fetch with manual redirects, timeout, and safety checks
    try {
        const result = await fetchWithRedirects(urlString, 0);
        if ('error' in result) {
            return result;
        }

        const { response, finalUrl } = result;

        // Check response status
        if (!response.ok) {
            if (response.status === 403 || response.status === 401) {
                return {
                    error: 'Access denied',
                    code: 'FETCH_ERROR',
                    message: 'This content requires login or is paywalled',
                };
            }
            return {
                error: `HTTP ${response.status}`,
                code: 'FETCH_ERROR',
                message: `Failed to fetch the page: ${response.statusText}`,
            };
        }

        // Check content type
        const contentType = response.headers.get('content-type') || '';
        if (!contentType.includes('text/html') && !contentType.includes('application/xhtml')) {
            return {
                error: 'Invalid content type',
                code: 'FETCH_ERROR',
                message: 'The URL does not point to an HTML page',
            };
        }

        // Check content length
        const contentLength = response.headers.get('content-length');
        if (contentLength && parseInt(contentLength) > MAX_RESPONSE_SIZE) {
            return {
                error: 'Response too large',
                code: 'TOO_LARGE',
                message: 'The page is too large to process (max 5MB)',
            };
        }

        // Read body with size limit
        const reader = response.body?.getReader();
        if (!reader) {
            return {
                error: 'No response body',
                code: 'FETCH_ERROR',
                message: 'Could not read the page content',
            };
        }

        const chunks: Uint8Array[] = [];
        let totalSize = 0;

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            totalSize += value.length;
            if (totalSize > MAX_RESPONSE_SIZE) {
                reader.cancel();
                return {
                    error: 'Response too large',
                    code: 'TOO_LARGE',
                    message: 'The page is too large to process (max 5MB)',
                };
            }

            chunks.push(value);
        }

        const buffer = Buffer.concat(chunks, totalSize);
        const html = buffer.toString('utf-8');

        return {
            html,
            contentType,
            finalUrl,
        };
    } catch (error) {
        return {
            error: 'Fetch failed',
            code: 'FETCH_ERROR',
            message: 'Could not fetch the page. Please check the URL and try again.',
        };
    }
}

export function isFetchError(result: FetchResult | ExtractionError): result is ExtractionError {
    return 'error' in result;
}
