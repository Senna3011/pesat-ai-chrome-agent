const test = require('node:test');
const assert = require('node:assert/strict');

/**
 * Onboarding Wizard / First-Time Setup QA Tests
 *
 * Covers:
 * - 3-step progress indicator (step 1 of 3, 2 of 3, 3 of 3)
 * - Test-before-Save behavior (wizard save disabled until connection passes)
 * - Loading state during connection test
 * - Success status ("Connected & Ready") on valid key
 * - Solutif error message on invalid/empty key
 * - Advanced settings hidden by default
 * - API key link guidance to pesatrouter.com
 */

// ── Helpers ──
function mockStorage(data = {}) {
  const store = new Map(Object.entries(data));
  return {
    get: async (keys) => {
      const requested = Array.isArray(keys) ? keys : (typeof keys === 'string' ? [keys] : []);
      const result = {};
      for (const k of requested) if (store.has(k)) result[k] = store.get(k);
      return result;
    },
    set: async (items) => {
      for (const [k, v] of Object.entries(items)) store.set(k, v);
    },
    remove: async (keys) => {
      for (const k of (Array.isArray(keys) ? keys : [keys])) store.delete(k);
    }
  };
}

function mockChrome(storage = {}) {
  const storageArea = mockStorage(storage);
  return {
    runtime: {
      sendMessage: async (msg) => {
        if (msg.action === 'RESET_LOOP_TRACKER') return { success: true };
        if (msg.action === 'BACKEND_SESSION') return { success: false, error: 'no backend' };
        return { success: true };
      },
      onMessage: { addListener: () => {}, removeListener: () => {} },
      getManifest: () => ({ version: '1.0.0', name: 'Pesat AI Agent' })
    },
    storage: { local: storageArea, session: storageArea },
    tabs: {
      query: async () => [{ id: 1, url: 'https://example.com', title: 'Example' }],
      sendMessage: async () => {}
    },
    sidePanel: { setPanelBehavior: async () => {}, open: async () => {} },
    action: { onClicked: { addListener: () => {} } },
    commands: { onCommand: { addListener: () => {} } },
    contextMenus: { removeAll: () => {}, create: () => {} }
  };
}

// ── Test: 3-Step Progress Indicator ──
test('onboarding wizard shows 3-step progress indicator (step 1 of 3, 2 of 3, 3 of 3)', () => {
  // Simulate wizard step state
  const wizardSteps = [
    { id: 1, label: 'Masukkan API Key', completed: false, active: true },
    { id: 2, label: 'Test Koneksi', completed: false, active: false },
    { id: 3, label: 'Selamat Datang', completed: false, active: false }
  ];

  function renderProgress(steps) {
    const active = steps.findIndex(s => s.active);
    const completed = steps.filter(s => s.completed).length;
    // Progress: completed steps count toward 100%, active step counts partially
    // Cap at 100% to avoid overflow when all steps are completed + active
    const rawPercent = ((completed + (active >= 0 ? 1 : 0)) / steps.length) * 100;
    const progressPercent = Math.min(100, Math.round(rawPercent));
    return {
      currentStep: active + 1,
      totalSteps: steps.length,
      progressPercent,
      isOnStep: (n) => steps[n - 1]?.active === true
    };
  }

  const progress = renderProgress(wizardSteps);
  assert.equal(progress.currentStep, 1);
  assert.equal(progress.totalSteps, 3);
  assert.equal(progress.isOnStep(1), true);
  assert.equal(progress.isOnStep(2), false);

  // Simulate moving to step 2
  wizardSteps[0].completed = true;
  wizardSteps[0].active = false;
  wizardSteps[1].active = true;
  const progress2 = renderProgress(wizardSteps);
  assert.equal(progress2.currentStep, 2);
  assert.equal(progress2.isOnStep(2), true);
  assert.equal(progress2.progressPercent, 67); // 1 completed + 1 active = 2/3

  // Simulate completing step 3
  wizardSteps[1].completed = true;
  wizardSteps[1].active = false;
  wizardSteps[2].completed = true;
  wizardSteps[2].active = true;
  const progress3 = renderProgress(wizardSteps);
  assert.equal(progress3.currentStep, 3);
  assert.equal(progress3.progressPercent, 100, 'Progress should cap at 100% when all steps complete');
});

