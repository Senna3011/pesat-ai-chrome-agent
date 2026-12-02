# Changelog

All notable changes to Pesat AI Browser Agent are documented here.

## [1.0.1] - 2026-12-02

### Added
- Privacy Policy (`PRIVACY.md`) — GDPR/CCPA compliant, covers data collection, usage, and user rights.
- Anonymous telemetry opt-in toggle in Settings (off by default) with privacy notice.
- `homepage_url` in manifest pointing to the GitHub repository.
- Proper extension icons (16×16, 48×48, 128×128) generated from vector source.

### Changed
- Manifest description rewritten in English with a clear single-purpose statement.
- Content Security Policy updated to allow Google Fonts (`style-src` / `font-src`).
- All inline `style` attributes in the side panel moved to CSS classes for CSP compliance.
- Markdown inline elements (bold, italic, links, code) now render inline inside message bubbles.
- Backend migrated from Cloudflare Worker to Cloudflare Pages (`pesat-ai.pages.dev`).
- D1 database and Vectorize index bindings configured for the Pages deployment.

### Fixed
- Toggle alignment in Settings (Auto-Paste, Web Search, Telemetry) now sits to the right.
- Copilot floating panel position and dismiss state now persist via `chrome.storage` instead of page `localStorage`/`sessionStorage`.
- Active-tab context toggle now persists via `chrome.storage.local`.

### Security
- Migrated all `localStorage` / `sessionStorage` usage in content and side panel scripts to `chrome.storage`.
- Silent telemetry now respects user consent (no data sent unless explicitly enabled).

## [1.0.0] - 2026-11-16

### Added
- Initial release: AI browser automation agent (search, click, type, extract, fill forms).
- Multi-tab support and cross-tab workflows.
- Google Workspace integration (Docs, Sheets, Gmail).
- Bring-your-own-key support for OpenAI, Gemini, Claude, and DeepSeek.
- Cloudflare-native RAG backend (D1 + Vectorize).