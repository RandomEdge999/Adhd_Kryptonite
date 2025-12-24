# ADHD Kryptonite - Threat Model

## Overview

This document identifies security risks and mitigations for ADHD Kryptonite, focusing on content extraction of user-provided URLs.

## Threat Categories

### 1. Server-Side Request Forgery (SSRF)

Risk: HIGH

Attack Vectors:
- http://localhost/admin
- http://169.254.169.254/ (cloud metadata)
- http://192.168.1.1/ (private network)
- http://[::1]/ (IPv6 localhost)
- DNS rebinding

Mitigations:
- [x] Allow only http/https protocols
- [x] Block private IP ranges (IPv4 + IPv6)
- [x] Resolve DNS and reject private IPs
- [x] Validate every redirect target
- [x] Set request timeout (10s)
- [x] Max response size (5MB)
- [x] Custom User-Agent
- [x] Basic rate limiting by IP (in-memory)

---

### 2. Cross-Site Scripting (XSS)

Risk: HIGH

Attack Vectors:
- Script tags in fetched HTML
- Inline event handlers (onerror, onclick)
- JavaScript URLs
- SVG with scripts

Mitigations:
- [x] DOMPurify with conservative allowlist
- [x] Remove script/style/iframe tags
- [x] Strip event handler attributes
- [x] Sanitize href/src protocols
- [x] Content-Security-Policy headers

---

### 3. Content Injection / UI Spoofing

Risk: MEDIUM

Attack Vectors:
- Extracted content mimicking app UI
- Fake login prompts inside article content

Mitigations:
- [x] Clear visual separation between app UI and content
- [x] No forms or inputs allowed in sanitized HTML
- [x] Render content only inside a dedicated container

---

### 4. Denial of Service (DoS)

Risk: MEDIUM

Attack Vectors:
- Very large pages
- Infinite redirects
- Slow responses

Mitigations:
- [x] Max response size 5MB
- [x] Redirect limit (5)
- [x] Timeout 10s
- [x] Reject non-HTML content types

---

### 5. Privacy Risks

Risk: LOW

Mitigations:
- [x] No analytics or trackers by default
- [x] No server-side storage of URLs
- [x] Preferences stored locally

## Security Checklist

| Check | Status | Implementation |
|------|--------|----------------|
| URL protocol validation | Done | `src/lib/extract/fetcher.ts` |
| Private IP blocking | Done | `src/lib/extract/fetcher.ts` |
| DNS resolution check | Done | `src/lib/extract/fetcher.ts` |
| Redirect revalidation | Done | `src/lib/extract/fetcher.ts` |
| Request timeout | Done | 10s timeout |
| Max response size | Done | 5MB limit |
| HTML sanitization | Done | `src/lib/extract/sanitizer.ts` |
| CSP headers | Done | `next.config.ts` |
| Rate limiting | Done | `src/app/api/extract/route.ts` |
| No server persistence | Done | No URL storage |

## Response Plan

If a vulnerability is discovered:
1. Open a private security advisory
2. Patch and deploy within 24 hours
3. Notify users if data was affected
