// scripts/generate-store-assets.mjs
// Auto-generate Chrome Web Store assets (1280x800 screenshots + 440x280 promo tile)
// Usage: node scripts/generate-store-assets.mjs

import { chromium } from '@playwright/test';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const sidepanelUrl = `file://${path.resolve(rootDir, 'sidepanel/sidepanel.html')}`;
const outDir = path.resolve(rootDir, 'store-assets');

// Chrome Web Store required sizes
const SCREENSHOT_SIZE = { width: 1280, height: 800 };
const PROMO_TILE_SIZE = { width: 440, height: 280 };

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

// Mock chrome API for sidepanel to load standalone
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
            apiKey: 'sk-test-mock-key',
            apiBaseUrl: 'https://api.pesatrouter.com/v1',
            apiFormat: 'openai-chat',
            modelName: 'pesat-flash',
            enableTelemetry: false,
            pesat_models: [
              { id: 'pesat-flash', name: 'Pesat Flash', context: '1M', enabled: true, provider: 'pesat', badge: 'Fast' },
              { id: 'gpt-4o', name: 'GPT-4o', context: '128K', enabled: true, provider: 'openai', badge: 'BYOK' },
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
      query: (q, cb) => { const tabs = [{ id: 1, url: 'https://example.com', title: 'Example Page' }]; if (cb) cb(tabs); return Promise.resolve(tabs); },
      sendMessage: (id, msg, cb) => { if (cb) cb({ success: true }); return Promise.resolve({ success: true }); },
    },
  };
};

async function captureWelcome(page) {
  await page.evaluate(() => {
    const w = document.getElementById('welcomeView');
    if (w) w.style.display = '';
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outDir, 'screenshot-1-welcome.png') });
  console.log('  ✓ screenshot-1-welcome.png');
}

async function captureChat(page) {
  await page.evaluate(() => {
    const welcome = document.getElementById('welcomeView');
    if (welcome) welcome.style.display = 'none';
    const chatArea = document.getElementById('chatArea');
    if (!chatArea) return;
    chatArea.innerHTML = `
      <div class="message-bubble-wrapper user-wrapper">
        <div class="message-bubble user-bubble">Search this page for the latest AI browser agent news and summarize the key points.</div>
      </div>
      <div class="message-bubble-wrapper assistant-wrapper">
        <div class="message-bubble assistant-bubble markdown-body">
          <p>Here is a summary of the latest AI browser agent trends:</p>
          <ul>
            <li><strong>Agentic Execution:</strong> Automation is shifting from chat to multi-step web actions.</li>
            <li><strong>Context Grounding:</strong> Extensions read the active DOM and understand subtab navigation.</li>
            <li><strong>Privacy First:</strong> Isolated operations with zero UI data leakage.</li>
          </ul>
        </div>
      </div>
    `;
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(outDir, 'screenshot-2-chat.png') });
  console.log('  ✓ screenshot-2-chat.png');
}

async function captureAgentExecuting(page) {
  await page.evaluate(() => {
    const welcome = document.getElementById('welcomeView');
    if (welcome) welcome.style.display = 'none';

    // Status badge di header
    const status = document.getElementById('agentStatus');
    if (status) { status.textContent = 'Working'; status.className = 'status-badge working'; }

    // Tampilkan user message di chat
    const chatArea = document.getElementById('chatArea');
    if (chatArea) {
      chatArea.innerHTML = `
        <div class="message-bubble-wrapper user-wrapper">
          <div class="message-bubble user-bubble">Search this page and fill the contact form with the results.</div>
        </div>
      `;
    }

    // Tampilkan floating status indicator (spinner + teks) seperti UI asli
    const indicator = document.getElementById('agentStatusIndicator');
    if (indicator) indicator.classList.remove('hidden');
    const indicatorText = document.getElementById('statusIndicatorText');
    if (indicatorText) indicatorText.textContent = 'Running actions...';

    // Tampilkan stop bar (kontrol hentikan) seperti UI asli
    const stopBar = document.getElementById('stopBar');
    if (stopBar) stopBar.classList.remove('hidden');
  });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(outDir, 'screenshot-3-agent.png') });
  console.log('  ✓ screenshot-3-agent.png');
}

async function captureSettings(page) {
  await page.evaluate(() => {
    const welcome = document.getElementById('welcomeView');
    if (welcome) welcome.style.display = 'none';
    // Langsung tampilkan settings panel (hindari ketergantungan dropdown menu)
    const settingsPanel = document.getElementById('settingsPanel');
    if (settingsPanel) settingsPanel.classList.remove('hidden');
  });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(outDir, 'screenshot-4-settings.png') });
  console.log('  ✓ screenshot-4-settings.png');
}

async function generatePromoTile() {
  // Render a simple branded promo tile via a data URL page
  const browser = await chromium.launch({ channel: 'chrome', headless: false });
  const promo = await browser.newContext({ viewport: PROMO_TILE_SIZE, deviceScaleFactor: 1 });
  const p = await promo.newPage();
  const svg = `
  <svg width="440" height="280" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="440" y2="280" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#0F172A"/>
        <stop offset="100%" stop-color="#2563EB"/>
      </linearGradient>
    </defs>
    <rect width="440" height="280" fill="url(#bg)"/>
    <circle cx="80" cy="90" r="44" fill="#38BDF8" opacity="0.9"/>
    <path d="M60 78l20-8 20 8-12 26-8-12-8 12z" fill="#0F172A"/>
    <text x="150" y="95" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#FFFFFF">Pesat AI</text>
    <text x="150" y="130" font-family="Arial, sans-serif" font-size="18" fill="#BAE6FD">Browser Agent</text>
    <text x="40" y="200" font-family="Arial, sans-serif" font-size="16" fill="#E2E8F0">Automate web tasks with AI — search, click,</text>
    <text x="40" y="224" font-family="Arial, sans-serif" font-size="16" fill="#E2E8F0">type, extract data &amp; fill forms across tabs.</text>
  </svg>`;
  await p.setContent(`<body style="margin:0">${svg}</body>`);
  await p.screenshot({ path: path.join(outDir, 'promo-tile-440x280.png') });
  await promo.close();
  await browser.close();
  console.log('  ✓ promo-tile-440x280.png');
}

async function main() {
  ensureDir(outDir);
  console.log('🎨 Generating Chrome Web Store assets...\n');

  const browser = await chromium.launch({ channel: 'chrome', headless: false });
  const context = await browser.newContext({ viewport: SCREENSHOT_SIZE, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.addInitScript(mockChromeInit);
  await page.goto(sidepanelUrl);
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(500);

  console.log('📸 Capturing screenshots (1280x800):');
  await captureWelcome(page);
  await captureChat(page);
  await captureAgentExecuting(page);
  await captureSettings(page);

  await context.close();
  await browser.close();

  console.log('\n🖼️  Generating promo tile (440x280):');
  await generatePromoTile();

  console.log(`\n✅ Done! Assets saved to: ${outDir}`);
  console.log('   Files:');
  for (const f of fs.readdirSync(outDir)) {
    const stat = fs.statSync(path.join(outDir, f));
    console.log(`   - ${f} (${(stat.size / 1024).toFixed(1)} KB)`);
  }
}

main().catch((err) => { console.error(err); process.exit(1); });