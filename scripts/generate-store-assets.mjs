// scripts/generate-store-assets.mjs
// Generates clean, honest, trustworthy Chrome Web Store assets
// using the real Pesat AI sidepanel UI (no AI-slop graphics).
// Usage: node scripts/generate-store-assets.mjs

import { chromium } from '@playwright/test';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const sidepanelUrl = `file://${path.resolve(rootDir, 'sidepanel/sidepanel.html').replace(/\\/g, '/')}`;
const iconPath = path.resolve(rootDir, 'icons/icon128.png');
const iconDataUrl = `data:image/png;base64,${fs.readFileSync(iconPath).toString('base64')}`;
const outDir = path.resolve(rootDir, 'store-assets');

const SCREENSHOT_SIZE = { width: 1280, height: 800 };
const PROMO_TILE_SIZE = { width: 440, height: 280 };

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

const mockChromeInit = () => {
  window.chrome = {
    runtime: {
      sendMessage: (msg, cb) => { if (cb) cb({ success: true }); return Promise.resolve({ success: true }); },
      onMessage: { addListener: () => {} },
      getURL: (p) => p,
    },
    storage: {
      local: {
        get: (keys, cb) => {
          const data = {
            apiKey: 'AIza••••••••••••••••••••',
            apiBaseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/',
            apiFormat: 'openai-chat',
            modelName: 'gemini-2.5-flash',
            enableTelemetry: false,
            enableInPageToolbar: false,
            pesat_models: [
              { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', context: '1M', enabled: true, provider: 'google', badge: 'BYOK' },
              { id: 'gpt-4o', name: 'GPT-4o', context: '128K', enabled: true, provider: 'openai', badge: 'BYOK' },
              { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', context: '200K', enabled: true, provider: 'anthropic', badge: 'BYOK' },
            ],
            pesat_sessions: [],
            googleClientId: '',
          };
          if (cb) cb(data);
          return Promise.resolve(data);
        },
        set: (items, cb) => { if (cb) cb(); return Promise.resolve(); },
        remove: (keys, cb) => { if (cb) cb(); return Promise.resolve(); },
      },
      session: {
        get: (keys, cb) => { if (cb) cb({}); return Promise.resolve({}); },
        set: (items, cb) => { if (cb) cb(); return Promise.resolve(); },
        remove: (keys, cb) => { if (cb) cb(); return Promise.resolve(); },
      },
    },
    tabs: {
      query: (q, cb) => {
        const tabs = [{ id: 1, url: 'https://docs.google.com/document/d/example', title: 'Q4 Product Brief - Google Docs', active: true }];
        if (cb) cb(tabs);
        return Promise.resolve(tabs);
      },
      sendMessage: (id, msg, cb) => { if (cb) cb({ success: true }); return Promise.resolve({ success: true }); },
    },
  };
};

// Render a framed 1280x800 marketing screenshot combining a clean headline,
// realistic browser context mockup on the left, and the REAL sidepanel screenshot on the right.
async function buildFramedScreenshot(browser, { outFile, stepBadge, headline, subtitle, urlText, browserContentHtml, sidepanelBase64 }) {
  const page = await browser.newPage({ viewport: SCREENSHOT_SIZE, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1280px;
    height: 800px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif;
    background: #F4F6F9;
    background-image: radial-gradient(#DCE2EA 1px, transparent 1px);
    background-size: 24px 24px;
    color: #0F172A;
    padding: 28px 48px 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    margin-bottom: 18px;
  }
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: #0F4C81;
    background: #E6F0F8;
    border: 1px solid #C5DCF0;
    padding: 4px 10px;
    border-radius: 999px;
    margin-bottom: 10px;
  }
  h1 {
    font-size: 30px;
    font-weight: 700;
    letter-spacing: -0.025em;
    color: #0F172A;
    line-height: 1.15;
  }
  .subtitle {
    margin-top: 6px;
    font-size: 15px;
    color: #475569;
  }
  .brand-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: #FFFFFF;
    border: 1px solid #E2E8F0;
    border-radius: 10px;
    padding: 8px 14px;
    box-shadow: 0 1px 2px rgba(15,23,42,0.04);
    font-size: 13px;
    font-weight: 600;
    color: #1E293B;
  }
  .brand-pill img { width: 20px; height: 20px; border-radius: 4px; }
  .window {
    flex: 1;
    background: #FFFFFF;
    border: 1px solid #CBD5E1;
    border-bottom: none;
    border-radius: 14px 14px 0 0;
    box-shadow: 0 20px 50px rgba(15, 23, 42, 0.09);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .chrome-bar {
    height: 44px;
    background: #F1F5F9;
    border-bottom: 1px solid #E2E8F0;
    display: flex;
    align-items: center;
    padding: 0 16px;
    gap: 14px;
    flex-shrink: 0;
  }
  .dots { display: flex; gap: 7px; }
  .dot { width: 11px; height: 11px; border-radius: 50%; background: #CBD5E1; }
  .dot.r { background: #F87171; } .dot.y { background: #FBBF24; } .dot.g { background: #34D399; }
  .omnibox {
    flex: 1;
    height: 28px;
    background: #FFFFFF;
    border: 1px solid #E2E8F0;
    border-radius: 999px;
    display: flex;
    align-items: center;
    padding: 0 14px;
    font-size: 12px;
    color: #475569;
  }
  .lock { margin-right: 6px; font-size: 11px; color: #16A34A; }
  .workspace {
    flex: 1;
    display: flex;
    overflow: hidden;
  }
  .browser-pane {
    flex: 1;
    background: #FFFFFF;
    padding: 28px 34px;
    overflow: hidden;
    border-right: 1px solid #E2E8F0;
  }
  .sidepanel-pane {
    width: 400px;
    flex-shrink: 0;
    background: #FFFFFF;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .sidepanel-pane img {
    width: 400px;
    height: 100%;
    object-fit: contain;
    object-position: top;
    background: #FFFFFF;
    display: block;
  }
  /* Subtle clean article / doc styles */
  .doc-meta { font-size: 12px; color: #64748B; margin-bottom: 10px; display: flex; gap: 12px; align-items: center; }
  .doc-title { font-size: 24px; font-weight: 700; color: #0F172A; letter-spacing: -0.02em; margin-bottom: 14px; line-height: 1.25; }
  .doc-p { font-size: 14px; line-height: 1.65; color: #334155; margin-bottom: 12px; }
  .doc-h2 { font-size: 15px; font-weight: 700; color: #1E293B; margin: 18px 0 8px; }
  .doc-list { padding-left: 18px; font-size: 13.5px; line-height: 1.65; color: #334155; }
  .doc-list li { margin-bottom: 6px; }
  .highlight { background: #FEF3C7; padding: 1px 4px; border-radius: 3px; }
  .sheet-table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12.5px; }
  .sheet-table th, .sheet-table td { border: 1px solid #E2E8F0; padding: 8px 10px; text-align: left; }
  .sheet-table th { background: #F8FAFC; font-weight: 600; color: #334155; }
  .sheet-table td.num { text-align: right; font-variant-numeric: tabular-nums; }
  .sheet-table .new-col { background: #ECFDF5; color: #065F46; }
  .provider-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; }
  .provider-card {
    border: 1px solid #E2E8F0;
    border-radius: 10px;
    padding: 14px;
    background: #F8FAFC;
  }
  .provider-card .p-name { font-size: 13.5px; font-weight: 700; color: #0F172A; margin-bottom: 4px; }
  .provider-card .p-url { font-size: 11px; color: #64748B; font-family: ui-monospace, SFMono-Regular, monospace; word-break: break-all; }
  .trust-strip {
    margin-top: 18px;
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }
  .trust-chip {
    font-size: 12px;
    font-weight: 600;
    color: #065F46;
    background: #ECFDF5;
    border: 1px solid #A7F3D0;
    padding: 5px 10px;
    border-radius: 8px;
  }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="badge">${stepBadge}</div>
      <h1>${headline}</h1>
      <p class="subtitle">${subtitle}</p>
    </div>
    <div class="brand-pill">
      <img src="${iconDataUrl}" alt="Pesat AI" />
      <span>Pesat AI Browser Agent</span>
    </div>
  </div>
  <div class="window">
    <div class="chrome-bar">
      <div class="dots"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span></div>
      <div class="omnibox"><span class="lock">🔒</span>${urlText}</div>
    </div>
    <div class="workspace">
      <div class="browser-pane">${browserContentHtml}</div>
      <div class="sidepanel-pane">
        <img src="data:image/png;base64,${sidepanelBase64}" alt="Sidepanel" />
      </div>
    </div>
  </div>
</body>
</html>`);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(outDir, outFile) });
  await page.close();
  console.log(`  ✓ ${outFile}`);
}

async function generatePromoTile(browser) {
  const page = await browser.newPage({ viewport: PROMO_TILE_SIZE, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 440px;
    height: 280px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif;
    background: #0F172A;
    background-image:
      radial-gradient(circle at 100% 0%, rgba(56, 189, 248, 0.14), transparent 55%),
      linear-gradient(180deg, #0F172A 0%, #111C33 100%);
    color: #F8FAFC;
    padding: 34px 32px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
  }
  .top { display: flex; align-items: center; gap: 14px; }
  .logo-box {
    width: 56px;
    height: 56px;
    border-radius: 14px;
    background: #FFFFFF;
    padding: 6px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
  }
  .logo-box img { width: 44px; height: 44px; border-radius: 8px; }
  .title { font-size: 26px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.1; }
  .tag { font-size: 13px; font-weight: 500; color: #7DD3FC; margin-top: 3px; }
  .desc {
    font-size: 14.5px;
    line-height: 1.5;
    color: #CBD5E1;
    max-width: 360px;
  }
  .pills { display: flex; gap: 8px; flex-wrap: wrap; }
  .pill {
    font-size: 11px;
    font-weight: 600;
    color: #E2E8F0;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.12);
    padding: 5px 10px;
    border-radius: 6px;
  }
</style>
</head>
<body>
  <div class="top">
    <div class="logo-box"><img src="${iconDataUrl}" alt="Pesat AI" /></div>
    <div>
      <div class="title">Pesat AI</div>
      <div class="tag">Browser Agent for Chrome</div>
    </div>
  </div>
  <p class="desc">Summarize pages, edit Google Docs &amp; Sheets, and run browser tasks right from the Chrome side panel.</p>
  <div class="pills">
    <span class="pill">Side Panel</span>
    <span class="pill">Google Docs &amp; Sheets</span>
    <span class="pill">BYOK Ready</span>
  </div>
</body>
</html>`);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(outDir, 'promo-tile-440x280.png') });
  await page.close();
  console.log('  ✓ promo-tile-440x280.png');
}

async function captureSidepanelState(browser, setupFn) {
  const page = await browser.newPage({ viewport: { width: 400, height: 615 }, deviceScaleFactor: 1 });
  await page.addInitScript(mockChromeInit);
  await page.goto(sidepanelUrl, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  if (setupFn) await page.evaluate(setupFn);
  await page.waitForTimeout(800);
  const buf = await page.screenshot({ type: 'png' });
  await page.close();
  return buf.toString('base64');
}

async function main() {
  ensureDir(outDir);
  console.log('Generating clean, honest Chrome Web Store assets...');
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });

  try {
    // 1. Welcome view
    const welcomeShot = await captureSidepanelState(browser, () => {
      const w = document.getElementById('welcomeView');
      if (w) w.style.display = '';
    });
    await buildFramedScreenshot(browser, {
      outFile: 'screenshot-1-welcome.png',
      stepBadge: 'Chrome Side Panel',
      headline: 'Your AI workspace, right beside your tabs',
      subtitle: 'No switching windows. Open Pesat AI with Ctrl+Shift+Y whenever you need help on a page.',
      urlText: 'docs.google.com/document/d/q4-product-brief/edit',
      browserContentHtml: `
        <div class="doc-meta"><span>📄 Google Docs</span><span>•</span><span>Last edited 2 min ago</span></div>
        <div class="doc-title">Q4 Product Strategy &amp; Launch Checklist</div>
        <p class="doc-p">This quarter focuses on improving onboarding clarity, reducing friction during OAuth sign-in, and giving users transparent control before automated actions run inside their browser.</p>
        <div class="doc-h2">Key Priorities</div>
        <ul class="doc-list">
          <li>Ship reliable Google Docs &amp; Sheets integration using official REST APIs.</li>
          <li>Keep all OAuth tokens in memory-only session storage for better security.</li>
          <li>Provide clear English UI labels and concise, structured summaries.</li>
        </ul>
        <div class="trust-strip">
          <span class="trust-chip">✓ Manifest V3</span>
          <span class="trust-chip">✓ Session-Only Tokens</span>
          <span class="trust-chip">✓ No Hidden Background Ads</span>
        </div>
      `,
      sidepanelBase64: welcomeShot,
    });

    // 2. Chat summary view
    const chatShot = await captureSidepanelState(browser, () => {
      const w = document.getElementById('welcomeView');
      if (w) w.style.display = 'none';
      const chatArea = document.getElementById('chatArea');
      if (!chatArea) return;
      chatArea.innerHTML = `
        <div class="message-bubble-wrapper user-wrapper">
          <div class="message-bubble user-bubble">Summarize this article into 3 clear bullet points and include the main takeaway.</div>
        </div>
        <div class="message-bubble-wrapper assistant-wrapper">
          <div class="message-bubble assistant-bubble markdown-body">
            <p><strong>Summary</strong></p>
            <ul>
              <li><strong>Faster Research:</strong> Compare specs and sources in one place without endless tab juggling.</li>
              <li><strong>Clean Output:</strong> Summaries keep headings, bullet points, and tables easy to copy or insert.</li>
              <li><strong>Direct Workspace Sync:</strong> Send findings straight into Google Docs or Sheets when connected.</li>
            </ul>
            <p><em>Takeaway:</em> Use Active Tab context for quick reading, and connect Google only when you need direct Docs or Sheets edits.</p>
          </div>
        </div>
      `;
    });
    await buildFramedScreenshot(browser, {
      outFile: 'screenshot-2-chat.png',
      stepBadge: 'Read & Summarize',
      headline: 'Turn long pages into crisp, structured notes',
      subtitle: 'Read the active tab, extract key facts, and copy clean summaries into your documents.',
      urlText: 'example.com/research/browser-productivity-report',
      browserContentHtml: `
        <div class="doc-meta"><span>📰 Article</span><span>•</span><span>8 min read</span></div>
        <div class="doc-title">How Side-Panel Assistants Reduce Tab Switching</div>
        <p class="doc-p">Modern knowledge workers regularly keep 15–30 tabs open across research articles, spreadsheets, and docs. <span class="highlight">Context switching costs an estimated 20+ minutes of focus per hour.</span></p>
        <p class="doc-p">Browser extensions that stay inside the native Chrome Side Panel let readers ask follow-up questions without leaving the source page, keeping citations and verification just one glance away.</p>
        <div class="doc-h2">Highlights</div>
        <ul class="doc-list">
          <li>Faster synthesis across open documentation and reports.</li>
          <li>Fewer copy-paste formatting errors in Google Sheets.</li>
          <li>Better accuracy when answers stay grounded in the visible tab.</li>
        </ul>
      `,
      sidepanelBase64: chatShot,
    });

    // 3. Permission / Safety approval view
    const agentShot = await captureSidepanelState(browser, () => {
      const w = document.getElementById('welcomeView');
      if (w) w.style.display = 'none';
      const status = document.getElementById('agentStatus');
      if (status) { status.textContent = 'Ready'; status.className = 'status-badge ready'; }
      const chatArea = document.getElementById('chatArea');
      if (!chatArea) return;
      chatArea.innerHTML = `
        <div class="message-bubble-wrapper user-wrapper">
          <div class="message-bubble user-bubble">Add a "Source" column to this spreadsheet without modifying existing columns.</div>
        </div>
        <div class="confirm-card" style="margin-top:8px;">
          <div class="confirm-header-row">
            <div class="confirm-icon-badge">🛡️</div>
            <div class="confirm-title-wrap">
              <div class="confirm-title">Permission Required — Confirm Action</div>
              <div class="confirm-subtitle">Agent requests permission to execute the following action:</div>
            </div>
          </div>
          <div class="confirm-action-box">
            <div class="confirm-meta-row">
              <span class="confirm-meta-label">Action</span>
              <span class="confirm-action-badge">Update Range</span>
            </div>
            <div class="confirm-meta-row">
              <span class="confirm-meta-label">Description</span>
              <span class="confirm-meta-val">Write Sheet1!D1:D4 (replace: false)</span>
            </div>
          </div>
          <div class="confirm-actions">
            <button class="confirm-btn confirm-btn-allow"><span>Allow Once</span></button>
            <button class="confirm-btn confirm-btn-cancel"><span>Cancel</span></button>
          </div>
        </div>
      `;
    });
    await buildFramedScreenshot(browser, {
      outFile: 'screenshot-3-agent.png',
      stepBadge: 'Safety & Control',
      headline: 'You approve every action before it runs',
      subtitle: 'Clear confirmation cards protect your spreadsheets, docs, and forms from unwanted edits.',
      urlText: 'docs.google.com/spreadsheets/d/market-comparison/edit',
      browserContentHtml: `
        <div class="doc-meta"><span>📊 Google Sheets</span><span>•</span><span>Sheet1 • Existing data preserved</span></div>
        <div class="doc-title">Regional Economic Snapshot</div>
        <table class="sheet-table">
          <thead>
            <tr><th>Indicator</th><th class="num">Country A</th><th class="num">Country B</th><th class="new-col">Source (New)</th></tr>
          </thead>
          <tbody>
            <tr><td>GDP Growth (%)</td><td class="num">5.05</td><td class="num">2.60</td><td class="new-col">World Bank</td></tr>
            <tr><td>Inflation (%)</td><td class="num">2.30</td><td class="num">2.40</td><td class="new-col">Central Bank</td></tr>
            <tr><td>Population (M)</td><td class="num">281.0</td><td class="num">6.0</td><td class="new-col">National Stats</td></tr>
          </tbody>
        </table>
        <div class="trust-strip">
          <span class="trust-chip">✓ Appends column cleanly</span>
          <span class="trust-chip">✓ No duplicate tables</span>
          <span class="trust-chip">✓ Plain text (no raw **Markdown**)</span>
        </div>
      `,
      sidepanelBase64: agentShot,
    });

    // 4. Settings / BYOK view
    const settingsShot = await captureSidepanelState(browser, () => {
      const btnSettings = document.getElementById('btnSettings');
      if (btnSettings) btnSettings.click();
    });
    await buildFramedScreenshot(browser, {
      outFile: 'screenshot-4-settings.png',
      stepBadge: 'Bring Your Own Key',
      headline: 'Use the AI provider you already trust',
      subtitle: 'Works with Google AI Studio, OpenAI, Anthropic, OpenRouter, Groq, or any HTTPS OpenAI-compatible API.',
      urlText: 'aistudio.google.com/app/apikey',
      browserContentHtml: `
        <div class="doc-meta"><span>🔑 Flexible Providers</span><span>•</span><span>No lock-in</span></div>
        <div class="doc-title">Supported AI Endpoints</div>
        <p class="doc-p">Connect your own HTTPS API key directly inside Settings. Your key stays stored locally in Chrome and is never shared with third parties.</p>
        <div class="provider-grid">
          <div class="provider-card">
            <div class="p-name">Google AI Studio</div>
            <div class="p-url">generativelanguage.googleapis.com/v1beta/openai/</div>
          </div>
          <div class="provider-card">
            <div class="p-name">OpenAI</div>
            <div class="p-url">api.openai.com/v1</div>
          </div>
          <div class="provider-card">
            <div class="p-name">OpenRouter</div>
            <div class="p-url">openrouter.ai/api/v1</div>
          </div>
          <div class="provider-card">
            <div class="p-name">Groq / Custom HTTPS</div>
            <div class="p-url">api.groq.com/openai/v1</div>
          </div>
        </div>
        <div class="trust-strip">
          <span class="trust-chip">✓ Built-in Test Connection</span>
          <span class="trust-chip">✓ Report Bug / Issue Modal</span>
        </div>
      `,
      sidepanelBase64: settingsShot,
    });

    // 5. Promo tile
    await generatePromoTile(browser);

    console.log('\nAll Chrome Web Store assets generated in store-assets/');
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('Failed to generate store assets:', err);
  process.exit(1);
});
