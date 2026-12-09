# Pesat AI Browser Agent — Technical Handover Document

**Generated:** December 9, 2026  
**Audience:** Incoming engineering team (post December 30, 2026)  
**Repository:** https://github.com/Senna3011/pesat-ai-chrome-agent  
**Latest commit:** `36e6043` (main)

---

## 1. Project Overview & Core Objective

**Pesat AI Browser Agent** is a Chrome Extension (Manifest V3) that provides an AI-powered autonomous browser agent. It automates web tasks — navigating pages, clicking, typing, extracting data, filling forms, searching the live web, and drafting content — driven by user prompts and a typed ReAct-style agent loop. It targets productivity-focused users and teams who want to automate repetitive browser workflows using their own AI API keys (BYOK: OpenAI, Gemini, Claude, DeepSeek, or the internal PesatRouter gateway).

**Core architectural goal:** A client-side agent loop in the side panel that plans, executes, and verifies multi-step browser actions via content-script DOM interaction, backed by an optional Cloudflare-native RAG backend (D1 + R2 + Vectorize) for knowledge retrieval, Google Workspace integration, and authenticated task persistence.

### Tech Stack & Runtime Requirements

| Layer | Technology |
|-------|-----------|
| Extension | Chrome Manifest V3, vanilla JS (CommonJS), side panel HTML/CSS |
| Backend | Cloudflare Workers (`worker/*.mjs`), D1 (SQLite), R2 (object storage), Vectorize (embeddings), Cloudflare AI binding |
| Runtime | Node.js (tests/scripts), Chrome 114+ (side panel API), Wrangler CLI |
| Testing | `node --test` (152 unit tests), Playwright (E2E, `tests/*.spec.js`) |
| Build/Sync | `scripts/sync-extension.mjs` (root → `extension/`), `scripts/verify-sync.mjs` |
| External APIs | PesatRouter (AI gateway), Google OAuth (Workspace), Bing/DuckDuckGo (web search via DOM scraping) |

---

## 2. Environment Setup & Local/Deployment Configuration

### Local Development

```bash
# 1. Install dependencies
npm install

# 2. Load extension in Chrome
# chrome://extensions → Developer mode → Load unpacked → select extension/

# 3. Run unit tests
npm run test:unit

# 4. Sync root → extension/ after edits
npm run sync && npm run verify:sync
```

### Backend Deployment (Cloudflare)

```bash
npx wrangler d1 create pesat-agent
npx wrangler r2 bucket create pesat-originals
npx wrangler r2 bucket create pesat-artifacts
npx wrangler vectorize create pesat-knowledge --dimensions=1024 --metric=cosine
npx wrangler d1 migrations apply pesat-agent --remote
npm run validate:deploy
npx wrangler deploy
```

### Required Secrets (via `wrangler secret put`)

| Secret | Purpose |
|--------|---------|
| `SESSION_SECRET` | Session token signing |
| `CHAT_API_KEY` | Optional external chat provider key |
| `EMBEDDING_API_KEY` | Optional external embedding provider key |

### Key Vars (wrangler.jsonc)

`EMBEDDING_MODEL` (`@cf/baai/bge-m3`), `CHAT_MODEL` (`@cf/meta/llama-3.1-8b-instruct`), `MAX_CHAT_TOKENS` (4096), `ALLOWED_ORIGINS`, `ALLOWED_EXTENSION_ID`, `GOOGLE_OAUTH_CLIENT_IDS`.

### Third-Party Integrations

- **PesatRouter** — AI gateway (BYOK, OpenAI-compatible)
- **Google OAuth** — Workspace (Sheets/Docs/Gmail automation)
- **Bing / DuckDuckGo** — Live web search (DOM scraping, no API key)
- **Cloudflare D1/R2/Vectorize/AI** — RAG backend

---

## 3. Architecture & Codebase Map

```
├── extension/          # Canonical Chrome Extension (synced from root)
├── sidepanel/          # Side panel UI (sidepanel.js ~9k lines, sidepanel.html, sidepanel.css)
├── skills/             # Modular skills (web-search.js, etc.)
├── content.js          # Content script (DOM scanning, extraction)
├── background.js       # Service worker (tab management, messaging)
├── ai-engine.js        # LLM calls, system prompts, date injection
├── agent-engine.js     # Agent loop orchestration
├── api-client.js       # fetchStreamSSE, test connection
├── worker/             # Cloudflare Worker (app.mjs entry, auth, chat, knowledge, embeddings, telemetry)
├── index.mjs           # Worker entrypoint (re-exports worker/app.mjs)
├── migrations/         # D1 schema (0001_rag.sql)
├── functions/          # Legacy Pages Functions (not used in canonical deploy)
├── tests/              # Unit (node --test) + Playwright E2E
├── scripts/            # sync, verify-sync, validate-deploy, generate-store-assets
├── docs/               # Guides, audits, QA reports
├── icons/              # Extension icons
├── manifest.json       # Extension manifest (MV3)
├── wrangler.jsonc      # Cloudflare config
```

### Core Data Flow

1. **User prompt** → side panel (`sidepanel.js`) → `agent-engine.js` classifies intent (direct/plan/hybrid)
2. **Agent loop** → LLM call (`ai-engine.js` → `api-client.js` `fetchStreamSSE`) → returns tool/action JSON
3. **Action execution** → content script (`content.js`) performs DOM actions (click, type, extract, navigate)
4. **Verification** → verifier checks DOM state; loop continues or finishes
5. **Knowledge/RAG** → optional Worker backend (`worker/knowledge.mjs`) for document ingestion, search, citations
6. **Sync** → root files synced to `extension/` via `npm run sync` before loading in Chrome

