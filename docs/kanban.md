# ADHD Kryptonite - Kanban

## Epic 0: Repo + Tooling Foundation

### Story 0.1: Project Setup
As a developer, I want a properly configured Next.js project so that I can develop with TypeScript, linting, and testing.

Acceptance Criteria:
- [ ] Next.js App Router initialized
- [ ] TypeScript strict mode enabled
- [ ] ESLint configured
- [ ] Vitest for unit testing
- [ ] `npm run dev` starts local server

### Story 0.2: Design System
As a user, I want consistent, calm visual design so that the app feels polished and non-distracting.

Acceptance Criteria:
- [ ] 8px spacing grid defined
- [ ] Color tokens for light/dark/sepia
- [ ] Typography scale defined
- [ ] Icon set chosen (Lucide)
- [ ] Base components: Button, Slider, Toggle, Select

---

## Epic 1: Reader Ingestion + Sanitization

### Story 1.1: Extract API Endpoint
As a user, I want to paste any URL and get clean content so that I can read without distractions.

Acceptance Criteria:
- [ ] GET `/api/extract?url=...` returns article data
- [ ] Response includes title, byline, siteName, excerpt, htmlContent, plainText, blocks
- [ ] Content is sanitized (no scripts/styles)
- [ ] Handles redirects safely

### Story 1.2: SSRF Protection
As a system, I want to block malicious URL requests so that internal networks are protected.

Acceptance Criteria:
- [ ] Only http/https protocols allowed
- [ ] Private IP ranges blocked
- [ ] DNS rebinding protection
- [ ] Timeout of 10 seconds
- [ ] Max response size of 5MB

### Story 1.3: Content Extraction
As a user, I want Readability-style extraction so that I see only the main article content.

Acceptance Criteria:
- [ ] Uses @mozilla/readability
- [ ] Graceful error when extraction fails
- [ ] Reading time estimate
- [ ] Blocks with stable IDs

### Story 1.4: HTML Sanitization
As a system, I want all HTML sanitized before rendering so that XSS attacks are prevented.

Acceptance Criteria:
- [ ] DOMPurify allowlist
- [ ] No script/style/iframe tags
- [ ] Safe attributes only
- [ ] Images sanitized

---

## Epic 2: Reader UI + Rendering

### Story 2.1: Two-Pane Layout
As a user, I want a split-screen dashboard so that I can read and access tools simultaneously.

Acceptance Criteria:
- [ ] Left pane: Reader View
- [ ] Right pane: Focus Tools
- [ ] Responsive layout
- [ ] Collapsible tools panel

### Story 2.2: URL Input
As a user, I want to paste a URL and load content so that I can start reading.

Acceptance Criteria:
- [ ] URL input with validation feedback
- [ ] Enter key triggers load
- [ ] Loading skeleton during fetch
- [ ] Error states for invalid/blocked URLs
- [ ] "Open original" opens new tab

### Story 2.3: Reader View Component
As a user, I want clean, readable article display so that I can focus on content.

Acceptance Criteria:
- [ ] Displays title, author, reading time
- [ ] Renders sanitized HTML content
- [ ] Each paragraph has unique ID
- [ ] Click on paragraph to read it

### Story 2.4: Empty & Error States
As a user, I want helpful guidance when things go wrong so that I know what to do.

Acceptance Criteria:
- [ ] Empty state with usage instructions
- [ ] Friendly error messages
- [ ] Retry button on errors
- [ ] Onboarding overlay (dismissible)

---

## Epic 3: Narration Engine + Highlighting

### Story 3.1: Speech Synthesis Wrapper
As a user, I want text-to-speech narration so that I can listen while reading.

Acceptance Criteria:
- [ ] Uses browser SpeechSynthesis API
- [ ] Play/Pause/Stop
- [ ] Queues paragraphs for continuous reading

### Story 3.2: Narration Controls
As a user, I want control over narration settings so that I can customize the experience.

Acceptance Criteria:
- [ ] Speed slider (0.5x - 2x)
- [ ] Pitch slider
- [ ] Volume slider
- [ ] Voice selector
- [ ] Settings persist

### Story 3.3: Word-Level Highlighting
As a user, I want words highlighted as they're spoken so that I can follow along visually.

Acceptance Criteria:
- [ ] Uses boundary events when available
- [ ] Current word highlighted
- [ ] Highlight only wraps words when narrating

### Story 3.4: Highlighting Fallback
As a user, I want highlighting to work in all browsers so that I have a consistent experience.

Acceptance Criteria:
- [ ] Sentence highlight option
- [ ] Paragraph fallback when boundaries unavailable
- [ ] UI hint for fallback

### Story 3.5: Selection Reading
As a user, I want to select text and have it read so that I can re-read specific sections.