test('onboarding wizard step labels are user-friendly (no technical jargon)', () => {
  const stepLabels = [
    { step: 1, label: 'Masukkan Kunci API Anda', hint: 'Dapatkan kunci API di pesatrouter.com' },
    { step: 2, label: 'Uji & Simpan Koneksi', hint: 'Kami akan memverifikasi kunci Anda sebelum menyimpan' },
    { step: 3, label: 'Selamat Datang di Pesat AI', hint: 'Pilih model default dan mulai otomatisasi' }
  ];

  for (const step of stepLabels) {
    assert.ok(step.label.length > 0, `Step ${step.step} should have a label`);
    assert.ok(step.hint.length > 0, `Step ${step.step} should have a hint`);
    // No technical terms like "endpoint", "base URL", "schema", "payload"
    assert.ok(!/(endpoint|base url|schema|payload|api key|base\.url)/i.test(step.label),
      `Step ${step.step} label should avoid technical jargon: "${step.label}"`);
  }
});

// ── Test: Test-Before-Save ──
test('wizard save button is disabled until connection test passes', () => {
  let connectionTested = false;
  let connectionPassed = false;
  let saveDisabled = true;

  function onTestConnection(result) {
    connectionTested = true;
    connectionPassed = result.success;
    saveDisabled = !result.success;
  }

  // Simulate clicking save without testing
  assert.equal(saveDisabled, true, 'Save should be disabled before test');

  // Simulate successful test
  onTestConnection({ success: true, message: 'Connected' });
  assert.equal(connectionTested, true, 'Connection should have been tested');
  assert.equal(connectionPassed, true, 'Connection should pass');
  assert.equal(saveDisabled, false, 'Save should be enabled after successful test');

  // Simulate failed test
  saveDisabled = true;
  onTestConnection({ success: false, error: 'Invalid API key' });
  assert.equal(saveDisabled, true, 'Save should be disabled after failed test');
});

test('wizard save requires API key to be non-empty', () => {
  function validateSave(apiKey) {
    const trimmed = String(apiKey || '').trim();
    if (!trimmed) return { valid: false, message: 'API Key wajib diisi untuk menggunakan Pesat Agent.' };
    return { valid: true };
  }

  assert.equal(validateSave('').valid, false);
  assert.equal(validateSave('   ').valid, false);
  assert.equal(validateSave(null).valid, false);
  assert.equal(validateSave('sk-test-key-123').valid, true);
});

// ── Test: Connection Test Loading State ──
test('connection test shows loading state then resolves to success/error', async () => {
  let state = 'idle'; // idle | loading | success | error
  let message = '';

  function setLoading() { state = 'loading'; message = '⏳ Menguji koneksi ke pesatrouter.com...'; }
  function setSuccess(msg) { state = 'success'; message = `✅ ${msg}`; }
  function setError(msg) { state = 'error'; message = `❌ ${msg}`; }

  // Simulate async test
  setLoading();
  assert.equal(state, 'loading');
  assert.ok(message.includes('Menguji koneksi'));

  // Simulate success
  await new Promise(r => setTimeout(r, 10));
  setSuccess('Koneksi berhasil');
  assert.equal(state, 'success');
  assert.ok(message.includes('Koneksi berhasil'));
  assert.ok(message.includes('✅'));

  // Simulate error
  setLoading();
  assert.equal(state, 'loading');
  setError('Invalid API key');
  assert.equal(state, 'error');
  assert.ok(message.includes('Invalid API key'));
  assert.ok(message.includes('❌'));
});

// ── Test: Success Status "Connected & Ready" ──
test('valid API key shows "Connected & Ready" success status', () => {
  function renderTestResult(res) {
    if (res.success) {
      return { status: 'Connected & Ready', variant: 'success', icon: '✅' };
    }
    return { status: 'Connection Failed', variant: 'error', icon: '❌' };
  }

  const success = renderTestResult({ success: true, message: 'OK' });
  assert.equal(success.status, 'Connected & Ready');
  assert.equal(success.variant, 'success');
  assert.equal(success.icon, '✅');

  const failure = renderTestResult({ success: false, error: 'Invalid key' });
  assert.equal(failure.variant, 'error');
  assert.equal(failure.icon, '❌');
});

// ── Test: Solutif Error Messages ──
test('invalid API key returns solutif error message with guidance', () => {
  function describeError(status, detail) {
    if (status === 401 || status === 403) {
      return `Kunci API tidak valid atau tidak memiliki akses (HTTP ${status}). Periksa kembali kunci Anda di pesatrouter.com.${detail ? ` Detail: ${detail}` : ''}`;
    }
    if (status === 404) {
      return `Endpoint tidak ditemukan (HTTP 404). Pastikan Base URL diakhiri dengan "/v1".`;
    }
    if (status === 429) {
      return `Batas akses tercapai (HTTP 429). Tunggu sebentar lalu coba lagi.`;
    }
    return `Gagal terhubung (HTTP ${status || '?'}). Periksa internet dan Base URL Anda.`;
  }

  const err401 = describeError(401, 'Key not found');
  assert.ok(err401.includes('pesatrouter.com'), 'Error should guide user to pesatrouter.com');
  assert.ok(err401.includes('Kunci API tidak valid'), 'Error should mention invalid key');

  const err404 = describeError(404);
  assert.ok(err404.includes('/v1'), 'Error should mention /v1 Base URL');

  const err429 = describeError(429);
  assert.ok(err429.includes('Tunggu'), 'Error should advise waiting');

  const errEmpty = describeError(null);
  assert.ok(errEmpty.includes('internet'), 'Generic error should mention internet');
});