---

## 4. Completed Features & Current Status

### Core Agent Engine
- Typed ReAct agent loop with step budget & circuit breaker `[Ready / QA Tested]`
- Intent classification (direct / plan / hybrid) `[Ready / QA Tested]`
- Multi-task planning & execution `[Ready / QA Tested]`
- Stop/abort with AbortController + 30s per-iteration timeout `[Ready / QA Tested]`

### UI/UX
- Onboarding wizard (3-step, test-before-save, auto-show) `[Ready / QA Tested]`
- Side panel with session history, settings, advanced collapse `[Ready / QA Tested]`
- Markdown rendering with tables, links, copy-URL buttons `[Ready / QA Tested]`
- Responsive table scroll with visual indicator `[Ready / QA Tested]`
- Toast notifications, status indicator, stop bar `[Ready / QA Tested]`

### Web Search
- Bing (primary) + DuckDuckGo (fallback) via DOM scraping `[Ready / QA Tested]`
- Quota tracking (10/session) `[Ready / QA Tested]`
- English system prompt, max 3 summary sources `[Ready / QA Tested]`

### Integrations
- Google Workspace automation (Sheets/Docs/Gmail via tab automation) `[Ready / QA Tested]`
- Knowledge/RAG backend (D1 + R2 + Vectorize) `[Implemented - Needs Final Check]`
- Google OAuth token exchange via Worker `[Implemented - Needs Final Check]`

### Reliability & Security
- Empty catch blocks replaced with error logging `[Ready / QA Tested]`
- CSP fix (`'unsafe-inline'` in style-src) `[Ready / QA Tested]`
- Error feedback on failed actions `[Ready / QA Tested]`
- Multi-agent card overwrite guard `[Ready / QA Tested]`
- Reasoning delta parsing (`delta.reasoning` + `delta.reasoning_content`) `[Ready / QA Tested]`
- Clipboard fallback (`execCommand`) `[Ready / QA Tested]`

### Governance & Testing
- LICENSE, OWNERS, CODEOWNERS created `[Ready / QA Tested]`
- 152 unit tests (node --test), all passing `[Ready / QA Tested]`
- 9 web-search tests added `[Ready / QA Tested]`
- Playwright E2E suite (phase1-5 specs) `[Implemented - Needs Final Check]`

---

## 5. Known Issues, Edge Cases & Technical Debt

1. **Large sidepanel.js (~9k lines)** — Monolithic file; hard to maintain and test in isolation.
2. **Inline styles** — 14 HTML string inline styles + 62 `.style.` assignments remain (CSP warning mitigated via `'unsafe-inline'`, but full class-based refactor is pending).
3. **Indonesian strings** — Many user-facing strings still in Indonesian; AI system prompt (`ai-engine.js`) is entirely Indonesian. Full English localization is incomplete.
4. **No rate limiting** — No client-side rate limit on LLM calls; users can burn quota quickly.
5. **No usage meter** — No token/cost estimator for paid API users.
6. **Concurrent agent runs** — No guard against multiple simultaneous agent runs on the same tab.
7. **Knowledge backend** — RAG ingestion limited to 48 KiB / 40 chunks sync; large files need async ingestion (not yet implemented).
8. **Playwright E2E** — Phase specs exist but may need updating for recent UI changes.
9. **Broad host permissions** — `https://*/*` required for agent but may trigger store review scrutiny.
10. **No privacy policy URL** — `PRIVACY.md` exists in repo but store listing needs a hosted URL.

---

## 6. To-Do Next & Development Roadmap

### Priority 1: Immediate / Pre-Launch
- **Host privacy policy** — Deploy `PRIVACY.md` to a public URL and link in store listing. (Start: `PRIVACY.md`)
- **Translate remaining Indonesian strings** — Audit `sidepanel.js`, `ai-engine.js` system prompt. (Start: grep for Indonesian phrases)
- **Full class-based refactor of inline styles** — Replace 76+ inline styles with CSS classes. (Start: `sidepanel/sidepanel.js` L807-826, L1502, L3818-3870)
- **Update Playwright E2E specs** — Align with latest UI changes. (Start: `tests/phase5-validation.spec.js`)

### Priority 2: Core Enhancements
- **Split sidepanel.js** — Break monolithic file into modules (renderer, actions, settings, etc.). (Start: `sidepanel/sidepanel.js`)
- **Add client-side rate limiting** — Throttle LLM calls per session. (Start: `sidepanel/sidepanel.js` agent loop)
- **Usage meter / cost estimator** — Track token usage in settings. (Start: `sidepanel/sidepanel.js` settings panel)
- **Async ingestion for large files** — Durable queue for >48 KiB documents. (Start: `worker/knowledge.mjs`)
- **Concurrent run guard** — Prevent overlapping agent runs on same tab. (Start: `sidepanel/sidepanel.js` `isAgentRunning`)

### Priority 3: Future Scale
- **Cloud sync for sessions** — Optional cloud backup of session history.
- **Multi-tenant knowledge base** — Per-user document isolation in RAG backend.
- **Plugin/extension API** — Allow third-party skills beyond web-search.
- **Performance profiling** — Optimize DOM scanning on heavy pages. (Start: `content.js` `scanInteractiveDOM`)

---

## Quick Reference: Key Commands

| Command | Purpose |
|---------|---------|
| `npm run sync` | Sync root → `extension/` |
| `npm run verify:sync` | Verify sync integrity |
| `npm run test:unit` | Run 152 unit tests |
| `npm run test:all` | Unit + backend tests |
| `npm run validate:deploy` | Validate deploy config |
| `npx wrangler deploy` | Deploy Worker backend |

---

*End of handover document.*
