const test = require('node:test');
const assert = require('node:assert/strict');
const Agent = require('../extension/agent-engine.js');

// Integration-level routing guard: the fast lookup path must take priority over
// the analysis/summary gate so "cek ... apakah ..." is not shadowed by runAnalysisFlow
// (which only reads the active tab instead of opening the platform).

test('routing: YouTube channel lookup is NOT shadowed by analysis gate', () => {
  const goal = 'buka youtube dan cek apakah ada channel bernama windah basudara';
  assert.equal(Agent.resolveStartTaskRoute(goal), 'lookup');
});

test('routing: Twitter account lookup resolves to lookup', () => {
  assert.equal(Agent.resolveStartTaskRoute('cek apakah ada akun bernama elonmusk di twitter'), 'lookup');
});

test('routing: pure summary/analysis still routes to analysis', () => {
  assert.equal(Agent.resolveStartTaskRoute('rangkum artikel ini'), 'analysis');
  assert.equal(Agent.resolveStartTaskRoute('apa penyebab inflasi?'), 'analysis');
});

test('routing: simple navigation routes to agent loop', () => {
  assert.equal(Agent.resolveStartTaskRoute('buka google.com'), 'agent');
});

test('routing: lookup phrase with "apakah" would otherwise match analysis (regression)', () => {
  // Sanity: the phrase contains "cek" and "apakah" which the analysis gate matches,
  // yet lookup must win because it is evaluated first.
  const goal = 'cek apakah ada channel bernama windah basudara di youtube';
  assert.equal(Agent.resolveStartTaskRoute(goal), 'lookup');
});