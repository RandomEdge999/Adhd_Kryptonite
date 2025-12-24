# ADHD Kryptonite

ADHD Kryptonite is a distraction-free reading workspace that extracts clean article content, narrates it with synced highlighting, and provides ADHD-friendly focus tools.

## Preview

![ADHD Kryptonite UI](docs/screenshots/app-preview.svg)

## Features

- Reader View extraction with sanitized HTML
- Narration with word or sentence highlighting (paragraph fallback)
- Optional OpenTTS voices for an extensive narrator library (self-hosted)
- Bionic reading with intensity control
- Line focus + reading ruler
- Typography controls (font, size, spacing, width, zoom)
- Focus mode with toggleable tools panel
- Themes: light, dark, sepia, plus contrast and reduced motion
- Read selection + read paragraph
- Local-first preferences, no trackers

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Space | Play/Pause narration |
| Escape | Stop narration + exit focus modes |
| J / K | Next / Previous paragraph |
| + / - | Adjust speed |
| Ctrl+L | Focus URL bar |
| Ctrl+K | Command palette |
| Ctrl+R | Read selection |

## Tech Stack

- Next.js (App Router) + React + TypeScript
- Serverless extraction using @mozilla/readability + DOMPurify
- Web Speech API for narration
- Optional OpenTTS integration for self-hosted voices
- Vitest for tests
- Vercel for deployment

## Local Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Optional: OpenTTS Voices

To unlock a larger voice library, run an OpenTTS server locally and set:

```
NEXT_PUBLIC_OPEN_TTS_URL=http://localhost:5500
```

You can also paste the URL in the Narration panel. OpenTTS runs on your own machine or server; text is only sent to that endpoint when selected.

## Tests

```bash
npm run test:run
npm run typecheck
```

## Deployment

### Path A (recommended): Vercel via GitHub Actions

1. Create a Vercel project linked to this repo.
2. Add the following GitHub Secrets:
   - `VERCEL_TOKEN`
   - `VERCEL_ORG_ID`
   - `VERCEL_PROJECT_ID`
3. Push to `main`. The workflow in `.github/workflows/deploy.yml` deploys production.

### Path B (alternative): GitHub Pages + Serverless API

Deploy the frontend as static assets and host `/api/extract` separately (Cloudflare Workers or similar). You must update the frontend to call the external API base URL.

Set `NEXT_PUBLIC_API_BASE` to your API origin before building the frontend.

## Privacy & Security

- No ads or tracking by default.
- URLs are fetched on demand and not stored server-side.
- HTML is sanitized before rendering.
- SSRF protections block private IPs and unsafe redirects.

## Documentation

See `/docs` for:
- Architecture and data flow diagrams
- Threat model
- Accessibility checklist
- Performance checklist
- Kanban plan

## License

MIT
