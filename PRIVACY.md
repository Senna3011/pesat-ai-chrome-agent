# Privacy Policy — Pesat AI Browser Agent

**Effective Date:** December 2024  
**Last Updated:** December 2024  
**Extension ID:** `nphfclhbmjglomdjhokggfemfahifadp`  
**Contact:** privacy@pesat.ai (atau email developer Anda)

---

## 1. Data We Collect

### a. User-Provided Data
| Data | Purpose | Storage |
|------|---------|---------|
| **API Keys** (OpenAI, Gemini, Claude, DeepSeek) | Authenticate LLM requests | `chrome.storage.local` (encrypted via Chrome) |
| **Google OAuth Token** | Access Google Workspace (Docs, Sheets, Gmail) | `chrome.storage.session` + `local` |
| **Custom API Base URL** | Route requests to user's proxy | `chrome.storage.local` |
| **Model Preferences** | Remember selected model | `chrome.storage.local` |

### b. Automatically Collected Data
| Data | Purpose | Retention |
|------|---------|-----------|
| **Page Content** (DOM text, AXTree) | Execute browser automation tasks | **Session only** — not stored |
| **User Prompts** | Process requests, improve responses | **Session only** — not stored by default |
| **Telemetry** (opt-in) | Error rates, latency, feature usage | 30 days (aggregated) |
| **Bug Reports** (user-submitted) | Debug issues | 90 days |

### c. Data NOT Collected
- ❌ Browsing history
- ❌ Passwords / credentials (except OAuth tokens user explicitly grants)
- ❌ Keystrokes outside extension UI
- ❌ Personal files not uploaded to extension

---

## 2. How We Use Data

| Purpose | Legal Basis |
|---------|-------------|
| Execute browser automation (click, type, navigate) | Legitimate interest / Contract |
| Call LLM APIs with user prompts | Contract (user provides API key) |
| Sync settings across devices | Consent (Chrome sync) |
| Improve reliability (opt-in telemetry) | Consent |
| Security / abuse prevention | Legitimate interest |

---

## 3. Data Sharing

| Recipient | Data Shared | Purpose |
|-----------|-------------|---------|
| **LLM Providers** (OpenAI, Google, Anthropic, DeepSeek) | User prompts + page context | Generate AI responses |
| **Google OAuth** | Email, profile | Authenticate Google Workspace access |
| **Cloudflare Pages** (backend) | Logs, telemetry (opt-in) | Hosting, monitoring |
| **No third parties** for advertising/tracking | — | — |

**We do not sell user data.**

---

## 4. Data Storage & Security

| Storage | Encryption | Access |
|---------|------------|--------|
| `chrome.storage.local` | Chrome-managed (AES-256 at rest) | Extension only |
| `chrome.storage.session` | Chrome-managed | Extension only (cleared on close) |
| Cloudflare D1 (logs) | TLS in transit, encrypted at rest | Developer only |
| Cloudflare Vectorize | TLS in transit | Developer only |

**API Keys never leave user's browser** except to call the respective LLM provider directly.

---

## 5. User Rights (GDPR / CCPA)

| Right | How to Exercise |
|-------|-----------------|
| **Access** | Open Extension → Settings → "Export Data" |
| **Rectification** | Edit API keys / settings in Extension UI |
| **Erasure** | Extension → Settings → "Clear All Data" / Uninstall |
| **Portability** | Export JSON from Settings |
| **Opt-out Telemetry** | Settings → "Anonymous Usage Data" → OFF |
| **Revoke Google Access** | Google Account → Security → Third-party apps |

---

## 6. Children's Privacy

Extension not directed to children under 13 (or 16 in EU). We do not knowingly collect data from children.

---

## 7. International Transfers

Data processed in:
- **User's browser** (local)
- **LLM Provider regions** (per their privacy policies)
- **Cloudflare global network** (US, EU, APAC)

Standard Contractual Clauses apply where required.

---

## 8. Changes to This Policy

Material changes notified via:
- Extension update description
- In-extension banner
- GitHub releases

---

## 9. Contact

**Data Protection Officer:** [Nama Anda / Tim Pesat AI]  
**Email:** privacy@pesat.ai (atau email pribadi)  
**Address:** [Alamat opsional, atau "Indonesia"]

---

## 10. Chrome Web Store Compliance

| Requirement | Status |
|-------------|--------|
| Single Purpose Description | ✅ "AI Browser Automation Agent" |
| Minimal Permissions | ✅ Only required host permissions |
| Privacy Policy Link | ✅ This document |
| User Data Deletion | ✅ Clear All Data + Uninstall |
| No Hidden Tracking | ✅ Opt-in telemetry only |

---

*Hosted at: `https://github.com/<username>/pesat-ai/blob/main/PRIVACY.md` (raw) → gunakan URL ini di Chrome Web Store submission.*