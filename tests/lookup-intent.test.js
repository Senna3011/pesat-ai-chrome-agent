const test = require('node:test');
const assert = require('node:assert/strict');
const Agent = require('../extension/agent-engine.js');

// Fast lookup path: "cek apakah ada <channel/akun> bernama X di <platform>".
// These guard the parser that lets the sidepanel answer lookups with a single
// navigate + scan + chat call instead of the slow planner/loop/validator.

test('parseLookupIntent: YouTube channel lookup (reported slow case)', () => {
  const r = Agent.parseLookupIntent('buka youtube dan cek apakah ada channel bernama windah basudara');
  assert.ok(r, 'should detect a lookup intent');
  assert.equal(r.platform, 'youtube');
  assert.equal(r.query, 'windah basudara');
  assert.match(r.searchUrl, /youtube\.com\/results\?search_query=windah%20basudara/);
});

test('parseLookupIntent: Twitter/X account lookup', () => {
  const r = Agent.parseLookupIntent('cek apakah ada akun bernama elonmusk di twitter');
  assert.ok(r);
  assert.equal(r.platform, 'twitter');
  assert.equal(r.query, 'elonmusk');
});

test('parseLookupIntent: Instagram with "di" before platform', () => {
  const r = Agent.parseLookupIntent('pastikan apakah ada akun bernama bintang di instagram');
  assert.ok(r);
  assert.equal(r.platform, 'instagram');
  assert.equal(r.query, 'bintang');
});

test('parseLookupIntent: returns null for non-lookup commands', () => {
  assert.equal(Agent.parseLookupIntent('buka youtube dan putar lagu windah basudara'), null);
  assert.equal(Agent.parseLookupIntent('buatkan tabel harga laptop'), null);
  assert.equal(Agent.parseLookupIntent('kirim email ke a@b.co'), null);
});

test('parseLookupIntent: returns null when platform is missing', () => {
  assert.equal(Agent.parseLookupIntent('cek apakah ada channel bernama windah basudara'), null);
});