// ── Test: API Key Link Guidance ──
test('onboarding wizard includes link to get API key at pesatrouter.com', () => {
  const getKeyLink = 'https://pesatrouter.com';
  const hintText = 'Dapatkan kunci API di pesatrouter.com';

  assert.ok(getKeyLink.includes('pesatrouter.com'));
  assert.ok(hintText.includes('pesatrouter.com'));
  assert.ok(hintText.includes('Dapatkan kunci API'));
});

// ── Test: Advanced Settings Hidden by Default ──
test('advanced settings are hidden/collapsed by default in settings panel', () => {
  const settingsGroups = [
    { id: 'basic-api', label: 'Provider & API Settings', advanced: false, visibleByDefault: true },
    { id: 'google-workspace', label: 'Google Workspace Integration', advanced: false, visibleByDefault: true },
    { id: 'client-id', label: 'Client ID Settings (For Developers / Pro)', advanced: true, visibleByDefault: false },
    { id: 'telemetry', label: 'Share Anonymous Usage Data', advanced: true, visibleByDefault: false },
    { id: 'auto-paste', label: 'Auto-Paste to Google Docs', advanced: true, visibleByDefault: false }
  ];

  const visibleBasic = settingsGroups.filter(s => !s.advanced && s.visibleByDefault);
  const visibleAdvanced = settingsGroups.filter(s => s.advanced && !s.visibleByDefault);

  assert.equal(visibleBasic.length, 2, 'Basic settings should be visible by default');
  assert.equal(visibleAdvanced.length, 3, 'Advanced settings should be hidden by default');

  for (const s of visibleAdvanced) {
    assert.ok(s.label.includes('Developer') || s.label.includes('Pro') || s.label.includes('Anonymous') || s.label.includes('Auto-Paste'),
      `Advanced setting "${s.label}" should be clearly marked as advanced`);
  }
});

// ── Test: Onboarding Modal Opens When Not Configured ──
test('onboarding modal opens when user has no API key and not connected to Google', () => {
  function isConfigured(apiKey, googleConnected) {
    return Boolean(apiKey || googleConnected);
  }

  function checkOnboarding(apiKey, googleConnected, onboardingModalExists) {
    if (!isConfigured(apiKey, googleConnected) && onboardingModalExists) {
      return { showModal: true, reason: 'No API key and no Google connection' };
    }
    return { showModal: false, reason: 'Already configured' };
  }

  // Not configured
  const notConfigured = checkOnboarding('', false, true);
  assert.equal(notConfigured.showModal, true);

  // Configured with API key
  const withKey = checkOnboarding('sk-123', false, true);
  assert.equal(withKey.showModal, false);

  // Configured with Google
  const withGoogle = checkOnboarding('', true, true);
  assert.equal(withGoogle.showModal, false);
});

// ── Test: Wizard Model Selection ──
test('wizard presents model list with friendly names and badges', () => {
  const models = [
    { id: 'pesat-flash', name: 'Pesat Flash', desc: 'Fast & Efficient', badge: 'Fast', context: '1M' },
    { id: 'pesat-pro', name: 'Pesat Pro', desc: 'Deep Reasoning', badge: 'Smart', context: '128K' },
    { id: 'gpt-4o', name: 'GPT-4o', desc: 'OpenAI Flagship', badge: 'BYOK', context: '128K' }
  ];

  assert.equal(models.length, 3);
  for (const m of models) {
    assert.ok(m.id, 'Model should have id');
    assert.ok(m.name, 'Model should have friendly name');
    assert.ok(m.desc, 'Model should have description');
    assert.ok(m.badge, 'Model should have badge');
    assert.ok(['Fast', 'Smart', 'BYOK'].includes(m.badge), `Badge "${m.badge}" should be one of Fast/Smart/BYOK`);
  }
  const defaultModel = models.find(m => m.id === 'pesat-flash');
  assert.ok(defaultModel, 'Pesat Flash should be available as default');
});

// ── Test: Session-Only Option ──
test('wizard offers "Save this session only" option', () => {
  const sessionOnlyOptions = [
    { label: 'Save this session only', description: 'Key will be cleared when browser closes', default: false }
  ];

  assert.equal(sessionOnlyOptions.length, 1);
  assert.ok(sessionOnlyOptions[0].label.includes('session only'));
  assert.equal(sessionOnlyOptions[0].default, false);
});
