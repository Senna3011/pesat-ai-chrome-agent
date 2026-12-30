# Pesat AI Browser Agent — Technical Handover Document

**Generated:** December 9, 2026  
**Last Updated:** December 30, 2026 (**Extension `v1.0.2`**)  
**Audience:** Incoming engineering team (post December 30, 2026)  
**Repository:** https://github.com/Senna3011/pesat-ai-chrome-agent  
**QA Status:** `175 / 175` automated tests passing (`23` backend + `152` unit), QA score **`8.1 / 10`**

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
| Testing | `node --test` (`152` frontend/agent unit tests + `23` backend tests = **`175` total**), Playwright (E2E, `tests/*.spec.js`) |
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

### Codebase Knowledge Graph (Hotspots & API Routes)

The project is indexed locally with **Codebase Memory MCP** (`pesat-ai-chrome-agent`: **1,485 nodes**, **4,687 edges**, 72 JS / 4 HTML / 2 CSS / 2 SQL files). Re-index after major refactors with:
```bash
codebase-memory-mcp cli index_repository --repo-path "<path-to-repo>"
```

**High fan-in hotspots** (treat carefully when editing):
- `sidepanel/sidepanel.js`: `appendLog` (40 callers), `addMessageToCurrentSession` (19), `sendToBackground` (16), `sendToContentScript` (16), `showStatusIndicator` (16)
- `worker/app.mjs`: `fetch` (30 callers)

**Backend API routes (`worker/app.mjs`):**
- `GET /api/health`
- `POST /api/auth/google`, `POST /api/auth/google/exchange`
- `POST /api/chat`, `GET /api/quota`
- `POST /api/knowledge/search`, `POST|GET /api/knowledge/documents`, `GET|DELETE /api/knowledge/documents/:id`, `POST /api/knowledge/reindex/:id`
- `GET /api/jobs/:id`
- `/api/logs`, `/api/reports` (telemetry & Bug Report modal)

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

### Google Workspace & Backend Fixes (Dec 29–30, 2026)
- **OAuth token exchange fix (`worker/app.mjs`)** — Removed double `json()` wrapping on `POST /api/auth/google/exchange` so the extension receives the real JSON payload instead of `{}` `[Ready / Verified]`
- **Google userinfo v2 fix (`worker/auth.mjs`)** — Added `profile.id` fallback alongside `profile.sub || profile.user_id` to resolve `401 UNVERIFIED_GOOGLE_ACCOUNT` `[Ready / Verified]`
- **Google Docs REST read (`skills/gworkspace-mcp.js`)** — Added `gworkspace_read_doc` (Docs REST API v1) to accurately read Canvas-rendered Docs `[Ready / Verified]`
- **Google Docs & Sheets guardrails (`skills/gworkspace-mcp.js`)** — Strict prompt rule enforcing `gworkspace_replace_in_doc` for partial edits; added `range` param to `gworkspace_update_sheet_data` (avoids clearing/duplicating tables); strips raw Markdown (`**`, `__`, `` ` ``) from spreadsheet cells `[Ready / Verified]`
- **Session storage security** — Kept `googleAuthToken` in `chrome.storage.session` (memory-only, wiped on reload/close — Chrome Web Store best practice) `[Ready / Verified]`

### Performance, Output Quality & Chrome Web Store Prep (Dec 29–30, 2026)
- **Iframe & performance fix (`manifest.json`, `content.js`)** — Changed `all_frames` to `false`, ignored internal `RotateCookiesPage` iframe/URL in `getReadableContent()`, and tied `#pesat-search-copilot` directly to the `enableInPageToolbar` toggle `[Ready / Verified]`
- **LLM output truncation fix (`worker/chat.mjs`, `ai-engine.js`)** — Raised default `max_tokens` to `4096` (preventing mid-table cuts at `2,048`) and upgraded `SYSTEM_PROMPT` for clean, complete, professional formatting `[Ready / Verified]`
- **Default provider alignment (`config.js`, `sidepanel/sidepanel.js`)** — Aligned defaults to Google AI Studio (`https://generativelanguage.googleapis.com/v1beta/openai/`, `gemini-2.5-flash`) `[Ready / Verified]`
- **UI English consistency (`manifest.json`, `context-engine.js`, `content.js`, `sidepanel/sidepanel.js`)** — Standardized `@` connectors, Search Copilot card, In-Page popover, `"Insert at Cursor"`, permission confirmation card, and Bug Report modal (`Sending...` / `Send Report`) to English `[Ready / Verified]`
- **Report Bug / Issue verified** — Confirmed end-to-end flow: modal → `SUBMIT_BUG_REPORT` (`background.js`) → `POST /api/reports` (`worker/telemetry.mjs`) `[Ready / Verified]`
- **Store assets redesigned (`store-assets/`, `scripts/generate-store-assets.mjs`)** — Regenerated `promo-tile-440x280.png` and 4 framed `1280×800` screenshots from the real sidepanel UI using local Chrome (`channel: 'chrome'`), zero AI-slop graphics `[Ready / Verified]`
- **Version bumped to `1.0.2`** — Updated `manifest.json` and synced to `extension/` `[Ready / Verified]`

### Governance & Testing
- LICENSE, OWNERS, CODEOWNERS created `[Ready / QA Tested]`
- **175 / 175 automated tests passing** (`152` frontend/agent + `23` backend via `node --test`) `[Ready / QA Tested]`
- `validate:deploy` and `verify:sync` both passing `[Ready / QA Tested]`
- 0 `TODO`/`FIXME` markers; only 2 startup `console.log()` calls (`background.js`, `content.js`) `[Clean]`
- Playwright E2E suite (phase1-5 specs) `[Implemented - Needs Update After Latest UI Changes]`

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

### Priority 1: Immediate / Pre-Launch (Handover First Steps)
- **Deploy updated Cloudflare Worker** — Run `npx wrangler deploy` so the fixes in `worker/app.mjs`, `worker/auth.mjs`, and `worker/chat.mjs` are live in production.
- **Live E2E smoke test on `extension/` (`v1.0.2`)** — Load unpacked `extension/` in Chrome; test Google AI Studio key (`gemini-2.5-flash`), Google OAuth login, Docs summarize, Sheets add-column (no duplicate/no `**`), Search Copilot toggle OFF, and Report Bug modal.
- **Build `.zip` & submit to Chrome Web Store** — Zip the **contents** of `extension/` (`manifest.json` at zip root), upload `store-assets/`, attach `HOST_PERMISSIONS_JUSTIFICATION.md`, and host `PRIVACY.md` at a public URL.
- **Update `CHANGELOG.md`** — Add `[1.0.2]` release notes summarizing the Dec 29–30 fixes.
- **Audit any remaining secondary Indonesian strings** — Most user-facing UI is now English; check remaining secondary drawers and internal AI prompts if targeting global-only users.
- **Full class-based refactor of inline styles** — Replace remaining inline styles with CSS classes. (Start: `sidepanel/sidepanel.js`)
- **Update Playwright E2E specs** — Align with latest UI changes. (Start: `tests/phase5-validation.spec.js`)

> **Important Note on Token Usage / Chat History:** Do **not** hard-truncate session history to only 6–8 messages — paid/BYOK users rely on full session memory. If optimizing prompt cost later, use rolling summaries or avoid resending unchanged page text and irrelevant tool schemas.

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
