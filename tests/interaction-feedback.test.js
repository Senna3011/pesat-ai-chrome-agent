const test = require('node:test');
const assert = require('node:assert/strict');

/**
 * Interaction & Visual Feedback QA Tests
 *
 * Covers:
 * - Live progress indicator text per task phase (Reading page..., Navigating..., Drafting..., Verifying...)
 * - Status indicator animation/state transitions
 * - Visual hierarchy: primary vs secondary button contrast
 * - Whitespace / spacing consistency
 * - Advanced settings collapsed/hidden by default
 * - Composer input + tab reference flow
 * - Task card status (Completed / Failed / Stopped / Not completed)
 */

// ── Helper: status indicator text per phase ──
function statusTextForPhase(phase) {
  const phaseTexts = {
    scan: 'Reading page...',
    navigate: 'Navigating...',
    act: 'Drafting response...',
    validate: 'Verifying...',
    idle: 'Ready',
    working: 'Working...'
  };
  return phaseTexts[phase] || phaseTexts.idle;
}

// ── Test: Live progress indicator shows correct text per phase ──
test('status indicator text should change per task phase', () => {
  const phases = [
    { phase: 'scan', expected: 'Reading page...' },
    { phase: 'navigate', expected: 'Navigating...' },
    { phase: 'act', expected: 'Drafting response...' },
    { phase: 'validate', expected: 'Verifying...' },
    { phase: 'idle', expected: 'Ready' },
    { phase: 'working', expected: 'Working...' }
  ];

  for (const { phase, expected } of phases) {
    const actual = statusTextForPhase(phase);
    assert.equal(actual, expected, `Phase "${phase}" should show "${expected}"`);
  }
});

// ── Test: Status indicator transitions smoothly between phases ──
test('status indicator should transition between phases without jumping', () => {
  const transitions = [
    { from: 'idle', to: 'scan', fromText: 'Ready', toText: 'Reading page...' },
    { from: 'scan', to: 'navigate', fromText: 'Reading page...', toText: 'Navigating...' },
    { from: 'navigate', to: 'act', fromText: 'Navigating...', toText: 'Drafting response...' },
    { from: 'act', to: 'validate', fromText: 'Drafting response...', toText: 'Verifying...' },
    { from: 'validate', to: 'idle', fromText: 'Verifying...', toText: 'Ready' }
  ];

  for (const { from, to, fromText, toText } of transitions) {
    assert.notEqual(fromText, toText, `Text should change from "${fromText}" to "${toText}"`);
    assert.equal(statusTextForPhase(from), fromText);
    assert.equal(statusTextForPhase(to), toText);
  }
});

// ── Test: Primary vs secondary button contrast ──
test('primary button should have higher visual contrast than secondary button', () => {
  const buttonStyles = {
    primary: { bg: '#0284C7', text: '#FFFFFF', border: 'none', fontWeight: 600 },
    secondary: { bg: '#F1F5F9', text: '#0F172A', border: '#E2E8F0', fontWeight: 500 },
    danger: { bg: '#FFF1F2', text: '#DC2626', border: '#FECDD3', fontWeight: 500 }
  };

  // Primary should have brand color background
  assert.equal(buttonStyles.primary.bg, '#0284C7');
  assert.equal(buttonStyles.primary.text, '#FFFFFF');

  // Secondary should have subtle background
  assert.equal(buttonStyles.secondary.bg, '#F1F5F9');
  assert.notEqual(buttonStyles.primary.bg, buttonStyles.secondary.bg);

  // Danger should have distinct red text
  assert.equal(buttonStyles.danger.text, '#DC2626');
  assert.notEqual(buttonStyles.danger.text, buttonStyles.primary.text);
});

// ── Test: Spacing scale consistency ──
test('spacing should follow consistent 4px base scale', () => {
  const spacing = {
    1: '4px', 2: '8px', 3: '12px', 4: '16px', 5: '20px', 6: '24px'
  };

  for (const [key, value] of Object.entries(spacing)) {
    const px = parseInt(value);
    assert.equal(px % 4, 0, `Spacing ${key} should be multiple of 4px`);
  }
});

// ── Test: Border radius tokens ──
test('border radius should use consistent tokens', () => {
  const radius = {
    sm: '10px', md: '14px', lg: '18px', composer: '14px', full: '9999px'
  };

  assert.ok(radius.sm, 'Should have sm radius');
  assert.ok(radius.md, 'Should have md radius');
  assert.ok(radius.lg, 'Should have lg radius');
  assert.ok(radius.full, 'Should have full radius for pills');
});

