# ADHD Kryptonite - Performance Checklist

## Targets

| Metric | Target | Measured |
|--------|--------|----------|
| Lighthouse Performance | 90+ | Pending |
| Lighthouse Accessibility | 90+ | Pending |
| First Contentful Paint | < 1.5s | Pending |
| Largest Contentful Paint | < 2.5s | Pending |
| Time to Interactive | < 3s | Pending |
| Cumulative Layout Shift | < 0.1 | Pending |

---

## Optimizations

### Runtime

- Word spans are only injected for the currently spoken block.
- Highlight updates use class toggles instead of DOM rewrites.
- Preferences are applied through CSS variables to avoid re-renders.

### Bundle Size

- No heavy UI framework.
- Only required Lucide icons are imported.
- CSS is handwritten and minimal.

### Network

- Server-side extraction with size limits (5MB) and timeouts (10s).
- Minimal API payload for extracted articles.

---

## Measurement Tools

```bash
# Local Lighthouse
npm run build
npm run start
npx lighthouse http://localhost:3000 --view
```

---

## Performance Budget

| Resource | Limit |
|----------|-------|
| JavaScript (initial) | 100KB gzip |
| CSS (initial) | 20KB gzip |
| API response | 500KB max |
