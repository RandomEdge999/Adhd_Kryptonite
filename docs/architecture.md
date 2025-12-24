# ADHD Kryptonite - Architecture

## System Overview

```mermaid
flowchart TB
    subgraph Client["Browser (Client)"]
        UI[Next.js React UI]
        TTS[SpeechSynthesis API]
        LS[localStorage]
    end

    subgraph Server["Vercel Serverless"]
        API[/api/extract]
        Fetch[Safe Fetcher + SSRF Guard]
        Read[Readability Extractor]
        Purify[DOMPurify]
        Blocks[Block Splitter]
    end

    subgraph External["External Sites"]
        Web[Target Website]
    end

    UI -->|GET /api/extract?url=...| API
    API --> Fetch -->|HTTP GET| Web
    Web -->|HTML| Fetch --> Read --> Purify --> Blocks -->|JSON| UI

    UI --> TTS
    UI <--> LS
```

## Data Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API
    participant W as Website

    U->>F: Paste URL
    F->>A: GET /api/extract?url=...
    A->>A: Validate URL + SSRF checks
    A->>W: Fetch HTML (redirects validated)
    W-->>A: HTML Response
    A->>A: Readability extraction
    A->>A: DOMPurify sanitization
    A->>A: Split into blocks
    A-->>F: JSON {title, blocks, ...}
    F->>F: Render Reader View

    U->>F: Press Play
    F->>F: SpeechSynthesis.speak()
    loop Word or sentence events
        F->>F: Update highlight
    end
```

## Component Architecture

```mermaid
flowchart TB
    subgraph Pages
        Home[Home Page]
    end

    subgraph Layout
        Dashboard[Two-Pane Dashboard]
        Left[Reader Pane]
        Right[Tools Pane]
    end

    subgraph Reader["Reader Components"]
        URLInput
        ReaderView
        ArticleBlock
    end

    subgraph Tools["Tool Components"]
        NarrationControls
        FocusModes
        TypographyControls
        ThemeSelector
        CommandPalette
    end

    subgraph Hooks
        useNarration
        usePreferences
        useArticle
    end

    Home --> Dashboard
    Dashboard --> Left
    Dashboard --> Right
    Left --> Reader
    Right --> Tools
    Reader --> Hooks
    Tools --> Hooks
```

## Deployment Paths

- Path A (primary): Full-stack Next.js on Vercel with `/api/extract` as a serverless function.
- Path B (alternative): GitHub Pages for static frontend + serverless backend (Cloudflare Workers or similar).

## Tech Stack

| Layer | Technology | Why |
|-------|------------|-----|
| Framework | Next.js (App Router) | Full-stack app + API routes |
| Language | TypeScript | Type safety |
| Styling | CSS Variables | Lightweight and themeable |
| Icons | Lucide React | Consistent and lightweight |
| Extraction | @mozilla/readability | Reliable reader view |
| Sanitization | DOMPurify | XSS prevention |
| Testing | Vitest | Fast unit/integration tests |
| Deploy | Vercel | Serverless API + CDN |
| CI | GitHub Actions | Automated checks |

## File Structure

```
src/
  app/
    api/
      extract/
        route.ts
    globals.css
    layout.tsx
    page.tsx
  components/
    reader/
    tools/
    ui/
  hooks/
  lib/
    extract/
    narration/
  types/

docs/
  architecture.md
  threat-model.md
  accessibility.md
  performance.md
  kanban.md
```