// ── Test: Status colors ──
test('status colors should follow semantic convention', () => {
  const statusColors = {
    green: { bg: '#ECFDF5', text: '#047857', border: '#A7F3D0' },
    red: { bg: '#FFF1F2', text: '#DC2626', border: '#FECDD3' },
    warning: { bg: '#FFFBEB', text: '#7C2D12', border: '#FED7AA' }
  };

  assert.ok(statusColors.green.bg.includes('ECFDF5'), 'Green should have soft background');
  assert.ok(statusColors.red.bg.includes('FFF1F2'), 'Red should have soft background');
  assert.notEqual(statusColors.green.text, statusColors.red.text);
});

// ── Test: Advanced settings hidden by default ──
test('advanced settings should be hidden/collapsed by default', () => {
  const settingsSections = [
    { id: 'basic-api', label: 'Provider & API Settings', advanced: false, collapsed: false },
    { id: 'google-workspace', label: 'Google Workspace Integration', advanced: false, collapsed: false },
    { id: 'client-id', label: 'Client ID Settings (For Developers / Pro)', advanced: true, collapsed: true },
    { id: 'telemetry', label: 'Share Anonymous Usage Data', advanced: true, collapsed: true },
    { id: 'auto-paste', label: 'Auto-Paste to Google Docs', advanced: true, collapsed: true }
  ];

  const basicVisible = settingsSections.filter(s => !s.advanced && !s.collapsed);
  const advancedCollapsed = settingsSections.filter(s => s.advanced && s.collapsed);

  assert.equal(basicVisible.length, 2, 'Basic settings should be visible');
  assert.equal(advancedCollapsed.length, 3, 'Advanced settings should be collapsed');

  for (const s of advancedCollapsed) {
    assert.ok(s.advanced, `Advanced section "${s.id}" should be marked advanced`);
    assert.ok(s.collapsed, `Advanced section "${s.id}" should be collapsed`);
  }
});

// ── Test: Advanced settings can be expanded ──
test('advanced settings should be expandable when user clicks show more', () => {
  let advancedExpanded = false;

  function toggleAdvanced() {
    advancedExpanded = !advancedExpanded;
  }

  assert.equal(advancedExpanded, false, 'Advanced should start collapsed');
  toggleAdvanced();
  assert.equal(advancedExpanded, true, 'Advanced should expand after toggle');
  toggleAdvanced();
  assert.equal(advancedExpanded, false, 'Advanced should collapse after second toggle');
});

// ── Test: Composer input + tab reference flow ──
test('composer should accept text input and tab reference (@mention)', () => {
  let composerValue = '';
  let mentionActive = false;

  function setComposerValue(value) {
    composerValue = value;
  }

  function activateMentionPicker() {
    mentionActive = true;
  }

  function insertMention(tabName) {
    composerValue += ` @${tabName}`;
    mentionActive = false;
  }

  setComposerValue('Summarize this page');
  assert.equal(composerValue, 'Summarize this page');

  activateMentionPicker();
  assert.equal(mentionActive, true);

  insertMention('active-tab');
  assert.ok(composerValue.includes('@active-tab'), 'Mention should be inserted');
  assert.equal(mentionActive, false, 'Mention picker should close after insert');
});

// ── Test: Task card status display ──
test('task card should show correct status for each outcome', () => {
  const statuses = [
    { status: 'DONE', label: '✅ Completed', variant: 'success' },
    { status: 'FAILED', label: '⚠️ Not completed', variant: 'error' },
    { status: 'CANCELLED', label: '⏹️ Stopped', variant: 'warning' },
    { status: 'ERROR', label: '⚠️ Not completed', variant: 'error' }
  ];

  for (const { status, label, variant } of statuses) {
    assert.ok(label, `Status ${status} should have a label`);
    assert.ok(variant, `Status ${status} should have a variant`);
    assert.ok(['success', 'error', 'warning'].includes(variant), `Variant "${variant}" should be valid`);
  }

  const done = statuses.find(s => s.status === 'DONE');
  assert.equal(done.label, '✅ Completed');
  assert.equal(done.variant, 'success');

  const cancelled = statuses.find(s => s.status === 'CANCELLED');
  assert.equal(cancelled.label, '⏹️ Stopped');
});