Acceptance Criteria:
- [ ] "Read selection" button
- [ ] Reads only selected text
- [ ] Click paragraph to read that paragraph

### Story 3.6: Keyboard Shortcuts
As a user, I want keyboard controls so that I can control narration without mouse.

Acceptance Criteria:
- [ ] Space: play/pause
- [ ] Cmd/Ctrl+K: command palette
- [ ] Cmd/Ctrl+L: focus URL bar
- [ ] J/K: next/prev paragraph
- [ ] +/-: speed up/down
- [ ] Esc: exit focus modes and clear selection

---

## Epic 4: ADHD Focus Modes

### Story 4.1: Bionic Reading
As a user with ADHD, I want bionic reading mode so that I can read faster with visual anchors.

Acceptance Criteria:
- [ ] Toggle enables bionic mode
- [ ] Intensity slider
- [ ] Works with all themes

### Story 4.2: Line Focus Mode
As a user with ADHD, I want to dim non-active content so that I can focus on the current line.

Acceptance Criteria:
- [ ] Current paragraph at full opacity
- [ ] Other paragraphs dimmed (adjustable)
- [ ] Toggle on/off

### Story 4.3: Reading Ruler
As a user, I want a movable highlight band so that I can track my reading position.

Acceptance Criteria:
- [ ] Horizontal highlight band
- [ ] Follows mouse
- [ ] Toggle on/off

### Story 4.4: Typography Controls
As a user, I want to customize text appearance so that I can read comfortably.

Acceptance Criteria:
- [ ] Font size slider
- [ ] Line height slider
- [ ] Paragraph spacing slider
- [ ] Column width slider
- [ ] Font family selector

### Story 4.5: Theme System
As a user, I want multiple color themes so that I can reduce eye strain.

Acceptance Criteria:
- [ ] Light, dark, sepia themes
- [ ] Contrast slider
- [ ] Theme persists

### Story 4.6: Dyslexia-Friendly Fonts
As a user with dyslexia, I want specialized fonts so that I can read more easily.

Acceptance Criteria:
- [ ] Atkinson Hyperlegible option
- [ ] OpenDyslexic option
- [ ] System default option

---

## Epic 5: Accessibility + QA

### Story 5.1: Keyboard Navigation
As a keyboard user, I want full keyboard access so that I can use the app without mouse.

Acceptance Criteria:
- [ ] All controls focusable
- [ ] Tab order is logical
- [ ] Focus indicators visible
- [ ] Skip link for main content

### Story 5.2: Screen Reader Support
As a screen reader user, I want proper ARIA labels so that I can understand the interface.

Acceptance Criteria:
- [ ] Buttons have labels
- [ ] Landmarks used correctly
- [ ] Live regions for status changes

### Story 5.3: Reduced Motion
As a motion-sensitive user, I want reduced motion options so that animations don't cause discomfort.

Acceptance Criteria:
- [ ] Respects prefers-reduced-motion
- [ ] Manual toggle available

### Story 5.4: Performance Optimization
As a user, I want fast page loads so that I do not lose focus waiting.

Acceptance Criteria:
- [ ] Lighthouse Performance 90+
- [ ] Lighthouse Accessibility 90+
- [ ] Minimal layout shifts

---

## Epic 6: Deployment + Docs

### Story 6.1: CI Workflow
As a developer, I want automated checks on PRs so that code quality is maintained.

Acceptance Criteria:
- [ ] Lint on push
- [ ] TypeScript checks on push
- [ ] Tests on push
- [ ] Build on push

### Story 6.2: Deploy Workflow
As a developer, I want automated deployment so that main is always live.

Acceptance Criteria:
- [ ] Deploy to Vercel on main
- [ ] Secrets documented
- [ ] Rollback available in Vercel UI

### Story 6.3: Documentation
As a developer/user, I want comprehensive docs so that I understand the system.

Acceptance Criteria:
- [ ] Architecture diagram (Mermaid)
- [ ] Data flow diagram (Mermaid)
- [ ] Threat model document
- [ ] Accessibility checklist
- [ ] Performance checklist
- [ ] README with screenshots
- [ ] Local dev instructions
- [ ] Deploy instructions

---

## Backlog (v2)

### Box Selection (Snipping Tool)
As a user, I want to draw a rectangle to select text so that I can select non-linear content.

Design notes:
- Canvas overlay for drawing
- Text selection from bounding box
- Read selected content

### Saved Library
As a user, I want to save articles locally so that I can read them offline.

### Notes & Highlights Export
As a user, I want to export my highlights so that I can reference them later.

### Premium TTS Providers
As a user, I want higher quality voices so that narration sounds more natural.
