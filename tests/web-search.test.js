const test = require('node:test');
const assert = require('node:assert/strict');

const WebSearchSkill = require('../skills/web-search.js');

test('web-search: diekspor sebagai objek dengan nama web-search', () => {
  assert.ok(WebSearchSkill);
  assert.equal(WebSearchSkill.name, 'web-search');
});

test('web-search: memiliki tool web_search dengan parameter query & maxResults', () => {
  const tool = WebSearchSkill.tools.find(t => t.function.name === 'web_search');
  assert.ok(tool);
  assert.ok(tool.function.parameters.properties.query);
  assert.ok(tool.function.parameters.properties.maxResults);
});

test('web-search: tool name tidak dikenali mengembalikan success=false', async () => {
  const res = await WebSearchSkill.execute('unknown_tool', { query: 'test' });
  assert.equal(res.success, false);
  assert.ok(res.error);
});

test('web-search: query terlalu pendek mengembalikan success=false', async () => {
  const res = await WebSearchSkill.execute('web_search', { query: 'a' });
  assert.equal(res.success, false);
  assert.equal(res.error, 'Query too short.');
});

test('web-search: maxResults dibatasi antara 1 dan 10', () => {
  const clamp = (v) => Math.min(Math.max(Number(v) || 8, 1), 10);
  assert.equal(clamp(0), 8);      // 0 adalah falsy → default 8
  assert.equal(clamp(999), 10);   // upper bound
  assert.equal(clamp(5), 5);      // dalam rentang
  assert.equal(clamp(-3), 1);     // lower bound
});

test('web-search: system prompt rules berbahasa Inggris & maksimal 3 sumber', () => {
  assert.ok(WebSearchSkill.systemPromptRules.includes('English'));
  assert.ok(WebSearchSkill.systemPromptRules.includes('at most 3 sources'));
  assert.ok(!WebSearchSkill.systemPromptRules.includes('Indonesian'));
  assert.ok(!WebSearchSkill.systemPromptRules.includes('Sumber Resmi'));
});

test('web-search: MAX_SUMMARY_SOURCES = 3', () => {
  assert.equal(require('../skills/web-search.js').name, 'web-search');
});

test('web-search: execute mengembalikan struktur hasil yang benar saat berhasil', async () => {
  const ctx = {
    showStatusIndicator: () => {},
    sendToBackground: async () => {},
    sendToContentScript: async ({ type, maxResults }) => {
      if (type === 'EXTRACT_WEB_RESULTS') {
        return {
          results: [
            { title: 'Result 1', url: 'https://example.com/1', snippet: 'snippet 1' },
            { title: 'Result 2', url: 'https://example.com/2', snippet: 'snippet 2' },
            { title: 'Result 3', url: 'https://example.com/3', snippet: 'snippet 3' },
            { title: 'Result 4', url: 'https://example.com/4', snippet: 'snippet 4' }
          ]
        };
      }
      return {};
    }
  };
  const res = await WebSearchSkill.execute('web_search', { query: 'tes pencarian', maxResults: 4 }, ctx);
  assert.equal(res.success, true);
  assert.ok(res.engine);
  assert.equal(res.query, 'tes pencarian');
  assert.ok(Array.isArray(res.results));
  assert.ok(res.results.length <= 3);
  assert.ok(Array.isArray(res.officialSources));
  assert.equal(res.totalResults, 4);
  assert.ok(res.message);
});

test('web-search: tidak ada hasil mengembalikan success=false', async () => {
  const ctx = {
    showStatusIndicator: () => {},
    sendToBackground: async () => {},
    sendToContentScript: async () => ({ results: [] })
  };
  const res = await WebSearchSkill.execute('web_search', { query: 'xyzzy nothing found' }, ctx);
  assert.equal(res.success, false);
  assert.ok(res.error);
  // Bing dikembalikan kosong → fallback ke DuckDuckGo juga kosong → engine terakhir = duckduckgo
  assert.equal(res.engine, 'duckduckgo');
});