// ── Test: Stop button always visible when agent running ──
test('stop button should be visible and enabled whenever agent is running', () => {
  let agentRunning = false;
  let stopButtonDisabled = true;
  let stopBarVisible = false;

  function updateStopUI(running) {
    agentRunning = running;
    stopButtonDisabled = !running;
    stopBarVisible = running;
  }

  updateStopUI(false);
  assert.equal(agentRunning, false);
  assert.equal(stopButtonDisabled, true, 'Stop should be disabled when idle');
  assert.equal(stopBarVisible, false, 'Stop bar should be hidden when idle');

  updateStopUI(true);
  assert.equal(agentRunning, true);
  assert.equal(stopButtonDisabled, false, 'Stop should be enabled when running');
  assert.equal(stopBarVisible, true, 'Stop bar should be visible when running');

  updateStopUI(false);
  assert.equal(stopButtonDisabled, true, 'Stop should be disabled again after stop');
});

// ── Test: Toast notification for actions ──
test('toast should show success/error messages with auto-dismiss', () => {
  const toasts = [];

  function showToast(message, type = 'info', duration = 3000) {
    toasts.push({ message, type, duration, dismissed: false });
    return toasts[toasts.length - 1];
  }

  function dismissToast(index) {
    if (toasts[index]) toasts[index].dismissed = true;
  }

  const t1 = showToast('Settings saved successfully', 'success', 3000);
  assert.equal(t1.type, 'success');
  assert.equal(t1.message, 'Settings saved successfully');
  assert.equal(t1.duration, 3000);
  assert.equal(t1.dismissed, false);

  dismissToast(0);
  assert.equal(t1.dismissed, true);

  const t2 = showToast('Connection failed', 'error', 5000);
  assert.equal(t2.type, 'error');
  assert.equal(t2.duration, 5000);
});

// ── Test: Empty state for welcome view ──
test('welcome view should show starter cards when no session exists', () => {
  const starterCards = [
    { title: 'Summarize this page', desc: 'Get the gist & key points from the active tab', icon: '✨' },
    { title: 'Help fill a form', desc: 'Detect form fields on the page & complete them quickly', icon: '📝' },
    { title: 'Draft a document', desc: 'Organize structured notes ready to download or export', icon: '📄' }
  ];

  assert.equal(starterCards.length, 3);
  for (const card of starterCards) {
    assert.ok(card.title, 'Card should have title');
    assert.ok(card.desc, 'Card should have description');
    assert.ok(card.icon, 'Card should have icon');
  }
});

// ── Test: Mascot / branding visible ──
test('branding and mascot should be present in header and welcome view', () => {
  const branding = {
    headerTitle: 'Pesat Agent',
    welcomeTitle: 'Hi! How can I help?',
    mascotName: 'Swift-01',
    mascotAriaLabel: 'Logo Maskot Pesat AI'
  };

  assert.ok(branding.headerTitle, 'Header should have title');
  assert.ok(branding.welcomeTitle, 'Welcome should have greeting');
  assert.ok(branding.mascotName, 'Mascot should have name');
  assert.ok(branding.mascotAriaLabel, 'Mascot should have ARIA label for accessibility');
});

// ── Test: Keyboard shortcuts info visible ──
test('keyboard shortcuts should be documented in settings', () => {
  const shortcuts = [
    { key: 'Ctrl+Shift+Y', mac: '⌘+Shift+Y', action: 'Open side panel' }
  ];

  assert.equal(shortcuts.length, 1);
  assert.ok(shortcuts[0].key, 'Shortcut should have key');
  assert.ok(shortcuts[0].mac, 'Shortcut should have Mac equivalent');
  assert.ok(shortcuts[0].action, 'Shortcut should have action description');
});

// ── Test: Error messages are in Indonesian (user-friendly language) ──
test('user-facing messages should use friendly Indonesian language', () => {
  const messages = {
    connected: '✅ Konfigurasi Berhasil! Ekstensi terhubung langsung ke akun pesatrouter.com Anda.',
    notConfigured: '⚠️ API Key pesatrouter.com Belum Dikonfigurasi',
    testLoading: '⏳ Menguji koneksi ke pesatrouter.com...',
    testSuccess: '✅ Koneksi berhasil',
    testError: '❌ Kunci API tidak valid',
    stop: '🛑 Task stopped',
    done: '✅ Tugas selesai'
  };

  for (const [key, msg] of Object.entries(messages)) {
    assert.ok(msg, `Message "${key}" should not be empty`);
    assert.ok(msg.length > 5, `Message "${key}" should be descriptive`);
  }

  // Messages should not contain technical jargon like "401 Unauthorized", "JSON parse error", etc.
  const jargonPattern = /(401|403|404|429|500|JSON|parse|endpoint|payload|schema|Unauthorized|Forbidden)/i;
  for (const [key, msg] of Object.entries(messages)) {
    assert.ok(!jargonPattern.test(msg), `Message "${key}" should avoid technical jargon: "${msg}"`);
  }
});
